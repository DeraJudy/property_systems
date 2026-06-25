// "use client";

// import React from "react";
// import {
//   ArrowLeft,
//   User,
//   FileText,
//   ExternalLink,
//   Loader2,
//   Phone,
//   Mail,
//   Users,
//   Calendar,
//   Plus,
//   Trash2,
//   ClipboardList,
//   Edit,
//   Upload,
//   ShieldAlert,
//   Home,
//   Clock,
//   Copy,
//   Play,
//   Video,
//   Fingerprint,
//   ImageIcon,
//   Download,
//   Check,
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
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
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Separator } from "@/components/ui/separator";
// import SignatureCanvas from "react-signature-canvas";
// import Link from "next/link";


// export default function KeyWorkingSessionsTab({
//   kwsDocs,
//   setIsUploadModalOpen,
//   setSelectedKWSId,
//   setEditingId,
//   setKwsName,
//   setDocUrl,
//   setMediaUrl,
//   setSessionDate,
//   setViewingMedia,
//   setDocToDelete,
//   setDeleteAllTarget,
//   setIsDeleteAllModalOpen,
//   openDocument,
// }) {
//   return (
//     // Paste ONLY the content that was inside your <TabsContent value="kws">
//     <div className="space-y-6 mt-20">
//       {/* ... your key working session cards/tables layout ... */}

//       <div className="border border-black shadow-sm bg-[#FFFDD0] p-8 rounded-2xl">
//         <div className="flex justify-between items-center mb-8">
//           <div>
//             <h2 className="text-2xl font-bold text-black">
//               Key Working Sessions
//             </h2>
//             <p className="text-sm text-gray-500">
//               Audit trail of session evidence and documents
//             </p>
//           </div>
//           <div className="flex gap-2">
//             {kwsDocs.length > 0 && (
//               <Button
//                 variant="destructive"
//                 onClick={() => {
//                   setDeleteAllTarget("kws");
//                   setIsDeleteAllModalOpen(true);
//                 }}
//               >
//                 <Trash2 size={20} className="mr-2" /> Delete All Sessions
//               </Button>
//             )}
//             {/* Existing New Session Record Button... */}

//             <Button
//               onClick={() => setIsUploadModalOpen(true)}
//               className=" text-white"
//             >
//               <Plus size={20} className="mr-2" /> New Session Record
//             </Button>
//           </div>
//         </div>

//         <div className="border rounded-xl bg-white overflow-hidden shadow-sm">
//           {/* --- KWS Table Layout (Around Line 750) --- */}
//           <div className="border rounded-xl bg-white overflow-hidden shadow-sm">
//             <table className="w-full text-left border-collapse">
//               <thead className="bg-[#fcfcfc] border-b border-[#e1dbd2]">
//                 <tr>
//                   <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black">
//                     Title
//                   </th>
//                   <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black">
//                     Attachment
//                   </th>
//                   <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
//                     Media
//                   </th>
//                   {/* <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
//                     Service User Sign
//                   </th> */}
//                   {/* <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
//                     Support Worker Sign
//                   </th> */}
//                   <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-right">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-[#f7f2e9]">
//                 {kwsDocs.map((doc) => (
//                   <tr
//                     key={doc.id}
//                     className="hover:bg-[#f1f8f5]/50 transition-colors group"
//                   >
//                     <td className="p-4 text-sm font-bold text-black">
//                       {doc.kws_name}
//                     </td>

//                     <td className="p-4">
//                       {doc.doc_url && (
//                         <Button
//                           variant="ghost"
//                           className="h-7 text-[10px] font-black bg-[#f1f8f5] text-black"
//                           onClick={() => openDocument(doc.doc_url)}
//                         >
//                           <FileText className="w-3.5 h-3.5 mr-1" /> VIEW DOC
//                         </Button>
//                       )}
//                     </td>

//                     <td className="p-4 text-center">
//                       {doc.media_url && (
//                         <div
//                           className="relative h-10 w-16 mx-auto bg-black rounded cursor-pointer overflow-hidden group/media"
//                           onClick={() => setViewingMedia(doc.media_url)}
//                         >
//                           <Play className="absolute inset-0 m-auto text-white w-3 h-3 fill-white z-10" />
//                           <video
//                             src={doc.media_url}
//                             className="object-cover w-full h-full opacity-60"
//                           />
//                         </div>
//                       )}
//                     </td>

