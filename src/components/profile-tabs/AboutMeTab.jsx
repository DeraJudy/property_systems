// "use client";

// import React, { useState } from 'react';
// import { useParams } from "next/navigation";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";
// import {
//   User,
//   FileText,
//   ExternalLink,
//   Phone,
//   Mail,
//   Users,
//   Trash2,
//   ShieldAlert,
//   Loader2,
//   AlertTriangle,
// } from "lucide-react";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";

// export default function AboutMeTab({ 
//   userData, 
//   handleFileUpload, 
//   isUploadingDoc, 
//   openDocument      
// }) {
//   const { id } = useParams(); // Retrieves the service user profile ID from the URL route
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [isDeleteOpen, setIsDeleteOpen] = useState(false);
//   const [deleteConfirmation, setDeleteConfirmation] = useState("");

//   // Self-contained document purging handler
//   const handleExecuteDelete = async () => {
//     if (deleteConfirmation !== "DELETE") {
//       toast.error("Confirmation text must match 'DELETE' exactly.");
//       return;
//     }

//     if (!userData?.about_file_url) {
//       toast.error("No document record found to remove.");
//       return;
//     }

//     setIsDeleting(true);
//     try {
//       // 1. Extract the relative object storage path from the full public URL
//       const urlParts = userData.about_file_url.split('/storage/v1/object/public/service-user-intake-docs/');
//       if (urlParts.length < 2) {
//         throw new Error("Invalid storage bucket link structure encountered.");
//       }
//       const storagePath = urlParts[1];

//       // 2. Clear storage asset from Supabase Bucket
//       const { error: storageError } = await supabase.storage
//         .from("service-user-intake-docs")
//         .remove([storagePath]);

//       if (storageError) {
//         console.error("Storage bucket warning:", storageError.message || storageError);
//       }

//       // 3. Nullify table pointer reference in the database row
//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .update({ about_file_url: null })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       toast.success("About Me document deleted successfully");
//       setIsDeleteOpen(false);
//       setDeleteConfirmation("");
      
