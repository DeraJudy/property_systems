"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { ArrowLeft, ChevronDown, Lock, RefreshCw, Save, ShieldCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/superbase/client";
import { usePermissions } from "@/context/PermissionsContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  AREAS,
  OTHER_AREA,
  LEVELS,
  areaOf,
  currentLevel,
  levelLabel,
  levelsFor,
  permissionsForLevel,
  type Area,
  type CurrentLevel,
  type Level,
  type PermissionLite,
} from "./areas";

type Role = { id: string; key: string; name: string; description: string | null };
type Permission = PermissionLite & { name: string };
type AreaGroup = { area: Area; permissions: Permission[] };

/** Super Admins always keep every permission, so nobody can lock themselves out. */
const LOCKED_ROLE = "super_admin";
/** Residents' own accounts have no staff access to set. */
const HIDDEN_ROLES = new Set(["service_user"]);

const LEVEL_STYLE: Record<CurrentLevel, string> = {
  none: "bg-muted text-muted-foreground",
  view: "bg-sky-100 text-sky-800",
  edit: "bg-emerald-100 text-emerald-800",
  full: "bg-primary text-primary-foreground",
  custom: "bg-amber-100 text-amber-800",
};

function groupByArea(permissions: Permission[]): AreaGroup[] {
  const groups = [...AREAS, OTHER_AREA].map((area) => ({ area, permissions: [] as Permission[] }));
  for (const permission of permissions) {
    const area = areaOf(permission.key);
    groups.find((group) => group.area.key === area.key)?.permissions.push(permission);
  }
  return groups.filter((group) => group.permissions.length > 0);
}

/** A one-line summary of a role, e.g. "Full control of 6 areas · can edit 2 · can view 1". */
function summarise(groups: AreaGroup[], held: Set<string>): string {
  const counts = { full: 0, edit: 0, view: 0, custom: 0 };
  for (const group of groups) {
    const level = currentLevel(group.permissions, held);
    if (level !== "none") counts[level] += 1;
  }
  const parts = [
    counts.full && `Full control of ${counts.full} area${counts.full === 1 ? "" : "s"}`,
    counts.edit && `can edit ${counts.edit}`,
    counts.view && `can view ${counts.view}`,
    counts.custom && `${counts.custom} custom`,
  ].filter(Boolean) as string[];
  if (!parts.length) return "No access to anything yet.";
  const text = parts.join(" · ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default function RolesPanel() {
  const { hasPermission, loading: authorizationLoading } = usePermissions() as {
    hasPermission: (key: string) => boolean;
    loading: boolean;
  };
  const canSee = hasPermission("role_permissions.view");
  const canEdit = hasPermission("role_permissions.manage");

  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [heldByRole, setHeldByRole] = useState<Record<string, Set<string>>>({});
  const [peopleByRole, setPeopleByRole] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    const [rolesResult, permissionsResult, grantsResult, peopleResult] = await Promise.all([
      supabase.from("roles").select("id,key,name,description").eq("is_active", true).order("name"),
      supabase.from("permissions").select("id,key,name").eq("is_active", true).order("key"),
      supabase.from("role_permissions").select("role_id,permission_id"),
      supabase.from("user_roles").select("role_id,user_id"),
    ]);
    const failed = [rolesResult, permissionsResult, grantsResult, peopleResult].find((result) => result.error);
    if (failed?.error) {
      setError(failed.error.message);
      setLoading(false);
      return;
    }
    const held: Record<string, Set<string>> = {};
    for (const grant of grantsResult.data ?? []) {
      (held[grant.role_id] ??= new Set()).add(grant.permission_id);
    }
    const people: Record<string, number> = {};
    for (const row of peopleResult.data ?? []) people[row.role_id] = (people[row.role_id] ?? 0) + 1;

    setRoles((rolesResult.data ?? []).filter((role) => !HIDDEN_ROLES.has(role.key)));
    setPermissions(permissionsResult.data ?? []);
    setHeldByRole(held);
    setPeopleByRole(people);
    setLoading(false);
  }

  useEffect(() => {
    if (authorizationLoading) return;
    if (!canSee) {
      setLoading(false);
      return;
    }
    load();
  }, [authorizationLoading, canSee]);

  const groups = useMemo(() => groupByArea(permissions), [permissions]);
  const selected = roles.find((role) => role.id === selectedId) ?? null;

  if (authorizationLoading || loading) {
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        Loading roles…
      </div>
    );
  }

  if (!canSee) {
    return (
      <div className="p-8 text-center text-sm font-bold uppercase tracking-widest text-muted-foreground">
        Only Super Admins can see roles.
      </div>
    );
  }

  if (selected) {
    return (
      <RoleEditor
        role={selected}
        groups={groups}
        held={heldByRole[selected.id] ?? new Set()}
        people={peopleByRole[selected.id] ?? 0}
        canEdit={canEdit && selected.key !== LOCKED_ROLE}
        locked={selected.key === LOCKED_ROLE}
        onBack={() => setSelectedId(null)}
        onSaved={(next) => setHeldByRole((current) => ({ ...current, [selected.id]: next }))}
      />
    );
  }

  return (
    <div className="space-y-6 p-6 sm:p-8 lg:p-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-1 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Administration</p>
          <h1 className="text-3xl font-black tracking-tight text-primary sm:text-4xl">Roles</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            A role decides what someone can do. Give each person a role on the People tab; the sidebar follows
            automatically. Which services someone can see is set per person, also on the People tab.
          </p>
        </div>
        <Button variant="outline" onClick={load} className="h-11 rounded-xl font-bold">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="rounded-2xl border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {roles.map((role) => {
          const people = peopleByRole[role.id] ?? 0;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => setSelectedId(role.id)}
              className="group rounded-2xl border border-border bg-card p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-black tracking-tight text-primary">{role.name}</h2>
                </div>
                {role.key === LOCKED_ROLE && (
                  <Badge variant="outline" className="gap-1 rounded-full">
                    <Lock className="h-3 w-3" /> Locked
                  </Badge>
                )}
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <Users className="h-3.5 w-3.5" />
                {people} {people === 1 ? "person" : "people"}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">{summarise(groups, heldByRole[role.id] ?? new Set())}</p>
              <p className="mt-4 text-xs font-bold text-primary opacity-70 group-hover:opacity-100">
                {canEdit && role.key !== LOCKED_ROLE ? "View and change →" : "View →"}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type Change = { group: AreaGroup; from: CurrentLevel; to: Level; add: string[]; remove: string[] };

