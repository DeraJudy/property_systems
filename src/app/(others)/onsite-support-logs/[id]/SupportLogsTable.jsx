// "use client";

// import React, { useState, useRef, useMemo } from "react";
// import Link from "next/link";
// import { useRouter } from "next/navigation";
// import {
//   ClipboardList,
//   Trash2,
//   ShieldAlert,
//   Download,
//   Plus,
//   Edit,
//   FileText,
//   Check,
//   Copy,
//   ArrowLeft,
//   ExternalLink,
//   X,
//   Mail,
//   Loader2,
// } from "lucide-react";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { toast } from "sonner";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import { Label } from "@/components/ui/label";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Input } from "@/components/ui/input";
// import { autoTable } from "jspdf-autotable";
// import { jsPDF } from "jspdf";
// import { Separator } from "@/components/ui/separator";

// // Added Imports
// import PageBanner from "@/components/dashboard/PageBanner";
// import Navbar from "@/components/Navbar";

// export default function SupportLogsTable({ initialLogs, id }) {
//   const router = useRouter();
//   const fileInputRef = useRef(null);

//   // Core state configurations parsed from your setup templates
//   const [userData, setUserData] = useState(null);
//   const [logs, setLogs] = useState(initialLogs);
//   const [sortConfig, setSortConfig] = useState({
//     key: "session_date",
//     direction: "desc",
//   });
//   const [sortOrder, setSortOrder] = useState("desc");
//   const [copiedId, setCopiedId] = useState(null);
//   const [isImporting, setIsImporting] = useState(false);
//   const [logToDelete, setLogToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);

//   const [selectedLog, setSelectedLog] = useState(null);
//   const [activePreview, setActivePreview] = useState(null);

//   // Export State
//   const [isExportModalOpen, setIsExportModalOpen] = useState(false);
//   const [exportStartDate, setExportStartDate] = useState("");
//   const [exportEndDate, setExportEndDate] = useState("");

//   // Email Action States
//   const [logToSend, setLogToSend] = useState(null);
//   const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
//   const [inputEmail, setInputEmail] = useState("");
//   const [isSendingEmail, setIsSendingEmail] = useState(false);

//   // Helper to determine media type from URL/Filename
//   const getMediaType = (url) => {
//     if (!url) return "unknown";
//     const extension = url
//       .split(/[#?]/)[0]
//       .split(".")
//       .pop()
//       .trim()
//       .toLowerCase();

//     if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(extension))
//       return "image";
//     if (["mp4", "webm", "ogg", "mov"].includes(extension)) return "video";
//     if (extension === "pdf") return "pdf";
//     if (["docx", "doc", "xlsx", "xls"].includes(extension)) return "docx"; // handled by Office Online embedder
//     return "other";
//   };

//   // Handler Actions
//   const handleFileImport = async (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;
//     setIsImporting(true);
//     setTimeout(() => setIsImporting(false), 1500);
//   };

//   const handleCopy = (log) => {
//     navigator.clipboard.writeText(log.notes || "");
//     setCopiedId(log.id);
//     setTimeout(() => setCopiedId(null), 2000);
//   };

//   const handleDeleteLog = (log) => {
//     setLogToDelete(log);
//     setDeleteConfirmText(""); // Reset text when opening modal
//   };

//   // Mock global/imported supabase variable handling fallback placeholder
//   const getSupabaseClient = () => {
//     if (typeof window !== "undefined" && window.supabase) return window.supabase;
//     // Alternatively, fallback dynamically if imported modularly elsewhere
//     try {
//       const { supabase } = require("@/lib/supabase");
//       return supabase;
//     } catch (e) {
//       console.warn("Supabase reference resolution warning.");
//     }
//     return null;
//   };

//   const confirmDeleteLog = async () => {
//     if (deleteConfirmText !== "DELETE") {
//       return toast.error("Please type DELETE to confirm");
//     }

//     setIsDeleting(true);
//     try {
//       const client = getSupabaseClient();
//       if (client) {
//         if (logToDelete.file_path) {
//           const { error: storageError } = await client.storage
//             .from("support_documents")
//             .remove([logToDelete.file_path]);

//           if (storageError) {
//             console.error("Storage cleanup error:", storageError.message);
//           }
//         }

//         const { error: dbError } = await client
//           .from("support_logs")
//           .delete()
//           .eq("id", logToDelete.id);

//         if (dbError) throw dbError;
//       }

//       toast.success("Support log and file deleted successfully");
//       setLogs((prev) => prev.filter((item) => item.id !== logToDelete.id));
//       setLogToDelete(null);
//       setDeleteConfirmText("");
//     } catch (err) {
//       console.error(err);
//       toast.error("Deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const toggleSortOrder = () => {
//     const nextOrder = sortOrder === "desc" ? "asc" : "desc";
//     setSortOrder(nextOrder);
//     setSortConfig({ key: "session_date", direction: nextOrder });
//   };

//   const sortedLogs = useMemo(() => {
//     if (!sortConfig) return logs;

//     const sorted = [...logs];
//     sorted.sort((a, b) => {
//       let aValue = a[sortConfig.key];
//       let bValue = b[sortConfig.key];

//       if (sortConfig.key === "session_date") {
//         aValue = aValue ? new Date(aValue).getTime() : 0;
//         bValue = bValue ? new Date(bValue).getTime() : 0;
//       } else {
//         aValue = aValue?.toString().toLowerCase() || "";
//         bValue = bValue?.toString().toLowerCase() || "";
//       }

//       if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
//       if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
//       return 0;
//     });
//     return sorted;
//   }, [logs, sortConfig]);

//   // Unified PDF Builder Utility Function used for both download and email relays
//   const generateLogPDFBlob = (logItem, serviceUserData) => {
//     const doc = new jsPDF("landscape");
//     doc.setFontSize(16);
//     doc.setTextColor(0, 0, 0);
//     doc.text(`${serviceUserData?.service_user_name || "Resident"} - Single Support Record Entry`, 14, 20);

//     const tableData = [[
//       new Date(logItem.session_date).toLocaleDateString(),
//       logItem.support_worker_name || "",
//       (logItem.session_type || "").toUpperCase(),
//       logItem.duration || "",
//       logItem.notes || "",
//       logItem.file_url ? "Has Attached File" : "None"
//     ]];

//     autoTable(doc, {
//       startY: 30,
//       head: [["DATE", "STAFF MEMBER", "SESSION TYPE", "DURATION", "NOTES / LOG SUMMARY", "ATTACHMENT STATUS"]],
//       body: tableData,
//       theme: "plain",
//       styles: {
//         font: "helvetica",
//         fontSize: 9,
//         textColor: [40, 40, 40],
//         lineColor: [240, 240, 240],
//         lineWidth: { bottom: 0.5 },
//         cellPadding: { top: 6, right: 6, bottom: 6, left: 4 },
//         valign: "middle",
//       },
//       headStyles: {
//         fillColor: [255, 253, 208],
//         textColor: [0, 0, 0],
//         fontStyle: "bold",
//         fontSize: 8,
//         halign: "left",
//       },
//       columnStyles: {
//         0: { fontStyle: "bold", cellWidth: 30 },
//         1: { fontStyle: "bold", cellWidth: 35 },
//         2: { cellWidth: 25 },
//         3: { cellWidth: 20 },
//         4: { cellWidth: "auto" },
//         5: { fontStyle: "italic", cellWidth: 35 },
//       },
//       margin: { top: 30, right: 14, bottom: 20, left: 14 },
//     });

//     return doc.output("blob");
//   };

//   const handleExportLogs = (type) => {
//     let logsToExport = logs;

//     if (type === "custom") {
//       if (!exportStartDate || !exportEndDate) {
//         return toast.error("Please select both a start and end date.");
//       }

//       const start = new Date(exportStartDate).getTime();
//       const end = new Date(exportEndDate);
//       end.setHours(23, 59, 59, 999);
//       const endTime = end.getTime();

//       logsToExport = logs.filter((log) => {
//         const logTime = new Date(log.session_date).getTime();
//         return logTime >= start && logTime <= endTime;
//       });
//     }

//     if (logsToExport.length === 0) {
//       return toast.error("No logs found for the selected date range.");
//     }

//     const doc = new jsPDF("landscape");

//     doc.setFontSize(16);
//     doc.setTextColor(0, 0, 0);
//     doc.text(
//       `${userData?.service_user_name || "Resident"} - Support Logs`,
//       14,
//       20,
//     );

//     if (type === "custom") {
//       doc.setFontSize(10);
//       doc.setTextColor(100, 100, 100);
//       doc.text(
//         `Date Range: ${new Date(exportStartDate).toLocaleDateString()} to ${new Date(exportEndDate).toLocaleDateString()}`,
//         14,
//         28,
//       );
//     }

