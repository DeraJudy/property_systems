// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { useRouter, useParams } from "next/navigation";
// import { 
//   ArrowLeft, Save, Upload, Trash2, FileText, 
//   Video, Image as ImageIcon, Loader2, Plus,
//   ExternalLink, X, Download, AlertTriangle
// } from "lucide-react";
// import SignatureCanvas from "react-signature-canvas";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { toast } from "sonner";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

// const supabase = createClient();

// // Helper to reliably parse file types for formatting previews
// const getFileType = (fileName, fileTypeString) => {
//   if (fileTypeString?.includes("image")) return "image";
//   if (fileTypeString?.includes("video")) return "video";
//   if (fileTypeString?.includes("pdf") || fileName?.toLowerCase().endsWith(".pdf")) return "pdf";
//   if (fileName?.toLowerCase().endsWith(".docx") || fileName?.toLowerCase().endsWith(".doc")) return "docx";
//   if (fileName?.toLowerCase().endsWith(".xlsx") || fileName?.toLowerCase().endsWith(".xls")) return "xlsx";
//   return "other";
// };

// // Robust path extractor helper that safely handles URL structures and decodes URL strings
// const getStoragePathFromUrl = (publicUrl) => {
//   try {
//     const parsedUrl = new URL(publicUrl);
//     const pathname = decodeURIComponent(parsedUrl.pathname);
//     // Finds everything following the bucket designation segment: '/object/public/Independence Journey/'
//     const bucketSegment = "/object/public/Independence Journey/";
//     const index = pathname.indexOf(bucketSegment);
    
//     if (index !== -1) {
//       return pathname.substring(index + bucketSegment.length);
//     }
//     return null;
//   } catch (err) {
//     console.error("Url Parsing Error: ", err);
//     return null;
//   }
// };

// export default function NewIndependence() {
//   const router = useRouter();
//   const { id } = useParams(); 

//   // --- State ---
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [uploadingCount, setUploadingCount] = useState(0); // Tracks ongoing file storage uploads
//   const [availableKws, setAvailableKws] = useState([]);
//   const [selectedKws, setSelectedKws] = useState(null);
  
//   const [sessionTitle, setSessionTitle] = useState("");
//   const [extraFiles, setExtraFiles] = useState([]);
//   const [notes, setNotes] = useState({ serviceUser: "", supportWorker: "" });
//   const [isDragging, setIsDragging] = useState(false);
//   const [activePreview, setActivePreview] = useState(null);
//   const [showAbandonModal, setShowAbandonModal] = useState(false);
  
//   const userSigRef = useRef(null);
//   const workerSigRef = useRef(null);

//   useEffect(() => {
//     fetchAllKwsDocuments();
//   }, []);

//   const fetchAllKwsDocuments = async () => {
//     try {
//       const { data, error } = await supabase
//         .from("kws_documents")
//         .select("*");

//       if (error) throw error;
      
//       const sortedData = data || [];
//       sortedData.sort((a, b) => new Date(b.created_at || b.session_date || 0) - new Date(a.created_at || a.session_date || 0));

//       setAvailableKws(sortedData);
//     } catch (err) {
//       console.error("Full Supabase Error Details:", err);
//       toast.error(`Failed to load sessions: ${err.message || "Unknown schema error"}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleKwsSelect = (value) => {
//     const kws = availableKws.find(k => k.id === value);
//     setSelectedKws(kws);
//     setSessionTitle(kws.kws_name || ""); 
//   };

//   const handleFileUpload = async (filesToUpload) => {
//     const files = Array.from(filesToUpload);
//     if (files.length === 0) return;

//     setUploadingCount((prev) => prev + files.length);

//     const targetUserId = selectedKws?.service_user_id || id;
//     const freshlyUploaded = [];

//     for (const file of files) {
//       const path = `evidence/${targetUserId}/${Date.now()}_${file.name}`;
//       try {
//         const { data, error } = await supabase.storage
//           .from("Independence Journey")
//           .upload(path, file);

//         if (error) throw error;

//         if (data) {
//           const { data: urlData } = supabase.storage
//             .from("Independence Journey")
//             .getPublicUrl(path);
          
//           freshlyUploaded.push({ 
//             name: file.name, 
//             url: urlData.publicUrl, 
//             type: getFileType(file.name, file.type)
//           });
//         }
//       } catch (err) {
//         console.error("Upload error for file:", file.name, err);
//         toast.error(`Failed to upload ${file.name}`);
//       } finally {
//         setUploadingCount((prev) => Math.max(0, prev - 1));
//       }
//     }

//     if (freshlyUploaded.length > 0) {
//       setExtraFiles((prevFiles) => [...prevFiles, ...freshlyUploaded]);
//       toast.success("Files uploaded successfully");
//     }
//   };

