"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/superbase/client";
import { usePermissions } from "@/context/PermissionsContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { AlertTriangle, Save, ShieldCheck, UserRound } from "lucide-react";

export default function UserEditModal({
  userId,
  user: initialUser,
  open,
  onOpenChange,
  onSaved,
}) {
  const { hasPermission } = usePermissions();
  const canView = hasPermission("users.view"),
    canEdit = hasPermission("users.edit"),
    canAssignRoles = hasPermission("role_assignments.manage"),
    canManageOrganisationAccess = hasPermission("organisation_access.manage");
  const [user, setUser] = useState(initialUser || null),
    [roles, setRoles] = useState([]),
    [organisations, setOrganisations] = useState([]),
    [selectedOrganisationIds, setSelectedOrganisationIds] = useState([]),
    [isGlobalScope, setIsGlobalScope] = useState(false),
    [loading, setLoading] = useState(false),
    [saving, setSaving] = useState(false),
    [error, setError] = useState(""),
    [confirmOpen, setConfirmOpen] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    avatar_url: "",
    status: "pending",
    role_id: "",
  });

  useEffect(() => {
    if (!open || !userId || !canView) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      const [ur, rr, orgs, memberships, globalAccess] = await Promise.all([
        supabase.from("profiles").select("id,full_name,email,created_at,role,role_id,status,avatar_url,phone_number,roles:role_id(id,key,name,is_active)").eq("id", userId).maybeSingle(),
        supabase.from("roles").select("id,key,name,description,is_system,is_active").eq("is_active", true).order("name"),
        supabase.from("organisations").select("id,name,status").order("name"),
        supabase.from("organisation_memberships").select("organisation_id,is_active").eq("user_id", userId).eq("is_active", true),
        supabase.from("user_global_access").select("is_active").eq("user_id", userId).eq("is_active", true).maybeSingle(),
      ]);
      if (cancelled) return;
      if (ur.error) setError(ur.error.message);
      else if (ur.data) {
        setUser({ ...ur.data, __global_scope: false, __organisation_ids: [] });
        setForm({
          full_name: ur.data.full_name || "",
          email: ur.data.email || "",
          phone_number: ur.data.phone_number || "",
          avatar_url: ur.data.avatar_url || "",
          status: ur.data.status || "pending",
          role_id: ur.data.role_id || "",
        });
      } else setError("User not found.");
      if (rr.error) setError((c) => c || rr.error.message);
      else setRoles(rr.data || []);
      if (orgs.error) setError((c) => c || orgs.error.message);
      else setOrganisations(orgs.data || []);
      if (memberships.error) setError((c) => c || memberships.error.message);
      else setSelectedOrganisationIds((memberships.data || []).map((m) => m.organisation_id));
      if (globalAccess.error) setError((c) => c || globalAccess.error.message);
      else {
        const global = Boolean(globalAccess.data);
        setIsGlobalScope(global);
        setUser((current) => current ? { ...current, __global_scope: global, __organisation_ids: (memberships.data || []).map((m) => m.organisation_id) } : current);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, userId, canView]);

  const roleChanged = !!user && form.role_id !== user.role_id;
  const scopeDirty = !!user && (isGlobalScope !== Boolean(user.__global_scope) || selectedOrganisationIds.join(",") !== (user.__organisation_ids || []).join(","));
  const dirty = useMemo(
    () =>
      !!user &&
      (form.full_name !== (user.full_name || "") ||
        form.phone_number !== (user.phone_number || "") ||
        form.avatar_url !== (user.avatar_url || "") ||
        form.status !== (user.status || "pending") ||
        roleChanged ||
        scopeDirty),
    [user, form, roleChanged, scopeDirty],
  );
  const selectedRole = roles.find((r) => r.id === form.role_id);
  const requestSave = (e) => {
    e.preventDefault();
    setError("");
    if (!canEdit || !dirty) return;
    if (roleChanged && !canAssignRoles) {
      setError("You do not have permission to change user roles.");
      return;
    }
    if (scopeDirty && !canManageOrganisationAccess) {
      setError("You do not have permission to change organisation access.");
      return;
    }
    setConfirmOpen(true);
  };
  async function saveChanges() {
    setConfirmOpen(false);
    setSaving(true);
    setError("");
    if (scopeDirty) {
      const { error: scopeError } = await supabase.rpc("set_user_organisation_scope", {
        target_user_id: userId,
        make_global: isGlobalScope,
        organisation_ids: selectedOrganisationIds,
      });
      if (scopeError) {
        setError(scopeError.message);
        setSaving(false);
        return;
      }
    }

    const { data, error: err } = await supabase.rpc("update_user_profile", {
      target_user_id: userId,
      new_full_name: form.full_name,
      new_phone_number: form.phone_number,
      new_avatar_url: form.avatar_url,
      new_status: form.status,
      target_role_id: form.role_id || null,
    });
    if (err) {
      setError(err.message);
      setSaving(false);
      return;
    }
    const updated = data?.[0] || data || { ...user, ...form };
    setUser(updated);
    setSaving(false);
    onSaved?.(updated);
    onOpenChange(false);
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserRound className="h-5 w-5" /> Edit user
          </DialogTitle>
          <DialogDescription>
            Changes are reviewed and confirmed before they are written to the
            database.
          </DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Loading editor…
          </div>
        ) : error && !user ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : (
          user && (
            <form onSubmit={requestSave} className="grid gap-5 sm:grid-cols-2">
              {error && (
                <div className="sm:col-span-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  {error}
                </div>
              )}
              <div className="space-y-4 rounded-2xl border border-border p-5">
                <div className="flex items-center gap-2 font-bold">
                  <UserRound className="h-4 w-4" />
                  Profile information
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Full name
                  </label>
                  <Input
                    value={form.full_name}
                    onChange={(e) =>
                      setForm({ ...form, full_name: e.target.value })
                    }
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Email
                  </label>
                  <Input value={form.email} disabled />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Authentication email is read-only here.
                  </p>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Phone number
                  </label>
                  <Input
                    value={form.phone_number}
                    onChange={(e) =>
                      setForm({ ...form, phone_number: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Avatar URL
                  </label>
                  <Input
                    value={form.avatar_url}
                    onChange={(e) =>
                      setForm({ ...form, avatar_url: e.target.value })
                    }
                    placeholder="https://…"
                  />
                </div>
              </div>
              <div className="space-y-4 rounded-2xl border border-border p-5">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="h-4 w-4" />
                  Access & account
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Role
                  </label>
                  <Select
                    value={form.role_id}
                    onValueChange={(v) => setForm({ ...form, role_id: v })}
                    disabled={!canAssignRoles}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((r) => (
                        <SelectItem key={r.id} value={r.id}>
                          {r.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {!canAssignRoles && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      You do not have permission to change roles.
                    </p>
                  )}
                  {selectedRole && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Key: {selectedRole.key}
                    </p>
                  )}
                </div>
                <div className="space-y-3 rounded-xl border border-border p-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Organisation scope</label>
                    <p className="text-xs text-muted-foreground">Role defines what the user can do; scope defines where they can do it.</p>
                  </div>
                  {canManageOrganisationAccess ? (
                    <>
                      <label className="flex items-center gap-2 text-sm font-medium">
                        <input type="checkbox" checked={isGlobalScope} onChange={(e) => setIsGlobalScope(e.target.checked)} className="h-4 w-4" />
                        Global operational scope
                      </label>
                      {!isGlobalScope && (
                        <div className="grid gap-2">
                          {organisations.map((org) => (
                            <label key={org.id} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
                              <input type="checkbox" checked={selectedOrganisationIds.includes(org.id)} onChange={(e) => setSelectedOrganisationIds((current) => e.target.checked ? [...new Set([...current, org.id])] : current.filter((id) => id !== org.id))} className="h-4 w-4" />
                              {org.name}
                            </label>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-muted-foreground">Organisation scope can only be changed by an authorised administrator.</p>
                  )}
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Account status
                  </label>
                  <Select
                    value={form.status}
                    onValueChange={(v) => setForm({ ...form, status: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="rounded-xl bg-muted/40 p-3 text-xs text-muted-foreground">
                  <b>Current role:</b>{" "}
                  {user.roles?.name || "Unassigned"}
                </div>
              </div>
              <DialogFooter className="sm:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saving || !dirty}>
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? "Saving…" : "Review changes"}
                </Button>
              </DialogFooter>
            </form>
          )
        )}
      </DialogContent>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" /> Confirm user changes
            </AlertDialogTitle>
            <AlertDialogDescription>
              You are about to change {user?.full_name || "this user"}.
              {roleChanged
                ? " This includes a role change, which changes the user's system access."
                : ""}{" "}
              Please review the changes carefully before confirming.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2 rounded-xl border border-border bg-muted/30 p-4 text-sm">
            {form.full_name !== (user?.full_name || "") && (
              <p>
                <b>Full name:</b> {user?.full_name || "—"} →{" "}
                {form.full_name || "—"}
              </p>
            )}
            {form.phone_number !== (user?.phone_number || "") && (
              <p>
                <b>Phone:</b> {user?.phone_number || "—"} →{" "}
                {form.phone_number || "—"}
              </p>
            )}
            {form.status !== user?.status && (
              <p>
                <b>Status:</b> {user?.status || "—"} → {form.status}
              </p>
            )}
            {roleChanged && (
              <p>
                <b>Role:</b> {user?.roles?.name || "—"} →{" "}
                {selectedRole?.name || "—"}
              </p>
            )}
            {form.avatar_url !== (user?.avatar_url || "") && (
              <p>
                <b>Avatar:</b> changed
              </p>
            )}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Go back</AlertDialogCancel>
            <AlertDialogAction onClick={saveChanges}>
              Confirm & save
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
