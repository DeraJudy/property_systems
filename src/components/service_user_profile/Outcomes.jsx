"use client";

import React, { useState, useRef, useEffect } from 'react';
import { ChevronRight, Trash2, Plus, FileText, Loader2, AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase"; 

// --- Fixed Statutory Categories with explicit custom labels ---
const OUTCOMES_CATEGORIES = [
  { 
    key: "placement_stability", 
    label: "Placement stability",
    getStatus: () => `On track · reviewed ${new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}`
  },
  { 
    key: "education_training_employment", 
    label: "Education, training or employment",
    getStatus: () => "NEET — active engagement plan in place"
  },
  { 
    key: "health_needs", 
    label: "Health needs met & healthy lifestyle",
    getStatus: () => "On track · appointments attended"
  },
  { 
    key: "independent_living_skills", 
    label: "Independent living skills",
    getStatus: () => "Progressing · independence passport underway"
  },
  { 
    key: "involved_in_decisions", 
    label: "Involved in decisions about their life",
    getStatus: () => "Evidenced · voice booklet + reviews"
  },
];

// --- Custom Deletion Confirmation Modal ---
const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, categoryLabel, isDeleting }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FFFDF9] border border-[#EBE9E0] rounded-2xl p-6 max-w-md w-full shadow-xl relative animate-in zoom-in-95 duration-200">
        
        {/* Close Button Icon */}
        <button 
          onClick={onClose}
          disabled={isDeleting}
          className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-black/5 hover:text-slate-600 transition-colors disabled:opacity-50"
        >
          <X size={18} />
        </button>

        {/* Warning Indicator */}
        <div className="flex items-center gap-3 mb-4 text-[#D97706]">
          <div className="p-2 bg-amber-50 rounded-xl border border-amber-200/60">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Delete Document?</h3>
            <p className="text-xs text-slate-500 font-medium tracking-wide uppercase mt-0.5">Permanent Action</p>
          </div>
        </div>

        {/* Informative Body Content */}
        <div className="text-sm text-slate-600 leading-relaxed space-y-2 mb-6">
          <p>
            Are you sure you want to delete the uploaded asset on file for <span className="font-semibold text-slate-800">"{categoryLabel}"</span>?
          </p>
          <p className="text-xs text-red-500 font-medium">
            This will permanently remove the record from active file storage and clear out the snapshot metadata entirely.
          </p>
        </div>

        {/* Operational Footer Actions */}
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
            className="px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-xl hover:bg-red-600 shadow-sm transition-colors cursor-pointer flex items-center gap-1.5 min-w-[90px] justify-center disabled:opacity-75"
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

// --- Single Document Row Component ---
const CategoryDocRow = ({ categoryKey, categoryLabel, uploadedFile, isProcessing, onTriggerUpload, onDelete, onOpen }) => {
  // FIX: Force dynamic matching lookup so old database values update automatically on screen
  let displayStatus = "Not uploaded";
  if (uploadedFile) {
    const matchedCategory = OUTCOMES_CATEGORIES.find(cat => cat.key === categoryKey);
    displayStatus = matchedCategory ? matchedCategory.getStatus() : (uploadedFile.status || "On file");
  }

  return (
    <div className="flex items-center justify-between py-4 border-b border-black/10 group hover:bg-black/[0.01] transition-colors px-2">
      
      {/* Content Area */}
      <div className="flex-1 text-left">
        <h4 className="text-base font-medium text-[#2D2D2D]">
          {categoryLabel}
        </h4>
        <p className="text-xs mt-0.5 font-medium text-slate-400">
          {displayStatus}
        </p>
      </div>

      {/* Actions Configured Based On State */}
      <div className="flex items-center gap-3">
        {isProcessing ? (
          <div className="p-2 animate-spin text-[#4A6B5D]">
            <Loader2 size={16} />
          </div>
        ) : uploadedFile ? (
          <>
            {/* View Action */}
            <button
              type="button"
              onClick={() => onOpen && onOpen(uploadedFile.file_url)}
              className="text-xs font-bold text-[#4A6B5D] bg-[#FAF9F5] border border-[#EBE9E0] px-3 py-1.5 rounded-lg hover:bg-[#4A6B5D] hover:text-white transition-all cursor-pointer flex items-center gap-1"
            >
              <FileText size={12} /> VIEW
            </button>
            
            {/* Delete Action Trigger */}
            <button
              type="button"
              onClick={() => onDelete && onDelete({ id: uploadedFile.id, path: uploadedFile.storage_path, label: categoryLabel })}
              className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
              title="Delete document"
            >
              <Trash2 size={16} />
            </button>
          </>
        ) : (
          /* Add / Upload Action triggering hidden input */
          <button
            type="button"
            onClick={onTriggerUpload}
            className="p-2 border border-black/10 text-[#4A6B5D] hover:text-black hover:border-black/40 bg-white rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center"
            title={`Add ${categoryLabel}`}
          >
            <Plus size={16} />
          </button>
        )}
        
        <ChevronRight size={18} className="text-slate-300 group-hover:text-slate-500 transition-colors ml-1" />
      </div>
    </div>
  );
};

export function OutcomesSection({ 
  documentsMap = {}, 
  processingKeys = {},
  onOpenDocument = () => {}, 
  onTriggerUploadClick = () => {}, 
  onDeleteDocument = () => {} 
}) {
  return (
    <div className="w-full bg-[#FFFDF9] border border-[#EBE9E0] shadow-sm mx-auto">
      
      {/* Structured Category Stack */}
      <div className="flex flex-col">
        {OUTCOMES_CATEGORIES.map((cat) => (
          <CategoryDocRow 
            key={cat.key}
            categoryKey={cat.key}
            categoryLabel={cat.label}
            uploadedFile={documentsMap[cat.key]}
            isProcessing={processingKeys[cat.key]}
            onOpen={onOpenDocument}
            onTriggerUpload={() => onTriggerUploadClick(cat.key, cat.label)}
            onDelete={onDeleteDocument}
          />
        ))}
      </div>
      
    </div>
  );
}

// --- Combined Parent State Container ---
export default function OutcomeContainer({ initialUserData, serviceUserId, onOpenDocument }) {
  const [userData, setUserData] = useState(initialUserData || { outcomes_documents: [] });
  const [processingKeys, setProcessingKeys] = useState({});
  const [isDeletingAsset, setIsDeletingAsset] = useState(false);

  // Deletion Modal Context State
  const [deleteModalCtx, setDeleteModalCtx] = useState({
    isOpen: false,
    docId: null,
    storagePath: null,
    categoryLabel: ""
  });
  
  const fileInputRef = useRef(null);
  const activeCategoryRef = useRef(null);

  // Sync state if initialUserData loads asynchronously inside parent dashboard
  useEffect(() => {
    if (initialUserData) {
      setUserData(initialUserData);
    }
  }, [initialUserData]);

  const documentsMap = (userData?.outcomes_documents || []).reduce((acc, doc) => {
    if (doc.category_key) acc[doc.category_key] = doc;
    return acc;
  }, {});

  const handleTriggerUploadClick = (categoryKey, categoryLabel) => {
    if (!serviceUserId) {
      toast.error(`Missing standard Service User ID variable context. Received: ${serviceUserId}`);
      return;
    }
    activeCategoryRef.current = { key: categoryKey, label: categoryLabel };
    if (fileInputRef.current) {
      fileInputRef.current.value = ''; 
      fileInputRef.current.click();
    }
  };

  // 1. Storage Upload + Database Entry Generation Loop
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !activeCategoryRef.current) return;

    const { key: categoryKey, label: categoryLabel } = activeCategoryRef.current;
    
    if (!supabase) {
      toast.error("Supabase client instance was not loaded correctly.");
      return;
    }

    setProcessingKeys(prev => ({ ...prev, [categoryKey]: true }));
    const loadingToastId = toast.loading(`Uploading ${categoryLabel}...`);

    try {
      const fileExtension = file.name.split('.').pop();
      const storagePath = `${serviceUserId}/outcomes/${categoryKey}-${Date.now()}.${fileExtension}`;

      // A. Push file blob up to your specified storage bucket
      const { error: storageError } = await supabase.storage
        .from('service-user-intake-docs')
        .upload(storagePath, file, { cacheControl: '3600', upsert: true });

      if (storageError) throw storageError;

      // B. Retrieve public path URL
      const { data: { publicUrl } } = supabase.storage
        .from('service-user-intake-docs')
        .getPublicUrl(storagePath);

      // C. Dynamically fetch matching text format from array config
      const matchingCategory = OUTCOMES_CATEGORIES.find(cat => cat.key === categoryKey);
      const computedStatus = matchingCategory ? matchingCategory.getStatus() : "Uploaded";

      // D. Build object record tracking dataset model
      const newDocPayload = {
        id: crypto.randomUUID(),
        category_key: categoryKey,
        title: categoryLabel,
        status: computedStatus,
        file_url: publicUrl,
        storage_path: storagePath
      };

      const updatedDocs = [...(userData?.outcomes_documents || []), newDocPayload];

      // E. Commit changes to JSONB array field column target layout structures
      const { error: dbError } = await supabase
        .from('service_user_intake')
        .update({ outcomes_documents: updatedDocs })
        .eq('id', serviceUserId);

      if (dbError) throw dbError;

      // F. Persist changes down locally on runtime view memory space
      setUserData(prev => ({ ...prev, outcomes_documents: updatedDocs }));
      toast.success(`${categoryLabel} saved successfully!`, { id: loadingToastId });
    } catch (err) {
      console.error("Upload process crashed completely:", err);
      toast.error(`Upload error: ${err.message || 'Unknown server exception'}`, { id: loadingToastId });
    } finally {
      setProcessingKeys(prev => ({ ...prev, [categoryKey]: false }));
      activeCategoryRef.current = null;
    }
  };

  // Triggers the custom modal modal backdrop presentation context
  const handleOpenDeleteModal = ({ id, path, label }) => {
    setDeleteModalCtx({
      isOpen: true,
      docId: id,
      storagePath: path,
      categoryLabel: label
    });
  };

  // 2. Database reference cleaning loop + Cloud folder object asset removal
  const handleConfirmDeleteDocument = async () => {
    const { docId, storagePath } = deleteModalCtx;
    if (!supabase || !docId) return;

    setIsDeletingAsset(true);
    const actionToastId = toast.loading("Removing document files from server context...");

    try {
      // A. Remove physical item asset from bucket workspace
      if (storagePath) {
        await supabase.storage
          .from('service-user-intake-docs')
          .remove([storagePath]);
      }

      // B. Filter array record out
      const updatedDocs = (userData?.outcomes_documents || []).filter(doc => doc.id !== docId);

      const { error: dbError } = await supabase
        .from('service_user_intake')
        .update({ outcomes_documents: updatedDocs })
        .eq('id', serviceUserId);

      if (dbError) throw dbError;

      setUserData(prev => ({ ...prev, outcomes_documents: updatedDocs }));
      toast.success("Document removed completely.", { id: actionToastId });
      
      // Close the modal cleanly upon completion
      setDeleteModalCtx(prev => ({ ...prev, isOpen: false }));
    } catch (err) {
      console.error("Purge workflow failure context summary:", err);
      toast.error("Failed executing storage cleanup operations.", { id: actionToastId });
    } finally {
      setIsDeletingAsset(false);
    }
  };

  const handleOpenDocument = (url) => {
    if (onOpenDocument) {
      onOpenDocument(url);
    } else if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <input 
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
      />
      
      <OutcomesSection
        documentsMap={documentsMap}
        processingKeys={processingKeys}
        onOpenDocument={handleOpenDocument}
        onTriggerUploadClick={handleTriggerUploadClick}
        onDeleteDocument={handleOpenDeleteModal}
      />

      <DeleteConfirmationModal 
        isOpen={deleteModalCtx.isOpen}
        categoryLabel={deleteModalCtx.categoryLabel}
        isDeleting={isDeletingAsset}
        onClose={() => setDeleteModalCtx(prev => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmDeleteDocument}
      />
    </>
  );
}