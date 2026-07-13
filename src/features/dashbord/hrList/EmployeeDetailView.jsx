// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { useRouter, useParams } from "next/navigation";
// import SignatureCanvas from "react-signature-canvas";
// import {
//   ArrowLeft,
//   FileText,
//   User,
//   Briefcase,
//   FileCheck,
//   BookOpen,
//   GraduationCap,
//   History,
//   Loader2,
//   Plus,
//   Trash2,
//   UploadCloud,
//   ExternalLink,
//   AlertCircle, 
//   ShieldCheck,
//   PenTool,
//   RotateCcw,
//   Camera,
//   Edit2
// } from "lucide-react";
// import { supabase } from "@/lib/supabase";
// import { Label } from "@/components/ui/label";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { toast } from "sonner";
// import { Input } from "@/components/ui/input";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import Link from "next/link";

// const EmployeeDetailView = () => {
//   const router = useRouter();
//   const { id } = useParams();
//   const sigCanvasRef = useRef(null);
//   const fileInputRef = useRef(null);

//   const [employee, setEmployee] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [mounted, setMounted] = useState(false);
//   const [isAvatarUploading, setIsAvatarUploading] = useState(false);

//   // Modal Upload / Edit States
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [editIndex, setEditIndex] = useState(null); // Track if editing an existing policy signature
//   const [uploadData, setUploadData] = useState({
//     fieldName: "",
//     title: "",
//     docName: "",
//     file: null,
//   });
//   const [isUploading, setIsUploading] = useState(false);

//   // Document Previewer Matrix States
//   const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: "" });
//   const [isIframeLoading, setIsIframeLoading] = useState(false);

//   useEffect(() => {
//     setMounted(true);
//     fetchEmployee();
//   }, [id]);

//   const fetchEmployee = async () => {
//     try {
//       const { data, error } = await supabase
//         .from("employees")
//         .select("*")
//         .eq("id", id)
//         .single();
//       if (error) throw error;
//       setEmployee(data);
//     } catch (error) {
//       toast.error("Could not fetch employee data");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const extractPathFromUrl = (url) => {
//     if (!url) return null;
//     const marker = "/public/employee-docs/";
//     const index = url.indexOf(marker);
//     if (index === -1) return null;
//     return decodeURIComponent(url.substring(index + marker.length));
//   };

//   // --- Profile Picture Actions ---
//   const handleAvatarUpload = async (e) => {
//     const file = e.target.files?.[0];
//     if (!file) return;

//     if (!file.type.startsWith("image/")) {
//       return toast.error("Please upload a valid image file.");
//     }

//     setIsAvatarUploading(true);
//     try {
//       if (employee?.profile_picture_url) {
//         const oldPath = extractPathFromUrl(employee.profile_picture_url);
//         if (oldPath) {
//           await supabase.storage.from("employee-docs").remove([oldPath]);
//         }
//       }

//       const fileExt = file.name.split(".").pop();
//       const fileName = `avatar-${Date.now()}.${fileExt}`;
//       const filePath = `${id}/avatar/${fileName}`;

//       const { error: uploadError } = await supabase.storage
//         .from("employee-docs")
//         .upload(filePath, file, { upsert: true });

//       if (uploadError) throw uploadError;

//       const { data: { publicUrl } } = supabase.storage
//         .from("employee-docs")
//         .getPublicUrl(filePath);

//       const { error: dbError } = await supabase
//         .from("employees")
//         .update({ profile_picture_url: publicUrl })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       setEmployee((prev) => ({ ...prev, profile_picture_url: publicUrl }));
//       toast.success("Profile picture updated successfully");
//     } catch (error) {
//       toast.error("Avatar upload failed: " + error.message);
//     } finally {
//       setIsAvatarUploading(false);
//     }
//   };

//   const handleAvatarDelete = async () => {
//     const confirmation = window.prompt("To delete this profile picture, please type DELETE below:");
//     if (confirmation !== "DELETE") {
//       return toast.error("Deletion cancelled.");
//     }

//     setIsAvatarUploading(true);
//     try {
//       if (employee?.profile_picture_url) {
//         const oldPath = extractPathFromUrl(employee.profile_picture_url);
//         if (oldPath) {
//           await supabase.storage.from("employee-docs").remove([oldPath]);
//         }
//       }

//       const { error: dbError } = await supabase
//         .from("employees")
//         .update({ profile_picture_url: null })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       setEmployee((prev) => ({ ...prev, profile_picture_url: null }));
//       toast.success("Profile picture successfully deleted");
//     } catch (error) {
//       toast.error("Failed to remove profile picture");
//     } finally {
//       setIsAvatarUploading(false);
//     }
//   };

//   // --- Upload / Edit Modal Actions ---
//   const openUploadModal = (fieldName, title) => {
//     setEditIndex(null);
//     setUploadData({ fieldName, title, docName: "", file: null });
//     setIsModalOpen(true);
//   };

//   const openEditSignatureModal = (index, targetDoc) => {
//     setEditIndex(index);
//     setUploadData({
//       fieldName: "policies",
//       title: "Company Policies",
//       docName: targetDoc.name,
//       file: null, // Keep the same file unless they re-select one
//     });
//     setIsModalOpen(true);
//   };

//   const clearSignature = () => {
//     if (sigCanvasRef.current) {
//       sigCanvasRef.current.clear();
//     }
//   };

//   const openDocument = (url) => {
//     if (!url) return;
//     setIsIframeLoading(true);
//     const extension = url.split(".").pop().toLowerCase();
//     const nativeBrowsers = ["pdf", "jpg", "jpeg", "png", "webp"];
//     let processedUrl = url;

//     if (
//       !nativeBrowsers.includes(extension) &&
//       ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
//     ) {
//       processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
//     }
//     setPreviewCtx({ isOpen: true, url: processedUrl });
//   };

//   const closePreview = () => {
//     setPreviewCtx({ isOpen: false, url: "" });
//     setIsIframeLoading(false);
//   };

//   const handleFileUpload = async () => {
//     const { fieldName, docName, file } = uploadData;
    
//     // If it's a new upload, name and file are required
//     if (editIndex === null && (!docName || !file)) {
//       return toast.error("Please provide both a name and a file.");
//     }

//     let signatureDataUrl = null;

//     if (fieldName === "policies") {
//       if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
//         return toast.error("Please provide a signature on the canvas pad.");
//       }
//       signatureDataUrl = sigCanvasRef.current.getTrimmedCanvas().toDataURL("image/png");
//     }

//     setIsUploading(true);
//     try {
//       let finalDocList = [...(employee[fieldName] || [])];

//       if (editIndex !== null) {
//         // --- EDIT MODE (Signature Update) ---
//         const existingDoc = finalDocList[editIndex];
//         let updatedUrl = existingDoc.url;

//         // If a new file wrapper was intentionally supplied during edit
//         if (file) {
//           const oldPath = extractPathFromUrl(existingDoc.url);
//           if (oldPath) await supabase.storage.from("employee-docs").remove([oldPath]);

//           const fileExt = file.name.split(".").pop();
//           const fileName = `${Date.now()}.${fileExt}`;
//           const filePath = `${id}/${fieldName}/${fileName}`;
          
