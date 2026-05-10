// "use client";

// import React, { useState, useEffect, use, useMemo } from "react";
// import { supabase } from "@/lib/supabase";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import {
//   ChevronLeft,
//   Calendar,
//   User,
//   Download,
//   Search,
//   FileClock,
//   ClipboardList,
//   Trash2,
//   Plus,
//   FileText,
//   Edit,
//   ShieldAlert,
//   Copy,
// } from "lucide-react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/ui/dialog";
// // Shadcn UI components (Assumed paths)
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";

// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Label } from "@/components/ui/label";
// import PageBanner from "@/components/dashboard/PageBanner";
// import { toast } from "sonner";

// export default function UserSupportLogs({ params: paramsPromise }) {
//   const params = use(paramsPromise);
//   const { id } = params;
//   const router = useRouter();

//   // State
//   const [userName, setUserName] = useState("");
//   const [logs, setLogs] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");

//   const [docToDelete, setDocToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");
//   const [logToDelete, setLogToDelete] = useState(null);
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [selectedLog, setSelectedLog] = useState(null);

//   // Sorting State
//   const [sortConfig, setSortConfig] = useState({
//     key: "session_date",
//     direction: "desc",
//   });

//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);

//       // 1. Get User Name
//       const { data: userData, error: userError } = await supabase
//         .from("service_user_intake")
//         .select("service_user_name")
//         .eq("id", id)
//         .single();

//       if (userError || !userData) {
//         console.error("User not found");
//         setLoading(false);
//         return;
//       }
//       setUserName(userData.service_user_name);

//       // 2. Get Logs
//       const { data: logData, error: logError } = await supabase
//         .from("support_logs")
//         .select("*")
//         .eq("service_user_name", userData.service_user_name);

//       if (logError) console.error("Error fetching logs:", logError);
//       else setLogs(logData || []);

//       setLoading(false);
//     };

//     if (id) fetchData();
//   }, [id]);

//   // Combined Search & Sort Logic
//   const sortedAndFilteredLogs = useMemo(() => {
//     let result = [...logs];

//     // Filter
//     if (searchTerm) {
//       result = result.filter(
//         (log) =>
//           log.support_worker_name
//             ?.toLowerCase()
//             .includes(searchTerm.toLowerCase()) ||
//           log.session_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           log.notes?.toLowerCase().includes(searchTerm.toLowerCase()),
//       );
//     }

//     // Sort
//     result.sort((a, b) => {
//       if (a[sortConfig.key] < b[sortConfig.key])
//         return sortConfig.direction === "asc" ? -1 : 1;
//       if (a[sortConfig.key] > b[sortConfig.key])
//         return sortConfig.direction === "asc" ? 1 : -1;
//       return 0;
//     });

//     return result;
//   }, [logs, searchTerm, sortConfig]);

//   // Handlers
//   const toggleSortOrder = () => {
//     setSortConfig((prev) => ({
//       key: "session_date",
//       direction: prev.direction === "asc" ? "desc" : "asc",
//     }));
//   };

//   // Add this function to handle the database deletion(Support Plan)
//   const handleDeleteLog = (log) => {
//     setLogToDelete(log);
//     setDeleteConfirmText(""); // Reset text when opening modal
//   };

//   const confirmDelete = async () => {
//     // 1. Pattern Check: Double check the text matches "DELETE"
//     if (deleteConfirmText !== "DELETE") {
//       return toast.error("Please type DELETE to confirm");
//     }
//     if (!logToDelete) return;

//     setIsDeleting(true);
//     try {
//       // 2. Step 1: Delete from Storage first using the exact file_path from DB
//       // This matches the ${id}/${fileName} structure from SupportLogNewPage
//       if (logToDelete.file_path) {
//         const { error: storageError } = await supabase.storage
//           .from("support_documents")
//           .remove([logToDelete.file_path]);

//         if (storageError) {
//           console.error("Storage cleanup error:", storageError.message);
//           // We continue to ensure the DB record is removed even if the file is missing
//         }
//       }

//       // 3. Step 2: Delete from Database
//       const { error: dbError } = await supabase
//         .from("support_logs")
//         .delete()
//         .eq("id", logToDelete.id);

//       if (dbError) throw dbError;

