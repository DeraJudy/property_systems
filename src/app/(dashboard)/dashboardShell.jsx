"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileSidebar from "@/components/dashboard/MobileSidebar";
import Header from "@/components/dashboard/Header";
import {
  LayoutDashboard,
  Users,
  Home,
  UserCircle,
  UserCog,
  Shield,
  ShieldCheck,
  Link2,
  Mailbox,
  FileArchiveIcon,
  HardDriveUpload,
  DownloadCloud,
  Clipboard,
  ClipboardCheck,
  BellIcon,
  Ambulance,
  ShieldAlert,
} from "lucide-react";
// 1. Import your custom hook
import { usePermissions } from "@/context/PermissionsContext";

const navSections = [
  {
    label: "Core",
    items: [
      { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
      { title: "Users", url: "/users", icon: Users },
      { title: "Properties", url: "/properties", icon: Home },
      { title: "Service Users", url: "/service-users", icon: UserCircle },
      { title: "Safer Recruitment", url: "/hrList", icon: UserCog },
      { title: "Repository", url: "/repository", icon: FileArchiveIcon },
      { title: "Pre-Migration", url: "/pre-migration", icon: HardDriveUpload },
      { title: "Core Documents", url: "/core-documents", icon: DownloadCloud },
      { title: "Permissions", url: "/permissions", icon: ShieldCheck },
      { title: "Audit Log", url: "/audit-log", icon: ClipboardCheck },
      { title: "Shared Links", url: "/links", icon: Link2 },
      { title: "Compliance", url: "/compliance", icon: Shield },
      // { title: "Employee Inbox", url: "/employee-inbox", icon: Mailbox },
      { title: "Ceo Inbox", url: "/ceoTab", icon: Shield },
      {
        title: "Compliance Audit",
        url: "/compliance-audit",
        icon: ClipboardCheck,
      },
      { title: "Service Desk", url: "/service-desk", icon: BellIcon },
      {
        title: "Quality Assurance",
        url: "/quality-assurance",
        icon: Clipboard,
      },
      {
        title: "Serious incidents",
        url: "/serious-incidents",
        icon: Ambulance,
      },
      // { title: "Features", url:"/features", icon: ClipboardCheck},
      { title: "Risk Assessment", url: "/risk-assessment", icon: ShieldAlert },
      { title: "YP Central", url: "/yp-central", icon: ClipboardCheck },
      {
        title: "Expenses",
        url: "/expenses",
        icon: ClipboardCheck,
      },
    ],
  },
];

export default function DashboardShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Authorization is used to filter navigation, but it must never block the
  // entire dashboard shell. The server-side layout/proxy already protects the
  // route; client permissions are a convenience layer for rendering controls.
  const { hasAccess } = usePermissions();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Only wait for hydration. Do not blank the application while the client
  // authorization cache is being populated or refreshed. Supabase can perform
  // token work when a browser tab becomes visible again; that must not look like
  // a page reload to the user.
  if (!mounted) {
    return <div className="h-16 border-b bg-[#FFFDD0]" />;
  }

  return (
    // <div className="flex min-h-screen bg-[#FFFDD0]">
    //   {/* Desktop Sidebar (This component filters internally) */}
    //   <Sidebar />

    //   {/* 4. Pass the hasAccess filtering logic down to your MobileSidebar */}
    //   <MobileSidebar
    //     open={sidebarOpen}
    //     setOpen={setSidebarOpen}
    //     navSections={navSections}
    //     setSidebarOpen={setSidebarOpen}
    //     hasAccess={hasAccess}
    //   />

    //   <div className="flex flex-1 flex-col">
    //     <Header setSidebarOpen={setSidebarOpen} />

    //     <main className="flex-1 p-6">
    //       {children}
    //     </main>
    //   </div>
    // </div>

    <div className="flex flex-col min-h-screen">
      {/* 1. Header sits at the absolute top of the page layout */}
      <Header setSidebarOpen={setSidebarOpen} />

      {/* 2. Horizontal wrapper container for everything below the Header */}
      <div className="flex flex-1">
        {/* Permanent Sidebar on large screens, now sitting cleanly under the Header */}
        <Sidebar />

        {/* Mobile Sidebar overlay portal */}
        <MobileSidebar
          open={sidebarOpen}
          setOpen={setSidebarOpen}
          navSections={navSections}
          setSidebarOpen={setSidebarOpen}
          hasAccess={hasAccess}
        />

        {/* 3. Main Content Area takes up the remaining workspace */}
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
