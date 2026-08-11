// "use client";

// import { useState, useEffect } from "react";
// import Sidebar from "@/components/dashboard/Sidebar";
// import MobileSidebar from "@/components/dashboard/MobileSidebar";
// import Header from "@/components/dashboard/Header";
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
//   Link2,  ShieldCheck, Mailbox,
//   FileArchiveIcon, File, HardDriveUpload, DownloadCloud, ClipboardCheck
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
//       { title: "Permissions", url: "/permissions", icon: ShieldCheck },
//       { title: "Shared Links", url: "/links", icon: Link2 },
//       { title: "Compliance", url: "/compliance", icon: Shield },
//       { title: "Employee Inbox", url: "/employee-inbox", icon: Mailbox },
//       { title: "Ceo Inbox", url: "/ceoTab", icon: Shield },
//       { title: "Compliance Audit", url: "/compliance-audit", icon: ClipboardCheck}

//     ],
//   },
//   // {
//   //   label: "Operations",
//   //   items: [
//   //     { title: "Landlords", url: "/landlords", icon: Building },
//   //     { title: "Referrals", url: "/referrals", icon: GitBranch },
//   //     { title: "Vendors", url: "/vendors", icon: Wrench },
//   //     { title: "Contracts", url: "/contracts", icon: FileCheck },
//   //   ],
//   // },
//   // {
//   //   label: "Enterprise",
//   //   items: [
//   //     { title: "Employees", url: "/employees", icon: UserCog },
//   //     { title: "Compliance", url: "/compliance", icon: Shield },
//   //     {
//   //       title: "Risk Register",
//   //       url: "/risk-register",
//   //       icon: AlertOctagon,
//   //     },
//   //     { title: "Assets", url: "/assets", icon: Package },
//   //     { title: "Security", url: "/security", icon: Lock },
//   //     { title: "Configuration", url: "/configuration", icon: Cog },
//   //     { title: "Insurance", url: "/insurance", icon: ShieldCheck },
//   //     {
//   //       title: "Data Protection",
//   //       url: "/data-protection",
//   //       icon: Shield,
//   //     },
//   //   ],
//   // },
//   // {
//   //   label: "Intelligence",
//   //   items: [
//   //     { title: "Insights", url: "/insights", icon: Brain },
//   //     { title: "Expiry Center", url: "/expiry-center", icon: Clock },
//   //   ],
//   // },
//   // {
//   //   label: "Regulatory",
//   //   items: [{ title: "Regulatory", url: "/regulatory", icon: Scale }],
//   // },
//   // {
//   //   label: "Infrastructure",
//   //   items: [
//   //     {
//   //       title: "Benchmarking",
//   //       url: "/benchmarking",
//   //       icon: TrendingUp,
//   //     },
//   //     { title: "Auditor Access", url: "/auditor-access", icon: Eye },
//   //     {
//   //       title: "Resident Portal",
//   //       url: "/dashboard/resident-portal",
//   //       icon: Users2,
//   //     },
//   //     { title: "Secure Share", url: "/secure-share", icon: Link2 },
//   //     { title: "Investor Board", url: "/investor", icon: Briefcase },
//   //   ],
//   // },
// ];

// export default function DashboardShell({ children }) {
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   const [mounted, setMounted] = useState(false);

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   if (!mounted) {
//     return <div className="h-16 border-b" />;
//   }

//   return (
//     <div className="flex min-h-screen bg-[#FFFDD0]">
//       <Sidebar />

//       <MobileSidebar
//         open={sidebarOpen}
//         setOpen={setSidebarOpen}
//         // navItems={navItems}
//         navSections={navSections}
//         setSidebarOpen={setSidebarOpen}
//       />

//       <div className="flex flex-1 flex-col">
//         <Header setSidebarOpen={setSidebarOpen} />

//         <main className="flex-1 p-6">
//           {children}</main>
//       </div>
//     </div>
//   );
// }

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
  ShieldAlert, Receipt, Grid, Milestone,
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
      { title: "YP Central", url: "/yp-central", icon: Grid },
            {
              title: "Expense Management",
              url: "/expenses",
              icon: Receipt,
            },
            { title: "YP Pathway", url: "/yp-pathway", icon: Milestone },
    ],
  },
];

export default function DashboardShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // 2. Extract hasAccess and loading states from context
  const { hasAccess, loading: permissionsLoading } = usePermissions();

  useEffect(() => {
    setMounted(true);
  }, []);

  // 3. Prevent rendering anything until hydration and permissions are loaded
  if (!mounted || permissionsLoading) {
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
