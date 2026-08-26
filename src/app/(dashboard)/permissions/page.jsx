// "use client";

// import React, { useState, useEffect } from "react";
// import {
//   ShieldCheck,
//   Save,
//   RotateCcw,
//   Info,
//   Loader2,
//   User,
// } from "lucide-react";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";

// const roles = [
//   { id: "admin", label: "Admin", desc: "Full administrative system access" },
//   { id: "hr", label: "HR", desc: "Human resources & recruitment" },
//   { id: "finance", label: "Finance", desc: "Financial sheets & billing" },
//   {
//     id: "support_worker",
//     label: "Support",
//     desc: "On-the-ground support staff",
//   },
//   { id: "auditor", label: "Auditor", desc: "Standard compliance auditing" },
//   { id: "gch_auditor", label: "GCH Auditor", desc: "GCH compliance auditing" },
//   { id: "cys_admin", label: "Cys Admin", desc: "Care system administration" },
//   {
//     id: "private_office",
//     label: "Private Office",
//     desc: "Executive executive management",
//   },
// ];

// const pages = [
//   { id: "/dashboard", label: "Dashboard", category: "Core" },
//   { id: "/users", label: "Users Management", category: "Core" },
//   { id: "/permissions", label: "Permissions Matrix", category: "Core" },

//   { id: "/properties", label: "Properties", category: "Operations" },
//   { id: "/service-users", label: "Service Users", category: "Operations" },
//   { id: "/hrList", label: "Safer Recruitment", category: "Operations" },
//   { id: "/service-desk", label: "Service Desk", category: "Operations" },

//   { id: "/repository", label: "Repository", category: "Documents" },
//   { id: "/pre-migration", label: "Pre-Migration Data", category: "Documents" },
//   { id: "/core-documents", label: "Core Documents", category: "Documents" },
//   { id: "/links", label: "Shared Links", category: "Documents" },
//   { id: "/compliance", label: "Compliance", category: "Documents" },
//   { id: "/risk-assessment", label: "Risk Assessment", category: "Documents" },
//   {
//     id: "/expenses",
//     label: "Expenses",
//     category: "Documents",
//   },

//   { id: "/ceoTab", label: "CEO Inbox", category: "Executive" },
//   { id: "/compliance-audit", label: "Compliance Audit", category: "Executive" },
//   {
//     id: "/quality-assurance",
//     label: "Quality Assurance",
//     category: "Documents",
//   },
//   {
//     id: "/serious-incidents",
//     label: "Serious Incidents",
//     category: "Documents",
//   },
//   // { id: "/features", label: "Features", category: "Documents"},
// ];

// export default function PermissionsPage() {
//   const [permissions, setPermissions] = useState({});
//   const [selectedRole, setSelectedRole] = useState("admin"); // Default view to Admin
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);

//   useEffect(() => {
//     async function fetchSupabasePermissions() {
//       try {
//         const { data, error } = await supabase
//           .from("system_permissions")
//           .select("matrix")
//           .eq("id", 1)
//           .maybeSingle();

//         if (error) throw error;

//         if (data?.matrix) {
//           // Merge fetched matrix with guaranteed admin pages
//           setPermissions({
//             ...data.matrix,
//             admin: pages.map((p) => p.id), // Guardrail: Force admin to always hold all items
//           });
//         } else {
//           setPermissions({
//             admin: pages.map((p) => p.id),
//             hr: ["/dashboard", "/hrList", "/users"],
//             finance: ["/dashboard"],
//             support_worker: ["/dashboard", "/service-users", "/properties"],
//             auditor: ["/dashboard", "/repository", "/core-documents"],
//           });
//         }
//       } catch (error) {
//         console.error("Failed fetching configuration:", error.message);
//       } finally {
//         setIsLoading(false);
//       }
//     }
//     fetchSupabasePermissions();
//   }, []);

//   const togglePermission = (roleId, pageId) => {
//     // Prevent stripping permissions away from the Admin role layout
//     if (roleId === "admin") {
//       toast.error("Admin permissions are fixed to avoid platform lockouts.");
//       return;
//     }

//     setPermissions((prev) => {
//       const rolePermissions = prev[roleId] || [];
//       const isGranted = rolePermissions.includes(pageId);

