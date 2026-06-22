// "use client";

// import { useState, useEffect } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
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
//   Bell,
//   BarChart3,
//   Settings,
//   LogOut,
//   Menu,
//   X,
//   UserCog,
//   Shield,
//   AlertOctagon,
//   Package,
//   Lock,
//   Cog,
//   Brain,
//   Scale,
//   TrendingUp,
//   Eye,
//   Users2,
//   Link2,
//   Briefcase,
//   Search,
//   Globe,
//   Building,
//   GitBranch,
//   Wrench,
//   FileCheck,
//   Clock,
//   ShieldCheck,
//   Moon,
//   Sun,
//   FileArchiveIcon, 
//   BellIcon,
//   File, Inbox,
//   HardDriveUpload,
//   DownloadCloud,
//   ChevronLeft,
//   ChevronRight, Mailbox, ClipboardCheck
// } from "lucide-react";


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
//       // { title: "Inbox", url: "/inbox", icon: BellIcon },
//       { title: "Permissions", url: "/permissions", icon: ShieldCheck },
//       { title: "Shared Links", url: "/links", icon: Link2 },
//       { title: "Compliance", url: "/compliance", icon: Shield },
//       // { title: "Employee Inbox", url: "/employee-inbox", icon: Mailbox },
//       { title: "Ceo Inbox", url: "/ceoTab", icon: Inbox },
//       // { title: "Quality Assurance", url: "/qualityAssurance", icon: ClipboardCheck },
//       { title: "Compliance Audit", url: "/compliance-audit", icon: ClipboardCheck},
//       { title: "Service Desk", url: "/service-desk", icon: BellIcon },

//     ],
//   },
// ];

// export default function Sidebar() {
//   const pathname = usePathname();
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [isCollapsed, setIsCollapsed] = useState(false); 
//   const [isMounted, setIsMounted] = useState(false);

//   // 1. Load saved collapse state on mount
//   useEffect(() => {
//     const savedState = localStorage.getItem("sidebar-collapsed");
//     if (savedState !== null) {
//       setIsCollapsed(JSON.parse(savedState));
//     }
//     setIsMounted(true);
//   }, []);

//   // 2. Handle toggling and saving to localStorage
//   const handleToggleCollapse = () => {
//     const newState = !isCollapsed;
//     setIsCollapsed(newState);
//     localStorage.setItem("sidebar-collapsed", JSON.stringify(newState));
//   };

//   // Prevent UI flickering/hydration errors on first render
//   if (!isMounted) {
//     // You can match the initial width skeleton to your default state (w-64)
//     return <div className="w-64 bg-sidebar animate-pulse h-screen border-r border-sidebar-border" />;
//   }

//   return (
//     <aside 
//       className={`hidden lg:flex flex-col bg-sidebar border-r border-sidebar-border h-screen sticky top-0 overflow-hidden transition-all duration-300 ease-in-out ${
//         isCollapsed ? "w-16" : "w-64"
//       }`}
//     >
//       {/* Logo & Toggle Button Header */}
//       <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border shrink-0">
//         <div className="flex items-center gap-2 overflow-hidden">
//           <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sidebar-foreground/60">
//             <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground" />
//           </div>
//           {!isCollapsed && (
//             <Link href="/" className="text-sm font-medium tracking-tight text-sidebar-foreground whitespace-nowrap transition-opacity duration-200">
//               Kenley Property
//             </Link>
//           )}
//         </div>
        
//         {/* Collapse Button */}
//         <button
//           onClick={handleToggleCollapse}
//           className="p-1.5 rounded-md hover:bg-sidebar-accent/60 text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors"
//           aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
//         >
//           {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
//         </button>
//       </div>

//       {/* Navigation Links */}
//       <nav className="flex-1 px-3 py-3 overflow-y-auto overflow-x-hidden">
//         {navSections.map((section) => (
//           <div key={section.label} className="mb-4">
//             <p className={`mb-1.5 px-3 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60 transition-opacity duration-200 ${
//               isCollapsed ? "opacity-0 h-0 mb-0 overflow-hidden" : "opacity-100"
//             }`}>
//               {section.label}
//             </p>
//             <div className="space-y-0.5">
//               {section.items.map((item) => {
//                 const isActive = pathname === item.url;
//                 return (
//                   <Link
//                     key={item.title}
//                     href={item.url}
//                     onClick={() => setSidebarOpen(false)}
//                     title={isCollapsed ? item.title : undefined} // Tooltip when collapsed
//                     className={`flex items-center gap-3 rounded-lg py-2 text-xs font-medium transition-all ${
//                       isCollapsed ? "justify-center px-0 h-9" : "px-3"
//                     } ${
//                       isActive
//                         ? "bg-sidebar-accent text-sidebar-accent-foreground"
//                         : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
//                     }`}
//                   >
//                     <item.icon className="h-4 w-4 shrink-0" />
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
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileArchiveIcon,
  BellIcon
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
      { title: "Shared Links", url: "/links", icon: Link2 },
      { title: "Compliance", url: "/compliance", icon: Shield },
      { title: "Ceo Inbox", url: "/ceoTab", icon: Inbox },
      { title: "Compliance Audit", url: "/compliance-audit", icon: ClipboardCheck},
      { title: "Service Desk", url: "/service-desk", icon: BellIcon },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false); 
  const [isMounted, setIsMounted] = useState(false);

  const { hasAccess, loading: permissionsLoading } = usePermissions();

  // 1. Load saved collapse state on mount
  useEffect(() => {
    const savedState = localStorage.getItem("sidebar-collapsed");
    if (savedState !== null) {
      setIsCollapsed(JSON.parse(savedState));
    }
    setIsMounted(true);
  }, []);

  // 2. RESTORED: Handle toggling and saving to localStorage
  const handleToggleCollapse = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem("sidebar-collapsed", JSON.stringify(newState));
  };

  if (!isMounted || permissionsLoading) {
    return <div className="w-64 bg-sidebar animate-pulse h-screen border-r border-sidebar-border" />;
  }

  return (
    <aside 
      className={`hidden lg:flex flex-col bg-sidebar border-r border-sidebar-border h-screen sticky top-0 overflow-hidden transition-all duration-300 ease-in-out ${
        isCollapsed ? "w-16" : "w-64"
      }`}
    >
      {/* Logo & Toggle Button Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border shrink-0">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sidebar-foreground/60">
            <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground" />
          </div>
          {!isCollapsed && (
            <Link href="/" className="text-sm font-medium tracking-tight text-sidebar-foreground whitespace-nowrap transition-opacity duration-200">
              Kenley Property
            </Link>
          )}
        </div>
        
        {/* Collapse Button */}
        <button
          onClick={handleToggleCollapse}
          className="p-1.5 rounded-md hover:bg-sidebar-accent/60 text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors"
          aria-label={isCollapsed ? "Collapse sidebar" : "Expand sidebar"}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto overflow-x-hidden">
        {navSections.map((section) => (
          <div key={section.label} className="mb-4">
            <p className={`mb-1.5 px-3 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60 transition-opacity duration-200 ${
              isCollapsed ? "opacity-0 h-0 mb-0 overflow-hidden" : "opacity-100"
            }`}>
              {section.label}
            </p>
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
                    className={`flex items-center gap-3 rounded-lg py-2 text-xs font-medium transition-all ${
                      isCollapsed ? "justify-center px-0 h-9" : "px-3"
                    } ${
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                    }`}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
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
  );
}