//     const tableData = logsToExport.map((log) => [
//       new Date(log.session_date).toLocaleDateString(),
//       log.support_worker_name || "",
//       (log.session_type || "").toUpperCase(),
//       log.duration || "",
//       log.notes || "",
//       log.file_url
//         ? {
//             content: "View Document",
//             styles: { textColor: [0, 112, 201], fontStyle: "bold" },
//             url: log.file_url,
//           }
//         : "None",
//     ]);

//     autoTable(doc, {
//       startY: type === "custom" ? 35 : 30,
//       head: [
//         [
//           "DATE ↓ (YOUNGEST)",
//           "STAFF",
//           "TYPE",
//           "DURATION",
//           "NOTES",
//           "ATTACHMENT",
//         ],
//       ],
//       body: tableData,
//       theme: "plain",
//       styles: {
//         font: "helvetica",
//         fontSize: 9,
//         textColor: [40, 40, 40],
//         lineColor: [240, 240, 240],
//         lineWidth: { bottom: 0.5 },
//         cellPadding: { top: 6, right: 6, bottom: 6, left: 4 },
//         valign: "middle",
//       },
//       headStyles: {
//         fillColor: [255, 253, 208],
//         textColor: [0, 0, 0],
//         fontStyle: "bold",
//         fontSize: 8,
//         halign: "left",
//       },
//       columnStyles: {
//         0: { fontStyle: "bold", cellWidth: 35 },
//         1: { fontStyle: "bold", cellWidth: 35, textColor: [0, 0, 0] },
//         2: { cellWidth: 30, fontSize: 8 },
//         3: { cellWidth: 25 },
//         4: { cellWidth: "auto", textColor: [100, 100, 100] },
//         5: { fontStyle: "italic", textColor: [150, 150, 150], cellWidth: 35 },
//       },
//       margin: { top: 30, right: 14, bottom: 20, left: 14 },

//       didDrawCell: function (data) {
//         if (data.column.index === 5 && data.cell.raw && data.cell.raw.url) {
//           doc.link(
//             data.cell.x,
//             data.cell.y,
//             data.cell.width,
//             data.cell.height,
//             {
//               url: data.cell.raw.url,
//             },
//           );
//         }
//       },

//       didDrawPage: function (data) {
//         const str = "Page " + doc.internal.getNumberOfPages();
//         doc.setFontSize(8);
//         doc.setTextColor(150, 150, 150);
//         doc.text(
//           str,
//           data.settings.margin.left,
//           doc.internal.pageSize.height - 10,
//         );
//       },
//     });

//     const fileName = `${userData?.service_user_name || "Service_User"}_Support_Logs.pdf`;
//     doc.save(fileName.replace(/\s+/g, "_"));

//     setIsExportModalOpen(false);
//     setExportStartDate("");
//     setExportEndDate("");
//     toast.success("PDF exported successfully!");
//   };

//   // Initiates Email Dispatch Pipeline
//   const handleEmailActionClick = async (logItem) => {
//     setLogToSend(logItem);
//     setIsSendingEmail(true);

//     try {
//       const client = getSupabaseClient();
//       if (!client) {
//         toast.error("Database connection client missing.");
//         setIsSendingEmail(false);
//         return;
//       }

//       // Fetch latest profile state directly from service_user_intake table
//       const { data: userProfile, error } = await client
//         .from("service_user_intake")
//         .select("pa_email, service_user_name")
//         .eq("id", id)
//         .single();

//       if (error) throw error;
      
//       setUserData(userProfile);

//       if (userProfile?.pa_email) {
//         // Safe target email found -> process right away
//         await executePdfEmailTransmission(logItem, userProfile.pa_email, userProfile);
//       } else {
//         // No target email -> slide open prompt dialog window
//         setInputEmail("");
//         setIsEmailModalOpen(true);
//         setIsSendingEmail(false);
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to check PA configuration status.");
//       setIsSendingEmail(false);
//     }
//   };

//   // Saves input email to database and completes transmission process
//   const handleSaveEmailAndSend = async () => {
//     if (!inputEmail || !inputEmail.includes("@")) {
//       return toast.error("Please enter a valid target email address.");
//     }

//     setIsSendingEmail(true);
//     try {
//       const client = getSupabaseClient();
//       if (!client) throw new Error("Client resolution exception");

//       // Save email address directly inside database record
//       const { error: patchError } = await client
//         .from("service_user_intake")
//         .update({ pa_email: inputEmail })
//         .eq("id", id);

//       if (patchError) throw patchError;

//       const updatedUserProfile = {
//         ...userData,
//         pa_email: inputEmail,
//         service_user_name: userData?.service_user_name || "Resident"
//       };
//       setUserData(updatedUserProfile);
//       setIsEmailModalOpen(false);

//       // Complete transmission chain
//       await executePdfEmailTransmission(logToSend, inputEmail, updatedUserProfile);
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to commit and link email record updates.");
//       setIsSendingEmail(false);
//     }
//   };

//   // Internal controller handling PDF construction, file hosting upload & edge handler communication
//   const executePdfEmailTransmission = async (targetLog, recipientEmail, profileInfo) => {
//     try {
//       const client = getSupabaseClient();
//       const pdfBlob = generateLogPDFBlob(targetLog, profileInfo);
      
//       const fileId = `${id}_log_${targetLog.id}_${Date.now()}.pdf`;
//       const bucketStoragePath = `dispatched_transcripts/${fileId}`;

//       // Upload created artifact directly to Supabase attachment bucket
//       const { error: storageError } = await client.storage
//         .from("support_documents")
//         .upload(bucketStoragePath, pdfBlob, {
//           contentType: "application/pdf",
//           cacheControl: "3600"
//         });

//       if (storageError) throw storageError;

//       // Extract access link asset reference 
//       const { data: linkObject } = client.storage
//         .from("support_documents")
//         .getPublicUrl(bucketStoragePath);

//       const generatedPublicUrl = linkObject?.publicUrl;

//       // Trigger serverless Next API endpoint/Edge action handler to dispatch the email with link
//       const emailPayloadResponse = await fetch("/api/send-support-document", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           toEmail: recipientEmail,
//           residentName: profileInfo?.service_user_name || "Resident",
//           documentUrl: generatedPublicUrl,
//           logDetails: {
//             date: new Date(targetLog.session_date).toLocaleDateString(),
//             worker: targetLog.support_worker_name,
//             type: targetLog.session_type,
//             notes: targetLog.notes
//           }
//         })
//       });

//       if (!emailPayloadResponse.ok) {
//         throw new Error("Mailing transmission microservice failure flag.");
//       }

//       toast.success(`Support record transcript dispatched successfully to ${recipientEmail}`);
//     } catch (err) {
//       console.error("Transmission stack trace failure layout:", err);
//       toast.error("Failed to complete full processing transmission cycle.");
//     } finally {
//       setIsSendingEmail(false);
//       setLogToSend(null);
//     }
//   };

//   return (
//     <div className="w-full space-y-6">
//       {/* Navbar Component Added */}
//       <Navbar />

//       <div className="container mx-auto px-4 space-y-6">
//         {/* Back Button Added */}
//         <div className="flex items-center justify-start">
//           <Button
//             variant="ghost"
//             onClick={() => router.back()}
//             className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-black hover:bg-[#ece6de]/50 px-3 py-2 rounded-lg transition-colors"
//           >
//             <ArrowLeft className="w-4 h-4" /> Back to Logs
//           </Button>
//         </div>

//         {/* Page Banner Component Added */}
//         <PageBanner
//           title="Onsite Support Logs"
//           subtitle="View, track, manage and export historical support record history elements seamlessly."
//         />

//         <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//           <CardHeader className="border-b border-[#e1dbd2]/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
//             <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
//               <ClipboardList className="w-4 h-4" /> Session History
//             </CardTitle>

//             <div className="flex flex-wrap items-center gap-3">
//               {/* DEDICATED SORTING SELECT */}
//               <div className="flex items-center gap-2 bg-[#fcfcfc] border border-[#e1dbd2] rounded-lg px-3 py-1 shadow-sm">
//                 <span className="text-[10px] font-black text-gray-400 uppercase whitespace-nowrap">
//                   Sort By
//                 </span>
//                 <select
//                   className="bg-transparent text-xs font-bold text-black outline-none cursor-pointer py-1"
//                   value={
//                     sortConfig
//                       ? `${sortConfig.key}-${sortConfig.direction}`
//                       : "session_date-desc"
//                   }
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

//               {/* HIDDEN FILE INPUT */}
//               <input
//                 type="file"
//                 ref={fileInputRef}
//                 onChange={handleFileImport}
//                 accept=".pdf"
//                 className="hidden"
//                 disabled={isImporting}
//               />

//               <Button
//                 variant="outline"
//                 onClick={() =>
//                   setIsExportModalOpen && setIsExportModalOpen(true)
//                 }
//                 className="border-black text-black hover:bg-[#FFFDD0] h-9"
//               >
//                 <Download className="mr-2 h-4 w-4" /> Export
//               </Button>

