// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { useRouter, useParams } from "next/navigation";
// import { 
//   ArrowLeft, Save, Upload, Trash2, FileText, 
//   Video, Image as ImageIcon, Loader2, Eye, X, Download, ExternalLink, AlertTriangle 
// } from "lucide-react";
// import SignatureCanvas from "react-signature-canvas";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { toast } from "sonner";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { motion, AnimatePresence } from "framer-motion";


// const supabase = createClient();

// // Animation Variants
// const containerVars = {
//   hidden: { opacity: 0, y: 20 },
//   visible: { opacity: 1, y: 0, transition: { duration: 0.6, staggerChildren: 0.1 } }
// };

// const itemVars = {
//   hidden: { opacity: 0, y: 10 },
//   visible: { opacity: 1, y: 0 }
// };

// export default function EditIndependence() {
//   const router = useRouter();
//   const { id, sessionId } = useParams(); 

//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [sessionTitle, setSessionTitle] = useState("");
//   const [kwsMedia, setKwsMedia] = useState({ doc: null, video: null });
//   const [extraFiles, setExtraFiles] = useState([]);
//   const [notes, setNotes] = useState({ serviceUser: "", supportWorker: "" });
  
//   // Track newly uploaded paths during this specific edit session for cleanup if abandoned
//   const [newlyUploadedPaths, setNewlyUploadedPaths] = useState([]);
//   const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

//   // Modal States
//   const [activePreview, setActivePreview] = useState(null); // { url, type, name }
//   const [showAbandonModal, setShowAbandonModal] = useState(false);
  
//   const userSigRef = useRef(null);
//   const workerSigRef = useRef(null);

//   useEffect(() => {
//     if (sessionId) fetchSessionData();
//   }, [sessionId]);

//   const fetchSessionData = async () => {
//     try {
//       setLoading(true);

//       const { data: journeyData, error: journeyError } = await supabase
//         .from("Independence Journey")
//         .select("*")
//         .eq("id", sessionId)
//         .single();

//       let record = journeyData;

//       if (journeyError || !journeyData) {
//         const { data: kwsData, error: kwsError } = await supabase
//           .from("kws_finalized_records")
//           .select("*")
//           .eq("id", sessionId)
//           .single();

//         if (kwsError) throw new Error("Session not found");
//         record = kwsData;
//       }

//       setSessionTitle(record.kws_name || "");
//       setKwsMedia({ 
//         doc: record.doc_url || null, 
//         video: record.media_url || null 
//       });
//       setNotes({
//         serviceUser: record.service_user_notes || "",
//         supportWorker: record.support_worker_notes || ""
//       });
//       setExtraFiles(record.additional_evidence || []);

//       setTimeout(() => {
//         if (record.service_user_signature && userSigRef.current) {
//           userSigRef.current.fromDataURL(record.service_user_signature);
//         }
//         if (record.support_worker_signature && workerSigRef.current) {
//           workerSigRef.current.fromDataURL(record.support_worker_signature);
//         }
//       }, 100);

//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to load session details");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFileUpload = async (filesToUpload) => {
//     const files = Array.from(filesToUpload);
//     const uploadedFiles = [...extraFiles];
//     const temporaryPaths = [...newlyUploadedPaths];

//     for (const file of files) {
//       const sanitizedName = file.name
//         .normalize("NFD")                       
//         .replace(/[\u0300-\u036f]/g, "")        
//         .replace(/[^a-zA-Z0-9.\-_ ]/g, "")      
//         .replace(/\s+/g, "_");                  

//       const path = `evidence/${id}/${Date.now()}_${sanitizedName}`;
      
//       const { data, error } = await supabase.storage
//         .from("Independence Journey")
//         .upload(path, file);

//       if (error) {
//         console.error("Storage upload error:", error);
//         toast.error(`Failed to upload ${file.name}`);
//         continue;
//       }

//       if (data) {
//         const { data: urlData } = supabase.storage
//           .from("Independence Journey")
//           .getPublicUrl(path);
          
//         uploadedFiles.push({ 
//           name: file.name, 
//           url: urlData.publicUrl, 
//           type: file.type,
//           storagePath: path
//         });

//         temporaryPaths.push(path);
//       }
//     }
    
//     setExtraFiles(uploadedFiles);
//     setNewlyUploadedPaths(temporaryPaths);
//     setHasUnsavedChanges(true);
//     toast.success("Files uploaded");
//   };