//                     {/* Service User Signature Column */}
//                     {/* <td className="p-4 text-center">
//                       {doc.service_user_signature ? (
//                         <div className="relative inline-block group/sig">
//                           <img
//                             src={doc.service_user_signature}
//                             alt="Sign"
//                             className="h-8 border bg-white rounded mx-auto cursor-pointer hover:border-blue-400 transition-all"
//                           />
//                           <button
//                             onClick={() => {
//                               setSigningContext({
//                                 logId: doc.id,
//                                 type: "user",
//                                 table: "kws",
//                               });
//                               setIsSignatureModalOpen(true);
//                             }}
//                             className="absolute -top-2 -right-2 bg-blue-600 text-white p-1 rounded-full opacity-0 group-hover/sig:opacity-100 transition-opacity shadow-lg"
//                             title="Edit Signature"
//                           >
//                             <Edit size={10} />
//                           </button>
//                         </div>
//                       ) : (
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           className="text-[10px] h-7 border-dashed border-black/30"
//                           onClick={() => {
//                             setSigningContext({
//                               logId: doc.id,
//                               type: "user",
//                               table: "kws",
//                             });
//                             setIsSignatureModalOpen(true);
//                           }}
//                         >
//                           Sign
//                         </Button>
//                       )}
//                     </td> */}

//                     {/* Support Worker Signature Column */}
//                     {/* <td className="p-4 text-center">
//                       {doc.support_worker_signature ? (
//                         <div className="relative inline-block group/sig">
//                           <img
//                             src={doc.support_worker_signature}
//                             alt="Sign"
//                             className="h-8 border bg-white rounded mx-auto cursor-pointer hover:border-blue-400 transition-all"
//                           />
//                           <button
//                             onClick={() => {
//                               setSigningContext({
//                                 logId: doc.id,
//                                 type: "worker",
//                                 table: "kws",
//                               });
//                               setIsSignatureModalOpen(true);
//                             }}
//                             className="absolute -top-2 -right-2 bg-blue-600 text-white p-1 rounded-full opacity-0 group-hover/sig:opacity-100 transition-opacity shadow-lg"
//                             title="Edit Signature"
//                           >
//                             <Edit size={10} />
//                           </button>
//                         </div>
//                       ) : (
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           className="text-[10px] h-7 border-dashed border-black/30"
//                           onClick={() => {
//                             setSigningContext({
//                               logId: doc.id,
//                               type: "worker",
//                               table: "kws",
//                             });
//                             setIsSignatureModalOpen(true);
//                           }}
//                         >
//                           Sign
//                         </Button>
//                       )}
//                     </td> */}

//                     <td className="p-4 text-right">
//                       <div className="flex justify-end gap-1">
//                         <Button
//                           size="icon"
//                           variant="ghost"
//                           className="h-8 w-8 text-black"
//                           onClick={() => {
//                             setEditingId(doc.id);
//                             setKwsName(doc.kws_name);
//                             setDocUrl(doc.doc_url);
//                             setMediaUrl(doc.media_url);
//                             setIsUploadModalOpen(true);
//                           }}
//                         >
//                           <Edit size={15} />
//                         </Button>
//                         <Button
//                           size="icon"
//                           variant="ghost"
//                           className="h-8 w-8 text-red-500"
//                           onClick={() => setDocToDelete(doc)}
//                         >
//                           <Trash2 size={15} />
//                         </Button>
//                       </div>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }









"use client";

