// "use client";
// import React from "react";
// import {
//   FileText,
//   ExternalLink,
//   Plus,
//   Trash2,
//   ClipboardList,
//   Edit,
//   Copy,
//   Download,
//   Check,
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { Label } from "@/components/ui/label";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import Link from "next/link";

// const supabase = createClient();

// // --- Helper: Data Display Row ---
// const DataRow = ({ label, value }) => (
//   <div className="py-3 border-b border-black/10 flex justify-between items-center">
//     <span className="text-xs font-bold text-black/60 uppercase tracking-wider">
//       {label}
//     </span>
//     <span className="text-black font-semibold">{value || "N/A"}</span>
//   </div>
// );

// // --- Helper: Document Link Card ---
// const DocCard = ({ title, url, openDocument }) => {
//   if (!url) return null;

//   return (
//     <div
//       className="flex items-center justify-between p-4 bg-white border 
//     border-black rounded-xl shadow-sm hover:shadow-md transition-all"
//     >
//       <div className="flex items-center gap-3">
//         <div className="p-2 bg-[#e6f2ec] rounded-lg text-black">
//           <FileText size={18} />
//         </div>
//         <span className="text-sm font-bold text-black truncate max-w-50">
//           {title}
//         </span>
//       </div>
//       <button
//         onClick={() => openDocument && openDocument(url)}
//         className="p-2 text-black hover:bg-[#e6f2ec] rounded-lg"
//       >
//         <ExternalLink size={16} />
//       </button>
//     </div>
//   );
// };

// export default function SupportLogsTab({
//   logs = [], // Default fallback to empty array to prevent length crashes
//   id,
//   sortOrder,
//   router,
//   sortedLogs = [], // Default fallback
//   setSelectedLog,
//   handleDeleteLog,
//   handleCopy,
//   copiedId,
//   setIsExportModalOpen,
//   setDeleteAllTarget,
//   setIsDeleteAllModalOpen,
//   toggleSortOrder,
//   sortConfig = { key: "session_date", direction: "desc" }, // Default fallback
//   setSortConfig,
//   openDocument, // Passed down from main profile logic
// }) {
//   return (
//     <div className="space-y-6">
//       <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//         <CardHeader className="border-b border-[#e1dbd2]/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
//           <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
//             <ClipboardList className="w-4 h-4" /> Session History
//           </CardTitle>

//           <div className="flex flex-wrap items-center gap-3">
//             <div className="flex flex-wrap items-center gap-3">
//               {logs?.length > 0 && (
//                 <Button
//                   variant="destructive"
//                   size="sm"
//                   className="h-9"
//                   onClick={() => {
//                     setDeleteAllTarget("logs");
//                     setIsDeleteAllModalOpen(true);
//                   }}
//                 >
//                   <Trash2 className="mr-2 h-4 w-4" /> Delete All Logs
//                 </Button>
//               )}
//             </div>

//             {/* DEDICATED SORTING SELECT */}
//             <div className="flex items-center gap-2 bg-[#fcfcfc] border border-[#e1dbd2] rounded-lg px-3 py-1 shadow-sm">
//               <Label className="text-[10px] font-black text-gray-400 uppercase whitespace-nowrap">
//                 Sort By
//               </Label>
//               <select
//                 className="bg-transparent text-xs font-bold text-black outline-none cursor-pointer py-1"
//                 value={sortConfig ? `${sortConfig.key}-${sortConfig.direction}` : "session_date-desc"}
//                 onChange={(e) => {
//                   if (setSortConfig) {
//                     const [key, direction] = e.target.value.split("-");
//                     setSortConfig({ key, direction });
//                   }
//                 }}
//               >
//                 <option value="session_date-desc">
//                   Date: Newest to Oldest
//                 </option>
//                 <option value="session_date-asc">Date: Oldest to Newest</option>
//                 <option value="support_worker_name-asc">Staff: A to Z</option>
//                 <option value="support_worker_name-desc">Staff: Z to A</option>
//                 <option value="session_type-asc">Type: A to Z</option>
//                 <option value="session_type-desc">Type: Z to A</option>
//               </select>
//             </div>

//             <Button
//               variant="outline"
//               onClick={() => setIsExportModalOpen && setIsExportModalOpen(true)}
//               className="border-black text-black hover:bg-[#FFFDD0] h-9"
//             >
//               <Download className="mr-2 h-4 w-4" /> Export
//             </Button>

