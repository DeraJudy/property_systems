// "use client";

// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import {
//   Edit,
//   Trash2,
//   Eye,
//   Search,
//   Loader2,
//   Plus,
//   UserCircle,
//   UserPlus,
//   LayoutGrid,
//   List,
//   Folder,
//   MoreVertical,
//   FileText, ArrowLeft, ArrowRight,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { Badge } from "@/components/ui/badge";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { toast } from "sonner";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import PageBanner from "@/components/dashboard/PageBanner";

// const supabase = createClient();

// export default function ServiceUserList() {
//   const router = useRouter();

//   // --- State Management ---
//   const [serviceUsers, setServiceUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [userToDelete, setUserToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);

//  // --- Folder Navigation State ---
//   const [viewMode, setViewMode] = useState("folder");
//   const [expandedProperty, setExpandedProperty] = useState(null);

//   // --- Pagination State ---
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const itemsPerPage = 10;

//   // --- Grouping Logic for Folder View ---
//   const groupedByProperty = useMemo(() => {
//     const groups = {};
//     serviceUsers.forEach((user) => {
//       const prop = user.property_name || "Unassigned Property";
//       if (!groups[prop]) groups[prop] = [];
//       groups[prop].push(user);
//     });
//     return groups;
//   }, [serviceUsers]);

//   // --- Fetch Logic ---
//   const fetchServiceUsers = useCallback(async () => {
//     setLoading(true);
//     try {
//       const isFolder = viewMode === "folder";
//       const from = isFolder ? 0 : (currentPage - 1) * itemsPerPage;
//       const to = isFolder ? 2000 : from + itemsPerPage - 1; // Fetch more for folder view

//       let query = supabase
//         .from("service_user_intake")
//         .select("*", { count: "exact" });

//       if (searchTerm) {
//         query = query.ilike("service_user_name", `%${searchTerm}%`);
//       }

//       const { data, error, count } = await query
//         .order("created_at", { ascending: false })
//         .range(from, to);

//       if (error) throw error;

//       setServiceUsers(data || []);
//       setTotalCount(count || 0);
//     } catch (error) {
//       console.error("Error fetching service users:", error.message);
//       toast.error("Failed to load service users");
//     } finally {
//       setLoading(false);
//     }
//   }, [currentPage, searchTerm, viewMode]);

//   useEffect(() => {
//     fetchServiceUsers();
//   }, [fetchServiceUsers]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   // --- Delete Logic ---
//   const confirmDelete = async () => {
//     if (deleteConfirmText !== "DELETE") {
//       return toast.error("Please type DELETE to confirm");
//     }

//     setIsDeleting(true);
//     try {
//       const pathsToDelete = [];
//       const bucketName = "service-user-intake-docs";

//       // Helper to extract relative path if a full URL was stored by mistake
//       const extractPath = (pathOrUrl) => {
//         if (!pathOrUrl || typeof pathOrUrl !== "string") return null;
//         if (pathOrUrl.includes(`/storage/v1/object/public/${bucketName}/`)) {
//           return pathOrUrl.split(`${bucketName}/`)[1];
//         }
//         return pathOrUrl;
//       };

//       // 1. Capture the Profile Image (Check both possible naming conventions)
//       const profilePath =
//         userToDelete.profile_image || userToDelete.profile_image_path;
//       if (profilePath) pathsToDelete.push(extractPath(profilePath));

//       // 2. Capture the 'About' file
//       if (userToDelete.about_file_path) {
//         pathsToDelete.push(extractPath(userToDelete.about_file_path));
//       }

//       // 3. Capture all nested document arrays
//       [
//         ...(userToDelete.onboarding_documents || []),
//         ...(userToDelete.additional_documents || []),
//         // ...(userToDelete.eet_documents || [])
//       ].forEach((doc) => {
//         if (doc.file_path) pathsToDelete.push(extractPath(doc.file_path));
//       });

//       // 4. Clean and Execute Storage Deletion
//       const cleanPaths = [...new Set(pathsToDelete)].filter(Boolean);

//       if (cleanPaths.length > 0) {
//         const { error: storageError } = await supabase.storage
//           .from(bucketName)
//           .remove(cleanPaths);

//         if (storageError) console.error("Storage cleanup error:", storageError);
//       }

//       // 5. Delete from Database
//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .delete()
//         .eq("id", userToDelete.id);

//       if (dbError) throw dbError;

//       toast.success(`${userToDelete.service_user_name} and all media deleted.`);
//       setUserToDelete(null);
//       setDeleteConfirmText("");
//       fetchServiceUsers();
//     } catch (err) {
//       console.error(err);
//       toast.error("Deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const getInitials = (name) => {
//     if (!name) return "??";
//     const parts = name.split(" ");
//     if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
//     return parts[0][0].toUpperCase();
//   };

//   const getFileCount = (user) => {
//     return (user.about_file_path ? 1 : 0) +
//       (user.onboarding_documents?.length || 0) +
//       (user.additional_documents?.length || 0) +
//       (user.Independence_passport?.length || 0);
//   };

//   // --- Sub-components for cleaner rendering ---
//   const UserCard = ({ user }) => (
//     <Card className="border-black/5 bg-white hover:border-black/20 transition-all group relative overflow-hidden shadow-sm">
//       <CardContent className="p-4">
//         <div className="flex items-start justify-between">
//           <div className="flex items-center gap-3">
//             <div className="h-10 w-10 rounded-full bg-black flex items-center justify-center text-[#FFFDD0] text-xs font-bold shrink-0 overflow-hidden">
//               {user.profile_image_url ? (
//                 <img src={user.profile_image_url} alt="" className="h-full w-full object-cover" />
//               ) : (
//                 getInitials(user.service_user_name)
//               )}
//             </div>
//             <div>
//               <p className="text-sm font-black uppercase tracking-tight text-black line-clamp-1">
//                 {user.service_user_name}
//               </p>
//               <p className="text-[10px] text-gray-400 font-bold uppercase flex items-center gap-1">
//                 <FileText size={10} /> {getFileCount(user)} Files
//               </p>
//             </div>
//           </div>

//           <Popover>
//             <PopoverTrigger asChild>
//               <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
//                 <MoreVertical size={16} />
//               </Button>
//             </PopoverTrigger>
//             <PopoverContent className="w-40 p-1 bg-white border-black/10 shadow-xl" align="end">
//               <div className="flex flex-col">
//                 <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2" onClick={() => router.push(`/service-users/${user.id}`)}>
//                   <Eye size={14} /> View
//                 </Button>
//                 <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2" onClick={() => router.push(`/service-users/${user.id}/edit`)}>
//                   <Edit size={14} /> Edit
//                 </Button>
//                 <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2 text-red-600 hover:bg-red-50" onClick={() => setUserToDelete(user)}>
//                   <Trash2 size={14} /> Delete
//                 </Button>
//               </div>
//             </PopoverContent>
//           </Popover>
//         </div>
//         <div className="mt-3 flex gap-2">
//            <Badge className="text-[9px] font-black uppercase bg-black/5 text-black border-none">
//              {user.status || "Active"}
//            </Badge>
//         </div>
//       </CardContent>
//     </Card>
//   );

//   return (
//     <div className="space-y-6 mx-auto py-10 px-4">
//       <PageBanner title="Service Users" subtitle="Manage resident profiles and documents" category="people" />

//       {/* --- TOOLBAR --- */}
//       <div className="flex flex-col md:flex-row justify-between items-center gap-4">
//         <div className="flex items-center gap-2 w-full md:w-auto">
//           <div className="relative flex-1 md:w-80">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
//             <Input
//               placeholder="Search users..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="pl-10 border-black/10 bg-white focus:ring-black"
//             />
//           </div>

//           <div className="flex border border-black/10 rounded-lg overflow-hidden bg-white shrink-0">
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={() => setViewMode("folder")}
//               className={`rounded-none h-10 w-10 ${viewMode === "folder" ? "bg-black text-white" : "hover:bg-gray-50"}`}
//             >
//               <Folder size={18} />
//             </Button>
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={() => setViewMode("grid")}
//               className={`rounded-none h-10 w-10 border-x border-black/5 ${viewMode === "grid" ? "bg-black text-white" : "hover:bg-gray-50"}`}
//             >
//               <LayoutGrid size={18} />
//             </Button>
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={() => setViewMode("list")}
//               className={`rounded-none h-10 w-10 ${viewMode === "list" ? "bg-black text-white" : "hover:bg-gray-50"}`}
//             >
//               <List size={18} />
//             </Button>
//           </div>
//         </div>

//         <Link href="/addServiceUser" className="w-full md:w-auto">
//           <Button className="bg-black w-full">
//             <UserPlus className="mr-2 h-4 w-4" /> Add New User
//           </Button>
//         </Link>
//       </div>

//       {loading ? (
//         <div className="flex justify-center py-20">
//           <Loader2 className="animate-spin h-8 w-8 text-black/20" />
//         </div>
//       ) : serviceUsers.length === 0 ? (
//         <Card className="border-dashed border-black/10 bg-transparent py-20 text-center text-black/40 italic">
//           No records found.
//         </Card>
//       ) : (
//         <>
//           {/* --- FOLDER VIEW --- */}
//           {/* {viewMode === "folder" && (
//             <div className="space-y-8">
//               {Object.entries(groupedByProperty).map(([property, users]) => (
//                 <div key={property} className="space-y-4">
//                   <div className="flex items-center gap-2 border-b border-black/5 pb-2">
//                     <Folder className="text-amber-500 fill-amber-500" size={20} />
//                     <h2 className="font-black uppercase tracking-widest text-sm text-black">{property}</h2>
//                     <span className="text-[10px] bg-black/5 px-2 py-0.5 rounded-full font-bold text-gray-500">
//                       {users.length}
//                     </span>
//                   </div>
//                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
//                     {users.map(u => <UserCard key={u.id} user={u} />)}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )} */}

//           {/* --- FOLDER VIEW --- */}
// {viewMode === "folder" && (
//   <div className="space-y-6">
//     {expandedProperty && (
//       <Button
//         variant="ghost"
//         onClick={() => setExpandedProperty(null)}
//         className="flex items-center gap-2 font-black text-xs uppercase hover:bg-black hover:text-white transition-colors"
//       >
//         <ArrowLeft size={16} /> Back to Addresses
//       </Button>
//     )}

//     <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8">
//       {!expandedProperty ? (
//         // Level 1: Property Folders (Addresses)
//         Object.entries(groupedByProperty).map(([property, users]) => (
//           <div
//             key={property}
//             onClick={() => setExpandedProperty(property)}
//             className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
//           >
//             <div className="relative">
//               <Folder className="text-amber-400 fill-amber-400 group-hover:text-amber-500 group-hover:fill-amber-500 transition-colors" size={90} />
//               <div className="absolute inset-0 flex items-center justify-center pt-2">
//                  <span className="text-[10px] font-black text-amber-900 bg-white/60 px-1.5 rounded-full">
//                    {users.length}
//                  </span>
//               </div>
//             </div>
//             <p className="text-[11px] font-black uppercase text-center max-w-[120px] line-clamp-2">{property}</p>
//           </div>
//         ))
//       ) : (
//         // Level 2: Service User Folders with Action Menu
//         groupedByProperty[expandedProperty]?.map((user) => (
//           <div
//             key={user.id}
//             className="group relative flex flex-col items-center gap-3 transition-transform hover:scale-105"
//           >
//             {/* Action Menu (Three Dots) - Visible on Hover */}
//             <div className="absolute top-0 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
//               <Popover>
//                 <PopoverTrigger asChild>
//                   <Button variant="secondary" size="icon" className="h-7 w-7 rounded-full border border-black/10 shadow-sm bg-white hover:bg-gray-50">
//                     <MoreVertical size={14} />
//                   </Button>
//                 </PopoverTrigger>
//                 <PopoverContent className="w-36 p-1 bg-white border-black/10 shadow-xl" align="start">
//                   <div className="flex flex-col">
//                     <Button variant="ghost" className="justify-start text-[10px] font-black uppercase h-9 gap-2" onClick={() => router.push(`/service-users/${user.id}`)}>
//                       <Eye size={14} /> View Profile
//                     </Button>
//                     <Button variant="ghost" className="justify-start text-[10px] font-black uppercase h-9 gap-2" onClick={() => router.push(`/service-users/${user.id}/edit`)}>
//                       <Edit size={14} /> Edit Details
//                     </Button>
//                     <Button
//                       variant="ghost"
//                       className="justify-start text-[10px] font-black uppercase h-9 gap-2 text-red-600 hover:bg-red-50"
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         setUserToDelete(user);
//                       }}
//                     >
//                       <Trash2 size={14} /> Delete
//                     </Button>
//                   </div>
//                 </PopoverContent>
//               </Popover>
//             </div>

//             {/* Folder Body (Clickable area for navigation) */}
//             <div
//               onClick={() => router.push(`/service-users/${user.id}`)}
//               className="cursor-pointer flex flex-col items-center gap-3 w-full"
//             >
//               <div className="h-20 w-24 relative bg-gray-100 rounded-lg flex items-center justify-center border-2 border-black/5 group-hover:border-black transition-all">
//                 {/* Folder Tab UI */}
//                 <div className="absolute -top-2 left-0 w-8 h-2 bg-gray-100 rounded-t-sm border-t-2 border-l-2 border-r-2 border-black/5 group-hover:border-black" />

//                 {user.profile_image_url ? (
//                   <img src={user.profile_image_url} className="h-12 w-12 rounded-full object-cover border border-black/10 shadow-sm" alt="" />
//                 ) : (
//                   <div className="h-12 w-12 rounded-full bg-black text-[#FFFDD0] flex items-center justify-center font-bold text-xs shadow-sm">
//                     {getInitials(user.service_user_name)}
//                   </div>
//                 )}
//               </div>
//               <p className="text-[10px] font-black uppercase text-center line-clamp-1 px-1">
//                 {user.service_user_name}
//               </p>
//             </div>
//           </div>
//         ))
//       )}
//     </div>
//   </div>
// )}

//           {/* --- GRID VIEW --- */}
//           {viewMode === "grid" && (
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
//               {serviceUsers.map(u => <UserCard key={u.id} user={u} />)}
//             </div>
//           )}

//           {/* --- LIST VIEW (Original Table) --- */}
//           {viewMode === "list" && (
//             <Card className="border-black/10 bg-[#FFFDD0] shadow-sm overflow-hidden rounded-2xl">
//               <CardHeader className="border-b border-black/5">
//                 <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
//                   <UserCircle size={18} /> Service Directory
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="p-0">
//                 <Table>
//                   <TableHeader>
//                     <TableRow className="border-black/5 text-lg">
//                       <TableHead className="text-black font-black">Name</TableHead>
//                       <TableHead className="text-black font-black">Total Documents</TableHead>
//                       <TableHead className="text-black font-black">Property</TableHead>
//                       <TableHead className="text-black font-black">Status</TableHead>
//                       <TableHead className="text-right text-black font-black">Actions</TableHead>
//                     </TableRow>
//                   </TableHeader>
//                   <TableBody>
//                     {serviceUsers.map((user) => (
//                       <TableRow key={user.id} className="border-black/5 hover:bg-[#fdfbf7] transition-colors">
//                         <TableCell className="py-4 cursor-pointer" onClick={() => router.push(`/service-users/${user.id}`)}>
//                           <div className="flex items-center gap-3">
//                             <div className="h-10 w-10 rounded-full border border-black/5 overflow-hidden flex items-center justify-center bg-black text-[#FFFDD0] text-xs font-bold">
//                               {user.profile_image_url ? (
//                                 <img src={user.profile_image_url} alt="" className="h-full w-full object-cover" />
//                               ) : getInitials(user.service_user_name)}
//                             </div>
//                             <span className="font-bold text-black uppercase tracking-tight">{user.service_user_name}</span>
//                           </div>
//                         </TableCell>
//                         <TableCell>
//                           <span className="bg-gray-100 px-2.5 py-0.5 rounded-full text-xs font-medium text-gray-600">
//                             {getFileCount(user)} files
//                           </span>
//                         </TableCell>
//                         <TableCell>
//                           <Badge variant="outline" className="bg-slate-50 font-medium">{user.property_name || "Unassigned"}</Badge>
//                         </TableCell>
//                         <TableCell>
//                           <span className="px-3 py-1 bg-black/5 rounded-full text-[10px] font-black uppercase text-black">
//                             {user.status || "Unassigned"}
//                           </span>
//                         </TableCell>
//                         <TableCell className="text-right">
//                           <div className="flex justify-end gap-1">
//                             <Button variant="ghost" size="icon" onClick={() => router.push(`/service-users/${user.id}`)} className="hover:bg-black hover:text-[#fdfbf7]">
//                               <Eye className="h-4 w-4" />
//                             </Button>
//                             <Link href={`/service-users/${user.id}/edit`}>
//                               <Button variant="ghost" size="icon" className="hover:bg-black hover:text-[#fdfbf7]">
//                                 <Edit className="h-4 w-4" />
//                               </Button>
//                             </Link>
//                             <Button variant="ghost" size="icon" className="hover:bg-red-50" onClick={() => setUserToDelete(user)}>
//                               <Trash2 className="h-4 w-4 text-red-600" />
//                             </Button>
//                           </div>
//                         </TableCell>
//                       </TableRow>
//                     ))}
//                   </TableBody>
//                 </Table>
//               </CardContent>
//             </Card>
//           )}

//           {/* --- PAGINATION CONTROLS (Hidden in Folder View) --- */}
//           {viewMode !== "folder" && (
//             <div className="flex items-center justify-between px-6 py-4 border border-black/5 bg-white/50 rounded-xl">
//               <div className="text-xs text-gray-500">
//                 Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to{" "}
//                 <strong>{Math.min(currentPage * itemsPerPage, totalCount)}</strong> of <strong>{totalCount}</strong> users
//               </div>
//               <div className="flex items-center gap-4">
//                 <Button variant="outline" size="sm" onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))} disabled={currentPage === 1 || loading} className="h-8 text-xs border-black/10">
//                   Previous
//                 </Button>
//                 <span className="text-xs font-bold text-black">Page {currentPage} of {Math.ceil(totalCount / itemsPerPage) || 1}</span>
//                 <Button variant="outline" size="sm" onClick={() => setCurrentPage((prev) => prev + 1)} disabled={currentPage >= Math.ceil(totalCount / itemsPerPage) || loading} className="h-8 text-xs border-black/10">
//                   Next
//                 </Button>
//               </div>
//             </div>
//           )}
//         </>
//       )}

