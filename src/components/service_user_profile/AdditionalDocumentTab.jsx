// "use client";
// import React from "react";
// import {
//   FileText,
//   ExternalLink,
//   Plus,
//   Trash2, // <-- Added Trash2 icon import
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
// // Added onDelete here to accept the parameter
// const DocCard = ({ title, url, openDocument, onDelete }) => {
//   if (!url) return null;

//   return (
//     <div className="w-full min-w-0 bg-white border border-gray-200 rounded-lg p-3 sm:p-4 flex items-center justify-between gap-3 shadow-sm hover:shadow transition-shadow">
//       <div className="flex items-center gap-2 min-w-0 flex-1">
//         <FileText size={18} className="text-gray-500 shrink-0" />

//         <div className="min-w-0 flex-1">
//           {/* 3. 'truncate' smoothly turns long titles into 'Name of file...' instead of expanding the card */}
//           <p
//             onClick={() => openDocument(url)}
//             className="text-xs sm:text-sm font-medium text-gray-900 truncate hover:underline cursor-pointer"
//             title={title}
//           >
//             {title}
//           </p>
//         </div>
//       </div>

//       {/* RIGHT SIDE: Action Buttons */}
//       {/* 4. 'shrink-0' stops flexbox from smashing or cutting off these buttons on small phones */}
//       <div className="flex items-center gap-1 shrink-0">
//         <Button
//           size="icon"
//           variant="ghost"
//           className="h-8 w-8 sm:h-9 sm:w-9 text-gray-500 hover:text-black shrink-0"
//           onClick={() => openDocument(url)}
//         >
//           <ExternalLink size={15} />
//         </Button>

//         {onDelete && (
//           <Button
//             size="icon"
//             variant="ghost"
//             className="h-8 w-8 sm:h-9 sm:w-9 text-red-500 hover:bg-red-50 shrink-0"
//             onClick={onDelete}
//           >
//             <Trash2 size={15} />
//           </Button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default function AdditionalDocumentsTab({
//   userData,
//   setUploadTargetField,
//   setIsUploadModalsOpen,
//   handleDeleteItem,
//   openDocument,
// }) {
//   return (
//     // Responsive grid layout with improved mobile handling and better empty state design
//     <div className="space-y-6 w-full px-2 sm:px-4">
//       <Card className="border border-black shadow-sm bg-[#FFFDD0] w-full overflow-hidden">
//         <CardHeader className="p-4 sm:p-6">
//           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2">
//             <h3 className="text-base sm:text-lg font-bold text-black flex items-center gap-2 tracking-tight">
//               <FileText size={20} className="shrink-0" />
//               <span className="truncate">Additional Documents</span>
//             </h3>
//             <Button
//               onClick={() => {
//                 setUploadTargetField("additional_documents");
//                 setIsUploadModalsOpen(true);
//               }}
//               variant="outline"
//               size="sm"
//               className="w-full sm:w-auto border-[#fffdf6] text-black hover:bg-[#FFFDD0] shrink-0 text-xs sm:text-sm px-3 py-1.5"
//             >
//               <Plus size={16} className="mr-1" /> Add Document
//             </Button>
//           </div>
//         </CardHeader>

//         <CardContent className="p-3 sm:p-6 w-full">
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-full min-w-0">
//             {userData?.additional_documents &&
//             userData.additional_documents.length > 0 ? (
//               userData.additional_documents.map((doc, i) => (
//                 /* Each grid item wrapper ensures a clean flexible width environment */
//                 <div key={i} className="w-full min-w-0 flex">
//                   <DocCard
//                     title={doc.name || `Document ${i + 1}`}
//                     url={doc.url}
//                     openDocument={openDocument}
//                     onDelete={() =>
//                       handleDeleteItem("additional_documents", doc)
//                     }
//                   />
//                 </div>
//               ))
//             ) : (
//               <div className="col-span-full text-center py-8 text-xs sm:text-sm italic text-gray-400 bg-black/5 rounded-lg border border-dashed border-gray-300 px-4">
//                 No additional documents found.
//               </div>
//             )}
//           </div>
//         </CardContent>
//       </Card>

//       <Card className="border border-black shadow-sm bg-[#FFFDD0] w-full overflow-hidden">
//         <CardHeader className="p-4 sm:p-6">
//           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2">
//             <h3 className="text-base sm:text-lg font-bold text-black flex items-center gap-2 tracking-tight">
//               <FileText size={20} /> Independence Passport
//             </h3>
//             <Button
//               onClick={() => {
//                 setUploadTargetField("Independence_passport");
//                 setIsUploadModalsOpen(true);
//               }}
//               variant="outline"
//               size="sm"
//               className="w-full sm:w-auto border-[#fffdf6] text-black hover:bg-[#FFFDD0] shrink-0 text-xs sm:text-sm px-3 py-1.5"
//             >
//               <Plus size={16} className="mr-1" /> Add Document
//             </Button>
//           </div>
//         </CardHeader>

