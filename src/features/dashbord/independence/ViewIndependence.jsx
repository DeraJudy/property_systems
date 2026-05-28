// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { useRouter, useParams } from "next/navigation";
// import {
//   ArrowLeft,
//   User,
//   FileText,
//   Video,
//   ExternalLink,
//   Loader2,
//   Paperclip,
//   Signature,
//   Edit,
//   Check,
//   X,
//   Eye,
//   Download,
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { Button } from "@/components/ui/button";
// import { Separator } from "@/components/ui/separator";
// import { Badge } from "@/components/ui/badge";
// import Link from "next/link";
// import { toast } from "sonner";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { motion, AnimatePresence } from "framer-motion";

// const supabase = createClient();

// export default function ViewIndependence() {
//   const router = useRouter();
//   const { id, sessionId } = useParams();

//   const [log, setLog] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // Edit Mode States
//   const [isEditing, setIsEditing] = useState(false);
//   const [editedServiceUserNotes, setEditedServiceUserNotes] = useState("");
//   const [editedStaffNotes, setEditedStaffNotes] = useState("");
//   const [isSaving, setIsSaving] = useState(false);

//   // Modal Preview State
//   const [activePreview, setActivePreview] = useState(null); // { url: string, type: string, name: string }

//   // Refs for signatures if signature-pad functionality is attached
//   const userSigRef = useRef(null);
//   const workerSigRef = useRef(null);

//   useEffect(() => {
//     async function fetchLog() {
//       try {
//         setLoading(true);

//         // 1. Try to fetch from Independence Journey
//         const { data: journeyData, error: journeyError } = await supabase
//           .from("Independence Journey")
//           .select("*")
//           .eq("id", sessionId)
//           .single();

//         let record = journeyData;
//         let sourceTable = "Independence Journey";

//         // 2. Fallback to KWS Records if not found
//         if (journeyError || !journeyData) {
//           const { data: kwsData, error: kwsError } = await supabase
//             .from("kws_finalized_records")
//             .select("*")
//             .eq("id", sessionId)
//             .single();

//           if (kwsError) throw new Error("Session not found");
//           record = kwsData;
//           sourceTable = "kws_finalized_records";
//         }

//         // 3. Unify data modeling
//         const unifiedLog = {
//           id: record.id,
//           sourceTable,
//           kws_name: record.kws_name || "Untitled Session",
//           session_date:
//             record.session_date ||
//             record.created_at ||
//             new Date().toISOString(),
//           service_user_notes: record.service_user_notes || "",
//           notes: record.notes || record.support_worker_notes || "",
//           doc_url: record.doc_url || null,
//           media_url: record.media_url || null,
//           additional_evidence: Array.isArray(record.additional_evidence)
//             ? record.additional_evidence
//             : [],
//           service_user_signature: record.service_user_signature || null,
//           support_worker_signature: record.support_worker_signature || null,
//         };

//         setLog(unifiedLog);
//         setEditedServiceUserNotes(unifiedLog.service_user_notes);
//         setEditedStaffNotes(unifiedLog.notes);

//         // 4. Load Signatures into Canvas Refs safely
//         setTimeout(() => {
//           if (
//             unifiedLog.service_user_signature &&
//             userSigRef.current &&
//             typeof userSigRef.current.fromDataURL === "function"
//           ) {
//             userSigRef.current.fromDataURL(unifiedLog.service_user_signature);
//           }
//           if (
//             unifiedLog.support_worker_signature &&
//             workerSigRef.current &&
//             typeof workerSigRef.current.fromDataURL === "function"
//           ) {
//             workerSigRef.current.fromDataURL(
//               unifiedLog.support_worker_signature,
//             );
//           }
//         }, 100);
//       } catch (err) {
//         console.error("Error fetching log:", err);
//         toast.error("Could not find this milestone record");
//         router.push(`/service-users/${id}`);
//       } finally {
//         setLoading(false);
//       }
//     }

//     if (sessionId) {
//       fetchLog();
//     }
//   }, [id, sessionId, router]);

//   // Handle saving the updated notes back to Supabase
//   const handleSaveNotes = async () => {
//     try {
//       setIsSaving(true);

//       const payload = {
//         service_user_notes: editedServiceUserNotes,
//         ...(log.sourceTable === "Independence Journey"
//           ? { notes: editedStaffNotes }
//           : { support_worker_notes: editedStaffNotes }),
//       };

//       const { error } = await supabase
//         .from(log.sourceTable)
//         .update(payload)
//         .eq("id", log.id);

//       if (error) throw error;