//       {/* Delete Modal */}
//       <AlertDialog
//         open={!!userToDelete}
//         onOpenChange={(open) => !open && setUserToDelete(null)}
//       >
//         <AlertDialogContent className="bg-[#fbf8f2] border-[#e1dbd2]">
//           <AlertDialogHeader>
//             <AlertDialogTitle className="text-[#123d2b] flex items-center gap-2">
//               <Trash2 className="text-red-600" size={20} />
//               Confirm Permanent Deletion
//             </AlertDialogTitle>
//             <AlertDialogDescription asChild>
//               <div className="text-[#6b7d74] space-y-4">
//                 <p>
//                   This will permanently delete{" "}
//                   <strong>{userToDelete?.service_user_name}</strong> and all
//                   associated files.
//                 </p>
//                 <div className="p-3 bg-red-50 border border-red-100 rounded-lg">
//                   <p className="text-red-700 text-sm font-medium mb-2">
//                     Type <span className="font-bold">DELETE</span> to confirm:
//                   </p>
//                   <Input
//                     value={deleteConfirmText}
//                     onChange={(e) => setDeleteConfirmText(e.target.value)}
//                     placeholder="Type DELETE"
//                     className="border-red-200 focus:ring-red-500 bg-white text-black"
//                   />
//                 </div>
//               </div>
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter>
//             <AlertDialogCancel
//               onClick={() => {
//                 setUserToDelete(null);
//                 setDeleteConfirmText("");
//               }}
//             >
//               Cancel
//             </AlertDialogCancel>
//             <Button
//               variant="destructive"
//               disabled={deleteConfirmText !== "DELETE" || isDeleting}
//               onClick={confirmDelete}
//               className="bg-red-600 hover:bg-red-700"
//             >
//               {isDeleting ? (
//                 <Loader2 className="animate-spin mr-2 h-4 w-4" />
//               ) : (
//                 "Permanently Delete"
//               )}
//             </Button>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// }

// "use client";

// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import { motion, AnimatePresence } from "framer-motion"; // Added for "Alive" feel
// import { createClient } from "@/lib/superbase/clientUtils";
// import {
//   Edit,
//   Trash2,
//   Eye,
//   Search,
//   Loader2,
//   Plus,
//   UserCircle,
//   UserPlus,
//   LayoutGrid,
//   List,
//   Folder,
//   MoreVertical,
//   FileText,
//   ArrowLeft,
//   ChevronRight,
//   User,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { Badge } from "@/components/ui/badge";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { toast } from "sonner";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import PageBanner from "@/components/dashboard/PageBanner";

// const supabase = createClient();

// export default function ServiceUserList() {
//   const router = useRouter();

//   // --- State Management (Untouched) ---
//   const [serviceUsers, setServiceUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [userToDelete, setUserToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [viewMode, setViewMode] = useState("folder");
//   const [expandedProperty, setExpandedProperty] = useState(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const itemsPerPage = 10;

//   // --- Grouping Logic (Untouched) ---
//   const groupedByProperty = useMemo(() => {
//     const groups = {};
//     serviceUsers.forEach((user) => {
//       const prop = user.property_name || "Unassigned Property";
//       if (!groups[prop]) groups[prop] = [];
//       groups[prop].push(user);
//     });
//     return groups;
//   }, [serviceUsers]);

//   // --- Fetch Logic (Untouched) ---
//   const fetchServiceUsers = useCallback(async () => {
//     setLoading(true);
//     try {
//       const isFolder = viewMode === "folder";
//       const from = isFolder ? 0 : (currentPage - 1) * itemsPerPage;
//       const to = isFolder ? 2000 : from + itemsPerPage - 1;

//       let query = supabase
//         .from("service_user_intake")
//         .select("*", { count: "exact" });

//       if (searchTerm) {
//         query = query.ilike("service_user_name", `%${searchTerm}%`);
//       }

//       const { data, error, count } = await query
//         .order("created_at", { ascending: false })
//         .range(from, to);

//       if (error) throw error;
//       setServiceUsers(data || []);
//       setTotalCount(count || 0);
//     } catch (error) {
//       console.error("Error fetching service users:", error.message);
//       toast.error("Failed to load service users");
//     } finally {
//       setLoading(false);
//     }
//   }, [currentPage, searchTerm, viewMode]);

//   useEffect(() => {
//     fetchServiceUsers();
//   }, [fetchServiceUsers]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   // --- Delete Logic (Untouched) ---
//   const confirmDelete = async () => {
//     if (deleteConfirmText !== "DELETE") {
//       return toast.error("Please type DELETE to confirm");
//     }
//     setIsDeleting(true);
//     try {
//       const pathsToDelete = [];
//       const bucketName = "service-user-intake-docs";
//       const extractPath = (pathOrUrl) => {
//         if (!pathOrUrl || typeof pathOrUrl !== "string") return null;
//         if (pathOrUrl.includes(`/storage/v1/object/public/${bucketName}/`)) {
//           return pathOrUrl.split(`${bucketName}/`)[1];
//         }
//         return pathOrUrl;
//       };
//       const profilePath =
//         userToDelete.profile_image || userToDelete.profile_image_path;
//       if (profilePath) pathsToDelete.push(extractPath(profilePath));
//       if (userToDelete.about_file_path)
//         pathsToDelete.push(extractPath(userToDelete.about_file_path));
//       [
//         ...(userToDelete.onboarding_documents || []),
//         ...(userToDelete.additional_documents || []),
//       ].forEach((doc) => {
//         if (doc.file_path) pathsToDelete.push(extractPath(doc.file_path));
//       });
//       const cleanPaths = [...new Set(pathsToDelete)].filter(Boolean);
//       if (cleanPaths.length > 0) {
//         const { error: storageError } = await supabase.storage
//           .from(bucketName)
//           .remove(cleanPaths);
//         if (storageError) console.error("Storage cleanup error:", storageError);
//       }
//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .delete()
//         .eq("id", userToDelete.id);
//       if (dbError) throw dbError;
//       toast.success(`${userToDelete.service_user_name} and all media deleted.`);
//       setUserToDelete(null);
//       setDeleteConfirmText("");
//       fetchServiceUsers();
//     } catch (err) {
//       console.error(err);
//       toast.error("Deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const getInitials = (name) => {
//     if (!name) return "??";
//     const parts = name.split(" ");
//     if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
//     return parts[0][0].toUpperCase();
//   };

//   const getFileCount = (user) => {
//     return (
//       (user.about_file_path ? 1 : 0) +
//       (user.onboarding_documents?.length || 0) +
//       (user.additional_documents?.length || 0) +
//       (user.Independence_passport?.length || 0)
//     );
//   };

//   // --- UPDATED UI COMPONENTS ---

//   const UserCard = ({ user }) => (
//     <motion.div
//       layout
//       initial={{ opacity: 0, scale: 0.95 }}
//       animate={{ opacity: 1, scale: 1 }}
//       whileHover={{ y: -4 }}
//       className="group"
//     >
//       <Card className="border-black/5 bg-white hover:border-black/20 transition-all shadow-sm overflow-hidden">
//         <CardContent className="p-5">
//           <div className="flex items-start justify-between">
//             <div className="flex items-center gap-4">
//               <div className="h-12 w-12 rounded-full bg-slate-950 flex items-center justify-center text-[#FFFDD0] ring-2 ring-offset-2 ring-transparent group-hover:ring-black/5 transition-all shrink-0 overflow-hidden">
//                 {user.profile_image_url ? (
//                   <img
//                     src={user.profile_image_url}
//                     alt=""
//                     className="h-full w-full object-cover"
//                   />
//                 ) : (
//                   <span className="font-bold text-sm">
//                     {getInitials(user.service_user_name)}
//                   </span>
//                 )}
//               </div>
//               <div>
//                 <h3 className="text-sm font-black uppercase tracking-tight text-black line-clamp-1">
//                   {user.service_user_name}
//                 </h3>
//                 <div className="flex items-center gap-2 mt-1">
//                   <div
//                     className={`h-1.5 w-1.5 rounded-full ${user.status === "Active" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300"}`}
//                   />
//                   <span className="text-[10px] text-gray-400 font-bold uppercase">
//                     {user.status || "Active"}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <Popover>
//               <PopoverTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-8 w-8 rounded-full hover:bg-black hover:text-white transition-colors"
//                 >
//                   <MoreVertical size={16} />
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent
//                 className="w-44 p-1.5 bg-white border-black/10 shadow-2xl rounded-xl"
//                 align="end"
//               >
//                 <div className="flex flex-col gap-1">
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 rounded-lg"
//                     onClick={() => router.push(`/service-users/${user.id}`)}
//                   >
//                     <Eye size={14} className="text-blue-500" /> View Profile
//                   </Button>
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 rounded-lg"
//                     onClick={() =>
//                       router.push(`/service-users/${user.id}/edit`)
//                     }
//                   >
//                     <Edit size={14} className="text-amber-500" /> Edit Details
//                   </Button>
//                   <div className="h-px bg-black/5 my-1" />
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 text-red-600 hover:bg-red-50 rounded-lg"
//                     onClick={() => setUserToDelete(user)}
//                   >
//                     <Trash2 size={14} /> Delete User
//                   </Button>
//                 </div>
//               </PopoverContent>
//             </Popover>
//           </div>

//           <div className="mt-6 flex items-center justify-between border-t border-black/5 pt-4">
//             <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 uppercase">
//               <FileText size={12} className="text-black/40" />
//               <span>{getFileCount(user)} Documents</span>
//             </div>
//             <Button
//               variant="link"
//               className="h-auto p-0 text-[10px] font-black uppercase tracking-widest text-black hover:no-underline flex items-center gap-1 group/btn"
//               onClick={() => router.push(`/service-users/${user.id}`)}
//             >
//               Details{" "}
//               <ChevronRight
//                 size={10}
//                 className="group-hover/btn:translate-x-1 transition-transform"
//               />
//             </Button>
//           </div>
//         </CardContent>
//       </Card>
//     </motion.div>
//   );

//   return (
//     <div className="max-w-[1600px] mx-auto py-10 px-6 space-y-8 min-h-screen selection:bg-black selection:text-white">
//       <PageBanner
//         title="Service Users"
//         subtitle="Manage resident profiles and documents"
//         category="people"
//       />

//       {/* --- COMMAND TOOLBAR (Raycast Style) --- */}
//       <div className="sticky top-4 z-30 bg-white/80 backdrop-blur-xl border border-black/5 rounded-2xl p-2 shadow-2xl shadow-black/5 flex flex-col md:flex-row justify-between items-center gap-3">
//         <div className="flex items-center gap-3 w-full md:w-auto">
//           <div className="relative flex-1 md:w-[400px] group">
//             <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-black/30 group-focus-within:text-black transition-colors" />
//             <Input
//               placeholder="Search by name or property..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="pl-11 h-12 border-transparent bg-transparent focus-visible:ring-0 text-sm font-medium"
//             />
//           </div>

//           <div className="h-8 w-px bg-black/5 hidden md:block" />

//           <div className="flex p-1 bg-black/5 rounded-xl shrink-0">
//             {[
//               { id: "folder", icon: Folder },
//               { id: "grid", icon: LayoutGrid },
//               { id: "list", icon: List },
//             ].map((mode) => (
//               <Button
//                 key={mode.id}
//                 variant="ghost"
//                 size="icon"
//                 onClick={() => setViewMode(mode.id)}
//                 className={`h-9 w-10 rounded-lg transition-all ${viewMode === mode.id ? "bg-white shadow-sm text-black" : "text-black/40 hover:text-black"}`}
//               >
//                 <mode.icon size={18} />
//               </Button>
//             ))}
//           </div>
//         </div>

//         <Link href="/addServiceUser" className="w-full md:w-auto">
//           <Button className="bg-black hover:bg-slate-800 text-white h-12 px-6 rounded-xl w-full font-bold shadow-lg shadow-black/10 transition-all hover:scale-[1.02] active:scale-95">
//             <UserPlus className="mr-2 h-4 w-4" /> Add New User
//           </Button>
//         </Link>
//       </div>

//       {loading ? (
//         <div className="flex flex-col items-center justify-center py-32 gap-4">
//           <div className="relative">
//             <Loader2 className="animate-spin h-10 w-10 text-black/10" />
//             <UserCircle className="absolute inset-0 m-auto h-5 w-5 text-black" />
//           </div>
//           <span className="text-[10px] font-black uppercase tracking-widest text-black/40">
//             Synchronizing Directory...
//           </span>
//         </div>
//       ) : serviceUsers.length === 0 ? (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-black/5 rounded-3xl bg-slate-50/50"
//         >
//           <UserCircle size={48} className="text-black/10 mb-4" />
//           <p className="text-sm font-bold text-black/40 uppercase tracking-tighter">
//             No Resident Records Found
//           </p>
//         </motion.div>
//       ) : (
//         <AnimatePresence mode="wait">
//           {/* --- FOLDER VIEW --- */}
//           {viewMode === "folder" && (
//             <motion.div
//               key="folder-view"
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               className="space-y-10"
//             >
//               {expandedProperty && (
//                 <Button
//                   variant="outline"
//                   onClick={() => setExpandedProperty(null)}
//                   className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest border-black/10 rounded-full px-5 hover:bg-black hover:text-white transition-all shadow-sm"
//                 >
//                   <ArrowLeft size={14} /> Back to Locations
//                 </Button>
//               )}

//               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-y-12 gap-x-8">
//                 {!expandedProperty
//                   ? Object.entries(groupedByProperty).map(
//                       ([property, users]) => (
//                         <motion.div
//                           key={property}
//                           whileHover={{ scale: 1.05 }}
//                           whileTap={{ scale: 0.95 }}
//                           onClick={() => setExpandedProperty(property)}
//                           className="group cursor-pointer flex flex-col items-center gap-4"
//                         >
//                           <div className="relative w-32 h-24 flex items-center justify-center">
//                             <Folder
//                               className="text-amber-400 fill-amber-400 group-hover:text-amber-500 group-hover:fill-amber-500 transition-all filter drop-shadow-md"
//                               size={100}
//                             />
//                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-2">
//                               <span className="text-[10px] font-black text-white bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full border border-white/20">
//                                 {users.length}
//                               </span>
//                             </div>
//                           </div>
//                           <div className="text-center space-y-1">
//                             <p className="text-[11px] font-black uppercase text-black leading-tight max-w-[140px] line-clamp-2">
//                               {property}
//                             </p>
//                             <p className="text-[9px] font-bold text-gray-400 uppercase">
//                               Location Folder
//                             </p>
//                           </div>
//                         </motion.div>
//                       ),
//                     )
//                   : groupedByProperty[expandedProperty]?.map((user) => (
//                       <motion.div
//                         key={user.id}
//                         initial={{ opacity: 0, scale: 0.8 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         className="group relative flex flex-col items-center gap-4"
//                       >
//                         <div
//                           onClick={() =>
//                             router.push(`/service-users/${user.id}`)
//                           }
//                           className="cursor-pointer w-28 h-28 relative bg-white rounded-2xl flex items-center justify-center border border-black/5 shadow-xl shadow-black/[0.03] group-hover:border-black group-hover:shadow-black/10 transition-all overflow-hidden"
//                         >
//                           <div className="absolute top-0 inset-x-0 h-1 bg-black transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />

//                           {user.profile_image_url ? (
//                             <img
//                               src={user.profile_image_url}
//                               className="h-16 w-16 rounded-full object-cover ring-4 ring-slate-50 shadow-inner"
//                               alt=""
//                             />
//                           ) : (
//                             <div className="h-16 w-16 rounded-full bg-slate-950 text-[#FFFDD0] flex items-center justify-center font-black text-sm">
//                               {getInitials(user.service_user_name)}
//                             </div>
//                           )}

//                           <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                             <div className="h-2 w-2 rounded-full bg-emerald-500" />
//                           </div>
//                         </div>
//                         <p className="text-[10px] font-black uppercase text-center line-clamp-2 px-1 text-black/60 group-hover:text-black">
//                           {user.service_user_name}
//                         </p>
//                       </motion.div>
//                     ))}
//               </div>
//             </motion.div>
//           )}

//           {/* --- GRID VIEW --- */}
//           {viewMode === "grid" && (
//             <motion.div
//               key="grid-view"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
//             >
//               {serviceUsers.map((u) => (
//                 <UserCard key={u.id} user={u} />
//               ))}
//             </motion.div>
//           )}

