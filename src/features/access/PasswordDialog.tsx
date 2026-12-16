"use client";

import { useState } from "react";
import { Copy, Eye, EyeOff, KeyRound, Mail, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/superbase/client";
import { auditEvent as recordAudit } from "@/lib/auditClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type Person = { id: string; full_name?: string | null; email?: string | null };

const MIN_LENGTH = 8;

// The audit helper is plain JavaScript, so give it a usable type here.
const auditEvent = recordAudit as unknown as (event: Record<string, unknown>) => Promise<unknown>;

/** A readable random password: no look-alike characters (0/O, 1/l/I). */
function generatePassword(): string {
  const letters = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ";
  const digits = "23456789";
  const all = letters + digits;
  const pick = (set: string) => set[crypto.getRandomValues(new Uint32Array(1))[0] % set.length];
  const chars = [pick(digits), ...Array.from({ length: 11 }, () => pick(all))];
  return chars.sort(() => crypto.getRandomValues(new Uint32Array(1))[0] - 2 ** 31).join("");
}

export default function PasswordDialog({ person, onClose }: { person: Person | null; onClose: () => void }) {
  const [sending, setSending] = useState(false);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [temporary, setTemporary] = useState(true);
  const [saving, setSaving] = useState(false);

  const name = person?.full_name || person?.email || "this person";

  async function sendLink() {
    if (!person?.email) return;
    setSending(true);
    const { error } = await supabase.auth.resetPasswordForEmail(person.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSending(false);
    await auditEvent({
      eventType: "PASSWORD_RESET_LINK_SENT",
      action: "PASSWORD_RESET",
      targetType: "USER",
      targetName: person.email,
      recordId: person.id,
      success: !error,
      failureReason: error?.message ?? null,
    });
    if (error) {
      toast.error(`Could not send the link: ${error.message}`);
      return;
    }
    toast.success(`Reset link sent to ${person.email}.`);
    onClose();
  }

  async function setNewPassword() {
    if (!person) return;
    setSaving(true);
    const response = await fetch(`/api/admin/users/${person.id}/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, temporary }),
    });
    const result = (await response.json().catch(() => ({}))) as { error?: string };
    setSaving(false);
    await auditEvent({
      eventType: "PASSWORD_SET_BY_ADMIN",
      action: "PASSWORD_RESET",
      targetType: "USER",
      targetName: person.email ?? null,
      recordId: person.id,
      success: response.ok,
      failureReason: response.ok ? null : (result.error ?? "Unknown error"),
      metadata: { temporary },
    });
    if (!response.ok) {
      toast.error(result.error || "Could not set the password.");
      return;
    }
    toast.success(
      temporary
        ? `Password set. ${name} will be asked to choose their own when they next sign in.`
        : `Password set for ${name}.`,
    );
    onClose();
  }

  async function copy() {
    await navigator.clipboard.writeText(password);
    toast.success("Password copied.");
  }

  return (
    <Dialog open={!!person} onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader className="">
          <DialogTitle className="flex items-center gap-2 text-xl font-black tracking-tight text-primary">
            <KeyRound className="h-5 w-5" /> Password for {name}
          </DialogTitle>
          <DialogDescription className="">Choose one of the two options below.</DialogDescription>
        </DialogHeader>

        <section className="rounded-2xl border border-border p-4">
          <h3 className="font-black text-primary">Send a reset link (recommended)</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {person?.email
              ? `We email ${person.email} a link to choose their own password. Only they will know it.`
              : "This person has no email address, so a link cannot be sent."}
          </p>
          <Button
            className="mt-3 h-10 rounded-xl font-bold"
            onClick={sendLink}
            disabled={sending || !person?.email}
          >
            <Mail className="mr-2 h-4 w-4" />
            {sending ? "Sending…" : "Send reset link"}
          </Button>
        </section>

        <section className="rounded-2xl border border-border p-4">
          <h3 className="font-black text-primary">Set a password</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            For someone who cannot get the email. Give them the password in person or by phone, not in writing.
          </p>
          <div className="mt-3 flex gap-2">
            <div className="relative flex-1">
              <Input
                className="h-10 rounded-xl pr-10 font-mono"
                type={show ? "text" : "password"}
                value={password}
                placeholder={`At least ${MIN_LENGTH} characters`}
                autoComplete="new-password"
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)}
              />
              <button
                type="button"
                onClick={() => setShow((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <Button
              variant="outline"
              className="h-10 rounded-xl font-bold"
              title="Make a random password"
              onClick={() => {
                setPassword(generatePassword());
                setShow(true);
              }}
            >
              <Wand2 className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-10 rounded-xl font-bold"
              title="Copy"
              disabled={!password}
              onClick={copy}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>

          <label className="mt-3 flex cursor-pointer items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-primary"
              checked={temporary}
              onChange={(event) => setTemporary(event.target.checked)}
            />
            <span>
              <span className="font-bold">Must change it at next sign-in</span>
              <span className="block text-muted-foreground">
                {temporary
                  ? "They will be asked to choose their own password before they can use Regwell."
                  : "The password stays as it is. Only untick this if you have a good reason."}
              </span>
            </span>
          </label>

          <Button
            className="mt-3 h-10 rounded-xl font-bold"
            onClick={setNewPassword}
            disabled={saving || password.length < MIN_LENGTH}
          >
            <KeyRound className="mr-2 h-4 w-4" />
            {saving ? "Saving…" : temporary ? "Set temporary password" : "Set password"}
          </Button>
        </section>
      </DialogContent>
    </Dialog>
  );
}
