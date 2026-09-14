"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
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

export default function MobileSidebar({ open, setOpen }) {
  const pathname = usePathname();
  const { navigationPages, loading } = usePermissions();

  if (!open) return null;

  const navSections = buildSections(navigationPages || []);

  return (
    <>
      <div
        className="fixed inset-0 bg-foreground/40 z-40 lg:hidden"
        onClick={() => setOpen(false)}
      />

      <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col lg:hidden">
        <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sidebar-foreground/60">
              <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground" />
            </div>

            <Link
              href="/"
              className="text-sm font-medium tracking-tight text-sidebar-foreground"
            >
              RegWell
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-sidebar-foreground"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {loading ? (
            <div className="px-3 py-4 text-xs text-sidebar-foreground/50">
              Loading navigation...
            </div>
          ) : (
            navSections.map((section) => (
              <div key={section.label} className="mb-4">
                {navSections.length > 1 && (
                  <p className="mb-1.5 px-3 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60">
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
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                          isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                        }`}
                      >
                        <item.icon
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--new-green)" }}
                        />
                        {item.title}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))
          )}

          {!loading && !navSections.length && (
            <div className="px-3 py-4 text-xs text-sidebar-foreground/50">
              No accessible pages.
            </div>
          )}
        </nav>
      </aside>
    </>
  );
}
