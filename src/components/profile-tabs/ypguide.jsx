"use client";

import React from "react";
import {
  FileText,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

// --- Helper: Document Link Card ---
const DocCard = ({ title, url, openDocument, onDelete }) => {
  if (!url) return null;

  return (
    <div className="w-full min-w-0 bg-white border border-gray-200 rounded-lg p-3 sm:p-4 flex items-center justify-between gap-3 shadow-sm hover:shadow transition-shadow">
      
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <FileText size={18} className="text-gray-500 shrink-0" />
        
        <div className="min-w-0 flex-1">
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

export default function YPGuideTab({
  userData,
  setUploadTargetField,
  setIsUploadModalsOpen,
  handleDeleteItem,
  openDocument,
}) {
  return (
    <div className="space-y-6 w-full px-2 sm:px-4 mt-20 sm:mt-16">
      <Card className="border border-black shadow-sm bg-[#FFFDD0] w-full overflow-hidden">
        <CardHeader className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2">
            <h3 className="text-base sm:text-lg font-bold text-black flex items-center gap-2 tracking-tight">
              <FileText size={20} /> YP Guide
            </h3>
            <Button
              onClick={() => {
                // Set target to matching database column name 'yp_guide'
                setUploadTargetField("yp_guide");
                setIsUploadModalsOpen(true);
              }}
              variant="outline"
              size="sm"
              className="w-full sm:w-auto border-[#fffdf6] text-black hover:bg-[#FFFDD0] shrink-0 text-xs sm:text-sm px-3 py-1.5"
            >
              <Plus size={16} className="mr-1" /> Add Document
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-3 sm:p-6 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-full min-w-0">
            {userData?.yp_guide?.map((doc, i) => (
              <DocCard
                key={i}
                title={doc.name || `YP Guide Doc ${i + 1}`}
                url={doc.url}
                openDocument={openDocument}
                onDelete={() => handleDeleteItem("yp_guide", doc)}
              />
            )) || (
              <p className="col-span-2 text-center py-6 italic text-gray-400">
                No YP Guide documents uploaded.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}