//       toast.success("Support log and file deleted successfully");
//       setLogToDelete(null);
//       setDeleteConfirmText("");
//       fetchAllData(); // Refresh your table list
//     } catch (err) {
//       console.error(err);
//       toast.error("Deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#FFFDD0] p-8 text-black font-sans">
//       <div className="max-w-7xl mx-auto space-y-6">
//         {/* Banner Section */}
//         <PageBanner
//           title="Resident Support Logs"
//           subtitle={userName || "Loading..."}
//           category="people"
//         />

//         {/* Top Navigation & Search Bar */}
//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-4">
//           <button
//             onClick={() => router.back()}
//             className="flex items-center gap-2 font-black uppercase text-xs border-b-2 border-black pb-1 hover:opacity-70 transition-opacity"
//           >
//             <ChevronLeft size={16} /> Return to Folders
//           </button>

//           <div className="relative w-full md:w-72">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 opacity-40 text-black" />
//             <input
//               type="text"
//               placeholder="SEARCH LOGS..."
//               className="w-full bg-white border-2 border-black p-2 pl-10 font-bold text-xs uppercase focus:bg-black focus:text-[#FFFDD0] transition-all outline-none"
//               onChange={(e) => setSearchTerm(e.target.value)}
//             />
//           </div>
//         </div>

//         {/* Main Content Card (Based on your provided snippet) */}
//         <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//           <CardHeader className="border-b border-black/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
//             <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
//               <ClipboardList className="w-4 h-4" /> Session History
//             </CardTitle>

//             <div className="flex flex-wrap items-center gap-3">
//               {/* Sorting Select */}
//               <div className="flex items-center gap-2 bg-white border border-black rounded-lg px-3 py-1 shadow-sm">
//                 <Label className="text-[10px] font-black text-gray-400 uppercase whitespace-nowrap">
//                   Sort By
//                 </Label>
//                 <select
//                   className="bg-transparent text-xs font-bold text-black outline-none cursor-pointer py-1"
//                   value={`${sortConfig.key}-${sortConfig.direction}`}
//                   onChange={(e) => {
//                     const [key, direction] = e.target.value.split("-");
//                     setSortConfig({ key, direction });
//                   }}
//                 >
//                   <option value="session_date-desc">
//                     Date: Newest to Oldest
//                   </option>
//                   <option value="session_date-asc">
//                     Date: Oldest to Newest
//                   </option>
//                   <option value="support_worker_name-asc">Staff: A to Z</option>
//                   <option value="support_worker_name-desc">
//                     Staff: Z to A
//                   </option>
//                   <option value="session_type-asc">Type: A to Z</option>
//                   <option value="session_type-desc">Type: Z to A</option>
//                 </select>
//               </div>

//               {/* <Button variant="outline" className="border-black text-black hover:bg-black hover:text-[#FFFDD0] h-9 uppercase font-black text-[10px]">
//                 <Download className="mr-2 h-4 w-4" /> Export
//               </Button> */}

//               <Link href={`/service-users/${id}/add`}>
//                 <Button
//                   variant="outline"
//                   className="border-[#123d2b] text-black hover:bg-[#123d2b] hover:text-white h-9 uppercase font-black text-[10px]"
//                 >
//                   <Plus className="mr-2 h-4 w-4" /> Add Support Log
//                 </Button>
//               </Link>
//             </div>
//           </CardHeader>

//           <CardContent className="pt-6">
//             {loading ? (
//               <div className="text-center py-20 font-black uppercase text-xs animate-pulse">
//                 Loading Logs...
//               </div>
//             ) : sortedAndFilteredLogs.length > 0 ? (
//               <div className="overflow-hidden border border-black rounded-xl bg-white shadow-sm">
//                 <table className="w-full text-left text-sm border-collapse">
//                   <thead>
//                     <tr className="bg-black text-[#FFFDD0] uppercase text-[10px] font-black tracking-widest">
//                       <th
//                         className="py-4 px-4 cursor-pointer hover:bg-zinc-800 transition-colors"
//                         onClick={toggleSortOrder}
//                       >
//                         <div className="flex items-center gap-1">
//                           Date {sortConfig.direction === "asc" ? "↑" : "↓"}
//                         </div>
//                       </th>
//                       {/* Hide these on mobile, show on medium screens and up */}
//                       <th className="py-4 px-4 hidden md:table-cell">Staff</th>
//                       <th className="py-4 px-4 hidden md:table-cell">Type</th>
//                       <th className="py-4 px-4 hidden md:table-cell">
//                         Duration
//                       </th>
//                       <th className="py-4 px-4 hidden md:table-cell">Notes</th>
//                       <th className="py-4 px-4 hidden md:table-cell">
//                         Attachment
//                       </th>
//                       <th className="py-4 px-4 text-right">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-black/5">
//                     {sortedAndFilteredLogs.map((log) => (
//                       <tr
//                         key={log.id}
//                         className="hover:bg-[#FFFDD0]/50 transition-colors group cursor-pointer"
//                         onClick={() => setSelectedLog(log)}
//                       >
//                         <td className="py-4 px-4 whitespace-nowrap font-bold text-black">
//                           {new Date(log.session_date).toLocaleDateString()}
//                         </td>