//   const handleRemoveFile = async (indexToRemove, fileObj) => {
//     if (fileObj.storagePath) {
//       await supabase.storage
//         .from("Independence Journey")
//         .remove([fileObj.storagePath]);
      
//       setNewlyUploadedPaths(prev => prev.filter(p => p !== fileObj.storagePath));
//     }
//     setExtraFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
//     setHasUnsavedChanges(true);
//   };

//   const handleBackClick = () => {
//     if (hasUnsavedChanges || newlyUploadedPaths.length > 0) {
//       setShowAbandonModal(true);
//     } else {
//       router.back();
//     }
//   };

//   const confirmAbandonChanges = async () => {
//     setShowAbandonModal(false);
//     if (newlyUploadedPaths.length > 0) {
//       setLoading(true);
//       try {
//         await supabase.storage
//           .from("Independence Journey")
//           .remove(newlyUploadedPaths);
//       } catch (err) {
//         console.error("Cleanup warning:", err);
//       }
//     }
//     router.back();
//   };

//   const handleSave = async () => {
//     setSaving(true);
//     try {
//       const userSig = userSigRef.current?.isEmpty() ? null : userSigRef.current?.toDataURL();
//       const workerSig = workerSigRef.current?.isEmpty() ? null : workerSigRef.current?.toDataURL();

//       const payload = {
//         kws_name: sessionTitle,
//         service_user_notes: notes.serviceUser,
//         support_worker_notes: notes.supportWorker,
//         service_user_signature: userSig,
//         support_worker_signature: workerSig,
//         additional_evidence: extraFiles.map(({ name, url, type }) => ({ name, url, type })), 
//         service_user_id: id,
//         media_url: kwsMedia.video, 
//         doc_url: kwsMedia.doc
//       };

//       const { data: checkExisting } = await supabase
//         .from("Independence Journey")
//         .select("id")
//         .eq("id", sessionId)
//         .maybeSingle();

//       let finalError;

//       if (checkExisting) {
//         const { error } = await supabase
//           .from("Independence Journey")
//           .update(payload)
//           .eq("id", sessionId);
//         finalError = error;
//       } else {
//         const { error } = await supabase
//           .from("Independence Journey")
//           .insert([{ ...payload, id: sessionId }]);
//         finalError = error;
//       }

//       if (finalError) throw finalError;

//       setHasUnsavedChanges(false);
//       setNewlyUploadedPaths([]); 
//       toast.success("Milestone saved successfully!");
//       router.back();
//     } catch (err) {
//       console.error("Full Save Error Object:", err);
//       toast.error(`Save failed: ${err.message}`);
//     } finally {
//       setSaving(false);
//     }
//   };

//   const getFileType = (url, fallbackType = "") => {
//     if (fallbackType.includes("image")) return "image";
//     if (fallbackType.includes("video")) return "video";
//     if (fallbackType.includes("pdf")) return "pdf";
    
//     if (!url || typeof url !== "string") return "unknown";
//     const cleanUrl = url.split(/[?#]/)[0].toLowerCase();
//     if (cleanUrl.endsWith(".pdf")) return "pdf";
//     if (cleanUrl.endsWith(".mp4") || cleanUrl.endsWith(".webm") || cleanUrl.endsWith(".ogg")) return "video";
//     if (cleanUrl.endsWith(".jpg") || cleanUrl.endsWith(".jpeg") || cleanUrl.endsWith(".png") || cleanUrl.endsWith(".gif") || cleanUrl.endsWith(".webp")) return "image";
//     if (cleanUrl.endsWith(".docx") || cleanUrl.endsWith(".doc")) return "docx";
//     if (cleanUrl.endsWith(".xlsx") || cleanUrl.endsWith(".xls")) return "xlsx";
//     return "other";
//   };

//   const triggerFilePreview = (url, name, currentType = "") => {
//     if (!url) {
//       toast.error("File source reference location missing");
//       return;
//     }
//     const type = getFileType(url, currentType);
//     setActivePreview({ url, name, type });
//   };

//   if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-black" /></div>;

//   return (
//     <div className="min-h-screen p-6 text-black mb-20">
//       <div className="max-w-4xl mx-auto space-y-8">
        
//         {/* Top Header Banner Action Options */}
//         <div className="flex justify-between items-center">
//           <Button variant="ghost" onClick={handleBackClick} className="text-black hover:bg-black/5 rounded-xl">
//             <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> 
//             <span className="text-xs font-bold tracking-widest">Back </span>
//           </Button>
//         </div>

