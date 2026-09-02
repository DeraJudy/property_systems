// "use client";

// import { useState, useEffect } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import {
//   LayoutDashboard,
//   Users,
//   Home,
//   UserCircle,
//   UserCog,
//   Shield,
//   ShieldCheck,
//   Link2,
//   Inbox,
//   HardDriveUpload,
//   DownloadCloud,
//   ClipboardCheck,
//   Clipboard,
//   FileArchiveIcon,
//   BellIcon,
//   Ambulance,
//   AlertTriangle,
//   ShieldAlert,
// } from "lucide-react";
// import { usePermissions } from "@/context/PermissionsContext";

// const navSections = [
//   {
//     label: "Core",
//     items: [
//       { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
//       { title: "Users", url: "/users", icon: Users },
//       { title: "Properties", url: "/properties", icon: Home },
//       { title: "Service Users", url: "/service-users", icon: UserCircle },
//       { title: "Safer Recruitment", url: "/hrList", icon: UserCog },
//       { title: "Repository", url: "/repository", icon: FileArchiveIcon },
//       { title: "Pre-Migration", url: "/pre-migration", icon: HardDriveUpload },
//       { title: "Core Documents", url: "/core-documents", icon: DownloadCloud },
//       { title: "Permissions", url: "/permissions", icon: ShieldCheck },
//       { title: "Audit Log", url: "/audit-log", icon: ClipboardCheck },
//       { title: "Shared Links", url: "/links", icon: Link2 },
//       { title: "Compliance", url: "/compliance", icon: Shield },
//       { title: "Ceo Inbox", url: "/ceoTab", icon: Inbox },
//       {
//         title: "Compliance Audit",
//         url: "/compliance-audit",
//         icon: ClipboardCheck,
//       },
//       {
//         title: "Live Maintainance Tracker",
//         url: "/service-desk",
//         icon: BellIcon,
//       },
//       {
//         title: "Quality Assurance",
//         url: "/quality-assurance",
//         icon: Clipboard,
//       },
//       {
//         title: "Serious incidents",
//         url: "/serious-incidents",
//         icon: Ambulance,
//       },
//       // { title: "Features", url:"/features", icon: ClipboardCheck},
//       { title: "Risk Assessment", url: "/risk-assessment", icon: ShieldAlert },
//       { title: "YP Central", url: "/yp-central", icon: ClipboardCheck },
//       {
//         title: "Expense Management",
//         url: "/expenses",
//         icon: ClipboardCheck,
//       },
//     ],
//   },
// ];

// export default function Sidebar() {
//   const pathname = usePathname();
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [isCollapsed, setIsCollapsed] = useState(true);
//   const [isMounted, setIsMounted] = useState(false);

//   const { hasAccess, loading: permissionsLoading } = usePermissions();

//   useEffect(() => {
//     setIsMounted(true);
//   }, []);

//   if (!isMounted || permissionsLoading) {
//     return (
//       <div className="w-16 bg-sidebar animate-pulse h-screen border-r border-sidebar-border" />
//     );
//   }

//   return (
//     <aside
//       onMouseEnter={() => setIsCollapsed(false)}
//       onMouseLeave={() => setIsCollapsed(true)}
//       className={`hidden lg:flex flex-col bg-sidebar border-r border-sidebar-border h-screen sticky top-0 overflow-hidden transition-all duration-300 ease-in-out z-50 ${
//         isCollapsed ? "w-16" : "w-64 shadow-xl"
//       }`}
//     >
//       {/* Logo Header - Always Visible Container */}
//       {/* <div className="flex h-16 items-center px-4 border-b border-sidebar-border shrink-0">
//         <div className="flex items-center gap-2 overflow-hidden">
//           <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sidebar-foreground/60">
//             <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground" />
//           </div>
//           <Link 
//             href="/" 
//             className={`text-sm font-medium tracking-tight text-sidebar-foreground whitespace-nowrap transition-all duration-300 ${
//               isCollapsed ? "opacity-0 pointer-events-none -translate-x-2.5" : "opacity-100 translate-x-0"
//             }`}
//           >
//             Regwell
//           </Link>
//         </div>
//       </div> */}

//       {/* Navigation Links */}
//       <nav className="flex-1 px-3 py-3 overflow-y-auto overflow-x-hidden">
//         {navSections.map((section) => (
//           <div key={section.label} className="mb-4">
//             {/* <p className={`mb-1.5 px-3 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60 transition-all duration-300 ${
//               isCollapsed ? "opacity-0 h-0 mb-0 overflow-hidden" : "opacity-100"
//             }`}>
//               {section.label}
//             </p> */}
//             <div className="space-y-0.5">
//               {section.items.map((item) => {
//                 const isActive = pathname === item.url;

//                 if (!hasAccess(item.url)) {
//                   return null;
//                 }

//                 return (
//                   <Link
//                     key={item.title}
//                     href={item.url}
//                     onClick={() => setSidebarOpen(false)}
//                     title={isCollapsed ? item.title : undefined}
//                     className={`flex items-center gap-3 rounded-lg py-2 text-xs font-medium 
//                       transition-all ${
//                         isCollapsed ? "justify-center px-0 h-9" : "px-3"
//                       } ${
//                         isActive
//                           ? "bg-sidebar-accent text-sidebar-accent-foreground"
//                           : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
//                       }`}
//                   >
//                     {/* Icon utilizing custom global.css green color */}
//                     <item.icon
//                       className="h-4 w-4 shrink-0"
//                       style={{ color: "var(--new-green)" }}
//                     />
//                     {!isCollapsed && (
//                       <span className="whitespace-nowrap transition-opacity duration-200">
//                         {item.title}
//                       </span>
//                     )}
//                   </Link>
//                 );
//               })}
//             </div>
//           </div>
//         ))}
//       </nav>
//     </aside>
//   );
// }











"use client";

import { useState, useEffect } from "react";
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
} from "lucide-react";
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
      { title: "Ceo Inbox", url: "/ceoTab", icon: Inbox },
      {
        title: "Compliance Audit",
        url: "/compliance-audit",
        icon: ClipboardCheck,
      },
      {
        title: "Live Maintainance Tracker",
        url: "/service-desk",
        icon: BellIcon,
      },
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
      { title: "Risk Assessment", url: "/risk-assessment", icon: ShieldAlert },
      { title: "YP Central", url: "/yp-central", icon: ClipboardCheck },
      {
        title: "Expense Management",
        url: "/expenses",
        icon: ClipboardCheck,
      },
      { title: "Reports", url: "/reports", icon: ClipboardCheck },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  const { hasAccess, loading: permissionsLoading } = usePermissions();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted || permissionsLoading) {
    return (
      <div className="w-16 bg-sidebar animate-pulse h-screen border-r border-sidebar-border" />
    );
  }

  return (
    /* Outer layout spacer: Keeps a fixed 16-unit width in flexbox so <main> doesn't shift */
    <div
      className="relative hidden lg:block w-16 shrink-0 h-screen sticky top-0 z-50"
      onMouseEnter={() => setIsCollapsed(false)}
      onMouseLeave={() => setIsCollapsed(true)}
    >
      {/* Inner expanding drawer: Absolutely positioned to overlay content on top */}
      <aside
        className={`flex flex-col bg-sidebar border-r border-sidebar-border h-full overflow-hidden transition-all duration-300 ease-in-out absolute top-0 left-0 ${
          isCollapsed ? "w-16" : "w-64 shadow-2xl"
        }`}
      >
        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3 overflow-y-auto overflow-x-hidden">
          {navSections.map((section) => (
            <div key={section.label} className="mb-4">
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = pathname === item.url;

                  if (!hasAccess(item.url)) {
                    return null;
                  }

                  return (
                    <Link
                      key={item.title}
                      href={item.url}
                      onClick={() => setSidebarOpen(false)}
                      title={isCollapsed ? item.title : undefined}
                      className={`flex items-center gap-3 rounded-lg py-2 text-xs font-medium 
                        transition-all ${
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
        </nav>
      </aside>
    </div>
  );
}