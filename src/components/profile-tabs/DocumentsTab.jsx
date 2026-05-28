"use client";
import React from "react";
import {
  FileText,
  ExternalLink,
  Plus,
  Trash2, // <-- Added Trash2 icon import
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const supabase = createClient();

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
// Added onDelete here to accept the parameter
const DocCard = ({ title, url, openDocument, onDelete }) => { 
  if (!url) return null;

  return (
    <div
      className="flex items-center justify-between p-4 bg-white border 
    border-black rounded-xl shadow-sm hover:shadow-md transition-all"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-[#e6f2ec] rounded-lg text-black">
          <FileText size={18} />
        </div>
        <span className="text-sm font-bold text-black truncate max-w-50">
          {title}
        </span>
      </div>
      
      {/* Container for Action Buttons */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => openDocument && openDocument(url)}
          className="p-2 text-black hover:bg-[#e6f2ec] rounded-lg transition-colors"
          title="View Document"
        >
          <ExternalLink size={16} />
        </button>

        {/* Added Delete Button Module */}
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevents clicks from triggering parent cards row actions
              onDelete();
            }}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete Document"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default function DocumentsTab({ 
  userData, 
  setUploadTargetField, 
  setIsUploadModalsOpen, 
  handleDeleteItem,
  openDocument
}) {
  return (
    <div className="space-y-6">
      <Card className="border border-black shadow-sm bg-[#FFFDD0]">
        <CardHeader>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-black flex items-center gap-2">
              <FileText size={20} /> Additional Documents
            </h3>
            <Button
              onClick={() => {
                setUploadTargetField("additional_documents");
                setIsUploadModalsOpen(true);
              }}
              variant="outline"
              size="sm"
              className="border-[#fffdf6] text-black hover:bg-[#FFFDD0]"
            >
              <Plus size={16} className="mr-1" /> Add Document
            </Button>
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userData?.additional_documents?.map((doc, i) => (
            <DocCard
              key={i}
              title={doc.name || `Document ${i + 1}`}
              url={doc.url}
              openDocument={openDocument}
              onDelete={() => handleDeleteItem("additional_documents", doc)} // Handled correctly here
            />
          )) || (
            <p className="col-span-2 text-center py-6 italic text-gray-400">
              No additional documents found.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}