//   const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
//   const onDragLeave = () => { setIsDragging(false); };
//   const onDrop = (e) => {
//     e.preventDefault();
//     setIsDragging(false);
//     if (e.dataTransfer.files?.length > 0) handleFileUpload(e.dataTransfer.files);
//   };

//   const handleCancelClick = () => {
//     const hasText = !!sessionTitle.trim() || !!notes.serviceUser.trim() || !!notes.supportWorker.trim();
//     const hasFiles = extraFiles.length > 0;
//     const hasUserSignature = userSigRef.current ? !userSigRef.current.isEmpty() : false;
//     const hasWorkerSignature = workerSigRef.current ? !workerSigRef.current.isEmpty() : false;

//     if (hasText || hasFiles || hasUserSignature || hasWorkerSignature || selectedKws) {
//       setShowAbandonModal(true);
//     } else {
//       router.back();
//     }
//   };

//   // Handles single deletion execution workflows directly from selection lists
//   const handleDeleteUploadedFile = async (fileIndex, fileObj) => {
//     try {
//       const relativePath = getStoragePathFromUrl(fileObj.url);
//       if (relativePath) {
//         await supabase.storage.from("Independence Journey").remove([relativePath]);
//       }
//     } catch (err) {
//       console.error("Failed to delete storage asset:", err);
//     }
//     setExtraFiles(extraFiles.filter((_, idx) => idx !== fileIndex));
//   };

//   // ABANDON CLEANUP: Iterates through files, extracts relative locations, and cleans out the storage bucket
//   const confirmAbandonChanges = async () => {
//     if (extraFiles.length > 0) {
//       const pathsToDelete = extraFiles
//         .map(file => getStoragePathFromUrl(file.url))
//         .filter(Boolean);

//       if (pathsToDelete.length > 0) {
//         const toastId = toast.loading("Cleaning up uploaded Independence Journey Assets...");
//         try {
//           const { error } = await supabase.storage.from("Independence Journey").remove(pathsToDelete);
//           if (error) throw error;
          
//           // Dismiss the loading spinner and show immediate success notification
//           toast.dismiss(toastId);
//           toast.success("Workspace cleared successfully!");
//         } catch (err) {
//           console.error("Error clearing workspace storage cache:", err);
//           toast.dismiss(toastId);
//           toast.error("Failed to fully clear workspace assets.");
//         }
//       }
//     }
    
//     setShowAbandonModal(false);
//     router.back();
//   };

//   const handleSave = async () => {
//     if (uploadingCount > 0) {
//       return toast.error(`Please wait. ${uploadingCount} file(s) are still uploading to the Database.`);
//     }

//     if (!selectedKws && !sessionTitle) return toast.error("Please enter a title or select a session");
    
//     setSaving(true);
//     try {
//       const userSig = userSigRef.current.isEmpty() ? null : userSigRef.current.toDataURL();
//       const workerSig = workerSigRef.current.isEmpty() ? null : workerSigRef.current.toDataURL();
//       const finalServiceUserId = selectedKws?.service_user_id || id;

//       const { error } = await supabase
//         .from("Independence Journey")
//         .insert([{
//           service_user_id: finalServiceUserId,
//           kws_id: selectedKws?.id || null,
//           kws_name: sessionTitle,
//           session_date: new Date().toISOString(),
//           service_user_notes: notes.serviceUser,
//           support_worker_notes: notes.supportWorker,
//           service_user_signature: userSig,
//           support_worker_signature: workerSig,
//           additional_evidence: extraFiles,
//           media_url: selectedKws?.media_url || null,
//           doc_url: selectedKws?.doc_url || null
//         }]);

//       if (error) throw error;
//       toast.success("Milestone Added to Independence Journey!");
//       router.back();
//     } catch (err) {
//       toast.error("Failed to create milestone");
//       console.error(err);
//     } finally {
//       setSaving(false);
//     }
//   };

//   if (loading) return <div className="h-screen flex items-center justify-center text-black"><Loader2 className="animate-spin" /></div>;

//   const hasVideo = !!selectedKws?.media_url && selectedKws.media_url !== "NULL";
//   const hasDocument = !!selectedKws?.doc_url && selectedKws.doc_url !== "NULL";

//   return (
//     <div className="min-h-screen p-6 text-black relative">
//       <div className="max-w-4xl mx-auto space-y-8">
        
//         {/* Header */}
//         <div className="flex justify-between items-center text-black">
//           <Button variant="ghost" onClick={handleCancelClick} className="text-black">
//             <ArrowLeft className="mr-2 h-4" /> Cancel
//           </Button>
//         </div>

//         <div className="space-y-8">
//           <h1 className="text-3xl font-black uppercase tracking-tighter">New Independence Milestone</h1>
          
//           {/* Milestone Title */}
//           <div className="space-y-2">
//             <Label className="text-[10px] font-black uppercase tracking-widest">Milestone Title</Label>
//             <Input 
//               placeholder="e.g., Journey to Cooking Independently"
//               value={sessionTitle} 
//               onChange={(e) => setSessionTitle(e.target.value)}
//               className="text-2xl font-bold h-14 border-2 border-black/10 focus:border-black bg-white text-black"
//             />
//           </div>

