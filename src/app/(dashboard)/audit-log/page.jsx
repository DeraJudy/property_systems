"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import PageBanner from "@/components/dashboard/PageBanner";
import { supabase } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  RefreshCw,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

const PAGE_SIZE = 50;

const actionMeta = {
  CREATE: {
    label: "Created",
    className: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  UPDATE: {
    label: "Updated",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  DELETE: {
    label: "Deleted",
    className: "bg-red-100 text-red-800 border-red-200",
  },
};

function formatDateTime(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "medium",
  }).format(new Date(value));
}

function prettyTableName(value) {
  return (value || "Unknown")
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function JsonBlock({ value }) {
  return (
    <pre className="max-h-80 overflow-auto rounded-lg border bg-muted/30 p-4 text-xs leading-5">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export default function AuditLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUserRole, setCurrentUserRole] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);

  const [search, setSearch] = useState("");
  const [action, setAction] = useState("all");
  const [table, setTable] = useState("all");
  const [actor, setActor] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const loadLogs = useCallback(async () => {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setCurrentUserRole(null);
        throw new Error("You must be signed in to view audit logs.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      const role = profile?.role?.toLowerCase()?.trim();
      setCurrentUserRole(role);

      if (!["admin", "cys_admin"].includes(role)) {
        throw new Error("You do not have permission to view audit logs.");
      }

      let query = supabase
        .from("audit_logs")
        .select(
          "id, actor_user_id, actor_name, action, table_name, record_id, changed_fields, old_data, new_data, created_at"
        )
        .order("created_at", { ascending: false });

      if (action !== "all") query = query.eq("action", action);
      if (table !== "all") query = query.eq("table_name", table);
      if (actor.trim()) {
        query = query.ilike("actor_name", `%${actor.trim()}%`);
      }
      if (search.trim()) {
        const q = search.trim().replaceAll(",", " ");
        query = query.or(
          `table_name.ilike.%${q}%,record_id.ilike.%${q}%,actor_name.ilike.%${q}%`
        );
      }
      if (from) query = query.gte("created_at", `${from}T00:00:00.000Z`);
      if (to) query = query.lte("created_at", `${to}T23:59:59.999Z`);

      const { data, error } = await query.limit(2000);
      if (error) throw error;

      setLogs(data || []);
      setPage(1);
    } catch (error) {
      setLogs([]);
      toast.error(error.message || "Unable to load audit logs.");
    } finally {
      setLoading(false);
    }
  }, [action, actor, from, search, table, to]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const tableOptions = useMemo(
    () =>
      [...new Set(logs.map((log) => log.table_name).filter(Boolean))].sort(),
    [logs]
  );

  const paginatedLogs = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return logs.slice(start, start + PAGE_SIZE);
  }, [logs, page]);

  const pageCount = Math.max(1, Math.ceil(logs.length / PAGE_SIZE));

  const clearFilters = () => {
    setSearch("");
    setAction("all");
    setTable("all");
    setActor("");
    setFrom("");
    setTo("");
  };

  if (!loading && currentUserRole && !["admin", "cys_admin"].includes(currentUserRole)) {
    return null;
  }

  return (
    <main className="p-6 md:p-10">
      <PageBanner
        title="Audit Log"
        subtitle="A tamper-resistant record of who created, changed, or deleted records, with exact timestamps and change details."
        category="compliance"
      />

      <div className="mt-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <Activity className="h-5 w-5" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  Events
                </p>
                <p className="text-2xl font-bold">{logs.length.toLocaleString()}</p>
              </div>
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <UserRound className="h-5 w-5" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  People
                </p>
                <p className="text-2xl font-bold">
                  {new Set(logs.map((log) => log.actor_user_id).filter(Boolean)).size}
                </p>
              </div>
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-5 w-5" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  CRUD Coverage
                </p>
                <p className="text-2xl font-bold">Create · Update · Delete</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search table, record ID or person..."
                className="pl-9"
              />
            </div>

            <div className="w-full xl:w-44">
              <label className="mb-1 block text-xs text-muted-foreground">Action</label>
              <Select value={action} onValueChange={setAction}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All actions</SelectItem>
                  <SelectItem value="CREATE">Created</SelectItem>
                  <SelectItem value="UPDATE">Updated</SelectItem>
                  <SelectItem value="DELETE">Deleted</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full xl:w-52">
              <label className="mb-1 block text-xs text-muted-foreground">Table</label>
              <Select value={table} onValueChange={setTable}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All tables</SelectItem>
                  {tableOptions.map((name) => (
                    <SelectItem key={name} value={name}>
                      {prettyTableName(name)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-full xl:w-48">
              <label className="mb-1 block text-xs text-muted-foreground">User</label>
              <Input
                value={actor}
                onChange={(event) => setActor(event.target.value)}
                placeholder="Name"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-muted-foreground">From</label>
              <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
            </div>

            <div>
              <label className="mb-1 block text-xs text-muted-foreground">To</label>
              <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
            </div>

            <Button variant="outline" onClick={clearFilters} className="gap-2">
              <Filter className="h-4 w-4" />
              Clear
            </Button>

            <Button variant="outline" onClick={loadLogs} disabled={loading} className="gap-2">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/30">
                <tr className="text-left">
                  <th className="px-5 py-3 font-medium">Date & time</th>
                  <th className="px-5 py-3 font-medium">Who</th>
                  <th className="px-5 py-3 font-medium">Action</th>
                  <th className="px-5 py-3 font-medium">What</th>
                  <th className="px-5 py-3 font-medium">Record</th>
                  <th className="px-5 py-3 font-medium">Changes</th>
                  <th className="px-5 py-3 font-medium text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center text-muted-foreground">
                      Loading audit history...
                    </td>
                  </tr>
                ) : paginatedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-16 text-center text-muted-foreground">
                      No audit events match your filters.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => {
                    const meta = actionMeta[log.action] || actionMeta.UPDATE;
                    return (
                      <tr key={log.id} className="hover:bg-muted/20">
                        <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                          {formatDateTime(log.created_at)}
                        </td>
                        <td className="px-5 py-4 font-medium">
                          {log.actor_name || "System"}
                        </td>
                        <td className="px-5 py-4">
                          <Badge variant="outline" className={meta.className}>
                            {meta.label}
                          </Badge>
                        </td>
                        <td className="px-5 py-4">
                          {prettyTableName(log.table_name)}
                        </td>
                        <td className="max-w-48 truncate px-5 py-4 font-mono text-xs">
                          {log.record_id || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1">
                            {(log.changed_fields || []).slice(0, 4).map((field) => (
                              <Badge key={field} variant="secondary" className="font-normal">
                                {field}
                              </Badge>
                            ))}
                            {(log.changed_fields || []).length > 4 && (
                              <Badge variant="secondary" className="font-normal">
                                +{log.changed_fields.length - 4}
                              </Badge>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedLog(log)}
                            className="gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            View
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t px-5 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {logs.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
              {Math.min(page * PAGE_SIZE, logs.length)} of {logs.length}
            </p>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs text-muted-foreground">
                Page {page} of {pageCount}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= pageCount}
                onClick={() => setPage((current) => current + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Dialog open={!!selectedLog} onOpenChange={(open) => !open && setSelectedLog(null)}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Audit Event #{selectedLog?.id}</DialogTitle>
          </DialogHeader>

          {selectedLog && (
            <div className="space-y-6">
              <div className="grid gap-4 rounded-lg border p-4 md:grid-cols-4">
                <div>
                  <p className="text-xs text-muted-foreground">Who</p>
                  <p className="font-medium">{selectedLog.actor_name || "System"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Action</p>
                  <p className="font-medium">{selectedLog.action}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Table / record</p>
                  <p className="font-medium">
                    {prettyTableName(selectedLog.table_name)} / {selectedLog.record_id || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Timestamp</p>
                  <p className="font-medium">{formatDateTime(selectedLog.created_at)}</p>
                </div>
              </div>

              <section>
                <h3 className="mb-2 text-sm font-semibold">Changed fields</h3>
                <div className="flex flex-wrap gap-2">
                  {(selectedLog.changed_fields || []).map((field) => (
                    <Badge key={field} variant="secondary">
                      {field}
                    </Badge>
                  ))}
                </div>
              </section>

              {selectedLog.old_data && (
                <section>
                  <h3 className="mb-2 text-sm font-semibold">Before</h3>
                  <JsonBlock value={selectedLog.old_data} />
                </section>
              )}

              {selectedLog.new_data && (
                <section>
                  <h3 className="mb-2 text-sm font-semibold">After</h3>
                  <JsonBlock value={selectedLog.new_data} />
                </section>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
