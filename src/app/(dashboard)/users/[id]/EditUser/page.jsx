"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/superbase/client";
import { usePermissions } from "@/context/PermissionsContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  ArrowLeft,
  Save,
  ShieldCheck,
  UserRound,
  AlertTriangle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function EditUserPage() {
  const { id } = useParams();
  const router = useRouter();
  const { hasPermission, loading: authLoading } = usePermissions();
  const canView = hasPermission("users.view");
  const canEdit = hasPermission("users.edit");
  const canAssignRoles = hasPermission("role_assignments.manage");

  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    avatar_url: "",
    status: "pending",
    role_id: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (authLoading || !canView || !id) return;
    (async () => {
      const [userResult, rolesResult] = await Promise.all([
        supabase
          .from("profiles")
          .select(
            "id,full_name,email,created_at,role,role_id,status,avatar_url,phone_number,roles:role_id(id,key,name,is_active)",
          )
          .eq("id", id)
          .maybeSingle(),
        supabase
          .from("roles")
          .select("id,key,name,description,is_system,is_active")
          .eq("is_active", true)
          .order("name"),
      ]);
      if (userResult.error) setError(userResult.error.message);
      else if (userResult.data) {
        setUser(userResult.data);
        setForm({
          full_name: userResult.data.full_name || "",
          email: userResult.data.email || "",
          phone_number: userResult.data.phone_number || "",
          avatar_url: userResult.data.avatar_url || "",
          status: userResult.data.status || "pending",
          role_id: userResult.data.role_id || "",
        });
      } else setError("User not found.");
      if (rolesResult.error)
        setError((current) => current || rolesResult.error.message);
      else setRoles(rolesResult.data || []);
      setLoading(false);
    })();
  }, [authLoading, canView, id]);

  const roleChanged = user && form.role_id !== user.role_id;
  const dirty = useMemo(
    () =>
      user &&
      (form.full_name !== (user.full_name || "") ||
        form.phone_number !== (user.phone_number || "") ||
        form.avatar_url !== (user.avatar_url || "") ||
        form.status !== (user.status || "pending") ||
        roleChanged),
    [user, form, roleChanged],
  );

  function requestSave(e) {
    e.preventDefault();
    setError("");
    if (!canEdit) return;
    if (!dirty) return;
    if (roleChanged && !canAssignRoles) {
      setError("You do not have permission to change user roles.");
      return;
    }
    setConfirmOpen(true);
  }

  async function saveChanges() {
    setConfirmOpen(false);
    setSaving(true);
    setError("");

    const { data, error: updateError } = await supabase.rpc(
      "update_user_profile",
      {
        target_user_id: id,
        new_full_name: form.full_name,
        new_phone_number: form.phone_number,
        new_avatar_url: form.avatar_url,
        new_status: form.status,
        target_role_id: form.role_id || null,
      },
    );

    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    setUser((current) => ({ ...current, ...data }));
    setSaving(false);
    router.push(`/users/${id}`);
  }

  if (authLoading || loading)
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        Loading editor…
      </div>
    );
  if (!canView)
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        You do not have permission to view users.
      </div>
    );
  if (!canEdit)
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        You do not have permission to edit users.
      </div>
    );
  if (error && !user)
    return (
      <div className="p-8 text-center text-sm text-destructive">{error}</div>
    );

  const selectedRole = roles.find((r) => r.id === form.role_id);

  return (
    <div className="space-y-6 p-6 sm:p-8 lg:p-10">
      <div className="flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => router.push(`/users/${id}`)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> User record
        </Button>
        <Badge variant="outline">
          <ShieldCheck className="mr-1 h-3 w-3" /> RBAC protected
        </Badge>
      </div>

      <div>
        <p className="mb-1 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">
          Administration
        </p>
        <h1 className="text-3xl font-black tracking-tight text-primary">
          Edit user
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Changes are reviewed and confirmed before they are written to the
          database.
        </p>
      </div>

      {error && (
        <Card className="border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      <form onSubmit={requestSave} className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-3xl border-border bg-card p-6">
          <div className="mb-5 flex items-center gap-2">
            <UserRound className="h-4 w-4" />
            <h2 className="font-bold">Profile information</h2>
          </div>
          <div className="space-y-5">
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
              <label className="mb-1.5 block text-sm font-medium">Email</label>
              <Input value={form.email} disabled className="opacity-70" />
              <p className="mt-1 text-xs text-muted-foreground">
                Email is managed by the authentication system and is read-only
                here.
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
        </Card>

        <Card className="rounded-3xl border-border bg-card p-6">
          <div className="mb-5 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            <h2 className="font-bold">Access & account</h2>
          </div>
          <div className="space-y-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Role</label>
              <Select
                value={form.role_id}
                onValueChange={(value) => setForm({ ...form, role_id: value })}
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
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Account status
              </label>
              <Select
                value={form.status}
                onValueChange={(value) => setForm({ ...form, status: value })}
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
          </div>
        </Card>

        <div className="flex justify-end gap-2 lg:col-span-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push(`/users/${id}`)}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={saving || !dirty}>
            <Save className="mr-2 h-4 w-4" />{" "}
            {saving ? "Saving…" : "Review changes"}
          </Button>
        </div>
      </form>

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
          <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm space-y-2">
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
                <b>Role:</b> {user?.roles?.name || user?.role || "—"} →{" "}
                {selectedRole?.name || "—"}
              </p>
            )}
            {form.avatar_url !== (user?.avatar_url || "") && (
              <p>
                <b>Avatar URL:</b> changed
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
    </div>
  );
}