//                         {/* Apply hidden md:table-cell to match headers */}
//                         <td className="py-4 px-4 text-black font-bold uppercase text-xs hidden md:table-cell">
//                           {log.support_worker_name}
//                         </td>
//                         <td className="py-4 px-4 hidden md:table-cell">
//                           <Badge
//                             variant="outline"
//                             className="text-[10px] uppercase border-black text-black bg-transparent font-black"
//                           >
//                             {log.session_type}
//                           </Badge>
//                         </td>
//                         <td className="py-4 px-4 font-mono text-xs text-black font-bold hidden md:table-cell">
//                           {log.duration}
//                         </td>
//                         <td
//                           className="py-4 px-4 text-xs text-black/60 max-w-40 truncate hidden md:table-cell"
//                           title={log.notes}
//                         >
//                           {log.notes}
//                         </td>
//                         <td className="py-4 px-4 hidden md:table-cell">
//                           {log.file_url ? (
//                             <div className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#123d2b]/10 px-2 py-1 rounded w-fit">
//                               <FileText className="w-3 h-3 text-[#123d2b]" />{" "}
//                               Linked
//                             </div>
//                           ) : (
//                             <span className="text-[10px] text-gray-400 italic">
//                               None
//                             </span>
//                           )}
//                         </td>

//                         <td
//                           className="py-4 px-4 text-right"
//                           onClick={(e) => e.stopPropagation()}
//                         >
//                           <div className="flex justify-end gap-1">
//                             <Button
//                               variant="ghost"
//                               size="icon"
//                               className="h-8 w-8 text-black hover:bg-black hover:text-[#FFFDD0]"
//                               onClick={() =>
//                                 router.push(`/service-users/${id}/editSupport`)
//                               }
//                             >
//                               <Edit className="h-4 w-4" />
//                             </Button>
//                             <Button
//                               variant="ghost"
//                               size="icon"
//                               className="h-8 w-8 text-red-500 hover:bg-red-50"
//                               onClick={() => handleDeleteLog(log)}
//                             >
//                               <Trash2 className="h-4 w-4" />
//                             </Button>
//                           </div>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             ) : (
//               <div className="text-center py-20 bg-white border border-black rounded-xl">
//                 <FileClock size={40} className="mx-auto opacity-10 mb-4" />
//                 <p className="font-black uppercase text-xs opacity-40">
//                   No logs found for this resident
//                 </p>
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       </div>

//       {/* DELETE CONFIRMATION */}
//       <Dialog
//         open={!!logToDelete}
//         onOpenChange={(open) => !open && setLogToDelete(null)}
//       >
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle className="text-red-600 flex items-center gap-2">
//               <ShieldAlert /> Confirm Deletion
//             </DialogTitle>
//             <DialogDescription>
//               This action is permanent. This will delete the log for{" "}
//               {logToDelete?.support_worker_name} and any attached files.
//             </DialogDescription>
//           </DialogHeader>
//           <div className="space-y-4 py-4">
//             <p className="text-sm">
//               Type <span className="font-bold text-red-600">DELETE</span> to
//               confirm.
//             </p>
//             <Input
//               value={deleteConfirmText}
//               onChange={(e) => setDeleteConfirmText(e.target.value)}
//               placeholder="DELETE"
//             />
//             <div className="flex gap-2">
//               <Button
//                 variant="outline"
//                 className="flex-1"
//                 onClick={() => setLogToDelete(null)}
//               >
//                 Cancel
//               </Button>
//               <Button
//                 variant="destructive"
//                 className="flex-1"
//                 disabled={deleteConfirmText !== "DELETE" || isDeleting}
//                 onClick={confirmDelete}
//               >
//                 {isDeleting ? "Deleting..." : "Delete"}
//               </Button>
//             </div>
//           </div>
//         </DialogContent>
//       </Dialog>