//               <Link href={`/onsite-support-logs/${id}/add`}>
//                 <Button
//                   variant="outline"
//                   className="border-black text-black hover:bg-[#FFFDF6] hover:text-black h-9"
//                 >
//                   <Plus className="mr-2 h-4 w-4" /> Add Support Log
//                 </Button>
//               </Link>
//             </div>
//           </CardHeader>

//           <CardContent className="pt-6">
//             {sortedLogs?.length > 0 ? (
//               <div className="overflow-x-auto border border-[#e1dbd2] rounded-xl bg-white shadow-sm">
//                 <table className="w-full text-left text-sm border-collapse border border-[#e1dbd2]">
//                   <thead>
//                     <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Edit
//                       </th>
//                       <th
//                         className="py-4 px-4 cursor-pointer hover:bg-[#ece6de] transition-colors border-r border-[#e1dbd2]"
//                         onClick={toggleSortOrder}
//                       >
//                         <div className="flex flex-col items-start leading-tight">
//                           <span className="flex items-center gap-1 font-semibold">
//                             Support Date {sortOrder === "asc" ? "↑" : "↓"}
//                           </span>
//                           <span className="text-[8px] opacity-50">
//                             ({sortOrder === "asc" ? "Oldest" : "Newest"})
//                           </span>
//                         </div>
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Details
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Support Type
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Mode
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Duration
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Attachments
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Dispatch Email
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Copy
//                       </th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                         Created By
//                       </th>
//                       <th className="py-4 px-4 text-right">Delete</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-[#e1dbd2]">
//                     {sortedLogs.map((log) => (
//                       <tr
//                         key={log.id}
//                         className="hover:bg-[#fdfbf9] transition-colors group cursor-pointer"
//                         onClick={() => setSelectedLog && setSelectedLog(log)}
//                       >
//                         <td
//                           className="py-4 px-4 border-r border-[#e1dbd2]"
//                           onClick={(e) => e.stopPropagation()}
//                         >
//                           <Button
//                             variant="ghost"
//                             size="icon"
//                             className="h-8 w-8 text-black hover:bg-[#ece6de]"
//                             onClick={() =>
//                               router.push(`/onsite-support-logs/${log.id}/edit`)
//                             }
//                           >
//                             <Edit className="h-4 w-4" />
//                           </Button>
//                         </td>

//                         <td className="py-4 px-4 whitespace-nowrap font-bold text-black border-r border-[#e1dbd2]">
//                           {log.session_date
//                             ? new Date(log.session_date).toLocaleDateString()
//                             : "N/A"}
//                         </td>

//                         <td
//                           className="py-4 px-4 text-xs text-gray-600 max-w-lg whitespace-normal line-clamp-6 border-r border-[#e1dbd2]"
//                           title={log.notes}
//                         >
//                           {log.notes}
//                         </td>

//                         <td className="py-4 px-4 border-r border-[#e1dbd2]">
//                           <Badge
//                             variant="outline"
//                             className="text-[10px] uppercase border-black text-black"
//                           >
//                             {log.session_type}
//                           </Badge>
//                         </td>

//                         <td className="py-4 px-4 text-black font-bold border-r capitalize border-[#e1dbd2]">
//                           {log.session_mode}
//                         </td>

//                         <td className="py-4 px-4 font-mono text-xs text-black border-r border-[#e1dbd2]">
//                           {log.duration}
//                         </td>

//                         <td
//                           className="py-4 px-4 border-r border-[#e1dbd2]"
//                           onClick={(e) => e.stopPropagation()}
//                         >
//                           {log.file_url ? (
//                             <div
//                               onClick={() => {
//                                 setActivePreview({
//                                   url: log.file_url,
//                                   name: log.file_path || "Attachment File",
//                                   type: getMediaType(log.file_url),
//                                 });
//                               }}
//                               className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit cursor-pointer hover:bg-black hover:text-white transition-colors"
//                             >
//                               <FileText className="w-3 h-3" /> View
//                             </div>
//                           ) : (
//                             <span className="text-[10px] text-gray-400 italic">
//                               None
//                             </span>
//                           )}
//                         </td>

//                         {/* NEWLY REQUESTED SEND ROW / COLUMN DISPATCH COMPONENT */}
//                         <td
//                           className="py-4 px-4 border-r border-[#e1dbd2]"
//                           onClick={(e) => e.stopPropagation()}
//                         >
//                           <Button
//                             variant="outline"
//                             size="sm"
//                             disabled={isSendingEmail && logToSend?.id === log.id}
//                             onClick={() => handleEmailActionClick(log)}
//                             className="border-black text-black hover:bg-black hover:text-white transition-all h-7 px-2 text-[10px] font-black tracking-tight uppercase flex items-center gap-1"
//                           >
//                             {isSendingEmail && logToSend?.id === log.id ? (
//                               <Loader2 className="h-3 w-3 animate-spin" />
//                             ) : (
//                               <Mail className="h-3 w-3" />
//                             )}
//                             Send Email
//                           </Button>
//                         </td>

//                         <td
//                           className="py-4 px-4 border-r border-[#e1dbd2] relative"
//                           onClick={(e) => e.stopPropagation()}
//                         >
//                           <Button
//                             variant="ghost"
//                             size="sm"
//                             className={`h-8 px-2 transition-all ${
//                               copiedId === log.id
//                                 ? "text-black bg-green-50"
//                                 : "text-black hover:bg-[#ece6de]"
//                             }`}
//                             onClick={() => handleCopy(log)}
//                           >
//                             {copiedId === log.id ? (
//                               <>
//                                 <Check className="h-3 w-3 mr-1" />
//                                 <span className="text-[10px]">Copied</span>
//                               </>
//                             ) : (
//                               <>
//                                 <Copy className="h-3 w-3 mr-1" />
//                                 <span className="text-[10px]">Copy</span>
//                               </>
//                             )}
//                           </Button>
//                         </td>

//                         <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2]">
//                           {log.support_worker_name}
//                         </td>

//                         <td
//                           className="py-4 px-4 text-right"
//                           onClick={(e) => e.stopPropagation()}
//                         >
//                           <Button
//                             variant="ghost"
//                             size="icon"
//                             className="h-8 w-8 text-red-600 hover:bg-red-50"
//                             onClick={() => handleDeleteLog(log)}
//                           >
//                             <Trash2 className="h-4 w-4" />
//                           </Button>
//                         </td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             ) : (
//               <div className="text-center py-12 text-muted-foreground italic text-sm">
//                 No support logs found for this resident.
//               </div>
//             )}
//           </CardContent>
//         </Card>

//         {/* DELETE CONFIRMATION */}
//         <Dialog
//           open={!!logToDelete}
//           onOpenChange={(open) => !open && setLogToDelete(null)}
//         >
//           <DialogContent>
//             <DialogHeader>
//               <DialogTitle className="text-red-600 flex items-center gap-2">
//                 <ShieldAlert /> Confirm Deletion
//               </DialogTitle>
//               <DialogDescription>
//                 This action cannot be undone. This will permanently remove the
//                 log entry and its associated attachments.
//               </DialogDescription>
//             </DialogHeader>
//             <div className="space-y-4 py-4">
//               <p className="text-sm">
//                 Type <span className="font-bold text-red-600">DELETE</span> to
//                 confirm.
//               </p>
//               <Input
//                 value={deleteConfirmText}
//                 onChange={(e) => setDeleteConfirmText(e.target.value)}
//                 placeholder="DELETE"
//               />
//               <div className="flex gap-2">
//                 <Button
//                   variant="outline"
//                   className="flex-1"
//                   onClick={() => setLogToDelete(null)}
//                   disabled={isDeleting}
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   variant="destructive"
//                   className="flex-1"
//                   disabled={deleteConfirmText !== "DELETE" || isDeleting}
//                   onClick={confirmDeleteLog}
//                 >
//                   {isDeleting ? "Deleting..." : "Delete"}
//                 </Button>
//               </div>
//             </div>
//           </DialogContent>
//         </Dialog>

//         {/* EXPORT LOGS MODAL */}
//         <Dialog open={isExportModalOpen} onOpenChange={setIsExportModalOpen}>
//           <DialogContent className="sm:max-w-md bg-[#FFFDD0] border border-black">
//             <DialogHeader>
//               <DialogTitle className="text-black flex items-center gap-2">
//                 <Download className="w-5 h-5" /> Export Support Logs
//               </DialogTitle>
//               <DialogDescription className="text-black/70">
//                 Choose to export all historical logs or filter by a specific
//                 date range. The file will download as a PDF.
//               </DialogDescription>
//             </DialogHeader>