//           const { error: uploadError } = await supabase.storage.from("employee-docs").upload(filePath, file);
//           if (uploadError) throw uploadError;

//           const { data: { publicUrl } } = supabase.storage.from("employee-docs").getPublicUrl(filePath);
//           updatedUrl = publicUrl;
//         }

//         finalDocList[editIndex] = {
//           name: docName,
//           url: updatedUrl,
//           signature: signatureDataUrl
//         };

//       } else {
//         // --- NEW UPLOAD MODE ---
//         const fileExt = file.name.split(".").pop();
//         const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
//         const filePath = `${id}/${fieldName}/${fileName}`;

//         const { error: uploadError } = await supabase.storage.from("employee-docs").upload(filePath, file);
//         if (uploadError) throw uploadError;

//         const { data: { publicUrl } } = supabase.storage.from("employee-docs").getPublicUrl(filePath);

//         const newDoc = { 
//           name: docName, 
//           url: publicUrl,
//           ...(fieldName === "policies" && { signature: signatureDataUrl })
//         };
        
//         finalDocList.push(newDoc);
//       }

//       // Update Database column entry
//       const { error: dbError } = await supabase
//         .from("employees")
//         .update({ [fieldName]: finalDocList })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       setEmployee({ ...employee, [fieldName]: finalDocList });
//       toast.success(editIndex !== null ? "Policy Signature updated successfully" : `${docName} added successfully`);
//       setIsModalOpen(false);
//     } catch (error) {
//       toast.error("Operation failed: " + error.message);
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   const removeDocument = async (fieldName, index) => {
//     const targetDoc = employee[fieldName][index];
//     const confirmation = window.prompt(`To permanently delete "${targetDoc.name}", please type DELETE below:`);
//     if (confirmation !== "DELETE") {
//       return toast.error("Deletion cancelled.");
//     }

//     try {
//       if (targetDoc?.url) {
//         const storagePath = extractPathFromUrl(targetDoc.url);
//         if (storagePath) {
//           await supabase.storage.from("employee-docs").remove([storagePath]);
//         }
//       }

//       const newList = employee[fieldName].filter((_, i) => i !== index);
//       const { error: dbError } = await supabase
//         .from("employees")
//         .update({ [fieldName]: newList })
//         .eq("id", id);
      
//       if (dbError) throw dbError;
      
//       setEmployee({ ...employee, [fieldName]: newList });
//       toast.success("Document removed successfully");
//     } catch (error) {
//       toast.error("Delete sequence failed: " + error.message);
//     }
//   };

//   if (!mounted || loading)
//     return (
//       <div className="p-20 text-center font-medium font-sans">
//         <Loader2 className="h-10 w-10 animate-spin mx-auto mb-4 text-black" />
//         Loading Employee Profile...
//       </div>
//     );

//   // --- Regular Grid Document List layout ---
//   const DocumentList = ({ title, fieldName, icon: Icon }) => (
//     <Card className="border-[#e1dbd2] shadow-sm">
//       <CardHeader className="border-b border-[#f7f2e9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
//         <CardTitle className="text-md flex items-center gap-2 text-black">
//           <Icon className="h-5 w-5" /> {title}
//         </CardTitle>
//         <Button
//           size="sm"
//           onClick={() => openUploadModal(fieldName, title)}
//           className="bg-black text-white hover:bg-[#FFFDD0] hover:text-black h-8 text-xs w-full sm:w-auto"
//         >
//           <Plus className="h-3 w-3 mr-1" /> ADD DOCUMENT
//         </Button>
//       </CardHeader>
//       <CardContent className="pt-6">
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           {employee[fieldName]?.length > 0 ? (
//             employee[fieldName].map((doc, i) => (
//               <div key={i} className="flex flex-col sm:flex-row sm:items-start justify-between p-4 bg-white border border-[#e1dbd2] rounded-lg shadow-sm gap-4">
//                 <div className="flex items-start gap-3 overflow-hidden min-w-0 flex-1">
//                   <FileText className="h-5 w-5 text-black shrink-0 mt-0.5" />
//                   <div className="overflow-hidden w-full space-y-2">
//                     <div>
//                       <p className="text-sm font-medium text-gray-700 truncate">{doc.name}</p>
//                       <p className="text-[10px] text-gray-400 uppercase font-bold mt-0.5">Verified File</p>
//                     </div>
//                   </div>
//                 </div>
                
//                 <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 w-full sm:w-auto">
//                   <Button
//                     size="sm"
//                     variant="secondary"
//                     onClick={() => doc.url && openDocument(doc.url)}
//                     className="flex items-center justify-center gap-1 text-[11px] font-bold text-black bg-[#f1f8f5] hover:bg-emerald-100 px-3 h-8 rounded"
//                   >
//                     VIEW <ExternalLink className="h-3 w-3" />
//                   </Button>
//                   <Button
//                     variant="ghost"
//                     size="icon"
//                     onClick={() => removeDocument(fieldName, i)}
//                     className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
//                   >
//                     <Trash2 className="h-3.5 w-3.5" />
//                   </Button>
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="col-span-full py-8 flex flex-col items-center justify-center border-2 border-dashed border-[#e1dbd2] rounded-xl text-gray-400">
//               <AlertCircle className="h-8 w-8 mb-2 opacity-20" />
//               <p className="text-xs font-medium italic">No documents found</p>
//             </div>
//           )}
//         </div>
//       </CardContent>
//     </Card>
//   );

//   // --- New Tabular Responsive View Layout specifically for Company Policies ---
//   const TabularPolicyList = () => (
//     <Card className="border-[#e1dbd2] shadow-sm">
//       <CardHeader className="border-b border-[#f7f2e9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
//         <CardTitle className="text-md flex items-center gap-2 text-black">
//           <ShieldCheck className="h-5 w-5" /> Company Policies
//         </CardTitle>
//         <Button
//           size="sm"
//           onClick={() => openUploadModal("policies", "Company Policies")}
//           className="bg-black text-white hover:bg-[#FFFDD0] hover:text-black h-8 text-xs w-full sm:w-auto"
//         >
//           <Plus className="h-3 w-3 mr-1" /> ADD POLICY
//         </Button>
//       </CardHeader>
//       <CardContent className="p-0 sm:p-6">
//         {employee?.policies?.length > 0 ? (
//           <div>
//             {/* Desktop Table View Layout */}
//             <div className="hidden sm:block overflow-x-auto border border-[#e1dbd2] rounded-xl">
//               <table className="w-full text-left border-collapse">
//                 <thead>
//                   <tr className="bg-[#fcfaf7] border-b border-[#e1dbd2] text-xs font-bold text-gray-500 uppercase tracking-wider">
//                     <th className="py-3.5 px-4">Name of Document</th>
//                     <th className="py-3.5 px-4">Attachment</th>
//                     <th className="py-3.5 px-4">Signature</th>
//                     <th className="py-3.5 px-4 text-right">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-[#e1dbd2] text-sm text-gray-700 bg-white">
//                   {employee.policies.map((doc, i) => (
//                     <tr key={i} className="hover:bg-gray-50/50 transition-colors">
//                       <td className="py-4 px-4 font-medium text-gray-900 max-w-55 truncate">
//                         {doc.name}
//                       </td>
//                       <td className="py-4 px-4">
//                         <Button
//                           size="sm"
//                           variant="secondary"
//                           onClick={() => doc.url && openDocument(doc.url)}
//                           className="flex items-center gap-1 text-xs font-bold text-black bg-[#f1f8f5] hover:bg-emerald-100 h-8 px-3"
//                         >
//                           View File <ExternalLink className="h-3 w-3" />
//                         </Button>
//                       </td>
//                       <td className="py-4 px-4">
//                         {doc.signature ? (
//                           <div className="flex items-center gap-3">
//                             <div className="bg-gray-50 border border-gray-200 rounded p-1 inline-block">
//                               <img src={doc.signature} alt="Signature path" className="h-8 max-w-30 object-contain" />
//                             </div>
//                             <Button
//                               size="sm"
//                               variant="ghost"
//                               title="Edit / Resign Signature"
//                               onClick={() => openEditSignatureModal(i, doc)}
//                               className="h-8 w-8 text-gray-500 hover:text-black hover:bg-gray-100 rounded-full"
//                             >
//                               <Edit2 className="h-3.5 w-3.5" />
//                             </Button>
//                           </div>
//                         ) : (
//                           <span className="text-xs text-amber-600 font-medium italic">Unsigned</span>
//                         )}
//                       </td>
//                       <td className="py-4 px-4 text-right">
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           onClick={() => removeDocument("policies", i)}
//                           className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
//                         >
//                           <Trash2 className="h-4 w-4" />
//                         </Button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>

//             {/* Mobile Stacked Card List view layout */}
//             <div className="block sm:hidden divide-y divide-[#e1dbd2] border-t border-b border-[#e1dbd2]">
//               {employee.policies.map((doc, i) => (
//                 <div key={i} className="p-4 space-y-3 bg-white">
//                   <div>
//                     <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Name of Document</span>
//                     <p className="text-sm font-semibold text-gray-900">{doc.name}</p>
//                   </div>
                  
//                   <div className="flex justify-between items-center gap-2">
//                     <div>
//                       <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Signature</span>
//                       {doc.signature ? (
//                         <div className="flex items-center gap-2">
//                           <div className="bg-gray-50 border border-gray-200 rounded p-1 inline-block">
//                             <img src={doc.signature} alt="Signature path" className="h-7 max-w-25 object-contain" />
//                           </div>
//                           <Button
//                             size="sm"
//                             variant="ghost"
//                             onClick={() => openEditSignatureModal(i, doc)}
//                             className="h-7 px-2 text-xs text-gray-600 border border-gray-200 bg-gray-50 hover:bg-gray-100"
//                           >
//                             Change
//                           </Button>
//                         </div>
//                       ) : (
//                         <span className="text-xs text-amber-600 italic">Unsigned</span>
//                       )}
//                     </div>

//                     <div className="flex items-center gap-2 pt-3">
//                       <Button
//                         size="sm"
//                         variant="secondary"
//                         onClick={() => doc.url && openDocument(doc.url)}
//                         className="text-xs font-bold text-black bg-[#f1f8f5] h-8 px-2.5"
//                       >
//                         VIEW
//                       </Button>
//                       <Button
//                         variant="ghost"
//                         size="icon"
//                         onClick={() => removeDocument("policies", i)}
//                         className="h-8 w-8 text-red-500 border border-red-100"
//                       >
//                         <Trash2 className="h-3.5 w-3.5" />
//                       </Button>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         ) : (
//           <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-[#e1dbd2] m-6 rounded-xl text-gray-400">
//             <AlertCircle className="h-8 w-8 mb-2 opacity-20" />
//             <p className="text-xs font-medium italic">No company policies recorded yet</p>
//           </div>
//         )}
//       </CardContent>
//     </Card>
//   );

//   return (
//     <div className="p-4 md:p-6 min-h-screen font-sans">
//       <div className="max-w-6xl mx-auto space-y-6">
//         <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
//           <Button
//             variant="ghost"
//             onClick={() => router.back()}
//             className="text-black hover:bg-black hover:text-white"
//           >
//             <ArrowLeft className="mr-2 h-4 w-4" /> Back to Safer Recruitment
//           </Button>
//           <Link href={`/hrList/${id}/edit`} className="w-full sm:w-auto">
//             <Button className="bg-black text-white hover:bg-[#FFFDD0] hover:text-black px-6 w-full">
//               Edit Employee
//             </Button>
//           </Link>
//         </div>

//         {/* HEADER */}
//         <div className="bg-[#FFFDD0] text-black p-6 md:p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
//           <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto text-center sm:text-left">
//             <div className="relative group shrink-0">
//               <div className="w-24 h-24 rounded-2xl bg-zinc-200/60 border border-[#e1dbd2] overflow-hidden relative flex items-center justify-center shadow-inner">
//                 {isAvatarUploading ? (
//                   <Loader2 className="w-6 h-6 animate-spin text-black" />
//                 ) : employee?.profile_picture_url ? (
//                   <img src={employee.profile_picture_url} alt="Profile picture" className="w-full h-full object-cover" />
//                 ) : (
//                   <User className="w-10 h-10 text-gray-400" />
//                 )}
//               </div>
//               <div className="absolute -bottom-2 -right-2 flex gap-1">
//                 <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} accept="image/*" className="hidden" />
//                 <Button
//                   size="icon"
//                   variant="secondary"
//                   disabled={isAvatarUploading}
//                   onClick={() => fileInputRef.current?.click()}
//                   className="w-7 h-7 bg-white text-black border border-[#e1dbd2] rounded-full shadow"
//                 >
//                   <Camera className="w-3.5 h-3.5" />
//                 </Button>
//                 {employee?.profile_picture_url && !isAvatarUploading && (
//                   <Button
//                     size="icon"
//                     variant="destructive"
//                     onClick={handleAvatarDelete}
//                     className="w-7 h-7 rounded-full shadow"
//                   >
//                     <Trash2 className="w-3.5 h-3.5" />
//                   </Button>
//                 )}
//               </div>
//             </div>
//             <div>
//               <h1 className="text-2xl md:text-3xl font-bold text-black wrap-break-word">{employee?.full_name}</h1>
//             </div>
//           </div>
//         </div>

//         <Tabs defaultValue="personal_records" className="w-full">
//           <TabsList className="bg-[#e8e1d6] p-1 border border-[#e1dbd2] flex flex-wrap sm:flex-nowrap overflow-x-auto justify-start h-auto w-full gap-1">
//             {[
//               { id: "personal_records", label: "Personal" },
//               { id: "staff_documents", label: "Staff Records" },
//               { id: "references_attachments", label: "References" },
//               { id: "training_induction_records", label: "Training" },
//               { id: "qualifications", label: "Qualifications" },
//               { id: "supervisions", label: "Supervisions" },
//               { id: "policies", label: "Policies" },
//               { id: "other_documents", label: "Miscellaneous" },
//             ].map((tab) => (
//               <TabsTrigger
//                 key={tab.id}
//                 value={tab.id}
//                 className="px-3 md:px-4 py-2 text-xs font-bold uppercase tracking-tight data-[state=active]:bg-[#FFFDD0] data-[state=active]:text-black flex-1 sm:flex-none whitespace-nowrap"
//               >
//                 {tab.label}
//               </TabsTrigger>
//             ))}
//           </TabsList>

//           <div className="mt-6">
//             <TabsContent value="personal_records">
//               <DocumentList title="Personal Documents" fieldName="personal_records" icon={User} />
//             </TabsContent>
//             <TabsContent value="staff_documents">
//               <DocumentList title="Staff Records" fieldName="staff_documents" icon={Briefcase} />
//             </TabsContent>
//             <TabsContent value="references_attachments">
//               <DocumentList title="Reference Documents" fieldName="references_attachments" icon={FileCheck} />
//             </TabsContent>
//             <TabsContent value="training_induction_records">
//               <DocumentList title="Training & Induction" fieldName="training_induction_records" icon={BookOpen} />
//             </TabsContent>
//             <TabsContent value="qualifications">
//               <DocumentList title="Professional Qualifications" fieldName="qualifications" icon={GraduationCap} />
//             </TabsContent>
//             <TabsContent value="supervisions">
//               <DocumentList title="Supervision Records" fieldName="supervisions" icon={History} />
//             </TabsContent>
//             <TabsContent value="policies">
//               {/* Uses the Tabular View Component Layout Instead */}
//               <TabularPolicyList />
//             </TabsContent>
//             <TabsContent value="other_documents">
//               <DocumentList title="Other Relevant Documents" fieldName="other_documents" icon={FileText} />
//             </TabsContent>
//           </div>
//         </Tabs>
//       </div>

//       {/* UPLOAD / EDIT SIGNATURE DIALOG MODAL */}
//       <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
//         <DialogContent className="w-[95vw] sm:max-w-md rounded-xl border-[#e1dbd2] max-h-[90vh] overflow-y-auto">
//           <DialogHeader>
//             <DialogTitle className="text-black">
//               {editIndex !== null ? "Update Policy Signature" : `Upload to ${uploadData.title}`}
//             </DialogTitle>
//             <DialogDescription>
//               {editIndex !== null 
//                 ? "Draw a new digital canvas signature to overwrite the existing policy signature copy below."
//                 : "Enter details for this record, provide your signature, and attach the policy file."}
//             </DialogDescription>
//           </DialogHeader>

//           <div className="space-y-4 py-2">
//             <div className="space-y-2">
//               <Label className="text-xs font-bold text-gray-500 uppercase">Document/Policy Name</Label>
//               <Input
//                 placeholder="e.g. Health & Safety Policy"
//                 className="border-[#e1dbd2]"
//                 disabled={editIndex !== null} // Freeze string identifiers during signature edits
//                 value={uploadData.docName}
//                 onChange={(e) => setUploadData({ ...uploadData, docName: e.target.value })}
//               />
//             </div>

//             {uploadData.fieldName === "policies" && (
//               <div className="space-y-2">
//                 <div className="flex items-center justify-between">
//                   <Label className="text-xs font-bold text-gray-500 uppercase">Draw E-Signature</Label>
//                   <Button variant="ghost" size="sm" onClick={clearSignature} className="h-6 text-[11px] font-medium text-gray-500 gap-1 px-2">
//                     <RotateCcw className="h-3 w-3" /> Clear
//                   </Button>
//                 </div>
//                 <div className="border border-[#e1dbd2] rounded-lg bg-white overflow-hidden touch-none">
//                   <SignatureCanvas
//                     ref={sigCanvasRef}
//                     penColor="black"
//                     canvasProps={{ className: "w-full h-32 canvasContainer" }}
//                   />
//                 </div>
//               </div>
//             )}

//             <div className="space-y-2">
//               <Label className="text-xs font-bold text-gray-500 uppercase">
//                 {editIndex !== null ? "File Selection (Optional)" : "File Selection"}
//               </Label>
//               <div className="border-2 border-dashed border-[#e1dbd2] rounded-lg p-6 text-center relative hover:bg-gray-50 transition-colors">
//                 <input
//                   type="file"
//                   accept=".pdf,.doc,.docx,.xlsx,image/*"
//                   className="absolute inset-0 opacity-0 cursor-pointer"
//                   onChange={(e) => setUploadData({ ...uploadData, file: e.target.files[0] })}
//                 />
//                 {uploadData.file ? (
//                   <div className="flex items-center justify-center gap-2 text-[#1f6b4a] font-semibold">
//                     <FileCheck className="h-5 w-5 shrink-0" />
//                     <span className="text-sm truncate max-w-50">{uploadData.file.name}</span>
//                   </div>
//                 ) : (
//                   <div className="text-gray-400">
//                     <UploadCloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
//                     <p className="text-xs">
//                       {editIndex !== null ? "Leave empty to keep current file or click to replace" : "Click or drag file to upload"}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>

//           <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row pt-2">
//             <Button variant="outline" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto order-2 sm:order-1">
//               Cancel
//             </Button>
//             <Button
//               onClick={handleFileUpload}
//               disabled={isUploading}
//               className="bg-black hover:bg-[#FFFDD0] hover:text-black text-white w-full sm:w-auto order-1 sm:order-2"
//             >
//               {isUploading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <UploadCloud className="h-4 w-4 mr-2" />}
//               {editIndex !== null ? "Save Changes" : "Upload Document"}
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* EVIDENCE VIEWER IFRAME MATRIX */}
//       {previewCtx.isOpen && previewCtx.url && (
//         <div className="fixed inset-0 z-9999 bg-black/90 flex flex-col w-screen h-screen" onClick={closePreview}>
//           <div className="h-14 w-full px-6 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-white shrink-0" onClick={(e) => e.stopPropagation()}>
//             <h3 className="font-semibold text-sm uppercase tracking-wider text-zinc-300">Evidence Viewer Matrix</h3>
//             <button type="button" onClick={closePreview} className="h-9 px-4 rounded-md bg-zinc-800 hover:bg-red-600 text-white text-xs font-bold transition-colors uppercase tracking-wider">
//               Close Window
//             </button>
//           </div>

//           <div className="flex-1 w-full bg-zinc-900 relative" onClick={(e) => e.stopPropagation()}>
//             {isIframeLoading && (
//               <div className="absolute inset-0 z-20 bg-zinc-950/90 flex flex-col items-center justify-center gap-3">
//                 <Loader2 className="w-8 h-8 animate-spin text-white" />
//                 <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Rendering Document Source...</p>
//               </div>
//             )}
//             <iframe src={previewCtx.url} title="Document Preview Content" className="w-full h-full border-0 bg-white" onLoad={() => setIsIframeLoading(false)} />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default EmployeeDetailView;







"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import SignatureCanvas from "react-signature-canvas";
import {
  ArrowLeft,
  FileText,
  User,
  Briefcase,
  FileCheck,
  BookOpen,
  GraduationCap,
  History,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
  ExternalLink,
  AlertCircle, 
  ShieldCheck,
  RotateCcw,
  Camera,
  Edit2,
  AlertTriangle,
  Link as LinkIcon
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import Link from "next/link";

const EmployeeDetailView = () => {
  const router = useRouter();
  const { id } = useParams();
  const sigCanvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);

  // KWS Documents Dropdown List State
  const [existingKWSList, setExistingKWSList] = useState([]);
  const [selectedKWSId, setSelectedKWSId] = useState("new");

  // Modal Upload / Edit States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null); 
  const [uploadData, setUploadData] = useState({
    fieldName: "",
    title: "",
    docName: "",
    file: null,
    linkedUrl: "", 
    signature: null, // Added signature field to track initial/modified states
  });
  const [isUploading, setIsUploading] = useState(false);

  // Document Previewer Matrix States
  const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: "" });
  const [isIframeLoading, setIsIframeLoading] = useState(false);

  // Inline Delete Context State
  const [deleteCtx, setDeleteCtx] = useState({
    isOpen: false,
    type: "", 
    fieldName: "",
    index: null,
    docName: "",
    confirmInput: "",
    isDeleting: false
  });

  useEffect(() => {
    setMounted(true);
    fetchEmployee();
    fetchKWSDocuments();
  }, [id]);

  const fetchEmployee = async () => {
    try {
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      setEmployee(data);
    } catch (error) {
      toast.error("Could not fetch employee data");
    } finally {
      setLoading(false);
    }
  };

  const fetchKWSDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from("kws_documents")
        .select("id, kws_name, doc_url, created_at")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      setExistingKWSList(data || []);
    } catch (error) {
      console.error("Failed to load existing policies:", error);
    }
  };

  const extractPathFromUrl = (url) => {
    if (!url) return null;
    const marker = "/public/employee-docs/";
    const index = url.indexOf(marker);
    if (index === -1) return null;
    return decodeURIComponent(url.substring(index + marker.length));
  };

  // --- Profile Picture Actions ---
  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return toast.error("Please upload a valid image file.");
    }

    setIsAvatarUploading(true);
    try {
      if (employee?.profile_picture_url) {
        const oldPath = extractPathFromUrl(employee.profile_picture_url);
        if (oldPath) {
          await supabase.storage.from("employee-docs").remove([oldPath]);
        }
      }

      const fileExt = file.name.split(".").pop();
      const fileName = `avatar-${Date.now()}.${fileExt}`;
      const filePath = `${id}/avatar/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("employee-docs")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from("employee-docs")
        .getPublicUrl(filePath);

      const { error: dbError } = await supabase
        .from("employees")
        .update({ profile_picture_url: publicUrl })
        .eq("id", id);

      if (dbError) throw dbError;

      setEmployee((prev) => ({ ...prev, profile_picture_url: publicUrl }));
      toast.success("Profile picture updated successfully");
    } catch (error) {
      toast.error("Avatar upload failed: " + error.message);
    } finally {
      setIsAvatarUploading(false);
    }
  };

  const openAvatarDeleteModal = () => {
    setDeleteCtx({
      isOpen: true,
      type: "avatar",
      fieldName: "",
      index: null,
      docName: "profile picture",
      confirmInput: "",
      isDeleting: false
    });
  };

  const openDocumentDeleteModal = (fieldName, index) => {
    const targetDoc = employee[fieldName][index];
    setDeleteCtx({
      isOpen: true,
      type: "document",
      fieldName,
      index,
      docName: targetDoc.name,
      confirmInput: "",
      isDeleting: false
    });
  };

  const handleConfirmedDelete = async () => {
    if (deleteCtx.confirmInput !== "DELETE") {
      return toast.error("Please type DELETE to confirm execution.");
    }

    setDeleteCtx(prev => ({ ...prev, isDeleting: true }));

    try {
      if (deleteCtx.type === "avatar") {
        if (employee?.profile_picture_url) {
          const oldPath = extractPathFromUrl(employee.profile_picture_url);
          if (oldPath) {
            await supabase.storage.from("employee-docs").remove([oldPath]);
          }
        }

        const { error: dbError } = await supabase
          .from("employees")
          .update({ profile_picture_url: null })
          .eq("id", id);

        if (dbError) throw dbError;

        setEmployee((prev) => ({ ...prev, profile_picture_url: null }));
        toast.success("Profile picture successfully deleted");

      } else {
        const targetDoc = employee[deleteCtx.fieldName][deleteCtx.index];
        
        if (targetDoc?.url && targetDoc.url.includes("/employee-docs/")) {
          const storagePath = extractPathFromUrl(targetDoc.url);
          if (storagePath) {
            await supabase.storage.from("employee-docs").remove([storagePath]);
          }
        }

        const newList = employee[deleteCtx.fieldName].filter((_, i) => i !== deleteCtx.index);
        const { error: dbError } = await supabase
          .from("employees")
          .update({ [deleteCtx.fieldName]: newList })
          .eq("id", id);
        
        if (dbError) throw dbError;
        
        setEmployee({ ...employee, [deleteCtx.fieldName]: newList });
        toast.success("Document removed successfully");
      }

      setDeleteCtx(prev => ({ ...prev, isOpen: false }));
    } catch (error) {
      toast.error("Deletion process failed: " + error.message);
    } finally {
      setDeleteCtx(prev => ({ ...prev, isDeleting: false }));
    }
  };

  // --- Upload / Edit Modal Actions ---
  const openUploadModal = (fieldName, title) => {
    setEditIndex(null);
    setSelectedKWSId("new");
    setUploadData({ fieldName, title, docName: "", file: null, linkedUrl: "", signature: null });
    setIsModalOpen(true);
  };

  const openEditSignatureModal = (index, targetDoc) => {
    setEditIndex(index);
    setSelectedKWSId("new");
    setUploadData({
      fieldName: "policies",
      title: "Company Policies",
      docName: targetDoc.name,
      file: null,
      linkedUrl: targetDoc.url || "",
      signature: targetDoc.signature || null, // Capture current signature status
    });
    setIsModalOpen(true);
  };

  const handleKWSSelect = (e) => {
    const value = e.target.value;
    setSelectedKWSId(value);

    if (value === "new") {
      setUploadData(prev => ({ ...prev, docName: "", file: null, linkedUrl: "", signature: null }));
    } else {
      const selectedDoc = existingKWSList.find(item => item.id.toString() === value.toString());
      if (selectedDoc) {
        setUploadData(prev => ({
          ...prev,
          docName: selectedDoc.kws_name,
          file: null, 
          linkedUrl: selectedDoc.doc_url,
          signature: null
        }));
      }
    }
  };

  const clearSignature = () => {
    if (sigCanvasRef.current) {
      sigCanvasRef.current.clear();
    }
  };

  const openDocument = (url) => {
    if (!url) return;
    setIsIframeLoading(true);
    const extension = url.split(".").pop().toLowerCase();
    const nativeBrowsers = ["pdf", "jpg", "jpeg", "png", "webp"];
    let processedUrl = url;

    if (
      !nativeBrowsers.includes(extension) &&
      ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
    ) {
      processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
    }
    setPreviewCtx({ isOpen: true, url: processedUrl });
  };

  const closePreview = () => {
    setPreviewCtx({ isOpen: false, url: "" });
    setIsIframeLoading(false);
  };

  const handleFileUpload = async () => {
    const { fieldName, docName, file, linkedUrl, signature } = uploadData;
    
    if (editIndex === null && (!docName || (!file && !linkedUrl))) {
      return toast.error("Please provide a name and select a file or link an existing policy.");
    }

    let signatureDataUrl = null;

    if (fieldName === "policies" && sigCanvasRef.current && !sigCanvasRef.current.isEmpty()) {
      signatureDataUrl = sigCanvasRef.current.getTrimmedCanvas().toDataURL("image/png");
    }

    setIsUploading(true);
    try {
      let finalDocList = [...(employee[fieldName] || [])];

      if (editIndex !== null) {
        const existingDoc = finalDocList[editIndex];
        let updatedUrl = existingDoc.url;

        if (file) {
          const oldPath = extractPathFromUrl(existingDoc.url);
          if (oldPath && existingDoc.url.includes("/employee-docs/")) {
            await supabase.storage.from("employee-docs").remove([oldPath]);
          }

          const fileExt = file.name.split(".").pop();
          const fileName = `${Date.now()}.${fileExt}`;
          const filePath = `${id}/${fieldName}/${fileName}`;
          
          const { error: uploadError } = await supabase.storage.from("employee-docs").upload(filePath, file);
          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage.from("employee-docs").getPublicUrl(filePath);
          updatedUrl = publicUrl;
        } else if (linkedUrl) {
          updatedUrl = linkedUrl;
        }

        // Determine final signature: 
        // 1. Prioritize any newly drawn canvas input.
        // 2. Otherwise use modified `signature` state (which goes blank/null if cleared).
        let finalSignature = signatureDataUrl || signature;

        finalDocList[editIndex] = {
          name: docName,
          url: updatedUrl,
          signature: finalSignature
        };

      } else {
        let finalUrl = linkedUrl;

        if (!finalUrl && file) {
          const fileExt = file.name.split(".").pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
          const filePath = `${id}/${fieldName}/${fileName}`;

          const { error: uploadError } = await supabase.storage.from("employee-docs").upload(filePath, file);
          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage.from("employee-docs").getPublicUrl(filePath);
          finalUrl = publicUrl;
        }

        const newDoc = { 
          name: docName, 
          url: finalUrl,
          ...(fieldName === "policies" && { signature: signatureDataUrl })
        };
        
        finalDocList.push(newDoc);
      }

      const { error: dbError } = await supabase
        .from("employees")
        .update({ [fieldName]: finalDocList })
        .eq("id", id);

      if (dbError) throw dbError;

      setEmployee({ ...employee, [fieldName]: finalDocList });
      toast.success(editIndex !== null ? "Policy updated successfully" : `${docName} added successfully`);
      setIsModalOpen(false);
    } catch (error) {
      toast.error("Operation failed: " + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  if (!mounted || loading)
    return (
      <div className="p-20 text-center font-medium font-sans">
        <Loader2 className="h-10 w-10 animate-spin mx-auto mb-4 text-black" />
        Loading Employee Profile...
      </div>
    );

  const DocumentList = ({ title, fieldName, icon: Icon }) => (
    <Card className="border-[#e1dbd2] shadow-sm">
      <CardHeader className="border-b border-[#f7f2e9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
        <CardTitle className="text-md flex items-center gap-2 text-black">
          <Icon className="h-5 w-5" /> {title}
        </CardTitle>
        <Button
          size="sm"
          onClick={() => openUploadModal(fieldName, title)}
          className="bg-black text-white hover:bg-[#FFFDD0] hover:text-black h-8 text-xs w-full sm:w-auto"
        >
          <Plus className="h-3 w-3 mr-1" /> ADD DOCUMENT
        </Button>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {employee[fieldName]?.length > 0 ? (
            employee[fieldName].map((doc, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-start justify-between p-4 bg-white border border-[#e1dbd2] rounded-lg shadow-sm gap-4">
                <div className="flex items-start gap-3 overflow-hidden min-w-0 flex-1">
                  <FileText className="h-5 w-5 text-black shrink-0 mt-0.5" />
                  <div className="overflow-hidden w-full space-y-2">
                    <div>
                      <p className="text-sm font-medium text-gray-700 truncate">{doc.name}</p>
                      <p className="text-[10px] text-gray-400 uppercase font-bold mt-0.5">Verified File</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-gray-100 w-full sm:w-auto">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => doc.url && openDocument(doc.url)}
                    className="flex items-center justify-center gap-1 text-[11px] font-bold text-black bg-[#f1f8f5] hover:bg-emerald-100 px-3 h-8 rounded"
                  >
                    VIEW <ExternalLink className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openDocumentDeleteModal(fieldName, i)}
                    className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-8 flex flex-col items-center justify-center border-2 border-dashed border-[#e1dbd2] rounded-xl text-gray-400">
              <AlertCircle className="h-8 w-8 mb-2 opacity-20" />
              <p className="text-xs font-medium italic">No documents found</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const TabularPolicyList = () => (
    <Card className="border-[#e1dbd2] shadow-sm">
      <CardHeader className="border-b border-[#f7f2e9] flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4">
        <CardTitle className="text-md flex items-center gap-2 text-black">
          <ShieldCheck className="h-5 w-5" /> Company Policies
        </CardTitle>
        <Button
          size="sm"
          onClick={() => openUploadModal("policies", "Company Policies")}
          className="bg-black text-white hover:bg-[#FFFDD0] hover:text-black h-8 text-xs w-full sm:w-auto"
        >
          <Plus className="h-3 w-3 mr-1" /> ADD POLICY
        </Button>
      </CardHeader>
      <CardContent className="p-0 sm:p-6">
        {employee?.policies?.length > 0 ? (
          <div>
            <div className="hidden sm:block overflow-x-auto border border-[#e1dbd2] rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#fcfaf7] border-b border-[#e1dbd2] text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <th className="py-3.5 px-4">Name of Document</th>
                    <th className="py-3.5 px-4">Attachment</th>
                    <th className="py-3.5 px-4">Signature</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1dbd2] text-sm text-gray-700 bg-white">
                  {employee.policies.map((doc, i) => (
                    <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                      <td className="py-4 px-4 font-medium text-gray-900 max-w-55 truncate">
                        {doc.name}
                      </td>
                      <td className="py-4 px-4">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => doc.url && openDocument(doc.url)}
                          className="flex items-center gap-1 text-xs font-bold text-black bg-[#f1f8f5] hover:bg-emerald-100 h-8 px-3"
                        >
                          View File <ExternalLink className="h-3 w-3" />
                        </Button>
                      </td>
                      <td className="py-4 px-4">
                        {doc.signature ? (
                          <div className="flex items-center gap-3">
                            <div className="bg-gray-50 border border-gray-200 rounded p-1 inline-block">
                              <img src={doc.signature} alt="Signature path" className="h-8 max-w-30 object-contain" />
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              title="Edit / Resign Signature"
                              onClick={() => openEditSignatureModal(i, doc)}
                              className="h-8 w-8 text-gray-500 hover:text-black hover:bg-gray-100 rounded-full"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-amber-600 font-medium italic">Unsigned</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              title="Add Signature"
                              onClick={() => openEditSignatureModal(i, doc)}
                              className="h-8 w-8 text-gray-500 hover:text-black hover:bg-gray-100 rounded-full"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openDocumentDeleteModal("policies", i)}
                          className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="block sm:hidden divide-y divide-[#e1dbd2] border-t border-b border-[#e1dbd2]">
              {employee.policies.map((doc, i) => (
                <div key={i} className="p-4 space-y-3 bg-white">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Name of Document</span>
                    <p className="text-sm font-semibold text-gray-900">{doc.name}</p>
                  </div>
                  
                  <div className="flex justify-between items-center gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Signature</span>
                      {doc.signature ? (
                        <div className="flex items-center gap-2">
                          <div className="bg-gray-50 border border-gray-200 rounded p-1 inline-block">
                            <img src={doc.signature} alt="Signature path" className="h-7 max-w-25 object-contain" />
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditSignatureModal(i, doc)}
                            className="h-7 px-2 text-xs text-gray-600 border border-gray-200 bg-gray-50 hover:bg-gray-100"
                          >
                            Change
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-amber-600 italic">Unsigned</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => openEditSignatureModal(i, doc)}
                            className="h-7 px-2 text-xs text-gray-600 border border-gray-200 bg-gray-50 hover:bg-gray-100"
                          >
                            Add
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-3">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => doc.url && openDocument(doc.url)}
                        className="text-xs font-bold text-black bg-[#f1f8f5] h-8 px-2.5"
                      >
                        VIEW
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openDocumentDeleteModal("policies", i)}
                        className="h-8 w-8 text-red-500 border border-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-[#e1dbd2] m-6 rounded-xl text-gray-400">
            <AlertCircle className="h-8 w-8 mb-2 opacity-20" />
            <p className="text-xs font-medium italic">No company policies recorded yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="p-4 md:p-6 min-h-screen font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-black hover:bg-black hover:text-white"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Safer Recruitment
          </Button>
          <Link href={`/hrList/${id}/edit`} className="w-full sm:w-auto">
            <Button className="bg-black text-white hover:bg-[#FFFDD0] hover:text-black px-6 w-full">
              Edit Employee
            </Button>
          </Link>
        </div>

        {/* HEADER */}
        <div className="bg-[#FFFDD0] text-black p-6 md:p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full sm:w-auto text-center sm:text-left">
            <div className="relative group shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-zinc-200/60 border border-[#e1dbd2] overflow-hidden relative flex items-center justify-center shadow-inner">
                {isAvatarUploading ? (
                  <Loader2 className="w-6 h-6 animate-spin text-black" />
                ) : employee?.profile_picture_url ? (
                  <img src={employee.profile_picture_url} alt="Profile picture" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-gray-400" />
                )}
              </div>
              <div className="absolute -bottom-2 -right-2 flex gap-1">
                <input type="file" ref={fileInputRef} onChange={handleAvatarUpload} accept="image/*" className="hidden" />
                <Button
                  size="icon"
                  variant="secondary"
                  disabled={isAvatarUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-7 h-7 bg-white text-black border border-[#e1dbd2] rounded-full shadow"
                >
                  <Camera className="w-3.5 h-3.5" />
                </Button>
                {employee?.profile_picture_url && !isAvatarUploading && (
                  <Button
                    size="icon"
                    variant="destructive"
                    onClick={openAvatarDeleteModal}
                    className="w-7 h-7 rounded-full shadow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-black wrap-break-word">{employee?.full_name}</h1>
            </div>
          </div>
        </div>

        <Tabs defaultValue="personal_records" className="w-full">
          <TabsList className="bg-[#e8e1d6] p-1 border border-[#e1dbd2] flex flex-wrap sm:flex-nowrap overflow-x-auto justify-start h-auto w-full gap-1">
            {[
              { id: "personal_records", label: "Personal" },
              { id: "staff_documents", label: "Staff Records" },
              { id: "references_attachments", label: "References" },
              { id: "training_induction_records", label: "Training" },
              { id: "qualifications", label: "Qualifications" },
              { id: "supervisions", label: "Supervisions" },
              { id: "policies", label: "Policies" },
              { id: "other_documents", label: "Miscellaneous" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="px-3 md:px-4 py-2 text-xs font-bold uppercase tracking-tight data-[state=active]:bg-[#FFFDD0] data-[state=active]:text-black flex-1 sm:flex-none whitespace-nowrap"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="mt-6">
            <TabsContent value="personal_records">
              <DocumentList title="Personal Documents" fieldName="personal_records" icon={User} />
            </TabsContent>
            <TabsContent value="staff_documents">
              <DocumentList title="Staff Records" fieldName="staff_documents" icon={Briefcase} />
            </TabsContent>
            <TabsContent value="references_attachments">
              <DocumentList title="Reference Documents" fieldName="references_attachments" icon={FileCheck} />
            </TabsContent>
            <TabsContent value="training_induction_records">
              <DocumentList title="Training & Induction" fieldName="training_induction_records" icon={BookOpen} />
            </TabsContent>
            <TabsContent value="qualifications">
              <DocumentList title="Professional Qualifications" fieldName="qualifications" icon={GraduationCap} />
            </TabsContent>
            <TabsContent value="supervisions">
              <DocumentList title="Supervision Records" fieldName="supervisions" icon={History} />
            </TabsContent>
            <TabsContent value="policies">
              <TabularPolicyList />
            </TabsContent>
            <TabsContent value="other_documents">
              <DocumentList title="Other Relevant Documents" fieldName="other_documents" icon={FileText} />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* UPLOAD / EDIT SIGNATURE DIALOG MODAL */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="w-[95vw] sm:max-w-md rounded-xl border-[#e1dbd2] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-black">
              {editIndex !== null ? "Update Policy Details" : `Upload to ${uploadData.title}`}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-gray-500">
              {editIndex !== null 
                ? "Update policy details below. You can optional draw a digital canvas signature to update the sign-off."
                : "Enter details for this record, provide an optional signature, and attach the policy file."}
            </DialogDescription>
          </DialogHeader>

          {/* Fully Responsive Grid Container for Modal content fields */}
          <div className="grid grid-cols-1 gap-4 py-2">
            {/* Conditional Dropdown for Policies */}
            {uploadData.fieldName === "policies" && editIndex === null && (
              <div className="w-full space-y-1.5">
                <Label className="text-[10px] font-black uppercase text-gray-400 block tracking-wider">
                  Link to Existing Policy (Optional)
                </Label>
                <div className="relative w-full">
                  <select
                    value={selectedKWSId}
                    onChange={handleKWSSelect}
                    className="w-full p-2.5 border border-[#e1dbd2] rounded-lg bg-white text-xs sm:text-sm text-gray-700 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-zinc-400 appearance-none pr-9 cursor-pointer"
                  >
                    <option value="new">-- Manual Entry --</option>
                    {existingKWSList.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.kws_name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-gray-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                    </svg>
                  </div>
                </div>
              </div>
            )}

            <div className="w-full space-y-1.5">
              <Label className="text-xs font-bold text-gray-500 uppercase">Document/Policy Name</Label>
              <Input
                placeholder="e.g. Health & Safety Policy"
                className="border-[#e1dbd2] text-sm h-10 w-full"
                disabled={editIndex !== null || selectedKWSId !== "new"} 
                value={uploadData.docName}
                onChange={(e) => setUploadData({ ...uploadData, docName: e.target.value })}
              />
            </div>

            {uploadData.fieldName === "policies" && (
              <div className="w-full space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-gray-500 uppercase">Draw E-Signature (Optional)</Label>
                  <Button variant="ghost" size="sm" onClick={clearSignature} className="h-6 text-[11px] font-medium text-gray-500 gap-1 px-2">
                    <RotateCcw className="h-3 w-3" /> Clear Canvas
                  </Button>
                </div>

                {/* Show existing signature with option to fully remove and make empty */}
                {uploadData.signature && (
                  <div className="flex flex-row items-center justify-between p-2.5 bg-gray-50 border border-dashed border-gray-200 rounded-lg mb-1 gap-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className="text-[10px] font-bold text-gray-400 uppercase shrink-0">Signed:</span>
                      <img src={uploadData.signature} alt="Initial signature" 
                      className="h-8 max-w-25 sm:max-w-35 
                      object-contain bg-white border rounded p-0.5 shrink-0" />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setUploadData(prev => ({ ...prev, signature: null }))}
                      className="text-xs font-bold text-red-500 hover:text-red-700 hover:bg-red-50 h-7 px-2"
                    >
                      Remove Signature
                    </Button>
                  </div>
                )}

                <div className="border border-[#e1dbd2] rounded-lg bg-white overflow-hidden touch-none w-full">
                  <SignatureCanvas
                    ref={sigCanvasRef}
                    penColor="black"
                    canvasProps={{ className: "w-full h-28 sm:h-32 canvasContainer" }}
                  />
                </div>
              </div>
            )}

            <div className="w-full space-y-1.5">
              <Label className="text-xs font-bold text-gray-500 uppercase">
                {editIndex !== null ? "File Selection (Optional)" : "File Selection"}
              </Label>
              
              {uploadData.linkedUrl ? (
                <div className="border-2 border-dashed border-emerald-100 
                rounded-lg p-4 sm:p-6 bg-emerald-50/50 text-center relative 
                flex flex-col items-center justify-center gap-2 text-[#1f6b4a] 
                font-semibold w-full min-h-30">
                  <LinkIcon className="h-6 w-6 text-emerald-600 animate-pulse shrink-0" />
                  <span className="text-xs sm:text-sm">Linked Existing Policy File</span>
                  {selectedKWSId !== "new" && (
                    <p className="text-[10px] font-normal text-gray-500 mt-1 italic leading-tight">
                      To upload custom local files, revert the dropdown back to Manual Entry.
                    </p>
                  )}
                </div>
              ) : (
                <div className="border-2 border-dashed border-[#e1dbd2] 
                rounded-lg p-6 text-center relative hover:bg-gray-50 
                transition-colors w-full min-h-30 flex flex-col 
                items-center justify-center">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,.xlsx,image/*"
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    onChange={(e) => setUploadData({ ...uploadData, file: e.target.files[0] })}
                  />
                  {uploadData.file ? (
                    <div className="flex items-center justify-center gap-2 text-[#1f6b4a] font-semibold w-full px-2">
                      <FileCheck className="h-5 w-5 shrink-0" />
                      <span className="text-xs sm:text-sm truncate max-w-50 sm:max-w-xs">{uploadData.file.name}</span>
                    </div>
                  ) : (
                    <div className="text-gray-400 flex flex-col items-center">
                      <UploadCloud className="h-8 w-8 mx-auto mb-1.5 opacity-50 shrink-0" />
                      <p className="text-xs font-medium">
                        {editIndex !== null ? "Leave empty to keep current file or click to replace" : "Click or drag file to upload"}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row pt-3 w-full">
            <Button variant="outline" onClick={() => setIsModalOpen(false)} className="w-full sm:w-auto order-2 sm:order-1">
              Cancel
            </Button>
            <Button
              onClick={handleFileUpload}
              disabled={isUploading}
              className="bg-black hover:bg-[#FFFDD0] hover:text-black text-white w-full sm:w-auto order-1 sm:order-2"
            >
              {isUploading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <UploadCloud className="h-4 w-4 mr-2" />}
              {editIndex !== null ? "Save Changes" : "Upload Document"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* RE-USABLE DELETE CONFIRMATION MODAL POP-UP */}
      <Dialog open={deleteCtx.isOpen} onOpenChange={(open) => setDeleteCtx(prev => ({ ...prev, isOpen: open }))}>
        <DialogContent className="w-[95vw] sm:max-w-md rounded-xl border-[#e1dbd2]">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-2">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <DialogTitle className="text-black text-center">Confirm Permanent Deletion</DialogTitle>
            <DialogDescription className="text-center">
              Are you sure you want to remove the <strong className="text-gray-900">"{deleteCtx.docName}"</strong> permanently? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-3">
            <Label className="text-xs font-bold text-gray-500 uppercase block text-center">
              Type <span className="text-red-600 font-extrabold">DELETE</span> to authorize
            </Label>
            <Input
              placeholder="Type DELETE"
              className="border-[#e1dbd2] text-center uppercase"
              value={deleteCtx.confirmInput}
              onChange={(e) => setDeleteCtx({ ...deleteCtx, confirmInput: e.target.value })}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row">
            <Button 
              variant="outline" 
              onClick={() => setDeleteCtx(prev => ({ ...prev, isOpen: false }))} 
              className="w-full sm:w-auto order-2 sm:order-1"
              disabled={deleteCtx.isDeleting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmedDelete}
              disabled={deleteCtx.confirmInput !== "DELETE" || deleteCtx.isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto order-1 sm:order-2 font-bold"
            >
              {deleteCtx.isDeleting ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
              Permanently Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EVIDENCE VIEWER IFRAME MATRIX */}
      {previewCtx.isOpen && previewCtx.url && (
        <div className="fixed inset-0 z-9999 bg-black/90 flex flex-col w-screen h-screen" onClick={closePreview}>
          <div className="h-14 w-full px-6 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-white shrink-0" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-zinc-300">Evidence Viewer Matrix</h3>
            <button type="button" onClick={closePreview} className="h-9 px-4 rounded-md bg-zinc-800 hover:bg-red-600 text-white text-xs font-bold transition-colors uppercase tracking-wider">
              Close Window
            </button>
          </div>

          <div className="flex-1 w-full bg-zinc-900 relative" onClick={(e) => e.stopPropagation()}>
            {isIframeLoading && (
              <div className="absolute inset-0 z-20 bg-zinc-950/90 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-white" />
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Rendering Document Source...</p>
              </div>
            )}
            <iframe src={previewCtx.url} title="Document Preview Content" className="w-full h-full border-0 bg-white" onLoad={() => setIsIframeLoading(false)} />
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDetailView;