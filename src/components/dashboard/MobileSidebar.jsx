// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { X, Settings, LogOut, Building2 } from "lucide-react";

// export default function MobileSidebar({ open, setOpen, navItems, navSections, setSidebarOpen }) {
//   const pathname = usePathname();

//   if (!open) return null;

//   return (
//     <>
//       {/* Overlay */}
//       <div
//         className="fixed inset-0 bg-foreground/40 z-40 lg:hidden"
//         onClick={() => setOpen(false)}
//       />

//       {/* Drawer */}
//       <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col lg:hidden">

//         {/* Header */}
//         <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border shrink-0">
//           <div className="flex items-center gap-2">
//             <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sidebar-foreground/60">
//               <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground" />
//             </div>
//             <Link href="/" className="text-sm font-medium tracking-tight text-sidebar-foreground">
//               Kenley Property
//             </Link>
//           </div>

//           <button onClick={() => setOpen(false)} className="text-sidebar-foreground">
//             <X className="h-5 w-5" />
//           </button>
//         </div>

//         {/* Navigation */}
//         {/* <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
//           {navItems.map((item) => {
//             const isActive = pathname === item.url;

//             return (
//               <Link
//                 key={item.title}
//                 href={item.url}
//                 onClick={() => setOpen(false)}
//                 className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
//                   isActive
//                     ? "bg-[#206c3c] text-white"
//                     : "text-gray-600 hover:bg-gray-100"
//                 }`}
//               >
//                 <item.icon className="h-4 w-4 shrink-0" />
//                 {item.title}
//               </Link>
//             );
//           })}
//         </nav> */}

//         <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
//         {navSections.map((section) => (
//           <div key={section.label} className="mb-4">
//             <p className="mb-1.5 px-3 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60">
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
//                     className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
//                       isActive
//                         ? "bg-sidebar-accent text-sidebar-accent-foreground"
//                         : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
//                     }`}
//                   >
//                     <item.icon className="h-3.5 w-3.5 shrink-0" />
//                     {item.title}
//                   </Link>
//                 );
//               })}
//             </div>
//           </div>
//         ))}
//       </nav>

//         {/* Footer */}
//       {/* <div className="border-t border-[#FFFDD0] p-3 space-y-1 shrink-0">
//         <Link
//           href="/settings"
//           className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg font-medium text-[#E8E1D6]/70 hover:bg-[#184F38] hover:text-white transition"
//         >
//           <Settings className="h-4 w-4" />
//           Settings
//         </Link>

//         <Link
//           href="/logout"
//           className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg font-medium text-[#E8E1D6]/70 hover:bg-[#184F38] hover:text-white transition"
//         >
//           <LogOut className="h-4 w-4" />
//           Sign out
//         </Link>
//       </div> */}

//       </aside>
//     </>
//   );
// }



"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Settings, LogOut, Building2 } from "lucide-react";

// 1. Destructure hasAccess from the component props
export default function MobileSidebar({ open, setOpen, navItems, navSections, hasAccess }) {
  const pathname = usePathname();

  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-foreground/40 z-40 lg:hidden"
        onClick={() => setOpen(false)}
      />

      {/* Drawer */}
      <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col lg:hidden">

        {/* Header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-sidebar-foreground/60">
              <span className="block h-1.5 w-1.5 rounded-full bg-sidebar-foreground" />
            </div>
            <Link href="/" className="text-sm font-medium tracking-tight text-sidebar-foreground">
              Kenley Property
            </Link>
          </div>

          <button onClick={() => setOpen(false)} className="text-sidebar-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navSections.map((section) => (
            <div key={section.label} className="mb-4">
              <p className="mb-1.5 px-3 text-[10px] font-medium uppercase tracking-wider text-sidebar-foreground/60">
                {section.label}
              </p>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const isActive = pathname === item.url;

                  // 2. THE SECURITY CHECK: Hide unauthorized links from the mobile layout matrix
                  if (hasAccess && !hasAccess(item.url)) {
                    return null;
                  }

                  return (
                    <Link
                      key={item.title}
                      href={item.url}
                      // 3. FIXED: Changed from setSidebarOpen to setOpen to match component state properties
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                      }`}
                    >
                      <item.icon className="h-3.5 w-3.5 shrink-0" />
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}