//           {/* --- LIST VIEW (Vercel Style Table) --- */}
//           {/* --- LIST VIEW (Vercel Style Table) --- */}
//           {viewMode === "list" && (
//             <motion.div
//               key="list-view"
//               initial={{ opacity: 0, x: 20 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: -20 }}
//             >
//               <Card className="border-black/5 bg-white shadow-xl shadow-black/[0.02] overflow-hidden rounded-3xl">
//                 <CardContent className="p-0">
//                   {" "}
//                   {/* Added this opening tag */}
//                   <Table>
//                     <TableHeader className="bg-slate-50/50">
//                       <TableRow className="border-black/5 hover:bg-transparent">
//                         <TableHead className="text-black font-black uppercase text-[10px] tracking-widest py-5 px-8">
//                           Resident Name
//                         </TableHead>
//                         <TableHead className="text-black font-black uppercase text-[10px] tracking-widest">
//                           Document Vault
//                         </TableHead>
//                         <TableHead className="text-black font-black uppercase text-[10px] tracking-widest">
//                           Property Assignment
//                         </TableHead>
//                         <TableHead className="text-black font-black uppercase text-[10px] tracking-widest">
//                           Status
//                         </TableHead>
//                         <TableHead className="text-right text-black font-black uppercase text-[10px] tracking-widest px-8">
//                           Actions
//                         </TableHead>
//                       </TableRow>
//                     </TableHeader>
//                     <TableBody>
//                       {serviceUsers.map((user) => (
//                         <TableRow
//                           key={user.id}
//                           className="border-black/5 group hover:bg-slate-50/80 transition-colors"
//                         >
//                           <TableCell
//                             className="py-5 px-8 cursor-pointer"
//                             onClick={() =>
//                               router.push(`/service-users/${user.id}`)
//                             }
//                           >
//                             <div className="flex items-center gap-4">
//                               <div className="h-10 w-10 rounded-full border border-black/5 overflow-hidden flex items-center justify-center bg-slate-950 text-[#FFFDD0] text-[10px] font-black group-hover:scale-110 transition-transform">
//                                 {user.profile_image_url ? (
//                                   <img
//                                     src={user.profile_image_url}
//                                     alt=""
//                                     className="h-full w-full object-cover"
//                                   />
//                                 ) : (
//                                   getInitials(user.service_user_name)
//                                 )}
//                               </div>
//                               <span className="font-black text-black uppercase tracking-tight text-sm">
//                                 {user.service_user_name}
//                               </span>
//                             </div>
//                           </TableCell>
//                           <TableCell>
//                             <div className="flex items-center gap-2">
//                               <FileText size={14} className="text-black/20" />
//                               <span className="text-xs font-bold text-gray-600">
//                                 {getFileCount(user)}{" "}
//                                 <span className="text-[10px] text-gray-400">
//                                   Files
//                                 </span>
//                               </span>
//                             </div>
//                           </TableCell>
//                           <TableCell>
//                             <Badge
//                               variant="outline"
//                               className="bg-white border-black/10 font-bold text-[10px] uppercase px-3 py-1 text-gray-500 rounded-full shadow-sm"
//                             >
//                               {user.property_name || "Unassigned"}
//                             </Badge>
//                           </TableCell>
//                           <TableCell>
//                             <div className="flex items-center gap-2">
//                               <div
//                                 className={`h-2 w-2 rounded-full ${user.status === "Active" ? "bg-emerald-500" : "bg-slate-300"}`}
//                               />
//                               <span className="text-[10px] font-black uppercase text-black">
//                                 {user.status || "Active"}
//                               </span>
//                             </div>
//                           </TableCell>
//                           <TableCell className="text-right px-8">
//                             <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 onClick={() =>
//                                   router.push(`/service-users/${user.id}`)
//                                 }
//                                 className="h-9 w-9 rounded-xl hover:bg-black hover:text-white"
//                               >
//                                 <Eye className="h-4 w-4" />
//                               </Button>
//                               <Link href={`/service-users/${user.id}/edit`}>
//                                 <Button
//                                   variant="ghost"
//                                   size="icon"
//                                   className="h-9 w-9 rounded-xl hover:bg-black hover:text-white"
//                                 >
//                                   <Edit className="h-4 w-4" />
//                                 </Button>
//                               </Link>
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 className="h-9 w-9 rounded-xl hover:bg-red-50 hover:text-red-600"
//                                 onClick={() => setUserToDelete(user)}
//                               >
//                                 <Trash2 className="h-4 w-4" />
//                               </Button>
//                             </div>
//                           </TableCell>
//                         </TableRow>
//                       ))}
//                     </TableBody>
//                   </Table>
//                 </CardContent>{" "}
//                 {/* Now correctly matches the opening tag */}
//               </Card>{" "}
//               {/* Now correctly matches the opening Card tag */}
//             </motion.div>
//           )}
//         </AnimatePresence>
//       )}

//       {/* --- PAGINATION (Minimalist Vercel Style) --- */}
//       {viewMode !== "folder" && !loading && serviceUsers.length > 0 && (
//         <div className="flex flex-col sm:flex-row items-center justify-between px-8 py-6 bg-white border border-black/5 rounded-3xl shadow-sm gap-4">
//           <div className="text-[10px] font-black uppercase tracking-widest text-black/40">
//             Records{" "}
//             <span className="text-black">
//               {(currentPage - 1) * itemsPerPage + 1}—
//               {Math.min(currentPage * itemsPerPage, totalCount)}
//             </span>{" "}
//             of <span className="text-black">{totalCount}</span>
//           </div>
//           <div className="flex items-center gap-2">
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//               disabled={currentPage === 1 || loading}
//               className="h-10 rounded-xl border-black/5 px-6 font-bold"
//             >
//               Previous
//             </Button>
//             <div className="h-10 px-4 flex items-center bg-slate-50 rounded-xl text-[10px] font-black border border-black/5">
//               {currentPage} / {Math.ceil(totalCount / itemsPerPage) || 1}
//             </div>
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => setCurrentPage((prev) => prev + 1)}
//               disabled={
//                 currentPage >= Math.ceil(totalCount / itemsPerPage) || loading
//               }
//               className="h-10 rounded-xl border-black/5 px-6 font-bold"
//             >
//               Next
//             </Button>
//           </div>
//         </div>
//       )}

//       {/* Delete Modal (Enhanced Styling) */}
//       <AlertDialog
//         open={!!userToDelete}
//         onOpenChange={(open) => !open && setUserToDelete(null)}
//       >
//         <AlertDialogContent className="bg-white border-black/10 rounded-[2rem] p-8 shadow-3xl">
//           <AlertDialogHeader>
//             <div className="h-14 w-14 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
//               <Trash2 className="text-red-600" size={28} />
//             </div>
//             <AlertDialogTitle className="text-2xl font-black uppercase tracking-tight text-black">
//               Confirm Deletion
//             </AlertDialogTitle>
//             <AlertDialogDescription asChild>
//               <div className="text-slate-500 space-y-6">
//                 <p className="text-sm font-medium">
//                   This will permanently remove{" "}
//                   <strong>{userToDelete?.service_user_name}</strong> and all
//                   associated legal documentation from the directory.
//                 </p>
//                 <div className="p-4 bg-slate-50 rounded-2xl border border-black/5">
//                   <p className="text-black text-[10px] font-black uppercase tracking-widest mb-3">
//                     Type <span className="text-red-600 underline">DELETE</span>{" "}
//                     to authorize:
//                   </p>
//                   <Input
//                     value={deleteConfirmText}
//                     onChange={(e) => setDeleteConfirmText(e.target.value)}
//                     placeholder="Auth Code"
//                     className="h-12 border-black/10 focus:ring-black bg-white font-black uppercase text-center tracking-[0.5em]"
//                   />
//                 </div>
//               </div>
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter className="mt-8 gap-3">
//             <AlertDialogCancel
//               className="h-12 rounded-xl font-bold border-black/5"
//               onClick={() => {
//                 setUserToDelete(null);
//                 setDeleteConfirmText("");
//               }}
//             >
//               Cancel
//             </AlertDialogCancel>
//             <Button
//               variant="destructive"
//               disabled={deleteConfirmText !== "DELETE" || isDeleting}
//               onClick={confirmDelete}
//               className="h-12 rounded-xl font-black uppercase tracking-widest bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200"
//             >
//               {isDeleting ? (
//                 <Loader2 className="animate-spin mr-2 h-4 w-4" />
//               ) : (
//                 "Execute Deletion"
//               )}
//             </Button>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// }

// "use client";

// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import { motion, AnimatePresence } from "framer-motion"; // Added for "Alive" feel
// import { createClient } from "@/lib/superbase/clientUtils";
// import {
//   Edit,
//   Trash2,
//   Eye,
//   Search,
//   Loader2,
//   Plus,
//   UserCircle,
//   UserPlus,
//   LayoutGrid,
//   List,
//   Folder,
//   MoreVertical,
//   FileText,
//   ArrowLeft,
//   ChevronRight,
//   User, RefreshCw, FileSpreadsheet,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { Badge } from "@/components/ui/badge";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { toast } from "sonner";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import PageBanner from "@/components/dashboard/PageBanner";

// const supabase = createClient();

// export default function ServiceUserList() {
//   const router = useRouter();

//   // --- State Management (Untouched) ---
//   const [serviceUsers, setServiceUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [userToDelete, setUserToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [viewMode, setViewMode] = useState("folder");
//   const [expandedProperty, setExpandedProperty] = useState(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const itemsPerPage = 10;

//   // --- Grouping Logic (Untouched) ---
//   const groupedByProperty = useMemo(() => {
//     const groups = {};
//     serviceUsers.forEach((user) => {
//       const prop = user.property_name || "Unassigned Property";
//       if (!groups[prop]) groups[prop] = [];
//       groups[prop].push(user);
//     });
//     return groups;
//   }, [serviceUsers]);

//   // --- Fetch Logic (Untouched) ---
//   const fetchServiceUsers = useCallback(async () => {
//     setLoading(true);
//     try {
//       const isFolder = viewMode === "folder";
//       const from = isFolder ? 0 : (currentPage - 1) * itemsPerPage;
//       const to = isFolder ? 2000 : from + itemsPerPage - 1;

//       let query = supabase
//         .from("service_user_intake")
//         .select("*", { count: "exact" });

//       if (searchTerm) {
//         query = query.ilike("service_user_name", `%${searchTerm}%`);
//       }

//       const { data, error, count } = await query
//         .order("created_at", { ascending: false })
//         .range(from, to);

//       if (error) throw error;
//       setServiceUsers(data || []);
//       setTotalCount(count || 0);
//     } catch (error) {
//       console.error("Error fetching service users:", error.message);
//       toast.error("Failed to load service users");
//     } finally {
//       setLoading(false);
//     }
//   }, [currentPage, searchTerm, viewMode]);

//   useEffect(() => {
//     fetchServiceUsers();
//   }, [fetchServiceUsers]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   // --- Delete Logic (Untouched) ---
//   const confirmDelete = async () => {
//     if (deleteConfirmText !== "DELETE") {
//       return toast.error("Please type DELETE to confirm");
//     }
//     setIsDeleting(true);
//     try {
//       const pathsToDelete = [];
//       const bucketName = "service-user-intake-docs";
//       const extractPath = (pathOrUrl) => {
//         if (!pathOrUrl || typeof pathOrUrl !== "string") return null;
//         if (pathOrUrl.includes(`/storage/v1/object/public/${bucketName}/`)) {
//           return pathOrUrl.split(`${bucketName}/`)[1];
//         }
//         return pathOrUrl;
//       };
//       const profilePath =
//         userToDelete.profile_image || userToDelete.profile_image_path;
//       if (profilePath) pathsToDelete.push(extractPath(profilePath));
//       if (userToDelete.about_file_path)
//         pathsToDelete.push(extractPath(userToDelete.about_file_path));
//       [
//         ...(userToDelete.onboarding_documents || []),
//         ...(userToDelete.additional_documents || []),
//       ].forEach((doc) => {
//         if (doc.file_path) pathsToDelete.push(extractPath(doc.file_path));
//       });
//       const cleanPaths = [...new Set(pathsToDelete)].filter(Boolean);
//       if (cleanPaths.length > 0) {
//         const { error: storageError } = await supabase.storage
//           .from(bucketName)
//           .remove(cleanPaths);
//         if (storageError) console.error("Storage cleanup error:", storageError);
//       }
//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .delete()
//         .eq("id", userToDelete.id);
//       if (dbError) throw dbError;
//       toast.success(`${userToDelete.service_user_name} and all media deleted.`);
//       setUserToDelete(null);
//       setDeleteConfirmText("");
//       fetchServiceUsers();
//     } catch (err) {
//       console.error(err);
//       toast.error("Deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const getInitials = (name) => {
//     if (!name) return "??";
//     const parts = name.split(" ");
//     if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
//     return parts[0][0].toUpperCase();
//   };

//   const getFileCount = (user) => {
//     return (
//       (user.about_file_path ? 1 : 0) +
//       (user.onboarding_documents?.length || 0) +
//       (user.additional_documents?.length || 0) +
//       (user.Independence_passport?.length || 0)
//     );
//   };

//   // --- UPDATED UI COMPONENTS ---

//   const UserCard = ({ user }) => (
//     <motion.div
//       layout
//       initial={{ opacity: 0, scale: 0.95 }}
//       animate={{ opacity: 1, scale: 1 }}
//       whileHover={{ y: -4 }}
//       className="group"
//     >
//       <Card className="border-black/5 bg-white hover:border-black/20 transition-all shadow-sm overflow-hidden">
//         <CardContent className="p-5">
//           <div className="flex items-start justify-between">
//             <div className="flex items-center gap-4">
//               <div className="h-12 w-12 rounded-full bg-slate-950 flex items-center justify-center text-[#FFFDD0] ring-2 ring-offset-2 ring-transparent group-hover:ring-black/5 transition-all shrink-0 overflow-hidden">
//                 {user.profile_image_url ? (
//                   <img
//                     src={user.profile_image_url}
//                     alt=""
//                     className="h-full w-full object-cover"
//                   />
//                 ) : (
//                   <span className="font-bold text-sm">
//                     {getInitials(user.service_user_name)}
//                   </span>
//                 )}
//               </div>
//               <div>
//                 <h3 className="text-sm font-black uppercase tracking-tight text-black line-clamp-1">
//                   {user.service_user_name}
//                 </h3>
//                 <div className="flex items-center gap-2 mt-1">
//                   <div
//                     className={`h-1.5 w-1.5 rounded-full ${user.status === "Active" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300"}`}
//                   />
//                   <span className="text-[10px] text-gray-400 font-bold uppercase">
//                     {user.status || "Active"}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <Popover>
//               <PopoverTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-8 w-8 rounded-full hover:bg-black hover:text-white transition-colors"
//                 >
//                   <MoreVertical size={16} />
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent
//                 className="w-44 p-1.5 bg-white border-black/10 shadow-2xl rounded-xl"
//                 align="end"
//               >
//                 <div className="flex flex-col gap-1">
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 rounded-lg"
//                     onClick={() => router.push(`/service-users/${user.id}`)}
//                   >
//                     <Eye size={14} className="text-blue-500" /> View Profile
//                   </Button>
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 rounded-lg"
//                     onClick={() =>
//                       router.push(`/service-users/${user.id}/edit`)
//                     }
//                   >
//                     <Edit size={14} className="text-amber-500" /> Edit Details
//                   </Button>
//                   <div className="h-px bg-black/5 my-1" />
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 text-red-600 hover:bg-red-50 rounded-lg"
//                     onClick={() => setUserToDelete(user)}
//                   >
//                     <Trash2 size={14} /> Delete User
//                   </Button>
//                 </div>
//               </PopoverContent>
//             </Popover>
//           </div>

//           <div className="mt-6 flex items-center justify-between border-t border-black/5 pt-4">
//             <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 uppercase">
//               <FileText size={12} className="text-black/40" />
//               <span>{getFileCount(user)} Documents</span>
//             </div>
//             <Button
//               variant="link"
//               className="h-auto p-0 text-[10px] font-black uppercase tracking-widest text-black hover:no-underline flex items-center gap-1 group/btn"
//               onClick={() => router.push(`/service-users/${user.id}`)}
//             >
//               Details{" "}
//               <ChevronRight
//                 size={10}
//                 className="group-hover/btn:translate-x-1 transition-transform"
//               />
//             </Button>
//           </div>
//         </CardContent>
//       </Card>
//     </motion.div>
//   );

//   return (
//     <div className="p-6 min-h-screen space-y-6 relative">
//       <PageBanner
//         title="Service Users"
//         subtitle="Manage resident profiles and documents"
//         category="people"
//       />

//       <div className="flex flex-col md:flex-row justify-between items-center gap-4">
//         {/* Search Bar */}
//         <div className="relative w-full md:w-1/3">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black/50 drop-shadow-sm" />
//           <Input
//             placeholder="Search records..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="pl-10 h-11 bg-white border-none shadow-[inset_0_4px_6px_rgba(0,0,0,0.08)] ring-1 ring-black/5 focus-visible:ring-2 focus-visible:ring-[#123d2b] rounded-xl text-md font-medium"
//           />
//         </div>

//         {/* Action Buttons: Refresh -> Export -> Add New User */}
//         <div className="flex flex-wrap gap-3">
//           <Button variant="outline" className="h-11 bg-white border-b-4
//           border-gray-300 active:border-b-0 active:translate-y-1 hover:bg-[#FFFDD0] transition-all
//           font-bold" >
//             <RefreshCw className="mr-2 h-4 w-4 text-[#123d2b]" /> Refresh
//           </Button>
//           <Button variant="outline" className="h-11 bg-white border-b-4 border-gray-300
//           active:border-b-0 active:translate-y-1 hover:bg-[#FFFDD0] transition-all font-bold"
//           >
//             <FileSpreadsheet className="mr-2 h-4 w-4 text-[#123d2b]" /> Export
//           </Button>
//           <Button className="h-11 bg-black text-white hover:bg-[#123d2b]
//           border-b-4 border-gray-800 hover:border-[#0a2419] active:border-b-0
//           active:translate-y-1 transition-all font-bold shadow-lg"
//           onClick={() => router.push("/addServiceUser")}>
//             <Plus className="mr-2 h-5 w-5" /> Add New User
//           </Button>
//         </div>
//       </div>

//       {/* --- COMMAND TOOLBAR (Raycast Style) --- */}
//       <div className="sticky top-4 z-30 bg-white/80 backdrop-blur-xl border border-black/5 rounded-2xl
//       p-2 shadow-2xl shadow-black/5 flex flex-col md:flex-row justify-between items-center gap-3">
//         <div className="flex items-center justify-between gap-3 w-full md:w-auto">
//           {/* <div className="relative flex-1 md:w-100 group">
//             <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-black/30
//             group-focus-within:text-black transition-colors" />
//             <Input
//               placeholder="Search by name or property..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="pl-11 h-12 border-transparent bg-transparent focus-visible:ring-0 text-sm font-medium"
//             />
//           </div> */}

//           <div className="h-8 w-px bg-black/5 hidden md:block" />

