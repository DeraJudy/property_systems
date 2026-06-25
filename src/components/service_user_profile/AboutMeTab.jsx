// "use client";

// import React from 'react';
// import {
//   FileText,
//   ExternalLink,
//   Trash2,
//   ShieldAlert,
// } from "lucide-react";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";

// // --- Helper: Panel Item Matching the Image Aesthetic ---
// const ImageStylePanel = ({ label, value }) => (
//   <div className="bg-[#FAF9F5] border border-[#EBE9E0] rounded-xl p-5 shadow-sm space-y-2">
//     <span className="block text-[11px] font-extrabold uppercase tracking-widest text-[#4A6B5D]">
//       {label}
//     </span>
//     <p className="text-sm font-semibold text-[#2D2D2D] leading-relaxed">
//       {value || "—"}
//     </p>
//   </div>
// );

// export default function AboutMeTab({ 
//   userData, 
//   handleFileUpload, 
//   isUploadingDoc, 
//   handleDeleteItem, 
//   openDocument 
// }) {
//   // Check if manual profile information is present in DB
//   const hasProfileData = 
//     userData?.dob || 
//     userData?.gender || 
//     userData?.ni_number || 
//     userData?.contact_number || 
//     userData?.email ||
//     userData?.ethnic_group ||
//     userData?.ethnic_origin ||
//     userData?.nok_name;

//   return (
//     <div className="w-full space-y-4 bg-[#FFFDF9] p-2 rounded-2xl">
      
//       {hasProfileData ? (
//         <div className="space-y-4">
          
//           {/* Personal Details Section */}
//           {(userData?.dob || userData?.gender || userData?.ni_number || userData?.contact_number || userData?.email || userData?.ethnic_group || userData?.ethnic_origin) && (
//             <div className="space-y-4">
//               {userData?.dob && <ImageStylePanel label="Date of Birth" value={userData.dob} />}
//               {userData?.gender && <ImageStylePanel label="Gender" value={userData.gender} />}
//               {userData?.ni_number && <ImageStylePanel label="National Insurance Number" value={userData.ni_number} />}
//               {userData?.contact_number && <ImageStylePanel label="Contact Number" value={userData.contact_number} />}
//               {userData?.email && <ImageStylePanel label="Email Address" value={userData.email} />}
//               {userData?.ethnic_group && <ImageStylePanel label="Ethnic Origin Group" value={userData.ethnic_group} />}
//               {userData?.ethnic_origin && <ImageStylePanel label="Ethnic Origin Country" value={userData.ethnic_origin} />}
//             </div>
//           )}
          
//           {/* Next of Kin Profile Information Section */}
//           {userData?.nok_name && (
//             <div className="space-y-4 pt-2">
//               <ImageStylePanel label="Next of Kin Name" value={userData.nok_name} />
//               {userData?.nok_relationship && <ImageStylePanel label="Next of Kin Relationship" value={userData.nok_relationship} />}
//               {userData?.nok_phone && <ImageStylePanel label="Next of Kin Emergency Phone" value={userData.nok_phone} />}
//               {userData?.nok_email && <ImageStylePanel label="Next of Kin Email Address" value={userData.nok_email} />}
//               {userData?.nok_address && <ImageStylePanel label="Next of Kin Postal Address" value={userData.nok_address} />}
//             </div>
//           )}

