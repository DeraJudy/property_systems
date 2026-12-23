import { NextResponse } from "next/server";
import { createClient } from "@/lib/superbase/server";
import { createAdminClient } from "@/lib/superbase/admin";

type Blocker = { table_name: string; row_count: number };

// Plain names for the records that stop a delete.
const RECORD_LABELS: Record<string, string> = {
  support_logs: "support logs",
  coredocuments: "documents",
  files: "files",
  kws_documents: "key-work session documents",
  missing_episodes: "missing episodes",
  serious_incidents: "serious incidents",
  support_plan_versions: "support plans",
  resident_tile_forms: "resident forms",
  resident_tile_form_versions: "resident form versions",
  resident_referrals: "referrals",
  expenses: "expenses",
  hr_documents: "HR documents",
  staff_actions: "staff actions",
  tasks: "tasks",
  properties: "properties",
  organisations: "organisations",
  organisation_memberships: "memberships they set up",
  maintenance_jobs: "maintenance jobs",
  pa_notifications: "PA notifications",
  qa_issues: "quality issues",
  audit_findings: "audit findings",
  org_compliance_items: "compliance items",
  tile_visibility: "tile settings",
  property_tile_applicability: "property tile settings",
  inbox: "inbox items",
  service_user_onboarding_evidence: "onboarding evidence",
};

type AdminClient = ReturnType<typeof createAdminClient>;

async function checkCaller(
  targetId: string,
): Promise<{ error: NextResponse; admin?: never } | { error?: never; admin: AdminClient }> {
  const supabase = await createClient();
  const {
    data: { user: caller },
  } = await supabase.auth.getUser();
  if (!caller) return { error: NextResponse.json({ error: "Please sign in again." }, { status: 401 }) };
  if (caller.id === targetId) {
    return { error: NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 }) };
  }

  const [{ data: permissions }, { data: myRoles }] = await Promise.all([
    supabase.rpc("get_my_permissions"),
    supabase.rpc("get_my_roles"),
  ]);
  if (!(permissions ?? []).some((p) => p.permission_key === "users.delete")) {
    return { error: NextResponse.json({ error: "You do not have permission to delete users." }, { status: 403 }) };
  }
  const callerIsSuperAdmin = (myRoles ?? []).some((role) => role.key === "super_admin" && role.is_active);

  // The person must be in one of the caller's organisations (Regwell staff reach everyone).
  const { data: inScope, error: scopeError } = await supabase.rpc("user_in_my_scope" as never, { target_user_id: targetId } as never);
  if (scopeError) return { error: NextResponse.json({ error: scopeError.message }, { status: 500 }) };
  if (inScope !== true) return { error: NextResponse.json({ error: "This person is not in your organisation." }, { status: 403 }) };

  const admin = createAdminClient();
  const { data: targetRoles, error: rolesError } = await admin
    .from("user_roles")
    .select("roles(key)")
    .eq("user_id", targetId);
  if (rolesError) return { error: NextResponse.json({ error: rolesError.message }, { status: 500 }) };
  const targetIsSuperAdmin = (targetRoles ?? []).some(
    (row) => (row.roles as { key?: string } | null)?.key === "super_admin",
  );
  if (targetIsSuperAdmin && !callerIsSuperAdmin) {
    return { error: NextResponse.json({ error: "Only a Super Admin can delete a Super Admin." }, { status: 403 }) };
  }
  return { admin };
}

async function findHistory(admin: AdminClient, targetId: string) {
  const { data, error } = await admin.rpc("user_deletion_blockers" as never, { target: targetId } as never);
  if (error) throw new Error(error.message);
  return ((data ?? []) as Blocker[]).map((row) => ({
    label: RECORD_LABELS[row.table_name] ?? row.table_name.replaceAll("_", " "),
    count: Number(row.row_count),
  }));
}

// Can this person be deleted? Lists any records that would stop it.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: targetId } = await params;
  const checked = await checkCaller(targetId);
  if (checked.error) return checked.error;
  try {
    const history = await findHistory(checked.admin, targetId);
    return NextResponse.json({ canDelete: history.length === 0, history });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

// Deletes the account, only when nothing in Regwell points at it.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: targetId } = await params;
  const checked = await checkCaller(targetId);
  if (checked.error) return checked.error;
  const { admin } = checked;

  try {
    const history = await findHistory(admin, targetId);
    if (history.length) {
      return NextResponse.json(
        { error: "This person has records in Regwell, so set them inactive instead.", history },
        { status: 409 },
      );
    }
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }

  // Removing the sign-in account also removes their profile, roles and access rows.
  const { error } = await admin.auth.admin.deleteUser(targetId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
