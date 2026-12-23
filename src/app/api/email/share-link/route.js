import { NextResponse } from "next/server";
import { createClient } from "@/lib/superbase/server";
import { sendEmail, escapeHtml, isValidEmail, emailSettingsFor } from "@/lib/email/resend";

// Emails a secure expiring link (from /links) to its allowed recipient.
// The link row is read with the signed-in user's session, and the recipient,
// message and expiry all come from that row, not from the request.
//
// POST { linkId }

export const runtime = "nodejs";

export async function POST(req) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { linkId } = await req.json();
    if (!linkId) return NextResponse.json({ error: "linkId is required." }, { status: 400 });

    const { data: link, error } = await supabase
      .from("expiring_links")
      .select("id, allowed_email, custom_message, expires_at, organisation_id")
      .eq("id", linkId)
      .maybeSingle();
    if (error) throw error;
    if (!link) return NextResponse.json({ error: "Link not found." }, { status: 404 });

    const to = String(link.allowed_email || "").trim();
    if (!isValidEmail(to)) return NextResponse.json({ error: "The link's recipient email is invalid." }, { status: 400 });

    const url = `${new URL(req.url).origin}/view/${link.id}`;
    const expires = new Intl.DateTimeFormat("en-GB", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "Europe/London",
    }).format(new Date(link.expires_at));
    const message = String(link.custom_message || "").trim();

    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#222222;line-height:1.5;">
        ${message ? `<p style="white-space:pre-wrap;">${escapeHtml(message)}</p>` : ""}
        <p>
          <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"
             style="display:inline-block;background:#000;color:#fff;text-decoration:none;padding:12px 22px;border-radius:6px;font-weight:bold;">
            Open secure link
          </a>
        </p>
        <p style="font-size:12px;color:#555555;">Or copy this address: ${escapeHtml(url)}<br>
        This link only works for ${escapeHtml(to)} and expires on ${escapeHtml(expires)} (UK time).</p>
      </div>`;

    const text = `${message ? `${message}\n\n` : ""}Secure link: ${url}\nThis link only works for ${to} and expires on ${expires} (UK time).`;

    const sender = await emailSettingsFor(supabase, link.organisation_id);
    const sent = await sendEmail({ to: [to], subject: "Your secure Regwell access link", html, text, from: sender, cc: sender.cc });
    return NextResponse.json({ success: true, id: sent?.id });
  } catch (err) {
    console.error("Share link email failed:", err);
    return NextResponse.json({ error: err.message || "Email failed." }, { status: 500 });
  }
}