//       setLog((prev) => ({
//         ...prev,
//         service_user_notes: editedServiceUserNotes,
//         notes: editedStaffNotes,
//       }));

//       setIsEditing(false);
//       toast.success("Notes updated successfully");
//     } catch (err) {
//       console.error("Error saving notes:", err);
//       toast.error("Failed to save changes");
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   // Helper to safely extract file information and prevent string breakdown crashes
//   const getFileType = (url) => {
//     if (!url || typeof url !== "string") return "unknown";

//     const cleanUrl = url.split(/[?#]/)[0].toLowerCase();
//     if (cleanUrl.endsWith(".pdf")) return "pdf";
//     if (
//       cleanUrl.endsWith(".mp4") ||
//       cleanUrl.endsWith(".webm") ||
//       cleanUrl.endsWith(".ogg")
//     )
//       return "video";
//     if (
//       cleanUrl.endsWith(".jpg") ||
//       cleanUrl.endsWith(".jpeg") ||
//       cleanUrl.endsWith(".png") ||
//       cleanUrl.endsWith(".gif") ||
//       cleanUrl.endsWith(".webp")
//     )
//       return "image";
//     if (cleanUrl.endsWith(".docx") || cleanUrl.endsWith(".doc")) return "docx";
//     if (cleanUrl.endsWith(".xlsx") || cleanUrl.endsWith(".xls")) return "xlsx";
//     return "other";
//   };

//   const handleFileClick = (url, fallbackName) => {
//     if (!url) {
//       toast.error("File location is missing or broken");
//       return;
//     }

//     // Safely structure strings or turn object objects into fallback pathways
//     const targetUrl = typeof url === "string" ? url : url.url || String(url);
//     const type = getFileType(targetUrl);
//     const fileName =
//       typeof targetUrl === "string"
//         ? targetUrl.split("/").pop()?.split("?")[0] || fallbackName
//         : fallbackName;

//     setActivePreview({ url: targetUrl, type, name: fileName });
//   };

//   if (loading)
//     return (
//       <div className="h-screen flex items-center justify-center bg-[#fdfbf7]">
//         <Loader2 className="animate-spin text-black" size={40} />
//       </div>
//     );

//   if (!log)
//     return (
//       <div className="h-screen flex items-center justify-center bg-[#fdfbf7]">
//         <p className="text-black/60 font-medium">No record found.</p>
//       </div>
//     );

//   return (
//     <div className="min-h-screen py-12 px-4">
//       <div className="max-w-3xl mx-auto space-y-8">
//         {/* Navigation & Controls Header */}
//         <div className="flex justify-between items-center">
//           <Button
//             variant="ghost"
//             onClick={() => router.back()}
//             className="text-black hover:bg-black/5"
//           >
//             <ArrowLeft className="mr-2 h-4 w-4" /> Back to Journey
//           </Button>

//           <Link href={`/service-users/${id}/independence/${log.id}/edit`}>
//             <Button
//               variant="ghost"
//               size="sm"
//               className="border border-black/10 rounded-full 
//                           h-8 px-4 text-[10px] font-black uppercase"
//             >
//               <Edit className="h-3 w-3 mr-2" /> Edit Milestone
//             </Button>
//           </Link>
//         </div>

//         {/* Content Card */}
//         <div className=" border border-black/10 rounded-4xl p-8 md:p-12 shadow-sm space-y-8">
//           {/* Header */}
//           <div className="space-y-4">
//             <div className="flex justify-between items-start">
//               <Badge className="bg-[#FFFDD0] text-black border-black/10 hover:bg-[#FFFDD0] uppercase text-[10px] font-black tracking-widest px-3 py-1">
//                 Milestone Achieved
//               </Badge>
//               <div className="text-right">
//                 <p className="text-[10px] font-black uppercase text-black/40 tracking-widest">
//                   Session Date
//                 </p>
//                 <p className="font-bold text-sm">
//                   {log.session_date
//                     ? new Date(log.session_date).toLocaleDateString()
//                     : "N/A"}
//                 </p>
//               </div>
//             </div>
//             <h1 className="text-4xl font-black uppercase tracking-tighter text-black leading-none">
//               {log.kws_name}
//             </h1>
//           </div>

//           <Separator className="bg-black/5" />