//             <div className="space-y-6 py-4">
//               <div className="space-y-4 bg-white p-4 rounded-xl border border-black/10">
//                 <Label className="text-xs font-bold uppercase text-black">
//                   Export Date Range
//                 </Label>
//                 <div className="flex gap-4">
//                   <div className="flex-1 space-y-2">
//                     <Label className="text-[10px] text-gray-500 uppercase">
//                       Start Date
//                     </Label>
//                     <Input
//                       type="date"
//                       value={exportStartDate}
//                       onChange={(e) => setExportStartDate(e.target.value)}
//                       className="bg-white border-[#e1dbd2]"
//                     />
//                   </div>
//                   <div className="flex-1 space-y-2">
//                     <Label className="text-[10px] text-gray-500 uppercase">
//                       End Date
//                     </Label>
//                     <Input
//                       type="date"
//                       value={exportEndDate}
//                       onChange={(e) => setExportEndDate(e.target.value)}
//                       className="bg-white border-[#e1dbd2]"
//                     />
//                   </div>
//                 </div>
//                 <Button
//                   className="w-full bg-black hover:bg-[#FFFDF6] text-white hover:text-black"
//                   onClick={() => handleExportLogs("custom")}
//                 >
//                   Export Selected Range
//                 </Button>
//               </div>

//               <div className="flex items-center gap-4">
//                 <Separator className="flex-1 bg-black/20" />
//                 <span className="text-xs font-bold text-black/40 uppercase">
//                   OR
//                 </span>
//                 <Separator className="flex-1 bg-black/20" />
//               </div>

//               <div>
//                 <Button
//                   variant="outline"
//                   className="w-full border-black text-black bg-transparent hover:bg-white"
//                   onClick={() => handleExportLogs("all")}
//                 >
//                   Export All Logs
//                 </Button>
//               </div>
//             </div>
//           </DialogContent>
//         </Dialog>

//         {/* INTERACTIVE PA EMAIL SETUP & CAPTURE MODAL */}
//         <Dialog open={isEmailModalOpen} onOpenChange={setIsEmailModalOpen}>
//           <DialogContent className="sm:max-w-md bg-[#FFFDD0] border border-black">
//             <DialogHeader>
//               <DialogTitle className="text-black flex items-center gap-2 uppercase tracking-wider font-black text-xs">
//                 <Mail className="w-4 h-4" /> Missing Profile Configurations
//               </DialogTitle>
//               <DialogDescription className="text-black/70 text-xs">
//                 No PA Email address was found linked to this resident's configuration profile. Please specify a recipient email below to link it to the file profile and dispatch the PDF.
//               </DialogDescription>
//             </DialogHeader>
//             <div className="space-y-4 py-2">
//               <div className="space-y-2">
//                 <Label className="text-[10px] uppercase font-bold text-black">PA Email Address</Label>
//                 <Input
//                   type="email"
//                   placeholder="name@provider.com"
//                   value={inputEmail}
//                   onChange={(e) => setInputEmail(e.target.value)}
//                   className="bg-white border-black/40"
//                   disabled={isSendingEmail}
//                 />
//               </div>
//               <DialogFooter className="pt-2 flex gap-2">
//                 <Button
//                   variant="outline"
//                   onClick={() => setIsEmailModalOpen(false)}
//                   className="border-black text-black bg-transparent"
//                   disabled={isSendingEmail}
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   onClick={handleSaveEmailAndSend}
//                   className="bg-black text-white hover:bg-[#FFFDF6] hover:text-black transition-colors"
//                   disabled={isSendingEmail}
//                 >
//                   {isSendingEmail ? (
//                     <>
//                       <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                       Saving & Dispatched...
//                     </>
//                   ) : (
//                     "Save & Send Transcript"
//                   )}
//                 </Button>
//               </DialogFooter>
//             </div>
//           </DialogContent>
//         </Dialog>

//         {/* Selected Log Drawer/Details Fallback Info Modal */}
//         <Dialog
//           open={!!selectedLog}
//           onOpenChange={(open) => !open && setSelectedLog(null)}
//         >
//           <DialogContent className="sm:max-w-125 border-[#e1dbd2] rounded-xl flex flex-col max-h-[90vh]">
//             <DialogHeader className="border-b border-[#f7f2e9] pb-4 shrink-0">
//               <DialogTitle className="text-black flex items-center gap-2">
//                 <ClipboardList className="h-5 w-5" /> Support Log Details
//               </DialogTitle>
//             </DialogHeader>

//             {selectedLog && (
//               <div className="py-6 space-y-6 overflow-y-auto flex-1 pr-2 custom-scrollbar">
//                 <>
//                   <div className="grid grid-cols-2 gap-4">
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Date & Time
//                       </Label>
//                       <p className="text-sm font-bold text-black">
//                         {new Date(
//                           selectedLog.session_date,
//                         ).toLocaleDateString()}
//                       </p>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Duration
//                       </Label>
//                       <p className="text-sm font-bold text-black">
//                         {selectedLog.duration}
//                       </p>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Support Worker
//                       </Label>
//                       <p className="text-sm font-bold text-black">
//                         {selectedLog.support_worker_name}
//                       </p>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Session Type
//                       </Label>
//                       <div>
//                         <Badge className="bg-black text-white text-[10px] uppercase">
//                           {selectedLog.session_type}
//                         </Badge>
//                       </div>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Follow Up Date
//                       </Label>
//                       <p className="text-sm font-bold text-black">
//                         {selectedLog.follow_up_date}
//                       </p>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Session Mode
//                       </Label>
//                       <p className="text-sm font-bold capitalize text-black">
//                         {selectedLog.session_mode}
//                       </p>
//                     </div>
//                   </div>

//                   <div className="bg-[#fcfcfc] border border-[#e1dbd2] p-4 rounded-lg">
//                     <div className="flex justify-between items-center mb-2">
//                       <Label className="text-[10px] font-black uppercase text-gray-400 block">
//                         Detailed Notes
//                       </Label>
//                       <button
//                         onClick={() => {
//                           if (selectedLog?.notes) {
//                             navigator.clipboard.writeText(selectedLog.notes);
//                             toast.success("Notes copied to clipboard");
//                           }
//                         }}
//                         className="flex items-center gap-1 text-[10px] font-black text-black transition-colors uppercase"
//                       >
//                         <Copy className="h-3 w-3" /> Copy
//                       </button>
//                     </div>
//                     <p className="text-sm text-gray-700 leading-relaxed italic whitespace-pre-wrap">
//                       {selectedLog.notes ||
//                         "No notes provided for this session."}
//                     </p>
//                   </div>

//                   {selectedLog.file_url && (
//                     <div className="flex items-center justify-between p-3 border border-black/20 bg-[#f1f8f5] rounded-lg">
//                       <div className="flex items-center gap-2">
//                         <FileText className="h-5 w-5 text-black" />
//                         <span className="text-xs font-bold text-black">
//                           Attached Record
//                         </span>
//                       </div>
//                       <Button
//                         size="sm"
//                         className="bg-black hover:bg-[#fffdf6] text-white hover:text-black h-8 text-[10px] font-black border border-transparent hover:border-black transition-colors"
//                         onClick={() => {
//                           setActivePreview({
//                             url: selectedLog.file_url,
//                             name: selectedLog.file_path || "Attachment File",
//                             type: getMediaType(selectedLog.file_url),
//                           });
//                         }}
//                       >
//                         VIEW ATTACHMENT
//                       </Button>
//                     </div>
//                   )}
//                 </>
//               </div>
//             )}

//             <DialogFooter className="border-t border-[#f7f2e9] pt-4 shrink-0">
//               <Button
//                 variant="outline"
//                 onClick={() => setSelectedLog(null)}
//                 className="w-full"
//               >
//                 Close Record
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>

//         {/* Modal File Viewer Overlay */}
//         {activePreview && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
//             <div className="bg-white border border-black rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
//               {/* Modal Header */}
//               <div className="flex justify-between items-center px-6 py-4 border-b border-black/5 bg-white">
//                 <div className="overflow-hidden mr-4">
//                   <span className="text-[10px] font-black uppercase text-black/40 tracking-widest block">
//                     Document Preview
//                   </span>
//                   <h3 className="text-sm font-bold text-black truncate">
//                     {activePreview.name}
//                   </h3>
//                 </div>
//                 <div className="flex items-center gap-2 shrink-0">
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => window.open(activePreview.url, "_blank")}
//                     className="border-black/10 text-xs font-bold rounded-xl flex items-center"
//                   >
//                     <ExternalLink size={12} className="mr-2" /> Open New Tab
//                   </Button>
//                   <Button
//                     variant="ghost"
//                     size="icon"
//                     onClick={() => setActivePreview(null)}
//                     className="h-9 w-9 text-black hover:bg-black/5 rounded-full"
//                   >
//                     <X size={18} />
//                   </Button>
//                 </div>
//               </div>

//               {/* Modal View Box */}
//               <div className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center min-h-75">
//                 {activePreview.type === "image" && (
//                   <img
//                     src={activePreview.url}
//                     alt={activePreview.name}
//                     className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-sm"
//                   />
//                 )}

//                 {activePreview.type === "video" && (
//                   <video
//                     src={activePreview.url}
//                     controls
//                     className="w-full max-h-[65vh] bg-black rounded-lg shadow-sm"
//                     autoPlay
//                   />
//                 )}

