// "use client";

// import { useState } from "react";
// import MobileSidebar from "./MobileSidebar";
// import Header from "./Header";
// import {
//   LayoutDashboard,
//   Building2,
//   Users,
//   Home,
//   UserCircle,
//   FileText,
//   AlertTriangle,
//   PoundSterling,
//   CheckSquare,
//   FolderOpen,
//   BarChart3, BellIcon,
//   FileArchiveIcon, HardDriveUpload
// } from "lucide-react";

// const navItems = [
//   { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
//   { title: "Organisations", url: "/organisations", icon: Building2 },
//   { title: "Users", url: "/users", icon: Users },
//   { title: "Properties", url: "/properties", icon: Home },
//   { title: "Service Users", url: "/service-users", icon: UserCircle },
//   { title: "Repository", url: "/repository", icon: FileArchiveIcon },
//   { title: "Pre-Migration", url: "/pre-migration", icon: HardDriveUpload },
//   { title: "Core Documents", url: "/core-documents", icon: DownloadCloud },
//   { title: "Inbox", url: "/inbox", icon: BellIcon },
//   { title: "Permissions", url: "/permissions", icon: ShieldCheck },
//   { title: "Shared Links", url: "/links", icon: Link2 },
//   { title: "Compliance", url: "/compliance", icon: Shield },
//   { title: "Audit Log", url: "/audit-log", icon: ClipboardCheck },
//   // { title: "Support Logs", url: "/support-logs", icon: FileText },
//   // { title: "Cases", url: "/cases", icon: AlertTriangle },
//   // { title: "Finance", url: "/finance", icon: PoundSterling },
//   // { title: "Approvals", url: "/approvals", icon: CheckSquare },
//   // { title: "Documents", url: "/documents", icon: FolderOpen },
//   // { title: "Reports", url: "/reports", icon: BarChart3 },
// ];

// export default function MobileSidebarWrapper({ children }) {
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   return (
//     <div className="flex flex-1 flex-col">
//       <MobileSidebar
//         open={sidebarOpen}
//         setOpen={setSidebarOpen}
//         navItems={navItems}
//       />
//       <Header setSidebarOpen={setSidebarOpen} />
//       {children}
//     </div>
//   );
// }

"use client";

import { useState } from "react";
import MobileSidebar from "./MobileSidebar";
import Header from "./Header";
import {
  LayoutDashboard,
  Building2,
  Users,
  Home,
  UserCircle,
  FileArchiveIcon,
  HardDriveUpload,
  DownloadCloud,
  BellIcon,
  ShieldCheck,
  Link2,
  Shield,
  ClipboardList,
} from "lucide-react";
// 1. Import your custom permissions hook
import { usePermissions } from "@/context/PermissionsContext";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Organisations", url: "/organisations", icon: Building2 },
  { title: "Users", url: "/users", icon: Users },
  { title: "Properties", url: "/properties", icon: Home },
  { title: "Service Users", url: "/service-users", icon: UserCircle },
  { title: "Repository", url: "/repository", icon: FileArchiveIcon },
  { title: "Pre-Migration", url: "/pre-migration", icon: HardDriveUpload },
  { title: "Core Documents", url: "/core-documents", icon: DownloadCloud },
  { title: "Inbox", url: "/inbox", icon: BellIcon },
  { title: "Permissions", url: "/permissions", icon: ShieldCheck },
  { title: "Shared Links", url: "/links", icon: Link2 },
  { title: "Compliance", url: "/compliance", icon: Shield },
  { title: "Audit Log", url: "/audit-log", icon: ClipboardList },
];

export default function MobileSidebarWrapper({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Authorization is resolved from the same database-backed permission context as desktop navigation.
  const { hasAccess, loading: permissionsLoading } = usePermissions();

  // 3. While permissions are loading from Supabase, show a simple loading state
  // to prevent standard menus from flashing onto the screen
  if (permissionsLoading) {
    return <div className="h-16 border-b bg-[#FFFDD0] animate-pulse" />;
  }

  // 4. Filter out any navigation item the user doesn't have access to BEFORE passing it to MobileSidebar
  const filteredNavItems = navItems.filter((item) => hasAccess(item.url));

  return (
    <div className="flex flex-1 flex-col">
      {/* 5. Pass only the filtered allowed navItems into the mobile sidebar */}
      <MobileSidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        navItems={filteredNavItems}
        navSections={[{ label: "Core", items: filteredNavItems }]}
        hasAccess={hasAccess}
      />
      <Header setSidebarOpen={setSidebarOpen} />
      {children}
    </div>
  );
}
