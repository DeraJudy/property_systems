import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Server is not configured for secure share access");
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    if (!id) return NextResponse.json({ error: "Share link ID is required" }, { status: 400 });

    const supabase = getAdminClient();
    const { data: link, error: linkError } = await supabase
      .from("expiring_links")
      .select("id, original_url, allowed_email, expires_at, custom_message")
      .eq("id", id)
      .maybeSingle();

    if (linkError || !link) return NextResponse.json({ error: "Invalid share link" }, { status: 404 });
    if (new Date(link.expires_at) <= new Date()) return NextResponse.json({ error: "This share link has expired" }, { status: 410 });

    const body = await request.json().catch(() => ({}));
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json({
        expires_at: link.expires_at,
        custom_message: link.custom_message,
      });
    }

    if (email !== String(link.allowed_email || "").trim().toLowerCase()) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    const segments = String(link.original_url || "").split("/").filter(Boolean);
    if (segments.length < 2) return NextResponse.json({ error: "Invalid share target" }, { status: 400 });
    const routePath = segments[0];
    const serviceUserId = segments.at(-1);

    const { data: userProfile, error: profileError } = await supabase
      .from("service_user_intake")
      .select("*")
      .eq("id", serviceUserId)
      .maybeSingle();
    if (profileError) throw profileError;

    if (routePath === "support-logs") {
      const { data: logs, error } = await supabase
        .from("support_logs")
        .select("*")
        .eq("service_user_id", serviceUserId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return NextResponse.json({ userProfile, routePath, records: logs || [] });
    }

    const [journeyResponse, kwsResponse] = await Promise.all([
      supabase.from("Independence Journey").select("*").eq("service_user_id", serviceUserId),
      supabase.from("kws_finalized_records").select("*").eq("service_user_id", serviceUserId),
    ]);
    if (journeyResponse.error) throw journeyResponse.error;
    if (kwsResponse.error) throw kwsResponse.error;

    return NextResponse.json({
      userProfile,
      routePath,
      records: [
        ...(kwsResponse.data || []).map((item) => ({
          ...item,
          displayTitle: item.kws_name || item.session_title || "KWS Finalized Record",
          displayNotes: item.support_worker_notes || item.notes,
          displayBadge: "Key Work Session",
          dateKey: item.session_date || item.created_at,
        })),
        ...(journeyResponse.data || []).map((item) => ({
          ...item,
          displayTitle: item.session_title || item.kws_name || "Independence Milestone",
          displayNotes: item.notes || item.support_worker_notes,
          displayBadge: "Independence Journey",
          dateKey: item.created_at || item.session_date,
        })),
      ],
    });
  } catch (error) {
    console.error("Public share request failed:", error);
    return NextResponse.json({ error: "Unable to process share request" }, { status: 500 });
  }
}