//       return {
//         ...prev,
//         [roleId]: isGranted
//           ? rolePermissions.filter((id) => id !== pageId)
//           : [...rolePermissions, pageId],
//       };
//     });
//   };

//   const handleSave = async () => {
//     setIsSaving(true);
//     try {
//       // Ensure admin array remains completely packed before sending payload to DB
//       const currentPayload = {
//         ...permissions,
//         admin: pages.map((p) => p.id),
//       };

//       const { data: existingRow, error: checkError } = await supabase
//         .from("system_permissions")
//         .select("id")
//         .eq("id", 1)
//         .maybeSingle();

//       if (checkError) throw checkError;

//       let error;
//       if (existingRow) {
//         const response = await supabase
//           .from("system_permissions")
//           .update({ matrix: currentPayload })
//           .eq("id", 1);
//         error = response.error;
//       } else {
//         const response = await supabase
//           .from("system_permissions")
//           .insert({ id: 1, matrix: currentPayload });
//         error = response.error;
//       }

//       if (error) throw error;
//       toast.success("Permissions successfully saved!");
//     } catch (error) {
//       toast.error("Failed to update database.");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
//         <Loader2 className="h-6 w-6 animate-spin text-[#121212]/40" />
//       </div>
//     );
//   }

//   const currentRoleData = roles.find((r) => r.id === selectedRole);
//   // Guardrail layout state assessment
//   const activeRolePermissions =
//     selectedRole === "admin"
//       ? pages.map((p) => p.id)
//       : permissions[selectedRole] || [];

//   return (
//     <div className="min-h-screen text-[#121212] p-6 md:p-12 font-sans antialiased">
//       <div className="max-w-6xl mx-auto space-y-8">
//         {/* Header Block */}
//         <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#121212]/10 pb-6">
//           <div>
//             <div className="flex items-center gap-2 mb-2">
//               <ShieldCheck className="h-5 w-5 text-[#121212]/70" />
//               <span className="text-xs uppercase tracking-widest font-semibold text-[#121212]/60">
//                 System Security
//               </span>
//             </div>
//             <h1 className="text-3xl font-serif font-normal tracking-tight text-[#121212]">
//               Role Permissions Manager
//             </h1>
//             <p className="text-sm text-[#121212]/60 mt-1">
//               Select a user role on the left to review and modify their access
//               permissions.
//             </p>
//           </div>

//           <div className="flex items-center gap-3">
//             <button
//               onClick={() => window.location.reload()}
//               disabled={isSaving}
//               className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold text-[#121212] bg-[#F5F2EB] border border-[#121212]/10 rounded hover:bg-[#121212]/5 transition-colors disabled:opacity-50"
//             >
//               <RotateCcw className="h-3.5 w-3.5" />
//               Reset
//             </button>
//             <button
//               onClick={handleSave}
//               disabled={isSaving}
//               className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold text-[#FAF9F6] bg-[#121212] rounded hover:bg-[#121212]/90 transition-colors shadow-sm disabled:opacity-70"
//             >
//               {isSaving ? (
//                 <Loader2 className="h-3.5 w-3.5 animate-spin" />
//               ) : (
//                 <Save className="h-3.5 w-3.5" />
//               )}
//               {isSaving ? "Saving..." : "Save Changes"}
//             </button>
//           </div>
//         </div>

//         {/* Master-Detail Columns */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
//           {/* Left Column: Role Selector */}
//           <div className="space-y-2 lg:col-span-1">
//             <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50 block px-1 mb-3">
//               User Roles
//             </span>
//             <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm">
//               {roles.map((role) => {
//                 const isSelected = selectedRole === role.id;
//                 return (
//                   <button
//                     key={role.id}
//                     type="button"
//                     onClick={() => setSelectedRole(role.id)}
//                     className={`w-full text-left p-4 flex items-center justify-between transition-colors duration-150 ${
//                       isSelected
//                         ? "bg-[#121212] text-[#FAF9F6]"
//                         : "bg-transparent hover:bg-[#F5F2EB]/60"
//                     }`}
//                   >
//                     <div>
//                       <div className="text-sm font-medium">{role.label}</div>
//                       <div
//                         className={`text-xs mt-0.5 ${isSelected ? "text-[#FAF9F6]/60" : "text-[#121212]/50"}`}
//                       >
//                         {role.desc}
//                       </div>
//                     </div>
//                     <User
//                       className={`h-4 w-4 shrink-0 ml-2 ${isSelected ? "text-[#FAF9F6]/40" : "text-[#121212]/30"}`}
//                     />
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Right Column: Detailed Grouped Page Toggles */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Active Context Bar */}
//             <div className="bg-[#F5F2EB] border border-[#121212]/10 p-4 rounded-xl flex items-center justify-between">
//               <div>
//                 <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50 block">
//                   Modifying Access For
//                 </span>
//                 <span className="text-base font-serif font-medium text-[#121212]">
//                   {currentRoleData?.label} Role
//                 </span>
//               </div>
//               <div className="text-xs bg-[#121212]/5 px-3 py-1.5 rounded-md font-mono text-[#121212]/70">
//                 {activeRolePermissions.length} pages enabled
//               </div>
//             </div>

