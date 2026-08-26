import { createClient } from "@/lib/superbase/server";

/**
 * Server-side audit log reader.
 * Writes are handled by the database trigger, so application code cannot
 * forget to log a CRUD operation.
 */
export async function getAuditLogs({
  action = "all",
  table = "all",
  actor = "",
  search = "",
  from = "",
  to = "",
  limit = 500,
} = {}) {
  const supabase = await createClient();

  let query = supabase
    .from("audit_logs")
    .select(
      "id, actor_user_id, actor_name, action, table_name, record_id, changed_fields, old_data, new_data, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (action !== "all") query = query.eq("action", action);
  if (table !== "all") query = query.eq("table_name", table);
  if (actor) query = query.ilike("actor_name", `%${actor}%`);
  if (search) {
    query = query.or(
      `table_name.ilike.%${search}%,record_id.ilike.%${search}%,actor_name.ilike.%${search}%`
    );
  }
  if (from) query = query.gte("created_at", `${from}T00:00:00.000Z`);
  if (to) query = query.lte("created_at", `${to}T23:59:59.999Z`);

  const { data, error } = await query;
  if (error) throw error;

  return data ?? [];
}