//       // Force page refresh to update the parent data state context layout view
//       window.location.reload();
//     } catch (err) {
//       console.error("Deletion execution failed:", err.message || err);
//       toast.error(`Could not complete document profile removal: ${err.message || "Unknown Error"}`);
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const openDeleteModal = () => {
//     setDeleteConfirmation("");
//     setIsDeleteOpen(true);
//   };

//   return (
//     <>
//       <Card className="bg-[#FFFDD0] border border-[#e1dbd2] shadow-sm rounded-xl mt-20 sm:mt-16">
//         <CardContent className="pt-6 px-4 sm:px-6">
          
//           {/* Profile & Demographic Information Grid */}
//           {userData?.dob || userData?.ni_number || userData?.contact_number || userData?.email ? (
//             <div className="space-y-6">
//               <Card className="shadow-sm bg-[#FFFDD0] border border-black/10">
//                 <CardHeader className="pb-2 border-b border-black/5">
//                   <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-black">
//                     <User className="h-4 w-4" /> Personal Details
//                   </CardTitle>
//                 </CardHeader>
//                 <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Date of Birth</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5">{userData.dob || "—"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Gender</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">{userData.gender || "—"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">National Insurance Number</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 uppercase font-mono tracking-wide">{userData.ni_number || "—"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Contact Number</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2">
//                       <Phone size={12} className="text-slate-400" /> {userData.contact_number || "—"}
//                     </p>
//                   </div>
//                   <div className="space-y-1 md:col-span-2">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Email Address</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2 lowercase">
//                       <Mail size={12} className="text-slate-400" /> {userData.email || "—"}
//                     </p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Ethnic Origin Group</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">{userData.ethnic_group || "—"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Ethnic Origin Country</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">{userData.ethnic_origin || "—"}</p>
//                   </div>
//                 </CardContent>
//               </Card>
        
//               {/* Next of Kin Profile Information */}
//               {userData?.nok_name && (
//                 <Card className="shadow-sm bg-[#FFFDD0] border border-black/10">
//                   <CardHeader className="pb-2 border-b border-black/5">
//                     <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-black">
//                       <Users className="h-4 w-4" /> Next of Kin Details
//                     </CardTitle>
//                   </CardHeader>
//                   <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Full Name</span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5">{userData.nok_name}</p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Relationship</span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">{userData.nok_relationship || "—"}</p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Emergency Phone</span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2">
//                         <Phone size={12} className="text-slate-400" /> {userData.nok_phone || "—"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Email Address</span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2 lowercase">
//                         <Mail size={12} className="text-slate-400" /> {userData.nok_email || "—"}
//                       </p>
//                     </div>
//                     <div className="space-y-1 md:col-span-2">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Postal Address</span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5">{userData.nok_address || "—"}</p>
//                     </div>
//                   </CardContent>
//                 </Card>
//               )}
//             </div>
//           ) : userData?.about_file_url ? (
//             /* Tabular Desktop & Mobile Layout for Document Profile Records */
//             <div className="w-full flex flex-col">
              
//               {/* Desktop Data Grid View */}
//               <div className="w-full overflow-x-auto border border-[#e1dbd2] rounded-xl bg-white shadow-sm hidden min-[701px]:block">
//                 <table className="w-full text-left text-sm border-collapse table-fixed min-w-[600px]">
//                   <thead>
//                     <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
//                       <th className="py-4 px-4 border-r border-[#e1dbd2] min-w-[200px]">Name of Document</th>
//                       <th className="py-4 px-4 border-r border-[#e1dbd2] w-48">Attachment</th>
//                       <th className="py-4 px-4 text-center w-36">Action</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-[#e1dbd2]">
//                     <tr className="hover:bg-[#fdfbf9] transition-colors">
//                       <td className="py-4 px-4 font-bold text-black border-r border-[#e1dbd2]">
//                         <div className="flex flex-col">
//                           <span>About Me Document</span>
//                           <span className="text-[10px] text-slate-400 font-medium italic mt-0.5">
//                             Primary record for service user intake and background.
//                           </span>
//                         </div>
//                       </td>
//                       <td className="py-4 px-4 border-r border-[#e1dbd2]">
//                         <div 
//                           onClick={() => openDocument && openDocument(userData.about_file_url)} 
//                           className="flex items-center gap-1 text-[10px] font-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit hover:bg-black hover:text-white transition-colors cursor-pointer max-w-full"
//                         >
//                           <FileText className="w-3 h-3 flex-shrink-0" />
//                           <span className="truncate max-w-[120px]">About File</span>
//                         </div>
//                       </td>
//                       <td className="py-4 px-4 text-center">
//                         <div className="flex items-center justify-center gap-2">
//                           <Button
//                             variant="ghost" 
//                             size="sm" 
//                             className="h-8 px-3 text-black hover:bg-[#ece6de] font-bold text-xs flex items-center gap-1"
//                             onClick={() => openDocument && openDocument(userData.about_file_url)}
//                           >
//                             <ExternalLink className="h-3.5 w-3.5" /> View
//                           </Button>
//                           <Button
//                             variant="ghost"
//                             size="icon"
//                             className="h-8 w-8 text-red-600 hover:bg-red-50"
//                             onClick={openDeleteModal}
//                           >
//                             <Trash2 size={16} />
//                           </Button>
//                         </div>
//                       </td>
//                     </tr>
//                   </tbody>
//                 </table>
//               </div>

//               {/* Mobile Fallback Cards View */}
//               <div className="grid grid-cols-1 gap-4 min-[701px]:hidden">
//                 <div className="bg-white border border-[#e1dbd2] rounded-xl p-4 shadow-sm space-y-3">
//                   <div className="flex justify-between items-start border-b pb-2">
//                     <div>
//                       <span className="text-xs font-black block text-black">About Me Intake Profile</span>
//                       <span className="text-[10px] text-gray-500 italic">Primary record for service user intake</span>
//                     </div>
//                     <div className="flex gap-1.5">
//                       <Button variant="outline" size="icon" className="h-8 w-8 text-black" onClick={() => openDocument && openDocument(userData.about_file_url)}>
//                         <ExternalLink className="h-3.5 w-3.5" />
//                       </Button>
//                       <Button variant="outline" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={openDeleteModal}>
//                         <Trash2 className="h-3.5 w-3.5" />
//                       </Button>
//                     </div>
//                   </div>
//                 </div>
//               </div>

//             </div>
//           ) : (
//             /* Notification Module: Missing Metadata & Upload Document Handler */
//             <div className="border border-dashed border-red-300 rounded-xl p-8 flex flex-col items-center bg-red-50/40 text-center">
//               <ShieldAlert className="h-10 w-10 text-red-500 mb-3" />
//               <h3 className="text-xs font-black uppercase tracking-wider text-red-900 mb-1">
//                 Missing Profile Records
//               </h3>
//               <p className="text-[11px] font-medium text-slate-500 max-w-sm mb-5">
//                 No formal identity info fields or uploaded background documentation file has been added for this service user.
//               </p>
//               <label className="w-full max-w-xs">
//                 <Input
//                   type="file"
//                   className="hidden"
//                   onChange={(e) => handleFileUpload(e, "about_file")}
//                 />
//                 <div className="bg-black text-white text-[10px] font-black py-3 rounded-lg 
//                 text-center cursor-pointer hover:bg-white hover:text-black transition-colors shadow-sm">
//                   UPLOAD ABOUT FILE NOW
//                 </div>
//               </label>
//             </div>
//           )}

//         </CardContent>
//       </Card>

//       {/* Security Affirmation Delete Modal Overlay */}
//       <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
//         <DialogContent className="sm:max-w-md bg-white border border-[#e1dbd2] rounded-xl">
//           <DialogHeader>
//             <DialogTitle className="flex items-center gap-2 text-destructive font-bold text-xl">
//               <AlertTriangle className="w-5 h-5 text-red-600" />
//               Destructive Action Protocol
//             </DialogTitle>
//             <DialogDescription className="text-sm text-gray-600 pt-2">
//               Warning: This action completely deletes the About Me record file and clears the linked object storage permanently.
//             </DialogDescription>
//           </DialogHeader>
//           <div className="space-y-2 py-3">
//             <label className="text-xs font-black text-black uppercase tracking-wider block">
//               Type <span className="underline select-none">DELETE</span> to authorize:
//             </label>
//             <Input
//               value={deleteConfirmation}
//               onChange={(e) => setDeleteConfirmation(e.target.value)}
//               placeholder="Type uppercase DELETE here..."
//               className="border-[#e1dbd2] focus:ring-black rounded-lg text-sm font-semibold tracking-wide"
//               disabled={isDeleting}
//             />
//           </div>
//           <DialogFooter className="flex sm:justify-end gap-2">
//             <Button
//               variant="outline"
//               onClick={() => setIsDeleteOpen(false)}
//               disabled={isDeleting}
//               className="rounded-lg text-sm font-bold"
//             >
//               Cancel
//             </Button>
//             <Button
//               onClick={handleExecuteDelete}
//               disabled={deleteConfirmation !== "DELETE" || isDeleting}
//               className="bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center"
//             >
//               {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
//               Confirm Purge
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </>
//   );
// }














"use client";

import React, { useState } from 'react';
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import {
  FileText,
  ExternalLink,
  Trash2,
  ShieldAlert,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AboutMeTab({ 
  userData, 
  handleFileUpload, 
  isUploadingDoc, 
  openDocument      
}) {
  const { id } = useParams(); // Retrieves the service user profile ID from the URL route
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  // Self-contained document purging handler
  const handleExecuteDelete = async () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error("Confirmation text must match 'DELETE' exactly.");
      return;
    }

    if (!userData?.about_file_url) {
      toast.error("No document record found to remove.");
      return;
    }

    setIsDeleting(true);
    try {
      // 1. Extract the relative object storage path from the full public URL
      const urlParts = userData.about_file_url.split('/storage/v1/object/public/service-user-intake-docs/');
      if (urlParts.length < 2) {
        throw new Error("Invalid storage bucket link structure encountered.");
      }
      const storagePath = urlParts[1];

      // 2. Clear storage asset from Supabase Bucket
      const { error: storageError } = await supabase.storage
        .from("service-user-intake-docs")
        .remove([storagePath]);

      if (storageError) {
        console.error("Storage bucket warning:", storageError.message || storageError);
      }

      // 3. Nullify table pointer reference in the database row
      const { error: dbError } = await supabase
        .from("service_user_intake")
        .update({ about_file_url: null })
        .eq("id", id);

      if (dbError) throw dbError;

      toast.success("About Me document deleted successfully");
      setIsDeleteOpen(false);
      setDeleteConfirmation("");
      
      // Force page refresh to update the parent data state context layout view
      window.location.reload();
    } catch (err) {
      console.error("Deletion execution failed:", err.message || err);
      toast.error(`Could not complete document profile removal: ${err.message || "Unknown Error"}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const openDeleteModal = () => {
    setDeleteConfirmation("");
    setIsDeleteOpen(true);
  };

  return (
    <>
      <Card className="bg-[#FFFDD0] border border-[#e1dbd2] shadow-sm rounded-xl mt-20 sm:mt-16">
        <CardContent className="pt-6 px-4 sm:px-6">
          
          {userData?.about_file_url ? (
            /* Tabular Desktop & Mobile Layout for Document Profile Records */
            <div className="w-full flex flex-col">
              
              {/* Desktop Data Grid View */}
              <div className="w-full overflow-x-auto border border-[#e1dbd2] rounded-xl bg-white shadow-sm hidden min-[701px]:block">
                <table className="w-full text-left text-sm border-collapse table-fixed min-w-[600px]">
                  <thead>
                    <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
                      <th className="py-4 px-4 border-r border-[#e1dbd2] min-w-[200px]">Name of Document</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-48">Attachment</th>
                      <th className="py-4 px-4 text-center w-36">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e1dbd2]">
                    <tr className="hover:bg-[#fdfbf9] transition-colors">
                      <td className="py-4 px-4 font-bold text-black border-r border-[#e1dbd2]">
                        <div className="flex flex-col">
                          <span>About Me Document</span>
                          <span className="text-[10px] text-slate-400 font-medium italic mt-0.5">
                            Primary record for service user intake and background.
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 border-r border-[#e1dbd2]">
                        <div 
                          onClick={() => openDocument && openDocument(userData.about_file_url)} 
                          className="flex items-center gap-1 text-[10px] font-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit hover:bg-black hover:text-white transition-colors cursor-pointer max-w-full"
                        >
                          <FileText className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate max-w-[120px]">About File</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost" 
                            size="sm" 
                            className="h-8 px-3 text-black hover:bg-[#ece6de] font-bold text-xs flex items-center gap-1"
                            onClick={() => openDocument && openDocument(userData.about_file_url)}
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> View
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:bg-red-50"
                            onClick={openDeleteModal}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Mobile Fallback Cards View */}
              <div className="grid grid-cols-1 gap-4 min-[701px]:hidden">
                <div className="bg-white border border-[#e1dbd2] rounded-xl p-4 shadow-sm space-y-3">
                  <div className="flex justify-between items-start border-b pb-2">
                    <div>
                      <span className="text-xs font-black block text-black">About Me Intake Profile</span>
                      <span className="text-[10px] text-gray-500 italic">Primary record for service user intake</span>
                    </div>
                    <div className="flex gap-1.5">
                      <Button variant="outline" size="icon" className="h-8 w-8 text-black" onClick={() => openDocument && openDocument(userData.about_file_url)}>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="outline" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={openDeleteModal}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            /* Notification Module: Missing About Document & Upload Handler */
            <div className="border border-dashed border-red-300 rounded-xl p-8 flex flex-col items-center bg-red-50/40 text-center">
              <ShieldAlert className="h-10 w-10 text-red-500 mb-3" />
              <h3 className="text-xs font-black uppercase tracking-wider text-red-900 mb-1">
                Missing About Document
              </h3>
              <p className="text-[11px] font-medium text-slate-500 max-w-sm mb-5">
                No formal background documentation file has been added for this service user.
              </p>
              <label className="w-full max-w-xs">
                <Input
                  type="file"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, "about_file")}
                  disabled={isUploadingDoc}
                />
                <div className="bg-black text-white text-[10px] font-black py-3 rounded-lg 
                text-center cursor-pointer hover:bg-white hover:text-black transition-colors shadow-sm uppercase">
                  {isUploadingDoc ? "Uploading..." : "Upload About Document"}
                </div>
              </label>
            </div>
          )}

        </CardContent>
      </Card>

      {/* Security Affirmation Delete Modal Overlay */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-[#e1dbd2] rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive font-bold text-xl">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Destructive Action Protocol
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600 pt-2">
              Warning: This action completely deletes the About Me record file and clears the linked object storage permanently.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-3">
            <label className="text-xs font-black text-black uppercase tracking-wider block">
              Type <span className="underline select-none">DELETE</span> to authorize:
            </label>
            <Input
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="Type uppercase DELETE here..."
              className="border-[#e1dbd2] focus:ring-black rounded-lg text-sm font-semibold tracking-wide"
              disabled={isDeleting}
            />
          </div>
          <DialogFooter className="flex sm:justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isDeleting}
              className="rounded-lg text-sm font-bold"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExecuteDelete}
              disabled={deleteConfirmation !== "DELETE" || isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center"
            >
              {isDeleting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
              Confirm Purge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}