//             {/* Toggles Container */}
//             <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 space-y-6 shadow-sm">
//               {["Core", "Operations", "Documents", "Executive"].map((cat) => {
//                 const catPages = pages.filter((p) => p.category === cat);
//                 return (
//                   <div key={cat} className="space-y-3">
//                     <h3 className="text-xs font-bold uppercase tracking-wider text-[#121212]/40 border-b border-[#121212]/5 pb-1">
//                       {cat} Modules
//                     </h3>
//                     <div className="divide-y divide-[#121212]/5">
//                       {catPages.map((page) => {
//                         const hasAccess = activeRolePermissions.includes(
//                           page.id,
//                         );
//                         const isAdmin = selectedRole === "admin";
//                         return (
//                           <div
//                             key={page.id}
//                             className="py-3 flex items-center justify-between gap-4"
//                           >
//                             <div>
//                               <span className="text-sm font-medium block text-[#121212]">
//                                 {page.label}
//                               </span>
//                               <span className="text-[11px] font-mono text-[#121212]/40">
//                                 {page.id}
//                               </span>
//                             </div>

//                             {/* Sleek Toggle Switch */}
//                             <button
//                               type="button"
//                               onClick={() =>
//                                 togglePermission(selectedRole, page.id)
//                               }
//                               disabled={isSaving || isAdmin}
//                               className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none ${
//                                 hasAccess ? "bg-[#121212]" : "bg-[#E5E0D5]"
//                               } ${isAdmin ? "opacity-60 cursor-not-allowed" : ""}`}
//                             >
//                               <span
//                                 className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-[#FAF9F6] shadow-sm transition duration-200 ${
//                                   hasAccess
//                                     ? "translate-x-4.5"
//                                     : "translate-x-1"
//                                 }`}
//                               />
//                             </button>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         {/* Info Footer */}
//         <div className="flex flex-col sm:flex-row gap-6 p-5 bg-[#F5F2EB] border border-[#121212]/10 rounded-lg text-xs text-[#121212]/70">
//           <div className="flex items-start gap-2.5 flex-1">
//             <Info className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />
//             <p>
//               <strong className="text-[#121212]">Toggle Switches:</strong>{" "}
//               Turning a switch <strong>On</strong> instantly maps that interface
//               module to the respective role's sidebar permissions database array
//               layout.
//             </p>
//           </div>
//           <div className="hidden sm:block w-px bg-[#121212]/10 self-stretch"></div>
//           <div className="flex items-start gap-2.5 flex-1">
//             <Info className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />
//             <p>
//               <strong className="text-[#121212]">Admin Bypass:</strong> The
//               foundational Admin account utilizes an un-bypassable authorization
//               standard to prevent critical administrative lockdown occurrences.
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// "use client";

// import React, { useState, useEffect } from "react";
// import {
//   ShieldCheck,
//   Save,
//   RotateCcw,
//   Info,
//   Loader2,
//   User,
// } from "lucide-react";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";

// const roles = [
//   { id: "admin", label: "Admin", desc: "Full administrative system access" },
//   { id: "hr", label: "HR", desc: "Human resources & recruitment" },
//   { id: "finance", label: "Finance", desc: "Financial sheets & billing" },
//   {
//     id: "support_worker",
//     label: "Support",
//     desc: "On-the-ground support staff",
//   },
//   { id: "auditor", label: "Auditor", desc: "Standard compliance auditing" },
//   { id: "gch_auditor", label: "GCH Auditor", desc: "GCH compliance auditing" },
//   { id: "cys_admin", label: "Cys Admin", desc: "Care system administration" },
//   {
//     id: "private_office",
//     label: "Private Office",
//     desc: "Executive executive management",
//   },
// ];

