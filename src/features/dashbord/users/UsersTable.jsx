"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/superbase/client";
import { usePermissions } from "@/context/PermissionsContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Filter,
  RefreshCw,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  UserCheck,
  UserX,
  KeyRound,
  Trash2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import Link from "next/link";
import UserViewModal from "./UserViewModal";
import UserEditModal from "./UserEditModal";
import PasswordDialog from "@/features/access/PasswordDialog";
import DeleteUserDialog from "@/features/access/DeleteUserDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

const PAGE_SIZE = 10;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date);
};

const roleName = (user, roles) =>
  user.roles?.name ||
  roles.find((role) => role.id === user.role_id)?.name ||
  "Unassigned"
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const initials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase() || "?";

export default function UsersTable() {
  const { hasPermission, loading: authorizationLoading, userId: myUserId } = usePermissions();
  const canView = hasPermission("users.view");
  const canEdit = hasPermission("users.edit");
  const canAssignRoles = hasPermission("role_assignments.manage");
  const canCreate = hasPermission("users.create");
  const canDelete = hasPermission("users.delete");

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [viewUserId, setViewUserId] = useState(null);
  const [editUserId, setEditUserId] = useState(null);
  const [statusUser, setStatusUser] = useState(null);
  const [passwordUser, setPasswordUser] = useState(null);
  const [deleteUser, setDeleteUser] = useState(null);

  async function fetchData(silent = false) {
    if (!canView) {
      setLoading(false);
      return;
    }
    silent ? setRefreshing(true) : setLoading(true);
    setError("");

    const [profilesResult, rolesResult, membershipsResult, globalResult, userServicesResult] = await Promise.all([
      supabase
        .from("profiles")
        .select(
          "id,full_name,email,created_at,role,role_id,status,avatar_url,phone_number,roles:role_id(id,key,name,is_active)",
        )
        .order("created_at", { ascending: false }),
      supabase.from("roles").select("id,key,name,description,is_system,is_active,created_at,updated_at").order("name"),
      supabase.from("organisation_memberships").select("user_id,organisation_id,is_active,organisations(id,name,status)").eq("is_active", true),
      supabase.from("user_global_access").select("user_id,is_active").eq("is_active", true),
      supabase.from("user_services").select("user_id,services(id,name)"),
    ]);

    if (profilesResult.error) {
      setError(profilesResult.error.message);
      setUsers([]);
    } else {
      // User rows are enriched with organisation scope below.
    }

    if (rolesResult.error) {
      setError((current) => current || rolesResult.error.message);
    } else {
      setRoles(rolesResult.data || []);
    }
    if (membershipsResult.error) setError((current) => current || membershipsResult.error.message);
    if (globalResult.error) setError((current) => current || globalResult.error.message);
    const membershipsByUser = {};
    (membershipsResult.data || []).forEach((m) => {
      if (!membershipsByUser[m.user_id]) membershipsByUser[m.user_id] = [];
      if (m.organisations) membershipsByUser[m.user_id].push(m.organisations);
    });
    const globalUsers = new Set((globalResult.data || []).map((g) => g.user_id));
    // Outside auditors can be limited to services (for example GCH or Ofsted-registered).
    if (userServicesResult.error) setError((current) => current || userServicesResult.error.message);
    const servicesByUser = {};
    (userServicesResult.data || []).forEach((row) => {
      if (!servicesByUser[row.user_id]) servicesByUser[row.user_id] = [];
      if (row.services) servicesByUser[row.user_id].push(row.services);
    });
    if (!profilesResult.error) {
      setUsers((profilesResult.data || []).map((u) => ({
        ...u,
        __organisations: membershipsByUser[u.id] || [],
        __global_scope: globalUsers.has(u.id),
        __services: servicesByUser[u.id] || [],
      })));
    }

    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => {
    if (!authorizationLoading) fetchData();
  }, [authorizationLoading, canView]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const rn = roleName(u, roles);
      const haystack = [u.full_name, u.email, u.phone_number, u.id, rn]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return (
        (!q || haystack.includes(q)) &&
        (roleFilter === "all" || u.role_id === roleFilter) &&
        (statusFilter === "all" || u.status === statusFilter)
      );
    });
  }, [users, roles, search, roleFilter, statusFilter]);

  useEffect(() => setPage(1), [search, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.status === "active").length,
      pending: users.filter((u) => u.status === "pending").length,
      inactive: users.filter((u) => u.status === "inactive").length,
    }),
    [users],
  );

  if (authorizationLoading || loading) {
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        Loading users…
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        You do not have permission to view users.
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 p-6 sm:p-8 lg:p-10"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">
            Administration
          </p>
          <h1 className="text-3xl font-black tracking-tight text-primary sm:text-4xl">
            Users
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Manage staff accounts, roles and account status.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="h-11 rounded-xl font-bold"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />{" "}
            Refresh
          </Button>
          {canCreate && (
            <a href="https://www.regwell.co.uk/users" target="_blank" rel="noopener noreferrer" title="Invite people from the new Regwell's Users page">
              <Button className="h-11 rounded-xl px-5 font-bold">
                <UserPlus className="mr-2 h-4 w-4" /> Invite user
              </Button>
            </a>
          )}
        </div>
      </div>

      {error && (
        <Card className="border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Total users", stats.total],
          ["Active", stats.active],
          ["Pending", stats.pending],
          ["Inactive", stats.inactive],
        ].map(([label, value]) => (
          <Card
            key={label}
            className="rounded-2xl border-border bg-card p-4 shadow-sm"
          >
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              {label}
            </p>
            <p className="mt-2 text-2xl font-black text-primary">{value}</p>
          </Card>
        ))}
      </div>

      <Card className="rounded-2xl border-border bg-card p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone, role or user ID…"
              className="h-11 rounded-xl pl-11"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="h-11 w-full rounded-xl xl:w-56">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="All roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {roles
                .filter((r) => r.is_active)
                .map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-11 w-full rounded-xl xl:w-48">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="mt-3 flex justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <span>
            {filtered.length} matching user{filtered.length === 1 ? "" : "s"}
          </span>
          <span>
            Showing {rows.length} of {filtered.length}
          </span>
        </div>
      </Card>

      <Card className="overflow-hidden rounded-3xl border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="h-14 px-6 text-[10px] font-black uppercase tracking-widest">
                  User
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">
                  Role
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">
                  Can see
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">
                  Status
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">
                  Created
                </TableHead>
                <TableHead className="w-36 text-right text-[10px] font-black uppercase tracking-widest">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((user) => {
                const rn = roleName(user, roles);
                const active = user.status === "active";
                return (
                  <TableRow key={user.id} className="border-border">
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-black text-foreground overflow-hidden">
                          {user.avatar_url ? (
                            <img
                              src={user.avatar_url}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            initials(user.full_name || user.email)
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">
                            {user.full_name || user.email || "Unnamed user"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {user.email || " - "}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="rounded-lg">
                        {rn}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.__global_scope ? (
                        <Badge variant="outline" className="rounded-lg">Everything (Super Admin)</Badge>
                      ) : user.__services?.length ? (
                        <div className="flex max-w-[260px] flex-wrap gap-1">
                          {user.__services.map((service) => (
                            <Badge key={service.id} variant="outline" className="rounded-lg font-normal">
                              {service.name} only
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <div className="flex max-w-[260px] flex-wrap gap-1">
                          {(user.__organisations || []).map((org) => (
                            <Badge key={org.id} variant="outline" className="rounded-lg font-normal">
                              {org.name}
                            </Badge>
                          ))}
                          {!user.__organisations?.length && <span className="text-muted-foreground">—</span>}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="rounded-lg">
                        {user.status || "unknown"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(user.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 rounded-lg"
                          title="View user"
                          aria-label="View user"
                          onClick={() => setViewUserId(user.id)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg"
                            title="Edit user"
                            aria-label="Edit user"
                            onClick={() => setEditUserId(user.id)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        )}
                        {canEdit && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg"
                            title={active ? "Set inactive" : "Set active"}
                            aria-label={active ? "Set inactive" : "Set active"}
                            onClick={() => setStatusUser(user)}
                          >
                            {active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                          </Button>
                        )}
                        {canEdit && user.id !== myUserId && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg"
                            title="Password"
                            aria-label="Password"
                            onClick={() => setPasswordUser(user)}
                          >
                            <KeyRound className="h-4 w-4" />
                          </Button>
                        )}
                        {canDelete && user.id !== myUserId && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg text-destructive hover:text-destructive"
                            title="Delete user"
                            aria-label="Delete user"
                            onClick={() => setDeleteUser(user)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {!rows.length && (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="h-40 text-center text-sm text-muted-foreground"
                  >
                    No users match the current filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        {rows.length > 0 && (
          <div className="flex items-center justify-between border-t border-border px-6 py-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>


      <UserViewModal
        userId={viewUserId}
        open={!!viewUserId}
        onOpenChange={(open) => !open && setViewUserId(null)}
        onEdit={(user) => { setViewUserId(null); setEditUserId(user.id); }}
      />
      <UserEditModal
        userId={editUserId}
        open={!!editUserId}
        onOpenChange={(open) => !open && setEditUserId(null)}
        onSaved={() => { setEditUserId(null); fetchData(true); }}
      />
      <PasswordDialog key={passwordUser?.id ?? "closed"} person={passwordUser} onClose={() => setPasswordUser(null)} />
      <DeleteUserDialog
        key={deleteUser?.id ?? "closed-delete"}
        person={deleteUser}
        onClose={() => setDeleteUser(null)}
        onDeleted={() => { setDeleteUser(null); fetchData(true); }}
        onSetInactive={(person) => { setDeleteUser(null); setStatusUser(person); }}
      />

      <AlertDialog open={!!statusUser} onOpenChange={(open) => !open && setStatusUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{statusUser?.status === "active" ? "Set user inactive?" : "Set user active?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {statusUser?.status === "active"
                ? `This will mark ${statusUser?.full_name || "this user"} as inactive. Their existing permissions remain assigned, but the account status will be inactive.`
                : `This will mark ${statusUser?.full_name || "this user"} as active.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={async () => {
              if (!statusUser) return;
              const nextStatus = statusUser.status === "active" ? "inactive" : "active";
              const { error: updateError } = await supabase.rpc("update_user_profile", {
                target_user_id: statusUser.id,
                new_full_name: statusUser.full_name || "",
                new_phone_number: statusUser.phone_number || "",
                new_avatar_url: statusUser.avatar_url || "",
                new_status: nextStatus,
                target_role_id: statusUser.role_id || null,
              });
              if (updateError) setError(updateError.message);
              else await fetchData(true);
              setStatusUser(null);
            }}>
              Confirm change
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
