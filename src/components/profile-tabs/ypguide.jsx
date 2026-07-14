// "use client";

// import React from "react";
// import {
//   FileText,
//   ExternalLink,
//   Plus,
//   Trash2,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader } from "@/components/ui/card";

// // --- Helper: Document Link Card ---
// const DocCard = ({ title, url, openDocument, onDelete }) => {
//   if (!url) return null;

//   return (
//     <div className="w-full min-w-0 bg-white border border-gray-200 rounded-lg p-3 sm:p-4 flex items-center justify-between gap-3 shadow-sm hover:shadow transition-shadow">
      
//       <div className="flex items-center gap-2 min-w-0 flex-1">
//         <FileText size={18} className="text-gray-500 shrink-0" />
        
//         <div className="min-w-0 flex-1">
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

// export default function YPGuideTab({
//   userData,
//   setUploadTargetField,
//   setIsUploadModalsOpen,
//   handleDeleteItem,
//   openDocument,
// }) {
//   return (
//     <div className="space-y-6 w-full px-2 sm:px-4 mt-20 sm:mt-16">
//       <Card className="border border-black shadow-sm bg-[#FFFDD0] w-full overflow-hidden">
//         <CardHeader className="p-4 sm:p-6">
//           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2">
//             <h3 className="text-base sm:text-lg font-bold text-black flex items-center gap-2 tracking-tight">
//               <FileText size={20} /> YP Guide
//             </h3>
//             <Button
//               onClick={() => {
//                 // Set target to matching database column name 'yp_guide'
//                 setUploadTargetField("yp_guide");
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
//             {userData?.yp_guide?.map((doc, i) => (
//               <DocCard
//                 key={i}
//                 title={doc.name || `YP Guide Doc ${i + 1}`}
//                 url={doc.url}
//                 openDocument={openDocument}
//                 onDelete={() => handleDeleteItem("yp_guide", doc)}
//               />
//             )) || (
//               <p className="col-span-2 text-center py-6 italic text-gray-400">
//                 No YP Guide documents uploaded.
//               </p>
//             )}
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }





"use client";