//                 {activePreview.type === "pdf" && (
//                   <iframe
//                     src={`${activePreview.url}#toolbar=0`}
//                     className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
//                     title="PDF Preview"
//                   />
//                 )}

//                 {/* Native Embedded Frame for Office Files (.docx, .doc, .xlsx, .xls) */}
//                 {["docx", "xlsx"].includes(activePreview.type) && (
//                   <iframe
//                     src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activePreview.url)}`}
//                     className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
//                     title="Office Document Framework Viewer"
//                   />
//                 )}

//                 {/* Unrecognized Fallback Display */}
//                 {["other", "unknown"].includes(activePreview.type) && (
//                   <div className="p-8 text-center max-w-sm space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
//                     <div className="w-16 h-16 bg-black/5 border border-black/10 rounded-2xl flex items-center justify-center mx-auto">
//                       <FileText size={32} className="text-black/60" />
//                     </div>
//                     <div>
//                       <h4 className="text-sm font-bold text-black uppercase tracking-tight">
//                         Preview Restricted
//                       </h4>
//                       <p className="text-xs text-black/60 mt-1 leading-normal">
//                         This type of asset file cannot be natively rendered
//                         inline. Please download it to view content.
//                       </p>
//                     </div>
//                     <Button
//                       onClick={() => window.open(activePreview.url, "_blank")}
//                       className="bg-black text-white hover:bg-black/80 rounded-xl text-xs font-bold w-full"
//                     >
//                       <Download size={14} className="mr-2" /> Download File
//                     </Button>
//                   </div>
//                 )}
//               </div>

//               {/* Bottom Panel for Mobile */}
//               <div className="px-6 py-3 border-t border-black/5 bg-white flex sm:hidden">
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   onClick={() => window.open(activePreview.url, "_blank")}
//                   className="w-full border-black/10 text-xs font-bold rounded-xl"
//                 >
//                   <ExternalLink size={12} className="mr-2" /> Open in New Tab
//                 </Button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }





"use client";

