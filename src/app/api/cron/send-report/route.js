import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import {
  adminEmailsByRoot,
  callerRootIds,
  cleanEmails,
  emailSettingsOf,
  loadOrganisationTree,
} from "@/lib/reports/organisationReports";

// Daily support log report (follow-ups from today on), 08:00 and 15:30 UTC.
// Each top organisation gets its own, of its own logs (its sub-organisations included), sent to
// the people in its daily_report_recipients setting, or to its active Admins if that is empty.
// A signed-in person running it by hand only sends their own organisation's report.

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function POST(req) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const resendApiKey = process.env.RESEND_API_KEY;

    if (!supabaseUrl || !supabaseServiceKey || !resendApiKey) {
      return NextResponse.json(
        { error: "Server misconfiguration: missing environment keys." },
        { status: 500 }
      );
    }

    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;
    const isCronExecution = Boolean(
      cronSecret && authHeader === `Bearer ${cronSecret}`,
    );

    let sessionClient = null;
    if (!isCronExecution) {
      const cookieStore = await cookies();
      sessionClient = createServerClient(
        supabaseUrl,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        {
          cookies: {
            getAll: () => cookieStore.getAll(),
            setAll: (cookiesToSet) => {
              try {
                cookiesToSet.forEach(({ name, value, options }) =>
                  cookieStore.set(name, value, options),
                );
              } catch {}
            },
          },
        },
      );

      const { data: { user }, error: userError } = await sessionClient.auth.getUser();
      if (userError || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const { data: allowed, error: permissionError } = await sessionClient.rpc(
        "has_permission",
        { permission_key: "support_logs.export" },
      );
      if (permissionError || allowed !== true) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const resend = new Resend(resendApiKey);

    const { roots, rootOf } = await loadOrganisationTree(supabase);
    const allowedRoots = sessionClient ? await callerRootIds(sessionClient, rootOf) : null;
    const reportRoots = roots.filter((root) => !allowedRoots || allowedRoots.has(root.id));
    const adminEmails = await adminEmailsByRoot(supabase, rootOf);

    const today = new Date().toISOString().split("T")[0];
    const { data: allLogs, error: logsErr } = await supabase
      .from("support_logs")
      .select("*")
      .gte("follow_up_date", today)
      .order("follow_up_date", { ascending: true });
    if (logsErr) throw logsErr;

    const results = [];
    for (const root of reportRoots) {
      const settings = await emailSettingsOf(supabase, root.id);
      const chosen = cleanEmails(settings?.dailyReportRecipients || []);
      const recipients = chosen.length ? chosen : cleanEmails(adminEmails.get(root.id) || []);
      if (!recipients.length) {
        results.push({ organisation: root.name, skipped: "no recipients" });
        continue;
      }
      const logs = (allLogs || []).filter((l) => rootOf(l.organisation_id) === root.id);
      const pendingCount = logs.filter((l) => !l.is_completed).length;
      const completedCount = logs.filter((l) => l.is_completed).length;

      // Build the HTML table rows for detailed breakdown
      const logRowsHtml = logs && logs.length > 0
        ? logs
            .map((log) => {
              const status = log.is_completed
                ? `<span style="color: #10b981; font-weight: bold;">Completed</span>`
                : `<span style="color: #f59e0b; font-weight: bold;">Pending</span>`;

              return `
                <tr style="border-bottom: 1px solid #3f3f46;">
                  <td style="padding: 8px 12px;">${escapeHtml(log.service_user_name || "Unknown User")}</td>
                  <td style="padding: 8px 12px;">${escapeHtml(log.support_worker_name || "Unassigned")}</td>
                  <td style="padding: 8px 12px;">${escapeHtml(log.follow_up_date || "—")}</td>
                  <td style="padding: 8px 12px;">${status}</td>
                </tr>
              `;
            })
            .join("")
        : `<tr><td colspan="4" style="padding: 12px; text-align: center; color: #a1a1aa;">No follow-up actions scheduled for today.</td></tr>`;

      // 4. Send Email via Resend
      const emailPayload = {
        from: "support@regwell.co.uk",
        to: recipients,
        subject: `Daily Support Log Report - ${new Date().toLocaleDateString()}`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #18181b; max-width: 650px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #059669; border-bottom: 2px solid #e4e4e7; padding-bottom: 8px;">
              Daily Support Status Update
            </h2>
          
            <p style="font-size: 14px; color: #52525b;">
              Here is the automated summary of follow-ups and support logs:
            </p>

            <div style="display: flex; gap: 20px; margin-bottom: 20px; font-size: 14px;">
              <div style="background: #f4f4f5; padding: 12px; border-radius: 6px; width: 45%;">
                <strong>Pending Actions:</strong> ${pendingCount}
              </div>
              <div style="background: #ecfdf5; padding: 12px; border-radius: 6px; width: 45%; color: #047857;">
                <strong>Completed Actions:</strong> ${completedCount}
              </div>
            </div>

            <h3 style="font-size: 16px; margin-top: 24px; color: #27272a;">Log Breakdown</h3>
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; background: #fafafa; border: 1px solid #e4e4e7; border-radius: 6px; overflow: hidden;">
              <thead>
                <tr style="background: #18181b; color: #f4f4f5;">
                  <th style="padding: 10px 12px;">Service User</th>
                  <th style="padding: 10px 12px;">Support Worker</th>
                  <th style="padding: 10px 12px;">Follow-up Date</th>
                  <th style="padding: 10px 12px;">Status</th>
                </tr>
              </thead>
              <tbody>
                ${logRowsHtml}
              </tbody>
            </table>

            <p style="margin-top: 24px; font-size: 12px; color: #71717a;">
              Log into the system dashboard to review full notes and handle outstanding actions.
            </p>
          </div>
        `,
      };

      const { data: sent, error: sendError } = await resend.emails.send(emailPayload);
      if (sendError) {
        console.error(`Daily report for ${root.name} failed:`, sendError);
        results.push({ organisation: root.name, error: sendError.message || "Resend rejected the email" });
        continue;
      }
      results.push({ organisation: root.name, id: sent?.id, recipients: recipients.length, logs: logs.length });
    }

    return NextResponse.json({ success: results.every((r) => !r.error), results });
  } catch (err) {
    console.error("Cron email error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req) {
  return POST(req);
}