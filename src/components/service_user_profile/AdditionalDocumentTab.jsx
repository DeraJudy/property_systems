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
          <h3 className="text-sm font-bold text-[#2D2D2D] tracking-wide flex items-center gap-2">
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
          <h3 className="text-sm font-bold text-[#2D2D2D] tracking-wide flex items-center gap-2">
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
          <h3 className="text-sm font-bold text-[#2D2D2D] tracking-wide flex items-center gap-2">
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