"use client";

import { useState } from "react";
import { ShieldCheck, Users } from "lucide-react";
import { usePermissions } from "@/context/PermissionsContext";
import UsersTable from "@/features/dashbord/users/UsersTable";
import RolesPanel from "./RolesPanel";

type Tab = "people" | "roles";

export default function UsersTabs({ initialTab }: { initialTab: Tab }) {
  const { hasPermission } = usePermissions() as { hasPermission: (key: string) => boolean };
  // Role contents are only readable by people who can see role permissions (Super Admins).
  const canSeeRoles = hasPermission("role_permissions.view");
  const [tab, setTab] = useState<Tab>(initialTab);
  const active: Tab = canSeeRoles ? tab : "people";

  function choose(next: Tab) {
    setTab(next);
    const url = new URL(window.location.href);
    if (next === "people") url.searchParams.delete("tab");
    else url.searchParams.set("tab", next);
    window.history.replaceState(null, "", url);
  }

  return (
    <div>
      {canSeeRoles && (
        <div className="px-6 pt-6 sm:px-8 lg:px-10">
          <div className="inline-flex gap-1 rounded-xl border border-border bg-card p-1 shadow-sm">
            {(
              [
                { value: "people", label: "People", icon: Users },
                { value: "roles", label: "Roles", icon: ShieldCheck },
              ] as const
            ).map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => choose(value)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition ${
                  active === value ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      {active === "roles" ? <RolesPanel /> : <UsersTable />}
    </div>
  );
}
