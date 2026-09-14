"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, GitBranch, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/superbase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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

const EMPTY = { name: "", status: "Onboarding", parent_organisation_id: "none" };

export default function OrganisationFormModal({
  open,
  onOpenChange,
  organisation = null,
  organisations = [],
  onSaved,
}) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isEdit = Boolean(organisation);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: organisation?.name || "",
      status: organisation?.status || "Onboarding",
      parent_organisation_id: organisation?.parent_organisation_id || "none",
    });
  }, [open, organisation]);

  const parentOptions = useMemo(
    () => organisations.filter((item) => item.id !== organisation?.id),
    [organisations, organisation?.id],
  );

  const dirty =
    form.name.trim() !== (organisation?.name || "") ||
    form.status !== (organisation?.status || "Onboarding") ||
    (form.parent_organisation_id === "none" ? null : form.parent_organisation_id) !==
      (organisation?.parent_organisation_id || null);

  function requestSave(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error("Organisation name is required");
      return;
    }
    if (!dirty) {
      onOpenChange(false);
      return;
    }
    setConfirmOpen(true);
  }

  async function save() {
    setConfirmOpen(false);
    setSaving(true);
    try {
      const parentId = form.parent_organisation_id === "none" ? null : form.parent_organisation_id;
      const { data, error } = isEdit
        ? await supabase.rpc("update_organisation", {
            target_organisation_id: organisation.id,
            new_name: form.name.trim(),
            new_status: form.status,
            new_parent_organisation_id: parentId,
          })
        : await supabase.rpc("create_organisation", {
            new_name: form.name.trim(),
            new_status: form.status,
            new_parent_organisation_id: parentId,
          });

      if (error) throw error;
      toast.success(isEdit ? "Organisation updated" : "Organisation created");
      onOpenChange(false);
      onSaved?.(data);
    } catch (error) {
      console.error("Organisation save failed:", error);
      toast.error(error?.message || "Unable to save organisation");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-xl rounded-3xl">
          <form onSubmit={requestSave}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted">
                  <Building2 className="h-4 w-4" />
                </span>
                {isEdit ? "Edit organisation" : "Add organisation"}
              </DialogTitle>
              <DialogDescription>
                {isEdit
                  ? "Update the organisation record and its place in the organisation hierarchy."
                  : "Create a new organisation and optionally place it beneath a parent organisation."}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-5 py-6">
              <div className="space-y-2">
                <Label htmlFor="organisation-name">Organisation name</Label>
                <Input
                  id="organisation-name"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder="e.g. Kenley Group"
                  disabled={saving}
                  autoFocus
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(value) => setForm((current) => ({ ...current, status: value }))}
                    disabled={saving}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">Active</SelectItem>
                      <SelectItem value="Onboarding">Onboarding</SelectItem>
                      <SelectItem value="Inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2"><GitBranch className="h-3.5 w-3.5" /> Parent organisation</Label>
                  <Select
                    value={form.parent_organisation_id}
                    onValueChange={(value) => setForm((current) => ({ ...current, parent_organisation_id: value }))}
                    disabled={saving}
                  >
                    <SelectTrigger><SelectValue placeholder="No parent" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No parent — top level</SelectItem>
                      {parentOptions.map((parent) => (
                        <SelectItem key={parent.id} value={parent.id}>{parent.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-muted/30 p-4 text-xs text-muted-foreground">
                <strong className="text-foreground">Security boundary:</strong> organisation records are only writable through the protected organisation administration functions. Access to data remains controlled separately by RBAC and organisation scope.
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
              <Button type="submit" disabled={saving || !form.name.trim()}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                {isEdit ? "Review changes" : "Review & create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{isEdit ? "Confirm organisation changes" : "Confirm new organisation"}</AlertDialogTitle>
            <AlertDialogDescription>
              {isEdit
                ? `You are about to change ${organisation?.name || "this organisation"}. Please confirm the changes before they are written to the database.`
                : `You are about to create ${form.name.trim()}. Please confirm before it is added to the organisation structure.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm space-y-2">
            <p><strong>Name:</strong> {isEdit ? `${organisation?.name || "—"} → ` : ""}{form.name.trim() || "—"}</p>
            <p><strong>Status:</strong> {isEdit ? `${organisation?.status || "—"} → ` : ""}{form.status}</p>
            <p><strong>Parent:</strong> {parentOptions.find((item) => item.id === form.parent_organisation_id)?.name || "Top level"}</p>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>Go back</AlertDialogCancel>
            <AlertDialogAction onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Confirm & save"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
