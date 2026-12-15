"use client";

import { useEffect, useState } from "react";
import { Loader2, Trash2, UserX } from "lucide-react";
import { toast } from "sonner";
import { auditEvent as recordAudit } from "@/lib/auditClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Person = { id: string; full_name?: string | null; email?: string | null; status?: string | null };
type Check = { canDelete: boolean; history: { label: string; count: number }[] } | { error: string };

// The audit helper is plain JavaScript, so give it a usable type here.
const auditEvent = recordAudit as unknown as (event: Record<string, unknown>) => Promise<unknown>;

export default function DeleteUserDialog({
  person,
  onClose,
  onDeleted,
  onSetInactive,
}: {
  person: Person | null;
  onClose: () => void;
  onDeleted: () => void;
  onSetInactive: (person: Person) => void;
}) {
  const [check, setCheck] = useState<Check | null>(null);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);

  const name = person?.full_name || person?.email || "this person";
  const confirmText = (person?.full_name || person?.email || "").trim();

  useEffect(() => {
    if (!person) return;
    let cancelled = false;
    fetch(`/api/admin/users/${person.id}`)
      .then((response) => response.json())
      .then((result: Check) => !cancelled && setCheck(result))
      .catch(() => !cancelled && setCheck({ error: "Could not check this person's records." }));
    return () => {
      cancelled = true;
    };
  }, [person]);

  async function remove() {
    if (!person) return;
    setDeleting(true);
    const response = await fetch(`/api/admin/users/${person.id}`, { method: "DELETE" });
    const result = (await response.json().catch(() => ({}))) as { error?: string };
    setDeleting(false);
    await auditEvent({
      eventType: "USER_DELETED",
      action: "DELETE",
      targetType: "USER",
      targetName: person.email ?? person.full_name ?? null,
      recordId: person.id,
      success: response.ok,
      failureReason: response.ok ? null : (result.error ?? "Unknown error"),
      metadata: { full_name: person.full_name ?? null },
    });
    if (!response.ok) {
      toast.error(result.error || "Could not delete this person.");
      return;
    }
    toast.success(`${name} has been deleted.`);
    onDeleted();
  }

  const blocked = check && "canDelete" in check && !check.canDelete ? check.history : null;
  const allowed = check && "canDelete" in check && check.canDelete;

  return (
    <Dialog open={!!person} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader className="">
          <DialogTitle className="flex items-center gap-2 text-xl font-black tracking-tight text-primary">
            <Trash2 className="h-5 w-5" /> Delete {name}?
          </DialogTitle>
          <DialogDescription className="">
            Deleting removes their sign-in, profile and access for good. It cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {!check && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Checking their records…
          </p>
        )}

        {check && "error" in check && <p className="text-sm text-destructive">{check.error}</p>}

        {blocked && (
          <section className="rounded-2xl border border-border p-4">
            <h3 className="font-black text-primary">This person can&apos;t be deleted</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Their name is on records that must keep it. Set them inactive instead: they can no longer sign in,
              and their records stay intact.
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {blocked.map((item) => (
                <li key={item.label} className="flex justify-between gap-4">
                  <span className="capitalize">{item.label}</span>
                  <span className="font-bold tabular-nums">{item.count}</span>
                </li>
              ))}
            </ul>
            {person && person.status !== "inactive" && (
              <Button className="mt-4 h-10 rounded-xl font-bold" onClick={() => onSetInactive(person)}>
                <UserX className="mr-2 h-4 w-4" /> Set inactive instead
              </Button>
            )}
          </section>
        )}

        {allowed && (
          <section className="rounded-2xl border border-destructive/40 p-4">
            <p className="text-sm text-muted-foreground">
              They have no records in Regwell. To confirm, type{" "}
              <span className="font-bold text-foreground">{confirmText}</span> below.
            </p>
            <Input
              className="mt-3 h-10 rounded-xl"
              type="text"
              value={typed}
              autoComplete="off"
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => setTyped(event.target.value)}
            />
            <Button
              variant="destructive"
              className="mt-3 h-10 rounded-xl font-bold"
              disabled={deleting || !confirmText || typed.trim() !== confirmText}
              onClick={remove}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {deleting ? "Deleting…" : "Delete for good"}
            </Button>
          </section>
        )}
      </DialogContent>
    </Dialog>
  );
}
