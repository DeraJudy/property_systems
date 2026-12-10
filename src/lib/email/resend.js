import { Resend } from "resend";

// Server-only. Sends through Resend from the verified kenleygroup.co.uk domain.
//   EMAIL_FROM      optional, defaults to "Kenley Group <support@kenleygroup.co.uk>"
//   EMAIL_REPLY_TO  optional, where replies go (comma-separated for several)

const DEFAULT_FROM = "Kenley Group <support@kenleygroup.co.uk>";

// Copied (CC) on every email sent through sendEmail.
const ALWAYS_CC = [
  "abdul@kenleygroup.co.uk",
  "maryam@kenleygroup.co.uk",
  "chigoziem@kenleygroup.co.uk",
];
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

export async function sendEmail({ to, subject, html, text, attachments }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("Email service is not configured (RESEND_API_KEY missing).");

  const replyTo = (process.env.EMAIL_REPLY_TO || "")
    .split(",")
    .map((e) => e.trim())
    .filter(isValidEmail);

  // Skip anyone already in "to" so nobody gets the email twice.
  const toLower = new Set((Array.isArray(to) ? to : [to]).map((e) => String(e).trim().toLowerCase()));
  const cc = ALWAYS_CC.filter((e) => !toLower.has(e));

  const { data, error } = await new Resend(apiKey).emails.send({
    from: process.env.EMAIL_FROM || DEFAULT_FROM,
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