//           {/* Details Section */}
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//             <div className="space-y-2">
//               <label className="text-[10px] font-black uppercase text-black/40 tracking-widest flex items-center gap-2">
//                 <User size={12} /> Service User Notes
//               </label>
//               {isEditing ? (
//                 <textarea
//                   value={editedServiceUserNotes}
//                   onChange={(e) => setEditedServiceUserNotes(e.target.value)}
//                   className="w-full min-h-30 p-3 text-sm border border-black/20 rounded-xl focus:outline-none focus:border-black bg-[#fdfbf7]"
//                   placeholder="Enter service user notes..."
//                 />
//               ) : (
//                 <p className="text-black/80 font-medium leading-relaxed bg-[#fdfbf7]/40 p-3 rounded-xl border border-transparent">
//                   {log.service_user_notes ||
//                     "No notes provided for this session."}
//                 </p>
//               )}
//             </div>

//             <div className="space-y-2">
//               <label className="text-[10px] font-black uppercase text-black/40 tracking-widest flex items-center gap-2">
//                 <FileText size={12} /> Support Worker Notes
//               </label>
//               {isEditing ? (
//                 <textarea
//                   value={editedStaffNotes}
//                   onChange={(e) => setEditedStaffNotes(e.target.value)}
//                   className="w-full min-h-30 p-3 text-sm border border-black/20 rounded-xl focus:outline-none focus:border-black bg-[#fdfbf7] italic"
//                   placeholder="Enter staff observations..."
//                 />
//               ) : (
//                 <p className="text-black/80 font-medium leading-relaxed italic bg-[#fdfbf7]/40 p-3 rounded-xl border border-transparent">
//                   {log.notes || "No additional staff notes recorded."}
//                 </p>
//               )}
//             </div>
//           </div>

//           {/* Primary Evidence Section */}
//           {(log.doc_url || log.media_url) && (
//             <div className="space-y-4 pt-4">
//               <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">
//                 Evidence & Documents
//               </label>
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 <Card className="border-black/5 shadow-sm bg-white rounded-2xl overflow-hidden">
//                   <CardHeader className="pb-2">
//                     <CardTitle className="text-[10px] font-black uppercase text-black/40 tracking-widest">
//                       Linked Document
//                     </CardTitle>
//                   </CardHeader>
//                   <CardContent>
//                     {log.doc_url ? (
//                       <Button
//                         variant="outline"
//                         type="button"
//                         className="w-full h-32 border-dashed border-2 border-black/20 hover:border-black rounded-lg text-black bg-white flex flex-col items-center justify-center gap-2"
//                         onClick={() =>
//                           triggerFilePreview(
//                             log.doc_url,
//                             "Session Document",
//                             "pdf",
//                           )
//                         }
//                       >
//                         <FileText className="h-6 w-6 text-black/60" />
//                         <span className="text-xs font-bold uppercase tracking-wider">
//                           Preview KWS Document
//                         </span>
//                       </Button>
//                     ) : (
//                       <div className="h-32 flex items-center justify-center bg-[#fdfbf7] rounded-lg border border-dashed border-black/10 text-black/40 italic text-xs">
//                         No document linked
//                       </div>
//                     )}
//                   </CardContent>
//                 </Card>

