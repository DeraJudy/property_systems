import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import { requireServerPermission } from "@/lib/serverAuthorization";
import { buildPaReportData, renderPaReportPdf } from "@/lib/reports/paNotificationReport";
import {
  adminEmailsByRoot,
  callerRootIds,
  cleanEmails,
  emailSettingsOf,
  loadOrganisationTree,
} from "@/lib/reports/organisationReports";

// Daily PA notification report, emailed as a PDF at 16:00 UK time.
//
// Each top organisation gets its own report of its own support logs (its sub-organisations
// included), sent to its own active Admins and anyone in its pa_report_recipients setting.
// An organisation with nobody to send to is skipped.
//
// Vercel crons run in UTC, so vercel.json triggers this at 15:00 and 16:00 UTC
// and the handler only sends when it is the 16:00 hour in Europe/London
// (15:00 UTC during BST, 16:00 UTC during GMT).
//
// Manual use (signed in with support_logs.export):
//   GET /api/cron/pa-report?preview=1  -> returns your organisation's PDF, sends nothing
//   GET /api/cron/pa-report?force=1    -> sends your organisation's report now
// A signed-in person only ever gets or sends their own organisation's report.

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TZ = "Europe/London";
const SEND_HOUR = 16;
const FROM = "support@regwell.co.uk";
const PAGE = 1000;

function londonNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hour12: false,
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) % 24 };
}

// PA sends were only recorded from this date, so earlier logs would all show
// as "not sent". The window starts here until 7 full days have passed.
// Override with PA_REPORT_START_DATE (YYYY-MM-DD), e.g. to the deploy date.
const DEFAULT_TRACKING_START = "2026-12-02";

function reportDays(today, trackingStart) {
  const base = new Date(`${today}T00:00:00Z`);
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
  const fromStart = days.filter((d) => d >= trackingStart);
  return fromStart.length ? fromStart : [today];
}

// Supabase caps responses at 1000 rows; page through everything.
async function fetchAll(buildQuery) {
  const out = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await buildQuery().range(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...data);
    if (data.length < PAGE) return out;
  }
}

