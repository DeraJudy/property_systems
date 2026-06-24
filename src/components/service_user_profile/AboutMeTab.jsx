// "use client";

// import React from 'react';
// import {
//   User,
//   FileText,
//   ExternalLink,
//   Phone,
//   Mail,
//   Users,
//   Trash2,
//   ShieldAlert,
// } from "lucide-react";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// // --- Helper: Data Display Row ---
// const DataRow = ({ label, value }) => (
//   <div className="py-3 border-b border-black/10 flex justify-between items-center">
//     <span className="text-xs font-bold text-black/60 uppercase tracking-wider">
//       {label}
//     </span>
//     <span className="text-black font-semibold">{value || "N/A"}</span>
//   </div>
// );


// // --- Helper: Document Link Card ---
// const DocCard = ({ title, url, openDocument }) => { // <-- Added openDocument prop here
//   if (!url) return null;

//   return (
//     <div
//       className="flex items-center justify-between p-4 bg-white border 
//     border-black rounded-xl shadow-sm hover:shadow-md transition-all"
//     >
//       <div className="flex items-center gap-3">
//         <div className="p-2 bg-[#e6f2ec] rounded-lg text-black">
//           <FileText size={18} />
//         </div>
//         <span className="text-sm font-bold text-black truncate max-w-50">
//           {title}
//         </span>
//       </div>
//       <button
//         onClick={() => openDocument && openDocument(url)} // <-- Added safe execution guard
//         className="p-2 text-black hover:bg-[#e6f2ec] rounded-lg"
//       >
//         <ExternalLink size={16} />
//       </button>
//     </div>
//   );
// };

// export default function AboutMeTab({ 
//   userData, 
//   handleFileUpload, 
//   isUploadingDoc, 
//   handleDeleteItem, // Make sure any other click actions are declared here
//   openDocument      // <-- Added openDocument parameter here
// }) {
//   return (
//     // Paste ONLY the content that was inside your <TabsContent value="about">
//     <Card className="bg-[#FFFDD0]">
//       {/* ... your about tab rendering code ... */}

//       {/* Check if manual profile information is present in DB */}
//         {userData?.dob || userData?.ni_number || userData?.contact_number || userData?.email ? (
//           <div className="space-y-6">
//             {/* Profile & Demographic Information Grid */}
//             <Card className="shadow-sm bg-[#FFFDD0]">
//               <CardHeader className="pb-2 border-b border-black/5">
//                 <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
//                   <User className="h-4 w-4 text-black" /> Personal Details
//                 </CardTitle>
//               </CardHeader>
//               <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//                 <div className="space-y-1">
//                   <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Date of Birth</span>
//                   <p className="bg-white p-2.5 rounded-lg border border-black/5">{userData.dob || "—"}</p>
//                 </div>
//                 <div className="space-y-1">
//                   <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Gender</span>
//                   <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">{userData.gender || "—"}</p>
//                 </div>
//                 <div className="space-y-1">
//                   <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">National Insurance Number</span>
//                   <p className="bg-white p-2.5 rounded-lg border border-black/5 uppercase font-mono tracking-wide">{userData.ni_number || "—"}</p>
//                 </div>
//                 <div className="space-y-1">
//                   <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Contact Number</span>
//                   <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2">
//                     <Phone size={12} className="text-slate-400" /> {userData.contact_number || "—"}
//                   </p>
//                 </div>
//                 <div className="space-y-1 md:col-span-2">
//                   <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Email Address</span>
//                   <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2 lowercase">
//                     <Mail size={12} className="text-slate-400" /> {userData.email || "—"}
//                   </p>
//                 </div>
//                 <div className="space-y-1">
//                   <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Ethnic Origin Group</span>
//                   <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">{userData.ethnic_group || "—"}</p>
//                 </div>
//                 <div className="space-y-1">
//                   <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Ethnic Origin Country</span>
//                   <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">{userData.ethnic_origin || "—"}</p>
//                 </div>
//               </CardContent>
//             </Card>
      
