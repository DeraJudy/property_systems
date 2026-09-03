"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  ChevronRight,
  Globe2,
  Loader2,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/superbase/client";
import { usePermissions } from "@/context/PermissionsContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function initials(name, email) {
  const source = name || email || "User";
  return source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "U";
}

export default function OrganisationDetailsModal({
  open,
  onOpenChange,
  organisation,
  organisations,
  users,
  roles,
  onChanged,
}) {
  const { hasPermission } = usePermissions();
  const canManageAccess = hasPermission("organisation_access.manage");
  const canManageMemberships = hasPermission("organisation_memberships.manage") || canManageAccess;
  const canManageRoles = hasPermission("role_assignments.manage");

  const [tab, setTab] = useState("overview");
  const [memberSearch, setMemberSearch] = useState("");
  const [savingUserId, setSavingUserId] = useState(null);
  const [pendingChange, setPendingChange] = useState(null);

  useEffect(() => {
    if (open) {
      setTab("overview");
      setMemberSearch("");
    }
  }, [open, organisation?.id]);

  const people = useMemo(() => {
    if (!organisation) return [];
    const query = memberSearch.trim().toLowerCase();
    const rows = users || [];
    return query
      ? rows.filter((user) => `${user.full_name || ""} ${user.email || ""} ${user.role_name || ""}`.toLowerCase().includes(query))
      : rows;
  }, [users, organisation, memberSearch]);

  const memberCount = useMemo(
    () => people.filter((user) => user.is_global || user.organisation_ids?.includes(organisation?.id)).length,
    [people, organisation?.id],
  );

  const children = useMemo(
    () => (organisations || []).filter((item) => item.parent_organisation_id === organisation?.id),
    [organisations, organisation?.id],
  );

  function requestMembershipChange(user) {
    if (!organisation || !canManageMemberships) return;
    const member = Boolean(user.is_global || user.organisation_ids?.includes(organisation.id));
    setPendingChange({ type: "membership", user, nextMember: !member });
  }

  async function toggleMembership(user) {
    if (!organisation || !canManageMemberships) return;
    setSavingUserId(user.id);
    try {
      const current = user.organisation_ids || [];
      const next = current.includes(organisation.id)
        ? current.filter((id) => id !== organisation.id)
        : [...current, organisation.id];

      if (!next.length) {
        toast.error("A user must retain at least one organisation unless they have global scope.");
        return;
      }

      const { error } = await supabase.rpc("set_user_organisation_scope", {
        target_user_id: user.id,
        make_global: Boolean(user.is_global),
        organisation_ids: next,
      });
      if (error) throw error;
      toast.success(current.includes(organisation.id) ? "Organisation access removed" : "User added to organisation");
      onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Unable to change organisation membership");
    } finally {
      setSavingUserId(null);
    }
  }

  function requestGlobalChange(user, global) {
    if (!canManageAccess) return;
    setPendingChange({ type: "global", user, global });
  }

  async function setUserGlobal(user, global) {
    if (!canManageAccess) return;
    setSavingUserId(user.id);
    try {
      const organisationIds = user.organisation_ids || [];
      if (!global && !organisationIds.length) {
        toast.error("Select an organisation before removing global access.");
        return;
      }
      const { error } = await supabase.rpc("set_user_organisation_scope", {
        target_user_id: user.id,
        make_global: global,
        organisation_ids: organisationIds,
      });
      if (error) throw error;
      toast.success(global ? "Global operational scope granted" : "Global scope removed");
      onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Unable to change global scope");
    } finally {
      setSavingUserId(null);
    }
  }

  function requestRoleChange(user, roleId) {
    if (!canManageRoles) return;
    const role = roles.find((item) => item.id === roleId);
    if (!role || roleId === user.role_id) return;
    setPendingChange({ type: "role", user, roleId, roleName: role.name });
  }

  async function changeRole(user, roleId) {
    if (!canManageRoles) return;
    setSavingUserId(user.id);
    try {
      const role = roles.find((item) => item.id === roleId);
      if (!role) throw new Error("Selected role was not found");
      const { error } = await supabase.rpc("update_user_profile", {
        target_user_id: user.id,
        new_full_name: user.full_name || "",
        new_phone_number: user.phone_number || null,
        new_avatar_url: user.avatar_url || null,
        new_status: user.status || "active",
        target_role_id: roleId,
      });
      if (error) throw error;
      toast.success(`${user.full_name || user.email} is now ${role.name}`);
      onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Unable to change role");
    } finally {
      setSavingUserId(null);
    }
  }

  async function confirmPendingChange() {
    const change = pendingChange;
    if (!change) return;
    setPendingChange(null);
    if (change.type === "membership") {
      await toggleMembership(change.user);
    } else if (change.type === "global") {
      await setUserGlobal(change.user, change.global);
    } else if (change.type === "role") {
      await changeRole(change.user, change.roleId);
    }
  }

  if (!organisation) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[92vh] overflow-hidden rounded-3xl p-0">
        <div className="flex max-h-[92vh] flex-col">
          <DialogHeader className="border-b border-border px-6 py-5">
            <div className="flex items-start gap-4 pr-8">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted">
                <Building2 className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-2xl">{organisation.name}</DialogTitle>
                <DialogDescription className="mt-1 flex flex-wrap items-center gap-2">
                  <Badge variant="outline">{organisation.status}</Badge>
                  {organisation.parent_name ? <><ChevronRight className="h-3 w-3" /> {organisation.parent_name}</> : "Top-level organisation"}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="flex border-b border-border px-6">
            {["overview", "members", "structure"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`border-b-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors ${tab === item ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                {item === "overview" ? "Overview" : item === "members" ? `Members (${memberCount})` : `Structure (${children.length})`}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {tab === "overview" && (
              <div className="grid gap-4 md:grid-cols-3">
                <Stat icon={Building2} label="Organisation status" value={organisation.status} />
                <Stat icon={Users} label="Active members" value={organisation.member_count ?? members.length} />
                <Stat icon={Building2} label="Properties" value={organisation.property_count ?? 0} />
                <div className="md:col-span-3 rounded-2xl border border-border p-5">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4" /> Access model</div>
                  <p className="text-sm text-muted-foreground leading-6">
                    Roles define what a person can do. Organisation scope defines where they can do it. Global operational access is deliberately separate from Super Admin system control.
                  </p>
                </div>
              </div>
            )}

            {tab === "structure" && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-border p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Parent</p>
                  <div className="mt-3 flex items-center gap-3">
                    <Building2 className="h-5 w-5" />
                    <span className="font-medium">{organisation.parent_name || "No parent — top level"}</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-border p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Child organisations</p>
                  {children.length ? (
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {children.map((child) => (
                        <div key={child.id} className="flex items-center justify-between rounded-xl bg-muted/40 px-4 py-3">
                          <span className="font-medium">{child.name}</span><Badge variant="outline">{child.status}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : <p className="mt-4 text-sm text-muted-foreground">No child organisations.</p>}
                </div>
              </div>
            )}

            {tab === "members" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold">People and access</h3>
                    <p className="text-xs text-muted-foreground">Membership, global scope and role assignment are managed independently.</p>
                  </div>
                  <Input value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} placeholder="Search members…" className="sm:max-w-xs" />
                </div>
                <div className="overflow-hidden rounded-2xl border border-border">
                  {people.length ? people.map((user) => {
                    const member = Boolean(user.is_global || user.organisation_ids?.includes(organisation.id));
                    const busy = savingUserId === user.id;
                    return (
                      <div key={user.id} className="flex flex-col gap-4 border-b border-border p-4 last:border-b-0 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">{initials(user.full_name, user.email)}</div>
                          <div className="min-w-0"><p className="truncate text-sm font-semibold">{user.full_name || "Unnamed user"}</p><p className="truncate text-xs text-muted-foreground">{user.email || "No email"}</p></div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                          <Select value={user.role_id || ""} onValueChange={(value) => requestRoleChange(user, value)} disabled={!canManageRoles || busy}>
                            <SelectTrigger className="w-40"><SelectValue placeholder="Role" /></SelectTrigger>
                            <SelectContent>{roles.filter((r) => r.is_active !== false).map((role) => <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>)}</SelectContent>
                          </Select>
                          <Button type="button" size="sm" variant={member ? "secondary" : "outline"} disabled={!canManageMemberships || busy || user.is_global} onClick={() => requestMembershipChange(user)}>
                            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : user.is_global ? <><Globe2 className="mr-1.5 h-3.5 w-3.5" /> Global</> : member ? <><Check className="mr-1.5 h-3.5 w-3.5" /> Member</> : <><X className="mr-1.5 h-3.5 w-3.5" /> Not member</>}
                          </Button>
                          <Button type="button" size="sm" variant={user.is_global ? "default" : "outline"} disabled={!canManageAccess || busy} onClick={() => requestGlobalChange(user, !user.is_global)}>
                            <Globe2 className="mr-1.5 h-3.5 w-3.5" /> {user.is_global ? "Global" : "Scoped"}
                          </Button>
                        </div>
                      </div>
                    );
                  }) : <div className="p-8 text-center text-sm text-muted-foreground">No users match the current search.</div>}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>

      <AlertDialog open={Boolean(pendingChange)} onOpenChange={(open) => !open && setPendingChange(null)}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm access change</AlertDialogTitle>
            <AlertDialogDescription>
              Please confirm this change before it is written to the database. Access changes can immediately change what this person can see or operate.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm space-y-2">
            <p><strong>User:</strong> {pendingChange?.user?.full_name || pendingChange?.user?.email || "—"}</p>
            {pendingChange?.type === "membership" && <p><strong>Organisation:</strong> {organisation.name} → {pendingChange.nextMember ? "Member" : "Remove membership"}</p>}
            {pendingChange?.type === "global" && <p><strong>Operational scope:</strong> {pendingChange.global ? "Global — all organisations" : "Organisation scoped"}</p>}
            {pendingChange?.type === "role" && <p><strong>Role:</strong> {pendingChange.user?.role_name || "Unassigned"} → {pendingChange.roleName}</p>}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Go back</AlertDialogCancel>
            <AlertDialogAction onClick={confirmPendingChange}>Confirm & save</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}

function Stat({ icon: Icon, label, value }) {
  return <div className="rounded-2xl border border-border p-5"><Icon className="h-4 w-4 text-muted-foreground" /><p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">{label}</p><p className="mt-1 text-xl font-semibold">{value}</p></div>;
}