async function fetchIn(supabase, table, select, column, values) {
  const out = [];
  for (let i = 0; i < values.length; i += 200) {
    const chunk = values.slice(i, i + 200);
    out.push(...(await fetchAll(() => supabase.from(table).select(select).in(column, chunk))));
  }
  return out;
}

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const preview = url.searchParams.get("preview") === "1";
    const force = url.searchParams.get("force") === "1";

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const resendApiKey = process.env.RESEND_API_KEY;
    if (!supabaseUrl || !serviceKey || (!preview && !resendApiKey)) {
      return NextResponse.json({ error: "Server misconfiguration: missing environment keys." }, { status: 500 });
    }

    const cronSecret = process.env.CRON_SECRET;
    const isCron = Boolean(cronSecret && req.headers.get("authorization") === `Bearer ${cronSecret}`);
    let session = null;
    if (!isCron) {
      const { user, allowed, supabase: sessionSupabase } = await requireServerPermission("support_logs.export");
      if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      session = sessionSupabase;
    }

    const now = londonNow();
    if (isCron && !force && now.hour !== SEND_HOUR) {
      return NextResponse.json({ skipped: true, reason: `London hour is ${now.hour}, not ${SEND_HOUR}` });
    }

    const trackingStart = /^\d{4}-\d{2}-\d{2}$/.test(process.env.PA_REPORT_START_DATE || "")
      ? process.env.PA_REPORT_START_DATE
      : DEFAULT_TRACKING_START;
    const days = reportDays(now.date, trackingStart);
    const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });

    const { roots, rootOf } = await loadOrganisationTree(supabase);
    const allowedRoots = session ? await callerRootIds(session, rootOf) : null;
    const reportRoots = roots.filter((root) => !allowedRoots || allowedRoots.has(root.id));
    if (!reportRoots.length) return NextResponse.json({ error: "No organisation to report on." }, { status: 404 });

    const allLogs = await fetchAll(() =>
      supabase
        .from("support_logs")
        .select("id, organisation_id, session_date, support_worker_name, service_user_id, service_user_name, session_type")
        .gte("session_date", days[0])
        .lte("session_date", days.at(-1))
        .order("session_date", { ascending: true })
        .order("id", { ascending: true }),
    );

    const logIds = allLogs.map((l) => l.id);
    const notifications = logIds.length
      ? await fetchIn(supabase, "pa_notifications", "support_log_id", "support_log_id", logIds)
      : [];
    const notifiedLogIds = new Set(notifications.map((n) => n.support_log_id));

    const serviceUserIds = [...new Set(allLogs.map((l) => l.service_user_id).filter(Boolean))];
    const serviceUsers = serviceUserIds.length
      ? await fetchIn(supabase, "service_user_intake", "id, pa_email", "id", serviceUserIds)
      : [];
    const noPaEmailServiceUserIds = new Set(
      serviceUsers.filter((s) => !String(s.pa_email || "").trim()).map((s) => s.id),
    );

    const generatedAt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date());
    const filename = `PA_Notification_Report_${now.date}.pdf`;
    const reportFor = (root) => {
      const logs = allLogs.filter((l) => rootOf(l.organisation_id) === root.id);
      const data = buildPaReportData({ logs, notifiedLogIds, noPaEmailServiceUserIds, days, today: now.date });
      return { data, pdf: renderPaReportPdf(data, { generatedAt }) };
    };

    if (preview) {
      const { pdf } = reportFor(reportRoots[0]);
      return new NextResponse(pdf, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `inline; filename="${filename}"`,
        },
      });
    }

    const adminEmails = await adminEmailsByRoot(supabase, rootOf);
    const resend = new Resend(resendApiKey);
    const results = [];
    for (const root of reportRoots) {
      const settings = await emailSettingsOf(supabase, root.id);
      // Its own Admins, and anyone its settings add.
      const recipients = cleanEmails([...(adminEmails.get(root.id) || []), ...(settings?.paReportRecipients || [])]);
      if (!recipients.length) {
        console.warn(`PA report: nobody to send to for ${root.name}, skipped`);
        results.push({ organisation: root.name, skipped: "no recipients" });
        continue;
      }
      const { data, pdf } = reportFor(root);
      const pct = data.total ? Math.round((data.sent / data.total) * 100) : 0;
      const neverList = data.neverNotified.map((w) => w.name).join(", ") || "None";

      const { data: sent, error: sendError } = await resend.emails.send({
        from: FROM,
        to: recipients,
        subject: `PA Notification Report — ${data.days[0]} to ${data.days.at(-1)}`,
        html: `
        <div style="font-family: Arial, sans-serif; color: #18181b; font-size: 14px; line-height: 1.5;">
          <p>Attached is the daily PA notification report for ${
            data.days.length === 7
              ? "the last 7 days"
              : `${data.days.length} of 7 days (tracking started ${data.days[0]})`
          }.</p>
          <ul>
            <li><strong>${data.total}</strong> support logs written</li>
            <li><strong>${data.sent}</strong> sent to PA (${pct}%), <strong>${data.notSent}</strong> not sent</li>
            <li>Not notified the PA at any point: <strong>${neverList.replace(/</g, "&lt;")}</strong></li>
          </ul>
          <p style="color: #71717a; font-size: 12px;">Automated report from Regwell.</p>
        </div>`,
        attachments: [{ filename, content: pdf }],
      });
      if (sendError) {
        console.error(`PA report for ${root.name} failed:`, sendError);
        results.push({ organisation: root.name, error: sendError.message || "Resend rejected the email" });
        continue;
      }
      results.push({ organisation: root.name, id: sent?.id, recipients: recipients.length, logs: data.total, sent: data.sent });
    }

    const failed = results.filter((r) => r.error);
    return NextResponse.json({ success: failed.length === 0, results }, { status: failed.length && failed.length === results.length ? 500 : 200 });
  } catch (err) {
    console.error("PA report error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