//         {/* Milestone Field Container Input Block */}
//         <div className="space-y-2">
//           <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40">Milestone Title</Label>
//           <Input 
//             value={sessionTitle} 
//             onChange={(e) => { setSessionTitle(e.target.value); setHasUnsavedChanges(true); }}
//             className="text-2xl font-bold h-14 border-2 border-black/10 focus:border-black bg-white text-black rounded-xl"
//           />
//         </div>

//         {/* Original Linked Media Core Layout Row */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          

//           <motion.div variants={itemVars} className="group relative bg-white border border-black/5 
//           p-8 rounded-4xl shadow-sm hover:shadow-xl transition-all duration-500">
//              <h4 className="text-[10px] font-black uppercase tracking-widest mb-6 text-black/40">LINKED VIDEO</h4>
//              {kwsMedia.video ? (
//                 <div className="relative aspect-video rounded-2xl overflow-hidden bg-black">
//                   <video className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity">
//                     <source src={kwsMedia.video} />
//                   </video>
//                   <Button 
//                     onClick={() => setActivePreview({ url: kwsMedia.video, type: 'video' })}
//                     className="absolute center  top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-black hover:scale-110 transition-transform rounded-full h-12 w-12 p-0 shadow-2xl"
//                   >
//                     <Eye size={20} />
//                   </Button>
//                 </div>
//              ) : (
//                 <div className="aspect-video border border-dashed border-black/10 rounded-2xl flex items-center justify-center italic text-xs text-black/30">No video linked</div>
//              )}
//           </motion.div>

//           <Card className="border-black/5 shadow-sm bg-white rounded-2xl overflow-hidden">
//             <CardHeader className="pb-2"><CardTitle className="text-[10px] font-black uppercase text-black/40 tracking-widest">Linked Document</CardTitle></CardHeader>
//             <CardContent>
//               {kwsMedia.doc ? (
//                 <Button 
//                   variant="outline" 
//                   type="button"
//                   className="w-full h-32 border-dashed border-2 border-black/20 hover:border-black rounded-lg text-black bg-white flex flex-col items-center justify-center gap-2" 
//                   onClick={() => triggerFilePreview(kwsMedia.doc, "KWS System Document File", "pdf")}
//                 >
//                   <FileText className="h-6 w-6 text-black/60" />
//                   <span className="text-xs font-bold uppercase tracking-wider">Preview KWS Document</span>
//                 </Button>
//               ) : <div className="h-32 flex items-center justify-center bg-[#fdfbf7] rounded-lg border border-dashed border-black/10 text-black/40 italic text-xs">No document linked</div>}
//             </CardContent>
//           </Card>
          
//         </div>

//         {/* Dynamic Drag Drop Files Attachment Engine Module */}
//         <div className="space-y-4">
//           <Label className="text-[10px] font-black uppercase tracking-widest text-black/40">Additional Evidence Files</Label>
//           <div className="relative border-2 border-dashed border-black/10 hover:border-black/30 rounded-2xl p-10 flex flex-col items-center justify-center gap-3 bg-white transition-all cursor-pointer">
//             <Upload className="h-6 w-6 text-black/60" />
//             <p className="text-sm font-bold text-black">Upload or drop new files</p>
//             <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e.target.files)} />
//           </div>

//           {extraFiles.length > 0 && (
//             <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
//               {extraFiles.map((file, i) => {
//                 const isImg = file.type?.includes("image") || getFileType(file.url, file.type || "") === "image";
//                 return (
//                   <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden flex flex-col justify-between">
//                     <div 
//                       className="w-full h-full cursor-pointer overflow-hidden flex items-center justify-center relative"
//                       onClick={() => triggerFilePreview(file.url, file.name, file.type)}
//                     >
//                       {isImg ? (
//                         <img src={file.url} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt="evidence asset preview" />
//                       ) : (
//                         <div className="flex flex-col items-center justify-center p-3 text-center">
//                           {file.type?.includes("video") ? <Video size={24} className="text-black/60" /> : <FileText size={24} className="text-black/60" />}
//                           <span className="text-[10px] mt-2 font-bold px-1 line-clamp-2 text-black/80">{file.name}</span>
//                         </div>
//                       )}
                      
//                       {/* Hover Preview Mask Sheet */}
//                       <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
//                         <span className="bg-white text-black px-2 py-1 text-[10px] font-black uppercase tracking-wider rounded border border-black/10 shadow-sm">View</span>
//                       </div>
//                     </div>
                    
