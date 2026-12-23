import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/serverAuthorization";
import { sendEmail, isValidEmail, emailSettingsFor } from "@/lib/email/resend";
import { buildPaEmail } from "@/lib/email/paEmail";
import { makeFileLink, storageLocation } from "@/lib/fileLinks";
import { readableFileName } from "@/lib/fileNames";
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

// Every file on the log is attached (up to the size limit), with a signed link as well:
// storage is private and the PA does not sign in.
const ATTACHMENT_LINK_DAYS = 7;
const MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024; // Resend allows 40 MB per email once encoded
const MAX_FILES = 10;

// Older logs have one file in file_url, newer ones a list in file_urls.
function fileUrlsOf(log) {
  const list = Array.isArray(log.file_urls) ? log.file_urls.map(String) : [];
  const single = typeof log.file_url === "string" && log.file_url !== "null" ? log.file_url : "";
  return [...new Set([single, ...list].map((u) => u.trim()).filter(Boolean))];
}

// Downloads each file (as the signed-in person) to attach it, and makes a 7-day link on
// Regwell's own address as well. Files over the size limit go as links only.
async function collectFiles(supabase, urls, budget, origin) {
  const files = [];
  let total = 0;
  let tooBig = false;
  for (const [index, raw] of urls.entries()) {
    const file = { name: readableFileName(raw, index), link: raw, content: null };
    const where = storageLocation(raw);
    if (where) {
      const { data: blob } = await supabase.storage.from(where.bucket).download(where.path);
      if (blob) {
        // Only files the sender can open get a link.
        file.link = makeFileLink(origin, where.bucket, where.path, file.name, ATTACHMENT_LINK_DAYS);
        if (total + blob.size <= budget) {
          total += blob.size;
          file.content = Buffer.from(await blob.arrayBuffer()).toString("base64");
        } else {
          tooBig = true;
        }
      }
    }
    files.push(file);
  }
  return { files, tooBig };
}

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
    const pdfBytes = pdf ? Math.ceil((pdf.base64.length * 3) / 4) : 0;
    const { files, tooBig } = await collectFiles(
      auth.supabase,
      fileUrlsOf(log).slice(0, MAX_FILES),
      MAX_ATTACHMENT_BYTES - pdfBytes,
      new URL(req.url).origin,
    );
    const attached = files.filter((file) => file.content);
    const filesNote = !files.length
      ? ""
      : tooBig
        ? `Some files were too large to attach, so open them with the links. Links work for ${ATTACHMENT_LINK_DAYS} days.`
        : attached.length === files.length
          ? `Files are attached to this email, so you can keep them. The Open links work for ${ATTACHMENT_LINK_DAYS} days.`
          : `The Open links work for ${ATTACHMENT_LINK_DAYS} days.`;
    const notes = log.notes || "No notes recorded for this session.";
    const message =
      String(customMessage || "").trim() ||
      (pdf
        ? "Hello, please find the attached official record log package below."
        : "Hello, please find the requested session updates below.");

    // The email goes in the name of the log's organisation, copying whoever it chose.
    const sender = await emailSettingsFor(auth.supabase, log.organisation_id);

    const { html, text } = buildPaEmail({
      residentName,
      worker,
      sessionDate,
      sessionType: log.session_type,
      sessionMode: log.session_mode,
      duration: log.duration,
      notes,
      followUp,
      message,
      files: files.map((file) => ({ name: file.name, link: file.link, attached: Boolean(file.content) })),
      filesNote,
      organisationName: sender.organisationName,
    });

    const attachments = attached.map((file) => ({ filename: file.name, content: file.content }));
    if (pdf) {
      attachments.unshift({ filename: String(pdf.name || `Support_Log_${log.id}.pdf`).replace(/[^\w.\- ]/g, "_"), content: pdf.base64 });
    }

    const sent = await sendEmail({
      to,
      subject: `Support Log: ${residentName} - ${sessionDate}`,
      html,
      text,
      attachments: attachments.length ? attachments : undefined,
      from: sender,
      cc: sender.cc,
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
