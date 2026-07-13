// "use client";

// import React, { useState, useEffect } from "react";
// import { useRouter, useParams } from "next/navigation";
// import {
//   ArrowLeft,
//   Download,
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
// } from "lucide-react";
// import { supabase } from "@/lib/supabase";
// import { Label } from "@/components/ui/label";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Badge } from "@/components/ui/badge";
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
//   const [employee, setEmployee] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [mounted, setMounted] = useState(false);

//   // Modal States
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [uploadData, setUploadData] = useState({
//     fieldName: "",
//     title: "",
//     docName: "",
//     file: null,
//   });
//   const [isUploading, setIsUploading] = useState(false);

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

//   const openUploadModal = (fieldName, title) => {
//     setUploadData({ fieldName, title, docName: "", file: null });
//     setIsModalOpen(true);
//   };

//   const handleFileUpload = async () => {
//     const { fieldName, docName, file } = uploadData;
//     if (!docName || !file)
//       return toast.error("Please provide both a name and a file.");

//     setIsUploading(true);
//     try {
//       const fileExt = file.name.split(".").pop();
//       const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
//       const filePath = `${id}/${fieldName}/${fileName}`;

//       const { error: uploadError } = await supabase.storage
//         .from("employee-docs")
//         .upload(filePath, file);

//       if (uploadError) throw uploadError;

//       const {
//         data: { publicUrl },
//       } = supabase.storage.from("employee-docs").getPublicUrl(filePath);

//       const newDoc = { name: docName, url: publicUrl };
//       const updatedList = [...(employee[fieldName] || []), newDoc];

//       const { error: dbError } = await supabase
//         .from("employees")
//         .update({ [fieldName]: updatedList })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       setEmployee({ ...employee, [fieldName]: updatedList });
//       toast.success(`${docName} added successfully`);
//       setIsModalOpen(false);
//     } catch (error) {
//       toast.error("Upload failed: " + error.message);
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   const removeDocument = async (fieldName, index) => {
//     if (!confirm("Delete this document permanently?")) return;
//     const newList = employee[fieldName].filter((_, i) => i !== index);
//     try {
//       const { error } = await supabase
//         .from("employees")
//         .update({ [fieldName]: newList })
//         .eq("id", id);
//       if (error) throw error;
//       setEmployee({ ...employee, [fieldName]: newList });
//       toast.success("Document removed");
//     } catch (error) {
//       toast.error("Delete failed");
//     }
//   };

//   const getViewableUrl = (url) => {
//   if (!url) return "#";
//   const extension = url.split('.').pop().toLowerCase();
  
//   // If it's an office doc, use Google's online viewer
//   if (['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'].includes(extension)) {
//     return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
//   }
  
//   return url; // PDFs and Images work natively in target="_blank"
// };

//   if (!mounted || loading)
//     return (
//       <div className="p-20 text-center font-medium font-sans">
//         <Loader2 className="h-10 w-10 animate-spin mx-auto mb-4 text-black" />
//         Loading Employee Profile...
//       </div>
//     );

//   const DocumentList = ({ title, fieldName, icon: Icon }) => (
//     <Card className="border-[#e1dbd2] shadow-sm">
//       <CardHeader className="border-b border-[#f7f2e9] flex flex-row items-center justify-between py-4">
//         <CardTitle className="text-md flex items-center gap-2 text-black">
//           <Icon className="h-5 w-5" /> {title}
//         </CardTitle>
//         <Button
//           size="sm"
//           onClick={() => openUploadModal(fieldName, title)}
//           className="bg-black text-white hover:bg-[#FFFDD0] hover:text-black h-8 text-xs"
//         >
//           <Plus className="h-3 w-3 mr-1" /> ADD DOCUMENT
//         </Button>
//       </CardHeader>
//       <CardContent className="pt-6">
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           {employee[fieldName]?.length > 0 ? (
//             employee[fieldName].map((doc, i) => (
//               <div
//                 key={i}
//                 className="flex items-center justify-between p-3 bg-white border border-[#e1dbd2] rounded-lg shadow-sm"
//               >
//                 <div className="flex items-center gap-3 overflow-hidden">
//                   <FileText className="h-5 w-5 text-black shrink-0" />
//                   <div className="overflow-hidden">
//                     <p className="text-sm font-medium text-gray-700 truncate">
//                       {doc.name}
//                     </p>
//                     <p className="text-[10px] text-gray-400 uppercase font-bold">
//                       Verified File
//                     </p>
//                   </div>
//                 </div>
//                 <div className="flex items-center gap-1">
//                  <a
//   href={getViewableUrl(doc.url)}
//   target="_blank"
//   rel="noopener noreferrer"
//   // Add the 'title' attribute so users know what they are clicking
//   title="View Document"
//   className="flex items-center gap-1 text-[11px] font-bold text-black hover:underline bg-[#f1f8f5] px-2 py-1 rounded"
//   // This helps some browsers handle the stream correctly
//   onClick={(e) => {
//     if (!doc.url) {
//       e.preventDefault();
//       alert("Document link is missing");
//     }
//   }}
// >
//   VIEW <ExternalLink className="h-3 w-3" />
// </a>
//                   <Button
//                     variant="ghost"
//                     size="icon"
//                     onClick={() => removeDocument(fieldName, i)}
//                     className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
//                   >
//                     <Trash2 className="h-3.5 w-3.5" />
//                   </Button>
//                 </div>
//               </div>
//             ))
//           ) : (
//             <div className="col-span-full py-8 flex flex-col items-center justify-center border-2 border-dashed border-[#e1dbd2] rounded-xl text-gray-400">
//               <AlertCircle className="h-8 w-8 mb-2 opacity-20" />
//               <p className="text-xs font-medium italic">
//                 No documents found in this category
//               </p>
//             </div>
//           )}
//         </div>
//       </CardContent>
//     </Card>
//   );

//   return (
//     <div className="p-6 min-h-screen font-sans ">
//       <div className="max-w-6xl mx-auto space-y-6">
//         <div className="flex justify-between items-center">
//           <Button
//             variant="ghost"
//             onClick={() => router.back()}
//             className="text-black 
//                   hover:bg-black hover:text-white"
//           >
//             <ArrowLeft className="mr-2 h-4 w-4" /> Back to Safer Recruitment
//           </Button>
//           <Link href={`/hrList/${id}/edit`}>
//             <Button
//               onClick={() => router.push(`/hrList/${id}/edit`)}
//               className="bg-black text-white hover:bg-[#FFFDD0] hover:text-black px-6"
//             >
//               Edit Employee
//             </Button>
//           </Link>
//         </div>

//         {/* HEADER */}
//         <div className="bg-[#FFFDD0]  text-black p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
//           <div className="flex items-center gap-6">
//             <div>
//               <h1 className="text-3xl font-bold text-black">
//                 {employee.full_name}
//               </h1>
//               {/* <p className="text-emerald-100/70 flex items-center gap-2 mt-1">
//                         <Calendar size={14} /> Registered: {new Date(userData.created_at).toLocaleDateString()}
//                       </p> */}
//             </div>
//           </div>
//           {/* <Badge className=" text-white px-4 py-2 text-lg">Active Employee</Badge> */}
//         </div>

//         <Tabs defaultValue="personal_records" className="w-full">
//           {/* <TabsList className="bg-white border-[#e1dbd2] p-1 h-12 shadow-sm overflow-x-auto justify-start md:justify-center">
//             {[
//               { id: "personal_records", label: "Personal" },
//               { id: "staff_documents", label: "Staff Records" },
//               { id: "references_attachments", label: "References" },
//               { id: "training_induction_records", label: "Training" },
//               { id: "qualifications", label: "Qualifications" },
//               { id: "supervisions", label: "Supervisions" },
//               { id: "other_documents", label: "Miscellaneous" }
//             ].map((tab) => (
//               <TabsTrigger key={tab.id} value={tab.id} className="px-4 text-xs font-bold uppercase tracking-tight">
//                 {tab.label}
//               </TabsTrigger>
//             ))}
//           </TabsList> */}

//           <TabsList className="bg-[#e8e1d6] p-1 border border-[#e1dbd2] overflow-x-auto justify-start h-auto">
//             {[
//               { id: "personal_records", label: "Personal" },
//               { id: "staff_documents", label: "Staff Records" },
//               { id: "references_attachments", label: "References" },
//               { id: "training_induction_records", label: "Training" },
//               { id: "qualifications", label: "Qualifications" },
//               { id: "supervisions", label: "Supervisions" },
//               { id: "other_documents", label: "Miscellaneous" },
//             ].map((tab) => (
//               <TabsTrigger
//                 key={tab.id}
//                 value={tab.id}
//                 className="px-4 text-xs font-bold uppercase tracking-tight data-[state=active]:bg-[#FFFDD0]  data-[state=active]:text-black"
//               >
//                 {tab.label}
//               </TabsTrigger>
//             ))}
//           </TabsList>

//           <div className="mt-6">
//             <TabsContent value="personal_records">
//               <DocumentList
//                 title="Personal Documents"
//                 fieldName="personal_records"
//                 icon={User}
//               />
//             </TabsContent>
//             <TabsContent value="staff_documents">
//               <DocumentList
//                 title="Staff Records"
//                 fieldName="staff_documents"
//                 icon={Briefcase}
//               />
//             </TabsContent>
//             <TabsContent value="references_attachments">
//               <DocumentList
//                 title="Reference Documents"
//                 fieldName="references_attachments"
//                 icon={FileCheck}
//               />
//             </TabsContent>
//             <TabsContent value="training_induction_records">
//               <DocumentList
//                 title="Training & Induction"
//                 fieldName="training_induction_records"
//                 icon={BookOpen}
//               />
//             </TabsContent>
//             <TabsContent value="qualifications">
//               <DocumentList
//                 title="Professional Qualifications"
//                 fieldName="qualifications"
//                 icon={GraduationCap}
//               />
//             </TabsContent>
//             <TabsContent value="supervisions">
//               <DocumentList
//                 title="Supervision Records"
//                 fieldName="supervisions"
//                 icon={History}
//               />
//             </TabsContent>
//             <TabsContent value="other_documents">
//               <DocumentList
//                 title="Other Relevant Documents"
//                 fieldName="other_documents"
//                 icon={FileText}
//               />
//             </TabsContent>
//           </div>
//         </Tabs>
//       </div>

//       {/* UPLOAD MODAL */}
//       <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
//         <DialogContent className="sm:max-w-md rounded-xl border-[#e1dbd2]">
//           <DialogHeader>
//             <DialogTitle className="text-black">
//               Upload to {uploadData.title}
//             </DialogTitle>
//             <DialogDescription>
//               Enter a name for this record and select the file to upload.
//             </DialogDescription>
//           </DialogHeader>

//           <div className="space-y-4 py-4">
//             <div className="space-y-2">
//               <Label className="text-xs font-bold text-gray-500 uppercase">
//                 Document Name
//               </Label>
//               <Input
//                 placeholder="e.g. Passport Copy 2024"
//                 className="border-[#e1dbd2] focus:border-[#1f6b4a] focus:ring-[#1f6b4a]"
//                 value={uploadData.docName}
//                 onChange={(e) =>
//                   setUploadData({ ...uploadData, docName: e.target.value })
//                 }
//               />
//             </div>

//             <div className="space-y-2">
//               <Label className="text-xs font-bold text-gray-500 uppercase">
//                 File Selection
//               </Label>
//               <div className="border-2 border-dashed border-[#e1dbd2] rounded-lg p-6 text-center relative hover:bg-gray-50 transition-colors">
//                 <input
//                   type="file"
//                   accept=".pdf,.doc,.docx,.xlsx,image/*"
//                   className="absolute inset-0 opacity-0 cursor-pointer"
//                   onChange={(e) =>
//                     setUploadData({ ...uploadData, file: e.target.files[0] })
//                   }
//                 />
//                 {uploadData.file ? (
//                   <div className="flex items-center justify-center gap-2 text-[#1f6b4a] font-semibold">
//                     <FileCheck className="h-5 w-5" />
//                     <span className="text-sm truncate max-w-50">
//                       {uploadData.file.name}
//                     </span>
//                   </div>
//                 ) : (
//                   <div className="text-gray-400">
//                     <UploadCloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
//                     <p className="text-xs">Click or drag file to upload</p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>

//           <DialogFooter className="gap-2 sm:gap-0">
//             <Button variant="outline" onClick={() => setIsModalOpen(false)}>
//               Cancel
//             </Button>
//             <Button
//               onClick={handleFileUpload}
//               disabled={isUploading}
//               className="bg-black hover:bg-[#FFFDD0] hover:text-black text-white"
//             >
//               {isUploading ? (
//                 <Loader2 className="animate-spin h-4 w-4 mr-2" />
//               ) : (
//                 <UploadCloud className="h-4 w-4 mr-2" />
//               )}
//               Upload Document
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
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
  PenTool,
  RotateCcw,
  Camera,
  Edit2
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

  // Modal Upload / Edit States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null); // Track if editing an existing policy signature
  const [uploadData, setUploadData] = useState({
    fieldName: "",
    title: "",
    docName: "",
    file: null,
  });
  const [isUploading, setIsUploading] = useState(false);

  // Document Previewer Matrix States
  const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: "" });
  const [isIframeLoading, setIsIframeLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchEmployee();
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

  const handleAvatarDelete = async () => {
    const confirmation = window.prompt("To delete this profile picture, please type DELETE below:");
    if (confirmation !== "DELETE") {
      return toast.error("Deletion cancelled.");
    }

    setIsAvatarUploading(true);
    try {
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
    } catch (error) {
      toast.error("Failed to remove profile picture");
    } finally {
      setIsAvatarUploading(false);
    }
  };

  // --- Upload / Edit Modal Actions ---
  const openUploadModal = (fieldName, title) => {
    setEditIndex(null);
    setUploadData({ fieldName, title, docName: "", file: null });
    setIsModalOpen(true);
  };

  const openEditSignatureModal = (index, targetDoc) => {
    setEditIndex(index);
    setUploadData({
      fieldName: "policies",
      title: "Company Policies",
      docName: targetDoc.name,
      file: null, // Keep the same file unless they re-select one
    });
    setIsModalOpen(true);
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
    const { fieldName, docName, file } = uploadData;
    
    // If it's a new upload, name and file are required
    if (editIndex === null && (!docName || !file)) {
      return toast.error("Please provide both a name and a file.");
    }

    let signatureDataUrl = null;

    if (fieldName === "policies") {
      if (!sigCanvasRef.current || sigCanvasRef.current.isEmpty()) {
        return toast.error("Please provide a signature on the canvas pad.");
      }
      signatureDataUrl = sigCanvasRef.current.getTrimmedCanvas().toDataURL("image/png");
    }

    setIsUploading(true);
    try {
      let finalDocList = [...(employee[fieldName] || [])];

      if (editIndex !== null) {
        // --- EDIT MODE (Signature Update) ---
        const existingDoc = finalDocList[editIndex];
        let updatedUrl = existingDoc.url;

        // If a new file wrapper was intentionally supplied during edit
        if (file) {
          const oldPath = extractPathFromUrl(existingDoc.url);
          if (oldPath) await supabase.storage.from("employee-docs").remove([oldPath]);

          const fileExt = file.name.split(".").pop();
          const fileName = `${Date.now()}.${fileExt}`;
          const filePath = `${id}/${fieldName}/${fileName}`;
          
          const { error: uploadError } = await supabase.storage.from("employee-docs").upload(filePath, file);
          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage.from("employee-docs").getPublicUrl(filePath);
          updatedUrl = publicUrl;
        }

        finalDocList[editIndex] = {
          name: docName,
          url: updatedUrl,
          signature: signatureDataUrl
        };

      } else {
        // --- NEW UPLOAD MODE ---
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${id}/${fieldName}/${fileName}`;

        const { error: uploadError } = await supabase.storage.from("employee-docs").upload(filePath, file);
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage.from("employee-docs").getPublicUrl(filePath);

        const newDoc = { 
          name: docName, 
          url: publicUrl,
          ...(fieldName === "policies" && { signature: signatureDataUrl })
        };
        
        finalDocList.push(newDoc);
      }

      // Update Database column entry
      const { error: dbError } = await supabase
        .from("employees")
        .update({ [fieldName]: finalDocList })
        .eq("id", id);

      if (dbError) throw dbError;

      setEmployee({ ...employee, [fieldName]: finalDocList });
      toast.success(editIndex !== null ? "Policy Signature updated successfully" : `${docName} added successfully`);
      setIsModalOpen(false);
    } catch (error) {
      toast.error("Operation failed: " + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const removeDocument = async (fieldName, index) => {
    const targetDoc = employee[fieldName][index];
    const confirmation = window.prompt(`To permanently delete "${targetDoc.name}", please type DELETE below:`);
    if (confirmation !== "DELETE") {
      return toast.error("Deletion cancelled.");
    }

    try {
      if (targetDoc?.url) {
        const storagePath = extractPathFromUrl(targetDoc.url);
        if (storagePath) {
          await supabase.storage.from("employee-docs").remove([storagePath]);
        }
      }

      const newList = employee[fieldName].filter((_, i) => i !== index);
      const { error: dbError } = await supabase
        .from("employees")
        .update({ [fieldName]: newList })
        .eq("id", id);
      
      if (dbError) throw dbError;
      
      setEmployee({ ...employee, [fieldName]: newList });
      toast.success("Document removed successfully");
    } catch (error) {
      toast.error("Delete sequence failed: " + error.message);
    }
  };

  if (!mounted || loading)
    return (
      <div className="p-20 text-center font-medium font-sans">
        <Loader2 className="h-10 w-10 animate-spin mx-auto mb-4 text-black" />
        Loading Employee Profile...
      </div>
    );

  // --- Regular Grid Document List layout ---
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
                    onClick={() => removeDocument(fieldName, i)}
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

  // --- New Tabular Responsive View Layout specifically for Company Policies ---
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
            {/* Desktop Table View Layout */}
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
                      <td className="py-4 px-4 font-medium text-gray-900 max-w-[220px] truncate">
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
                              <img src={doc.signature} alt="Signature path" className="h-8 max-w-[120px] object-contain" />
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
                          <span className="text-xs text-amber-600 font-medium italic">Unsigned</span>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeDocument("policies", i)}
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

            {/* Mobile Stacked Card List view layout */}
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
                            <img src={doc.signature} alt="Signature path" className="h-7 max-w-[100px] object-contain" />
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
                        <span className="text-xs text-amber-600 italic">Unsigned</span>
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
                        onClick={() => removeDocument("policies", i)}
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
                    onClick={handleAvatarDelete}
                    className="w-7 h-7 rounded-full shadow"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-black break-words">{employee?.full_name}</h1>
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
              {/* Uses the Tabular View Component Layout Instead */}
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
              {editIndex !== null ? "Update Policy Signature" : `Upload to ${uploadData.title}`}
            </DialogTitle>
            <DialogDescription>
              {editIndex !== null 
                ? "Draw a new digital canvas signature to overwrite the existing policy signature copy below."
                : "Enter details for this record, provide your signature, and attach the policy file."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-gray-500 uppercase">Document/Policy Name</Label>
              <Input
                placeholder="e.g. Health & Safety Policy"
                className="border-[#e1dbd2]"
                disabled={editIndex !== null} // Freeze string identifiers during signature edits
                value={uploadData.docName}
                onChange={(e) => setUploadData({ ...uploadData, docName: e.target.value })}
              />
            </div>

            {uploadData.fieldName === "policies" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-gray-500 uppercase">Draw E-Signature</Label>
                  <Button variant="ghost" size="sm" onClick={clearSignature} className="h-6 text-[11px] font-medium text-gray-500 gap-1 px-2">
                    <RotateCcw className="h-3 w-3" /> Clear
                  </Button>
                </div>
                <div className="border border-[#e1dbd2] rounded-lg bg-white overflow-hidden touch-none">
                  <SignatureCanvas
                    ref={sigCanvasRef}
                    penColor="black"
                    canvasProps={{ className: "w-full h-32 canvasContainer" }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs font-bold text-gray-500 uppercase">
                {editIndex !== null ? "File Selection (Optional)" : "File Selection"}
              </Label>
              <div className="border-2 border-dashed border-[#e1dbd2] rounded-lg p-6 text-center relative hover:bg-gray-50 transition-colors">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.xlsx,image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => setUploadData({ ...uploadData, file: e.target.files[0] })}
                />
                {uploadData.file ? (
                  <div className="flex items-center justify-center gap-2 text-[#1f6b4a] font-semibold">
                    <FileCheck className="h-5 w-5 shrink-0" />
                    <span className="text-sm truncate max-w-[200px]">{uploadData.file.name}</span>
                  </div>
                ) : (
                  <div className="text-gray-400">
                    <UploadCloud className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">
                      {editIndex !== null ? "Leave empty to keep current file or click to replace" : "Click or drag file to upload"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row pt-2">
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

      {/* EVIDENCE VIEWER IFRAME MATRIX */}
      {previewCtx.isOpen && previewCtx.url && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex flex-col w-screen h-screen" onClick={closePreview}>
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