//         </div>
//       ) : userData?.about_file_url ? (
//         /* Fallback Document Module Display */
//         <Card className="border border-[#EBE9E0] bg-[#FAF9F5] shadow-sm rounded-xl">
//           <CardContent className="p-6">
//             <div className="flex flex-col gap-4">
//               <div className="space-y-1">
//                 <span className="block text-[11px] font-extrabold uppercase tracking-widest text-[#4A6B5D]">
//                   About Me Documentation
//                 </span>
//                 <p className="text-xs text-slate-500 font-medium italic">
//                   Primary record for service user intake and background.
//                 </p>
//               </div>
//               <div className="flex gap-2 w-full">
//                 <Button
//                   className="flex-1 bg-black hover:bg-stone-800 text-white font-bold text-xs py-5 rounded-lg"
//                   onClick={() => openDocument(userData.about_file_url)}
//                 >
//                   <ExternalLink className="mr-2 h-4 w-4" /> VIEW ABOUT
//                 </Button>
//                 <Button
//                   variant="destructive"
//                   className="px-4 rounded-lg"
//                   onClick={() => handleDeleteItem("about_file_url")}
//                 >
//                   <Trash2 size={16} />
//                 </Button>
//               </div>
//             </div>
//           </CardContent>
//         </Card>
//       ) : (
//         /* Missing Profile Module Display */
//         <div className="border border-dashed border-red-200 rounded-xl p-8 flex flex-col items-center bg-red-50/20 text-center">
//           <ShieldAlert className="h-9 w-9 text-red-500 mb-3" />
//           <h3 className="text-xs font-black uppercase tracking-wider text-red-900 mb-1">
//             Missing Profile Records
//           </h3>
//           <p className="text-[11px] font-medium text-slate-500 max-w-sm mb-5">
//             No formal identity info fields or uploaded background documentation file has been added for this service user.
//           </p>
//           <label className="w-full max-w-xs">
//             <Input
//               type="file"
//               className="hidden"
//               disabled={isUploadingDoc}
//               onChange={(e) => handleFileUpload(e, "about_file")}
//             />
//             <div className="bg-black text-white text-[10px] font-black py-3 rounded-lg text-center cursor-pointer hover:bg-stone-800 transition-colors shadow-sm tracking-wider uppercase">
//               {isUploadingDoc ? "Uploading..." : "Upload About File Now"}
//             </div>
//           </label>
//         </div>
//       )}
      
//     </div>
//   );
// }











"use client";

import React, { useState } from 'react';
import { 
  Trash2, 
  Plus, 
  FileText, 
  Loader2, 
  AlertTriangle, 
  X 
} from "lucide-react";

// --- Helper: Clean Info Item Matching the Text Aesthetic ---
const ImageStylePanel = ({ label, value }) => (
  <div className="bg-[#FAF9F5] border border-[#EBE9E0] rounded-xl p-5 shadow-sm space-y-2">
    <span className="block text-[11px] font-extrabold uppercase tracking-widest text-[#4A6B5D]">
      {label}
    </span>
    <p className="text-sm font-semibold text-[#2D2D2D] leading-relaxed">
      {value || "—"}
    </p>
  </div>
);

// --- Custom Deletion Confirmation Modal ---
const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, isDeleting }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FFFDF9] border border-[#EBE9E0] rounded-2xl p-6 max-w-md w-full shadow-xl relative animate-in zoom-in-95 duration-200">
        
        <button 
          onClick={onClose}
          disabled={isDeleting}
          className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-black/5 hover:text-slate-600 transition-colors disabled:opacity-50"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3 mb-4 text-[#D97706]">
          <div className="p-2 bg-amber-50 rounded-xl border border-amber-200/60">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Delete Document?</h3>
            <p className="text-xs text-slate-500 font-medium tracking-wide uppercase mt-0.5">Permanent Action</p>
          </div>
        </div>

        <div className="text-sm text-slate-600 leading-relaxed space-y-2 mb-6">
          <p>
            Are you sure you want to delete the uploaded asset on file for <span className="font-semibold text-slate-800">"About Me Documentation"</span>?
          </p>
          <p className="text-xs text-red-500 font-medium">
            This will permanently remove the record from active file storage and clear out the snapshot metadata entirely.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-black/5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 text-sm font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-xl hover:bg-red-600 shadow-sm transition-colors cursor-pointer flex items-center gap-1.5 min-w-22.5 justify-center disabled:opacity-75"
          >
            {isDeleting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Purging...
              </>
            ) : (
              'Delete'
            )}
          </button>
        </div>

      </div>
    </div>
  );
};