//           {/* Link Session Dropdown */}
//           <div className="space-y-2">
//             <Label className="text-[10px] font-black uppercase tracking-widest">Link to Existing Key Working Session (Optional)</Label>
//             <Select onValueChange={handleKwsSelect}>
//               <SelectTrigger className="w-full h-14 border-2 border-black/10 bg-white text-black">
//                 <SelectValue placeholder="Choose a session to pull data from..." />
//               </SelectTrigger>
//               <SelectContent>
//                 {availableKws.map((kws) => (
//                   <SelectItem key={kws.id} value={kws.id}>
//                     {kws.kws_name || `Session #${kws.id}`}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>

//           {/* Media Indicators (Strict Conditional Filter Logic) */}
//           {selectedKws && (hasVideo || hasDocument) && (
//             <div className={`grid gap-4 ${hasVideo && hasDocument ? "grid-cols-2" : "grid-cols-1"}`}>
//               {hasVideo && (
//                 <div 
//                   onClick={() => setActivePreview({ name: "Linked Session Video", url: selectedKws.media_url, type: "video" })}
//                   className="p-4 bg-white border border-black/10 rounded-xl flex items-center 
//                   justify-between cursor-pointer hover:bg-black/2 transition-colors"
//                 >
//                   <div className="flex items-center gap-4">
//                     <Video className="text-black" />
//                     <span className="text-xs font-bold">Session Video Linked</span>
//                   </div>
//                   <ExternalLink size={14} className="text-black/40" />
//                 </div>
//               )}
//               {hasDocument && (
//                 <div 
//                   onClick={() => setActivePreview({ name: "Linked Session Document", url: selectedKws.doc_url, type: getFileType(selectedKws.doc_url, "pdf") })}
//                   className="p-4 bg-white border border-black/10 rounded-xl flex items-center 
//                   justify-between cursor-pointer hover:bg-black/90 transition-colors"
//                 >
//                   <div className="flex items-center gap-4">
//                     <FileText className="text-black" />
//                     <span className="text-xs font-bold">Session Document Linked</span>
//                   </div>
//                   <ExternalLink size={14} className="text-black/40" />
//                 </div>
//               )}
//             </div>
//           )}

//           {/* Evidence Upload Dropzone */}
//           <div className="space-y-4">
//             <div className="flex justify-between items-center">
//               <Label className="text-[10px] font-black uppercase tracking-widest">Additional Evidence (Photos, Videos, Docs)</Label>
//               {uploadingCount > 0 && (
//                 <span className="text-[10px] text-amber-600 font-bold flex items-center gap-1.5 animate-pulse">
//                   <Loader2 size={12} className="animate-spin" /> Uploading {uploadingCount} files...
//                 </span>
//               )}
//             </div>
//             <div 
//               onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
//               className={`relative border-2 border-dashed rounded-2xl p-10 transition-all duration-200 flex flex-col items-center justify-center gap-3 ${isDragging ? "border-black bg-black/5" : "border-black/10 bg-white"}`}
//             >
//               <Upload className="h-6 w-6 text-black" />
//               <p className="text-sm font-bold text-black">Drag and drop evidence here</p>
//               <p className="text-[10px] uppercase font-black text-black/40">or click to browse</p>
//               <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e.target.files)} />
//             </div>

//             {/* Evidence File Grid */}
//             <div className="grid grid-cols-4 gap-4">
//               {extraFiles.map((file, i) => (
//                 <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden shadow-sm transition-all hover:border-black/30">
//                   <div className="w-full h-full cursor-pointer" onClick={() => setActivePreview(file)}>
//                     {file.type === "image" ? (
//                       <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
//                     ) : (
//                       <div className="flex flex-col items-center justify-center h-full text-black p-2 text-center bg-black/10">
//                         {file.type === "video" ? <Video size={20} /> : <FileText size={20} />}
//                         <span className="text-[8px] mt-1 truncate w-full px-1 font-bold">{file.name}</span>
//                       </div>
//                     )}
//                   </div>
//                   <button 
//                     onClick={() => handleDeleteUploadedFile(i, file)} 
//                     className="absolute top-1.5 right-1.5 p-1 bg-black text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-600"
//                   >
//                     <Trash2 size={10} />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Signatures & Notes Panel */}
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-black/10">
//             <div className="space-y-4">
//               <Label className="text-[10px] font-black uppercase tracking-widest">Service User Reflection</Label>
//               <Textarea 
//                 placeholder="How do you feel about this milestone?"
//                 value={notes.serviceUser}
//                 onChange={(e) => setNotes({ ...notes, serviceUser: e.target.value })}
//                 className="min-h-30 bg-white border-black/10 text-black"
//               />
//               <div className="bg-white border-2 border-black/10 rounded-xl p-2">
//                 <SignatureCanvas ref={userSigRef} penColor="black" canvasProps={{ className: "w-full h-32" }} />
//                 <div className="flex justify-between items-center mt-2 px-2">
//                   <span className="text-[10px] font-bold uppercase text-black">Resident Signature</span>
//                   <Button variant="ghost" size="sm" onClick={() => userSigRef.current.clear()} className="text-[10px] h-6 uppercase text-black">Clear</Button>
//                 </div>
//               </div>
//             </div>