//           <div className="flex p-1 bg-black/5 rounded-xl shrink-0 ">
//             {[
//               { id: "folder", icon: Folder },
//               { id: "grid", icon: LayoutGrid },
//               { id: "list", icon: List },
//             ].map((mode) => (
//               <Button
//                 key={mode.id}
//                 variant="ghost"
//                 size="icon"
//                 onClick={() => setViewMode(mode.id)}
//                 className={`h-9 w-10 rounded-lg transition-all ${viewMode === mode.id ? "bg-white shadow-sm text-black" : "text-black/40 hover:text-black"}`}
//               >
//                 <mode.icon size={18} />
//               </Button>
//             ))}
//           </div>
//         </div>

//       </div>

//       {loading ? (
//         <div className="flex flex-col items-center justify-center py-32 gap-4">
//           <div className="relative">
//             <Loader2 className="animate-spin h-10 w-10 text-black/10" />
//             <UserCircle className="absolute inset-0 m-auto h-5 w-5 text-black" />
//           </div>
//           <span className="text-[10px] font-black uppercase tracking-widest text-black/40">
//             Synchronizing Directory...
//           </span>
//         </div>
//       ) : serviceUsers.length === 0 ? (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-black/5 rounded-3xl bg-slate-50/50"
//         >
//           <UserCircle size={48} className="text-black/10 mb-4" />
//           <p className="text-sm font-bold text-black/40 uppercase tracking-tighter">
//             No Resident Records Found
//           </p>
//         </motion.div>
//       ) : (
//         <AnimatePresence mode="wait">
//           {/* --- FOLDER VIEW --- */}
//           {viewMode === "folder" && (
//             <motion.div
//               key="folder-view"
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               className="space-y-10"
//             >
//               {expandedProperty && (
//                 <Button
//                   variant="outline"
//                   onClick={() => setExpandedProperty(null)}
//                   className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest border-black/10 rounded-full px-5 hover:bg-black hover:text-white transition-all shadow-sm"
//                 >
//                   <ArrowLeft size={14} /> Back to Locations
//                 </Button>
//               )}

//               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-y-12 gap-x-8">
//                 {!expandedProperty
//                   ? Object.entries(groupedByProperty).map(
//                       ([property, users]) => (
//                         <motion.div
//                           key={property}
//                           whileHover={{ scale: 1.05 }}
//                           whileTap={{ scale: 0.95 }}
//                           onClick={() => setExpandedProperty(property)}
//                           className="group cursor-pointer flex flex-col items-center gap-4"
//                         >
//                           <div className="relative w-32 h-24 flex items-center justify-center">
//                             <Folder
//                               className="text-black fill-black group-hover:text-black group-hover:fill-black transition-all filter drop-shadow-md"
//                               size={80}
//                             />
//                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-2">
//                               <span className="text-[10px] font-black text-white bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full border border-white/20">
//                                 {users.length}
//                               </span>
//                             </div>
//                           </div>
//                           <div className="text-center space-y-1">
//                             <p className="text-[11px] font-black uppercase text-black leading-tight max-w-[140px] line-clamp-2">
//                               {property}
//                             </p>
//                             <p className="text-[9px] font-bold text-gray-400 uppercase">
//                               Location Folder
//                             </p>
//                           </div>
//                         </motion.div>
//                       ),
//                     )
//                   : groupedByProperty[expandedProperty]?.map((user) => (
//                       <motion.div
//                         key={user.id}
//                         initial={{ opacity: 0, scale: 0.8 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         className="group relative flex flex-col items-center gap-4"
//                       >
//                         <div
//                           onClick={() =>
//                             router.push(`/service-users/${user.id}`)
//                           }
//                           className="cursor-pointer w-28 h-28 relative bg-white rounded-2xl flex items-center justify-center border border-black/5 shadow-xl shadow-black/[0.03] group-hover:border-black group-hover:shadow-black/10 transition-all overflow-hidden"
//                         >
//                           <div className="absolute top-0 inset-x-0 h-1 bg-black transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />

//                           {user.profile_image_url ? (
//                             <img
//                               src={user.profile_image_url}
//                               className="h-16 w-16 rounded-full object-cover ring-4 ring-slate-50 shadow-inner"
//                               alt=""
//                             />
//                           ) : (
//                             <div className="h-16 w-16 rounded-full bg-slate-950 text-[#FFFDD0] flex items-center justify-center font-black text-sm">
//                               {getInitials(user.service_user_name)}
//                             </div>
//                           )}

//                           <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                             <div className="h-2 w-2 rounded-full bg-emerald-500" />
//                           </div>
//                         </div>
//                         <p className="text-[10px] font-black uppercase text-center line-clamp-2 px-1 text-black/60 group-hover:text-black">
//                           {user.service_user_name}
//                         </p>
//                       </motion.div>
//                     ))}
//               </div>
//             </motion.div>
//           )}

//           {/* --- GRID VIEW --- */}
//           {viewMode === "grid" && (
//             <motion.div
//               key="grid-view"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
//             >
//               {serviceUsers.map((u) => (
//                 <UserCard key={u.id} user={u} />
//               ))}
//             </motion.div>
//           )}

//           {/* --- LIST VIEW (Vercel Style Table) --- */}
//           {/* --- LIST VIEW (Vercel Style Table) --- */}
//           {viewMode === "list" && (
//             <motion.div
//               key="list-view"
//               initial={{ opacity: 0, x: 20 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: -20 }}
//             >
//               <Card className="border-black/5 bg-white shadow-xl shadow-black/[0.02] overflow-hidden rounded-3xl">
//                 <CardContent className="p-0">
//                   {" "}
//                   {/* Added this opening tag */}
//                   <Table>
//                     <TableHeader className="bg-slate-50/50">
//                       <TableRow className="border-black/5 hover:bg-transparent">
//                         <TableHead className="text-black font-black uppercase text-[10px] tracking-widest py-5 px-8">
//                           Resident Name
//                         </TableHead>
//                         <TableHead className="text-black font-black uppercase text-[10px] tracking-widest">
//                           Document Vault
//                         </TableHead>
//                         <TableHead className="text-black font-black uppercase text-[10px] tracking-widest">
//                           Property Assignment
//                         </TableHead>
//                         <TableHead className="text-black font-black uppercase text-[10px] tracking-widest">
//                           Status
//                         </TableHead>
//                         <TableHead className="text-right text-black font-black uppercase text-[10px] tracking-widest px-8">
//                           Actions
//                         </TableHead>
//                       </TableRow>
//                     </TableHeader>
//                     <TableBody>
//                       {serviceUsers.map((user) => (
//                         <TableRow
//                           key={user.id}
//                           className="border-black/5 group hover:bg-slate-50/80 transition-colors"
//                         >
//                           <TableCell
//                             className="py-5 px-8 cursor-pointer"
//                             onClick={() =>
//                               router.push(`/service-users/${user.id}`)
//                             }
//                           >
//                             <div className="flex items-center gap-4">
//                               <div className="h-10 w-10 rounded-full border border-black/5 overflow-hidden flex items-center justify-center bg-slate-950 text-[#FFFDD0] text-[10px] font-black group-hover:scale-110 transition-transform">
//                                 {user.profile_image_url ? (
//                                   <img
//                                     src={user.profile_image_url}
//                                     alt=""
//                                     className="h-full w-full object-cover"
//                                   />
//                                 ) : (
//                                   getInitials(user.service_user_name)
//                                 )}
//                               </div>
//                               <span className="font-black text-black uppercase tracking-tight text-sm">
//                                 {user.service_user_name}
//                               </span>
//                             </div>
//                           </TableCell>
//                           <TableCell>
//                             <div className="flex items-center gap-2">
//                               <FileText size={14} className="text-black/20" />
//                               <span className="text-xs font-bold text-gray-600">
//                                 {getFileCount(user)}{" "}
//                                 <span className="text-[10px] text-gray-400">
//                                   Files
//                                 </span>
//                               </span>
//                             </div>
//                           </TableCell>
//                           <TableCell>
//                             <Badge
//                               variant="outline"
//                               className="bg-white border-black/10 font-bold text-[10px] uppercase px-3 py-1 text-gray-500 rounded-full shadow-sm"
//                             >
//                               {user.property_name || "Unassigned"}
//                             </Badge>
//                           </TableCell>
//                           <TableCell>
//                             <div className="flex items-center gap-2">
//                               <div
//                                 className={`h-2 w-2 rounded-full ${user.status === "Active" ? "bg-emerald-500" : "bg-slate-300"}`}
//                               />
//                               <span className="text-[10px] font-black uppercase text-black">
//                                 {user.status || "Active"}
//                               </span>
//                             </div>
//                           </TableCell>
//                           <TableCell className="text-right px-8">
//                             <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 onClick={() =>
//                                   router.push(`/service-users/${user.id}`)
//                                 }
//                                 className="h-9 w-9 rounded-xl hover:bg-black hover:text-white"
//                               >
//                                 <Eye className="h-4 w-4" />
//                               </Button>
//                               <Link href={`/service-users/${user.id}/edit`}>
//                                 <Button
//                                   variant="ghost"
//                                   size="icon"
//                                   className="h-9 w-9 rounded-xl hover:bg-black hover:text-white"
//                                 >
//                                   <Edit className="h-4 w-4" />
//                                 </Button>
//                               </Link>
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 className="h-9 w-9 rounded-xl hover:bg-red-50 hover:text-red-600"
//                                 onClick={() => setUserToDelete(user)}
//                               >
//                                 <Trash2 className="h-4 w-4" />
//                               </Button>
//                             </div>
//                           </TableCell>
//                         </TableRow>
//                       ))}
//                     </TableBody>
//                   </Table>
//                 </CardContent>{" "}
//                 {/* Now correctly matches the opening tag */}
//               </Card>{" "}
//               {/* Now correctly matches the opening Card tag */}
//             </motion.div>
//           )}
//         </AnimatePresence>
//       )}

//       {/* --- PAGINATION (Minimalist Vercel Style) --- */}
//       {viewMode !== "folder" && !loading && serviceUsers.length > 0 && (
//         <div className="flex flex-col sm:flex-row items-center justify-between px-8 py-6 bg-white border border-black/5 rounded-3xl shadow-sm gap-4">
//           <div className="text-[10px] font-black uppercase tracking-widest text-black/40">
//             Records{" "}
//             <span className="text-black">
//               {(currentPage - 1) * itemsPerPage + 1}—
//               {Math.min(currentPage * itemsPerPage, totalCount)}
//             </span>{" "}
//             of <span className="text-black">{totalCount}</span>
//           </div>
//           <div className="flex items-center gap-2">
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//               disabled={currentPage === 1 || loading}
//               className="h-10 rounded-xl border-black/5 px-6 font-bold"
//             >
//               Previous
//             </Button>
//             <div className="h-10 px-4 flex items-center bg-slate-50 rounded-xl text-[10px] font-black border border-black/5">
//               {currentPage} / {Math.ceil(totalCount / itemsPerPage) || 1}
//             </div>
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => setCurrentPage((prev) => prev + 1)}
//               disabled={
//                 currentPage >= Math.ceil(totalCount / itemsPerPage) || loading
//               }
//               className="h-10 rounded-xl border-black/5 px-6 font-bold"
//             >
//               Next
//             </Button>
//           </div>
//         </div>
//       )}

//       {/* Delete Modal (Enhanced Styling) */}
//       <AlertDialog
//         open={!!userToDelete}
//         onOpenChange={(open) => !open && setUserToDelete(null)}
//       >
//         <AlertDialogContent className="bg-white border-black/10 rounded-[2rem] p-8 shadow-3xl">
//           <AlertDialogHeader>
//             <div className="h-14 w-14 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
//               <Trash2 className="text-red-600" size={28} />
//             </div>
//             <AlertDialogTitle className="text-2xl font-black uppercase tracking-tight text-black">
//               Confirm Deletion
//             </AlertDialogTitle>
//             <AlertDialogDescription asChild>
//               <div className="text-slate-500 space-y-6">
//                 <p className="text-sm font-medium">
//                   This will permanently remove{" "}
//                   <strong>{userToDelete?.service_user_name}</strong> and all
//                   associated legal documentation from the directory.
//                 </p>
//                 <div className="p-4 bg-slate-50 rounded-2xl border border-black/5">
//                   <p className="text-black text-[10px] font-black uppercase tracking-widest mb-3">
//                     Type <span className="text-red-600 underline">DELETE</span>{" "}
//                     to authorize:
//                   </p>
//                   <Input
//                     value={deleteConfirmText}
//                     onChange={(e) => setDeleteConfirmText(e.target.value)}
//                     placeholder="Auth Code"
//                     className="h-12 border-black/10 focus:ring-black bg-white font-black uppercase text-center tracking-[0.5em]"
//                   />
//                 </div>
//               </div>
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter className="mt-8 gap-3">
//             <AlertDialogCancel
//               className="h-12 rounded-xl font-bold border-black/5"
//               onClick={() => {
//                 setUserToDelete(null);
//                 setDeleteConfirmText("");
//               }}
//             >
//               Cancel
//             </AlertDialogCancel>
//             <Button
//               variant="destructive"
//               disabled={deleteConfirmText !== "DELETE" || isDeleting}
//               onClick={confirmDelete}
//               className="h-12 rounded-xl font-black uppercase tracking-widest bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200"
//             >
//               {isDeleting ? (
//                 <Loader2 className="animate-spin mr-2 h-4 w-4" />
//               ) : (
//                 "Execute Deletion"
//               )}
//             </Button>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// }


// "use client";

// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import { motion, AnimatePresence } from "framer-motion"; // Added for "Alive" feel
// import { createClient } from "@/lib/superbase/clientUtils";
// import {
//   Edit,
//   Trash2,
//   Eye,
//   Search,
//   Loader2,
//   Plus,
//   UserCircle,
//   UserPlus,
//   LayoutGrid,
//   List,
//   Folder,
//   MoreVertical,
//   FileText,
//   ArrowLeft,
//   ChevronRight,
//   User,
//   RefreshCw,
//   FileSpreadsheet,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { Badge } from "@/components/ui/badge";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { toast } from "sonner";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import PageBanner from "@/components/dashboard/PageBanner";

// const supabase = createClient();

// export default function ServiceUserList() {
//   const router = useRouter();

//   // --- State Management (Untouched) ---
//   const [serviceUsers, setServiceUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [userToDelete, setUserToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [viewMode, setViewMode] = useState("folder");
//   const [expandedProperty, setExpandedProperty] = useState(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const itemsPerPage = 10;

//   // --- Grouping Logic (Untouched) ---
//   const groupedByProperty = useMemo(() => {
//     const groups = {};
//     serviceUsers.forEach((user) => {
//       const prop = user.property_name || "Unassigned Property";
//       if (!groups[prop]) groups[prop] = [];
//       groups[prop].push(user);
//     });
//     return groups;
//   }, [serviceUsers]);

//   // --- Fetch Logic (Untouched) ---
//   const fetchServiceUsers = useCallback(async () => {
//     setLoading(true);
//     try {
//       const isFolder = viewMode === "folder";
//       const from = isFolder ? 0 : (currentPage - 1) * itemsPerPage;
//       const to = isFolder ? 2000 : from + itemsPerPage - 1;

//       let query = supabase
//         .from("service_user_intake")
//         .select("*", { count: "exact" });

//       if (searchTerm) {
//         query = query.ilike("service_user_name", `%${searchTerm}%`);
//       }

//       const { data, error, count } = await query
//         .order("created_at", { ascending: false })
//         .range(from, to);

//       if (error) throw error;
//       setServiceUsers(data || []);
//       setTotalCount(count || 0);
//     } catch (error) {
//       console.error("Error fetching service users:", error.message);
//       toast.error("Failed to load service users");
//     } finally {
//       setLoading(false);
//     }
//   }, [currentPage, searchTerm, viewMode]);

//   useEffect(() => {
//     fetchServiceUsers();
//   }, [fetchServiceUsers]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   // --- Delete Logic (Untouched) ---
//   const confirmDelete = async () => {
//     if (deleteConfirmText !== "DELETE") {
//       return toast.error("Please type DELETE to confirm");
//     }
//     setIsDeleting(true);
//     try {
//       const pathsToDelete = [];
//       const bucketName = "service-user-intake-docs";
//       const extractPath = (pathOrUrl) => {
//         if (!pathOrUrl || typeof pathOrUrl !== "string") return null;
//         if (pathOrUrl.includes(`/storage/v1/object/public/${bucketName}/`)) {
//           return pathOrUrl.split(`${bucketName}/`)[1];
//         }
//         return pathOrUrl;
//       };
//       const profilePath =
//         userToDelete.profile_image || userToDelete.profile_image_path;
//       if (profilePath) pathsToDelete.push(extractPath(profilePath));
//       if (userToDelete.about_file_path)
//         pathsToDelete.push(extractPath(userToDelete.about_file_path));
//       [
//         ...(userToDelete.onboarding_documents || []),
//         ...(userToDelete.additional_documents || []),
//       ].forEach((doc) => {
//         if (doc.file_path) pathsToDelete.push(extractPath(doc.file_path));
//       });
//       const cleanPaths = [...new Set(pathsToDelete)].filter(Boolean);
//       if (cleanPaths.length > 0) {
//         const { error: storageError } = await supabase.storage
//           .from(bucketName)
//           .remove(cleanPaths);
//         if (storageError) console.error("Storage cleanup error:", storageError);
//       }
//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .delete()
//         .eq("id", userToDelete.id);
//       if (dbError) throw dbError;
//       toast.success(`${userToDelete.service_user_name} and all media deleted.`);
//       setUserToDelete(null);
//       setDeleteConfirmText("");
//       fetchServiceUsers();
//     } catch (err) {
//       console.error(err);
//       toast.error("Deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const getInitials = (name) => {
//     if (!name) return "??";
//     const parts = name.split(" ");
//     if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
//     return parts[0][0].toUpperCase();
//   };

//   const getFileCount = (user) => {
//     return (
//       (user.about_file_path ? 1 : 0) +
//       (user.onboarding_documents?.length || 0) +
//       (user.additional_documents?.length || 0) +
//       (user.Independence_passport?.length || 0)
//     );
//   };

//   // --- UPDATED UI COMPONENTS ---