// const pages = [
//   { id: "/dashboard", label: "Dashboard", category: "Core" },
//   { id: "/users", label: "Users Management", category: "Core" },
//   { id: "/permissions", label: "Permissions Matrix", category: "Core" },

//   { id: "/properties", label: "Properties", category: "Operations" },
//   { id: "/service-users", label: "Service Users", category: "Operations" },
//   { id: "/hrList", label: "Safer Recruitment", category: "Operations" },
//   { id: "/service-desk", label: "Service Desk", category: "Operations" },

//   { id: "/repository", label: "Repository", category: "Documents" },
//   { id: "/pre-migration", label: "Pre-Migration Data", category: "Documents" },
//   { id: "/core-documents", label: "Core Documents", category: "Documents" },
//   { id: "/links", label: "Shared Links", category: "Documents" },
//   { id: "/compliance", label: "Compliance", category: "Documents" },
//   { id: "/risk-assessment", label: "Risk Assessment", category: "Documents" },

//   { id: "/ceoTab", label: "CEO Inbox", category: "Executive" },
//   { id: "/compliance-audit", label: "Compliance Audit", category: "Executive" },
//   {
//     id: "/quality-assurance",
//     label: "Quality Assurance",
//     category: "Documents",
//   },
//   {
//     id: "/serious-incidents",
//     label: "Serious Incidents",
//     category: "Documents",
//   },
// ];

// export default function PermissionsPage() {
//   const [permissions, setPermissions] = useState({});
//   const [selectedRole, setSelectedRole] = useState("admin");
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);

//   useEffect(() => {
//     async function fetchSupabasePermissions() {
//       try {
//         const { data, error } = await supabase
//           .from("system_permissions")
//           .select("matrix")
//           .eq("id", 1)
//           .maybeSingle();

//         if (error) throw error;

//         const allPageIds = pages.map((p) => p.id);

//         if (data?.matrix) {
//           setPermissions({
//             ...data.matrix,
//             admin: allPageIds,
//             cys_admin: allPageIds,
//           });
//         } else {
//           setPermissions({
//             admin: allPageIds,
//             cys_admin: allPageIds,
//             hr: ["/dashboard", "/hrList", "/users"],
//             finance: ["/dashboard"],
//             support_worker: ["/dashboard", "/service-users", "/properties"],
//             auditor: ["/dashboard", "/repository", "/core-documents"],
//           });
//         }
//       } catch (error) {
//         console.error("Failed fetching configuration:", error.message);
//       } finally {
//         setIsLoading(false);
//       }
//     }
//     fetchSupabasePermissions();
//   }, []);

//   const togglePermission = (roleId, pageId) => {
//     if (roleId === "admin" || roleId === "cys_admin") {
//       toast.error("Admin permissions are fixed to avoid platform lockouts.");
//       return;
//     }

//     setPermissions((prev) => {
//       const rolePermissions = prev[roleId] || [];
//       const isGranted = rolePermissions.includes(pageId);

//       return {
//         ...prev,
//         [roleId]: isGranted
//           ? rolePermissions.filter((id) => id !== pageId)
//           : [...rolePermissions, pageId],
//       };
//     });
//   };

//   const handleSave = async () => {
//     setIsSaving(true);
//     try {
//       const allPageIds = pages.map((p) => p.id);

//       const currentPayload = {
//         ...permissions,
//         admin: allPageIds,
//         cys_admin: allPageIds,
//       };

//       const { data: existingRow, error: checkError } = await supabase
//         .from("system_permissions")
//         .select("id")
//         .eq("id", 1)
//         .maybeSingle();

//       if (checkError) throw checkError;

//       let error;
//       if (existingRow) {
//         const response = await supabase
//           .from("system_permissions")
//           .update({ matrix: currentPayload })
//           .eq("id", 1);
//         error = response.error;
//       } else {
//         const response = await supabase
//           .from("system_permissions")
//           .insert({ id: 1, matrix: currentPayload });
//         error = response.error;
//       }