//             <Link href={`/service-users/${id}/add`}>
//               <Button
//                 variant="outline"
//                 className="border-black text-black hover:bg-[#FFFDF6] hover:text-black h-9"
//               >
//                 <Plus className="mr-2 h-4 w-4" /> Add Support Log
//               </Button>
//             </Link>
//           </div>
//         </CardHeader>
//         <CardContent className="pt-6">
//           {sortedLogs?.length > 0 ? (
//             <div className="overflow-hidden border border-[#e1dbd2] rounded-xl bg-white shadow-sm">
//               <table className="w-full text-left text-sm border-collapse border border-[#e1dbd2]">
//                 <thead>
//                   <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
//                     <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                       Edit
//                     </th>
//                     <th
//                       className="py-4 px-4 cursor-pointer hover:bg-[#ece6de] transition-colors border-r border-[#e1dbd2]"
//                       onClick={toggleSortOrder}
//                     >
//                       <div className="flex flex-col items-start leading-tight">
//                         <span className="flex items-center gap-1 font-semibold">
//                           Support Date {sortOrder === "asc" ? "↑" : "↓"}
//                         </span>
//                         <span className="text-[8px] opacity-50">
//                           ({sortOrder === "asc" ? "Oldest" : "Youngest"})
//                         </span>
//                       </div>
//                     </th>
//                     <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                       Details
//                     </th>
//                     <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                       Support Type
//                     </th>
//                     <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                       Mode
//                     </th>
//                     <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                       Duration
//                     </th>
//                     <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                       Attachments
//                     </th>
//                     <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                       Copy
//                     </th>
//                     <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                       Created By
//                     </th>
//                     <th className="py-4 px-4 text-right">Delete</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-[#e1dbd2]">
//                   {sortedLogs.map((log) => (
//                     <tr
//                       key={log.id}
//                       className="hover:bg-[#fdfbf9] transition-colors group cursor-pointer"
//                       onClick={() => setSelectedLog && setSelectedLog(log)}
//                     >
//                       <td
//                         className="py-4 px-4 border-r border-[#e1dbd2]"
//                         onClick={(e) => e.stopPropagation()}
//                       >
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-8 w-8 text-black hover:bg-[#ece6de]"
//                           onClick={() =>
//                             router?.push(`/service-users/${log.id}/editSupport`)
//                           }
//                         >
//                           <Edit className="h-4 w-4" />
//                         </Button>
//                       </td>

//                       <td className="py-4 px-4 whitespace-nowrap font-bold text-black border-r border-[#e1dbd2]">
//                         {log.session_date ? new Date(log.session_date).toLocaleDateString() : "N/A"}
//                       </td>

//                       <td
//                         className="py-4 px-4 text-xs text-gray-600 max-w-lg whitespace-normal line-clamp-6 border-r border-[#e1dbd2]"
//                         title={log.notes}
//                       >
//                         {log.notes}
//                       </td>

//                       <td className="py-4 px-4 border-r border-[#e1dbd2]">
//                         <Badge
//                           variant="outline"
//                           className="text-[10px] uppercase border-black text-black"
//                         >
//                           {log.session_type}
//                         </Badge>
//                       </td>

//                       <td className="py-4 px-4 text-black font-bold border-r capitalize border-[#e1dbd2]">
//                         {log.session_mode}
//                       </td>

//                       <td className="py-4 px-4 font-mono text-xs text-black border-r border-[#e1dbd2]">
//                         {log.duration}
//                       </td>

//                       <td className="py-4 px-4 border-r border-[#e1dbd2]">
//                         {log.file_url ? (
//                           <div 
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               openDocument && openDocument(log.file_url);
//                             }}
//                             className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit cursor-pointer hover:bg-black hover:text-white transition-colors"
//                           >
//                             <FileText className="w-3 h-3" /> View
//                           </div>
//                         ) : (
//                           <span className="text-[10px] text-gray-400 italic">
//                             None
//                           </span>
//                         )}
//                       </td>

//                       <td
//                         className="py-4 px-4 border-r border-[#e1dbd2] relative"
//                         onClick={(e) => e.stopPropagation()}
//                       >
//                         <Button
//                           variant="ghost"
//                           size="sm"
//                           className={`h-8 px-2 transition-all ${
//                             copiedId === log.id
//                               ? "text-black bg-green-50"
//                               : "text-black hover:bg-[#ece6de]"
//                           }`}
//                           onClick={() => handleCopy && handleCopy(log)}
//                         >
//                           {copiedId === log.id ? (
//                             <>
//                               <Check className="h-3 w-3 mr-1" />
//                               <span className="text-[10px]">Copied</span>
//                             </>
//                           ) : (
//                             <>
//                               <Copy className="h-3 w-3 mr-1" />
//                               <span className="text-[10px]">Copy</span>
//                             </>
//                           )}
//                         </Button>
//                       </td>

//                       <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2]">
//                         {log.support_worker_name}
//                       </td>

//                       <td
//                         className="py-4 px-4 text-right"
//                         onClick={(e) => e.stopPropagation()}
//                       >
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-8 w-8 text-red-600 hover:bg-red-50"
//                           onClick={() => handleDeleteLog && handleDeleteLog(log)}
//                         >
//                           <Trash2 className="h-4 w-4" />
//                         </Button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           ) : (
//             <div className="text-center py-12 text-muted-foreground italic text-sm">
//               No support logs found for this resident.
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }


"use client";
import React, { useRef, useState } from "react";
import {
  FileText,
  ExternalLink,
  Plus,
  Trash2,
  ClipboardList,
  Edit,
  Copy,
  Download,
  Upload,
  Check,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const supabase = createClient();

export default function SupportLogsTab({
  logs = [], 
  id, // Resident / Service User ID
  sortOrder,
  router,
  sortedLogs = [], 
  setSelectedLog,
  handleDeleteLog,
  handleCopy,
  copiedId,
  setIsExportModalOpen,
  setDeleteAllTarget,
  setIsDeleteAllModalOpen,
  toggleSortOrder,
  sortConfig = { key: "session_date", direction: "desc" }, 
  setSortConfig,
  openDocument, 
}) {
  const fileInputRef = useRef(null);
  const [isImporting, setIsImporting] = useState(false);

  // Read PDF, send to backend parser, and save to Supabase
  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("residentId", id); // Passes active service user record ID context

      // 1. Fetch the active user's authorization session token from the browser client
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;

      if (!accessToken) {
        alert("Your login session has expired. Please log out and sign back in.");
        setIsImporting(false);
        return;
      }

      // 2. Transmit payload over network passing authorization headers
      const response = await fetch("/api/import-pdf-logs", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to process database import.");
      }

      alert(`Success! Imported ${result.count} logs into table.`);
      
      if (router) {
        router.refresh(); // Tells Next.js to pull the newly appended logs rows onto the dashboard view
      }
    } catch (error) {
      console.error("Frontend Import Error:", error);
      alert(`Import error encountered: ${error.message}`);
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset input selection
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border border-black shadow-sm bg-[#FFFDD0]">
        <CardHeader className="border-b border-[#e1dbd2]/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
            <ClipboardList className="w-4 h-4" /> Session History
          </CardTitle>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {logs?.length > 0 && (
                // <Button
                //   variant="destructive"
                //   size="sm"
                //   className="h-9 opacity-50 cursor-not-allowed pointer-events-none"
                //   disabled={true}
                //   onClick={() => {
                //     setDeleteAllTarget("logs");
                //     setIsDeleteAllModalOpen(true);
                //   }}
                // >
                //   <Trash2 className="mr-2 h-4 w-4" /> Delete All Logs
                // </Button>

                <Button
                   variant="destructive"
                   size="sm"
                   className="h-9"
                   onClick={() => {
                     setDeleteAllTarget("logs");
                     setIsDeleteAllModalOpen(true);
                   }}
                 >
                   <Trash2 className="mr-2 h-4 w-4" /> Delete All Logs
                 </Button>
              )}
            </div>

            {/* DEDICATED SORTING SELECT */}
            <div className="flex items-center gap-2 bg-[#fcfcfc] border border-[#e1dbd2] rounded-lg px-3 py-1 shadow-sm">
              <Label className="text-[10px] font-black text-gray-400 uppercase whitespace-nowrap">
                Sort By
              </Label>
              <select
                className="bg-transparent text-xs font-bold text-black outline-none cursor-pointer py-1"
                value={sortConfig ? `${sortConfig.key}-${sortConfig.direction}` : "session_date-desc"}
                onChange={(e) => {
                  if (setSortConfig) {
                    const [key, direction] = e.target.value.split("-");
                    setSortConfig({ key, direction });
                  }
                }}
              >
                <option value="session_date-desc">Date: Newest to Oldest</option>
                <option value="session_date-asc">Date: Oldest to Newest</option>
                <option value="support_worker_name-asc">Staff: A to Z</option>
                <option value="support_worker_name-desc">Staff: Z to A</option>
                <option value="session_type-asc">Type: A to Z</option>
                <option value="session_type-desc">Type: Z to A</option>
              </select>
            </div>

            {/* HIDDEN FILE INPUT */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImport}
              accept=".pdf"
              className="hidden"
              disabled={isImporting}
            />
            
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="border-black text-black hover:bg-[#FFFDD0] h-9"
              disabled={isImporting}
            >
              {isImporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" /> Import PDF
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={() => setIsExportModalOpen && setIsExportModalOpen(true)}
              className="border-black text-black hover:bg-[#FFFDD0] h-9"
            >
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>

            <Link href={`/service-users/${id}/add`}>
              <Button
                variant="outline"
                className="border-black text-black hover:bg-[#FFFDF6] hover:text-black h-9"
              >
                <Plus className="mr-2 h-4 w-4" /> Add Support Log
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {sortedLogs?.length > 0 ? (
            <div className="overflow-hidden border border-[#e1dbd2] rounded-xl bg-white shadow-sm">
              <table className="w-full text-left text-sm border-collapse border border-[#e1dbd2]">
                <thead>
                  <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
                    <th className="py-4 px-4 border-r border-[#e1dbd2]">Edit</th>
                    <th
                      className="py-4 px-4 cursor-pointer hover:bg-[#ece6de] transition-colors border-r border-[#e1dbd2]"
                      onClick={toggleSortOrder}
                    >
                      <div className="flex flex-col items-start leading-tight">
                        <span className="flex items-center gap-1 font-semibold">
                          Support Date {sortOrder === "asc" ? "↑" : "↓"}
                        </span>
                        <span className="text-[8px] opacity-50">
                          ({sortOrder === "asc" ? "Oldest" : "Youngest"})
                        </span>
                      </div>
                    </th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2]">Details</th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2]">Support Type</th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2]">Mode</th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2]">Duration</th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2]">Attachments</th>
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
                      onClick={() => setSelectedLog && setSelectedLog(log)}
                    >
                      <td
                        className="py-4 px-4 border-r border-[#e1dbd2]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-black hover:bg-[#ece6de]"
                          onClick={() =>
                            router?.push(`/service-users/${log.id}/editSupport`)
                          }
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap font-bold text-black border-r border-[#e1dbd2]">
                        {log.session_date ? new Date(log.session_date).toLocaleDateString() : "N/A"}
                      </td>

                      <td
                        className="py-4 px-4 text-xs text-gray-600 max-w-lg whitespace-normal line-clamp-6 border-r border-[#e1dbd2]"
                        title={log.notes}
                      >
                        {log.notes}
                      </td>

                      <td className="py-4 px-4 border-r border-[#e1dbd2]">
                        <Badge
                          variant="outline"
                          className="text-[10px] uppercase border-black text-black"
                        >
                          {log.session_type}
                        </Badge>
                      </td>

                      <td className="py-4 px-4 text-black font-bold border-r capitalize border-[#e1dbd2]">
                        {log.session_mode}
                      </td>

                      <td className="py-4 px-4 font-mono text-xs text-black border-r border-[#e1dbd2]">
                        {log.duration}
                      </td>

                      <td className="py-4 px-4 border-r border-[#e1dbd2]">
                        {log.file_url ? (
                          <div 
                            onClick={(e) => {
                              e.stopPropagation();
                              openDocument && openDocument(log.file_url);
                            }}
                            className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit cursor-pointer hover:bg-black hover:text-white transition-colors"
                          >
                            <FileText className="w-3 h-3" /> View
                          </div>
                        ) : (
                          <span className="text-[10px] text-gray-400 italic">None</span>
                        )}
                      </td>

                      <td
                        className="py-4 px-4 border-r border-[#e1dbd2] relative"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-8 px-2 transition-all ${
                            copiedId === log.id
                              ? "text-black bg-green-50"
                              : "text-black hover:bg-[#ece6de]"
                          }`}
                          onClick={() => handleCopy && handleCopy(log)}
                        >
                          {copiedId === log.id ? (
                            <>
                              <Check className="h-3 w-3 mr-1" />
                              <span className="text-[10px]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3 mr-1" />
                              <span className="text-[10px]">Copy</span>
                            </>
                          )}
                        </Button>
                      </td>

                      <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2]">
                        {log.support_worker_name}
                      </td>

                      <td
                        className="py-4 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-600 hover:bg-red-50"
                          onClick={() => handleDeleteLog && handleDeleteLog(log)}
                        >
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
    </div>
  );
}