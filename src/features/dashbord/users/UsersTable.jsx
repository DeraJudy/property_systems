"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/superbase/client";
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
  MoreHorizontal,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  UserRound,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { motion } from "framer-motion";
import Link from "next/link";
import { usePermissions } from "@/context/PermissionsContext";

const PAGE_SIZE = 10;

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function displayRole(role) {
  return role
    ? role.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "Unassigned";
}

function initials(name) {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function roleClass(role) {
  if (role === "admin") return "border-primary/20 bg-primary/10 text-primary";
  if (role === "support_worker")
    return "border-accent bg-accent text-foreground";
  return "border-border bg-muted text-foreground";
}

function statusClass(status) {
  if (status === "active")
    return "border-foreground/20 bg-foreground/5 text-foreground";
  if (status === "pending")
    return "border-muted-foreground/20 bg-muted text-muted-foreground";
  return "border-border bg-muted/50 text-muted-foreground";
}

export default function UsersTable() {
  const { hasPermission, loading: authorizationLoading } = usePermissions();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const canViewUsers = hasPermission("users.view");
  const canEditUsers = hasPermission("users.edit");
  const canAssignRoles =
    hasPermission("role_assignments.manage") || hasPermission("roles.edit");
  const canCreateUsers = hasPermission("users.create");

  async function fetchData({ silent = false } = {}) {
    if (!canViewUsers) {
      setLoading(false);
      return;
    }
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const [profilesResult, rolesResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false }),
        canAssignRoles
          ? supabase
              .from("roles")
              .select("id,key,name,is_active")
              .eq("is_active", true)
              .order("name")
          : Promise.resolve({ data: [], error: null }),
      ]);

      if (profilesResult.error) throw profilesResult.error;
      if (rolesResult.error) throw rolesResult.error;
      setUsers(profilesResult.data || []);
      setRoles(rolesResult.data || []);
    } catch (err) {
      console.error("Failed to load users:", err);
      setError(err.message || "Unable to load users.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    if (!authorizationLoading) fetchData();
  }, [authorizationLoading, canViewUsers, canAssignRoles]);

  const filteredUsers = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return users.filter((user) => {
      const haystack = [
        user.full_name,
        user.email,
        user.phone_number,
        user.id,
        user.role,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesSearch = !needle || haystack.includes(needle);
      const matchesRole = selectedRole === "all" || user.role === selectedRole;
      const matchesStatus =
        selectedStatus === "all" || user.status === selectedStatus;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, selectedRole, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  useEffect(() => {
    setPage(1);
  }, [search, selectedRole, selectedStatus]);

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.status === "active").length,
      pending: users.filter((u) => u.status === "pending").length,
      inactive: users.filter(
        (u) => u.status !== "active" && u.status !== "pending",
      ).length,
    }),
    [users],
  );

  async function updateStatus(id, status) {
    if (!canEditUsers) return;
    const { error: updateError } = await supabase
      .from("profiles")
      .update({ status })
      .eq("id", id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setUsers((current) =>
      current.map((user) => (user.id === id ? { ...user, status } : user)),
    );
  }

  async function updateRole(id, roleKey) {
    if (!canAssignRoles) return;
    const targetRole = roles.find((role) => role.key === roleKey);
    if (!targetRole) return;
    const { error: updateError } = await supabase.rpc("assign_user_role", {
      target_user_id: id,
      target_role_id: targetRole.id,
    });
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setUsers((current) =>
      current.map((user) =>
        user.id === id ? { ...user, role: roleKey } : user,
      ),
    );
  }

  if (authorizationLoading || loading) {
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        Loading users…
      </div>
    );
  }

  if (!canViewUsers) {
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
            Complete staff account directory from the database, with role and
            account-state controls governed by RBAC.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => fetchData({ silent: true })}
            disabled={refreshing}
            className="h-11 rounded-xl font-bold"
          >
            <RefreshCw
              className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />{" "}
            Refresh
          </Button>
          {canCreateUsers && (
            <Link href="/users/AddUser">
              <Button className="h-11 rounded-xl px-5 font-bold">
                <UserPlus className="mr-2 h-4 w-4" /> Add User
              </Button>
            </Link>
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
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="h-11 w-full rounded-xl xl:w-52">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="All roles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              {roles.map((role) => (
                <SelectItem key={role.id} value={role.key}>
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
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
        <div className="mt-3 flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          <span>
            {filteredUsers.length} matching user
            {filteredUsers.length === 1 ? "" : "s"}
          </span>
          <span>
            Showing {paginatedUsers.length} of {filteredUsers.length}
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
                  Contact
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">
                  Role
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">
                  Status
                </TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">
                  Created
                </TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedUsers.map((user) => (
                <TableRow
                  key={user.id}
                  className="border-border align-top hover:bg-accent/20"
                >
                  <TableCell className="px-6 py-4">
                    <div className="flex min-w-56 items-center gap-3">
                      {user.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt=""
                          className="h-10 w-10 rounded-full border border-border object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-black text-primary-foreground">
                          {initials(user.full_name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold text-primary">
                          {user.full_name || "Unnamed user"}
                        </p>
                        <p className="mt-0.5 font-mono text-[9px] text-muted-foreground">
                          {user.email || "—"}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                        {user.email || "—"}
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-3.5 w-3.5" />
                        {user.phone_number || "—"}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge
                      variant="outline"
                      className={`rounded-lg px-2 py-1 text-[9px] font-black uppercase tracking-widest ${roleClass(user.role)}`}
                    >
                      {displayRole(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4">
                    <Badge
                      variant="outline"
                      className={`rounded-lg px-2 py-1 text-[9px] font-black uppercase tracking-widest ${statusClass(user.status)}`}
                    >
                      {user.status || "unknown"}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDate(user.created_at)}
                    </div>
                  </TableCell>
                  <TableCell className="py-4 pr-5 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-lg"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="w-64 rounded-xl"
                      >
                        <DropdownMenuItem asChild>
                          <Link href={`/users/${user.id}`}>
                            <UserRound className="mr-2 h-4 w-4" /> View user
                            record
                          </Link>
                        </DropdownMenuItem>
                        {canEditUsers && (
                          <>
                            <DropdownMenuItem
                              onClick={() => updateStatus(user.id, "active")}
                            >
                              Set active
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => updateStatus(user.id, "inactive")}
                            >
                              Set inactive
                            </DropdownMenuItem>
                          </>
                        )}
                        {canAssignRoles && roles.length > 0 && (
                          <DropdownMenuItem asChild>
                            <div className="cursor-default">
                              <ShieldCheck className="mr-2 h-4 w-4" /> Role
                              changes use the role controls
                            </div>
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {paginatedUsers.length === 0 && (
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

        {paginatedUsers.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-border px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                className="rounded-lg"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setPage((value) => Math.min(totalPages, value + 1))
                }
                className="rounded-lg"
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      <Card className="rounded-2xl border-border bg-muted/20 p-4">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">
          Database fields currently surfaced
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-4">
          <span>
            <b className="text-foreground">Name:</b> full_name
          </span>
          <span>
            <b className="text-foreground">Email:</b> email
          </span>
          <span>
            <b className="text-foreground">Phone:</b> phone_number
          </span>
          <span>
            <b className="text-foreground">Role:</b> role
          </span>
          <span>
            <b className="text-foreground">Status:</b> status
          </span>
          <span>
            <b className="text-foreground">Avatar:</b> avatar_url
          </span>
          <span>
            <b className="text-foreground">Created:</b> created_at
          </span>
          <span>
            <b className="text-foreground">ID:</b> id
          </span>
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          Authentication secrets and credentials are intentionally not exposed
          to the browser.
        </p>
      </Card>
    </motion.div>
  );
}
