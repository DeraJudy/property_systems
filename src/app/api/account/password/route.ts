import { NextResponse } from "next/server";
import { createClient } from "@/lib/superbase/server";
import { createAdminClient, MIN_PASSWORD_LENGTH } from "@/lib/superbase/admin";

// A signed-in person sets their own new password. This also clears the
// "must change password" mark an admin may have set with a temporary password.
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (password.length < MIN_PASSWORD_LENGTH) {
    return NextResponse.json({ error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Your link has expired. Please request a new one." }, { status: 401 });

  const { error } = await createAdminClient().auth.admin.updateUserById(user.id, {
    password,
    app_metadata: { must_change_password: false },
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
