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
//   Check, // Added Check icon for copy feedback
// } from "lucide-react";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/ui/dialog";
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
//   const [copiedId, setCopiedId] = useState(null); // State for copy feedback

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

//   // Fetch logic stays the same...
//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       const { data: userData, error: userError } = await supabase
//         .from("service_user_intake")
//         .select("service_user_name")
//         .eq("id", id)
//         .single();

//       if (userError || !userData) {
//         setLoading(false);
//         return;
//       }
//       setUserName(userData.service_user_name);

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

//   const sortedAndFilteredLogs = useMemo(() => {
//     let result = [...logs];
//     if (searchTerm) {
//       result = result.filter(
//         (log) =>
//           log.support_worker_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           log.session_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
//           log.notes?.toLowerCase().includes(searchTerm.toLowerCase()),
//       );
//     }
//     result.sort((a, b) => {
//       if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === "asc" ? -1 : 1;
//       if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === "asc" ? 1 : -1;
//       return 0;
//     });
//     return result;
//   }, [logs, searchTerm, sortConfig]);

//   // Updated Copy Handler
//   const handleCopy = (log, e) => {
//     e.stopPropagation();
//     const textToCopy = `${new Date(log.session_date).toLocaleDateString()} - ${log.support_worker_name}: ${log.notes}`;
//     navigator.clipboard.writeText(textToCopy);
//     setCopiedId(log.id);
//     toast.success("Log details copied");
//     setTimeout(() => setCopiedId(null), 2000);
//   };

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
//         <PageBanner title="Resident Support Logs" subtitle={userName || "Loading..."} category="people" />

//         <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-4">
//           <button onClick={() => router.back()} className="flex items-center gap-2 font-black uppercase text-xs border-b-2 border-black pb-1 hover:opacity-70 transition-opacity">
//             <ChevronLeft size={16} /> Return to Folders
//           </button>
//           <div className="relative w-full md:w-72">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 opacity-40 text-black" />
//             <input
//               type="text"
//               placeholder="SEARCH LOGS..."
//               className="w-full bg-white border-2 border-black p-2 pl-10 font-bold text-xs uppercase outline-none"
//               onChange={(e) => setSearchTerm(e.target.value)}
//             />
//           </div>
//         </div>

//         <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//           <CardHeader className="border-b border-black/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
//             <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
//               <ClipboardList className="w-4 h-4" /> Session History
//             </CardTitle>
//             <Link href={`/service-users/${id}/add`}>
//               <Button variant="outline" className="border-black text-black hover:bg-black hover:text-[#FFFDD0] h-9 uppercase font-black text-[10px]">
//                 <Plus className="mr-2 h-4 w-4" /> Add Support Log
//               </Button>
//             </Link>
//           </CardHeader>

//           <CardContent className="pt-6">
//             {loading ? (
//               <div className="text-center py-20 font-black uppercase text-xs animate-pulse">Loading Logs...</div>
//             ) : sortedAndFilteredLogs.length > 0 ? (
//               <div className="overflow-hidden border border-[#e1dbd2] rounded-xl bg-white shadow-sm">
//                 <table className="w-full text-left text-sm border-collapse border border-[#e1dbd2]">
//                   <thead>
//                     <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">Edit</th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2] cursor-pointer hover:bg-[#ece6de]" onClick={toggleSortOrder}>
//                         Date {sortConfig.direction === "asc" ? "↑" : "↓"}
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">Staff</th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">Type</th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">Duration</th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">Notes</th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">Attachment</th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">Copy</th>
//                       <th className="py-4 px-4 text-right">Delete</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-[#e1dbd2]">
//                     {sortedAndFilteredLogs.map((log) => (
//                       <tr key={log.id} className="hover:bg-[#fdfbf9] transition-colors group cursor-pointer" onClick={() => setSelectedLog(log)}>
//                         <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
//                           <Button variant="ghost" size="icon" className="h-8 w-8 text-black" onClick={() => router.push(`/service-users/${id}/editSupport`)}>
//                             <Edit className="h-4 w-4" />
//                           </Button>
//                         </td>
//                         <td className="py-4 px-4 border-r border-[#e1dbd2] font-bold text-black whitespace-nowrap">
//                           {new Date(log.session_date).toLocaleDateString()}
//                         </td>
//                         <td className="py-4 px-4 border-r border-[#e1dbd2] text-black font-bold uppercase text-xs">
//                           {log.support_worker_name}
//                         </td>
//                         <td className="py-4 px-4 border-r border-[#e1dbd2]">
//                           <Badge variant="outline" className="text-[10px] uppercase border-black text-black bg-transparent font-black">
//                             {log.session_type}
//                           </Badge>
//                         </td>
//                         <td className="py-4 px-4 border-r border-[#e1dbd2] font-mono text-xs text-black font-bold">
//                           {log.duration}
//                         </td>
//                         <td className="py-4 px-4 border-r border-[#e1dbd2] text-xs text-black/60 max-w-40 truncate" title={log.notes}>
//                           {log.notes}
//                         </td>
//                         <td className="py-4 px-4 border-r border-[#e1dbd2]">
//                           {log.file_url ? (
//                             <div className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit">
//                               <FileText className="w-3 h-3" /> Linked
//                             </div>
//                           ) : (
//                             <span className="text-[10px] text-gray-400 italic">None</span>
//                           )}
//                         </td>
//                         {/* THE NEW COPY BUTTON CELL */}
//                         <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
//                           <Button
//                             variant="ghost"
//                             size="sm"
//                             className={`h-8 px-2 transition-all ${copiedId === log.id ? "text-foreground bg-accent" : "text-foreground hover:bg-accent"}`}
//                             onClick={(e) => handleCopy(log, e)}
//                           >
//                             {copiedId === log.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
//                             <span className="ml-1 text-[10px] font-black uppercase">{copiedId === log.id ? "Done" : "Copy"}</span>
//                           </Button>
//                         </td>
//                         <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
//                           <Button variant="ghost" size="icon" className="h-8 w-8 text-foreground hover:bg-accent" onClick={() => handleDeleteLog(log)}>
//                             <Trash2 className="h-4 w-4" />
//                           </Button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             ) : (
//               <div className="text-center py-20 bg-white border border-black rounded-xl">
//                 <FileClock size={40} className="mx-auto opacity-10 mb-4" />
//                 <p className="font-black uppercase text-xs opacity-40">No logs found</p>
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       </div>

