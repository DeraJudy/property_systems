"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Eye,
  Filter,
  Globe2,
  Loader2,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/lib/superbase/client";
import { usePermissions } from "@/context/PermissionsContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import OrganisationFormModal from "./OrganisationFormModal";
import OrganisationDetailsModal from "./OrganisationDetailsModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

export default function OrganisationsPage() {
  const { hasPermission } = usePermissions();
  const canView = hasPermission("organisations.view");
  const canManage = hasPermission("organisations.manage");
  const canManageAccess = hasPermission("organisation_access.manage");

  const [data, setData] = useState({ organisations: [], users: [], roles: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [mounted, setMounted] = useState(false);

  const loadData = useCallback(async () => {
    if (!canView) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data: result, error } = await supabase.rpc(
        "get_organisation_admin_data",
      );
      if (error) throw error;
      const next = result || {};
      setData({
        organisations: Array.isArray(next.organisations)
          ? next.organisations
          : [],
        users: Array.isArray(next.users) ? next.users : [],
        roles: Array.isArray(next.roles) ? next.roles : [],
      });
    } catch (error) {
      console.error("Organisation administration load failed:", error);
      toast.error(
        error?.message || "Failed to load organisation administration",
      );
    } finally {
      setLoading(false);
    }
  }, [canView]);

  useEffect(() => {
    setMounted(true);
    void loadData();
  }, [loadData]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.organisations.filter((org) => {
      const matchesSearch =
        !query ||
        `${org.name} ${org.parent_name || ""}`.toLowerCase().includes(query);
      const matchesStatus =
        statusFilter === "all" || org.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [data.organisations, search, statusFilter]);

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      const { error } = await supabase.rpc("delete_organisation", {
        target_organisation_id: deleteTarget.id,
      });
      if (error) throw error;
      toast.success("Organisation deleted");
      setDeleteTarget(null);
      await loadData();
    } catch (error) {
      toast.error(error?.message || "Unable to delete organisation");
    }
  }

  if (!mounted) return null;

  if (!canView) {
    return (
      <div className="p-8 text-sm text-muted-foreground">
        You do not have permission to view organisation administration.
      </div>
    );
  }

  const globalUsers = data.users.filter((user) => user.is_global).length;
  const scopedUsers = data.users.filter(
    (user) => !user.is_global && (user.organisation_ids || []).length > 0,
  ).length;
  const activeOrgs = data.organisations.filter(
    (org) => org.status === "Active",
  ).length;

  return (
    <div className="m-[20px] max-w-[1200px] space-y-6 p-4 md:p-0">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <motion.div
          variants={item}
          className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              <ShieldCheck className="h-4 w-4" /> Organisation administration
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              Organisations
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Manage the organisation hierarchy, membership and operational
              scope without bypassing RBAC.
            </p>
          </div>
          {canManage && (
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add organisation
            </Button>
          )}
        </motion.div>

        <motion.div
          variants={item}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <SummaryCard
            icon={Building2}
            label="Organisations"
            value={data.organisations.length}
          />
          <SummaryCard icon={Building2} label="Active" value={activeOrgs} />
          <SummaryCard icon={Globe2} label="Super Admins" value={globalUsers} />
          <SummaryCard icon={Users} label="Scoped users" value={scopedUsers} />
        </motion.div>

        <motion.div variants={item} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search organisations or parent…"
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Onboarding">Onboarding</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        <motion.div variants={item}>
          <Card className="overflow-hidden border-border bg-card shadow-sm">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Organisation</TableHead>
                  <TableHead>Structure</TableHead>
                  <TableHead className="text-center">Members</TableHead>
                  <TableHead className="text-center">Properties</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right px-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-40 text-center">
                      <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-40 text-center text-muted-foreground"
                    >
                      No organisations found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((org) => (
                    <TableRow key={org.id} className="hover:bg-muted/40">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold">{org.name}</p>
                            <p className="text-xs text-muted-foreground">
                              Created {formatDate(org.created_at)}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {org.parent_name ? (
                          <div className="text-sm">
                            <span className="text-muted-foreground">
                              Child of
                            </span>{" "}
                            {org.parent_name}
                          </div>
                        ) : (
                          <Badge variant="outline">Top level</Badge>
                        )}
                        {org.child_count > 0 && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {org.child_count} child{" "}
                            {org.child_count === 1
                              ? "organisation"
                              : "organisations"}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-center font-semibold">
                        {org.member_count ?? 0}
                      </TableCell>
                      <TableCell className="text-center font-semibold">
                        {org.property_count ?? 0}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{org.status}</Badge>
                      </TableCell>
                      <TableCell className="px-6 text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="View organisation"
                            onClick={() => setSelected(org)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Edit organisation"
                              onClick={() => setEditing(org)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                          {canManage && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Delete organisation"
                              onClick={() => setDeleteTarget(org)}
                            >
                              <span className="text-destructive">×</span>
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </motion.div>

        <motion.div
          variants={item}
          className="rounded-2xl border border-border bg-muted/30 p-5 text-sm"
        >
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">RBAC + organisation scope</p>
              <p className="mt-1 text-muted-foreground leading-6">
                A role determines capabilities. Everyone works in one
                organisation; outside auditors can be limited to services
                (such as GCH or Ofsted-registered) on the Users page. Only
                Super Admins see everything.
              </p>
              {!canManageAccess && (
                <p className="mt-2 text-xs text-muted-foreground">
                  You can view organisations but do not have permission to
                  change user organisation scope.
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>

      <OrganisationFormModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        organisations={data.organisations}
        onSaved={loadData}
      />
      <OrganisationFormModal
        open={Boolean(editing)}
        onOpenChange={(open) => !open && setEditing(null)}
        organisation={editing}
        organisations={data.organisations}
        onSaved={async () => {
          setEditing(null);
          await loadData();
        }}
      />
      <OrganisationDetailsModal
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        organisation={selected}
        organisations={data.organisations}
        users={data.users}
        roles={data.roles}
        onChanged={async () => {
          setSelected(null);
          await loadData();
        }}
      />

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the organisation record. Deletion is
              blocked by the database when dependent properties, members or
              child organisations still exist.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>
              Confirm delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value }) {
  return (
    <Card className="border-border p-4 shadow-sm">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <p className="mt-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </Card>
  );
}

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return "—";
  }
}