//                 <div
//                   className="group relative bg-white border border-black/5 
//               p-8 rounded-4xl shadow-sm hover:shadow-xl transition-all duration-500"
//                 >
//                   <h4 className="text-[10px] font-black uppercase tracking-widest mb-6 text-black/40">
//                     LINKED VIDEO
//                   </h4>
//                   {log.media_url ? (
//                     <div className="relative aspect-video rounded-2xl overflow-hidden bg-black">
//                       <video className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity">
//                         <source src={log.media_url} />
//                       </video>
//                       <Button
//                         onClick={() =>
//                           setActivePreview({
//                             url: log.media_url,
//                             type: "video",
//                           })
//                         }
//                         className="absolute center top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
//                         bg-white text-black hover:text-white hover:scale-110 transition-transform rounded-full h-12 w-12 p-0 shadow-2xl"
//                       >
//                         <Eye size={20} />
//                       </Button>
//                     </div>
//                   ) : (
//                     <div className="aspect-video border border-dashed border-black/10 rounded-2xl flex items-center justify-center italic text-xs text-black/30">
//                       No video linked
//                     </div>
//                   )}
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Additional Evidence Display */}
//           {log.additional_evidence && log.additional_evidence.length > 0 && (
//             <div className="space-y-4 pt-2">
//               <label className="text-[10px] font-black uppercase text-black/40 tracking-widest flex items-center gap-2">
//                 <Paperclip size={12} /> Additional Evidence (
//                 {log.additional_evidence.length})
//               </label>
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                 {log.additional_evidence.map((fileUrl, index) => {
//                   const fileName =
//                     typeof fileUrl === "string"
//                       ? fileUrl.split("/").pop()?.split("?")[0] ||
//                         `Attachment-${index + 1}`
//                       : `Attachment-${index + 1}`;

//                   return (
//                     <div
//                       key={index}
//                       className="p-3 rounded-xl flex items-center justify-between group transition-all cursor-pointer border border-black/10 hover:border-black bg-white"
//                       onClick={() =>
//                         handleFileClick(fileUrl, `Attachment-${index + 1}`)
//                       }
//                     >
//                       <div className="flex items-center gap-2 overflow-hidden w-full mr-2">
//                         <FileText
//                           size={16}
//                           className="text-black/60 shrink-0"
//                         />
//                         <span className="text-xs font-bold truncate text-black/80">
//                           {fileName}
//                         </span>
//                       </div>
//                       <Eye
//                         size={14}
//                         className="opacity-30 group-hover:opacity-100 text-black shrink-0"
//                       />
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           )}

//           <Separator className="bg-black/5" />

//           {/* Signatures Component Block */}
//           <div className="space-y-4">
//             <label className="text-[10px] font-black uppercase text-black/40 tracking-widest flex items-center gap-2">
//               <Signature size={12} /> Signatures & Verification
//             </label>
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
//               {/* Service User Signature */}
//               <div className="p-4 bg-[#fdfbf7] border border-black/10 rounded-2xl flex flex-col justify-between h-40">
//                 <div className="flex-1 flex items-center justify-center bg-white border border-dashed border-black/10 rounded-xl p-2 overflow-hidden">
//                   {log.service_user_signature ? (
//                     <img
//                       src={log.service_user_signature}
//                       alt="Service User Signature"
//                       className="max-h-full max-w-full object-contain mix-blend-multiply"
//                     />
//                   ) : (
//                     <span className="text-xs text-black/40 italic">
//                       No signature captured
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-[10px] font-black uppercase text-black/60 tracking-widest mt-3 text-center">
//                   Service User Signature
//                 </p>
//               </div>

//               {/* Support Worker Signature */}
//               <div className="p-4 bg-[#fdfbf7] border border-black/10 rounded-2xl flex flex-col justify-between h-40">
//                 <div className="flex-1 flex items-center justify-center bg-white border border-dashed border-black/10 rounded-xl p-2 overflow-hidden">
//                   {log.support_worker_signature ? (
//                     <img
//                       src={log.support_worker_signature}
//                       alt="Support Worker Signature"
//                       className="max-h-full max-w-full object-contain mix-blend-multiply"
//                     />
//                   ) : (
//                     <span className="text-xs text-black/40 italic">
//                       No signature captured
//                     </span>
//                   )}
//                 </div>
//                 <p className="text-[10px] font-black uppercase text-black/60 tracking-widest mt-3 text-center">
//                   Support Worker / Staff Signature
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Modal File Viewer Overlay */}
//       {activePreview && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
//           <div className="bg-white border border-black rounded-4xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
//             {/* Modal Header */}
//             <div className="flex justify-between items-center px-6 py-4 border-b border-black/5 bg-white">
//               <div className="overflow-hidden mr-4">
//                 <span className="text-[10px] font-black uppercase text-black/40 tracking-widest block">
//                   Document Preview
//                 </span>
//                 <h3 className="text-sm font-bold text-black truncate">
//                   {activePreview.name}
//                 </h3>
//               </div>
//               <div className="flex items-center gap-2 shrink-0">
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   onClick={() => window.open(activePreview.url, "_blank")}
//                   className="border-black/10 text-xs font-bold rounded-xl hidden sm:flex items-center"
//                 >
//                   <ExternalLink size={12} className="mr-2" /> Open New Tab
//                 </Button>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   onClick={() => setActivePreview(null)}
//                   className="h-9 w-9 text-black hover:bg-black/5 rounded-full"
//                 >
//                   <X size={18} />
//                 </Button>
//               </div>
//             </div>

//             {/* Modal View Box */}
//             <div
//               className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center 
//             min-h-75"
//             >
//               {activePreview.type === "image" && (
//                 <img
//                   src={activePreview.url}
//                   alt={activePreview.name}
//                   className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-sm"
//                 />
//               )}

//               {activePreview.type === "video" && (
//                 <video
//                   src={activePreview.url}
//                   controls
//                   className="w-full max-h-[65vh] bg-black rounded-lg shadow-sm"
//                   autoPlay
//                 />
//               )}

//               {activePreview.type === "pdf" && (
//                 <iframe
//                   src={`${activePreview.url}#toolbar=0`}
//                   className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
//                   title="PDF Preview"
//                 />
//               )}