//   const UserCard = ({ user }) => (
//     <motion.div
//       layout
//       initial={{ opacity: 0, scale: 0.95 }}
//       animate={{ opacity: 1, scale: 1 }}
//       whileHover={{ y: -4 }}
//       className="group"
//     >
//       <Card className="border-black/5 bg-white hover:border-black/20 transition-all shadow-sm overflow-hidden">
//         <CardContent className="p-5">
//           <div className="flex items-start justify-between">
//             <div className="flex items-center gap-4">
//               <div className="h-12 w-12 rounded-full bg-slate-950 flex items-center justify-center text-[#FFFDD0] ring-2 ring-offset-2 ring-transparent group-hover:ring-black/5 transition-all shrink-0 overflow-hidden">
//                 {user.profile_image_url ? (
//                   <img
//                     src={user.profile_image_url}
//                     alt=""
//                     className="h-full w-full object-cover"
//                   />
//                 ) : (
//                   <span className="font-bold text-sm">
//                     {getInitials(user.service_user_name)}
//                   </span>
//                 )}
//               </div>
//               <div>
//                 <h3 className="text-sm font-black uppercase tracking-tight text-black line-clamp-1">
//                   {user.service_user_name}
//                 </h3>
//                 <div className="flex items-center gap-2 mt-1">
//                   <div
//                     className={`h-1.5 w-1.5 rounded-full ${user.status === "Active" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-300"}`}
//                   />
//                   <span className="text-[10px] text-gray-400 font-bold uppercase">
//                     {user.status || "Active"}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             <Popover>
//               <PopoverTrigger asChild>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-8 w-8 rounded-full hover:bg-black hover:text-white transition-colors"
//                 >
//                   <MoreVertical size={16} />
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent
//                 className="w-44 p-1.5 bg-white border-black/10 shadow-2xl rounded-xl"
//                 align="end"
//               >
//                 <div className="flex flex-col gap-1">
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 rounded-lg"
//                     onClick={() => router.push(`/service-users/${user.id}`)}
//                   >
//                     <Eye size={14} className="text-blue-500" /> View Profile
//                   </Button>
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 rounded-lg"
//                     onClick={() =>
//                       router.push(`/service-users/${user.id}/edit`)
//                     }
//                   >
//                     <Edit size={14} className="text-amber-500" /> Edit Details
//                   </Button>
//                   <div className="h-px bg-black/5 my-1" />
//                   <Button
//                     variant="ghost"
//                     className="justify-start text-[10px] font-black uppercase h-9 gap-3 text-red-600 hover:bg-red-50 rounded-lg"
//                     onClick={() => setUserToDelete(user)}
//                   >
//                     <Trash2 size={14} /> Delete User
//                   </Button>
//                 </div>
//               </PopoverContent>
//             </Popover>
//           </div>

//           <div className="mt-6 flex items-center justify-between border-t border-black/5 pt-4">
//             <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 uppercase">
//               <FileText size={12} className="text-black/40" />
//               <span>{getFileCount(user)} Documents</span>
//             </div>
//             <Button
//               variant="link"
//               className="h-auto p-0 text-[10px] font-black uppercase tracking-widest text-black hover:no-underline flex items-center gap-1 group/btn"
//               onClick={() => router.push(`/service-users/${user.id}`)}
//             >
//               Details{" "}
//               <ChevronRight
//                 size={10}
//                 className="group-hover/btn:translate-x-1 transition-transform"
//               />
//             </Button>
//           </div>
//         </CardContent>
//       </Card>
//     </motion.div>
//   );

//   return (
//     <div className="p-6 min-h-screen space-y-6 relative">
//       <PageBanner
//         title="Service Users"
//         subtitle="Manage resident profiles and documents"
//         category="people"
//       />

//       <div className="flex flex-col md:flex-row justify-between items-center gap-4">
//         {/* Search Bar */}
//         <div className="relative w-full md:w-1/3">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-black/50 drop-shadow-sm" />
//           <Input
//             placeholder="Search records..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="pl-10 h-11 bg-white border-none shadow-[inset_0_4px_6px_rgba(0,0,0,0.08)] ring-1 ring-black/5 focus-visible:ring-2 focus-visible:ring-[#123d2b] rounded-xl text-md font-medium"
//           />
//         </div>

//         {/* Action Buttons: Refresh -> Export -> Add New User */}
//         <div className="flex flex-wrap gap-3">
//           <Button
//             variant="outline"
//             className="h-11 bg-white border-b-4 
//           border-gray-300 active:border-b-0 active:translate-y-1 hover:bg-[#FFFDD0] transition-all 
//           font-bold"
//           >
//             <RefreshCw className="mr-2 h-4 w-4 text-[#123d2b]" /> Refresh
//           </Button>
//           <Button
//             variant="outline"
//             className="h-11 bg-white border-b-4 border-gray-300 
//           active:border-b-0 active:translate-y-1 hover:bg-[#FFFDD0] transition-all font-bold"
//           >
//             <FileSpreadsheet className="mr-2 h-4 w-4 text-[#123d2b]" /> Export
//           </Button>
//           <Button
//             className="h-11 bg-black text-white hover:bg-[#123d2b] 
//           border-b-4 border-gray-800 hover:border-[#0a2419] active:border-b-0 
//           active:translate-y-1 transition-all font-bold shadow-lg"
//             onClick={() => router.push("/addServiceUser")}
//           >
//             <Plus className="mr-2 h-5 w-5" /> Add New User
//           </Button>
//         </div>
//       </div>

//       {/* --- COMMAND TOOLBAR (Raycast Style) --- */}
//       <div
//         className="sticky top-4 z-30 bg-white/80 backdrop-blur-xl border border-black/5 rounded-2xl 
//       p-2 shadow-2xl shadow-black/5 flex flex-col md:flex-row justify-between items-center gap-3"
//       >
//         <div className="flex items-center justify-between gap-3 w-full md:w-auto">
//           {/* <div className="relative flex-1 md:w-100 group">
//             <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-black/30 
//             group-focus-within:text-black transition-colors" />
//             <Input
//               placeholder="Search by name or property..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="pl-11 h-12 border-transparent bg-transparent focus-visible:ring-0 text-sm font-medium"
//             />
//           </div> */}

//           <div className="h-8 w-px bg-black/5 hidden md:block" />

//           <div className="flex p-1 bg-black/5 rounded-xl shrink-0 ">
//             {[
//               { id: "folder", icon: Folder },
//               { id: "grid", icon: LayoutGrid },
//               { id: "list", icon: List },
//             ].map((mode) => (
//               <Button
//                 key={mode.id}
//                 variant="ghost"
//                 size="icon"
//                 onClick={() => setViewMode(mode.id)}
//                 className={`h-9 w-10 rounded-lg transition-all ${viewMode === mode.id ? "bg-white shadow-sm text-black" : "text-black/40 hover:text-black"}`}
//               >
//                 <mode.icon size={18} />
//               </Button>
//             ))}
//           </div>
//         </div>
//       </div>

//       {loading ? (
//         <div className="flex flex-col items-center justify-center py-32 gap-4">
//           <div className="relative">
//             <Loader2 className="animate-spin h-10 w-10 text-black/10" />
//             <UserCircle className="absolute inset-0 m-auto h-5 w-5 text-black" />
//           </div>
//           <span className="text-[10px] font-black uppercase tracking-widest text-black/40">
//             Synchronizing Directory...
//           </span>
//         </div>
//       ) : serviceUsers.length === 0 ? (
//         <motion.div
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-black/5 rounded-3xl bg-slate-50/50"
//         >
//           <UserCircle size={48} className="text-black/10 mb-4" />
//           <p className="text-sm font-bold text-black/40 uppercase tracking-tighter">
//             No Resident Records Found
//           </p>
//         </motion.div>
//       ) : (
//         <AnimatePresence mode="wait">
//           {/* --- FOLDER VIEW --- */}
//           {viewMode === "folder" && (
//             <motion.div
//               key="folder-view"
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               className="space-y-10"
//             >
//               {expandedProperty && (
//                 <Button
//                   variant="outline"
//                   onClick={() => setExpandedProperty(null)}
//                   className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest border-black/10 rounded-full px-5 hover:bg-black hover:text-white transition-all shadow-sm"
//                 >
//                   <ArrowLeft size={14} /> Back to Locations
//                 </Button>
//               )}

//               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-y-12 gap-x-8">
//                 {!expandedProperty
//                   ? Object.entries(groupedByProperty).map(
//                       ([property, users]) => (
//                         <motion.div
//                           key={property}
//                           whileHover={{ scale: 1.05 }}
//                           whileTap={{ scale: 0.95 }}
//                           onClick={() => setExpandedProperty(property)}
//                           className="group cursor-pointer flex flex-col items-center gap-4"
//                         >
//                           <div className="relative w-32 h-24 flex items-center justify-center">
//                             <Folder
//                               className="text-black fill-black group-hover:text-black group-hover:fill-black transition-all filter drop-shadow-md"
//                               size={80}
//                             />
//                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-2">
//                               <span className="text-[10px] font-black text-white bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full border border-white/20">
//                                 {users.length}
//                               </span>
//                             </div>
//                           </div>
//                           <div className="text-center space-y-1">
//                             <p className="text-[11px] font-black uppercase text-black leading-tight max-w-35 line-clamp-2">
//                               {property}
//                             </p>
//                             <p className="text-[9px] font-bold text-gray-400 uppercase">
//                               Location Folder
//                             </p>
//                           </div>
//                         </motion.div>
//                       ),
//                     )
//                   : groupedByProperty[expandedProperty]?.map((user) => (
//                       <motion.div
//                         key={user.id}
//                         initial={{ opacity: 0, scale: 0.8 }}
//                         animate={{ opacity: 1, scale: 1 }}
//                         className="group relative flex flex-col items-center gap-4"
//                       >
//                         <div
//                           onClick={() =>
//                             router.push(`/service-users/${user.id}`)
//                           }
//                           className="cursor-pointer w-28 h-28 relative bg-white rounded-2xl flex 
//                           items-center justify-center border border-black/5 shadow-xl shadow-black/3 group-hover:border-black group-hover:shadow-black/10 transition-all overflow-hidden"
//                         >
//                           <div className="absolute top-0 inset-x-0 h-1 bg-black transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />

//                           {user.profile_image_url ? (
//                             <img
//                               src={user.profile_image_url}
//                               className="h-16 w-16 rounded-full object-cover ring-4 ring-slate-50 shadow-inner"
//                               alt=""
//                             />
//                           ) : (
//                             <div className="h-16 w-16 rounded-full bg-slate-950 text-[#FFFDD0] flex items-center justify-center font-black text-sm">
//                               {getInitials(user.service_user_name)}
//                             </div>
//                           )}

//                           <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                             <div className="h-2 w-2 rounded-full bg-emerald-500" />
//                           </div>
//                         </div>
//                         <p className="text-[10px] font-black uppercase text-center line-clamp-2 px-1 text-black/60 group-hover:text-black">
//                           {user.service_user_name}
//                         </p>
//                       </motion.div>
//                     ))}
//               </div>
//             </motion.div>
//           )}

//           {/* --- GRID VIEW --- */}
//           {viewMode === "grid" && (
//             <motion.div
//               key="grid-view"
//               initial={{ opacity: 0 }}
//               animate={{ opacity: 1 }}
//               exit={{ opacity: 0 }}
//               className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
//             >
//               {serviceUsers.map((u) => (
//                 <UserCard key={u.id} user={u} />
//               ))}
//             </motion.div>
//           )}

//           {/* --- LIST VIEW (Mobile Friendly & Responsive) --- */}
//           {viewMode === "list" && (
//             <motion.div
//               key="list-view"
//               initial={{ opacity: 0, x: 20 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: -20 }}
//             >
//               <Card className="border-black/5 bg-white shadow-xl shadow-black/2 overflow-hidden rounded-3xl">
//                 <CardContent className="p-0">
//                   {/* Scrollable wrapper for mobile accessibility */}
//                   <div className="overflow-x-auto scrollbar-hide">
//                     <Table className="min-width-[800px] w-full">
//                       <TableHeader className="bg-slate-50/50">
//                         <TableRow className="border-black/5 hover:bg-transparent">
//                           <TableHead className="text-black font-black uppercase text-[10px] tracking-widest py-5 px-4 md:px-8">
//                             Resident Name
//                           </TableHead>
//                           {/* Hidden on very small screens, visible from 'sm' up */}
//                           <TableHead className="hidden sm:table-cell text-black font-black uppercase text-[10px] tracking-widest">
//                             Document Vault
//                           </TableHead>
//                           <TableHead className="hidden sm:table-cell text-black font-black uppercase text-[10px] tracking-widest">
//                             Property
//                           </TableHead>
//                           {/* Hidden on mobile, visible from 'md' up */}
//                           <TableHead className="hidden md:table-cell text-black font-black uppercase text-[10px] tracking-widest">
//                             Status
//                           </TableHead>
//                           <TableHead className="text-right text-black font-black uppercase text-[10px] tracking-widest px-4 md:px-8">
//                             Actions
//                           </TableHead>
//                         </TableRow>
//                       </TableHeader>
//                       <TableBody>
//                         {serviceUsers.map((user) => (
//                           <TableRow
//                             key={user.id}
//                             className="border-black/5 group hover:bg-slate-50/80 transition-colors"
//                           >
//                             <TableCell
//                               className="py-5 px-4 md:px-8 cursor-pointer"
//                               onClick={() =>
//                                 router.push(`/service-users/${user.id}`)
//                               }
//                             >
//                               <div className="flex items-center gap-3">
//                                 <div className="h-9 w-9 md:h-10 md:w-10 rounded-full border border-black/5 overflow-hidden flex items-center justify-center bg-slate-950 text-[#FFFDD0] text-[10px] font-black group-hover:scale-110 transition-transform shrink-0">
//                                   {user.profile_image_url ? (
//                                     <img
//                                       src={user.profile_image_url}
//                                       alt=""
//                                       className="h-full w-full object-cover"
//                                     />
//                                   ) : (
//                                     getInitials(user.service_user_name)
//                                   )}
//                                 </div>
//                                 <span
//                                   className="font-black text-black uppercase tracking-tight text-xs md:text-sm 
//                       truncate max-w-30 md:max-w-none"
//                                 >
//                                   {user.service_user_name}
//                                 </span>
//                               </div>
//                             </TableCell>

//                             {/* Document Count - Hidden on mobile */}
//                             <TableCell className="hidden sm:table-cell">
//                               <div className="flex items-center gap-2">
//                                 <FileText size={14} className="text-black/20" />
//                                 <span className="text-xs font-bold text-gray-600">
//                                   {getFileCount(user)}{" "}
//                                   <span className="text-[10px] text-gray-400">
//                                     Files
//                                   </span>
//                                 </span>
//                               </div>
//                             </TableCell>

//                             <TableCell className="hidden sm:table-cell">
//                               <Badge
//                                 variant="outline"
//                                 className="bg-white border-black/10 font-bold text-[9px] md:text-[10px] uppercase px-2 md:px-3 py-1 text-gray-500 rounded-full shadow-sm whitespace-nowrap"
//                               >
//                                 {user.property_name || "Unassigned"}
//                               </Badge>
//                             </TableCell>

//                             {/* Status - Hidden on tablet/mobile */}
//                             <TableCell className="hidden md:table-cell">
//                               <div className="flex items-center gap-2">
//                                 <div
//                                   className={`h-2 w-2 rounded-full ${user.status === "Active" ? "bg-emerald-500" : "bg-slate-300"}`}
//                                 />
//                                 <span className="text-[10px] font-black uppercase text-black">
//                                   {user.status || "Active"}
//                                 </span>
//                               </div>
//                             </TableCell>

//                             <TableCell className="text-right px-4 md:px-8">
//                               <div className="flex justify-end gap-1 md:gap-2">
//                                 {/* View Button - Always visible */}
//                                 <Button
//                                   variant="ghost"
//                                   size="icon"
//                                   onClick={() =>
//                                     router.push(`/service-users/${user.id}`)
//                                   }
//                                   className="h-8 w-8 md:h-9 md:w-9 rounded-xl hover:bg-black hover:text-white"
//                                 >
//                                   <Eye className="h-4 w-4" />
//                                 </Button>

//                                 {/* Grouping Edit/Delete in a Popover for cleaner mobile UI */}
//                                 <div className="md:flex hidden gap-1 md:gap-2">
//                                   <Link href={`/service-users/${user.id}/edit`}>
//                                     <Button
//                                       variant="ghost"
//                                       size="icon"
//                                       className="h-9 w-9 rounded-xl hover:bg-black hover:text-white"
//                                     >
//                                       <Edit className="h-4 w-4" />
//                                     </Button>
//                                   </Link>
//                                   <Button
//                                     variant="ghost"
//                                     size="icon"
//                                     className="h-9 w-9 rounded-xl hover:bg-red-50 hover:text-red-600"
//                                     onClick={() => setUserToDelete(user)}
//                                   >
//                                     <Trash2 className="h-4 w-4" />
//                                   </Button>
//                                 </div>

//                                 {/* Mobile-only Action Menu */}
//                                 <div className="md:hidden">
//                                   <Popover>
//                                     <PopoverTrigger asChild>
//                                       <Button
//                                         variant="ghost"
//                                         size="icon"
//                                         className="h-8 w-8"
//                                       >
//                                         <MoreVertical className="h-4 w-4" />
//                                       </Button>
//                                     </PopoverTrigger>
//                                     <PopoverContent
//                                       align="end"
//                                       className="w-32 p-1"
//                                     >
//                                       <Link
//                                         href={`/service-users/${user.id}/edit`}
//                                       >
//                                         <Button
//                                           variant="ghost"
//                                           className="w-full justify-start text-[10px] font-black uppercase h-8"
//                                         >
//                                           <Edit className="mr-2 h-3 w-3" /> Edit
//                                         </Button>
//                                       </Link>
//                                       <Button
//                                         variant="ghost"
//                                         className="w-full justify-start text-[10px] font-black uppercase h-8 text-red-600"
//                                         onClick={() => setUserToDelete(user)}
//                                       >
//                                         <Trash2 className="mr-2 h-3 w-3" />{" "}
//                                         Delete
//                                       </Button>
//                                     </PopoverContent>
//                                   </Popover>
//                                 </div>
//                               </div>
//                             </TableCell>
//                           </TableRow>
//                         ))}
//                       </TableBody>
//                     </Table>
//                   </div>
//                 </CardContent>
//               </Card>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       )}