//             <div className="space-y-4">
//               <Label className="text-[10px] font-black uppercase tracking-widest">Support Worker Comments</Label>
//               <Textarea 
//                 placeholder="Staff observations on progress..."
//                 value={notes.supportWorker}
//                 onChange={(e) => setNotes({ ...notes, supportWorker: e.target.value })}
//                 className="min-h-30 bg-white border-black/10 text-black"
//               />
//               <div className="bg-white border-2 border-black/10 rounded-xl p-2">
//                 <SignatureCanvas ref={workerSigRef} penColor="black" canvasProps={{ className: "w-full h-32" }} />
//                 <div className="flex justify-between items-center mt-2 px-2">
//                   <span className="text-[10px] font-bold uppercase text-black">Staff Signature</span>
//                   <Button variant="ghost" size="sm" onClick={() => workerSigRef.current.clear()} className="text-[10px] h-6 uppercase text-black">Clear</Button>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Action Submission Row */}
//           <div className="flex justify-end items-center pt-6 border-t border-black/10">
//             <Button 
//               onClick={handleSave} 
//               disabled={saving} 
//               className="bg-black text-white hover:bg-black/90 px-8 h-12 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2"
//             >
//               {saving || uploadingCount > 0 ? (
//                 <Loader2 className="animate-spin mr-2" />
//               ) : (
//                 <Plus className="mr-2 h-4" />
//               )}
//               {uploadingCount > 0 ? `Uploading Assets (${uploadingCount})...` : "Create Milestone"}
//             </Button>
//           </div>

//         </div>
//       </div>

//       {/* --- Confirmation Leave Abandon Alert Modal --- */}
//       {showAbandonModal && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
//           <div className="bg-white border-2 border-black rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-6 scale-in duration-150">
//             <div className="flex items-start gap-4">
//               <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-red-600 shrink-0">
//                 <AlertTriangle size={24} />
//               </div>
//               <div className="space-y-1">
//                 <h3 className="text-sm font-black uppercase tracking-wider text-black">Unsaved Changes</h3>
//                 <p className="text-xs text-black/60 leading-relaxed">
//                   You have made modification settings here. Leaving will permanently delete any new verification elements uploaded during this timeline sequence. Are you sure?
//                 </p>
//               </div>
//             </div>
            
//             <div className="flex items-center justify-end gap-3 pt-2">
//               <Button 
//                 variant="ghost" 
//                 onClick={() => setShowAbandonModal(false)}
//                 className="text-black hover:bg-black/5 font-bold rounded-xl text-xs px-4 py-2"
//               >
//                 Cancel
//               </Button>
//               <Button 
//                 onClick={confirmAbandonChanges}
//                 className="bg-red-600 text-white hover:bg-red-700 font-bold rounded-xl text-xs px-4 py-2 shadow-sm"
//               >
//                 Leave Workspace
//               </Button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* --- Dynamic Asset Preview Modal Component --- */}
//       {activePreview && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
//           <div className="bg-white border border-black rounded-3xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl scale-in duration-150">
            
//             <div className="flex justify-between items-center px-6 py-4 border-b border-black/5 bg-white">
//               <div className="overflow-hidden mr-4">
//                 <span className="text-[10px] font-black uppercase text-black/40 tracking-widest block">Resource Preview</span>
//                 <h3 className="text-xs font-bold text-black truncate">{activePreview.name}</h3>
//               </div>
//               <div className="flex items-center gap-2 shrink-0">
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   onClick={() => window.open(activePreview.url, '_blank')}
//                   className="border-black/10 text-[10px] font-black uppercase tracking-wider h-8 rounded-xl hidden sm:flex items-center"
//                 >
//                   <ExternalLink size={12} className="mr-1.5" /> Open Separate Tab
//                 </Button>
//                 <Button 
//                   variant="ghost" 
//                   size="icon" 
//                   onClick={() => setActivePreview(null)}
//                   className="h-8 w-8 text-black hover:bg-black/5 rounded-full"
//                 >
//                   <X size={16} />
//                 </Button>
//               </div>
//             </div>

//             <div className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center min-h-87.5">
//               {activePreview.type === "image" && (
//                 <img src={activePreview.url} alt={activePreview.name} className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-sm" />
//               )}