import React from "react";
import {
  Plus,
  Trash2,
  FileText,
  Play,
  Edit,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function KeyWorkingSessionsTab({
  kwsDocs = [],
  setIsUploadModalOpen,
  setEditingId,
  setKwsName,
  setDocUrl,
  setMediaUrl,
  setViewingMedia,
  setDocToDelete,
  setDeleteAllTarget,
  setIsDeleteAllModalOpen,
  openDocument,
}) {
  return (
    <div className="w-full max-w-5xl mx-auto py-6 md:py-10 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase font-bold tracking-wider text-emerald-800 bg-emerald-50 
            py-1 rounded">
              Key Working Sessions
            </span>
          </div>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            {kwsDocs.length} {kwsDocs.length === 1 ? "session" : "sessions"} recorded
          </p>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {kwsDocs.length > 0 && (
            <Button
              variant="outline"
              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 text-xs h-9"
              onClick={() => {
                setDeleteAllTarget("kws");
                setIsDeleteAllModalOpen(true);
              }}
            >
              <Trash2 size={14} className="mr-1.5" /> Delete All
            </Button>
          )}

          <Button
            onClick={() => setIsUploadModalOpen(true)}
            className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs h-9 font-medium shadow-sm transition-colors"
          >
            <Plus size={14} className="mr-1.5" /> Add session
          </Button>
        </div>
      </div>

      {/* Session Cards List */}
      <div className="space-y-4">
        {kwsDocs.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-gray-200 rounded-2xl bg-white">
            <p className="text-sm text-gray-500">No session records found.</p>
          </div>
        ) : (
          kwsDocs.map((doc) => {
            // Determine columns or styling based on media availability
            const hasDoc = !!doc.doc_url;
            const hasMedia = !!doc.media_url;

            return (
              <div
                key={doc.id}
                className="bg-white border border-[#E9E6DF] rounded-xl p-4 md:p-6 shadow-sm hover:shadow-md transition-shadow relative group"
              >
                {/* Meta Header */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  {doc.author && (
                    <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
                      <span className="w-4 h-4 rounded-full bg-emerald-600 text-[9px] font-bold text-white flex items-center justify-center uppercase">
                        {doc.author.substring(0, 2)}
                      </span>
                      <span className="text-[11px] text-gray-600 font-medium">
                        {doc.author}
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="space-y-2 mb-4">
                  <h3 className="text-base font-bold text-gray-900">
                    {doc.kws_name}
                  </h3>
                  {doc.description && (
                    <p className="text-xs md:text-sm text-gray-600 leading-relaxed max-w-2xl">
                      {doc.description}
                    </p>
                  )}
                  {doc.goal && (
                    <p className="text-xs text-emerald-700 font-medium bg-emerald-50/50 inline-block px-2 py-1 rounded border border-emerald-100/50 mt-1">
                      ↳ Goal: {doc.goal}
                    </p>
                  )}
                </div>

                {/* Attachments / Assets Bar */}
                {(hasDoc || hasMedia) && (
                  <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-100">
                    {/* Document Button */}
                    {hasDoc && (
                      <button
                        onClick={() => openDocument(doc.doc_url)}
                        className="flex items-center gap-2 bg-[#F4F1EA] hover:bg-[#EAE5DA] border border-[#DDD8CD] rounded-md px-3 py-1.5 transition-colors text-left group/btn"
                      >
                        <FileText size={14} className="text-gray-600" />
                        <span className="text-xs font-medium text-gray-800 max-w-[180px] truncate">
                          {doc.doc_name || "kws_record.pdf"}
                        </span>
                      </button>
                    )}

                    {/* Media/Video Preview Element */}
                    {hasMedia && (
                      <div
                        onClick={() => setViewingMedia(doc.media_url)}
                        className="relative h-9 w-16 bg-black rounded border border-gray-800 cursor-pointer overflow-hidden group/media shadow-inner flex items-center justify-center transition-opacity hover:opacity-90"
                      >
                        <Play className="absolute text-white w-3 h-3 fill-white z-10 transition-transform group-hover/media:scale-110" />
                        <video
                          src={doc.media_url}
                          className="object-cover w-full h-full opacity-60 pointer-events-none"
                          muted
                          playsInline
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Quick Action Overlay Tools */}
                <div className="absolute bottom-4 right-4 md:top-4 md:bottom-auto flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity bg-white/90 p-1 rounded-lg backdrop-blur-xs">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-gray-500 hover:text-black hover:bg-gray-100 rounded-md"
                    onClick={() => {
                      setEditingId(doc.id);
                      setKwsName(doc.kws_name);
                      setDocUrl(doc.doc_url);
                      setMediaUrl(doc.media_url);
                      setIsUploadModalOpen(true);
                    }}
                  >
                    <Edit size={14} />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-md"
                    onClick={() => setDocToDelete(doc)}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}