//       if (error) throw error;
//       toast.success("Permissions successfully saved!");
//     } catch (error) {
//       toast.error("Failed to update database.");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   if (isLoading) {
//     return (
//       <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
//         <Loader2 className="h-6 w-6 animate-spin text-[#121212]/40" />
//       </div>
//     );
//   }

//   const currentRoleData = roles.find((r) => r.id === selectedRole);
//   const isProtectedRole = selectedRole === "admin" || selectedRole === "cys_admin";

//   const activeRolePermissions = isProtectedRole
//     ? pages.map((p) => p.id)
//     : permissions[selectedRole] || [];

//   return (
//     <div className="min-h-screen text-[#121212] p-6 md:p-12 font-sans antialiased">
//       <div className="max-w-6xl mx-auto space-y-8">
//         {/* Header Block */}
//         <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#121212]/10 pb-6">
//           <div>
//             <div className="flex items-center gap-2 mb-2">
//               <ShieldCheck className="h-5 w-5 text-[#121212]/70" />
//               <span className="text-xs uppercase tracking-widest font-semibold text-[#121212]/60">
//                 System Security
//               </span>
//             </div>
//             <h1 className="text-3xl font-serif font-normal tracking-tight text-[#121212]">
//               Role Permissions Manager
//             </h1>
//             <p className="text-sm text-[#121212]/60 mt-1">
//               Select a user role on the left to review and modify their access
//               permissions.
//             </p>
//           </div>

//           <div className="flex items-center gap-3">
//             <button
//               onClick={() => window.location.reload()}
//               disabled={isSaving}
//               className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold text-[#121212] bg-[#F5F2EB] border border-[#121212]/10 rounded hover:bg-[#121212]/5 transition-colors disabled:opacity-50"
//             >
//               <RotateCcw className="h-3.5 w-3.5" />
//               Reset
//             </button>
//             <button
//               onClick={handleSave}
//               disabled={isSaving}
//               className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold text-[#FAF9F6] bg-[#121212] rounded hover:bg-[#121212]/90 transition-colors shadow-sm disabled:opacity-70"
//             >
//               {isSaving ? (
//                 <Loader2 className="h-3.5 w-3.5 animate-spin" />
//               ) : (
//                 <Save className="h-3.5 w-3.5" />
//               )}
//               {isSaving ? "Saving..." : "Save Changes"}
//             </button>
//           </div>
//         </div>

//         {/* Master-Detail Columns */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
//           {/* Left Column: Role Selector */}
//           <div className="space-y-2 lg:col-span-1">
//             <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50 block px-1 mb-3">
//               User Roles
//             </span>
//             <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm">
//               {roles.map((role) => {
//                 const isSelected = selectedRole === role.id;
//                 return (
//                   <button
//                     key={role.id}
//                     type="button"
//                     onClick={() => setSelectedRole(role.id)}
//                     className={`w-full text-left p-4 flex items-center justify-between transition-colors duration-150 ${
//                       isSelected
//                         ? "bg-[#121212] text-[#FAF9F6]"
//                         : "bg-transparent hover:bg-[#F5F2EB]/60"
//                     }`}
//                   >
//                     <div>
//                       <div className="text-sm font-medium">{role.label}</div>
//                       <div
//                         className={`text-xs mt-0.5 ${isSelected ? "text-[#FAF9F6]/60" : "text-[#121212]/50"}`}
//                       >
//                         {role.desc}
//                       </div>
//                     </div>
//                     <User
//                       className={`h-4 w-4 shrink-0 ml-2 ${isSelected ? "text-[#FAF9F6]/40" : "text-[#121212]/30"}`}
//                     />
//                   </button>
//                 );
//               })}
//             </div>
//           </div>

//           {/* Right Column: Detailed Grouped Page Toggles */}
//           <div className="lg:col-span-2 space-y-6">
//             {/* Active Context Bar */}
//             <div className="bg-[#F5F2EB] border border-[#121212]/10 p-4 rounded-xl flex items-center justify-between">
//               <div>
//                 <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50 block">
//                   Modifying Access For
//                 </span>
//                 <span className="text-base font-serif font-medium text-[#121212]">
//                   {currentRoleData?.label} Role
//                 </span>
//               </div>
//               <div className="text-xs bg-[#121212]/5 px-3 py-1.5 rounded-md font-mono text-[#121212]/70">
//                 {activeRolePermissions.length} pages enabled
//               </div>
//             </div>

