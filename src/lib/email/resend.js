import { Resend } from "resend";

// Server-only. Sends through Resend.
//   EMAIL_REPLY_TO  optional, where replies go (comma-separated for several)
// Who an email comes from and who is copied belong to the organisation it is sent for
// (organisation_settings, read with organisation_email_settings), never to the app.
// The new Regwell has the same in app/lib/email.ts: keep them alike.

const REGWELL_ADDRESS = "support@regwell.co.uk";
const EMAIL_RE = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-z]{2,}$/i;

export const isValidEmail = (value) => EMAIL_RE.test(String(value || "").trim());

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Used when an organisation's settings can't be read: from Regwell, nobody copied. */
export const REGWELL_EMAIL_SETTINGS = {
  organisationId: "",
  organisationName: "Regwell",
  fromName: "Regwell",
  fromAddress: REGWELL_ADDRESS,
  cc: [],
};

/** The email settings of an organisation, or Regwell's when they can't be read. */
export async function emailSettingsFor(supabase, organisationId) {
  if (!organisationId) return REGWELL_EMAIL_SETTINGS;
  const { data, error } = await supabase.rpc("organisation_email_settings", { p_organisation_id: organisationId });
  if (error) console.error("Could not read organisation email settings:", error);
  return data || REGWELL_EMAIL_SETTINGS;
}

/** e.g. "Regwell <support@regwell.co.uk>", with anything that would break the header taken out. */
export function fromHeader(settings) {
  const address = isValidEmail(settings?.fromAddress) ? settings.fromAddress.trim() : REGWELL_ADDRESS;
  const name = String(settings?.fromName ?? "").replace(/[<>"\\\r\n]/g, "").trim();
  return name ? `${name} <${address}>` : address;
}

// from: the organisation's settings (whose name and address it comes from); cc: who to copy.
export async function sendEmail({ to, subject, html, text, attachments, from, cc: copyTo = [] }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("Email service is not configured (RESEND_API_KEY missing).");

  const replyTo = (process.env.EMAIL_REPLY_TO || "")
    .split(",")
    .map((e) => e.trim())
    .filter(isValidEmail);

  // Skip anyone already in "to" so nobody gets the email twice.
  const toLower = new Set((Array.isArray(to) ? to : [to]).map((e) => String(e).trim().toLowerCase()));
  const cc = [...new Set(copyTo.map((e) => String(e).trim().toLowerCase()))].filter(
    (e) => isValidEmail(e) && !toLower.has(e),
  );

  const { data, error } = await new Resend(apiKey).emails.send({
    from: fromHeader(from || REGWELL_EMAIL_SETTINGS),
    to,
    ...(cc.length ? { cc } : {}),
    subject,
    html,
    text,
    ...(replyTo.length ? { replyTo } : {}),
    ...(attachments?.length ? { attachments } : {}),
  });

  if (error) {
    // e.g. daily_quota_exceeded on the free plan (100/day).
    const err = new Error(error.message || "Resend rejected the email.");
    err.code = error.name;
    throw err;
  }
  return data;
}