//             {/* Next of Kin Profile Information */}
//             {userData?.nok_name && (
//               <Card className="shadow-sm bg-[#FFFDD0]">
//                 <CardHeader className="pb-2 border-b border-black/5">
//                   <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
//                     <Users className="h-4 w-4 text-black" /> Next of Kin Details
//                   </CardTitle>
//                 </CardHeader>
//                 <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Full Name</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5">{userData.nok_name}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Relationship</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">{userData.nok_relationship || "—"}</p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Emergency Phone</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2">
//                       <Phone size={12} className="text-slate-400" /> {userData.nok_phone || "—"}
//                     </p>
//                   </div>
//                   <div className="space-y-1">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Email Address</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2 lowecase">
//                       <Mail size={12} className="text-slate-400" /> {userData.nok_email || "—"}
//                     </p>
//                   </div>
//                   <div className="space-y-1 md:col-span-2">
//                     <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">Postal Address</span>
//                     <p className="bg-white p-2.5 rounded-lg border border-black/5">{userData.nok_address || "—"}</p>
//                   </div>
//                 </CardContent>
//               </Card>
//             )}
//           </div>
//         ) : userData?.about_file_url ? (
//           /* Fallback display option: If info is absent, render the active primary document module */
//           <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//             <CardHeader className="pb-2">
//               <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
//                 <FileText className="h-4 w-4 text-black" /> About Me
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="flex flex-col gap-3">
//                 <p className="text-[11px] text-slate-500 font-medium italic">
//                   "Primary record for service user intake and background."
//                 </p>
//                 <div className="flex gap-2 w-full">
//                   <Button
//                     className="flex-1 bg-black hover:bg-[#FFFDF6] hover:text-black font-bold text-xs py-5"
//                     onClick={() => openDocument(userData.about_file_url)}
//                   >
//                     <ExternalLink className="mr-2 h-4 w-4" /> VIEW ABOUT
//                   </Button>
//                   <Button
//                     variant="destructive"
//                     className="px-4"
//                     onClick={() => handleDeleteItem("about_file_url")}
//                   >
//                     <Trash2 size={16} />
//                   </Button>
//                 </div>
//               </div>
//             </CardContent>
//           </Card>
//         ) : (
//           /* Notification Module: Shown when both metadata inputs and files are completely missing */
//           <div className="border border-dashed border-red-300 rounded-xl p-8 flex flex-col items-center bg-red-50/40 text-center">
//             <ShieldAlert className="h-10 w-10 text-red-500 mb-3" />
//             <h3 className="text-xs font-black uppercase tracking-wider text-red-900 mb-1">
//               Missing Profile Records
//             </h3>
//             <p className="text-[11px] font-medium text-slate-500 max-w-sm mb-5">
//               No formal identity info fields or uploaded background documentation file has been added for this service user.
//             </p>
//             <label className="w-full max-w-xs">
//               <Input
//                 type="file"
//                 className="hidden"
//                 onChange={(e) => handleFileUpload(e, "about_file")}
//               />
//               <div className="bg-black text-white text-[10px] font-black py-3 rounded-lg 
//               text-center cursor-pointer hover:bg-white hover:text-black transition-colors shadow-sm">
//                 UPLOAD ABOUT FILE NOW
//               </div>
//             </label>
//           </div>
//         )}

        
//     </Card>

//   );
// }










"use client";