//       {/* --- PAGINATION (Minimalist Vercel Style) --- */}
//       {viewMode !== "folder" && !loading && serviceUsers.length > 0 && (
//         <div className="flex flex-col sm:flex-row items-center justify-between px-8 py-6 bg-white border border-black/5 rounded-3xl shadow-sm gap-4">
//           <div className="text-[10px] font-black uppercase tracking-widest text-black/40">
//             Records{" "}
//             <span className="text-black">
//               {(currentPage - 1) * itemsPerPage + 1}—
//               {Math.min(currentPage * itemsPerPage, totalCount)}
//             </span>{" "}
//             of <span className="text-black">{totalCount}</span>
//           </div>
//           <div className="flex items-center gap-2">
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//               disabled={currentPage === 1 || loading}
//               className="h-10 rounded-xl border-black/5 px-6 font-bold"
//             >
//               Previous
//             </Button>
//             <div className="h-10 px-4 flex items-center bg-slate-50 rounded-xl text-[10px] font-black border border-black/5">
//               {currentPage} / {Math.ceil(totalCount / itemsPerPage) || 1}
//             </div>
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => setCurrentPage((prev) => prev + 1)}
//               disabled={
//                 currentPage >= Math.ceil(totalCount / itemsPerPage) || loading
//               }
//               className="h-10 rounded-xl border-black/5 px-6 font-bold"
//             >
//               Next
//             </Button>
//           </div>
//         </div>
//       )}

//       {/* Delete Modal (Enhanced Styling) */}
//       <AlertDialog
//         open={!!userToDelete}
//         onOpenChange={(open) => !open && setUserToDelete(null)}
//       >
//         <AlertDialogContent className="bg-white border-black/10 rounded-4xl p-8 shadow-3xl">
//           <AlertDialogHeader>
//             <div className="h-14 w-14 rounded-2xl bg-red-50 flex items-center justify-center mb-4">
//               <Trash2 className="text-red-600" size={28} />
//             </div>
//             <AlertDialogTitle className="text-2xl font-black uppercase tracking-tight text-black">
//               Confirm Deletion
//             </AlertDialogTitle>
//             <AlertDialogDescription asChild>
//               <div className="text-slate-500 space-y-6">
//                 <p className="text-sm font-medium">
//                   This will permanently remove{" "}
//                   <strong>{userToDelete?.service_user_name}</strong> and all
//                   associated legal documentation from the directory.
//                 </p>
//                 <div className="p-4 bg-slate-50 rounded-2xl border border-black/5">
//                   <p className="text-black text-[10px] font-black uppercase tracking-widest mb-3">
//                     Type <span className="text-red-600 underline">DELETE</span>{" "}
//                     to authorize:
//                   </p>
//                   <Input
//                     value={deleteConfirmText}
//                     onChange={(e) => setDeleteConfirmText(e.target.value)}
//                     placeholder="Auth Code"
//                     className="h-12 border-black/10 focus:ring-black bg-white font-black uppercase text-center tracking-[0.5em]"
//                   />
//                 </div>
//               </div>
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter className="mt-8 gap-3">
//             <AlertDialogCancel
//               className="h-12 rounded-xl font-bold border-black/5"
//               onClick={() => {
//                 setUserToDelete(null);
//                 setDeleteConfirmText("");
//               }}
//             >
//               Cancel
//             </AlertDialogCancel>
//             <Button
//               variant="destructive"
//               disabled={deleteConfirmText !== "DELETE" || isDeleting}
//               onClick={confirmDelete}
//               className="h-12 rounded-xl font-black uppercase tracking-widest bg-red-600 hover:bg-red-700 shadow-lg shadow-red-200"
//             >
//               {isDeleting ? (
//                 <Loader2 className="animate-spin mr-2 h-4 w-4" />
//               ) : (
//                 "Execute Deletion"
//               )}
//             </Button>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// }








// "use client";

// import React, { useEffect, useState, useCallback, useMemo } from "react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import {
//   Edit,
//   Trash2,
//   Eye,
//   Search,
//   Loader2,
//   Plus,
//   UserCircle,
//   UserPlus,
//   LayoutGrid,
//   List,
//   Folder,
//   MoreVertical,
//   FileText,
//   ArrowLeft,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   AlertDialog,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from "@/components/ui/popover";
// import { Badge } from "@/components/ui/badge";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { toast } from "sonner";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import PageBanner from "@/components/dashboard/PageBanner";

// const supabase = createClient();

// export default function ServiceUserList() {
//   const router = useRouter();

//   // --- State Management ---
//   const [serviceUsers, setServiceUsers] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [userToDelete, setUserToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);

//   // --- Multi-Tier Folder Navigation State ---
//   // const [viewMode, setViewMode] = useState("folder");
//   // const [currentGovBody, setCurrentGovBody] = useState(null);
//   // const [currentProperty, setCurrentProperty] = useState(null);

//   // --- Pagination State ---
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalCount, setTotalCount] = useState(0);
//   const itemsPerPage = 10;

//   // Change your initial states at the top of ServiceUserList to check search params:
// const [viewMode, setViewMode] = useState(() => {
//   if (typeof window !== "undefined") {
//     return new URLSearchParams(window.location.search).get("fromMode") || "folder";
//   }
//   return "folder";
// });

// const [currentGovBody, setCurrentGovBody] = useState(() => {
//   if (typeof window !== "undefined") {
//     return new URLSearchParams(window.location.search).get("fromGov") || null;
//   }
//   return null;
// });

// const [currentProperty, setCurrentProperty] = useState(() => {
//   if (typeof window !== "undefined") {
//     return new URLSearchParams(window.location.search).get("fromProp") || null;
//   }
//   return null;
// });

//   // Place this inside your ServiceUserList component body right after state definitions:
// useEffect(() => {
//   if (typeof window !== "undefined") {
//     const params = new URLSearchParams(window.location.search);
    
//     // Manage viewMode parameter
//     if (viewMode) params.set("fromMode", viewMode);
//     else params.delete("fromMode");
    
//     // Manage currentGovBody parameter
//     if (currentGovBody) params.set("fromGov", currentGovBody);
//     else params.delete("fromGov");
    
//     // Manage currentProperty parameter
//     if (currentProperty) params.set("fromProp", currentProperty);
//     else params.delete("fromProp");

//     // Formulate new path safely without triggering full component reload loops
//     const currentQuery = params.toString();
//     const newUrl = currentQuery ? `${window.location.pathname}?${currentQuery}` : window.location.pathname;
    
//     window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, "", newUrl);
//   }
// }, [viewMode, currentGovBody, currentProperty]);

//   // --- Deep Nested Grouping Hierarchy for Folder View ---
//   const groupedHierarchy = useMemo(() => {
//     const hierarchy = {};

//     serviceUsers.forEach((user) => {
//       const govBody = user.governing_body || "UNASSIGNED GOVERNING BODY";
//       const propName = user.property_name || "Unassigned Property";

//       if (!hierarchy[govBody]) {
//         hierarchy[govBody] = {};
//       }
//       if (!hierarchy[govBody][propName]) {
//         hierarchy[govBody][propName] = [];
//       }
//       hierarchy[govBody][propName].push(user);
//     });

//     return hierarchy;
//   }, [serviceUsers]);

//   // --- Fetch Logic ---
//   const fetchServiceUsers = useCallback(async () => {
//     setLoading(true);
//     try {
//       const isFolder = viewMode === "folder" || viewMode === "grid";
//       const from = isFolder ? 0 : (currentPage - 1) * itemsPerPage;
//       const to = isFolder ? 2000 : from + itemsPerPage - 1;

//       let query = supabase
//         .from("service_user_intake")
//         .select("*", { count: "exact" });

//       if (searchTerm) {
//         query = query.ilike("service_user_name", `%${searchTerm}%`);
//       }

//       const { data, error, count } = await query
//         .order("created_at", { ascending: false })
//         .range(from, to);

//       if (error) throw error;

//       setServiceUsers(data || []);
//       setTotalCount(count || 0);
//     } catch (error) {
//       console.error("Error fetching service users:", error.message);
//       toast.error("Failed to load service users");
//     } finally {
//       setLoading(false);
//     }
//   }, [currentPage, searchTerm, viewMode]);

//   useEffect(() => {
//     fetchServiceUsers();
//   }, [fetchServiceUsers]);

//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTerm]);

//   // --- Delete Logic ---
//   const confirmDelete = async () => {
//     if (deleteConfirmText !== "DELETE") {
//       return toast.error("Please type DELETE to confirm");
//     }

//     setIsDeleting(true);
//     try {
//       const pathsToDelete = [];
//       const bucketName = "service-user-intake-docs";

//       const extractPath = (pathOrUrl) => {
//         if (!pathOrUrl || typeof pathOrUrl !== "string") return null;
//         if (pathOrUrl.includes(`/storage/v1/object/public/${bucketName}/`)) {
//           return pathOrUrl.split(`${bucketName}/`)[1];
//         }
//         return pathOrUrl;
//       };

//       const profilePath = userToDelete.profile_image || userToDelete.profile_image_path;
//       if (profilePath) pathsToDelete.push(extractPath(profilePath));

//       if (userToDelete.about_file_path) {
//         pathsToDelete.push(extractPath(userToDelete.about_file_path));
//       }

//       [
//         ...(userToDelete.onboarding_documents || []),
//         ...(userToDelete.additional_documents || []),
//       ].forEach((doc) => {
//         if (doc.file_path) pathsToDelete.push(extractPath(doc.file_path));
//       });

//       const cleanPaths = [...new Set(pathsToDelete)].filter(Boolean);

//       if (cleanPaths.length > 0) {
//         const { error: storageError } = await supabase.storage
//           .from(bucketName)
//           .remove(cleanPaths);

//         if (storageError) console.error("Storage cleanup error:", storageError);
//       }

//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .delete()
//         .eq("id", userToDelete.id);

//       if (dbError) throw dbError;

//       toast.success(`${userToDelete.service_user_name} and files deleted.`);
//       setUserToDelete(null);
//       setDeleteConfirmText("");
//       fetchServiceUsers();
//     } catch (err) {
//       console.error(err);
//       toast.error("Deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const getInitials = (name) => {
//     if (!name) return "??";
//     const parts = name.split(" ");
//     if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
//     return parts[0][0].toUpperCase();
//   };

//   const getFileCount = (user) => {
//     return (user.about_file_path ? 1 : 0) +
//       (user.onboarding_documents?.length || 0) +
//       (user.additional_documents?.length || 0) +
//       (user.Independence_passport?.length || 0);
//   };

//   // --- Grid Item Layout ---
//   const UserCard = ({ user }) => (
//     <Card className="border-black/10 bg-[#FFFDD0] hover:border-black/30 transition-all group relative overflow-hidden shadow-sm">
//       <CardContent className="p-4">
//         <div className="flex items-start justify-between">
//           <div className="flex items-center gap-3">
//             <div className="h-10 w-10 rounded-full bg-black text-[#FFFDD0] flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden border border-black/10">
//               {user.profile_image_url ? (
//                 <img src={user.profile_image_url} alt="" className="h-full w-full object-cover" />
//               ) : (
//                 getInitials(user.service_user_name)
//               )}
//             </div>
//             <div>
//               <p className="text-sm font-black uppercase tracking-tight text-black line-clamp-1">
//                 {user.service_user_name}
//               </p>
//               <p className="text-[10px] text-black/50 font-bold uppercase flex items-center gap-1">
//                 <FileText size={10} /> {getFileCount(user)} Files
//               </p>
//             </div>
//           </div>

//           <Popover>
//             <PopoverTrigger asChild>
//               <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-black hover:bg-black/5">
//                 <MoreVertical size={16} />
//               </Button>
//             </PopoverTrigger>
//             <PopoverContent className="w-40 p-1 bg-white border-black/10 shadow-xl" align="end">
//               <div className="flex flex-col">
//                 <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2
//                  text-black hover:bg-black/5" 
//                 //  onClick={() => router.push(`/service-users/${user.id}`)}
//                 onClick={() => {
//   const params = new URLSearchParams();
//   if (viewMode) params.append("fromMode", viewMode);
//   if (currentGovBody) params.append("fromGov", currentGovBody);
//   if (currentProperty) params.append("fromProp", currentProperty);
  
//   router.push(`/service-users/${user.id}?${params.toString()}`);
// }}
//                  >
//                   <Eye size={14} /> View
//                 </Button>
//                 <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2 text-black hover:bg-black/5" onClick={() => router.push(`/service-users/${user.id}/edit`)}>
//                   <Edit size={14} /> Edit
//                 </Button>
//                 <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2 text-black hover:bg-black/5" onClick={() => setUserToDelete(user)}>
//                   <Trash2 size={14} /> Delete
//                 </Button>
//               </div>
//             </PopoverContent>
//           </Popover>
//         </div>
//         <div className="mt-3 flex gap-2">
//            <Badge className="text-[9px] font-black uppercase bg-black text-[#FFFDD0] border-none rounded-none">
//              {user.status || "Active"}
//            </Badge>
//         </div>
//       </CardContent>
//     </Card>
//   );

//   return (
//     <div className="space-y-6 mx-auto py-10 px-7 min-h-screen">
//       <PageBanner title="Service Users" subtitle="Manage resident profiles and documents" category="people" />

//       {/* --- TOOLBAR --- */}
//       <div className="flex flex-col md:flex-row justify-between items-center gap-4">
//         <div className="flex items-center gap-2 w-full md:w-auto">
//           <div className="relative flex-1 md:w-80">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
//             <Input
//               placeholder="Search users..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="pl-10 border-black/10 bg-white focus:ring-black"
//             />
//           </div>

//           <div className="flex border border-black/10 rounded-lg overflow-hidden bg-white shrink-0">
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={() => setViewMode("folder")}
//               className={`rounded-none h-10 w-10 ${viewMode === "folder" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
//             >
//               <Folder size={18} />
//             </Button>
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={() => setViewMode("grid")}
//               className={`rounded-none h-10 w-10 border-x border-black/5 ${viewMode === "grid" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
//             >
//               <LayoutGrid size={18} />
//             </Button>
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={() => setViewMode("list")}
//               className={`rounded-none h-10 w-10 ${viewMode === "list" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
//             >
//               <List size={18} />
//             </Button>
//           </div>
//         </div>

//         <Link href="/addServiceUser" className="w-full md:w-auto">
//           <Button className="bg-black text-[#FFFDD0] hover:bg-black/80 w-full font-black uppercase tracking-widest text-xs h-10">
//             <UserPlus className="mr-2 h-4 w-4" /> Add New User
//           </Button>
//         </Link>
//       </div>

//       {loading ? (
//         <div className="flex justify-center py-20">
//           <Loader2 className="animate-spin h-8 w-8 text-black" />
//         </div>
//       ) : serviceUsers.length === 0 ? (
//         <Card className="border-dashed border-black/20 bg-transparent py-20 text-center text-black/40 font-bold uppercase tracking-wider text-xs">
//           No records found.
//         </Card>
//       ) : (
//         <>
//           {/* --- NESTED 3-TIER FOLDER VIEW --- */}
//           {viewMode === "folder" && (
//             <div className="space-y-6">
              
