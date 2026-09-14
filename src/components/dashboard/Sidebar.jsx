"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Home,
  UserCircle,
  UserCog,
  Shield,
  ShieldCheck,
  Link2,
  Inbox,
  HardDriveUpload,
  DownloadCloud,
  ClipboardCheck,
  Clipboard,
  FileArchiveIcon,
  BellIcon,
  Ambulance,
  ShieldAlert,
  Settings,
  BarChart3,
  CheckSquare,
} from "lucide-react";
import { usePermissions } from "@/context/PermissionsContext";

/**
 * Database values are strings, so icons are resolved through an allow-list.
 * Never evaluate/import an icon name from the database dynamically.
 */
const ICONS = {
  LayoutDashboard,
  Users,
  Home,
  UserCircle,
  UserCog,
  Shield,
  ShieldCheck,
  Link2,
  Inbox,
  HardDriveUpload,
  DownloadCloud,
  ClipboardCheck,
  Clipboard,
  FileArchiveIcon,
  BellIcon,
  Ambulance,
  ShieldAlert,
  Settings,
  BarChart3,
  CheckSquare,
};

function getIcon(iconName) {
  return ICONS[iconName] || LayoutDashboard;
}

function buildSections(pages) {
  const grouped = new Map();

  [...pages]
    .sort(
      (a, b) =>
        Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) ||
        a.name.localeCompare(b.name),
    )
    .forEach((page) => {
      const label = page.category || "General";
      if (!grouped.has(label)) grouped.set(label, []);
      grouped.get(label).push({
        title: page.name,
        url: page.route,
        icon: getIcon(page.icon),
        page,
      });
    });

  return [...grouped.entries()].map(([label, items]) => ({ label, items }));
}

export default function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = React.useState(true);
  const [isMounted, setIsMounted] = React.useState(false);
  const { navigationPages, loading: permissionsLoading } = usePermissions();

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted || permissionsLoading) {
    return (
      <div className="w-16 bg-sidebar animate-pulse h-screen border-r border-sidebar-border" />
    );
  }

  const navSections = buildSections(navigationPages || []);

  return (
    <div
      className="relative hidden lg:block w-16 shrink-0 h-screen sticky top-0 z-50"
      onMouseEnter={() => setIsCollapsed(false)}
      onMouseLeave={() => setIsCollapsed(true)}
    >
      <aside
        className={`flex flex-col bg-sidebar border-r border-sidebar-border h-full overflow-hidden transition-all duration-300 ease-in-out absolute top-0 left-0 ${
          isCollapsed ? "w-16" : "w-64 shadow-2xl"
        }`}
      >
        <nav className="flex-1 px-3 py-3 overflow-y-auto overflow-x-hidden">
          {navSections.map((section) => (
            <div key={section.label} className="mb-4">
              {navSections.length > 1 && (
                <p
                  className={`mb-1.5 px-3 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60 ${
                    isCollapsed ? "sr-only" : ""
                  }`}
                >
                  {section.label}
                </p>
              )}

              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive =
                    pathname === item.url ||
                    pathname.startsWith(`${item.url}/`);

                  return (
                    <Link
                      key={item.page.id || item.url}
                      href={item.url}
                      title={isCollapsed ? item.title : undefined}
                      className={`flex items-center gap-3 rounded-lg py-2 text-xs font-medium transition-all ${
                        isCollapsed ? "justify-center px-0 h-9" : "px-3"
                      } ${
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                      }`}
                    >
                      <item.icon
                        className="h-4 w-4 shrink-0"
                        style={{ color: "var(--new-green)" }}
                      />

                      {!isCollapsed && (
                        <span className="whitespace-nowrap transition-opacity duration-200">
                          {item.title}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {!navSections.length && (
            <div className="px-3 py-4 text-xs text-sidebar-foreground/50">
              No accessible pages.
            </div>
          )}
        </nav>
      </aside>
    </div>
  );
}
