// The PA notification email, styled like the new Regwell (cream page, dark header,
// serif headings). Email apps ignore most modern CSS, so this uses tables and inline
// styles only. The new Regwell has the same file in app/lib/paEmail.ts: keep them alike.
const FONT = "Arial,Helvetica,sans-serif";
const SERIF = "Georgia,'Times New Roman',serif";
const INK = "#151412";
const MUTED = "#8A8172";
const LINE = "#E7DFCF";
const CREAM = "#F2EFE7";
function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
// Labels for the stored values, as the support log form shows them.
const LABELS = {
    appointment: "Appointment",
    "1to1": "1:1 session",
    welfare: "Welfare check",
    support: "Support",
    general: "General",
    "room-check": "Room check",
    hb: "Housing benefit",
    "in-person": "In person",
    phone: "By phone",
    email: "Email",
    text: "Text message",
    post: "By post",
};
/** A stored value in plain words: "room-check" → "Room check". */
export function readable(value) {
    const raw = String(value ?? "").trim();
    if (LABELS[raw])
        return LABELS[raw];
    const text = raw.replace(/[_-]+/g, " ");
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}
/** "00:30" → "30 minutes", "01:30" → "1 hour 30 minutes". Other text is kept. */
export function readableDuration(value) {
    const raw = String(value ?? "").trim();
    const match = raw.match(/^(\d{1,2}):(\d{2})$/);
    if (!match)
        return raw;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    const parts = [];
    if (hours)
        parts.push(`${hours} hour${hours === 1 ? "" : "s"}`);
    if (minutes)
        parts.push(`${minutes} minutes`);
    return parts.join(" ") || raw;
}
function fileBadge(name) {
    const ext = (name.split(".").pop() ?? "").toUpperCase().slice(0, 4);
    return ext && ext !== name.toUpperCase() ? ext : "FILE";
}
function detail(label, value) {
    return `
    <td valign="top" width="50%" style="padding:0 0 18px 0;">
      <div style="font-family:${FONT};font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};">${escapeHtml(label)}</div>
      <div style="font-family:${FONT};font-size:15px;color:${INK};padding-top:4px;">${escapeHtml(value)}</div>
    </td>`;
}
export function buildPaEmail(input) {
    const subtitle = [readable(input.sessionType) || "Support session", input.sessionDate].join(" · ");
    const details = [
        ["Support worker", input.worker],
        ["Session date", input.sessionDate],
    ];
    if (input.sessionMode)
        details.push(["How it took place", readable(input.sessionMode)]);
    if (readableDuration(input.duration))
        details.push(["Duration", readableDuration(input.duration)]);
    const detailRows = [];
    for (let i = 0; i < details.length; i += 2) {
        detailRows.push(`<tr>${detail(...details[i])}${details[i + 1] ? detail(...details[i + 1]) : '<td width="50%"></td>'}</tr>`);
    }
    const followUp = input.followUp
        ? `
      <tr><td style="padding:0 32px 24px 32px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="background:${CREAM};border:1px solid ${LINE};padding:8px 14px;font-family:${FONT};font-size:13px;color:${INK};">
            <strong>Follow-up:</strong> ${escapeHtml(input.followUp)}
          </td>
        </tr></table>
      </td></tr>`
        : "";
    const files = input.files.length
        ? `
      <tr><td style="padding:0 32px 8px 32px;">
        <div style="font-family:${FONT};font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};padding-bottom:10px;">
          ${input.files.length === 1 ? "Attachment" : `Attachments (${input.files.length})`}
        </div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
          ${input.files
            .map((file) => `
          <tr>
            <td width="52" valign="middle" style="padding:8px 0;border-top:1px solid ${LINE};">
              <div style="width:40px;height:40px;line-height:40px;text-align:center;background:${INK};color:${CREAM};font-family:${FONT};font-size:10px;font-weight:bold;letter-spacing:0.5px;">${escapeHtml(fileBadge(file.name))}</div>
            </td>
            <td valign="middle" style="padding:8px 0;border-top:1px solid ${LINE};font-family:${FONT};font-size:14px;color:${INK};word-break:break-all;">
              ${escapeHtml(file.name)}
              ${file.attached ? `<div style="font-size:12px;color:${MUTED};padding-top:2px;">Attached to this email</div>` : ""}
            </td>
            <td align="right" valign="middle" style="padding:8px 0 8px 12px;border-top:1px solid ${LINE};white-space:nowrap;">
              <a href="${escapeHtml(file.link)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;border:1px solid ${INK};padding:7px 14px;font-family:${FONT};font-size:13px;font-weight:bold;color:${INK};text-decoration:none;">Open</a>
            </td>
          </tr>`)
            .join("")}
        </table>
        <div style="font-family:${FONT};font-size:12px;color:${MUTED};padding:10px 0 16px 0;border-top:1px solid ${LINE};">${escapeHtml(input.filesNote)}</div>
      </td></tr>`
        : "";
    const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Support log: ${escapeHtml(input.residentName)}</title></head>
<body style="margin:0;padding:0;background:${CREAM};">
  <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(`Support log for ${input.residentName}, ${input.sessionDate}`)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${CREAM};">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;border-collapse:collapse;">
        <tr><td style="background:${INK};padding:22px 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="font-family:${SERIF};font-size:24px;color:${CREAM};">Regwell</td>
            <td align="right" style="font-family:${FONT};font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#B9B3A6;">Support log</td>
          </tr></table>
        </td></tr>
        <tr><td style="background:#FFFFFF;border:1px solid ${LINE};border-top:0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="padding:30px 32px 6px 32px;">
              <div style="font-family:${SERIF};font-size:28px;line-height:1.2;color:${INK};">${escapeHtml(input.residentName)}</div>
              <div style="font-family:${FONT};font-size:14px;color:${MUTED};padding-top:6px;">${escapeHtml(subtitle)}</div>
            </td></tr>
            <tr><td style="padding:18px 32px 22px 32px;">
              <div style="font-family:${FONT};font-size:15px;line-height:1.6;color:${INK};white-space:pre-wrap;">${escapeHtml(input.message)}</div>
            </td></tr>
            <tr><td style="padding:0 32px;"><div style="border-top:1px solid ${LINE};font-size:0;line-height:0;">&nbsp;</div></td></tr>
            <tr><td style="padding:22px 32px 4px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${detailRows.join("")}</table>
            </td></tr>
            <tr><td style="padding:0 32px 24px 32px;">
              <div style="font-family:${FONT};font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};padding-bottom:8px;">Session notes</div>
              <div style="background:#FBF9F4;border-left:3px solid ${INK};padding:16px 18px;font-family:${FONT};font-size:15px;line-height:1.65;color:${INK};white-space:pre-wrap;">${escapeHtml(input.notes)}</div>
            </td></tr>
            ${followUp}
            ${files}
          </table>
        </td></tr>
        <tr><td style="padding:20px 8px 0 8px;font-family:${FONT};font-size:12px;line-height:1.6;color:${MUTED};text-align:center;">
          Sent by ${escapeHtml(input.organisationName || "Regwell")} through Regwell.<br>
          This email contains confidential information about a resident. If it reached you by mistake, please delete it and let us know.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
    const text = [
        `Support log: ${input.residentName}`,
        subtitle,
        "",
        input.message,
        "",
        ...details.map(([label, value]) => `${label}: ${value}`),
        "",
        "Session notes:",
        input.notes,
        input.followUp ? `\nFollow-up: ${input.followUp}` : "",
        input.files.length
            ? `\nAttachments (${input.filesNote}):\n${input.files.map((file) => `${file.name}: ${file.link}`).join("\n")}`
            : "",
        "",
        `Sent by ${input.organisationName || "Regwell"} through Regwell. This email contains confidential information about a resident.`,
    ].join("\n");
    return { html, text };
}