//                     <button 
//                       type="button"
//                       onClick={() => handleRemoveFile(i, file)}
//                       className="absolute top-1.5 right-1.5 p-1.5 bg-black text-white hover:bg-red-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10 shadow-md"
//                     >
//                       <Trash2 size={11} />
//                     </button>
//                   </div>
//                 );
//               })}
//             </div>
//           )}
//         </div>

//         {/* Text Reflection Input Blocks Container Frame */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-black/10">
//           <div className="space-y-4">
//             <Label className="text-[10px] font-black uppercase tracking-widest text-black/40">Service User Reflection</Label>
//             <Textarea 
//               value={notes.serviceUser}
//               onChange={(e) => { setNotes({ ...notes, serviceUser: e.target.value }); setHasUnsavedChanges(true); }}
//               className="min-h-25 bg-white border-black/10 text-black rounded-xl focus-visible:ring-black"
//             />
//             <div className="bg-white border-2 border-black/10 rounded-xl p-3">
//               <SignatureCanvas ref={userSigRef} penColor="black" onEnd={() => setHasUnsavedChanges(true)} canvasProps={{ className: "w-full h-32" }} />
//               <Button variant="ghost" size="sm" onClick={() => { userSigRef.current.clear(); setHasUnsavedChanges(true); }} className="w-full text-[10px] font-bold uppercase tracking-wider text-black/60 hover:bg-black/5 mt-2">Clear Signature</Button>
//             </div>
//           </div>

//           <div className="space-y-4">
//             <Label className="text-[10px] font-black uppercase tracking-widest text-black/40">Support Worker Comments</Label>
//             <Textarea 
//               value={notes.supportWorker}
//               onChange={(e) => { setNotes({ ...notes, supportWorker: e.target.value }); setHasUnsavedChanges(true); }}
//               className="min-h-25 bg-white border-black/10 text-black rounded-xl focus-visible:ring-black"
//             />
//             <div className="bg-white border-2 border-black/10 rounded-xl p-3">
//               <SignatureCanvas ref={workerSigRef} penColor="black" onEnd={() => setHasUnsavedChanges(true)} canvasProps={{ className: "w-full h-32" }} />
//               <Button variant="ghost" size="sm" onClick={() => { workerSigRef.current.clear(); setHasUnsavedChanges(true); }} className="w-full text-[10px] font-bold uppercase tracking-wider text-black/60 hover:bg-black/5 mt-2">Clear Signature</Button>
//             </div>
//           </div>
//         </div>

//         {/* Lower Form Save Option Area */}
//         <div className="pt-4 flex justify-end border-t border-black/10">
//           <Button onClick={handleSave} disabled={saving} className="bg-black text-white hover:bg-black/90 font-bold rounded-xl text-xs px-6 py-5 shadow-md">
//             {saving ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />} Save Milestone Changes
//           </Button>
//         </div>

//       </div>

//       {/* Resource Viewport Modal */}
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
//                     <p className="text-[11px] text-black/60 mt-1 leading-normal"> This type of raw office container asset file cannot be natively rendered inline. Please pull down manually.</p>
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

//       {/* Confirmation Leave Abandon Alert Modal */}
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

//     </div>
//   );
// }


"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ArrowLeft, Save, Upload, Trash2, FileText, 
  Video, Image as ImageIcon, Loader2, Eye, X, Download, ExternalLink, AlertTriangle 
} from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

const supabase = createClient();

// Animation Variants
const containerVars = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, staggerChildren: 0.1 } }
};