//       {/* Delete Dialog and Detail Dialog remain with your logic, but I've updated the notes copy button in the dialog to match the style */}
//       <Dialog open={!!logToDelete} onOpenChange={(open) => !open && setLogToDelete(null)}>
//         <DialogContent>
//           <DialogHeader><DialogTitle className="font-serif text-foreground tracking-tight flex items-center gap-2"><ShieldAlert /> Confirm deletion</DialogTitle></DialogHeader>
//           <div className="space-y-4 py-4">
//             <p className="text-sm">Type <span className="font-medium text-foreground">DELETE</span> to confirm.</p>
//             <Input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} placeholder="DELETE" />
//             <div className="flex gap-2">
//               <Button variant="outline" className="flex-1" onClick={() => setLogToDelete(null)}>Cancel</Button>
//               <Button variant="destructive" className="flex-1" disabled={deleteConfirmText !== "DELETE" || isDeleting} onClick={confirmDelete}>
//                 {isDeleting ? "Deleting..." : "Delete"}
//               </Button>
//             </div>
//           </div>
//         </DialogContent>
//       </Dialog>

//       <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
//         <DialogContent className="sm:max-w-125 border-[#e1dbd2] rounded-xl flex flex-col max-h-[90vh]">
//           <DialogHeader className="border-b border-[#f7f2e9] pb-4">
//             <DialogTitle className="text-black flex items-center gap-2"><ClipboardList className="h-5 w-5" /> Support Log Details</DialogTitle>
//           </DialogHeader>
//           <div className="py-6 space-y-6 overflow-y-auto flex-1 pr-2">
//             {selectedLog && (
//               <>
//                 <div className="grid grid-cols-2 gap-4">
//                   <div><Label className="text-[10px] font-black uppercase text-gray-400">Date</Label><p className="text-sm font-bold text-black">{new Date(selectedLog.session_date).toLocaleDateString()}</p></div>
//                   <div><Label className="text-[10px] font-black uppercase text-gray-400">Staff</Label><p className="text-sm font-bold text-black uppercase">{selectedLog.support_worker_name}</p></div>
//                 </div>
//                 <div className="bg-[#f9f7f4] border border-[#e1dbd2] p-4 rounded-lg">
//                   <div className="flex justify-between items-center mb-2">
//                     <Label className="text-[10px] font-black uppercase text-gray-400 block">Notes</Label>
//                     <button onClick={(e) => handleCopy(selectedLog, e)} className="flex items-center gap-1 text-[10px] font-black text-black hover:opacity-70 transition-opacity uppercase">
//                       {copiedId === selectedLog.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />} Copy
//                     </button>
//                   </div>
//                   <p className="text-sm text-gray-700 leading-relaxed italic whitespace-pre-wrap">{selectedLog.notes || "No notes provided."}</p>
//                 </div>
//               </>
//             )}
//           </div>
//           <DialogFooter className="border-t border-[#f7f2e9] pt-4"><Button variant="outline" onClick={() => setSelectedLog(null)} className="w-full">Close Record</Button></DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }



"use client";

