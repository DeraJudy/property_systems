// "use client";

// import React from "react";
// import {
//   Plus,
//   Trash2,
//   FileText,
//   Play,
//   Edit,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";

// export default function KeyWorkingSessionsTab({
//   kwsDocs = [],
//   setIsUploadModalOpen,
//   setEditingId,
//   setKwsName,
//   setDocUrl,
//   setMediaUrl,
//   setViewingMedia,
//   setDocToDelete,
//   setDeleteAllTarget,
//   setIsDeleteAllModalOpen,
//   openDocument,
// }) {
//   return (
//     <div className="w-full px-1 mx-auto py-6 md:py-10 space-y-6">
//       {/* Header Section */}
//       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
//         <div>
//           <div className="flex items-center gap-3">
//             <span className="text-xs uppercase font-bold tracking-wider text-emerald-800 bg-emerald-50 
//             py-1 rounded">
//               Key Working Sessions
//             </span>
//           </div>
//           <p className="text-xs md:text-sm text-gray-500 mt-1">
//             {kwsDocs.length} {kwsDocs.length === 1 ? "session" : "sessions"} recorded
//           </p>
//         </div>

//         <div className="flex items-center gap-2 self-end sm:self-auto">
//           {kwsDocs.length > 0 && (
//             <Button
//               variant="outline"
//               className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 text-xs h-9"
//               onClick={() => {
//                 setDeleteAllTarget("kws");
//                 setIsDeleteAllModalOpen(true);
//               }}
//             >
//               <Trash2 size={14} className="mr-1.5" /> Delete All
//             </Button>
//           )}

//           <Button
//             onClick={() => setIsUploadModalOpen(true)}
//             className="bg-[#2D6A4F] hover:bg-[#1B4332] text-white text-xs h-9 font-medium shadow-sm transition-colors"
//           >
//             <Plus size={14} className="mr-1.5" /> Add session
//           </Button>
//         </div>
//       </div>

//       {/* Session Cards List */}
//       <div className="space-y-4">
//         {kwsDocs.length === 0 ? (
//           <div className="text-center py-12 border border-dashed border-gray-200 rounded-2xl bg-white">
//             <p className="text-sm text-gray-500">No session records found.</p>
//           </div>
//         ) : (
//           kwsDocs.map((doc) => {
//             // Determine columns or styling based on media availability
//             const hasDoc = !!doc.doc_url;
//             const hasMedia = !!doc.media_url;

//             return (
//               <div
//                 key={doc.id}
//                 className="bg-white border border-[#E9E6DF] rounded-xl p-4 md:p-6 shadow-sm hover:shadow-md transition-shadow relative group"
//               >
//                 {/* Meta Header */}
//                 <div className="flex items-center justify-between gap-2 mb-3">
//                   {doc.author && (
//                     <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
//                       <span className="w-4 h-4 rounded-full bg-emerald-600 text-[9px] font-bold text-white flex items-center justify-center uppercase">
//                         {doc.author.substring(0, 2)}
//                       </span>
//                       <span className="text-[11px] text-gray-600 font-medium">
//                         {doc.author}
//                       </span>
//                     </div>
//                   )}
//                 </div>

//                 {/* Content */}
//                 <div className="space-y-2 mb-4">
//                   <h3 className="text-base font-bold text-gray-900">
//                     {doc.kws_name}
//                   </h3>
//                   {doc.description && (
//                     <p className="text-xs md:text-sm text-gray-600 leading-relaxed max-w-2xl">
//                       {doc.description}
//                     </p>
//                   )}
//                   {doc.goal && (
//                     <p className="text-xs text-emerald-700 font-medium bg-emerald-50/50 inline-block px-2 py-1 rounded border border-emerald-100/50 mt-1">
//                       ↳ Goal: {doc.goal}
//                     </p>
//                   )}
//                 </div>

//                 {/* Attachments / Assets Bar */}
//                 {(hasDoc || hasMedia) && (
//                   <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-100">
//                     {/* Document Button */}
//                     {hasDoc && (
//                       <button
//                         onClick={() => openDocument(doc.doc_url)}
//                         className="flex items-center gap-2 bg-[#F4F1EA] hover:bg-[#EAE5DA] border border-[#DDD8CD] rounded-md px-3 py-1.5 transition-colors text-left group/btn"
//                       >
//                         <FileText size={14} className="text-gray-600" />
//                         <span className="text-xs font-medium text-gray-800 max-w-45 truncate">
//                           {doc.doc_name || "kws_record.pdf"}
//                         </span>
//                       </button>
//                     )}