const itemVars = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export default function EditIndependence() {
  const router = useRouter();
  const { id, sessionId } = useParams(); 

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fileUploading, setFileUploading] = useState(false);
  const [sessionTitle, setSessionTitle] = useState("");
  const [serviceUserName, setServiceUserName] = useState("");
  const [kwsMedia, setKwsMedia] = useState({ doc: null, video: null });
  const [extraFiles, setExtraFiles] = useState([]);
  const [notes, setNotes] = useState({ serviceUser: "", supportWorker: "" });
  
  // Track deleting states per asset index
  const [deletingIndex, setDeletingIndex] = useState(null);

  // Track newly uploaded paths during this specific edit session for cleanup if abandoned
  const [newlyUploadedPaths, setNewlyUploadedPaths] = useState([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Modal States
  const [activePreview, setActivePreview] = useState(null); // { url, type, name }
  const [showAbandonModal, setShowAbandonModal] = useState(false);
  
  const userSigRef = useRef(null);
  const workerSigRef = useRef(null);

  useEffect(() => {
    if (sessionId) fetchSessionData();
  }, [sessionId]);

  const fetchSessionData = async () => {
    try {
      setLoading(true);

      // 1. Fetch Service User Profile Information
      if (id) {
        const { data: user, error: userError } = await supabase
          .from("service_user_intake")
          .select("id, service_user_name, status")
          .eq("id", id)
          .single();
        
        if (!userError && user) {
          setServiceUserName(user.service_user_name || "Resident Profile");
        }
      }

      // 2. Fetch data from Independence Journey
      const { data: journeyData, error: journeyError } = await supabase
        .from("Independence Journey")
        .select("*")
        .eq("id", sessionId)
        .single();

      let record = journeyData;

      // 3. Fallback to kws_finalized_records if not found
      if (journeyError || !journeyData) {
        const { data: kwsData, error: kwsError } = await supabase
          .from("kws_finalized_records")
          .select("*")
          .eq("id", sessionId)
          .single();

        if (kwsError) throw new Error("Session not found");
        record = kwsData;
      }

      setSessionTitle(record.kws_name || "");
      setKwsMedia({ 
        doc: record.doc_url || null, 
        video: record.media_url || null 
      });
      setNotes({
        serviceUser: record.service_user_notes || "",
        supportWorker: record.support_worker_notes || record.notes || ""
      });
      setExtraFiles(record.additional_evidence || []);

      setTimeout(() => {
        if (record.service_user_signature && userSigRef.current) {
          userSigRef.current.fromDataURL(record.service_user_signature);
        }
        if (record.support_worker_signature && workerSigRef.current) {
          workerSigRef.current.fromDataURL(record.support_worker_signature);
        }
      }, 100);

    } catch (err) {
      console.error(err);
      toast.error("Failed to load session details");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (filesToUpload) => {
    const files = Array.from(filesToUpload);
    if (files.length === 0) return;

    setFileUploading(true);
    
    try {
      for (const file of files) {
        const sanitizedName = file.name
          .normalize("NFD")                       
          .replace(/[\u0300-\u036f]/g, "")        
          .replace(/[^a-zA-Z0-9.\-_ ]/g, "")      
          .replace(/\s+/g, "_");                  

        const path = `evidence/${id}/${Date.now()}_${sanitizedName}`;
        
        const { data, error } = await supabase.storage
          .from("Independence Journey")
          .upload(path, file);

        if (error) {
          console.error("Storage upload error:", error);
          toast.error(`Failed to upload ${file.name}`);
          continue;
        }

        if (data) {
          const { data: urlData } = supabase.storage
            .from("Independence Journey")
            .getPublicUrl(path);
          
          const newFileObj = { 
            name: file.name, 
            url: urlData.publicUrl, 
            type: file.type,
            storagePath: path
          };

          // Functional update avoids race condition bugs when overlapping array states
          setExtraFiles(prev => [...prev, newFileObj]);
          setNewlyUploadedPaths(prev => [...prev, path]);
          setHasUnsavedChanges(true);
        }
      }
      toast.success("Files uploaded successfully");
    } catch (uploadErr) {
      console.error(uploadErr);
      toast.error("An error occurred during file upload");
    } finally {
      setFileUploading(false);
    }
  };

  const handleRemoveFile = async (indexToRemove, fileObj) => {
    try {
      setDeletingIndex(indexToRemove);

      // Extract storage path from url if explicit object storagePath is missing
      let targetPath = fileObj.storagePath;
      if (!targetPath && fileObj.url) {
        const parts = fileObj.url.split("/storage/v1/object/public/Independence%20Journey/");
        if (parts.length === 2) {
          targetPath = decodeURIComponent(parts[1]);
        }
      }

      // Delete item physically from Supabase Storage bucket
      if (targetPath) {
        const { error: storageError } = await supabase.storage
          .from("Independence Journey")
          .remove([targetPath]);

        if (storageError) {
          console.error("Storage removal error:", storageError);
          toast.error(`Failed to clear file from storage: ${storageError.message}`);
          return; // Block database array state splice if physical cloud deletion fails
        }
        
        setNewlyUploadedPaths(prev => prev.filter(p => p !== targetPath));
      }

      // Filter out of layout view arrays safely
      setExtraFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
      setHasUnsavedChanges(true);
      toast.success("Evidence asset removed successfully");
    } catch (err) {
      console.error("Deletion breakdown:", err);
      toast.error("Failed to fully delete asset references");
    } finally {
      setDeletingIndex(null);
    }
  };

  const handleBackClick = () => {
    if (hasUnsavedChanges || newlyUploadedPaths.length > 0) {
      setShowAbandonModal(true);
    } else {
      router.back();
    }
  };

  const confirmAbandonChanges = async () => {
    setShowAbandonModal(false);
    if (newlyUploadedPaths.length > 0) {
      setLoading(true);
      try {
        await supabase.storage
          .from("Independence Journey")
          .remove(newlyUploadedPaths);
      } catch (err) {
        console.error("Cleanup warning:", err);
      }
    }
    router.back();
  };

  const handleSave = async () => {
    if (fileUploading) {
      toast.error("Please wait until additional evidence files have finished uploading completely before saving.");
      return;
    }

    setSaving(true);
    try {
      const userSig = userSigRef.current?.isEmpty() ? null : userSigRef.current?.toDataURL();
      const workerSig = workerSigRef.current?.isEmpty() ? null : workerSigRef.current?.toDataURL();

      const payload = {
        kws_name: sessionTitle,
        service_user_notes: notes.serviceUser,
        support_worker_notes: notes.supportWorker,
        service_user_signature: userSig,
        support_worker_signature: workerSig,
        additional_evidence: extraFiles.map(({ name, url, type, storagePath }) => ({ 
          name, 
          url, 
          type,
          ...(storagePath && { storagePath })
        })), 
        service_user_id: id,
        media_url: kwsMedia.video, 
        doc_url: kwsMedia.doc
      };

      const { data: checkExisting } = await supabase
        .from("Independence Journey")
        .select("id")
        .eq("id", sessionId)
        .maybeSingle();

      let finalError;

      if (checkExisting) {
        const { error } = await supabase
          .from("Independence Journey")
          .update(payload)
          .eq("id", sessionId);
        finalError = error;
      } else {
        const { error } = await supabase
          .from("Independence Journey")
          .insert([{ ...payload, id: sessionId }]);
        finalError = error;
      }

      if (finalError) throw finalError;

      setHasUnsavedChanges(false);
      setNewlyUploadedPaths([]); 
      toast.success("Milestone saved successfully!");
      router.back();
    } catch (err) {
      console.error("Full Save Error Object:", err);
      toast.error(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const getFileType = (url, fallbackType = "") => {
    if (fallbackType.includes("image")) return "image";
    if (fallbackType.includes("video")) return "video";
    if (fallbackType.includes("pdf")) return "pdf";
    if (fallbackType.includes("officedocument.wordprocessingml") || fallbackType.includes("msword")) return "docx";
    if (fallbackType.includes("officedocument.spreadsheetml") || fallbackType.includes("ms-excel")) return "xlsx";
    
    if (!url || typeof url !== "string") return "unknown";
    const cleanUrl = url.split(/[?#]/)[0].toLowerCase();
    if (cleanUrl.endsWith(".pdf")) return "pdf";
    if (cleanUrl.endsWith(".mp4") || cleanUrl.endsWith(".webm") || cleanUrl.endsWith(".ogg")) return "video";
    if (cleanUrl.endsWith(".jpg") || cleanUrl.endsWith(".jpeg") || cleanUrl.endsWith(".png") || cleanUrl.endsWith(".gif") || cleanUrl.endsWith(".webp")) return "image";
    if (cleanUrl.endsWith(".docx") || cleanUrl.endsWith(".doc")) return "docx";
    if (cleanUrl.endsWith(".xlsx") || cleanUrl.endsWith(".xls")) return "xlsx";
    return "other";
  };

  const triggerFilePreview = (url, name, currentType = "") => {
    if (!url) {
      toast.error("File source reference location missing");
      return;
    }
    const type = getFileType(url, currentType);
    setActivePreview({ url, name, type });
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-black" /></div>;

  return (
    <div className="min-h-screen p-6 text-black mb-20">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Top Header Banner Action Options */}
        <div className="flex justify-between items-center">
          <Button variant="ghost" onClick={handleBackClick} className="text-black hover:bg-black/5 rounded-xl">
            <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> 
            <span className="text-xs font-bold tracking-widest">Back </span>
          </Button>

          {serviceUserName && (
            <Badge variant="outline" className="border-black/20 text-black uppercase text-[15px] font-black tracking-widest px-4 py-1.5 bg-black/5 rounded-full">
              Service-User Name: {serviceUserName}
            </Badge>
          )}
        </div>

        {/* Milestone Field Container Input Block */}
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40">Milestone Title</Label>
          <Input 
            value={sessionTitle} 
            onChange={(e) => { setSessionTitle(e.target.value); setHasUnsavedChanges(true); }}
            className="text-2xl font-bold h-14 border-2 border-black/10 focus:border-black bg-white text-black rounded-xl"
          />
        </div>

        {/* Original Linked Media Core Layout Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div variants={itemVars} className="group relative bg-white border border-black/5 
          p-8 rounded-4xl shadow-sm hover:shadow-xl transition-all duration-500">
             <h4 className="text-[10px] font-black uppercase tracking-widest mb-6 text-black/40">LINKED VIDEO</h4>
             {kwsMedia.video ? (
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black">
                  <video className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity">
                    <source src={kwsMedia.video} />
                  </video>
                  <Button 
                    type="button"
                    onClick={() => setActivePreview({ url: kwsMedia.video, type: 'video', name: "Linked Session Video" })}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-black hover:scale-110 transition-transform rounded-full h-12 w-12 p-0 shadow-2xl"
                  >
                    <Eye size={20} />
                  </Button>
                </div>
             ) : (
                <div className="aspect-video border border-dashed border-black/10 rounded-2xl flex items-center justify-center italic text-xs text-black/30">No video linked</div>
             )}
          </motion.div>

          <Card className="border-black/5 shadow-sm bg-white rounded-2xl overflow-hidden">
            <CardHeader className="pb-2"><CardTitle className="text-[10px] font-black uppercase text-black/40 tracking-widest">Linked Document</CardTitle></CardHeader>
            <CardContent>
              {kwsMedia.doc ? (
                <Button 
                  variant="outline" 
                  type="button"
                  className="w-full h-32 border-dashed border-2 border-black/20 hover:border-black rounded-lg text-black bg-white flex flex-col items-center justify-center gap-2" 
                  onClick={() => triggerFilePreview(kwsMedia.doc, "KWS System Document File", "pdf")}
                >
                  <FileText className="h-6 w-6 text-black/60" />
                  <span className="text-xs font-bold uppercase tracking-wider">Preview KWS Document</span>
                </Button>
              ) : <div className="h-32 flex items-center justify-center bg-[#fdfbf7] rounded-lg border border-dashed border-black/10 text-black/40 italic text-xs">No document linked</div>}
            </CardContent>
          </Card>
        </div>

        {/* Dynamic Drag Drop Files Attachment Engine Module */}
        <div className="space-y-4">
          <Label className="text-[10px] font-black uppercase tracking-widest text-black/40">Additional Evidence Files</Label>
          <div className="relative border-2 border-dashed border-black/10 hover:border-black/30 rounded-2xl p-10 flex flex-col items-center justify-center gap-3 bg-white transition-all cursor-pointer">
            {fileUploading ? (
              <>
                <Loader2 className="h-6 w-6 text-black animate-spin" />
                <p className="text-sm font-bold text-black animate-pulse">Uploading data assets to cloud storage...</p>
              </>
            ) : (
              <>
                <Upload className="h-6 w-6 text-black/60" />
                <p className="text-sm font-bold text-black">Upload or drop new files</p>
              </>
            )}
            <input type="file" multiple disabled={fileUploading} className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed" onChange={(e) => handleFileUpload(e.target.files)} />
          </div>

          {extraFiles.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {extraFiles.map((file, i) => {
                const isImg = file.type?.includes("image") || getFileType(file.url, file.type || "") === "image";
                const fileType = getFileType(file.url, file.type || "");
                const isItemDeleting = deletingIndex === i;

                return (
                  <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden flex flex-col justify-between">
                    <div 
                      className="w-full h-full cursor-pointer overflow-hidden flex items-center justify-center relative"
                      onClick={() => !isItemDeleting && triggerFilePreview(file.url, file.name, file.type)}
                    >
                      {isImg ? (
                        <img src={file.url} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt="evidence asset preview" />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-3 text-center">
                          {fileType === "video" ? (
                            <Video size={24} className="text-black/60" />
                          ) : (
                            <FileText size={24} className="text-black/60" />
                          )}
                          <span className="text-[10px] mt-2 font-bold px-1 line-clamp-2 text-black/80">{file.name}</span>
                          {["docx", "xlsx"].includes(fileType) && (
                            <Badge variant="secondary" className="text-[8px] font-bold mt-1 uppercase scale-90 px-1 py-0 bg-blue-50 text-blue-600 border border-blue-100">
                              {fileType}
                            </Badge>
                          )}
                        </div>
                      )}
                      
                      {/* Hover Preview Mask Sheet */}
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <span className="bg-white text-black px-2 py-1 text-[10px] font-black uppercase tracking-wider rounded border border-black/10 shadow-sm">View</span>
                      </div>
                    </div>
                    
                    <button 
                      type="button"
                      disabled={isItemDeleting}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveFile(i, file);
                      }}
                      className="absolute top-1.5 right-1.5 p-1.5 bg-black text-white hover:bg-red-600 rounded-full opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity z-10 shadow-md flex items-center justify-center min-w-6 min-h-6"
                    >
                      {isItemDeleting ? <Loader2 size={11} className="animate-spin" /> : <Trash2 size={11} />}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Text Reflection Input Blocks Container Frame */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-black/10">
          <div className="space-y-4">
            <Label className="text-[10px] font-black uppercase tracking-widest text-black/40">Service User Reflection</Label>
            <Textarea 
              value={notes.serviceUser}
              onChange={(e) => { setNotes({ ...notes, serviceUser: e.target.value }); setHasUnsavedChanges(true); }}
              className="min-h-25 bg-white border-black/10 text-black rounded-xl focus-visible:ring-black"
            />
            <div className="bg-white border-2 border-black/10 rounded-xl p-3">
              <SignatureCanvas ref={userSigRef} penColor="black" onEnd={() => setHasUnsavedChanges(true)} canvasProps={{ className: "w-full h-32" }} />
              <Button variant="ghost" size="sm" onClick={() => { userSigRef.current.clear(); setHasUnsavedChanges(true); }} className="w-full text-[10px] font-bold uppercase tracking-wider text-black/60 hover:bg-black/5 mt-2">Clear Signature</Button>
            </div>
          </div>

          <div className="space-y-4">
            <Label className="text-[10px] font-black uppercase tracking-widest text-black/40">Support Worker Comments</Label>
            <Textarea 
              value={notes.supportWorker}
              onChange={(e) => { setNotes({ ...notes, supportWorker: e.target.value }); setHasUnsavedChanges(true); }}
              className="min-h-25 bg-white border-black/10 text-black rounded-xl focus-visible:ring-black"
            />
            <div className="bg-white border-2 border-black/10 rounded-xl p-3">
              <SignatureCanvas ref={workerSigRef} penColor="black" onEnd={() => setHasUnsavedChanges(true)} canvasProps={{ className: "w-full h-32" }} />
              <Button variant="ghost" size="sm" onClick={() => { workerSigRef.current.clear(); setHasUnsavedChanges(true); }} className="w-full text-[10px] font-bold uppercase tracking-wider text-black/60 hover:bg-black/5 mt-2">Clear Signature</Button>
            </div>
          </div>
        </div>

        {/* Lower Form Save Option Area */}
        <div className="pt-4 flex justify-end border-t border-black/10">
          <Button 
            onClick={handleSave} 
            disabled={saving} 
            className="bg-black text-white hover:bg-black/90 font-bold rounded-xl text-xs px-6 py-5 shadow-md disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="animate-spin mr-2 h-4 w-4" />
            ) : fileUploading ? (
              <Loader2 className="animate-spin mr-2 h-4 w-4" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )} 
            {fileUploading ? "Files Uploading... Please Wait" : "Save Milestone Changes"}
          </Button>
        </div>

      </div>

      {/* Resource Viewport Modal */}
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
                  className="border-black/10 text-[10px] font-black uppercase tracking-wider h-8 rounded-xl flex items-center"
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

              {/* Dynamic Native Embedded Office File Renderers for .docx and .xlsx */}
              {["docx", "xlsx"].includes(activePreview.type) && (
                <iframe 
                  src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activePreview.url)}`}
                  className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
                  title="Office Document Framework Viewer"
                />
              )}

              {["other", "unknown"].includes(activePreview.type) && (
                <div className="p-8 text-center max-w-xs space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
                  <div className="w-12 h-12 bg-black/5 border border-black/10 rounded-xl flex items-center justify-center mx-auto">
                    <FileText size={24} className="text-black/60" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase text-black">Preview Restricted</h4>
                    <p className="text-[11px] text-black/60 mt-1 leading-normal"> This type of raw office container asset file cannot be natively rendered inline. Please pull down manually.</p>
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

      {/* Confirmation Leave Abandon Alert Modal */}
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

    </div>
  );
}