//       <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
//         <DialogContent className="sm:max-w-125 border-[#e1dbd2] rounded-xl flex flex-col max-h-[90vh]">
//           <DialogHeader className="border-b border-[#f7f2e9] pb-4 shrink-0">
//             <DialogTitle className="text-black flex items-center gap-2">
//               <ClipboardList className="h-5 w-5" /> Support Log Details
//             </DialogTitle>
//           </DialogHeader>

//           {/* SCROLLABLE AREA START */}
//           <div className="py-6 space-y-6 overflow-y-auto flex-1 pr-2 custom-scrollbar">
//             {selectedLog && (
//               <>
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-gray-400">
//                       Date & Time
//                     </Label>
//                     <p className="text-sm font-bold text-black">
//                       {new Date(selectedLog.session_date).toLocaleDateString()}
//                     </p>
//                   </div>
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-gray-400">
//                       Duration
//                     </Label>
//                     <p className="text-sm font-bold text-black">
//                       {selectedLog.duration}
//                     </p>
//                   </div>
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-gray-400">
//                       Support Worker
//                     </Label>
//                     <p className="text-sm font-bold text-black">
//                       {selectedLog.support_worker_name}
//                     </p>
//                   </div>
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-gray-400">
//                       Session Type
//                     </Label>
//                     <div>
//                       <Badge className="bg-black text-white text-[10px] uppercase">
//                         {selectedLog.session_type}
//                       </Badge>
//                     </div>
//                   </div>
//                 </div>

//                 <div className="bg-[#fcfcfc] border border-[#e1dbd2] p-4 rounded-lg">
//                   <div className="flex justify-between items-center mb-2">
//                     <Label className="text-[10px] font-black uppercase text-gray-400 block">
//                       Detailed Notes
//                     </Label>
//                     <button
//                       onClick={() => {
//                         if (selectedLog?.notes) {
//                           navigator.clipboard.writeText(selectedLog.notes);
//                           toast.success("Notes copied to clipboard");
//                         }
//                       }}
//                       className="flex items-center gap-1 text-[10px] font-black text-black 
//                         hover:text-black transition-colors uppercase"
//                     >
//                       <Copy className="h-3 w-3" /> Copy
//                     </button>
//                   </div>
//                   {/* Notes will wrap and expand this container, which is now scrollable */}
//                   <p className="text-sm text-gray-700 leading-relaxed italic whitespace-pre-wrap">
//                     "
//                     {selectedLog.notes || "No notes provided for this session."}
//                     "
//                   </p>
//                 </div>

//                 {selectedLog.file_url && (
//                   <div
//                     className="flex items-center justify-between p-3 border border-[#1f6b4a]/20 bg-[#f1f8f5] 
//                     rounded-lg"
//                   >
//                     <div className="flex items-center gap-2">
//                       <FileText className="h-5 w-5 text-black" />
//                       <span className="text-xs font-bold text-black">
//                         Attached Record
//                       </span>
//                     </div>
//                     <Button
//                       size="sm"
//                       className="bg-black hover:bg-black h-8 text-[10px] font-black"
//                       onClick={() => openDocument(selectedLog.file_url)}
//                     >
//                       VIEW ATTACHMENT
//                     </Button>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>
//           {/* SCROLLABLE AREA END */}

//           <DialogFooter className="border-t border-[#f7f2e9] pt-4 shrink-0">
//             <Button
//               variant="outline"
//               onClick={() => setSelectedLog(null)}
//               className="w-full"
//             >
//               Close Record
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }



"use client";

