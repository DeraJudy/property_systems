"use client";

import React from "react";
import {
  FileText,
  ExternalLink,
  Plus,
  Trash2, // <-- Added Trash2 icon import
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePermissions } from "@/context/PermissionsContext";

// --- Helper: Data Display Row ---
const DataRow = ({ label, value }) => (
  <div className="py-3 border-b border-black/10 flex justify-between items-center">
    <span className="text-xs font-bold text-black/60 uppercase tracking-wider">
      {label}
    </span>
    <span className="text-black font-semibold">{value || "N/A"}</span>
  </div>
);

// --- Helper: Document Link Card ---
// Added openDocument and onDelete props to parameters here
const DocCard = ({ title, url, openDocument, onDelete }) => {
  if (!url) return null;

  return (
    <div className="w-full min-w-0 bg-white border border-gray-200 rounded-lg p-3 sm:p-4 flex items-center justify-between gap-3 shadow-sm hover:shadow transition-shadow">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <FileText size={18} className="text-gray-500 shrink-0" />

        <div className="min-w-0 flex-1">
          {/* 3. 'truncate' smoothly turns long titles into 'Name of file...' instead of expanding the card */}
          <p
            onClick={() => openDocument(url)}
            className="text-xs sm:text-sm font-medium text-gray-900 truncate hover:underline cursor-pointer"
            title={title}
          >
            {title}
          </p>
        </div>
      </div>

      {/* RIGHT SIDE: Action Buttons */}
      {/* 4. 'shrink-0' stops flexbox from smashing or cutting off these buttons on small phones */}
      <div className="flex items-center gap-1 shrink-0">
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 sm:h-9 sm:w-9 text-gray-500 hover:text-black shrink-0"
          onClick={() => openDocument(url)}
        >
          <ExternalLink size={15} />
        </Button>

        {onDelete && (
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8 sm:h-9 sm:w-9 text-red-500 hover:bg-red-50 shrink-0"
            onClick={onDelete}
          >
            <Trash2 size={15} />
          </Button>
        )}
      </div>
    </div>
  );
};

export default function OnboardingDocumentsTab({
  userData,
  setUploadTargetField,
  setIsUploadModalsOpen,
  handleDeleteItem,
  openDocument,
}) {
  const { hasPermission } = usePermissions();
  const canCreate = hasPermission("onboarding.create");
  const canDelete = hasPermission("onboarding.delete");
  return (
    // Paste ONLY the content that was inside your <TabsContent value="onboarding">
    <div className="space-y-6 w-full px-2 sm:px-4 mt-20 sm:mt-16">
      {/* ... your onboarding layout ... */}
      <Card className="border border-black shadow-sm bg-[#FFFDD0] w-full overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          {/* Example for Onboarding Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2">
            <h3 className="text-base sm:text-lg font-bold text-black flex items-center gap-2 tracking-tight">
              <FileText size={20} /> Onboarding Documents
            </h3>
            {canCreate && <Button
              onClick={() => {
                setUploadTargetField("onboarding_documents");
                setIsUploadModalsOpen(true);
              }}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto border-[#fffdf6] text-black hover:bg-[#FFFDD0] shrink-0 text-xs sm:text-sm px-3 py-1.5"
            >
              <Plus size={16} className="mr-1" /> Add Document
            </Button>}
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userData.onboarding_documents?.map((doc, i) => (
            <DocCard
              key={i}
              title={doc.name || `Onboarding Doc ${i + 1}`}
              url={doc.url}
              openDocument={openDocument}
              onDelete={canDelete ? () => handleDeleteItem("onboarding_documents", doc) : undefined}
            />
          )) || (
            <p className="col-span-2 text-center py-6 italic text-gray-400">
              No onboarding documents.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