// --- Main About Me Component ---
export default function AboutMeTab({ 
  userData, 
  handleFileUpload, 
  isUploadingDoc, 
  handleDeleteItem, 
  openDocument 
}) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Check if formal profile data fields exist in the database
  const hasProfileData = 
    userData?.dob || 
    userData?.gender || 
    userData?.ni_number || 
    userData?.contact_number || 
    userData?.email ||
    userData?.ethnic_group ||
    userData?.ethnic_origin ||
    userData?.nok_name;

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      // Pass an object context that satisfies what your parent handler looks for
      await handleDeleteItem({ 
        id: "about_file_url", 
        name: "About Me Documentation",
        path: userData?.about_file_url 
      });
      setIsDeleteModalOpen(false);
    } catch (err) {
      console.error("Error executing component file purge:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="w-full space-y-6 bg-[#FFFDF9] rounded-2xl">
      
      {hasProfileData ? (
        <div className="space-y-6">
          {/* Personal Details Profile Section */}
          {(userData?.dob || userData?.gender || userData?.ni_number || userData?.contact_number || userData?.email || userData?.ethnic_group || userData?.ethnic_origin) && (
            <div className="grid grid-cols-1 gap-4">
              {userData?.dob && <ImageStylePanel label="Date of Birth" value={userData.dob} />}
              {userData?.gender && <ImageStylePanel label="Gender" value={userData.gender} />}
              {userData?.ni_number && <ImageStylePanel label="National Insurance Number" value={userData.ni_number} />}
              {userData?.contact_number && <ImageStylePanel label="Contact Number" value={userData.contact_number} />}
              {userData?.email && <ImageStylePanel label="Email Address" value={userData.email} />}
              {userData?.ethnic_group && <ImageStylePanel label="Ethnic Origin Group" value={userData.ethnic_group} />}
              {userData?.ethnic_origin && <ImageStylePanel label="Ethnic Origin Country" value={userData.ethnic_origin} />}
            </div>
          )}
          
          {/* Next of Kin Profile Information Section */}
          {userData?.nok_name && (
            <div className="grid grid-cols-1 gap-4 pt-2 border-t border-black/5">
              <ImageStylePanel label="Next of Kin Name" value={userData.nok_name} />
              {userData?.nok_relationship && <ImageStylePanel label="Next of Kin Relationship" value={userData.nok_relationship} />}
              {userData?.nok_phone && <ImageStylePanel label="Next of Kin Emergency Phone" value={userData.nok_phone} />}
              {userData?.nok_email && <ImageStylePanel label="Next of Kin Email Address" value={userData.nok_email} />}
              {userData?.nok_address && <ImageStylePanel label="Next of Kin Postal Address" value={userData.nok_address} />}
            </div>
          )}
        </div>
      ) : (
        /* If no structural fields exist, render Document Tracker Table Rows layout instead */
        <div className="w-full bg-[#FFFDF9] border border-[#EBE9E0] shadow-sm mx-auto">
          <div className="flex flex-col">
            <div className="flex items-center justify-between py-4 border-b border-black/10 group hover:bg-black/1 transition-colors px-4">
              
              {/* Content Area */}
              <div className="flex-1 text-left">
                <h4 className="text-base font-medium text-[#2D2D2D]">
                  About Me Documentation
                </h4>
                <p className="text-xs mt-0.5 font-medium text-slate-400">
                  {userData?.about_file_url ? "Primary record on file" : "None recorded"}
                </p>
              </div>

              {/* Actions Area */}
              <div className="flex items-center gap-3">
                {isUploadingDoc ? (
                  <div className="p-2 animate-spin text-[#4A6B5D]">
                    <Loader2 size={16} />
                  </div>
                ) : userData?.about_file_url ? (
                  <>
                    <button
                      type="button"
                      onClick={() => openDocument && openDocument(userData.about_file_url)}
                      className="text-xs font-bold text-[#4A6B5D] bg-[#FAF9F5] border border-[#EBE9E0] px-3 py-1.5 rounded-lg hover:bg-[#4A6B5D] hover:text-white transition-all cursor-pointer flex items-center gap-1"
                    >
                      <FileText size={12} /> VIEW
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setIsDeleteModalOpen(true)}
                      className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      title="Delete document"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                ) : (
                  <label className="p-2 border border-black/10 text-[#4A6B5D] hover:text-black hover:border-black/40 bg-white rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center">
                    <Plus size={16} />
                    <input
                      type="file"
                      className="hidden"
                      disabled={isUploadingDoc}
                      onChange={(e) => handleFileUpload(e, "about_file")}
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    />
                  </label>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal Layer */}
      <DeleteConfirmationModal 
        isOpen={isDeleteModalOpen}
        isDeleting={isDeleting}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
      />

    </div>
  );
}