import React, { useState, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  Trash2,
  ShieldAlert,
  Download,
  Plus,
  Edit,
  FileText,
  Check,
  Copy,
  ArrowLeft,
  ExternalLink,
  X,
  Mail,
  Loader2,
  FileCheck,
  Send,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { autoTable } from "jspdf-autotable";
import { jsPDF } from "jspdf";
import { Separator } from "@/components/ui/separator";

// EmailJS Browser SDK
import emailjs from "@emailjs/browser";

// Layout Component Imports
import PageBanner from "@/components/dashboard/PageBanner";
import Navbar from "@/components/Navbar";

export default function SupportLogsTable({ initialLogs, id }) {
  const router = useRouter();
  const fileInputRef = useRef(null);

  // Core component state parameters
  const [userData, setUserData] = useState(null);
  const [logs, setLogs] = useState(initialLogs);
  const [sortConfig, setSortConfig] = useState({
    key: "session_date",
    direction: "desc",
  });
  const [sortOrder, setSortOrder] = useState("desc");
  const [copiedId, setCopiedId] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [logToDelete, setLogToDelete] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const [selectedLog, setSelectedLog] = useState(null);
  const [activePreview, setActivePreview] = useState(null);

  // Export State
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");

  // Email Flow States
  const [logToSend, setLogToSend] = useState(null);
  const [inputEmail, setInputEmail] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  
  // Pipeline Step Management
  const [currentEmailPhase, setCurrentEmailPhase] = useState(null); // 'MISSING_EMAIL' | 'PREVIEW_PDF' | 'WRITE_MESSAGE' | null
  const [customMessage, setCustomMessage] = useState("");
  const [previewPdfBlob, setPreviewPdfBlob] = useState(null);
  const [previewPdfUrl, setPreviewPdfUrl] = useState(null);

  // Helper utility to scan file types
  const getMediaType = (url) => {
    if (!url) return "unknown";
    const extension = url.split(/[#?]/)[0].split(".").pop().trim().toLowerCase();
    
    if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(extension)) return "image";
    if (["mp4", "webm", "ogg", "mov"].includes(extension)) return "video";
    if (extension === "pdf") return "pdf";
    if (["docx", "doc", "xlsx", "xls"].includes(extension)) return "docx";
    return "other";
  };

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    setTimeout(() => setIsImporting(false), 1500);
  };

  const handleCopy = (log) => {
    navigator.clipboard.writeText(log.notes || "");
    setCopiedId(log.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteLog = (log) => {
    setLogToDelete(log);
    setDeleteConfirmText("");
  };

  // Helper resolving local client initialization patterns
  const getSupabaseClient = () => {
    if (typeof window !== "undefined" && window.supabase) return window.supabase;
    try {
      const { supabase } = require("@/lib/supabase");
      return supabase;
    } catch (e) {
      console.warn("Supabase integration resolving strategy exception.");
    }
    return null;
  };

  const confirmDeleteLog = async () => {
    if (deleteConfirmText !== "DELETE") {
      return toast.error("Please type DELETE to confirm");
    }

    setIsDeleting(true);
    try {
      const client = getSupabaseClient();
      if (client) {
        if (logToDelete.file_path) {
          const { error: storageError } = await client.storage
            .from("support_documents")
            .remove([logToDelete.file_path]);

          if (storageError) console.error(storageError.message);
        }

        const { error: dbError } = await client
          .from("support_logs")
          .delete()
          .eq("id", logToDelete.id);

        if (dbError) throw dbError;
      }

      toast.success("Support log deleted successfully");
      setLogs((prev) => prev.filter((item) => item.id !== logToDelete.id));
      setLogToDelete(null);
    } catch (err) {
      console.error(err);
      toast.error("Deletion failed");
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleSortOrder = () => {
    const nextOrder = sortOrder === "desc" ? "asc" : "desc";
    setSortOrder(nextOrder);
    setSortConfig({ key: "session_date", direction: nextOrder });
  };

  const sortedLogs = useMemo(() => {
    if (!sortConfig) return logs;
    const sorted = [...logs];
    sorted.sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      if (sortConfig.key === "session_date") {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      } else {
        aValue = aValue?.toString().toLowerCase() || "";
        bValue = bValue?.toString().toLowerCase() || "";
      }

      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [logs, sortConfig]);

  // Unified single-item landscape PDF template builder logic using your exact database schema keys
  const generateLogPDFBlob = (logItem, serviceUserData) => {
    const doc = new jsPDF("landscape");
    
    // Header title
    doc.setFontSize(14);
    const residentName = serviceUserData?.service_user_name || logItem.service_user_name || "Resident";
    doc.text(`Official Support Record Transcripts: ${residentName}`, 14, 20);

    // Dynamic field translation array matching your exact requirements
    const tableData = [
      ["service_user_name", residentName],
      ["support_worker_id", logItem.support_worker_id || ""],
      ["support_worker_name", logItem.support_worker_name || ""],
      ["session_type", logItem.session_type || ""],
      ["session_mode", logItem.session_mode || ""],
      ["session_date", logItem.session_date ? new Date(logItem.session_date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]],
      ["duration", logItem.duration || ""],
      ["notes", logItem.notes || ""],
      ["follow_up_date", logItem.follow_up_date ? new Date(logItem.follow_up_date).toISOString().split("T")[0] : "null"],
      ["file_path", logItem.file_path || "null"],
      ["file_url", logItem.file_url || "null"]
    ];

    autoTable(doc, {
      startY: 28,
      head: [["METRIC DATA PROPERTY KEY", "SYSTEM REGISTERED VALUE"]],
      body: tableData,
      theme: "striped",
      styles: { font: "helvetica", fontSize: 9, cellPadding: 4, valign: "middle" },
      headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255], fontStyle: "bold" },
      columnStyles: { 
        0: { cellWidth: 55, fontStyle: "bold" }, 
        1: { cellWidth: "auto" } 
      }
    });

    return doc.output("blob");
  };

 const handleExportLogs = (type) => {
     let logsToExport = logs;
 
     // Filter by date range if 'custom' is selected
     if (type === "custom") {
       if (!exportStartDate || !exportEndDate) {
         return toast.error("Please select both a start and end date.");
       }
 
       const start = new Date(exportStartDate).getTime();
       const end = new Date(exportEndDate);
       end.setHours(23, 59, 59, 999);
       const endTime = end.getTime();
 
       logsToExport = logs.filter((log) => {
         const logTime = new Date(log.session_date).getTime();
         return logTime >= start && logTime <= endTime;
       });
     }
 
     if (logsToExport.length === 0) {
       return toast.error("No logs found for the selected date range.");
     }
 
     // Initialize jsPDF in landscape mode
     const doc = new jsPDF("landscape");
 
     // Add Document Title
     doc.setFontSize(16);
     // doc.setTextColor(18, 61, 43); // #123d2b
     doc.setTextColor(0, 0, 0);
     doc.text(
       `${userData?.service_user_name || "Resident"} - Support Logs`,
       14,
       20,
     );
 
     // Add Date Range Subtitle if applicable
     if (type === "custom") {
       doc.setFontSize(10);
       doc.setTextColor(100, 100, 100);
       doc.text(
         `Date Range: ${new Date(exportStartDate).toLocaleDateString()} to ${new Date(exportEndDate).toLocaleDateString()}`,
         14,
         28,
       );
     }
 
     // Prepare Data for the Table
     const tableData = logsToExport.map((log) => [
       new Date(log.session_date).toLocaleDateString(),
       log.support_worker_name || "",
       (log.session_type || "").toUpperCase(),
       log.duration || "",
       log.notes || "",
       log.file_url
         ? {
             content: "View Document",
             // Make the text look like a link
             styles: { textColor: [0, 112, 201], fontStyle: "bold" },
             url: log.file_url, // Store the URL for the hook below
           }
         : "None",
     ]);
 
     // Generate the Styled Table
     autoTable(doc, {
       startY: type === "custom" ? 35 : 30,
       head: [
         [
           "DATE ↓ (YOUNGEST)",
           "STAFF",
           "TYPE",
           "DURATION",
           "NOTES",
           "ATTACHMENT",
         ],
       ],
       body: tableData,
       theme: "plain",
       styles: {
         font: "helvetica",
         fontSize: 9,
         textColor: [40, 40, 40],
         lineColor: [240, 240, 240],
         lineWidth: { bottom: 0.5 },
         cellPadding: { top: 6, right: 6, bottom: 6, left: 4 },
         valign: "middle",
       },
       headStyles: {
         fillColor: [255, 253, 208], // Cream background (#FFFDD0)
         textColor: [0, 0, 0], // Black text
         fontStyle: "bold",
         fontSize: 8,
         halign: "left",
       },
       columnStyles: {
         0: { fontStyle: "bold", cellWidth: 35 },
         1: { fontStyle: "bold", cellWidth: 35, textColor: [0, 0, 0] },
         2: { cellWidth: 30, fontSize: 8 },
         3: { cellWidth: 25 },
         4: { cellWidth: "auto", textColor: [100, 100, 100] },
         5: { fontStyle: "italic", textColor: [150, 150, 150], cellWidth: 35 },
       },
       margin: { top: 30, right: 14, bottom: 20, left: 14 },
 
       // NEW: Hook to inject clickable links
       didDrawCell: function (data) {
         // Check if we are in the "Attachment" column (index 5) and the cell has a URL
         if (data.column.index === 5 && data.cell.raw && data.cell.raw.url) {
           // doc.link creates an invisible clickable rectangle over the cell coordinates
           doc.link(
             data.cell.x,
             data.cell.y,
             data.cell.width,
             data.cell.height,
             {
               url: data.cell.raw.url,
             },
           );
         }
       },
 
       didDrawPage: function (data) {
         // Add footer with page numbers
         const str = "Page " + doc.internal.getNumberOfPages();
         doc.setFontSize(8);
         doc.setTextColor(150, 150, 150);
         doc.text(
           str,
           data.settings.margin.left,
           doc.internal.pageSize.height - 10,
         );
       },
     });
 
     // Save and download the PDF
     const fileName = `${userData?.service_user_name || "Service_User"}_Support_Logs.pdf`;
     doc.save(fileName.replace(/\s+/g, "_"));
 
     // Cleanup states
     setIsExportModalOpen(false);
     setExportStartDate("");
     setExportEndDate("");
     toast.success("PDF exported successfully!");
   };

  // --- COMPREHENSIVE 3-PHASE EMAIL PIPELINE MANAGEMENT ROUTINES ---

  // PHASE 1: Initial Database Validation Check
  const handleEmailActionClick = async (logItem) => {
    setLogToSend(logItem);
    setCustomMessage("");
    
    try {
      const client = getSupabaseClient();
      if (!client) {
        toast.error("Database initialization context is missing.");
        return;
      }

      const { data: userProfile, error } = await client
        .from("service_user_intake")
        .select("pa_email, service_user_name")
        .eq("id", id)
        .single();

      if (error) throw error;
      setUserData(userProfile);

      if (userProfile?.pa_email?.trim()) {
        // email exists -> update component state variable AND pass directly to prevent render updates pipeline latency
        setInputEmail(userProfile.pa_email.trim());
        initiatePdfPreviewPhase(logItem, userProfile, userProfile.pa_email.trim());
      } else {
        // email missing -> dispatch raw configuration layout error
        setInputEmail("");
        setCurrentEmailPhase("MISSING_EMAIL");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to query profile account metrics.");
    }
  };

  // Phase 1 Alternative: Manual field entry processor patching db values
  const handleSaveEmailAndAdvance = async () => {
    const targetedEmail = inputEmail?.trim();

    if (!targetedEmail || !targetedEmail.includes("@")) {
      return toast.error("Please supply a valid email destination layout.");
    }

    try {
      const client = getSupabaseClient();
      if (!client) throw new Error("Supabase instance resolution crash");

      const { error: patchError } = await client
        .from("service_user_intake")
        .update({ pa_email: targetedEmail })
        .eq("id", id);

      if (patchError) throw patchError;

      const updatedProfile = {
        ...userData,
        pa_email: targetedEmail,
        service_user_name: userData?.service_user_name || "Resident"
      };
      setUserData(updatedProfile);
      
      // CRITICAL FIX: Pass down explicitEmail down the lifecycle chain to keep phase state variables unified
      initiatePdfPreviewPhase(logToSend, updatedProfile, targetedEmail);
    } catch (err) {
      console.error(err);
      toast.error("Failed to append profile metadata patch options.");
    }
  };

  // PHASE 2: Generate system blob link pointers explicitly binding explicit target address
  const initiatePdfPreviewPhase = (targetLog, profileInfo, explicitEmail) => {
    const pdfBlob = generateLogPDFBlob(targetLog, profileInfo);
    const objectUrl = URL.createObjectURL(pdfBlob);
    
    setPreviewPdfBlob(pdfBlob);
    setPreviewPdfUrl(objectUrl);
    
    // Explicitly bind to prevent async state lag leaks
    setInputEmail(explicitEmail);
    setCurrentEmailPhase("PREVIEW_PDF");
  };

  // Internal routine resetting modal flow parameters completely
  const closeEmailPipelineWorkflow = () => {
    if (previewPdfUrl) {
      URL.revokeObjectURL(previewPdfUrl);
    }
    setPreviewPdfBlob(null);
    setPreviewPdfUrl(null);
    setLogToSend(null);
    setCustomMessage("");
    setCurrentEmailPhase(null);
    setIsSendingEmail(false);
  };

  // PHASE 3: Dispatch final message parameter array maps to EmailJS
  // PHASE 3: Complete execution channel with base64 native attachment streams
const executeFinalEmailTransmission = async () => {
  const finalRecipient = inputEmail?.trim() || userData?.pa_email?.trim();

  if (!finalRecipient) {
    setIsSendingEmail(false);
    return toast.error("Transmission blocked: Recipient email address is missing.");
  }

  setIsSendingEmail(true);
  try {
    // Helper processing closure transforming raw file blobs into standard base64 data strings
    const convertBlobToBase64 = (blob) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          // Extract the raw base64 portion out of the data URL layout string
          const base64String = reader.result.split(",")[1];
          resolve(base64String);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    };

    // Encode our active PDF state preview blob
    const base64PdfAttachment = await convertBlobToBase64(previewPdfBlob);

    // Assemble parameter keys perfectly aligning with your EmailJS template UI input tokens
    const emailParams = {
      pa_email: finalRecipient, 
      custom_message_body: customMessage || "Please find the attached onsite residential record sheet data log package below.",
      resident_name: userData?.service_user_name || logToSend.service_user_name || "Resident",
      support_worker_name: logToSend.support_worker_name || "N/A",
      session_date: logToSend.session_date ? new Date(logToSend.session_date).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
      
      // EmailJS handles this field as an immediate physical file attachment
      pdf_attachment: {
        name: `Support_Log_${logToSend.id || "Record"}.pdf`,
        data: base64PdfAttachment
      }
    };

    const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE;
    const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
      throw new Error("One or more Next.js EmailJS environment configuration variables are missing.");
    }

    const mailResponse = await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      emailParams,
      PUBLIC_KEY
    );

    if (mailResponse.status !== 200) {
      throw new Error(`EmailJS API rejected with status code: ${mailResponse.status}`);
    }

    toast.success(`Transcript package sent successfully to ${finalRecipient}`);
    closeEmailPipelineWorkflow();
  } catch (err) {
    console.error("EmailJS transmission channel exception error:", JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
    const detailedError = err?.text || err?.message || "Unknown client execution mismatch context.";
    toast.error(`Transmission Failed: ${detailedError}`);
    setIsSendingEmail(false);
  }
};

  return (
    <div className="w-full space-y-6">
      <Navbar />

      <div className="container mx-auto px-4 space-y-6">
        <div className="flex items-center justify-start">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-black hover:bg-[#ece6de]/50 px-3 py-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Logs
          </Button>
        </div>

        <PageBanner
          title="Onsite Support Logs"
          subtitle="View, track, manage and export historical support record history elements seamlessly."
        />

        <Card className="border border-black shadow-sm bg-[#FFFDD0]">
          <CardHeader className="border-b border-[#e1dbd2]/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
              <ClipboardList className="w-4 h-4" /> Session History
            </CardTitle>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 bg-[#fcfcfc] border border-[#e1dbd2] rounded-lg px-3 py-1 shadow-sm">
                <span className="text-[10px] font-black text-gray-400 uppercase whitespace-nowrap">Sort By</span>
                <select
                  className="bg-transparent text-xs font-bold text-black outline-none cursor-pointer py-1"
                  value={sortConfig ? `${sortConfig.key}-${sortConfig.direction}` : "session_date-desc"}
                  onChange={(e) => {
                    const [key, direction] = e.target.value.split("-");
                    setSortConfig({ key, direction });
                  }}
                >
                  <option value="session_date-desc">Date: Newest to Oldest</option>
                  <option value="session_date-asc">Date: Oldest to Newest</option>
                  <option value="support_worker_name-asc">Staff: A to Z</option>
                  <option value="support_worker_name-desc">Staff: Z to A</option>
                </select>
              </div>

              <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".pdf" className="hidden" disabled={isImporting} />

              <Button
                variant="outline"
                onClick={() => setIsExportModalOpen(true)}
                className="border-black text-black hover:bg-[#FFFDD0] h-9"
              >
                <Download className="mr-2 h-4 w-4" /> Export
              </Button>

              <Link href={`/onsite-support-logs/${id}/add`}>
                <Button variant="outline" className="border-black text-black hover:bg-[#FFFDF6] h-9">
                  <Plus className="mr-2 h-4 w-4" /> Add Support Log
                </Button>
              </Link>
            </div>
          </CardHeader>

          <CardContent className="pt-6">
            {sortedLogs?.length > 0 ? (
              <div className="overflow-x-auto border border-[#e1dbd2] rounded-xl bg-white shadow-sm">
                <table className="w-full text-left text-sm border-collapse border border-[#e1dbd2]">
                  <thead>
                    <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Edit</th>
                      <th className="py-4 px-4 cursor-pointer border-r border-[#e1dbd2]" onClick={toggleSortOrder}>
                        Support Date {sortOrder === "asc" ? "↑" : "↓"}
                      </th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Details</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Support Type</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Mode</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Duration</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Attachments</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Dispatch</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Copy</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2]">Created By</th>
                      <th className="py-4 px-4 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e1dbd2]">
                    {sortedLogs.map((log) => (
                      <tr
                        key={log.id}
                        className="hover:bg-[#fdfbf9] transition-colors group cursor-pointer"
                        onClick={() => setSelectedLog(log)}
                      >
                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-black"
                            onClick={() => router.push(`/onsite-support-logs/${log.id}/edit`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </td>

                        <td className="py-4 px-4 whitespace-nowrap font-bold text-black border-r border-[#e1dbd2]">
                          {log.session_date ? new Date(log.session_date).toLocaleDateString() : "N/A"}
                        </td>

                        <td className="py-4 px-4 text-xs text-gray-600 max-w-lg line-clamp-6 border-r border-[#e1dbd2]">
                          {log.notes}
                        </td>

                        <td className="py-4 px-4 border-r border-[#e1dbd2]">
                          <Badge variant="outline" className="text-[10px] uppercase border-black text-black">
                            {log.session_type}
                          </Badge>
                        </td>

                        <td className="py-4 px-4 text-black font-bold border-r capitalize border-[#e1dbd2]">
                          {log.session_mode}
                        </td>

                        <td className="py-4 px-4 font-mono text-xs text-black border-r border-[#e1dbd2]">
                          {log.duration}
                        </td>

                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          {log.file_url ? (
                            <div
                              onClick={() => {
                                setActivePreview({
                                  url: log.file_url,
                                  name: log.file_path || "Attachment File",
                                  type: getMediaType(log.file_url),
                                });
                              }}
                              className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit hover:bg-black hover:text-white transition-colors"
                            >
                              <FileText className="w-3 h-3" /> View
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">None</span>
                          )}
                        </td>

                        {/* WORKFLOW DISPATCH CHANNEL TRIPPED HERE */}
                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEmailActionClick(log)}
                            className="border-black text-black hover:bg-black hover:text-white transition-all h-7 px-2 text-[10px] font-black uppercase flex items-center gap-1"
                          >
                            <Mail className="h-3 w-3" />
                            Send Email
                          </Button>
                        </td>

                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleCopy(log)}>
                            {copiedId === log.id ? "Copied" : "Copy"}
                          </Button>
                        </td>

                        <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2]">
                          {log.support_worker_name}
                        </td>

                        <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600" onClick={() => handleDeleteLog(log)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground italic text-sm">
                No support logs found for this resident.
              </div>
            )}
          </CardContent>
        </Card>

        {/* ========================================================= */}
        {/* MODAL INTERFACE PHASES FOR EMAIL PIPELINE       */}
        {/* ========================================================= */}

        {/* PHASE 1: EMAIL CAPTURE DIALOG IF BLANK IN DB */}
        <Dialog open={currentEmailPhase === "MISSING_EMAIL"} onOpenChange={(open) => !open && closeEmailPipelineWorkflow()}>
          <DialogContent className="sm:max-w-md bg-[#FFFDD0] border border-black">
            <DialogHeader>
              <DialogTitle className="text-black flex items-center gap-2 uppercase font-black text-xs">
                <Mail className="w-4 h-4" /> Missing Profile Email Field
              </DialogTitle>
              <DialogDescription className="text-black/70 text-xs">
                No active Power of Attorney (PA) email is registered on this user profile card. Please enter one now to update the profile system card index.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-black">PA Destination Email Address</Label>
                <Input
                  type="email"
                  placeholder="representative@domain.com"
                  value={inputEmail}
                  onChange={(e) => setInputEmail(e.target.value)}
                  className="bg-white border-black/40 text-black"
                />
              </div>
              <DialogFooter className="pt-2 flex gap-2">
                <Button variant="outline" onClick={closeEmailPipelineWorkflow} className="border-black text-black bg-transparent">
                  Cancel
                </Button>
                <Button onClick={handleSaveEmailAndAdvance} className="bg-black text-white hover:bg-black/90">
                  Save Address & View PDF
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>

        {/* PHASE 2: VERIFICATION PREVIEW LAYER (SHOW GENERATED TABULAR PDF IN-APP) */}
        <Dialog open={currentEmailPhase === "PREVIEW_PDF"} onOpenChange={(open) => !open && closeEmailPipelineWorkflow()}>
          <DialogContent className="sm:max-w-3xl bg-white border border-black max-h-[90vh] flex flex-col">
            <DialogHeader className="border-b border-gray-100 pb-3">
              <DialogTitle className="text-black flex items-center gap-2 uppercase font-black text-xs tracking-wider">
                <FileCheck className="w-4 h-4 text-green-600" /> Phase 2: Verify Formatted PDF Transcript
              </DialogTitle>
              <DialogDescription className="text-xs">
                Please review the structural parameters mapped below before proceeding. You can also download a copy immediately if required.
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex-1 min-h-[50vh] bg-gray-100 rounded-lg overflow-hidden border my-2 relative">
              {previewPdfUrl && (
                <iframe 
                  src={`${previewPdfUrl}#toolbar=0`} 
                  className="w-full h-full border-0 bg-white" 
                  title="Pipeline Document Preview Snapshot"
                />
              )}
            </div>

            <DialogFooter className="border-t border-gray-100 pt-3 flex justify-between items-center w-full">
              <Button 
                variant="outline" 
                onClick={() => {
                  if (previewPdfBlob) {
                    const downloadLink = document.createElement("a");
                    downloadLink.href = previewPdfUrl;
                    downloadLink.download = `Draft_Verification_Transcript_${id}.pdf`;
                    downloadLink.click();
                  }
                }}
                className="border-gray-400 text-black font-semibold text-xs h-9"
              >
                <Download className="w-3.5 h-3.5 mr-1" /> Download Copy
              </Button>

              <div className="flex gap-2">
                <Button variant="ghost" onClick={closeEmailPipelineWorkflow} className="text-gray-500 text-xs">
                  Cancel
                </Button>
                <Button 
                  onClick={() => setCurrentEmailPhase("WRITE_MESSAGE")} 
                  className="bg-black text-white hover:bg-black/90 text-xs font-bold px-4 h-9"
                >
                  Looks Good, Write Message →
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* PHASE 3: CUSTOM EMAIL MESSAGE COMPOSER */}
        <Dialog open={currentEmailPhase === "WRITE_MESSAGE"} onOpenChange={(open) => !open && closeEmailPipelineWorkflow()}>
          <DialogContent className="sm:max-w-lg bg-[#FFFDD0] border border-black">
            <DialogHeader>
              <DialogTitle className="text-black flex items-center gap-2 uppercase font-black text-xs tracking-widest">
                <Send className="w-4 h-4 text-black" /> Phase 3: Compose Email Text Body
              </DialogTitle>
              <DialogDescription className="text-black/70 text-xs">
                Provide a customized notification message below. This will accompany the embedded cloud download link and metadata matrix values inside EmailJS.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-1">
                <Label className="text-[10px] font-black uppercase text-gray-500">Recipient Target (pa_email)</Label>
                <p className="text-xs font-bold text-black border border-black/10 bg-white/60 p-2 rounded">
                  {inputEmail || userData?.pa_email}
                </p>
              </div>
              
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-bold text-black">Email Message Body Context</Label>
                <Textarea
                  placeholder="Type an optional personalized message here..."
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  className="bg-white border-black/40 min-h-32 text-black text-xs placeholder:text-gray-400"
                  disabled={isSendingEmail}
                />
              </div>

              <DialogFooter className="pt-2 flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setCurrentEmailPhase("PREVIEW_PDF")} 
                  className="border-black text-black bg-transparent text-xs"
                  disabled={isSendingEmail}
                >
                  ← Back to Preview
                </Button>
                <Button 
                  onClick={executeFinalEmailTransmission} 
                  className="bg-black text-white hover:bg-black/90 font-bold text-xs px-4"
                  disabled={isSendingEmail}
                >
                  {isSendingEmail ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin mr-2" />
                      Executing EmailJS Transmission...
                    </>
                  ) : (
                    "Send Email via EmailJS"
                  )}
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>

        {/* --- STANDARD BASE MODALS (DELETE, HISTORY PREVIEW, ETC.) --- */}

                {/* DELETE CONFIRMATION */}
         <Dialog
          open={!!logToDelete}
          onOpenChange={(open) => !open && setLogToDelete(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-600 flex items-center gap-2">
                <ShieldAlert /> Confirm Deletion
              </DialogTitle>
              <DialogDescription>
                This action cannot be undone. This will permanently remove the
                log entry and its associated attachments.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm">
                Type <span className="font-bold text-red-600">DELETE</span> to
                confirm.
              </p>
              <Input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setLogToDelete(null)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  disabled={deleteConfirmText !== "DELETE" || isDeleting}
                  onClick={confirmDeleteLog}
                >
                  {isDeleting ? "Deleting..." : "Delete"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* EXPORT LOGS MODAL */}
        <Dialog open={isExportModalOpen} onOpenChange={setIsExportModalOpen}>
          <DialogContent className="sm:max-w-md bg-[#FFFDD0] border border-black">
            <DialogHeader>
              <DialogTitle className="text-black flex items-center gap-2">
                <Download className="w-5 h-5" /> Export Support Logs
              </DialogTitle>
              <DialogDescription className="text-black/70">
                Choose to export all historical logs or filter by a specific
                date range. The file will download as a PDF.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="space-y-4 bg-white p-4 rounded-xl border border-black/10">
                <Label className="text-xs font-bold uppercase text-black">
                  Export Date Range
                </Label>
                <div className="flex gap-4">
                  <div className="flex-1 space-y-2">
                    <Label className="text-[10px] text-gray-500 uppercase">
                      Start Date
                    </Label>
                    <Input
                      type="date"
                      value={exportStartDate}
                      onChange={(e) => setExportStartDate(e.target.value)}
                      className="bg-white border-[#e1dbd2]"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label className="text-[10px] text-gray-500 uppercase">
                      End Date
                    </Label>
                    <Input
                      type="date"
                      value={exportEndDate}
                      onChange={(e) => setExportEndDate(e.target.value)}
                      className="bg-white border-[#e1dbd2]"
                    />
                  </div>
                </div>
                <Button
                  className="w-full bg-black hover:bg-[#FFFDF6] text-white hover:text-black"
                  onClick={() => handleExportLogs("custom")}
                >
                  Export Selected Range
                </Button>
              </div>

              <div className="flex items-center gap-4">
                <Separator className="flex-1 bg-black/20" />
                <span className="text-xs font-bold text-black/40 uppercase">
                  OR
                </span>
                <Separator className="flex-1 bg-black/20" />
              </div>

              <div>
                <Button
                  variant="outline"
                  className="w-full border-black text-black bg-transparent hover:bg-white"
                  onClick={() => handleExportLogs("all")}
                >
                  Export All Logs
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Selected Log Drawer/Details Fallback Info Modal */}
         <Dialog
          open={!!selectedLog}
          onOpenChange={(open) => !open && setSelectedLog(null)}
        >
          <DialogContent className="sm:max-w-125 border-[#e1dbd2] rounded-xl flex flex-col max-h-[90vh]">
            <DialogHeader className="border-b border-[#f7f2e9] pb-4 shrink-0">
              <DialogTitle className="text-black flex items-center gap-2">
                <ClipboardList className="h-5 w-5" /> Support Log Details
              </DialogTitle>
            </DialogHeader>

            {selectedLog && (
              <div className="py-6 space-y-6 overflow-y-auto flex-1 pr-2 custom-scrollbar">
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Date & Time
                      </Label>
                      <p className="text-sm font-bold text-black">
                        {new Date(
                          selectedLog.session_date,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Duration
                      </Label>
                      <p className="text-sm font-bold text-black">
                        {selectedLog.duration}
                      </p>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Support Worker
                      </Label>
                      <p className="text-sm font-bold text-black">
                        {selectedLog.support_worker_name}
                      </p>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Session Type
                      </Label>
                      <div>
                        <Badge className="bg-black text-white text-[10px] uppercase">
                          {selectedLog.session_type}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Follow Up Date
                      </Label>
                      <p className="text-sm font-bold text-black">
                        {selectedLog.follow_up_date}
                      </p>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Session Mode
                      </Label>
                      <p className="text-sm font-bold capitalize text-black">
                        {selectedLog.session_mode}
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#fcfcfc] border border-[#e1dbd2] p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <Label className="text-[10px] font-black uppercase text-gray-400 block">
                        Detailed Notes
                      </Label>
                      <button
                        onClick={() => {
                          if (selectedLog?.notes) {
                            navigator.clipboard.writeText(selectedLog.notes);
                            toast.success("Notes copied to clipboard");
                          }
                        }}
                        className="flex items-center gap-1 text-[10px] font-black text-black transition-colors uppercase"
                      >
                        <Copy className="h-3 w-3" /> Copy
                      </button>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed italic whitespace-pre-wrap">
                      {selectedLog.notes ||
                        "No notes provided for this session."}
                    </p>
                  </div>

                  {selectedLog.file_url && (
                    <div className="flex items-center justify-between p-3 border border-black/20 bg-[#f1f8f5] rounded-lg">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-black" />
                        <span className="text-xs font-bold text-black">
                          Attached Record
                        </span>
                      </div>
                      <Button
                        size="sm"
                        className="bg-black hover:bg-[#fffdf6] text-white hover:text-black h-8 text-[10px] font-black border border-transparent hover:border-black transition-colors"
                        onClick={() => {
                          setActivePreview({
                            url: selectedLog.file_url,
                            name: selectedLog.file_path || "Attachment File",
                            type: getMediaType(selectedLog.file_url),
                          });
                        }}
                      >
                        VIEW ATTACHMENT
                      </Button>
                    </div>
                  )}
                </>
              </div>
            )}

            <DialogFooter className="border-t border-[#f7f2e9] pt-4 shrink-0">
              <Button
                variant="outline"
                onClick={() => setSelectedLog(null)}
                className="w-full"
              >
                Close Record
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* FILE PREVIEW OVERLAY */}
        {activePreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white border border-black rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
              <div className="flex justify-between items-center px-6 py-4 border-b bg-white">
                <div>
                  <span className="text-[10px] text-black/40 tracking-widest block uppercase font-bold">Document Preview</span>
                  <h3 className="text-sm font-bold text-black truncate">{activePreview.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => window.open(activePreview.url, "_blank")} className="text-xs font-bold"><ExternalLink size={12} className="mr-2" /> Open</Button>
                  <Button variant="ghost" size="icon" onClick={() => setActivePreview(null)} className="rounded-full"><X size={18} /></Button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center">
                {activePreview.type === "pdf" && <iframe src={`${activePreview.url}#toolbar=0`} className="w-full h-[65vh] border-none rounded-lg" title="PDF Preview" />}
                {activePreview.type === "image" && <img src={activePreview.url} alt="Preview" className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-sm" />}
                {["other", "unknown"].includes(activePreview.type) && (
                  <div className="p-8 text-center bg-white border rounded-2xl max-w-sm space-y-4">
                    <FileText size={32} className="mx-auto text-black/40" />
                    <p className="text-xs text-black/60">Preview unavailable. Download file directly.</p>
                    <Button onClick={() => window.open(activePreview.url, "_blank")} className="bg-black text-white w-full text-xs">Download File</Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}