//               {/* Office Document (.docx, .xlsx) Download Layout Option */}
//               {(activePreview.type === "docx" ||
//                 activePreview.type === "xlsx" ||
//                 activePreview.type === "other" ||
//                 activePreview.type === "unknown") && (
//                 <div className="p-8 text-center max-w-sm space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
//                   <div className="w-16 h-16 bg-black/5 border border-black/10 rounded-2xl flex items-center justify-center mx-auto">
//                     <FileText size={32} className="text-black/60" />
//                   </div>
//                   <div>
//                     <h4 className="text-sm font-bold text-black uppercase tracking-tight">
//                       Preview Restricted
//                     </h4>
//                     <p className="text-xs text-black/60 mt-1 leading-normal">
//                       Office files ({activePreview.type.toUpperCase()}) cannot
//                       be natively embedded. Please download to view content.
//                     </p>
//                   </div>
//                   <Button
//                     onClick={() => window.open(activePreview.url, "_blank")}
//                     className="bg-black text-white hover:bg-black/80 rounded-xl text-xs font-bold w-full"
//                   >
//                     <Download size={14} className="mr-2" /> Download File
//                   </Button>
//                 </div>
//               )}
//             </div>

//             {/* Bottom Panel for Mobile Open Trigger Option */}
//             <div className="px-6 py-3 border-t border-black/5 bg-white flex sm:hidden">
//               <Button
//                 variant="outline"
//                 size="sm"
//                 onClick={() => window.open(activePreview.url, "_blank")}
//                 className="w-full border-black/10 text-xs font-bold rounded-xl"
//               >
//                 <ExternalLink size={12} className="mr-2" /> Open in New Tab
//               </Button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }



"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  User,
  FileText,
  Video,
  ExternalLink,
  Loader2,
  Paperclip,
  Signature,
  Edit,
  X,
  Eye,
  Download,
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const supabase = createClient();

