"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/superbase/client";
import { usePermissions } from "@/context/PermissionsContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Pencil,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  UserRound,
} from "lucide-react";

const formatDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
};
const initials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase() || "?";

export default function UserViewModal({ userId, open, onOpenChange, onEdit }) {
  const { hasPermission } = usePermissions();
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(false),
    [error, setError] = useState("");
  const canView = hasPermission("users.view"),
    canEdit = hasPermission("users.edit");

  useEffect(() => {
    if (!open || !userId || !canView) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id,full_name,email,created_at,role,role_id,status,avatar_url,phone_number,roles:role_id(id,key,name,description,is_system,is_active)",
        )
        .eq("id", userId)
        .maybeSingle();
      if (cancelled) return;
      if (error) setError(error.message);
      else setUser(data);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [open, userId, canView]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserRound className="h-5 w-5" /> User details
          </DialogTitle>
          <DialogDescription>
            Application profile and access information.
          </DialogDescription>
        </DialogHeader>
        {loading ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Loading user…
          </div>
        ) : error ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        ) : user ? (
          <div className="space-y-5">
            <div className="flex items-center gap-4 rounded-2xl border border-border bg-muted/20 p-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-lg font-black">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials(user.full_name)
                )}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-xl font-bold">
                  {user.full_name || user.email || "Unnamed user"}
                </h2>
                <p className="truncate text-sm text-muted-foreground">
                  {user.email || "No email"}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge variant="outline">
                    {user.roles?.name || "Unassigned"}
                  </Badge>
                  <Badge variant="outline">{user.status || "unknown"}</Badge>
                </div>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Email", user.email || "—", Mail],
                ["Phone number", user.phone_number || "—", Phone],
                [
                  "Role",
                  user.roles?.name || "Unassigned",
                  ShieldCheck,
                ],
                ["Created", formatDate(user.created_at), CalendarDays],
              ].map(([label, value, Icon]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-border p-4"
                >
                  <p className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </p>
                  <p className="break-words text-sm font-semibold">{value}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-12 text-center text-sm text-muted-foreground">
            User not found.
          </div>
        )}
        <DialogFooter>
          {canEdit && user && (
            <Button onClick={() => onEdit?.(user)}>
              <Pencil className="mr-2 h-4 w-4" /> Edit user
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
