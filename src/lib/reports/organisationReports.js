// Helpers for the daily report crons: each top organisation gets its own report, built from
// its own records (its sub-organisations included) and sent to its own people.

/** Every organisation, and a way to find the top organisation of any of them. */
export async function loadOrganisationTree(supabase) {
  const { data, error } = await supabase.from("organisations").select("id, name, parent_organisation_id, status");
  if (error) throw error;
  const byId = new Map((data || []).map((o) => [o.id, o]));
  const rootOf = (id) => {
    let current = byId.get(id);
    for (let depth = 0; current?.parent_organisation_id && byId.has(current.parent_organisation_id) && depth < 20; depth++) {
      current = byId.get(current.parent_organisation_id);
    }
    return current?.id ?? null;
  };
  const roots = (data || []).filter((o) => rootOf(o.id) === o.id && o.status !== "Inactive");
  return { roots, rootOf };
}

/** The email addresses of each top organisation's active Admins: Map(rootId -> [email]). */
export async function adminEmailsByRoot(supabase, rootOf) {
  const [{ data: admins, error: adminError }, { data: memberships, error: membershipError }] = await Promise.all([
    supabase.from("profiles").select("id, email, status, roles!inner(key)").eq("roles.key", "admin"),
    supabase.from("organisation_memberships").select("user_id, organisation_id").eq("is_active", true),
  ]);
  if (adminError) throw adminError;
  if (membershipError) throw membershipError;
  const emailOf = new Map(
    (admins || [])
      .filter((p) => p.status === "active" && String(p.email || "").includes("@"))
      .map((p) => [p.id, String(p.email).trim().toLowerCase()]),
  );
  const out = new Map();
  for (const m of memberships || []) {
    const email = emailOf.get(m.user_id);
    const root = rootOf(m.organisation_id);
    if (!email || !root) continue;
    if (!out.has(root)) out.set(root, new Set());
    out.get(root).add(email);
  }
  return new Map([...out].map(([root, set]) => [root, [...set]]));
}

/** The top organisations a signed-in person belongs to (for manual runs). */
export async function callerRootIds(sessionSupabase, rootOf) {
  const { data, error } = await sessionSupabase.rpc("my_organisation_ids");
  if (error) throw error;
  return new Set((data || []).map(rootOf).filter(Boolean));
}

/** The email settings of an organisation, read with the server's own connection. */
export async function emailSettingsOf(supabase, organisationId) {
  const { data, error } = await supabase.rpc("organisation_email_settings", { p_organisation_id: organisationId });
  if (error) throw error;
  return data;
}

const EMAIL_RE = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-z]{2,}$/i;

/** Lower-cased, valid, each once. */
export function cleanEmails(list) {
  return [...new Set((list || []).map((e) => String(e || "").trim().toLowerCase()).filter((e) => EMAIL_RE.test(e)))];
}