export default function ViewIndependence() {
  const router = useRouter();
  const { id, sessionId } = useParams();

  const [log, setLog] = useState(null);
  const [serviceUserName, setServiceUserName] = useState("");
  const [loading, setLoading] = useState(true);

  // Edit Mode States
  const [isEditing, setIsEditing] = useState(false);
  const [editedServiceUserNotes, setEditedServiceUserNotes] = useState("");
  const [editedStaffNotes, setEditedStaffNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Modal Preview State
  const [activePreview, setActivePreview] = useState(null);

  // Refs for signatures if signature-pad functionality is attached
  const userSigRef = useRef(null);
  const workerSigRef = useRef(null);

  useEffect(() => {
    async function fetchLogAndUser() {
      try {
        setLoading(true);

        // 1. Fetch Service User Profile Information using service_user_intake table
        if (id) {
          const { data: user, error: userError } = await supabase
            .from("service_user_intake")
            .select("id, service_user_name, status")
            .eq("id", id)
            .single();
          
          if (!userError && user) {
            setServiceUserName(user.service_user_name || "Resident Profile");
          }
        }

        // 2. Try to fetch from Independence Journey
        const { data: journeyData, error: journeyError } = await supabase
          .from("Independence Journey")
          .select("*")
          .eq("id", sessionId)
          .single();

        let record = journeyData;
        let sourceTable = "Independence Journey";

        // 3. Fallback to KWS Records if not found
        if (journeyError || !journeyData) {
          const { data: kwsData, error: kwsError } = await supabase
            .from("kws_finalized_records")
            .select("*")
            .eq("id", sessionId)
            .single();

          if (kwsError) throw new Error("Session not found");
          record = kwsData;
          sourceTable = "kws_finalized_records";
        }

        // 4. Unify data modeling
        const unifiedLog = {
          id: record.id,
          sourceTable,
          kws_name: record.kws_name || "Untitled Session",
          session_date:
            record.session_date ||
            record.created_at ||
            new Date().toISOString(),
          service_user_notes: record.service_user_notes || "",
          notes: record.notes || record.support_worker_notes || "",
          doc_url: record.doc_url || null,
          media_url: record.media_url || null,
          additional_evidence: Array.isArray(record.additional_evidence)
            ? record.additional_evidence
            : [],
          service_user_signature: record.service_user_signature || null,
          support_worker_signature: record.support_worker_signature || null,
        };

        setLog(unifiedLog);
        setEditedServiceUserNotes(unifiedLog.service_user_notes);
        setEditedStaffNotes(unifiedLog.notes);

        // 5. Load Signatures into Canvas Refs safely
        setTimeout(() => {
          if (
            unifiedLog.service_user_signature &&
            userSigRef.current &&
            typeof userSigRef.current.fromDataURL === "function"
          ) {
            userSigRef.current.fromDataURL(unifiedLog.service_user_signature);
          }
          if (
            unifiedLog.support_worker_signature &&
            workerSigRef.current &&
            typeof workerSigRef.current.fromDataURL === "function"
          ) {
            workerSigRef.current.fromDataURL(
              unifiedLog.support_worker_signature,
            );
          }
        }, 100);
      } catch (err) {
        console.error("Error fetching log:", err);
        toast.error("Could not find this milestone record");
        router.push(`/service-users/${id}`);
      } finally {
        setLoading(false);
      }
    }

    if (sessionId) {
      fetchLogAndUser();
    }
  }, [id, sessionId, router]);

  // Handle saving the updated notes back to Supabase
  const handleSaveNotes = async () => {
    try {
      setIsSaving(true);

      const payload = {
        service_user_notes: editedServiceUserNotes,
        ...(log.sourceTable === "Independence Journey"
          ? { notes: editedStaffNotes }
          : { support_worker_notes: editedStaffNotes }),
      };

      const { error } = await supabase
        .from(log.sourceTable)
        .update(payload)
        .eq("id", log.id);

      if (error) throw error;

      setLog((prev) => ({
        ...prev,
        service_user_notes: editedServiceUserNotes,
        notes: editedStaffNotes,
      }));

      setIsEditing(false);
      toast.success("Notes updated successfully");
    } catch (err) {
      console.error("Error saving notes:", err);
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  // Helper to safely extract file information and prevent string breakdown crashes
  const getFileType = (url) => {
    if (!url || typeof url !== "string") return "unknown";

    const cleanUrl = url.split(/[?#]/)[0].toLowerCase();
    if (cleanUrl.endsWith(".pdf")) return "pdf";
    if (
      cleanUrl.endsWith(".mp4") ||
      cleanUrl.endsWith(".webm") ||
      cleanUrl.endsWith(".ogg")
    )
      return "video";
    if (
      cleanUrl.endsWith(".jpg") ||
      cleanUrl.endsWith(".jpeg") ||
      cleanUrl.endsWith(".png") ||
      cleanUrl.endsWith(".gif") ||
      cleanUrl.endsWith(".webp")
    )
      return "image";
    if (cleanUrl.endsWith(".docx") || cleanUrl.endsWith(".doc")) return "docx";
    if (cleanUrl.endsWith(".xlsx") || cleanUrl.endsWith(".xls")) return "xlsx";
    return "other";
  };

  const handleFileClick = (url, fallbackName) => {
    if (!url) {
      toast.error("File location is missing or broken");
      return;
    }

    const targetUrl = typeof url === "string" ? url : url.url || String(url);
    const type = getFileType(targetUrl);
    const fileName =
      typeof targetUrl === "string"
        ? targetUrl.split("/").pop()?.split("?")[0] || fallbackName
        : fallbackName;

    setActivePreview({ url: targetUrl, type, name: fileName });
  };

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center bg-[#fdfbf7]">
        <Loader2 className="animate-spin text-black" size={40} />
      </div>
    );

  if (!log)
    return (
      <div className="h-screen flex items-center justify-center bg-[#fdfbf7]">
        <p className="text-black/60 font-medium">No record found.</p>
      </div>
    );

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Navigation & Controls Header */}
        <div className="flex justify-between items-center">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-black hover:bg-black/5"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Journey
          </Button>

          <Link href={`/service-users/${id}/independence/${log.id}/edit`}>
            <Button
              variant="ghost"
              size="sm"
              className="border border-black/10 rounded-full 
                          h-8 px-4 text-[10px] font-black uppercase"
            >
              <Edit className="h-3 w-3 mr-2" /> Edit Milestone
            </Button>
          </Link>
        </div>

        {/* Content Card */}
        <div className="border border-black/10 rounded-4xl p-8 md:p-12 shadow-sm space-y-8 bg-white">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-start gap-4">
              <div className="flex gap-2">
                <Badge className="bg-[#FFFDD0] text-black border-black/10 hover:bg-[#FFFDD0] uppercase text-[10px] font-black tracking-widest px-3 py-1">
                  Milestone Achieved
                </Badge>
              </div>
            </div>
            <div className="mt-9">
              <h1 className="text-4xl font-black uppercase tracking-tighter text-black leading-none">
                {serviceUserName}
              </h1>
              <p className="text-xl font-semibold  tracking-tighter mt-4 text-black leading-none">
                {log.kws_name}
              </p>
            </div>
          </div>

          <Separator className="bg-black/5" />

          {/* Details Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-black/40 tracking-widest flex items-center gap-2">
                <User size={12} /> Service User Notes
              </label>
              {isEditing ? (
                <textarea
                  value={editedServiceUserNotes}
                  onChange={(e) => setEditedServiceUserNotes(e.target.value)}
                  className="w-full min-h-30 p-3 text-sm border border-black/20 rounded-xl focus:outline-none focus:border-black bg-[#fdfbf7]"
                  placeholder="Enter service user notes..."
                />
              ) : (
                <p className="text-black/80 font-medium leading-relaxed bg-[#fdfbf7]/40 p-3 rounded-xl border border-transparent">
                  {log.service_user_notes ||
                    "No notes provided for this session."}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-black/40 tracking-widest flex items-center gap-2">
                <FileText size={12} /> Support Worker Notes
              </label>
              {isEditing ? (
                <textarea
                  value={editedStaffNotes}
                  onChange={(e) => setEditedStaffNotes(e.target.value)}
                  className="w-full min-h-30 p-3 text-sm border border-black/20 rounded-xl focus:outline-none focus:border-black bg-[#fdfbf7] italic"
                  placeholder="Enter staff observations..."
                />
              ) : (
                <p className="text-black/80 font-medium leading-relaxed bg-[#fdfbf7]/40 p-3 rounded-xl border border-transparent">
                  {log.notes || "No additional staff notes recorded."}
                </p>
              )}
            </div>
          </div>

          {/* Primary Evidence Section */}
          {(log.doc_url || log.media_url) && (
            <div className="space-y-4 pt-4">
              <label className="text-[10px] font-black uppercase text-black/40 tracking-widest">
                Evidence & Documents
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="border-black/5 shadow-sm bg-white rounded-2xl overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-[10px] font-black uppercase text-black/40 tracking-widest">
                      Linked Document
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {log.doc_url ? (
                      <Button
                        variant="outline"
                        type="button"
                        className="w-full h-32 border-dashed border-2 border-black/20 hover:border-black rounded-lg text-black bg-white flex flex-col items-center justify-center gap-2"
                        onClick={() => handleFileClick(log.doc_url, "Linked Session Document")}
                      >
                        <FileText className="h-6 w-6 text-black/60" />
                        <span className="text-xs font-bold uppercase tracking-wider">
                          Preview KWS Document
                        </span>
                      </Button>
                    ) : (
                      <div className="h-32 flex items-center justify-center bg-[#fdfbf7] rounded-lg border border-dashed border-black/10 text-black/40 italic text-xs">
                        No document linked
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="group relative bg-white border border-black/5 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300">
                  <h4 className="text-[10px] font-black uppercase tracking-widest mb-4 text-black/40">
                    LINKED VIDEO
                  </h4>
                  {log.media_url ? (
                    <div className="relative aspect-video rounded-xl overflow-hidden bg-black">
                      <video className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity">
                        <source src={log.media_url} />
                      </video>
                      <Button
                        onClick={() => handleFileClick(log.media_url, "Linked Session Video")}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
                        bg-white text-black hover:bg-black hover:text-white transition-all rounded-full h-12 w-12 p-0 shadow-2xl"
                      >
                        <Eye size={20} />
                      </Button>
                    </div>
                  ) : (
                    <div className="aspect-video border border-dashed border-black/10 rounded-xl flex items-center justify-center italic text-xs text-black/30">
                      No video linked
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Additional Evidence Display */}
          {log.additional_evidence && log.additional_evidence.length > 0 && (
            <div className="space-y-4 pt-2">
              <label className="text-[10px] font-black uppercase text-black/40 tracking-widest flex items-center gap-2">
                <Paperclip size={12} /> Additional Evidence ({log.additional_evidence.length})
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {log.additional_evidence.map((fileUrl, index) => {
                  const fileName =
                    typeof fileUrl === "string"
                      ? fileUrl.split("/").pop()?.split("?")[0] ||
                        `Attachment-${index + 1}`
                      : `Attachment-${index + 1}`;

                  return (
                    <div
                      key={index}
                      className="p-3 rounded-xl flex items-center justify-between group transition-all cursor-pointer border border-black/10 hover:border-black bg-white"
                      onClick={() => handleFileClick(fileUrl, `Attachment-${index + 1}`)}
                    >
                      <div className="flex items-center gap-2 overflow-hidden w-full mr-2">
                        <FileText size={16} className="text-black/60 shrink-0" />
                        <span className="text-xs font-bold truncate text-black/80">
                          {fileName}
                        </span>
                      </div>
                      <Eye size={14} className="opacity-30 group-hover:opacity-100 text-black shrink-0" />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <Separator className="bg-black/5" />

          {/* Signatures Component Block */}
          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase text-black/40 tracking-widest flex items-center gap-2">
              <Signature size={12} /> Signatures & Verification
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Service User Signature */}
              <div className="p-4 bg-[#fdfbf7] border border-black/10 rounded-2xl flex flex-col justify-between h-40">
                <div className="flex-1 flex items-center justify-center bg-white border border-dashed border-black/10 rounded-xl p-2 overflow-hidden">
                  {log.service_user_signature ? (
                    <img
                      src={log.service_user_signature}
                      alt="Service User Signature"
                      className="max-h-full max-w-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <span className="text-xs text-black/40 italic">
                      No signature captured
                    </span>
                  )}
                </div>
                <p className="text-[10px] font-black uppercase text-black/60 tracking-widest mt-3 text-center">
                  Service User Signature
                </p>
              </div>

              {/* Support Worker Signature */}
              <div className="p-4 bg-[#fdfbf7] border border-black/10 rounded-2xl flex flex-col justify-between h-40">
                <div className="flex-1 flex items-center justify-center bg-white border border-dashed border-black/10 rounded-xl p-2 overflow-hidden">
                  {log.support_worker_signature ? (
                    <img
                      src={log.support_worker_signature}
                      alt="Support Worker Signature"
                      className="max-h-full max-w-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <span className="text-xs text-black/40 italic">
                      No signature captured
                    </span>
                  )}
                </div>
                <p className="text-[10px] font-black uppercase text-black/60 tracking-widest mt-3 text-center">
                  Support Worker / Staff Signature
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal File Viewer Overlay */}
      {activePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-black rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-black/5 bg-white">
              <div className="overflow-hidden mr-4">
                <span className="text-[10px] font-black uppercase text-black/40 tracking-widest block">
                  Document Preview
                </span>
                <h3 className="text-sm font-bold text-black truncate">
                  {activePreview.name}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(activePreview.url, "_blank")}
                  className="border-black/10 text-xs font-bold rounded-xl flex items-center"
                >
                  <ExternalLink size={12} className="mr-2" /> Open New Tab
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setActivePreview(null)}
                  className="h-9 w-9 text-black hover:bg-black/5 rounded-full"
                >
                  <X size={18} />
                </Button>
              </div>
            </div>

            {/* Modal View Box */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center min-h-75">
              {activePreview.type === "image" && (
                <img
                  src={activePreview.url}
                  alt={activePreview.name}
                  className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-sm"
                />
              )}

              {activePreview.type === "video" && (
                <video
                  src={activePreview.url}
                  controls
                  className="w-full max-h-[65vh] bg-black rounded-lg shadow-sm"
                  autoPlay
                />
              )}

              {activePreview.type === "pdf" && (
                <iframe
                  src={`${activePreview.url}#toolbar=0`}
                  className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
                  title="PDF Preview"
                />
              )}

              {/* Native Embedded Frame for Office Files (.docx, .doc, .xlsx, .xls) */}
              {["docx", "xlsx"].includes(activePreview.type) && (
                <iframe
                  src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activePreview.url)}`}
                  className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
                  title="Office Document Framework Viewer"
                />
              )}

              {/* Unrecognized Fallback Display */}
              {["other", "unknown"].includes(activePreview.type) && (
                <div className="p-8 text-center max-w-sm space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
                  <div className="w-16 h-16 bg-black/5 border border-black/10 rounded-2xl flex items-center justify-center mx-auto">
                    <FileText size={32} className="text-black/60" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-black uppercase tracking-tight">
                      Preview Restricted
                    </h4>
                    <p className="text-xs text-black/60 mt-1 leading-normal">
                      This type of asset file cannot be natively rendered inline. Please download it to view content.
                    </p>
                  </div>
                  <Button
                    onClick={() => window.open(activePreview.url, "_blank")}
                    className="bg-black text-white hover:bg-black/80 rounded-xl text-xs font-bold w-full"
                  >
                    <Download size={14} className="mr-2" /> Download File
                  </Button>
                </div>
              )}
            </div>

            {/* Bottom Panel for Mobile */}
            <div className="px-6 py-3 border-t border-black/5 bg-white flex sm:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(activePreview.url, "_blank")}
                className="w-full border-black/10 text-xs font-bold rounded-xl"
              >
                <ExternalLink size={12} className="mr-2" /> Open in New Tab
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}