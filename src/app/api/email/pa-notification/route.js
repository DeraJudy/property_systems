import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/serverAuthorization";
import { sendEmail, escapeHtml, isValidEmail } from "@/lib/email/resend";
import { recordPaNotification } from "@/lib/paNotifications";

// Emails a support log to the service user's PA (replaces the EmailJS send).
// The log is read with the signed-in user's session, so RLS decides which logs
// they may send; the email body is built here, never taken from the browser.
//
// POST { supportLogId, recipients: string[], customMessage?, pdf?: { name, base64 } }

export const runtime = "nodejs";

const MAX_RECIPIENTS = 10;
const MAX_PDF_BASE64 = 4_000_000; // keeps the request under Vercel's 4.5 MB body limit

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Europe/London",
      })
    : null;

// File storage is private, so a stored public link would not open for the PA (who does
// not sign in). Send a signed link instead, valid for a week.
const ATTACHMENT_LINK_DAYS = 7;
async function emailableFileUrl(supabase, raw) {
  const mark = "/storage/v1/object/public/";
  const at = raw.indexOf(mark);
  if (at < 0) return raw;
  const rest = raw.slice(at + mark.length).split("?")[0];
  const slash = rest.indexOf("/");
  if (slash <= 0) return raw;
  try {
    const bucket = decodeURIComponent(rest.slice(0, slash));
    const path = rest.slice(slash + 1).split("/").map(decodeURIComponent).join("/");
    const { data } = await supabase.storage.from(bucket).createSignedUrl(path, ATTACHMENT_LINK_DAYS * 24 * 60 * 60);
    return data?.signedUrl || raw;
  } catch {
    return raw;
  }
}

const row = (label, valueHtml, extraStyle = "") => `
  <tr>
    <td style="width:30%;padding:10px;border:1px solid #d9d9d9;background-color:#f5f5f5;font-weight:bold;vertical-align:top;">${label}</td>
    <td style="padding:10px;border:1px solid #d9d9d9;vertical-align:top;${extraStyle}">${valueHtml}</td>
  </tr>`;

export async function POST(req) {
  const auth = await requireServerPermission("notifications.send");
  if (!auth.allowed) {
    return NextResponse.json({ error: auth.error || "Forbidden" }, { status: auth.user ? 403 : 401 });
  }

  try {
    const { supportLogId, recipients, customMessage, pdf } = await req.json();

    const to = [...new Set((Array.isArray(recipients) ? recipients : []).map((e) => String(e || "").trim()))].filter(Boolean);
    const invalid = to.filter((e) => !isValidEmail(e));
    if (!supportLogId) return NextResponse.json({ error: "supportLogId is required." }, { status: 400 });
    if (!to.length) return NextResponse.json({ error: "Recipient email address is missing." }, { status: 400 });
    if (invalid.length) return NextResponse.json({ error: `Invalid email address: ${invalid.join(", ")}` }, { status: 400 });
    if (to.length > MAX_RECIPIENTS) return NextResponse.json({ error: `At most ${MAX_RECIPIENTS} recipients per email.` }, { status: 400 });
    if (pdf && (typeof pdf.base64 !== "string" || pdf.base64.length > MAX_PDF_BASE64)) {
      return NextResponse.json({ error: "The PDF attachment is missing or too large." }, { status: 400 });
    }

    const { data: log, error: logError } = await auth.supabase
      .from("support_logs")
      .select("*")
      .eq("id", supportLogId)
      .maybeSingle();
    if (logError) throw logError;
    if (!log) return NextResponse.json({ error: "Support log not found." }, { status: 404 });

    let residentName = log.service_user_name;
    if (!residentName && log.service_user_id) {
      const { data: su } = await auth.supabase
        .from("service_user_intake")
        .select("service_user_name")
        .eq("id", log.service_user_id)
        .maybeSingle();
      residentName = su?.service_user_name;
    }
    residentName = residentName || "Resident";

    const worker = log.support_worker_name || "N/A";
    const sessionDate = formatDate(log.session_date) || formatDate(new Date());
    const followUp = log.follow_up_date && log.follow_up_date !== "null" ? formatDate(log.follow_up_date) : null;
    const fileUrl =
      log.file_url && log.file_url !== "null" ? await emailableFileUrl(auth.supabase, String(log.file_url)) : null;
    const notes = log.notes || "No notes recorded for this session.";
    const message =
      String(customMessage || "").trim() ||
      (pdf
        ? "Hello, please find the attached official record log package below."
        : "Hello, please find the requested session updates below.");

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#222222;line-height:1.5;">
        <p style="white-space:pre-wrap;margin:0 0 16px;">${escapeHtml(message)}</p>
        <table cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#222222;">
          <tbody>
            ${row("Resident", escapeHtml(residentName))}
            ${row("Support Worker", escapeHtml(worker))}
            ${row("Session Date", escapeHtml(sessionDate))}
            ${row("Session Notes", escapeHtml(notes), "white-space:pre-wrap;")}
            ${fileUrl ? row("Session Attachment", `<a href="${escapeHtml(fileUrl)}" target="_blank" rel="noopener noreferrer" style="color:#206c3c;font-weight:bold;text-decoration:none;">View Session Attachment</a> <span style="color:#777777;">(link works for ${ATTACHMENT_LINK_DAYS} days)</span>`) : ""}
            ${followUp ? row("Follow-up Date", escapeHtml(followUp)) : ""}
          </tbody>
        </table>
      </div>`;

    const text = [
      message,
      "",
      `Resident: ${residentName}`,
      `Support Worker: ${worker}`,
      `Session Date: ${sessionDate}`,
      "",
      "Session Notes:",
      notes,
      fileUrl ? `\nSession Attachment: ${fileUrl}` : "",
      followUp ? `\nFollow-up Date: ${followUp}` : "",
    ].join("\n");

    const sent = await sendEmail({
      to,
      subject: `Support Log: ${residentName} - ${sessionDate}`,
      html,
      text,
      attachments: pdf
        ? [{ filename: String(pdf.name || `Support_Log_${log.id}.pdf`).replace(/[^\w.\- ]/g, "_"), content: pdf.base64 }]
        : undefined,
    });

    await recordPaNotification(auth.supabase, log.id, to);

    return NextResponse.json({ success: true, id: sent?.id, recipients: to });
  } catch (err) {
    console.error("PA notification email failed:", err);
    const quota = err.code === "daily_quota_exceeded" || err.code === "monthly_quota_exceeded";
    return NextResponse.json(
      { error: quota ? "Daily email limit reached. Please try again tomorrow." : err.message || "Email failed." },
      { status: quota ? 429 : 500 },
    );
  }
}
