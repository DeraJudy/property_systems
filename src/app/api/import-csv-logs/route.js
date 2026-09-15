import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { requireServerPermission } from "@/lib/serverAuthorization";

export async function POST(request) {
  const auth = await requireServerPermission("support_logs.create");
  if (!auth.allowed) {
    return NextResponse.json({ error: auth.error || "Forbidden" }, { status: auth.user ? 403 : 401 });
  }

  try {
    const cookieStore = await cookies();
    
    // Initialize standard server-side client connection context
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              );
            } catch {
              // The `setAll` method can be safely ignored inside an API Route Handler
            }
          },
        },
      }
    );
    
    // 1. SECURE AUTH FIX: Use getUser() instead of getSession() to eliminate the security warning
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    // Capture the verified user identifier signature
    const authenticatedWorkerId = user.id;

    // 2. Extract payload values transmitted by the client component
    const { service_user_id, records } = await request.json();

    if (!service_user_id || !records || records.length === 0) {
      return NextResponse.json({ error: "No records found to insert." }, { status: 400 });
    }

    // 3. SCHEMA FIX: Map parsed row records straight into your exact database schema parameters
    const rowsToInsert = records.map(record => ({
      service_user_id: service_user_id,
      session_date: record.session_date,
      session_type: record.session_type,
      session_mode: record.session_mode,
      duration: record.duration,
      support_worker_name: record.support_worker_name,
      notes: record.notes,
      
      // Changed from 'user_id' to match your database column signature exactly
      support_worker_id: authenticatedWorkerId 
    }));

    // 4. Bulk insert the verified records array into the database
    const { data, error } = await supabase
      .from("support_logs") 
      .insert(rowsToInsert)
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, count: data.length });
  } catch (error) {
    console.error("Backend CSV Ingest Exception:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}