import React, { useState, useEffect, use } from "react";
import { createClient } from "@supabase/supabase-js";
import { ClipboardList, Calendar, Lock, ShieldAlert, FileText, User } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function DynamicSecureSupportLogs({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const id = params.id;

  // Security Auth State
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Business Content State
  const [userName, setUserName] = useState("");
  const [logs, setLogs] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session && id) {
      fetchLogsData();
    }
  }, [session, id]);

  async function fetchLogsData() {
    try {
      setLoadingData(true);
      setDataError("");

      const { data: userData, error: userError } = await supabase
        .from("service_user_intake")
        .select("service_user_name")
        .eq("id", id)
        .single();

      if (userError || !userData) throw new Error("Service User target parameters missing or expired.");
      setUserName(userData.service_user_name);

      const { data: logData, error: logError } = await supabase
        .from("support_logs")
        .select("*")
        .eq("service_user_name", userData.service_user_name)
        .order("session_date", { ascending: false });

      if (logError) throw logError;
      setLogs(logData || []);
    } catch (err) {
      console.error(err);
      setDataError(err.message || "Failed to load rows from support logs table.");
    } finally {
      setLoadingData(false);
    }
  }

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    if (error) setAuthError(error.message);
  };

  if (authLoading) return <div className="min-h-screen bg-[#FFFDD0] flex items-center justify-center font-mono text-xs text-black/50">Processing Encryption Tokens...</div>;

  // --- RENDER LOCK ENTRY SCREEN IF UNAUTHENTICATED ---
  if (!session) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex flex-col items-center justify-center p-6 text-black">
        <div className="w-full max-w-sm bg-[#FFFDD0] border border-black/10 rounded-lg p-8 shadow-sm">
          <div className="text-center mb-6 space-y-1">
            <Lock className="w-8 h-8 mx-auto text-[#123d2b]" />
            <h1 className="text-xl font-serif font-bold text-[#123d2b]">Secure Client Portal</h1>
            <p className="text-xs text-black/50">Please authenticate to review the Support Case Logs.</p>
          </div>
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider mb-1">Email</label>
              <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="w-full p-2.5 bg-[#f5f0e6] border border-black/20 rounded text-xs outline-none" placeholder="staff@kenleygroup.com" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider mb-1">Password</label>
              <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="w-full p-2.5 bg-[#f5f0e6] border border-black/20 rounded text-xs outline-none" />
            </div>
            {authError && <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded">⚠️ {authError}</p>}
            <button type="submit" className="w-full bg-black text-[#FFFDD0] py-2.5 rounded font-bold text-xs uppercase tracking-widest">Verify & Authorize Link</button>
          </form>
        </div>
      </div>
    );
  }

  if (loadingData) return <div className="min-h-screen bg-[#FFFDD0] flex items-center justify-center font-mono text-xs text-black/50">Decrypting Support Records...</div>;

  if (dataError) {
    return (
      <div className="min-h-screen bg-[#FFFDD0] flex items-center justify-center p-6 text-black">
        <div className="border border-black p-6 rounded-lg max-w-md text-center bg-white space-y-3">
          <ShieldAlert className="w-8 h-8 mx-auto text-red-600" />
          <h2 className="text-xs uppercase font-black">Row Clearance Exception</h2>
          <p className="text-xs opacity-60">{dataError}</p>
          <Button onClick={() => supabase.auth.signOut()} className="bg-black text-[#FFFDD0] rounded-none uppercase text-xs font-black">Sign Out</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDD0] p-8 text-black font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-center border-b border-black pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-black/40">Secure Archive Database</span>
            <h1 className="text-2xl font-black uppercase tracking-tight">{userName || "Resident Logs"}</h1>
          </div>
          <Button onClick={() => supabase.auth.signOut()} variant="outline" className="border-black font-black uppercase text-xs rounded-none h-9">Lock Session</Button>
        </div>

        <Card className="border border-black bg-white rounded-none shadow-none">
          <CardHeader className="border-b border-black bg-[#f9f7f4]">
            <CardTitle className="text-xs font-black uppercase flex items-center gap-2"><ClipboardList className="w-4 h-4" /> Session Log Registry</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#f2eee7] border-b border-black text-[10px] font-black uppercase tracking-wider">
                    <th className="p-3 border-r border-black">Date</th>
                    <th className="p-3 border-r border-black">Worker Name</th>
                    <th className="p-3 border-r border-black">Session Type</th>
                    <th className="p-3">Case Notes Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-black/2">
                      <td className="p-3 border-r border-black/10 font-bold whitespace-nowrap">{new Date(log.session_date).toLocaleDateString()}</td>
                      <td className="p-3 border-r border-black/10 uppercase font-bold">{log.support_worker_name}</td>
                      <td className="p-3 border-r border-black/10"><Badge variant="outline" className="border-black rounded-none uppercase text-[9px] font-black">{log.session_type}</Badge></td>
                      <td className="p-3 text-black/70 italic max-w-sm truncate" title={log.notes}>{log.notes}</td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr><td colSpan={4} className="p-8 text-center text-black/40 uppercase font-bold">No verified entries exist for this profile.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}