//             {/* Toggles Container */}
//             <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 space-y-6 shadow-sm">
//               {["Core", "Operations", "Documents", "Executive"].map((cat) => {
//                 const catPages = pages.filter((p) => p.category === cat);
//                 return (
//                   <div key={cat} className="space-y-3">
//                     <h3 className="text-xs font-bold uppercase tracking-wider text-[#121212]/40 border-b border-[#121212]/5 pb-1">
//                       {cat} Modules
//                     </h3>
//                     <div className="divide-y divide-[#121212]/5">
//                       {catPages.map((page) => {
//                         const hasAccess = activeRolePermissions.includes(
//                           page.id,
//                         );
//                         return (
//                           <div
//                             key={page.id}
//                             className="py-3 flex items-center justify-between gap-4"
//                           >
//                             <div>
//                               <span className="text-sm font-medium block text-[#121212]">
//                                 {page.label}
//                               </span>
//                               <span className="text-[11px] font-mono text-[#121212]/40">
//                                 {page.id}
//                               </span>
//                             </div>

//                             {/* Sleek Toggle Switch */}
//                             <button
//                               type="button"
//                               onClick={() =>
//                                 togglePermission(selectedRole, page.id)
//                               }
//                               disabled={isSaving || isProtectedRole}
//                               className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none ${
//                                 hasAccess ? "bg-[#121212]" : "bg-[#E5E0D5]"
//                               } ${isProtectedRole ? "opacity-60 cursor-not-allowed" : ""}`}
//                             >
//                               <span
//                                 className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-[#FAF9F6] shadow-sm transition duration-200 ${
//                                   hasAccess
//                                     ? "translate-x-4.5"
//                                     : "translate-x-1"
//                                 }`}
//                               />
//                             </button>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         {/* Info Footer */}
//         <div className="flex flex-col sm:flex-row gap-6 p-5 bg-[#F5F2EB] border border-[#121212]/10 rounded-lg text-xs text-[#121212]/70">
//           <div className="flex items-start gap-2.5 flex-1">
//             <Info className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />
//             <p>
//               <strong className="text-[#121212]">Toggle Switches:</strong>{" "}
//               Turning a switch <strong>On</strong> instantly maps that interface
//               module to the respective role's sidebar permissions database array
//               layout.
//             </p>
//           </div>
//           <div className="hidden sm:block w-px bg-[#121212]/10 self-stretch"></div>
//           <div className="flex items-start gap-2.5 flex-1">
//             <Info className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />
//             <p>
//               <strong className="text-[#121212]">Admin Bypass:</strong> Admin and
//               Cys Admin roles utilize an un-bypassable authorization standard
//               to prevent critical administrative lockout occurrences.
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Save,
  RotateCcw,
  Info,
  Loader2,
  User,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const roles = [
  { id: "admin", label: "Admin", desc: "Full administrative system access" },
  { id: "hr", label: "HR", desc: "Human resources & recruitment" },
  { id: "finance", label: "Finance", desc: "Financial sheets & billing" },
  {
    id: "support_worker",
    label: "Support",
    desc: "On-the-ground support staff",
  },
  { id: "auditor", label: "Auditor", desc: "Standard compliance auditing" },
  { id: "gch_auditor", label: "GCH Auditor", desc: "GCH compliance auditing" },
  { id: "cys_admin", label: "Cys Admin", desc: "Care system administration" },
  {
    id: "private_office",
    label: "Private Office",
    desc: "Executive executive management",
  },
];