function RoleEditor({
  role,
  groups,
  held,
  people,
  canEdit,
  locked,
  onBack,
  onSaved,
}: {
  role: Role;
  groups: AreaGroup[];
  held: Set<string>;
  people: number;
  canEdit: boolean;
  locked: boolean;
  onBack: () => void;
  onSaved: (held: Set<string>) => void;
}) {
  /** Only areas someone has touched; untouched areas (including Custom ones) are left exactly as they are. */
  const [draft, setDraft] = useState<Record<string, Level>>({});
  const [open, setOpen] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  const changes: Change[] = useMemo(() => {
    const list: Change[] = [];
    for (const group of groups) {
      const to = draft[group.area.key];
      if (!to) continue;
      const from = currentLevel(group.permissions, held);
      if (from === to) continue;
      const target = new Set(permissionsForLevel(group.permissions, to).map((p) => p.id));
      const add = [...target].filter((id) => !held.has(id));
      const remove = group.permissions.filter((p) => held.has(p.id) && !target.has(p.id)).map((p) => p.id);
      if (add.length || remove.length) list.push({ group, from, to, add, remove });
    }
    return list;
  }, [draft, groups, held]);

  async function save() {
    setSaving(true);
    const add = changes.flatMap((change) => change.add);
    const remove = changes.flatMap((change) => change.remove);
    if (remove.length) {
      const { error } = await supabase.from("role_permissions").delete().eq("role_id", role.id).in("permission_id", remove);
      if (error) {
        setSaving(false);
        toast.error(`Could not save: ${error.message}`);
        return;
      }
    }
    if (add.length) {
      const { error } = await supabase
        .from("role_permissions")
        .insert(add.map((permission_id) => ({ role_id: role.id, permission_id })));
      if (error) {
        setSaving(false);
        // Removals may already have gone through, so reflect them before reporting the error.
        const partial = new Set(held);
        remove.forEach((id) => partial.delete(id));
        onSaved(partial);
        setDraft({});
        toast.error(`Some changes were not saved: ${error.message}`);
        return;
      }
    }
    const next = new Set(held);
    remove.forEach((id) => next.delete(id));
    add.forEach((id) => next.add(id));
    onSaved(next);
    setDraft({});
    setSaving(false);
    setConfirming(false);
    toast.success(`${role.name} updated. People with this role see the change next time a page loads.`);
  }

  return (
    <div className="space-y-6 p-6 sm:p-8 lg:p-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All roles
          </button>
          <h1 className="text-3xl font-black tracking-tight text-primary sm:text-4xl">{role.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {people} {people === 1 ? "person has" : "people have"} this role.{" "}
            {locked
              ? "Super Admins can always do everything, so this role cannot be changed."
              : canEdit
                ? "Choose a level for each area, then save."
                : "Only Super Admins can change roles."}
          </p>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={!Object.keys(draft).length}
              onClick={() => setDraft({})}
              className="h-11 rounded-xl font-bold"
            >
              Undo changes
            </Button>
            <Button disabled={!changes.length} onClick={() => setConfirming(true)} className="h-11 rounded-xl font-bold">
              <Save className="mr-2 h-4 w-4" />
              Save {changes.length ? `(${changes.length})` : ""}
            </Button>
          </div>
        )}
      </div>

      <Card className="divide-y divide-border rounded-2xl border-border bg-card p-0 shadow-sm">
        {groups.map((group) => {
          const now = currentLevel(group.permissions, held);
          const chosen: CurrentLevel = draft[group.area.key] ?? now;
          const options = levelsFor(group.permissions);
          const isOpen = open === group.area.key;
          const holds = group.permissions.filter((p) => held.has(p.id));
          return (
            <div key={group.area.key} className="p-4 sm:p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-black tracking-tight text-primary">{group.area.name}</h3>
                    {now === "custom" && !draft[group.area.key] && (
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-widest ${LEVEL_STYLE.custom}`}>
                        Custom
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{group.area.description}</p>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : group.area.key)}
                    className="mt-1 flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-primary"
                  >
                    What this role can do
                    <ChevronDown className={`h-3.5 w-3.5 transition ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                </div>

                {canEdit ? (
                  <div className="flex shrink-0 flex-wrap gap-1 rounded-xl bg-muted p-1">
                    {LEVELS.filter((level) => options.includes(level.value)).map((level) => {
                      const active = chosen === level.value;
                      return (
                        <button
                          key={level.value}
                          type="button"
                          title={level.hint}
                          onClick={() =>
                            setDraft((current) => {
                              const next = { ...current };
                              if (level.value === now) delete next[group.area.key];
                              else next[group.area.key] = level.value;
                              return next;
                            })
                          }
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                            active ? `${LEVEL_STYLE[level.value]} shadow-sm` : "text-muted-foreground hover:bg-background"
                          }`}
                        >
                          {level.label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${LEVEL_STYLE[now]}`}>
                    {levelLabel(now)}
                  </span>
                )}
              </div>

              {now === "custom" && !draft[group.area.key] && canEdit && (
                <p className="mt-2 text-xs text-amber-700">
                  This role has a hand-picked mix here. It stays as it is unless you choose a level.
                </p>
              )}

              {isOpen && (
                <div className="mt-3 rounded-xl bg-muted/50 p-3 text-sm">
                  {holds.length ? (
                    <ul className="grid gap-1 sm:grid-cols-2">
                      {holds.map((p) => (
                        <li key={p.id} className="text-muted-foreground">
                          • {p.name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">Nothing in this area.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </Card>

      <AlertDialog open={confirming} onOpenChange={(value: boolean) => !saving && setConfirming(value)}>
        <AlertDialogContent className="">
          <AlertDialogHeader className="">
            <AlertDialogTitle className="">Save changes to {role.name}?</AlertDialogTitle>
            <AlertDialogDescription className="">
              This affects {people} {people === 1 ? "person" : "people"}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <ul className="space-y-1.5 text-sm">
            {changes.map((change) => (
              <li key={change.group.area.key}>
                <span className="font-bold">{change.group.area.name}:</span> {levelLabel(change.from)} →{" "}
                <span className="font-bold">{levelLabel(change.to)}</span>
              </li>
            ))}
          </ul>
          <AlertDialogFooter className="">
            <AlertDialogCancel className="" disabled={saving}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className=""
              disabled={saving}
              onClick={(event: MouseEvent) => {
                event.preventDefault();
                save();
              }}
            >
              {saving ? "Saving…" : "Save changes"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