//               {activePreview.type === "video" && (
//                 <video src={activePreview.url} controls className="w-full max-h-[60vh] bg-black rounded-lg shadow-sm" autoPlay />
//               )}

//               {activePreview.type === "pdf" && (
//                 <iframe src={`${activePreview.url}#toolbar=0`} className="w-full h-[60vh] border-none rounded-lg bg-white shadow-sm" title="Document Content Target Frame" />
//               )}

//               {["docx", "xlsx", "other", "unknown"].includes(activePreview.type) && (
//                 <div className="p-8 text-center max-w-xs space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
//                   <div className="w-12 h-12 bg-black/5 border border-black/10 rounded-xl flex items-center justify-center mx-auto">
//                     <FileText size={24} className="text-black/60" />
//                   </div>
//                   <div>
//                     <h4 className="text-xs font-black uppercase text-black">Preview Restricted</h4>
//                     <p className="text-[11px] text-black/60 mt-1 leading-normal">This type of raw office container asset file cannot be natively rendered inline. Please pull down manually.</p>
//                   </div>
//                   <Button 
//                     onClick={() => window.open(activePreview.url, '_blank')}
//                     className="bg-black text-white hover:bg-black/80 rounded-xl text-xs font-bold w-full"
//                   >
//                     <Download size={14} className="mr-2" /> Download File
//                   </Button>
//                 </div>
//               )}
//             </div>

//           </div>
//         </div>
//       )}
//     </div>
//   );
// }



"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ArrowLeft, Save, Upload, Trash2, FileText, 
  Video, Image as ImageIcon, Loader2, Plus,
  ExternalLink, X, Download, AlertTriangle
} from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const supabase = createClient();

// Helper to reliably parse file types for formatting previews
const getFileType = (fileName, fileTypeString) => {
  if (fileTypeString?.includes("image")) return "image";
  if (fileTypeString?.includes("video")) return "video";
  if (fileTypeString?.includes("pdf") || fileName?.toLowerCase().endsWith(".pdf")) return "pdf";
  if (fileName?.toLowerCase().endsWith(".docx") || fileName?.toLowerCase().endsWith(".doc")) return "docx";
  if (fileName?.toLowerCase().endsWith(".xlsx") || fileName?.toLowerCase().endsWith(".xls")) return "xlsx";
  return "other";
};

// Robust path extractor helper that safely handles URL structures and decodes URL strings
const getStoragePathFromUrl = (publicUrl) => {
  try {
    const parsedUrl = new URL(publicUrl);
    const pathname = decodeURIComponent(parsedUrl.pathname);
    // Finds everything following the bucket designation segment: '/object/public/Independence Journey/'
    const bucketSegment = "/object/public/Independence Journey/";
    const index = pathname.indexOf(bucketSegment);
    
    if (index !== -1) {
      return pathname.substring(index + bucketSegment.length);
    }
    return null;
  } catch (err) {
    console.error("Url Parsing Error: ", err);
    return null;
  }
};