import React from 'react';
import {
  FileText,
  ExternalLink,
  Trash2,
  ShieldAlert,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// --- Helper: Panel Item Matching the Image Aesthetic ---
const ImageStylePanel = ({ label, value }) => (
  <div className="bg-[#FAF9F5] border border-[#EBE9E0] rounded-xl p-5 shadow-sm space-y-2">
    <span className="block text-[11px] font-extrabold uppercase tracking-widest text-[#4A6B5D]">
      {label}
    </span>
    <p className="text-sm font-semibold text-[#2D2D2D] leading-relaxed">
      {value || "—"}
    </p>
  </div>
);

export default function AboutMeTab({ 
  userData, 
  handleFileUpload, 
  isUploadingDoc, 
  handleDeleteItem, 
  openDocument 
}) {
  // Check if manual profile information is present in DB
  const hasProfileData = 
    userData?.dob || 
    userData?.gender || 
    userData?.ni_number || 
    userData?.contact_number || 
    userData?.email ||
    userData?.ethnic_group ||
    userData?.ethnic_origin ||
    userData?.nok_name;

  return (
    <div className="w-full space-y-4 bg-[#FFFDF9] p-2 rounded-2xl">
      
      {hasProfileData ? (
        <div className="space-y-4">
          
          {/* Personal Details Section */}
          {(userData?.dob || userData?.gender || userData?.ni_number || userData?.contact_number || userData?.email || userData?.ethnic_group || userData?.ethnic_origin) && (
            <div className="space-y-4">
              {userData?.dob && <ImageStylePanel label="Date of Birth" value={userData.dob} />}
              {userData?.gender && <ImageStylePanel label="Gender" value={userData.gender} />}
              {userData?.ni_number && <ImageStylePanel label="National Insurance Number" value={userData.ni_number} />}
              {userData?.contact_number && <ImageStylePanel label="Contact Number" value={userData.contact_number} />}
              {userData?.email && <ImageStylePanel label="Email Address" value={userData.email} />}
              {userData?.ethnic_group && <ImageStylePanel label="Ethnic Origin Group" value={userData.ethnic_group} />}
              {userData?.ethnic_origin && <ImageStylePanel label="Ethnic Origin Country" value={userData.ethnic_origin} />}
            </div>
          )}
          
          {/* Next of Kin Profile Information Section */}
          {userData?.nok_name && (
            <div className="space-y-4 pt-2">
              <ImageStylePanel label="Next of Kin Name" value={userData.nok_name} />
              {userData?.nok_relationship && <ImageStylePanel label="Next of Kin Relationship" value={userData.nok_relationship} />}
              {userData?.nok_phone && <ImageStylePanel label="Next of Kin Emergency Phone" value={userData.nok_phone} />}
              {userData?.nok_email && <ImageStylePanel label="Next of Kin Email Address" value={userData.nok_email} />}
              {userData?.nok_address && <ImageStylePanel label="Next of Kin Postal Address" value={userData.nok_address} />}
            </div>
          )}

        </div>
      ) : userData?.about_file_url ? (
        /* Fallback Document Module Display */
        <Card className="border border-[#EBE9E0] bg-[#FAF9F5] shadow-sm rounded-xl">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4">
              <div className="space-y-1">
                <span className="block text-[11px] font-extrabold uppercase tracking-widest text-[#4A6B5D]">
                  About Me Documentation
                </span>
                <p className="text-xs text-slate-500 font-medium italic">
                  Primary record for service user intake and background.
                </p>
              </div>
              <div className="flex gap-2 w-full">
                <Button
                  className="flex-1 bg-black hover:bg-stone-800 text-white font-bold text-xs py-5 rounded-lg"
                  onClick={() => openDocument(userData.about_file_url)}
                >
                  <ExternalLink className="mr-2 h-4 w-4" /> VIEW ABOUT
                </Button>
                <Button
                  variant="destructive"
                  className="px-4 rounded-lg"
                  onClick={() => handleDeleteItem("about_file_url")}
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Missing Profile Module Display */
        <div className="border border-dashed border-red-200 rounded-xl p-8 flex flex-col items-center bg-red-50/20 text-center">
          <ShieldAlert className="h-9 w-9 text-red-500 mb-3" />
          <h3 className="text-xs font-black uppercase tracking-wider text-red-900 mb-1">
            Missing Profile Records
          </h3>
          <p className="text-[11px] font-medium text-slate-500 max-w-sm mb-5">
            No formal identity info fields or uploaded background documentation file has been added for this service user.
          </p>
          <label className="w-full max-w-xs">
            <Input
              type="file"
              className="hidden"
              disabled={isUploadingDoc}
              onChange={(e) => handleFileUpload(e, "about_file")}
            />
            <div className="bg-black text-white text-[10px] font-black py-3 rounded-lg text-center cursor-pointer hover:bg-stone-800 transition-colors shadow-sm tracking-wider uppercase">
              {isUploadingDoc ? "Uploading..." : "Upload About File Now"}
            </div>
          </label>
        </div>
      )}
      
    </div>
  );
}