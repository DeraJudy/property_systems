import { createClient } from "@/lib/superbase/server";

export async function requireServerPermission(permission) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { supabase, user: null, allowed: false, error: "Unauthorized" };
  }

  const { data: allowed, error: permissionError } = await supabase.rpc(
    "has_permission",
    { permission_key: permission },
  );

  if (permissionError) {
    console.error("Authorization lookup failed:", permissionError);
    return { supabase, user, allowed: false, error: "Authorization check failed" };
  }

  return { supabase, user, allowed: allowed === true, error: null };
}
