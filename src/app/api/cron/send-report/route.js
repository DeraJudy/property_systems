import { NextResponse } from "next/server";
import { Resend } from "resend";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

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

    if (!isCronExecution) {
      const cookieStore = await cookies();
      const sessionClient = createServerClient(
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

    // 1. Fetch CC emails for the Admin role.
    // Role identity comes from profiles.role_id -> roles.id.
    const { data: ccProfiles, error: ccErr } = await supabase
      .from("profiles")
      .select("email, roles!inner(key)")
      .eq("roles.key", "admin");

    if (ccErr) throw ccErr;
    const ccEmails = ccProfiles?.map((p) => p.email).filter(Boolean) || [];

    // 2. Fetch BCC emails for the immutable Super Admin role.
    // Role identity comes from profiles.role_id -> roles.id.
    const { data: bccProfiles, error: bccErr } = await supabase
      .from("profiles")
      .select("email, roles!inner(key)")
      .eq("roles.key", "super_admin");

    if (bccErr) throw bccErr;
    const bccEmails = bccProfiles?.map((p) => p.email).filter(Boolean) || [];

    // 3. Fetch summary data for report body
    const today = new Date().toISOString().split("T")[0];
    const { data: logs, error: logsErr } = await supabase
      .from("support_logs")
      .select("*")
      .gte("follow_up_date", today)
      .order("follow_up_date", { ascending: true });

    if (logsErr) throw logsErr;

    const pendingCount = logs?.filter((l) => !l.is_completed).length || 0;
    const completedCount = logs?.filter((l) => l.is_completed).length || 0;

    // Build the HTML table rows for detailed breakdown
    const logRowsHtml = logs && logs.length > 0
      ? logs
          .map((log) => {
            const status = log.is_completed
              ? `<span style="color: #10b981; font-weight: bold;">Completed</span>`
              : `<span style="color: #f59e0b; font-weight: bold;">Pending</span>`;

            return `
              <tr style="border-bottom: 1px solid #3f3f46;">
                <td style="padding: 8px 12px;">${log.service_user_name || "Unknown User"}</td>
                <td style="padding: 8px 12px;">${log.support_worker_name || "Unassigned"}</td>
                <td style="padding: 8px 12px;">${log.follow_up_date || "—"}</td>
                <td style="padding: 8px 12px;">${status}</td>
              </tr>
            `;
          })
          .join("")
      : `<tr><td colspan="4" style="padding: 12px; text-align: center; color: #a1a1aa;">No follow-up actions scheduled for today.</td></tr>`;

    // 4. Send Email via Resend
    const emailPayload = {
      from: "support@regwell.co.uk",
      to: ["support@kenleygroup.co.uk"],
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

    // if (ccEmails.length > 0) emailPayload.cc = ccEmails;
    // if (bccEmails.length > 0) emailPayload.bcc = bccEmails;

    const resendResponse = await resend.emails.send(emailPayload);

    return NextResponse.json({ success: true, data: resendResponse });
  } catch (err) {
    console.error("Cron email error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req) {
  return POST(req);
}