//         <CardContent className="p-3 sm:p-6 w-full">
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-full min-w-0">
//             {userData?.Independence_passport?.map((doc, i) => (
//               <DocCard
//                 key={i}
//                 title={doc.name || `Independence Passport Doc ${i + 1}`}
//                 url={doc.url}
//                 openDocument={openDocument} // <-- Pass openDocument to DocCard loop here
//                 onDelete={() => handleDeleteItem("Independence_passport", doc)} // Handled correctly here
//               />
//             )) || (
//               <p className="col-span-2 text-center py-6 italic text-gray-400">
//                 Independence Passport documents.
//               </p>
//             )}
//           </div>
//         </CardContent>
//       </Card>

//       <Card className="border border-black shadow-sm bg-[#FFFDD0] w-full overflow-hidden">
//         <CardHeader className="p-4 sm:p-6">
//           {/* Example for Onboarding Section */}
//           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2">
//             <h3 className="text-base sm:text-lg font-bold text-black flex items-center gap-2 tracking-tight">
//               <FileText size={20} /> Onboarding Documents
//             </h3>
//             <Button
//               onClick={() => {
//                 setUploadTargetField("onboarding_documents");
//                 setIsUploadModalsOpen(true);
//               }}
//               variant="outline"
//               size="sm"
//               className="w-full sm:w-auto border-[#fffdf6] text-black hover:bg-[#FFFDD0] shrink-0 text-xs sm:text-sm px-3 py-1.5"
//             >
//               <Plus size={16} className="mr-1" /> Add Document
//             </Button>
//           </div>
//         </CardHeader>
//         <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           {userData.onboarding_documents?.map((doc, i) => (
//             <DocCard
//               key={i}
//               title={doc.name || `Onboarding Doc ${i + 1}`}
//               url={doc.url}
//               openDocument={openDocument}
//               onDelete={() => handleDeleteItem("onboarding_documents", doc)}
//             />
//           )) || (
//             <p className="col-span-2 text-center py-6 italic text-gray-400">
//               No onboarding documents.
//             </p>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }








"use client";
import React, { useState } from "react";
import {
  FileText,
  Plus,
  Trash2,
  AlertTriangle, // Added for the modal header
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";

const supabase = createClient();

// --- Helper: Safeguarding-Styled Document Row Component ---
const CategoryDocRow = ({ categoryLabel, displayStatus, hasFile, onOpen, onDelete, onTriggerUpload }) => {
  return (
    <div className="flex items-center justify-between py-4 border-b border-black/10 group hover:bg-black/1 transition-colors px-4">
      {/* Content Area */}
      <div className="flex-1 text-left min-w-0 mr-4">
        <h4 className="text-base font-medium text-[#2D2D2D] truncate" title={categoryLabel}>
          {categoryLabel}
        </h4>
        <p className="text-xs mt-0.5 font-medium text-slate-400">
          {displayStatus}
        </p>
      </div>

      {/* Actions Configured Based On State */}
      <div className="flex items-center gap-3 shrink-0">
        {hasFile ? (
          <>
            {/* View Action */}
            <button
              type="button"
              onClick={onOpen}
              className="text-xs font-bold text-[#4A6B5D] bg-[#FAF9F5] border border-[#EBE9E0] px-3 py-1.5 rounded-lg hover:bg-[#4A6B5D] hover:text-white transition-all cursor-pointer flex items-center gap-1"
            >
              <FileText size={12} /> VIEW
            </button>
            
            {/* Delete Action Trigger */}
            <button
              type="button"
              onClick={onDelete}
              className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
              title="Delete document"
            >
              <Trash2 size={16} />
            </button>
          </>
        ) : (
          /* Add / Upload Action Trigger */
          <button
            type="button"
            onClick={onTriggerUpload}
            className="p-2 border border-black/10 text-[#4A6B5D] hover:text-black hover:border-black/40 bg-white rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center"
            title={`Add ${categoryLabel}`}
          >
            <Plus size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default function AdditionalDocumentsTab({
  userData,
  setUploadTargetField,
  setIsUploadModalsOpen,
  handleDeleteItem,
  openDocument,
}) {
  // State to hold the targeted item for deletion confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  
  const handleOpenUploadModal = (fieldKey) => {
    setUploadTargetField(fieldKey);
    setIsUploadModalsOpen(true);
  };

  // Triggers when a user clicks a trash icon
  const initiateDelete = (fieldKey, doc) => {
    setDeleteTarget({ fieldKey, doc });
  };

  // Triggers when a user confirms inside the modal
  const confirmDelete = async () => {
    if (deleteTarget) {
      await handleDeleteItem(deleteTarget.fieldKey, deleteTarget.doc);
      setDeleteTarget(null); // Close modal
    }
  };

  return (
    <div className="space-y-8 w-full px-2 sm:px-4 relative">
      
      {/* SECTION 1: Additional Documents */}
      <div className="w-full bg-[#FFFDF9] border border-[#EBE9E0] shadow-sm mx-auto rounded-xl overflow-hidden">
        {/* Section Header */}
        <div className="bg-[#FAF9F5] border-b border-[#EBE9E0] px-4 py-3 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-700 tracking-wide uppercase flex items-center gap-2">
            <FileText size={16} className="text-[#4A6B5D]" />
            Additional Documents
          </h3>
          <button
            type="button"
            onClick={() => handleOpenUploadModal("additional_documents")}
            className="text-xs font-bold text-[#4A6B5D] bg-white border border-[#EBE9E0] px-3 py-1.5 rounded-lg hover:bg-[#4A6B5D] hover:text-white transition-all cursor-pointer flex items-center gap-1 shadow-sm"
          >
            <Plus size={12} /> ADD NEW
          </button>
        </div>

        {/* Structured Document Stack */}
        <div className="flex flex-col">
          {userData?.additional_documents && userData.additional_documents.length > 0 ? (
            userData.additional_documents.map((doc, i) => (
              <CategoryDocRow
                key={i}
                categoryLabel={doc.name || `Document ${i + 1}`}
                displayStatus="On file"
                hasFile={true}
                onOpen={() => openDocument(doc.url)}
                onDelete={() => initiateDelete("additional_documents", doc)}
              />
            ))
          ) : (
            <div className="text-center py-8 text-xs font-medium text-slate-400 italic">
              No additional documents recorded.
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: Independence Passport */}
      <div className="w-full bg-[#FFFDF9] border border-[#EBE9E0] shadow-sm mx-auto rounded-xl overflow-hidden">
        {/* Section Header */}
        <div className="bg-[#FAF9F5] border-b border-[#EBE9E0] px-4 py-3 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-700 tracking-wide uppercase flex items-center gap-2">
            <FileText size={16} className="text-[#4A6B5D]" />
            Independence Passport
          </h3>
          <button
            type="button"
            onClick={() => handleOpenUploadModal("Independence_passport")}
            className="text-xs font-bold text-[#4A6B5D] bg-white border border-[#EBE9E0] px-3 py-1.5 rounded-lg hover:bg-[#4A6B5D] hover:text-white transition-all cursor-pointer flex items-center gap-1 shadow-sm"
          >
            <Plus size={12} /> ADD NEW
          </button>
        </div>

        {/* Structured Document Stack */}
        <div className="flex flex-col">
          {userData?.Independence_passport && userData.Independence_passport.length > 0 ? (
            userData.Independence_passport.map((doc, i) => (
              <CategoryDocRow
                key={i}
                categoryLabel={doc.name || `Independence Passport Doc ${i + 1}`}
                displayStatus="On file"
                hasFile={true}
                onOpen={() => openDocument(doc.url)}
                onDelete={() => initiateDelete("Independence_passport", doc)}
              />
            ))
          ) : (
            <div className="text-center py-8 text-xs font-medium text-slate-400 italic">
              No Independence Passport documents recorded.
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: Onboarding Documents */}
      <div className="w-full bg-[#FFFDF9] border border-[#EBE9E0] shadow-sm mx-auto rounded-xl overflow-hidden">
        {/* Section Header */}
        <div className="bg-[#FAF9F5] border-b border-[#EBE9E0] px-4 py-3 flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-700 tracking-wide uppercase flex items-center gap-2">
            <FileText size={16} className="text-[#4A6B5D]" />
            Onboarding Documents
          </h3>
          <button
            type="button"
            onClick={() => handleOpenUploadModal("onboarding_documents")}
            className="text-xs font-bold text-[#4A6B5D] bg-white border border-[#EBE9E0] px-3 py-1.5 rounded-lg hover:bg-[#4A6B5D] hover:text-white transition-all cursor-pointer flex items-center gap-1 shadow-sm"
          >
            <Plus size={12} /> ADD NEW
          </button>
        </div>

        {/* Structured Document Stack */}
        <div className="flex flex-col">
          {userData?.onboarding_documents && userData.onboarding_documents.length > 0 ? (
            userData.onboarding_documents.map((doc, i) => (
              <CategoryDocRow
                key={i}
                categoryLabel={doc.name || `Onboarding Doc ${i + 1}`}
                displayStatus="On file"
                hasFile={true}
                onOpen={() => openDocument(doc.url)}
                onDelete={() => initiateDelete("onboarding_documents", doc)}
              />
            ))
          ) : (
            <div className="text-center py-8 text-xs font-medium text-slate-400 italic">
              No onboarding documents recorded.
            </div>
          )}
        </div>
      </div>

      {/* --- CUSTOM POP-UP MODAL --- */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Blur/Overlay */}
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setDeleteTarget(null)}
          />
          
          {/* Modal Container */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl max-w-md w-full overflow-hidden transform transition-all z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 text-center sm:text-left flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <div className="p-3 bg-red-50 text-red-600 rounded-full shrink-0">
                <AlertTriangle size={24} />
              </div>
              
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-gray-900">
                  Delete Document?
                </h3>
                <p className="text-sm text-gray-500">
                  Are you sure you want to delete <span className="font-semibold text-gray-800">"{deleteTarget.doc.name || "this document"}"</span>? This action cannot be undone.
                </p>
              </div>
            </div>

            {/* Bottom Actions Row */}
            <div className="bg-gray-50 px-6 py-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="w-full sm:w-auto px-4 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors shadow-sm cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}