export default function NewIndependence() {
  const router = useRouter();
  const { id } = useParams(); 

  // --- State ---
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0); // Tracks ongoing file storage uploads
  const [availableKws, setAvailableKws] = useState([]);
  const [selectedKws, setSelectedKws] = useState(null);
  
  const [sessionTitle, setSessionTitle] = useState("");
  const [extraFiles, setExtraFiles] = useState([]);
  const [notes, setNotes] = useState({ serviceUser: "", supportWorker: "" });
  const [isDragging, setIsDragging] = useState(false);
  const [activePreview, setActivePreview] = useState(null);
  const [showAbandonModal, setShowAbandonModal] = useState(false);
  
  const userSigRef = useRef(null);
  const workerSigRef = useRef(null);

  useEffect(() => {
    fetchAllKwsDocuments();
  }, []);

  const fetchAllKwsDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from("kws_documents")
        .select("*");

      if (error) throw error;
      
      const sortedData = data || [];
      sortedData.sort((a, b) => new Date(b.created_at || b.session_date || 0) - new Date(a.created_at || a.session_date || 0));

      setAvailableKws(sortedData);
    } catch (err) {
      console.error("Full Supabase Error Details:", err);
      toast.error(`Failed to load sessions: ${err.message || "Unknown schema error"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleKwsSelect = (value) => {
    const kws = availableKws.find(k => k.id === value);
    setSelectedKws(kws);
    setSessionTitle(kws.kws_name || ""); 
  };

  const handleFileUpload = async (filesToUpload) => {
    const files = Array.from(filesToUpload);
    if (files.length === 0) return;

    setUploadingCount((prev) => prev + files.length);

    const targetUserId = selectedKws?.service_user_id || id;
    const freshlyUploaded = [];

    for (const file of files) {
      const path = `evidence/${targetUserId}/${Date.now()}_${file.name}`;
      try {
        const { data, error } = await supabase.storage
          .from("Independence Journey")
          .upload(path, file);

        if (error) throw error;

        if (data) {
          const { data: urlData } = supabase.storage
            .from("Independence Journey")
            .getPublicUrl(path);
          
          freshlyUploaded.push({ 
            name: file.name, 
            url: urlData.publicUrl, 
            type: getFileType(file.name, file.type)
          });
        }
      } catch (err) {
        console.error("Upload error for file:", file.name, err);
        toast.error(`Failed to upload ${file.name}`);
      } finally {
        setUploadingCount((prev) => Math.max(0, prev - 1));
      }
    }

    if (freshlyUploaded.length > 0) {
      setExtraFiles((prevFiles) => [...prevFiles, ...freshlyUploaded]);
      toast.success("Files uploaded successfully");
    }
  };

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => { setIsDragging(false); };
  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length > 0) handleFileUpload(e.dataTransfer.files);
  };

  const handleCancelClick = () => {
    const hasText = !!sessionTitle.trim() || !!notes.serviceUser.trim() || !!notes.supportWorker.trim();
    const hasFiles = extraFiles.length > 0;
    const hasUserSignature = userSigRef.current ? !userSigRef.current.isEmpty() : false;
    const hasWorkerSignature = workerSigRef.current ? !workerSigRef.current.isEmpty() : false;

    if (hasText || hasFiles || hasUserSignature || hasWorkerSignature || selectedKws) {
      setShowAbandonModal(true);
    } else {
      router.back();
    }
  };

  // Handles single deletion execution workflows directly from selection lists with a verified execution feedback channel
  const handleDeleteUploadedFile = async (fileIndex, fileObj) => {
    const toastId = toast.loading(`Deleting ${fileObj.name || "file"}...`);
    try {
      const relativePath = getStoragePathFromUrl(fileObj.url);
      if (relativePath) {
        const { error } = await supabase.storage.from("Independence Journey").remove([relativePath]);
        if (error) throw error;
      }
      setExtraFiles(extraFiles.filter((_, idx) => idx !== fileIndex));
      toast.success("File deleted successfully", { id: toastId });
    } catch (err) {
      console.error("Failed to delete storage asset:", err);
      toast.error("Failed to delete asset component", { id: toastId });
    }
  };

  // ABANDON CLEANUP: Iterates through files, extracts relative locations, and cleans out the storage bucket
  const confirmAbandonChanges = async () => {
    if (extraFiles.length > 0) {
      const pathsToDelete = extraFiles
        .map(file => getStoragePathFromUrl(file.url))
        .filter(Boolean);

      if (pathsToDelete.length > 0) {
        const toastId = toast.loading("Cleaning up uploaded Independence Journey Assets...");
        try {
          const { error } = await supabase.storage.from("Independence Journey").remove(pathsToDelete);
          if (error) throw error;
          
          // Dismiss the loading spinner and show immediate success notification
          toast.dismiss(toastId);
          toast.success("Workspace cleared successfully!");
        } catch (err) {
          console.error("Error clearing workspace storage cache:", err);
          toast.dismiss(toastId);
          toast.error("Failed to fully clear workspace assets.");
        }
      }
    }
    
    setShowAbandonModal(false);
    router.back();
  };

  const handleSave = async () => {
    if (uploadingCount > 0) {
      return toast.error(`Please wait. ${uploadingCount} file(s) are still uploading to the Database.`);
    }

    if (!selectedKws && !sessionTitle) return toast.error("Please enter a title or select a session");
    
    setSaving(true);
    try {
      const userSig = userSigRef.current.isEmpty() ? null : userSigRef.current.toDataURL();
      const workerSig = workerSigRef.current.isEmpty() ? null : workerSigRef.current.toDataURL();
      const finalServiceUserId = selectedKws?.service_user_id || id;

      const { error } = await supabase
        .from("Independence Journey")
        .insert([{
          service_user_id: finalServiceUserId,
          kws_id: selectedKws?.id || null,
          kws_name: sessionTitle,
          session_date: new Date().toISOString(),
          service_user_notes: notes.serviceUser,
          support_worker_notes: notes.supportWorker,
          service_user_signature: userSig,
          support_worker_signature: workerSig,
          additional_evidence: extraFiles,
          media_url: selectedKws?.media_url || null,
          doc_url: selectedKws?.doc_url || null
        }]);

      if (error) throw error;
      toast.success("Milestone Added to Independence Journey!");
      router.back();
    } catch (err) {
      toast.error("Failed to create milestone");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-black"><Loader2 className="animate-spin" /></div>;

  const hasVideo = !!selectedKws?.media_url && selectedKws.media_url !== "NULL";
  const hasDocument = !!selectedKws?.doc_url && selectedKws.doc_url !== "NULL";

  return (
    <div className="min-h-screen p-6 text-black relative">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-center text-black">
          <Button variant="ghost" onClick={handleCancelClick} className="text-black">
            <ArrowLeft className="mr-2 h-4" /> Cancel
          </Button>
        </div>

        <div className="space-y-8">
          <h1 className="text-3xl font-black uppercase tracking-tighter">New Independence Milestone</h1>
          
          {/* Milestone Title */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest">Milestone Title</Label>
            <Input 
              placeholder="e.g., Journey to Cooking Independently"
              value={sessionTitle} 
              onChange={(e) => setSessionTitle(e.target.value)}
              className="text-2xl font-bold h-14 border-2 border-black/10 focus:border-black bg-white text-black"
            />
          </div>

          {/* Link Session Dropdown */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest">Link to Existing Key Working Session (Optional)</Label>
            <Select onValueChange={handleKwsSelect}>
              <SelectTrigger className="w-full h-14 border-2 border-black/10 bg-white text-black">
                <SelectValue placeholder="Choose a session to pull data from..." />
              </SelectTrigger>
              <SelectContent>
                {availableKws.map((kws) => (
                  <SelectItem key={kws.id} value={kws.id}>
                    {kws.kws_name || `Session #${kws.id}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Media Indicators (Strict Conditional Filter Logic) */}
          {selectedKws && (hasVideo || hasDocument) && (
            <div className={`grid gap-4 ${hasVideo && hasDocument ? "grid-cols-2" : "grid-cols-1"}`}>
              {hasVideo && (
                <div 
                  onClick={() => setActivePreview({ name: "Linked Session Video", url: selectedKws.media_url, type: "video" })}
                  className="p-4 bg-white border border-black/10 rounded-xl flex items-center 
                  justify-between cursor-pointer hover:bg-black/2 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <Video className="text-black" />
                    <span className="text-xs font-bold">Session Video Linked</span>
                  </div>
                  <ExternalLink size={14} className="text-black/40" />
                </div>
              )}
              {hasDocument && (
                <div 
                  onClick={() => setActivePreview({ name: "Linked Session Document", url: selectedKws.doc_url, type: getFileType(selectedKws.doc_url, "pdf") })}
                  className="p-4 bg-white border border-black/10 rounded-xl flex items-center 
                  justify-between cursor-pointer hover:bg-black/2 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <FileText className="text-black" />
                    <span className="text-xs font-bold">Session Document Linked</span>
                  </div>
                  <ExternalLink size={14} className="text-black/40" />
                </div>
              )}
            </div>
          )}

          {/* Evidence Upload Dropzone */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-[10px] font-black uppercase tracking-widest">Additional Evidence (Photos, Videos, Docs)</Label>
              {uploadingCount > 0 && (
                <span className="text-[10px] text-amber-600 font-bold flex items-center gap-1.5 animate-pulse">
                  <Loader2 size={12} className="animate-spin" /> Uploading {uploadingCount} files...
                </span>
              )}
            </div>
            <div 
              onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
              className={`relative border-2 border-dashed rounded-2xl p-10 transition-all duration-200 flex flex-col items-center justify-center gap-3 ${isDragging ? "border-black bg-black/5" : "border-black/10 bg-white"}`}
            >
              <Upload className="h-6 w-6 text-black" />
              <p className="text-sm font-bold text-black">Drag and drop evidence here</p>
              <p className="text-[10px] uppercase font-black text-black/40">or click to browse</p>
              <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e.target.files)} />
            </div>

            {/* Evidence File Grid */}
            <div className="grid grid-cols-4 gap-4">
              {extraFiles.map((file, i) => (
                <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden shadow-sm transition-all hover:border-black/30">
                  <div className="w-full h-full cursor-pointer" onClick={() => setActivePreview(file)}>
                    {file.type === "image" ? (
                      <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-black p-2 text-center bg-black/10">
                        {file.type === "video" ? <Video size={20} /> : <FileText size={20} />}
                        <span className="text-[8px] mt-1 truncate w-full px-1 font-bold">{file.name}</span>
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteUploadedFile(i, file);
                    }} 
                    className="absolute top-1.5 right-1.5 p-1 bg-black text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-600"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Signatures & Notes Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-black/10">
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest">Service User Reflection</Label>
              <Textarea 
                placeholder="How do you feel about this milestone?"
                value={notes.serviceUser}
                onChange={(e) => setNotes({ ...notes, serviceUser: e.target.value })}
                className="min-h-30 bg-white border-black/10 text-black"
              />
              <div className="bg-white border-2 border-black/10 rounded-xl p-2">
                <SignatureCanvas ref={userSigRef} penColor="black" canvasProps={{ className: "w-full h-32" }} />
                <div className="flex justify-between items-center mt-2 px-2">
                  <span className="text-[10px] font-bold uppercase text-black">Resident Signature</span>
                  <Button variant="ghost" size="sm" onClick={() => userSigRef.current.clear()} className="text-[10px] h-6 uppercase text-black">Clear</Button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest">Support Worker Comments</Label>
              <Textarea 
                placeholder="Staff observations on progress..."
                value={notes.supportWorker}
                onChange={(e) => setNotes({ ...notes, supportWorker: e.target.value })}
                className="min-h-30 bg-white border-black/10 text-black"
              />
              <div className="bg-white border-2 border-black/10 rounded-xl p-2">
                <SignatureCanvas ref={workerSigRef} penColor="black" canvasProps={{ className: "w-full h-32" }} />
                <div className="flex justify-between items-center mt-2 px-2">
                  <span className="text-[10px] font-bold uppercase text-black">Staff Signature</span>
                  <Button variant="ghost" size="sm" onClick={() => workerSigRef.current.clear()} className="text-[10px] h-6 uppercase text-black">Clear</Button>
                </div>
              </div>
            </div>
          </div>

          {/* Action Submission Row */}
          <div className="flex justify-end items-center pt-6 border-t border-black/10">
            <Button 
              onClick={handleSave} 
              disabled={saving} 
              className="bg-black text-white hover:bg-black/90 px-8 h-12 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2"
            >
              {saving || uploadingCount > 0 ? (
                <Loader2 className="animate-spin mr-2" />
              ) : (
                <Plus className="mr-2 h-4" />
              )}
              {uploadingCount > 0 ? `Uploading Assets (${uploadingCount})...` : "Create Milestone"}
            </Button>
          </div>

        </div>
      </div>

      {/* --- Confirmation Leave Abandon Alert Modal --- */}
      {showAbandonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border-2 border-black rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-6 scale-in duration-150">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-red-600 shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase tracking-wider text-black">Unsaved Changes</h3>
                <p className="text-xs text-black/60 leading-relaxed">
                  You have made modification settings here. Leaving will permanently delete any new verification elements uploaded during this timeline sequence. Are you sure?
                </p>
              </div>
            </div>
            
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button 
                variant="ghost" 
                onClick={() => setShowAbandonModal(false)}
                className="text-black hover:bg-black/5 font-bold rounded-xl text-xs px-4 py-2"
              >
                Cancel
              </Button>
              <Button 
                onClick={confirmAbandonChanges}
                className="bg-red-600 text-white hover:bg-red-700 font-bold rounded-xl text-xs px-4 py-2 shadow-sm"
              >
                Leave Workspace
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* --- Dynamic Asset Preview Modal Component --- */}
      {activePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-black rounded-3xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl scale-in duration-150">
            
            <div className="flex justify-between items-center px-6 py-4 border-b border-black/5 bg-white">
              <div className="overflow-hidden mr-4">
                <span className="text-[10px] font-black uppercase text-black/40 tracking-widest block">Resource Preview</span>
                <h3 className="text-xs font-bold text-black truncate">{activePreview.name}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(activePreview.url, '_blank')}
                  className="border-black/10 text-[10px] font-black uppercase tracking-wider h-8 rounded-xl hidden sm:flex items-center"
                >
                  <ExternalLink size={12} className="mr-1.5" /> Open Separate Tab
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setActivePreview(null)}
                  className="h-8 w-8 text-black hover:bg-black/5 rounded-full"
                >
                  <X size={16} />
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center min-h-87.5">
              {activePreview.type === "image" && (
                <img src={activePreview.url} alt={activePreview.name} className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-sm" />
              )}

              {activePreview.type === "video" && (
                <video src={activePreview.url} controls className="w-full max-h-[60vh] bg-black rounded-lg shadow-sm" autoPlay />
              )}

              {activePreview.type === "pdf" && (
                <iframe src={`${activePreview.url}#toolbar=0`} className="w-full h-[60vh] border-none rounded-lg bg-white shadow-sm" title="Document Content Target Frame" />
              )}

              {/* Native Frame Embedding Infrastructure for Office Files (.docx, .doc, .xlsx, .xls) */}
              {["docx", "xlsx"].includes(activePreview.type) && (
                <iframe
                  src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activePreview.url)}`}
                  className="w-full h-[60vh] border-none rounded-lg bg-white shadow-sm"
                  title="Office Live Framework Viewer Module"
                />
              )}

              {/* Unrecognized Fallback Layer */}
              {["other", "unknown"].includes(activePreview.type) && (
                <div className="p-8 text-center max-w-xs space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
                  <div className="w-12 h-12 bg-black/5 border border-black/10 rounded-xl flex items-center justify-center mx-auto">
                    <FileText size={24} className="text-black/60" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase text-black">Preview Restricted</h4>
                    <p className="text-[11px] text-black/60 mt-1 leading-normal">This type of raw office container asset file cannot be natively rendered inline. Please pull down manually.</p>
                  </div>
                  <Button 
                    onClick={() => window.open(activePreview.url, '_blank')}
                    className="bg-black text-white hover:bg-black/80 rounded-xl text-xs font-bold w-full"
                  >
                    <Download size={14} className="mr-2" /> Download File
                  </Button>
                </div>
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}