//               {/* Folder Breadcrumb Toolbar */}
//               <div className="flex items-center gap-2">
//                 {currentGovBody && (
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => {
//                       if (currentProperty) {
//                         setCurrentProperty(null);
//                       } else {
//                         setCurrentGovBody(null);
//                       }
//                     }}
//                     className="flex items-center gap-2 border-black/20 text-black font-black text-xs uppercase hover:bg-black hover:text-[#FFFDD0] transition-colors"
//                   >
//                     <ArrowLeft size={14} /> Back
//                   </Button>
//                 )}
                
//                 <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-black/40 ml-2">
//                   <span className={!currentGovBody ? "text-black font-extrabold" : ""}>Root</span>
//                   {currentGovBody && (
//                     <>
//                       <span>/</span>
//                       <span className={!currentProperty ? "text-black font-extrabold" : ""}>{currentGovBody}</span>
//                     </>
//                   )}
//                   {currentProperty && (
//                     <>
//                       <span>/</span>
//                       <span className="text-black font-extrabold">{currentProperty}</span>
//                     </>
//                   )}
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8 pt-2">
                
//                 {/* LEVEL 1: Render Governing Bodies Folders */}
//                 {!currentGovBody && !currentProperty && (
//                   Object.entries(groupedHierarchy).map(([govBody, propertiesObj]) => (
//                     <div
//                       key={govBody}
//                       onClick={() => setCurrentGovBody(govBody)}
//                       className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
//                     >
//                       <div className="relative">
//                         <Folder className="h-20 w-24 text-black fill-black group-hover:fill-black transition-colors drop-shadow-sm" />
//                         {/* <div className="absolute inset-0 flex items-center justify-center pt-2">
//                           <span className="text-[10px] font-black text-black bg-[#FFFDD0] px-1.5 py-0.5 rounded-none border border-black/20 shadow-sm">
//                             {Object.keys(propertiesObj).length} Props
//                           </span>
//                         </div> */}
//                       </div>
//                       <p className="text-[11px] font-black uppercase text-center max-w-32.5 line-clamp-2 tracking-tight text-black">
//                         {govBody}
//                       </p>
//                     </div>
//                   ))
//                 )}

//                 {/* LEVEL 2: Render Properties Folders */}
//                 {currentGovBody && !currentProperty && (
//                   Object.entries(groupedHierarchy[currentGovBody] || {}).map(([property, users]) => (
//                     <div
//                       key={property}
//                       onClick={() => setCurrentProperty(property)}
//                       className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
//                     >
//                       <div className="relative">
//                         <Folder className="h-20 w-24 text-black fill-black group-hover:fill-black transition-colors drop-shadow-sm" />
//                         <div className="absolute inset-0 flex items-center justify-center pt-2">
//                           <span className="text-[10px] font-black text-black bg-[#FFFDD0] px-1.5 py-0.5 rounded-none border border-black/20 shadow-sm">
//                             {users.length} Users
//                           </span>
//                         </div>
//                       </div>
//                       <p className="text-[11px] font-black uppercase text-center 
//                       max-w-32.5 line-clamp-2 text-black">
//                         {property}
//                       </p>
//                     </div>
//                   ))
//                 )}

//                 {/* LEVEL 3: Render Specific Service Users */}
//                 {currentGovBody && currentProperty && (
//                   (groupedHierarchy[currentGovBody]?.[currentProperty] || []).map((user) => (
//                     <div
//                       key={user.id}
//                       className="group relative flex flex-col items-center gap-3 transition-transform hover:scale-105"
//                     >
//                       <div className="absolute top-0 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
//                         <Popover>
//                           <PopoverTrigger asChild>
//                             <Button variant="secondary" size="icon" className="h-7 w-7 rounded-full border border-black/20 shadow-sm bg-white hover:bg-gray-50">
//                               <MoreVertical size={14} />
//                             </Button>
//                           </PopoverTrigger>
//                           <PopoverContent className="w-36 p-1 bg-white border-black/10 shadow-xl" align="start">
//                             <div className="flex flex-col">
//                               <Button variant="ghost" className="justify-start text-[10px] font-black 
//                               uppercase h-9 gap-2 text-black hover:bg-black/5" 
//                               // onClick={() => router.push(`/service-users/${user.id}`)}
//                               onClick={() => {
//   const params = new URLSearchParams();
//   if (viewMode) params.append("fromMode", viewMode);
//   if (currentGovBody) params.append("fromGov", currentGovBody);
//   if (currentProperty) params.append("fromProp", currentProperty);
  
//   router.push(`/service-users/${user.id}?${params.toString()}`);
// }}
//                               >
//                                 <Eye size={14} /> View Profile
//                               </Button>
//                               <Button variant="ghost" className="justify-start text-[10px] font-black uppercase h-9 gap-2 text-black hover:bg-black/5" onClick={() => router.push(`/service-users/${user.id}/edit`)}>
//                                 <Edit size={14} /> Edit Details
//                               </Button>
//                               <Button
//                                 variant="ghost"
//                                 className="justify-start text-[10px] font-black uppercase h-9 gap-2 text-black hover:bg-black/5"
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   setUserToDelete(user);
//                                 }}
//                               >
//                                 <Trash2 size={14} /> Delete
//                               </Button>
//                             </div>
//                           </PopoverContent>
//                         </Popover>
//                       </div>

//                       {/* Folder Avatar UI Unit */}
//                       <div
//                         // onClick={() => router.push(`/service-users/${user.id}`)}
//                         onClick={() => {
//   const params = new URLSearchParams();
//   if (viewMode) params.append("fromMode", viewMode);
//   if (currentGovBody) params.append("fromGov", currentGovBody);
//   if (currentProperty) params.append("fromProp", currentProperty);
  
//   router.push(`/service-users/${user.id}?${params.toString()}`);
// }}
//                         className="cursor-pointer flex flex-col items-center gap-3 w-full"
//                       >
//                         <div className="h-20 w-24 relative bg-[#FFFDD0] rounded-none flex items-center justify-center border border-black/20 group-hover:border-black transition-all shadow-sm">
//                           <div className="absolute -top-1.25 left-0 w-8 h-1.5 bg-[#FFFDD0] border-t border-l border-r border-black/20 group-hover:border-black" />
//                           {user.profile_image_url ? (
//                             <img src={user.profile_image_url} className="h-12 w-12 rounded-full object-cover border border-black/10 shadow-sm" alt="" />
//                           ) : (
//                             <div className="h-12 w-12 rounded-full bg-black text-[#FFFDD0] flex items-center justify-center font-bold text-xs shadow-sm border border-black/10">
//                               {getInitials(user.service_user_name)}
//                             </div>
//                           )}
//                         </div>
//                         <p className="text-[10px] font-black uppercase text-center line-clamp-1 px-1 text-black">
//                           {user.service_user_name}
//                         </p>
//                       </div>
//                     </div>
//                   ))
//                 )}

//               </div>
//             </div>
//           )}

//           {/* --- GRID VIEW --- */}
//           {viewMode === "grid" && (
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
//               {serviceUsers.map(u => <UserCard key={u.id} user={u} />)}
//             </div>
//           )}

//           {/* --- LIST VIEW --- */}
//           {viewMode === "list" && (
//             <Card className="border-black/10 bg-[#FFFDD0] shadow-sm overflow-hidden rounded-none">
//               <CardHeader className="border-b border-black/5">
//                  <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
//                    <UserCircle size={18} /> Service Directory
//                  </CardTitle>
//               </CardHeader>
//               <CardContent className="p-0">
//            <Table>
//              <TableHeader>
//                <TableRow className="border-black/5 text-lg">
//                  {/* <TableHead>P</TableHead> */}
//                  <TableHead className="text-black font-black  ">
//                    Name
//                  </TableHead>
//                  <TableHead className="text-black font-black ">
//                    Total Documents
//                  </TableHead>
//                  <TableHead className="text-black font-black ">
//                    Property
//                  </TableHead>
//                  <TableHead className="text-black font-black  ">
//                    Status
//                  </TableHead>
//                  <TableHead className="text-right text-black font-black ">
//                    Actions
//                  </TableHead>
//                </TableRow>
//              </TableHeader>
//              <TableBody>
//                {loading ? (
//                 <TableRow>
//                   <TableCell colSpan={5} className="text-center py-20">
//                     <Loader2 className="animate-spin mx-auto mb-2" />
//                     <span className="text-xs text-gray-400">
//                       Loading data...
//                     </span>
//                   </TableCell>
//                 </TableRow>
//               ) : serviceUsers.length === 0 ? (
//                 <TableRow>
//                   <TableCell
//                     colSpan={5}
//                     className="text-center py-10 text-black/40 italic"
//                   >
//                     No records found.
//                   </TableCell>
//                 </TableRow>
//               ) : (
//                 serviceUsers.map((user) => (
//                   <TableRow
//                     key={user.id}
//                     className="border-black/5 hover:bg-[#fdfbf7] transition-colors"
//                   >
//                     <TableCell
//                       className="py-4 cursor-pointer group"
//                       // onClick={() => router.push(`/service-users/${user.id}`)}
//                       onClick={() => {
//   const params = new URLSearchParams();
//   if (viewMode) params.append("fromMode", viewMode);
//   if (currentGovBody) params.append("fromGov", currentGovBody);
//   if (currentProperty) params.append("fromProp", currentProperty);
  
//   router.push(`/service-users/${user.id}?${params.toString()}`);
// }}
//                     >
//                       <div className="flex items-center gap-3">
//                         {/* Avatar / Initials Circle */}
//                         <div className="h-10 w-10 rounded-full border border-black/5 overflow-hidden flex items-center justify-center bg-white shrink-0">
//                           {user.profile_image_url ? (
//                             <img
//                               src={user.profile_image_url}
//                               alt={user.service_user_name}
//                               className="h-full w-full object-cover"
//                               onError={(e) => {
//                                 // Fallback if the URL is broken/invalid
//                                 e.target.style.display = "none";
//                                 e.target.nextSibling.style.display = "flex";
//                               }}
//                             />
//                           ) : null}

//                           {/* Fallback Initials (Visible if no image or if image fails) */}
//                           <div
//                             className={`${user.profile_image_url ? "hidden" : "flex"} h-full w-full items-center
//                             justify-center bg-black text-[#FFFDD0] text-xs font-bold`}
//                           >
//                             {getInitials(user.service_user_name)}
//                           </div>
//                         </div>

//                         {/* Name and Meta */}
//                         <div className="flex flex-col">
//                           <span className="font-bold text-black uppercase tracking-tight leading-none mb-1">
//                             {user.service_user_name}
//                           </span>
//                         </div>
//                       </div>
//                     </TableCell>
//                     <TableCell>
//                       <span className="bg-gray-100 px-2.5 py-0.5 rounded-full text-xs font-medium text-gray-600">
//                         {(user.about_file_path ? 1 : 0) +
//                           (user.onboarding_documents?.length || 0) +
//                           (user.additional_documents?.length || 0) +
//                           (user.Independence_passport?.length || 0)}{" "}
//                         files
//                       </span>
//                     </TableCell>
//                     <TableCell>
//                       <Badge
//                         variant="outline"
//                         className="bg-slate-50 font-medium"
//                       >
//                         {user.property_name || "Unassigned"}
//                       </Badge>
//                     </TableCell>
//                     <TableCell>
//                       <span className="px-3 py-1 bg-black/5 rounded-full text-[10px] font-black uppercase text-black">
//                         {user.status || "Unassigned" }
//                       </span>
//                     </TableCell>
//                     <TableCell className="text-right">
//                       <div className="flex justify-end gap-1">
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           onClick={() =>
//                             router.push(`/service-users/${user.id}`)
//                           }
//                           className="hover:bg-black hover:text-[#fdfbf7]"
//                         >
//                           <Eye className="h-4 w-4" />
//                         </Button>
//                         <Link href={`/service-users/${user.id}/edit`}>
//                           <Button
//                             variant="ghost"
//                             size="icon"
//                             className="hover:bg-black hover:text-[#fdfbf7]"
//                           >
//                             <Edit className="h-4 w-4" />
//                           </Button>
//                         </Link>
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="hover:bg-red-50"
//                           onClick={() => setUserToDelete(user)}
//                         >
//                           <Trash2 className="h-4 w-4 text-red-600" />
//                         </Button>
//                       </div>
//                     </TableCell>
//                   </TableRow>
//                 ))
//               )}
//             </TableBody>
//           </Table>

//                 {/* Pagination Toolbar */}
//                 <div className="flex items-center justify-between px-6 py-4 border-t border-black/10 bg-white">
//                   <div className="text-xs font-bold text-black/50 uppercase tracking-wider">
//                     Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to{" "}
//                     <strong>{Math.min(currentPage * itemsPerPage, totalCount)}</strong> of <strong>{totalCount}</strong> users
//                   </div>
//                   <div className="flex items-center gap-4">
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
//                       disabled={currentPage === 1 || loading}
//                       className="h-8 text-xs border-black/20 font-black uppercase tracking-widest text-black rounded-none"
//                     >
//                       Previous
//                     </Button>
//                     <span className="text-xs font-black text-black uppercase tracking-widest">
//                       Page {currentPage} of {Math.ceil(totalCount / itemsPerPage) || 1}
//                     </span>
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={() => setCurrentPage((prev) => prev + 1)}
//                       disabled={currentPage >= Math.ceil(totalCount / itemsPerPage) || loading}
//                       className="h-8 text-xs border-black/20 font-black uppercase tracking-widest text-black rounded-none"
//                     >
//                       Next
//                     </Button>
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           )}
//         </>
//       )}

//       {/* Delete Confirmation Dialog */}
//       <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
//         <AlertDialogContent className="bg-[#FFFDD0] border-black/20 rounded-none">
//           <AlertDialogHeader>
//             <AlertDialogTitle className="text-black font-black uppercase tracking-wider text-sm flex items-center gap-2">
//               <Trash2 size={18} /> Confirm Permanent Deletion
//             </AlertDialogTitle>
//             <AlertDialogDescription asChild>
//               <div className="text-black/70 space-y-4">
//                 <p className="text-xs font-medium">This operation will permanently delete profile data for <strong>{userToDelete?.service_user_name}</strong> along with all system documentation attachments.</p>
//                 <div className="p-4 bg-white border border-black/10 rounded-none">
//                   <p className="text-black text-xs font-black uppercase tracking-wider mb-2">
//                     Type <span className="underline font-black">DELETE</span> to authorize:
//                   </p>
//                   <Input
//                     value={deleteConfirmText}
//                     onChange={(e) => setDeleteConfirmText(e.target.value)}
//                     placeholder="Type DELETE"
//                     className="border-black/20 focus:ring-black bg-white text-black font-black rounded-none text-center tracking-widest uppercase"
//                   />
//                 </div>
//               </div>
//             </AlertDialogDescription>
//           </AlertDialogHeader>
//           <AlertDialogFooter className="gap-2">
//             <AlertDialogCancel className="rounded-none font-black uppercase tracking-widest text-xs border-black/20" onClick={() => { setUserToDelete(null); setDeleteConfirmText(""); }}>
//               Cancel
//             </AlertDialogCancel>
//             <Button variant="destructive" disabled={deleteConfirmText !== "DELETE" || isDeleting} onClick={confirmDelete} className="bg-black text-[#FFFDD0] hover:bg-black/80 rounded-none font-black uppercase tracking-widest text-xs">
//               {isDeleting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : "Confirm Action"}
//             </Button>
//           </AlertDialogFooter>
//         </AlertDialogContent>
//       </AlertDialog>
//     </div>
//   );
// }








