"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/superbase/client";
import { usePermissions } from "@/context/PermissionsContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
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

export default function UserViewPage() {
  const { id } = useParams();
  const router = useRouter();
  const { hasPermission, loading: authLoading } = usePermissions();
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const canView = hasPermission("users.view");
  const canEdit = hasPermission("users.edit");

  useEffect(() => {
    if (authLoading || !canView || !id) return;
    (async () => {
      setLoading(true);
      const { data, error: userError } = await supabase
        .from("profiles")
        .select(
          "id,full_name,email,created_at,role,role_id,status,avatar_url,phone_number,roles:role_id(id,key,name,description,is_system,is_active)",
        )
        .eq("id", id)
        .maybeSingle();

      if (userError) setError(userError.message);
      else {
        setUser(data);
        setRole(data?.roles || null);
      }
      setLoading(false);
    })();
  }, [authLoading, canView, id]);

  if (authLoading || loading)
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        Loading user…
      </div>
    );
  if (!canView)
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        You do not have permission to view users.
      </div>
    );
  if (error)
    return (
      <div className="p-8 text-center text-sm text-destructive">{error}</div>
    );
  if (!user)
    return (
      <div className="p-8 text-center text-sm text-muted-foreground">
        User not found.
      </div>
    );

  return (
    <div className="space-y-6 p-6 sm:p-8 lg:p-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={() => router.push("/users")}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Users
        </Button>
        {canEdit && (
          <Link href={`/users/${id}/EditUser`}>
            <Button>
              <Pencil className="mr-2 h-4 w-4" /> Edit user
            </Button>
          </Link>
        )}
      </div>

      <Card className="overflow-hidden rounded-3xl border-border bg-card shadow-sm">
        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xl font-black">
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
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-muted-foreground">
                User record
              </p>
              <h1 className="mt-1 text-3xl font-black tracking-tight text-primary">
                {user.full_name || "Unnamed user"}
              </h1>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="outline">{role?.name || "Unassigned"}</Badge>
                <Badge variant="outline">{user.status || "Unknown"}</Badge>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-3xl border-border bg-card p-6">
          <div className="mb-5 flex items-center gap-2">
            <UserRound className="h-4 w-4" />
            <h2 className="font-bold">Profile information</h2>
          </div>
          <dl className="space-y-4">
            <div>
              <dt className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Full name
              </dt>
              <dd className="mt-1 text-sm">{user.full_name || "—"}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Email
              </dt>
              <dd className="mt-1 flex items-center gap-2 break-all text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                {user.email || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Phone
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                {user.phone_number || "—"}
              </dd>
            </div>
          </dl>
        </Card>
        <Card className="rounded-3xl border-border bg-card p-6">
          <div className="mb-5 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            <h2 className="font-bold">Access & account</h2>
          </div>
          <dl className="space-y-4">
            <div>
              <dt className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Role
              </dt>
              <dd className="mt-1 text-sm">
                {role?.name || "Unassigned"}
                {role?.key ? (
                  <span className="ml-2 text-xs text-muted-foreground">
                    ({role.key})
                  </span>
                ) : null}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Status
              </dt>
              <dd className="mt-1 text-sm capitalize">
                {user.status || "unknown"}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Created
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-sm">
                <CalendarDays className="h-4 w-4 text-muted-foreground" />
                {formatDate(user.created_at)}
              </dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