//                     {/* Media/Video Preview Element */}
//                     {hasMedia && (
//                       <div
//                         onClick={() => setViewingMedia(doc.media_url)}
//                         className="relative h-9 w-16 bg-black rounded border border-gray-800 cursor-pointer overflow-hidden group/media shadow-inner flex items-center justify-center transition-opacity hover:opacity-90"
//                       >
//                         <Play className="absolute text-white w-3 h-3 fill-white z-10 transition-transform group-hover/media:scale-110" />
//                         <video
//                           src={doc.media_url}
//                           className="object-cover w-full h-full opacity-60 pointer-events-none"
//                           muted
//                           playsInline
//                         />
//                       </div>
//                     )}
//                   </div>
//                 )}

//                 {/* Quick Action Overlay Tools */}
//                 <div className="absolute bottom-4 right-4 md:top-4 md:bottom-auto flex items-center gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity bg-white/90 p-1 rounded-lg backdrop-blur-xs">
//                   <Button
//                     size="icon"
//                     variant="ghost"
//                     className="h-8 w-8 text-gray-500 hover:text-black hover:bg-gray-100 rounded-md"
//                     onClick={() => {
//                       setEditingId(doc.id);
//                       setKwsName(doc.kws_name);
//                       setDocUrl(doc.doc_url);
//                       setMediaUrl(doc.media_url);
//                       setIsUploadModalOpen(true);
//                     }}
//                   >
//                     <Edit size={14} />
//                   </Button>
//                   <Button
//                     size="icon"
//                     variant="ghost"
//                     className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-md"
//                     onClick={() => setDocToDelete(doc)}
//                   >
//                     <Trash2 size={14} />
//                   </Button>
//                 </div>
//               </div>
//             );
//           })
//         )}
//       </div>
//     </div>
//   );
// }










"use client";

import React, { useState } from "react";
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
  // Performance optimization: Track which video is actively hovered to load it lazily
  const [hoveredVideoId, setHoveredVideoId] = useState(null);

  return (
    <div className="w-full px-1 mx-auto py-6 md:py-10 space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase font-bold tracking-wider text-black bg-gray-100 py-1 px-2 rounded">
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
            className="bg-black hover:bg-gray-800 text-white text-xs h-9 font-medium shadow-sm transition-colors"
          >
            <Plus size={14} className="mr-1.5" /> Add session
          </Button>
        </div>
      </div>

      {/* Session Cards List */}
      <div className="space-y-4">
        {kwsDocs.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[#E9E6DF] rounded-2xl bg-white">
            <p className="text-sm text-gray-500">No session records found.</p>
          </div>
        ) : (
          kwsDocs.map((doc) => {
            const hasDoc = !!doc.doc_url;
            const hasMedia = !!doc.media_url;
            const isHovered = hoveredVideoId === doc.id;

            return (
              <div
                key={doc.id}
                className="bg-white border border-[#E9E6DF] rounded-xl p-4 md:p-6 shadow-xs hover:shadow-sm transition-all relative group"
              >
                {/* Meta Header */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  {doc.author && (
                    <div className="flex items-center gap-1.5 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
                      <span className="w-4 h-4 rounded-full bg-black text-[9px] font-bold text-white flex items-center justify-center uppercase">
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
                    <p className="text-xs text-gray-700 font-medium bg-gray-50 inline-block px-2 py-1 rounded border border-gray-200 mt-1">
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
                        <span className="text-xs font-medium text-gray-800 max-w-45 truncate">
                          {doc.doc_name || "kws_record.pdf"}
                        </span>
                      </button>
                    )}

                    {/* Media/Video Preview Element */}
                    {hasMedia && (
                      <div
                        onClick={() => setViewingMedia(doc.media_url)}
                        onMouseEnter={() => setHoveredVideoId(doc.id)}
                        onMouseLeave={() => setHoveredVideoId(null)}
                        className="relative h-9 w-16 bg-black rounded border border-gray-800 cursor-pointer overflow-hidden group/media shadow-inner flex items-center justify-center transition-opacity hover:opacity-90"
                      >
                        <Play className="absolute text-white w-3 h-3 fill-white z-10 transition-transform group-hover/media:scale-110 shadow-xs" />
                        
                        {/* ONLY render the domestic video object if it's explicitly hovered or focused */}
                        {isHovered ? (
                          <video
                            src={doc.media_url}
                            className="object-cover w-full h-full opacity-60 pointer-events-none"
                            muted
                            playsInline
                            autoPlay
                            preload="none"
                          />
                        ) : (
                          <div className="w-full h-full bg-neutral-900 transition-colors" />
                        )}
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