"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { createClient } from "@/lib/superbase/clientUtils";
import {
  Edit,
  Trash2,
  Eye,
  Search,
  Loader2,
  Plus,
  UserCircle,
  UserPlus,
  LayoutGrid,
  List,
  Folder,
  MoreVertical,
  FileText,
  ArrowLeft,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageBanner from "@/components/dashboard/PageBanner";

// Importing Select components for the new dropdown filter
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const supabase = createClient();

export default function ServiceUserList() {
  const router = useRouter();

  // --- State Management ---
  const [serviceUsers, setServiceUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All"); // Defaults to "All"
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;

  // Change your initial states at the top of ServiceUserList to check search params:
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("fromMode") || "folder";
    }
    return "folder";
  });

  const [currentGovBody, setCurrentGovBody] = useState(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("fromGov") || null;
    }
    return null;
  });

  const [currentProperty, setCurrentProperty] = useState(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("fromProp") || null;
    }
    return null;
  });

  // Place this inside your ServiceUserList component body right after state definitions:
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      
      // Manage viewMode parameter
      if (viewMode) params.set("fromMode", viewMode);
      else params.delete("fromMode");
      
      // Manage currentGovBody parameter
      if (currentGovBody) params.set("fromGov", currentGovBody);
      else params.delete("fromGov");
      
      // Manage currentProperty parameter
      if (currentProperty) params.set("fromProp", currentProperty);
      else params.delete("fromProp");

      // Formulate new path safely without triggering full component reload loops
      const currentQuery = params.toString();
      const newUrl = currentQuery ? `${window.location.pathname}?${currentQuery}` : window.location.pathname;
      
      window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, "", newUrl);
    }
  }, [viewMode, currentGovBody, currentProperty]);

  // --- Deep Nested Grouping Hierarchy for Folder View ---
  // --- Deep Nested Grouping Hierarchy for Folder View ---
  const groupedHierarchy = useMemo(() => {
    const hierarchy = {};

    serviceUsers.forEach((user) => {
      const rawGov = user.governing_body ? String(user.governing_body).trim() : "";
      const isUnassignedGov =
        !rawGov ||
        rawGov.toLowerCase() === "unassigned" ||
        rawGov.toLowerCase() === "null";
      const govBody = isUnassignedGov ? "UNASSIGNED GOVERNING BODY" : user.governing_body;

      const rawProp = user.property_name ? String(user.property_name).trim() : "";
      const isUnassignedProp =
        !rawProp ||
        rawProp.toLowerCase() === "unassigned" ||
        rawProp.toLowerCase() === "null";
      const propName = isUnassignedProp ? "Unassigned Property" : user.property_name;

      if (!hierarchy[govBody]) {
        hierarchy[govBody] = {};
      }
      if (!hierarchy[govBody][propName]) {
        hierarchy[govBody][propName] = [];
      }
      hierarchy[govBody][propName].push(user);
    });

    return hierarchy;
  }, [serviceUsers]);

  // --- Fetch Logic ---
  const fetchServiceUsers = useCallback(async () => {
    setLoading(true);
    try {
      const isFolder = viewMode === "folder" || viewMode === "grid";
      const from = isFolder ? 0 : (currentPage - 1) * itemsPerPage;
      const to = isFolder ? 2000 : from + itemsPerPage - 1;

      let query = supabase
        .from("service_user_intake")
        .select("*", { count: "exact" });

      if (searchTerm) {
        query = query.ilike("service_user_name", `%${searchTerm}%`);
      }

      // Apply DB logic filter for Status dropdown selection
      // if (statusFilter !== "All") {
      //   if (statusFilter === "Active") {
      //     query = query.eq("status", "Active");
      //   } else if (statusFilter === "Inactive") {
      //     query = query.eq("status", "Inactive");
      //   }
      // }

      if (statusFilter !== "All") {
        query = query.eq("status", statusFilter);
      }

      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      setServiceUsers(data || []);
      setTotalCount(count || 0);
    } catch (error) {
      console.error("Error fetching service users:", error.message);
      toast.error("Failed to load service users");
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, viewMode, statusFilter]);

  useEffect(() => {
    fetchServiceUsers();
  }, [fetchServiceUsers]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  // --- Delete Logic ---
  const confirmDelete = async () => {
    if (deleteConfirmText !== "DELETE") {
      return toast.error("Please type DELETE to confirm");
    }

    setIsDeleting(true);
    try {
      const pathsToDelete = [];
      const bucketName = "service-user-intake-docs";

      const extractPath = (pathOrUrl) => {
        if (!pathOrUrl || typeof pathOrUrl !== "string") return null;
        if (pathOrUrl.includes(`/storage/v1/object/public/${bucketName}/`)) {
          return pathOrUrl.split(`${bucketName}/`)[1];
        }
        return pathOrUrl;
      };

      const profilePath = userToDelete.profile_image || userToDelete.profile_image_path;
      if (profilePath) pathsToDelete.push(extractPath(profilePath));

      if (userToDelete.about_file_path) {
        pathsToDelete.push(extractPath(userToDelete.about_file_path));
      }

      [
        ...(userToDelete.onboarding_documents || []),
        ...(userToDelete.additional_documents || []),
      ].forEach((doc) => {
        if (doc.file_path) pathsToDelete.push(extractPath(doc.file_path));
      });

      const cleanPaths = [...new Set(pathsToDelete)].filter(Boolean);

      if (cleanPaths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from(bucketName)
          .remove(cleanPaths);

        if (storageError) console.error("Storage cleanup error:", storageError);
      }

      const { error: dbError } = await supabase
        .from("service_user_intake")
        .delete()
        .eq("id", userToDelete.id);

      if (dbError) throw dbError;

      toast.success(`${userToDelete.service_user_name} and files deleted.`);
      setUserToDelete(null);
      setDeleteConfirmText("");
      fetchServiceUsers();
    } catch (err) {
      console.error(err);
      toast.error("Deletion failed");
    } finally {
      setIsDeleting(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return "??";
    const parts = name.split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return parts[0][0].toUpperCase();
  };

  const getFileCount = (user) => {
    return (user.about_file_path ? 1 : 0) +
      (user.onboarding_documents?.length || 0) +
      (user.additional_documents?.length || 0) +
      (user.Independence_passport?.length || 0);
  };

  // 1) Status style badge generator mapping background and text variations
  const getStatusBadgeClass = (status) => {
    const normalStatus = status ? status.toLowerCase() : "unassigned";
    switch (normalStatus) {
      case "active":
        return "bg-emerald-600 text-white hover:bg-emerald-700 border-none";
      case "inactive":
        return "bg-rose-600 text-white hover:bg-rose-700 border-none";
      case "pending":
        return "bg-amber-500 text-black hover:bg-amber-600 border-none";
      default:
        return "bg-gray-500 text-white hover:bg-gray-600 border-none";
    }
  };

 // --- Grid Item Layout ---
  const UserCard = ({ user }) => (
    <Card className="border-black/10 bg-[#FFFDD0] hover:border-black/30 transition-all group relative overflow-hidden shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-black text-[#FFFDD0] flex items-center justify-center 
            text-xs font-bold shrink-0 overflow-hidden border border-black/10">
              {user.profile_image_url ? (
                <img src={user.profile_image_url} alt="" className="h-full w-full object-cover" />
              ) : (
                getInitials(user.service_user_name)
              )}
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-tight text-black line-clamp-1">
                {user.service_user_name}
              </p>
              <p className="text-[10px] text-black/50 font-bold uppercase flex items-center gap-1">
                <FileText size={10} /> {getFileCount(user)} Files
              </p>
            </div>
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-black hover:bg-black/5">
                <MoreVertical size={16} />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-40 p-1 bg-white border-black/10 shadow-xl" align="end">
              <div className="flex flex-col">
                <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2
                 text-black hover:bg-black/5" 
                onClick={() => {
                  const params = new URLSearchParams();
                  if (viewMode) params.append("fromMode", viewMode);
                  if (currentGovBody) params.append("fromGov", currentGovBody);
                  if (currentProperty) params.append("fromProp", currentProperty);
                  
                  router.push(`/service-users/${user.id}?${params.toString()}`);
                }}
                 >
                  <Eye size={14} /> View
                </Button>
                <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2 text-black hover:bg-black/5" onClick={() => router.push(`/service-users/${user.id}/edit`)}>
                  <Edit size={14} /> Edit
                </Button>
                <Button variant="ghost" className="justify-start text-xs font-bold uppercase h-9 gap-2 text-black hover:bg-black/5" onClick={() => setUserToDelete(user)}>
                  <Trash2 size={14} /> Delete
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <div className="mt-3 flex gap-2">
           <Badge className={`text-[9px] font-black uppercase rounded-none tracking-wider ${getStatusBadgeClass(user.status)}`}>
             {user.status || "Unassigned"}
           </Badge>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6 mx-auto py-10 px-7 min-h-screen">
      <PageBanner title="Service Users" subtitle="Manage resident profiles and documents" category="people" />

      {/* --- TOOLBAR --- */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 min-w-50 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-black/10 bg-white focus:ring-black"
            />
          </div>

          {/* New Status Filter Dropdown */}
          <div className="w-full sm:w-auto min-w-35">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full bg-white border-black/10 text-black font-bold text-xs uppercase h-10 rounded-lg">
                <div className="flex items-center gap-2">
                  <Filter size={14} className="text-black/50" />
                  <SelectValue placeholder="Filter Status" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-white border-black/10">
                <SelectItem value="All" className="text-xs font-bold uppercase">All Users</SelectItem>
                <SelectItem value="Active" className="text-xs font-bold uppercase">Active Users</SelectItem>
                <SelectItem value="Inactive" className="text-xs font-bold uppercase">Inactive Users</SelectItem>
                <SelectItem value="Pending" className="text-xs font-bold uppercase">Pending Users</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex border border-black/10 rounded-lg overflow-hidden bg-white shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode("folder")}
              className={`rounded-none h-10 w-10 ${viewMode === "folder" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
            >
              <Folder size={18} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode("grid")}
              className={`rounded-none h-10 w-10 border-x border-black/5 ${viewMode === "grid" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
            >
              <LayoutGrid size={18} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setViewMode("list")}
              className={`rounded-none h-10 w-10 ${viewMode === "list" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
            >
              <List size={18} />
            </Button>
          </div>
        </div>

        <Link href="/addServiceUser" className="w-full md:w-auto">
          <Button className="bg-black text-[#FFFDD0] hover:bg-black/80 w-full font-black uppercase tracking-widest text-xs h-10">
            <UserPlus className="mr-2 h-4 w-4" /> Add New User
          </Button>
        </Link>
      </div>

      {/* --- STATUS COLOR LEGEND KEY --- */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-2 bg-white/60 border border-black/5 rounded-lg text-[11px] font-bold uppercase tracking-wider text-black/60">
        <span className="text-black/40 font-black">Status Indicator Key:</span>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-sm" />
          <span>Active</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-sm" />
          <span>Inactive</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-sm" />
          <span>Pending</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin h-8 w-8 text-black" />
        </div>
      ) : serviceUsers.length === 0 ? (
        <Card className="border-dashed border-black/20 bg-transparent py-20 text-center text-black/40 font-bold uppercase tracking-wider text-xs">
          No records found.
        </Card>
      ) : (
        <>
          {/* --- NESTED 3-TIER FOLDER VIEW --- */}
          {viewMode === "folder" && (
            <div className="space-y-6">
              
              {/* Folder Breadcrumb Toolbar */}
              <div className="flex items-center gap-2">
                {currentGovBody && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (currentProperty) {
                        setCurrentProperty(null);
                      } else {
                        setCurrentGovBody(null);
                      }
                    }}
                    className="flex items-center gap-2 border-black/20 text-black font-black text-xs uppercase hover:bg-black hover:text-[#FFFDD0] transition-colors"
                  >
                    <ArrowLeft size={14} /> Back
                  </Button>
                )}
                
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-black/40 ml-2">
                  <span className={!currentGovBody ? "text-black font-extrabold" : ""}>Root</span>
                  {currentGovBody && (
                    <>
                      <span>/</span>
                      <span className={!currentProperty ? "text-black font-extrabold" : ""}>{currentGovBody}</span>
                    </>
                  )}
                  {currentProperty && (
                    <>
                      <span>/</span>
                      <span className="text-black font-extrabold">{currentProperty}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8 pt-2">
                
                {/* LEVEL 1: Render Governing Bodies Folders */}
                {!currentGovBody && !currentProperty && (
                  Object.entries(groupedHierarchy).map(([govBody, propertiesObj]) => (
                    <div
                      key={govBody}
                      onClick={() => setCurrentGovBody(govBody)}
                      className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
                    >
                      <div className="relative">
                        <Folder className="h-20 w-24 text-black fill-black group-hover:fill-black transition-colors drop-shadow-sm" />
                      </div>
                      <p className="text-[11px] font-black uppercase text-center max-w-32.5 line-clamp-2 tracking-tight text-black">
                        {govBody}
                      </p>
                    </div>
                  ))
                )}

                {/* LEVEL 2: Render Properties Folders */}
                {currentGovBody && !currentProperty && (
                  Object.entries(groupedHierarchy[currentGovBody] || {}).map(([property, users]) => (
                    <div
                      key={property}
                      onClick={() => setCurrentProperty(property)}
                      className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
                    >
                      <div className="relative">
                        <Folder className="h-20 w-24 text-black fill-black group-hover:fill-black transition-colors drop-shadow-sm" />
                        <div className="absolute inset-0 flex items-center justify-center pt-2">
                          <span className="text-[10px] font-black text-black bg-[#FFFDD0] px-1.5 py-0.5 rounded-none border border-black/20 shadow-sm">
                            {users.length} Users
                          </span>
                        </div>
                      </div>
                      <p className="text-[11px] font-black uppercase text-center 
                      max-w-32.5 line-clamp-2 text-black">
                        {property}
                      </p>
                    </div>
                  ))
                )}

                {/* LEVEL 3: Render Specific Service Users */}
                {currentGovBody && currentProperty && (
                  (groupedHierarchy[currentGovBody]?.[currentProperty] || []).map((user) => (
                    <div
                      key={user.id}
                      className="group relative flex flex-col items-center gap-3 transition-transform hover:scale-105"
                    >
                      <div className="absolute top-0 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button variant="secondary" size="icon" className="h-7 w-7 rounded-full border border-black/20 shadow-sm bg-white hover:bg-gray-50">
                              <MoreVertical size={14} />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-36 p-1 bg-white border-black/10 shadow-xl" align="start">
                            <div className="flex flex-col">
                              <Button variant="ghost" className="justify-start text-[10px] font-black 
                              uppercase h-9 gap-2 text-black hover:bg-black/5" 
                              onClick={() => {
                                const params = new URLSearchParams();
                                if (viewMode) params.append("fromMode", viewMode);
                                if (currentGovBody) params.append("fromGov", currentGovBody);
                                if (currentProperty) params.append("fromProp", currentProperty);
                                
                                router.push(`/service-users/${user.id}?${params.toString()}`);
                              }}
                              >
                                <Eye size={14} /> View Profile
                              </Button>
                              <Button variant="ghost" className="justify-start text-[10px] font-black uppercase h-9 gap-2 text-black hover:bg-black/5" onClick={() => router.push(`/service-users/${user.id}/edit`)}>
                                <Edit size={14} /> Edit Details
                              </Button>
                              <Button
                                variant="ghost"
                                className="justify-start text-[10px] font-black uppercase h-9 gap-2 text-black hover:bg-black/5"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setUserToDelete(user);
                                }}
                              >
                                <Trash2 size={14} /> Delete
                              </Button>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </div>

                      {/* Folder Avatar UI Unit */}
                      <div
                        onClick={() => {
                          const params = new URLSearchParams();
                          if (viewMode) params.append("fromMode", viewMode);
                          if (currentGovBody) params.append("fromGov", currentGovBody);
                          if (currentProperty) params.append("fromProp", currentProperty);
                          
                          router.push(`/service-users/${user.id}?${params.toString()}`);
                        }}
                        className="cursor-pointer flex flex-col items-center gap-3 w-full"
                      >
                        <div className="h-20 w-24 relative bg-[#FFFDD0] rounded-none flex items-center justify-center border 
                        border-black/20 group-hover:border-black transition-all shadow-sm">
                          <div className="absolute -top-1.25 left-0 w-8 h-1.5 bg-[#FFFDD0] border-t border-l border-r border-black/20 group-hover:border-black" />
                          {user.profile_image_url ? (
                            <img src={user.profile_image_url} className="h-12 w-12 rounded-full object-cover border border-black/10 shadow-sm" alt="" />
                          ) : (
                            <div className="h-12 w-12 rounded-full bg-black text-[#FFFDD0] flex items-center justify-center 
                            font-bold text-xs shadow-sm border border-black/10">
                              {getInitials(user.service_user_name)}
                            </div>
                          )}
                          
                          {/* Mini dynamic colored indicator badge on folders */}
                          <div className={`absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full border border-white shadow-sm ${
                            user.status?.toLowerCase() === 'active' ? 'bg-emerald-500' : 
                            user.status?.toLowerCase() === 'inactive' ? 'bg-rose-500' : 'bg-amber-400'
                          }`} title={`Status: ${user.status || 'Active'}`} />
                        </div>
                        <p className="text-[10px] font-black uppercase text-center line-clamp-1 px-1 text-black">
                          {user.service_user_name}
                        </p>
                      </div>
                    </div>
                  ))
                )}

              </div>
            </div>
          )}

          {/* --- GRID VIEW --- */}
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {serviceUsers.map(u => <UserCard key={u.id} user={u} />)}
            </div>
          )}

          {/* --- LIST VIEW --- */}
          {viewMode === "list" && (
            <Card className="border-black/10 bg-[#FFFDD0] shadow-sm overflow-hidden rounded-none">
              <CardHeader className="border-b border-black/5">
                 <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
                   <UserCircle size={18} /> Service Directory
                 </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
           <Table>
             <TableHeader>
               <TableRow className="border-black/5 text-lg">
                 <TableHead className="text-black font-black">
                   Name
                 </TableHead>
                 <TableHead className="text-black font-black">
                   Total Documents
                 </TableHead>
                 <TableHead className="text-black font-black">
                   Property
                 </TableHead>
                 <TableHead className="text-black font-black">
                   Status
                 </TableHead>
                 <TableHead className="text-right text-black font-black">
                   Actions
                 </TableHead>
               </TableRow>
             </TableHeader>
             <TableBody>
               {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-20">
                    <Loader2 className="animate-spin mx-auto mb-2" />
                    <span className="text-xs text-gray-400">
                      Loading data...
                    </span>
                  </TableCell>
                </TableRow>
              ) : serviceUsers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-10 text-black/40 italic"
                  >
                    No records found.
                  </TableCell>
                </TableRow>
              ) : (
                serviceUsers.map((user) => (
                  <TableRow
                    key={user.id}
                    className="border-black/5 hover:bg-[#fdfbf7] transition-colors"
                  >
                    <TableCell
                      className="py-4 cursor-pointer group"
                      onClick={() => {
                        const params = new URLSearchParams();
                        if (viewMode) params.append("fromMode", viewMode);
                        if (currentGovBody) params.append("fromGov", currentGovBody);
                        if (currentProperty) params.append("fromProp", currentProperty);
                        
                        router.push(`/service-users/${user.id}?${params.toString()}`);
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full border border-black/5 overflow-hidden flex items-center 
                        justify-center bg-white shrink-0">
                          {user.profile_image_url ? (
                            <img
                              src={user.profile_image_url}
                              alt={user.service_user_name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.target.style.display = "none";
                                e.target.nextSibling.style.display = "flex";
                              }}
                            />
                          ) : null}

                          <div
                            className={`${user.profile_image_url ? "hidden" : "flex"} h-full w-full items-center
                            justify-center bg-black text-[#FFFDD0] text-xs font-bold`}
                          >
                            {getInitials(user.service_user_name)}
                          </div>
                        </div>

                        <div className="flex flex-col">
                          <span className="font-bold text-black uppercase tracking-tight leading-none mb-1">
                            {user.service_user_name}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="bg-gray-100 px-2.5 py-0.5 rounded-full text-xs font-medium text-gray-600">
                        {(user.about_file_path ? 1 : 0) +
                          (user.onboarding_documents?.length || 0) +
                          (user.additional_documents?.length || 0) +
                          (user.Independence_passport?.length || 0)}{" "}
                        files
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="bg-slate-50 font-medium"
                      >
                        {user.property_name || "Unassigned"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-[10px] font-black uppercase px-3 py-1 rounded-full border-none tracking-wider ${getStatusBadgeClass(user.status)}`}>
                        {user.status || "Unassigned" }
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() =>
                            router.push(`/service-users/${user.id}`)
                          }
                          className="hover:bg-black hover:text-[#fdfbf7]"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Link href={`/service-users/${user.id}/edit`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="hover:bg-black hover:text-[#fdfbf7]"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:bg-red-50"
                          onClick={() => setUserToDelete(user)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
             </TableBody>
           </Table>

                {/* Pagination Toolbar */}
                <div className="flex items-center justify-between px-6 py-4 border-t border border-black/10 bg-white">
                  <div className="text-xs font-bold text-black/50 uppercase tracking-wider">
                    Showing <strong>{(currentPage - 1) * itemsPerPage + 1}</strong> to{" "}
                    <strong>{Math.min(currentPage * itemsPerPage, totalCount)}</strong> of <strong>{totalCount}</strong> users
                  </div>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1 || loading}
                      className="h-8 text-xs border border-black/20 font-black uppercase tracking-widest text-black rounded-none"
                    >
                      Previous
                    </Button>
                    <span className="text-xs font-black text-black uppercase tracking-widest">
                      Page {currentPage} of {Math.ceil(totalCount / itemsPerPage) || 1}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage((prev) => prev + 1)}
                      disabled={currentPage >= Math.ceil(totalCount / itemsPerPage) || loading}
                      className="h-8 text-xs border border-black/20 font-black uppercase tracking-widest text-black rounded-none"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <AlertDialogContent className="bg-[#FFFDD0] border-black/20 rounded-none">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-black font-black uppercase tracking-wider text-sm flex items-center gap-2">
              <Trash2 size={18} /> Confirm Permanent Deletion
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="text-black/70 space-y-4">
                <p className="text-xs font-medium">This operation will permanently delete profile data for <strong>{userToDelete?.service_user_name}</strong> along with all system documentation attachments.</p>
                <div className="p-4 bg-white border border-black/10 rounded-none">
                  <p className="text-black text-xs font-black uppercase tracking-wider mb-2">
                    Type <span className="underline font-black">DELETE</span> to authorize:
                  </p>
                  <Input
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="Type DELETE"
                    className="border-black/20 focus:ring-black bg-white text-black font-black rounded-none text-center tracking-widest uppercase"
                  />
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="rounded-none font-black uppercase tracking-widest text-xs border-black/20" onClick={() => { setUserToDelete(null); setDeleteConfirmText(""); }}>
              Cancel
            </AlertDialogCancel>
            <Button variant="destructive" disabled={deleteConfirmText !== "DELETE" || isDeleting} onClick={confirmDelete} className="bg-black text-[#FFFDD0] hover:bg-black/80 rounded-none font-black uppercase tracking-widest text-xs">
              {isDeleting ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : "Confirm Action"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}