import React, { useState, useEffect } from "react";
import { FileText, Plus, Loader2, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function YPGuideTab({ userData, openDocument }) {
  const [existingKWSList, setExistingKWSList] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const [selectedKWSId, setSelectedKWSId] = useState("new");
  const [docName, setDocName] = useState("");
  const [file, setFile] = useState(null);

  // States for the Delete Confirmation Modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [docToDelete, setDocToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchKWSDocuments = async () => {
      const { data, error } = await supabase.from("kws_documents").select("id, kws_name, doc_url");
      if (!error) {
        setExistingKWSList(data || []);
      }
    };
    fetchKWSDocuments();
  }, []);

  const handleKWSSelect = (e) => {
    const id = e.target.value;
    setSelectedKWSId(id);
    if (id === "new") {
      setDocName("");
      setFile(null); // Clear file choice on manual reset
    } else {
      const selected = existingKWSList.find((item) => item.id.toString() === id);
      if (selected) {
        setDocName(selected.kws_name);
        setFile(null); // Clear manual file staged, as template URL is selected
      }
    }
  };

  // Upload file & Save with structured path: {userId}/yp_guide/{filename}
  const performUpload = async () => {
    if (!docName.trim()) {
      toast.error("Please enter or select a document name.");
      return;
    }

    if (!userData?.id) {
      toast.error("User identification missing.");
      return;
    }

    setIsUploading(true);
    try {
      let finalDocUrl = "";

      // Scenario A: User uploaded a file manually
      if (file) {
        const fileExt = file.name.split(".").pop();
        const sanitizedDocName = docName.trim().replace(/\s+/g, "_");
        const uniqueFileName = `${Date.now()}_${sanitizedDocName}.${fileExt}`;
        
        const filePath = `${userData.id}/yp_guide/${uniqueFileName}`;

        const { error: uploadError } = await supabase.storage
          .from("service-user-intake-docs")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: true
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("service-user-intake-docs")
          .getPublicUrl(filePath);

        finalDocUrl = urlData.publicUrl;
      } 
      // Scenario B: Selected an existing policy template
      else if (selectedKWSId !== "new") {
        const selected = existingKWSList.find((item) => item.id.toString() === selectedKWSId);
        if (selected) {
          finalDocUrl = selected.doc_url;
        }
      }

      if (!finalDocUrl) {
        throw new Error("Please upload a file or select an existing document.");
      }

      const newDoc = { name: docName, url: finalDocUrl };
      const updatedGuides = [...(userData?.yp_guide || []), newDoc];

      const { error: updateError } = await supabase
        .from("service_user_intake")
        .update({ yp_guide: updatedGuides })
        .eq("id", userData.id);

      if (updateError) throw updateError;

      toast.success("Document saved successfully!");
      
      setDocName("");
      setFile(null);
      setSelectedKWSId("new");
      setIsModalOpen(false);

      window.location.reload(); 
    } catch (error) {
      console.error("Error saving document:", error);
      toast.error(error.message || "Failed to save document");
    } finally {
      setIsUploading(false);
    }
  };

  // Trigger delete confirmation modal
  const promptDelete = (doc) => {
    setDocToDelete(doc);
    setIsDeleteModalOpen(true);
  };

  // Perform actual deletion (from both Storage and Database)
  const performDelete = async () => {
    if (!docToDelete) return;
    setIsDeleting(true);

    try {
      if (docToDelete.url.includes("service-user-intake-docs")) {
        const urlParts = docToDelete.url.split("/public/service-user-intake-docs/");
        if (urlParts.length > 1) {
          const storagePath = decodeURIComponent(urlParts[1]);
          
          const { error: storageError } = await supabase.storage
            .from("service-user-intake-docs")
            .remove([storagePath]);

          if (storageError) {
            console.error("Failed to delete file from storage bucket:", storageError);
          }
        }
      }

      const updatedGuides = (userData?.yp_guide || []).filter(
        (doc) => doc.url !== docToDelete.url
      );

      const { error: dbError } = await supabase
        .from("service_user_intake") 
        .update({ yp_guide: updatedGuides })
        .eq("id", userData.id);

      if (dbError) throw dbError;

      toast.success("Document deleted successfully!");
      setIsDeleteModalOpen(false);
      setDocToDelete(null);
      window.location.reload(); 
    } catch (error) {
      console.error("Error deleting document:", error);
      toast.error("Failed to delete document.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Find currently selected document template metadata if one is selected
  const selectedTemplate = existingKWSList.find((item) => item.id.toString() === selectedKWSId);

  return (
    <div className="space-y-6 w-full px-4 mt-16">
      <Card className="border border-black shadow-sm bg-[#FFFDD0]">
        <CardHeader className="flex flex-row justify-between items-center p-4">
          <h3 className="font-bold flex items-center gap-2"><FileText /> YP Guide</h3>
          <Button onClick={() => setIsModalOpen(true)} size="sm">
            <Plus size={16} className="mr-1" /> Add YP Guide
          </Button>
        </CardHeader>

        {/* Add Document Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add YP Guide Document</DialogTitle>
            </DialogHeader>
            
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Select Existing Policy</Label>
                <select className="w-full p-2 border border-gray-300 rounded-md bg-white text-sm" value={selectedKWSId} onChange={handleKWSSelect}>
                  <option value="new">-- Manual Entry / Create New --</option>
                  {existingKWSList.map((k) => <option key={k.id} value={k.id}>{k.kws_name}</option>)}
                </select>
              </div>

              <div className="grid gap-2">
                <Label>Document Name</Label>
                <Input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Enter document title..." />
              </div>

              <div className="grid gap-2">
                <Label>Document Source</Label>
                {selectedTemplate ? (
                  <div className="flex items-center justify-between p-3 border border-dashed border-gray-300 rounded-md bg-gray-50/50">
                    <span className="text-xs text-gray-500 font-medium truncate max-w-70">
                      📂 Pre-selected template file loaded.
                    </span>
                    <Button 
                      type="button" 
                      variant="link" 
                      size="sm" 
                      className="text-xs h-auto p-0 text-blue-500 hover:text-blue-700 font-semibold"
                      onClick={() => openDocument(selectedTemplate.doc_url)}
                    >
                      View Document
                    </Button>
                  </div>
                ) : (
                  <Input 
                    type="file" 
                    onChange={(e) => setFile(e.target.files[0])} 
                  />
                )}
              </div>
            </div>

            <DialogFooter>
              <Button onClick={performUpload} disabled={isUploading} className="w-full">
                {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Save Document"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Custom Delete Confirmation Modal */}
        <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-red-600">Delete Document</DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-gray-500">
                Are you sure you want to delete <strong className="text-gray-900">"{docToDelete?.name}"</strong>? This action cannot be undone and will delete the file permanently from storage.
              </p>
            </div>
            <DialogFooter className="flex flex-row justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setIsDeleteModalOpen(false)} disabled={isDeleting}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={performDelete} disabled={isDeleting}>
                {isDeleting ? <Loader2 className="animate-spin mr-1 h-4 w-4" /> : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Documents Grid */}
        <CardContent className="p-3 sm:p-6 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-full min-w-0">
            {userData?.yp_guide?.map((doc, i) => (
              <DocCard
                key={i}
                title={doc.name || `YP Guide Doc ${i + 1}`}
                url={doc.url}
                openDocument={openDocument}
                onDelete={() => promptDelete(doc)}
              />
            )) || (
              <p className="col-span-3 text-center py-6 italic text-gray-400">
                No YP Guide documents uploaded.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Visual Card Layout Matching Your Target UI Perfectly
function DocCard({ title, url, openDocument, onDelete }) {
  return (
    <Card className="flex items-center justify-between p-4 border border-gray-100 rounded-xl bg-white shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 overflow-hidden flex-1">
        <FileText className="text-slate-500 shrink-0" size={20} />
        <span className="font-semibold text-[15px] truncate text-slate-800">{title}</span>
      </div>
      
      <div className="flex items-center gap-2 shrink-0 ml-4">
        {/* Open External Link Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-slate-400 hover:bg-slate-50 hover:text-slate-600 h-8 w-8 rounded-lg"
          onClick={() => openDocument(url)}
        >
          <ExternalLink size={18} />
        </Button>

        {/* Delete Trigger Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-red-500 hover:bg-red-50 hover:text-red-600 h-8 w-8 rounded-lg" 
          onClick={onDelete}
        >
          <Trash2 size={18} />
        </Button>
      </div>
    </Card>
  );
}