const pages = [
  { id: "/dashboard", label: "Dashboard", category: "Core" },
  { id: "/users", label: "Users Management", category: "Core" },
  { id: "/permissions", label: "Permissions Matrix", category: "Core" },
  { id: "/audit-log", label: "Audit Log", category: "Core" },

  { id: "/properties", label: "Properties", category: "Operations" },
  { id: "/service-users", label: "Service Users", category: "Operations" },
  { id: "/hrList", label: "Safer Recruitment", category: "Operations" },
  { id: "/service-desk", label: "Service Desk", category: "Operations" },

  { id: "/repository", label: "Repository", category: "Documents" },
  { id: "/pre-migration", label: "Pre-Migration Data", category: "Documents" },
  { id: "/core-documents", label: "Core Documents", category: "Documents" },
  { id: "/links", label: "Shared Links", category: "Documents" },
  { id: "/compliance", label: "Compliance", category: "Documents" },
  { id: "/risk-assessment", label: "Risk Assessment", category: "Documents" },

  { id: "/ceoTab", label: "CEO Inbox", category: "Executive" },
  { id: "/compliance-audit", label: "Compliance Audit", category: "Executive" },
  {
    id: "/quality-assurance",
    label: "Quality Assurance",
    category: "Documents",
  },
  {
    id: "/serious-incidents",
    label: "Serious Incidents",
    category: "Documents",
  },
];

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState({});
  const [selectedRole, setSelectedRole] = useState("admin");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function fetchSupabasePermissions() {
      try {
        const { data, error } = await supabase
          .from("system_permissions")
          .select("matrix")
          .eq("id", 1)
          .maybeSingle();

        if (error) throw error;

        const allPageIds = pages.map((p) => p.id);

        if (data?.matrix) {
          setPermissions({
            ...data.matrix,
            admin: allPageIds,
            cys_admin: allPageIds,
          });
        } else {
          setPermissions({
            admin: allPageIds,
            cys_admin: allPageIds,
            hr: ["/dashboard", "/hrList", "/users"],
            finance: ["/dashboard"],
            support_worker: ["/dashboard", "/service-users", "/properties"],
            auditor: ["/dashboard", "/repository", "/core-documents"],
          });
        }
      } catch (error) {
        console.error("Failed fetching configuration:", error.message);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSupabasePermissions();
  }, []);

  const togglePermission = (roleId, pageId) => {
    if (roleId === "admin" || roleId === "cys_admin") {
      toast.error("Admin permissions are fixed to avoid platform lockouts.");
      return;
    }

    setPermissions((prev) => {
      const rawRolePermissions = prev[roleId];
      const rolePermissions = Array.isArray(rawRolePermissions)
        ? rawRolePermissions
        : [];
      const isGranted = rolePermissions.includes(pageId);

      return {
        ...prev,
        [roleId]: isGranted
          ? rolePermissions.filter((id) => id !== pageId)
          : [...rolePermissions, pageId],
      };
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const allPageIds = pages.map((p) => p.id);

      const currentPayload = {
        ...permissions,
        admin: allPageIds,
        cys_admin: allPageIds,
      };

      const { data: existingRow, error: checkError } = await supabase
        .from("system_permissions")
        .select("id")
        .eq("id", 1)
        .maybeSingle();

      if (checkError) throw checkError;

      let error;
      if (existingRow) {
        const response = await supabase
          .from("system_permissions")
          .update({ matrix: currentPayload })
          .eq("id", 1);
        error = response.error;
      } else {
        const response = await supabase
          .from("system_permissions")
          .insert({ id: 1, matrix: currentPayload });
        error = response.error;
      }

      if (error) throw error;
      toast.success("Permissions successfully saved!");
    } catch (error) {
      toast.error("Failed to update database.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#121212]/40" />
      </div>
    );
  }

  const currentRoleData = roles.find((r) => r.id === selectedRole);
  const isProtectedRole =
    selectedRole === "admin" || selectedRole === "cys_admin";

  // Enforce array type to prevent activeRolePermissions.includes runtime crashes
  const rawActivePermissions = isProtectedRole
    ? pages.map((p) => p.id)
    : permissions[selectedRole];

  const activeRolePermissions = Array.isArray(rawActivePermissions)
    ? rawActivePermissions
    : [];

  return (
    <div className="min-h-screen text-[#121212] p-6 md:p-12 font-sans antialiased">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#121212]/10 pb-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="h-5 w-5 text-[#121212]/70" />
              <span className="text-xs uppercase tracking-widest font-semibold text-[#121212]/60">
                System Security
              </span>
            </div>
            <h1 className="text-3xl font-serif font-normal tracking-tight text-[#121212]">
              Role Permissions Manager
            </h1>
            <p className="text-sm text-[#121212]/60 mt-1">
              Select a user role on the left to review and modify their access
              permissions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.location.reload()}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold text-[#121212] bg-[#F5F2EB] border border-[#121212]/10 rounded hover:bg-[#121212]/5 transition-colors disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold text-[#FAF9F6] bg-[#121212] rounded hover:bg-[#121212]/90 transition-colors shadow-sm disabled:opacity-70"
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Master-Detail Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Column: Role Selector */}
          <div className="space-y-2 lg:col-span-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#121212]/50 block px-1 mb-3">
              User Roles
            </span>
            <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl overflow-hidden divide-y divide-[#121212]/5 shadow-sm">
              {roles.map((role) => {
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`w-full text-left p-4 flex items-center justify-between transition-colors duration-150 ${
                      isSelected
                        ? "bg-[#121212] text-[#FAF9F6]"
                        : "bg-transparent hover:bg-[#F5F2EB]/60"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium">{role.label}</div>
                      <div
                        className={`text-xs mt-0.5 ${isSelected ? "text-[#FAF9F6]/60" : "text-[#121212]/50"}`}
                      >
                        {role.desc}
                      </div>
                    </div>
                    <User
                      className={`h-4 w-4 shrink-0 ml-2 ${isSelected ? "text-[#FAF9F6]/40" : "text-[#121212]/30"}`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Grouped Page Toggles */}
          <div className="lg:col-span-2 space-y-6">
            {/* Active Context Bar */}
            <div className="bg-[#F5F2EB] border border-[#121212]/10 p-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#121212]/50 block">
                  Modifying Access For
                </span>
                <span className="text-base font-serif font-medium text-[#121212]">
                  {currentRoleData?.label} Role
                </span>
              </div>
              <div className="text-xs bg-[#121212]/5 px-3 py-1.5 rounded-md font-mono text-[#121212]/70">
                {activeRolePermissions.length} pages enabled
              </div>
            </div>

            {/* Toggles Container */}
            <div className="bg-[#FAF9F6] border border-[#121212]/10 rounded-xl p-6 space-y-6 shadow-sm">
              {["Core", "Operations", "Documents", "Executive"].map((cat) => {
                const catPages = pages.filter((p) => p.category === cat);
                return (
                  <div key={cat} className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#121212]/40 border-b border-[#121212]/5 pb-1">
                      {cat} Modules
                    </h3>
                    <div className="divide-y divide-[#121212]/5">
                      {catPages.map((page) => {
                        const hasAccess = activeRolePermissions.includes(
                          page.id,
                        );
                        return (
                          <div
                            key={page.id}
                            className="py-3 flex items-center justify-between gap-4"
                          >
                            <div>
                              <span className="text-sm font-medium block text-[#121212]">
                                {page.label}
                              </span>
                              <span className="text-[11px] font-mono text-[#121212]/40">
                                {page.id}
                              </span>
                            </div>

                            {/* Sleek Toggle Switch */}
                            <button
                              type="button"
                              onClick={() =>
                                togglePermission(selectedRole, page.id)
                              }
                              disabled={isSaving || isProtectedRole}
                              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus:outline-none ${
                                hasAccess ? "bg-[#121212]" : "bg-[#E5E0D5]"
                              } ${isProtectedRole ? "opacity-60 cursor-not-allowed" : ""}`}
                            >
                              <span
                                className={`pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-[#FAF9F6] shadow-sm transition duration-200 ${
                                  hasAccess
                                    ? "translate-x-4.5"
                                    : "translate-x-1"
                                }`}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Info Footer */}
        <div className="flex flex-col sm:flex-row gap-6 p-5 bg-[#F5F2EB] border border-[#121212]/10 rounded-lg text-xs text-[#121212]/70">
          <div className="flex items-start gap-2.5 flex-1">
            <Info className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />
            <p>
              <strong className="text-[#121212]">Toggle Switches:</strong>{" "}
              Turning a switch <strong>On</strong> instantly maps that interface
              module to the respective role's sidebar permissions database array
              layout.
            </p>
          </div>
          <div className="hidden sm:block w-px bg-[#121212]/10 self-stretch"></div>
          <div className="flex items-start gap-2.5 flex-1">
            <Info className="h-4 w-4 text-[#121212]/50 mt-0.5 shrink-0" />
            <p>
              <strong className="text-[#121212]">Admin Bypass:</strong> Admin
              and Cys Admin roles utilize an un-bypassable authorization
              standard to prevent critical administrative lockout occurrences.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
