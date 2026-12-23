import { NextResponse } from "next/server";
import { createClient } from "@/lib/superbase/server";
import { createAdminClient, MIN_PASSWORD_LENGTH } from "@/lib/superbase/admin";

// An admin sets someone's password. By default it is temporary: the person must
// choose their own the next time they sign in (see src/proxy.js).
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: targetId } = await params;
  const body = (await request.json().catch(() => null)) as { password?: unknown; temporary?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  const temporary = body?.temporary !== false;

  if (password.length < MIN_PASSWORD_LENGTH) {
    return NextResponse.json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` }, { status: 400 });
  }

  // Who is asking, checked with their own session and permissions.
  const supabase = await createClient();
  const {
    data: { user: caller },
  } = await supabase.auth.getUser();
  if (!caller) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  if (caller.id === targetId) {
    return NextResponse.json({ error: "Change your own password from your profile." }, { status: 400 });
  }

  const [{ data: permissions }, { data: myRoles }] = await Promise.all([
    supabase.rpc("get_my_permissions"),
    supabase.rpc("get_my_roles"),
  ]);
  if (!(permissions ?? []).some((p) => p.permission_key === "users.edit")) {
    return NextResponse.json({ error: "You do not have permission to change passwords." }, { status: 403 });
  }
  const callerIsSuperAdmin = (myRoles ?? []).some((role) => role.key === "super_admin" && role.is_active);

  // The person must be in one of the caller's organisations (Regwell staff reach everyone).
  const { data: inScope, error: scopeError } = await supabase.rpc("user_in_my_scope" as never, { target_user_id: targetId } as never);
  if (scopeError) return NextResponse.json({ error: scopeError.message }, { status: 500 });
  if (inScope !== true) return NextResponse.json({ error: "This person is not in your organisation." }, { status: 403 });

  const admin = createAdminClient();
  const { data: targetRoles, error: rolesError } = await admin
    .from("user_roles")
    .select("roles(key)")
    .eq("user_id", targetId);
  if (rolesError) return NextResponse.json({ error: rolesError.message }, { status: 500 });
  const targetIsSuperAdmin = (targetRoles ?? []).some(
    (row) => (row.roles as { key?: string } | null)?.key === "super_admin",
  );
  if (targetIsSuperAdmin && !callerIsSuperAdmin) {
    return NextResponse.json({ error: "Only a Super Admin can set a Super Admin's password." }, { status: 403 });
  }

  const { error } = await admin.auth.admin.updateUserById(targetId, {
    password,
    app_metadata: { must_change_password: temporary },
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true, temporary });
}