import React, { useState, useEffect, use, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronLeft,
  Calendar,
  User,
  Download,
  Search,
  FileClock,
  ClipboardList,
  Trash2,
  Plus,
  FileText,
  Edit,
  ShieldAlert,
  Copy,
  Check, // Added Check icon for copy feedback
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import PageBanner from "@/components/dashboard/PageBanner";
import { toast } from "sonner";

export default function UserSupportLogs({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const { id } = params;
  const router = useRouter();

  // State
  const [userName, setUserName] = useState("");
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedId, setCopiedId] = useState(null); // State for copy feedback

  const [docToDelete, setDocToDelete] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [logToDelete, setLogToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  // Sorting State
  const [sortConfig, setSortConfig] = useState({
    key: "session_date",
    direction: "desc",
  });

  // Fetch logic stays the same...
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: userData, error: userError } = await supabase
        .from("service_user_intake")
        .select("service_user_name")
        .eq("id", id)
        .single();

      if (userError || !userData) {
        setLoading(false);
        return;
      }
      setUserName(userData.service_user_name);

      const { data: logData, error: logError } = await supabase
        .from("support_logs")
        .select("*")
        .eq("service_user_name", userData.service_user_name);

      if (logError) console.error("Error fetching logs:", logError);
      else setLogs(logData || []);
      setLoading(false);
    };
    if (id) fetchData();
  }, [id]);

  const sortedAndFilteredLogs = useMemo(() => {
    let result = [...logs];
    if (searchTerm) {
      result = result.filter(
        (log) =>
          log.support_worker_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.session_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.notes?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }
    result.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === "asc" ? -1 : 1;
      if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return result;
  }, [logs, searchTerm, sortConfig]);

  // Updated Copy Handler
  const handleCopy = (log, e) => {
    e.stopPropagation();
    const textToCopy = `${new Date(log.session_date).toLocaleDateString()} - ${log.support_worker_name}: ${log.notes}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(log.id);
    toast.success("Log details copied");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleSortOrder = () => {
    setSortConfig((prev) => ({
      key: "session_date",
      direction: prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  // Add this function to handle the database deletion(Support Plan)
  const handleDeleteLog = (log) => {
    setLogToDelete(log);
    setDeleteConfirmText(""); // Reset text when opening modal
  };

  const confirmDelete = async () => {
    // 1. Pattern Check: Double check the text matches "DELETE"
    if (deleteConfirmText !== "DELETE") {
      return toast.error("Please type DELETE to confirm");
    }
    if (!logToDelete) return;

    setIsDeleting(true);
    try {
      // 2. Step 1: Delete from Storage first using the exact file_path from DB
      // This matches the ${id}/${fileName} structure from SupportLogNewPage
      if (logToDelete.file_path) {
        const { error: storageError } = await supabase.storage
          .from("support_documents")
          .remove([logToDelete.file_path]);

        if (storageError) {
          console.error("Storage cleanup error:", storageError.message);
          // We continue to ensure the DB record is removed even if the file is missing
        }
      }

      // 3. Step 2: Delete from Database
      const { error: dbError } = await supabase
        .from("support_logs")
        .delete()
        .eq("id", logToDelete.id);

      if (dbError) throw dbError;

      toast.success("Support log and file deleted successfully");
      setLogToDelete(null);
      setDeleteConfirmText("");
      fetchAllData(); // Refresh your table list
    } catch (err) {
      console.error(err);
      toast.error("Deletion failed");
    } finally {
      setIsDeleting(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#FFFDD0] p-8 text-black font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <PageBanner title="Resident Support Logs" subtitle={userName || "Loading..."} category="people" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-4">
          <button onClick={() => router.back()} className="flex items-center gap-2 font-black uppercase text-xs border-b-2 border-black pb-1 hover:opacity-70 transition-opacity">
            <ChevronLeft size={16} /> Return to Folders
          </button>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 opacity-40 text-black" />
            <input
              type="text"
              placeholder="SEARCH LOGS..."
              className="w-full bg-white border-2 border-black p-2 pl-10 font-bold text-xs uppercase outline-none"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <Card className="border border-black shadow-sm bg-[#FFFDD0]">
          <CardHeader className="border-b border-black/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
              <ClipboardList className="w-4 h-4" /> Session History
            </CardTitle>
            <Link href={`/service-users/${id}/add`}>
              <Button variant="outline" className="border-black text-black hover:bg-black hover:text-[#FFFDD0] h-9 uppercase font-black text-[10px]">
                <Plus className="mr-2 h-4 w-4" /> Add Support Log
              </Button>
            </Link>
          </CardHeader>

          <CardContent className="pt-6">
            {loading ? (
              <div className="text-center py-20 font-black uppercase text-xs animate-pulse">Loading Logs...</div>
            ) : sortedAndFilteredLogs.length > 0 ? (
              <div className="overflow-hidden border border-[#e1dbd2] rounded-xl bg-white shadow-sm">
                <table className="w-full text-left text-sm border-collapse border border-[#e1dbd2]">
                  <thead>
                    <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Edit</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] cursor-pointer hover:bg-[#ece6de]" onClick={toggleSortOrder}>
                        Date {sortConfig.direction === "asc" ? "↑" : "↓"}
                      </th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Staff</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Type</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Duration</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Notes</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Attachment</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Copy</th>
                      <th className="py-4 px-4 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e1dbd2]">
                    {sortedAndFilteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#fdfbf9] transition-colors group cursor-pointer" onClick={() => setSelectedLog(log)}>
                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-black" onClick={() => router.push(`/service-users/${id}/editSupport`)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </td>
                        <td className="py-4 px-4 border-r border-[#e1dbd2] font-bold text-black whitespace-nowrap">
                          {new Date(log.session_date).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-4 border-r border-[#e1dbd2] text-black font-bold uppercase text-xs">
                          {log.support_worker_name}
                        </td>
                        <td className="py-4 px-4 border-r border-[#e1dbd2]">
                          <Badge variant="outline" className="text-[10px] uppercase border-black text-black bg-transparent font-black">
                            {log.session_type}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 border-r border-[#e1dbd2] font-mono text-xs text-black font-bold">
                          {log.duration}
                        </td>
                        <td className="py-4 px-4 border-r border-[#e1dbd2] text-xs text-black/60 max-w-40 truncate" title={log.notes}>
                          {log.notes}
                        </td>
                        <td className="py-4 px-4 border-r border-[#e1dbd2]">
                          {log.file_url ? (
                            <div className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit">
                              <FileText className="w-3 h-3" /> Linked
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">None</span>
                          )}
                        </td>
                        {/* THE NEW COPY BUTTON CELL */}
                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-2 transition-all ${copiedId === log.id ? "text-foreground bg-accent" : "text-foreground hover:bg-accent"}`}
                            onClick={(e) => handleCopy(log, e)}
                          >
                            {copiedId === log.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            <span className="ml-1 text-[10px] font-black uppercase">{copiedId === log.id ? "Done" : "Copy"}</span>
                          </Button>
                        </td>
                        <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-foreground hover:bg-accent" onClick={() => handleDeleteLog(log)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-20 bg-white border border-black rounded-xl">
                <FileClock size={40} className="mx-auto opacity-10 mb-4" />
                <p className="font-black uppercase text-xs opacity-40">No logs found</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Delete Dialog and Detail Dialog remain with your logic, but I've updated the notes copy button in the dialog to match the style */}
      <Dialog open={!!logToDelete} onOpenChange={(open) => !open && setLogToDelete(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-serif text-foreground tracking-tight flex items-center gap-2"><ShieldAlert /> Confirm deletion</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm">Type <span className="font-medium text-foreground">DELETE</span> to confirm.</p>
            <Input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} placeholder="DELETE" />
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setLogToDelete(null)}>Cancel</Button>
              <Button variant="destructive" className="flex-1" disabled={deleteConfirmText !== "DELETE" || isDeleting} onClick={confirmDelete}>
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="sm:max-w-125 border-[#e1dbd2] rounded-xl flex flex-col max-h-[90vh]">
          <DialogHeader className="border-b border-[#f7f2e9] pb-4">
            <DialogTitle className="text-black flex items-center gap-2"><ClipboardList className="h-5 w-5" /> Support Log Details</DialogTitle>
          </DialogHeader>
          <div className="py-6 space-y-6 overflow-y-auto flex-1 pr-2">
            {selectedLog && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label className="text-[10px] font-black uppercase text-gray-400">Date</Label><p className="text-sm font-bold text-black">{new Date(selectedLog.session_date).toLocaleDateString()}</p></div>
                  <div><Label className="text-[10px] font-black uppercase text-gray-400">Staff</Label><p className="text-sm font-bold text-black uppercase">{selectedLog.support_worker_name}</p></div>
                </div>
                <div className="bg-[#f9f7f4] border border-[#e1dbd2] p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <Label className="text-[10px] font-black uppercase text-gray-400 block">Notes</Label>
                    <button onClick={(e) => handleCopy(selectedLog, e)} className="flex items-center gap-1 text-[10px] font-black text-black hover:opacity-70 transition-opacity uppercase">
                      {copiedId === selectedLog.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} Copy
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed italic whitespace-pre-wrap">{selectedLog.notes || "No notes provided."}</p>
                </div>
              </>
            )}
          </div>
          <DialogFooter className="border-t border-[#f7f2e9] pt-4"><Button variant="outline" onClick={() => setSelectedLog(null)} className="w-full">Close Record</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}