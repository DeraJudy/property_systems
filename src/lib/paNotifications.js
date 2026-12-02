// Records that a support log was emailed to the service user's PA.
// Used by the daily PA notification report (/api/cron/pa-report).
// Never throws: a failed record must not make a successful send look failed.
export async function recordPaNotification(client, supportLogId, recipients) {
  if (!client || !supportLogId) return;
  try {
    const list = (Array.isArray(recipients) ? recipients : [recipients])
      .map((r) => String(r || "").trim())
      .filter(Boolean);

    const { error } = await client
      .from("pa_notifications")
      .insert([{ support_log_id: supportLogId, recipients: list }]);

    if (error) console.error("Failed to record PA notification:", error);
  } catch (err) {
    console.error("Failed to record PA notification:", err);
  }
}
