"use client";


// import React, { useState, useEffect } from "react";
// import {
//   Plus,
//   Trash2,
//   FileText,
//   Loader2,
//   Save,
//   User,
//   CheckCircle2,
//   Youtube,
//   Instagram,
//   Music2,
//   ArrowLeft,
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
import { usePermissions } from "@/context/PermissionsContext";
// import { toast } from "sonner";
// import { useRouter, useParams } from "next/navigation";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

// const supabase = createClient();

// const DocumentSection = ({
//   title,
//   field,
//   icon: Icon,
//   formData,
//   addListEntry,
//   updateListField,
//   removeListEntry,
//   uploadingFields,
//   handleFileUpload,
// }) => (
//   <Card className="bg-[#FFFDD0] border-black/10 shadow-sm mb-6">
//     <CardHeader className="border-b border-black/5 flex flex-row items-center justify-between">
//       <CardTitle className="text-black text-lg flex items-center gap-2 font-black uppercase tracking-widest">
//         <Icon className="h-5 w-5" /> {title}
//       </CardTitle>
//       <Button
//         variant="outline"
//         size="sm"
//         onClick={() => addListEntry(field)}
//         className="border-black text-black hover:bg-black hover:text-white transition-all font-bold"
//       >
//         <Plus className="h-4 w-4 mr-1" /> Add
//       </Button>
//     </CardHeader>
//     <CardContent className="space-y-4 pt-6">
//       {formData[field]?.map((item, index) => (
//         <div
//           key={item.id || index}
//           className="flex gap-4 items-end bg-[#FFFDD0] p-4 border border-black/5 rounded-xl shadow-sm"
//         >
//           <div className="flex-2 space-y-2">
//             <Label className="text-[10px] font-black uppercase text-black/50 tracking-tighter">
//               Document Title / Description
//             </Label>
//             <Input
//               value={item.name}
//               onChange={(e) =>
//                 updateListField(field, index, "name", e.target.value)
//               }
//               placeholder="Enter document details here..."
//               className="bg-white border-black/10 focus:ring-black w-full"
//             />
//           </div>
//           <div className="flex-1 space-y-2">
//             <Label className="text-[10px] font-black uppercase text-black/50 flex justify-between">
//               File
//               {item.url && (
//                 <span className="text-black flex items-center gap-1">
//                   <CheckCircle2 size={12} /> Attached
//                 </span>
//               )}
//             </Label>
//             <Input
//               type="file"
//               onChange={(e) => handleFileUpload(e, field, index)}
//               disabled={uploadingFields[`${field}-${index}`]}
//               className="bg-white border-black/10"
//             />
//           </div>
//           <Button
//             variant="ghost"
//             size="icon"
//             onClick={() => removeListEntry(field, index)}
//             className="text-black/40 hover:text-red-600 hover:bg-red-50 mb-1"
//           >
//             {uploadingFields[`${field}-${index}`] ? (
//               <Loader2 className="animate-spin" />
//             ) : (
//               <Trash2 className="h-4 w-4" />
//             )}
//           </Button>
//         </div>
//       ))}
//     </CardContent>
//   </Card>
// );

// export default function EditServiceUserForm() {
//   const router = useRouter();
//   const { id } = useParams(); // Get ID from URL
//   const [loading, setLoading] = useState(false);
//   const [fetching, setFetching] = useState(true);
//   const [uploadingFields, setUploadingFields] = useState({});

//   const [formData, setFormData] = useState({
//     service_user_name: "",
//     property_name: "",
//     status: "",
//     about_file_url: "",
//     about_file_path: "",
//     profile_image_url: "", // Added
//     profile_image_path: "",
//     Independence_passport: [],
//     onboarding_documents: [],
//     additional_documents: [],
//   });

//   // Fetch existing data
//   useEffect(() => {
//     const fetchUserData = async () => {
//       try {
//         const { data, error } = await supabase
//           .from("service_user_intake")
//           .select("*")
//           .eq("id", id)
//           .single();

//         if (error) throw error;
//         if (data) {
//           setFormData({
//             ...data,
//             Independence_passport: data.Independence_passport || [],
//             onboarding_documents: data.onboarding_documents || [],
//             additional_documents: data.additional_documents || [],
//           });
//         }
//       } catch (err) {
//         toast.error("Failed to load user record");
//         router.push("/service-users");
//       } finally {
//         setFetching(false);
//       }
//     };
//     fetchUserData();
//   }, [id, router]);

//   const addListEntry = (field) => {
//     setFormData((prev) => ({
//       ...prev,
//       [field]: [
//         ...prev[field],
//         { id: crypto.randomUUID(), name: "", url: "", file_path: "" },
//       ],
//     }));
//   };

//   const updateListField = (field, index, key, value) => {
//     setFormData((prev) => {
//       const updatedList = [...prev[field]];
//       updatedList[index] = { ...updatedList[index], [key]: value };
//       return { ...prev, [field]: updatedList };
//     });
//   };

//   const removeListEntry = async (field, index) => {
//     const item = formData[field][index];
//     if (item.file_path) {
//       try {
//         const { error } = await supabase.storage
//           .from("service-user-intake-docs")
//           .remove([item.file_path]);
//         if (error) throw error;
//       } catch (err) {
//         toast.error("Failed to remove file from storage");
//         return;
//       }
//     }
//     const updatedList = formData[field].filter((_, i) => i !== index);
//     setFormData({ ...formData, [field]: updatedList });
//     toast.success("Document removed");
//   };

//   const handleFileUpload = async (e, field, index = null) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const uploadKey = index !== null ? `${field}-${index}` : field;
//     setUploadingFields((prev) => ({ ...prev, [uploadKey]: true }));

//     try {
//       const fileExt = file.name.split(".").pop();
//       const fileName =
//         index !== null ? `${field}_${index}.${fileExt}` : `${field}.${fileExt}`;

//       // PATH: always stays as /UUID/folder/file.ext
//       const filePath = `${id}/${field}/${fileName}`;

//       const { error: uploadError } = await supabase.storage
//         .from("service-user-intake-docs")
//         .upload(filePath, file, { upsert: true });

//       if (uploadError) throw uploadError;

//       const { data } = supabase.storage
//         .from("service-user-intake-docs")
//         .getPublicUrl(filePath);

//       if (index !== null) {
//         const updatedList = [...formData[field]];
//         updatedList[index] = {
//           ...updatedList[index],
//           url: data.publicUrl,
//           file_path: filePath,
//         };
//         setFormData({ ...formData, [field]: updatedList });
//       } else {
//         setFormData({
//           ...formData,
//           [`${field}_url`]: data.publicUrl,
//           [`${field}_path`]: filePath,
//         });
//       }
//       toast.success("File updated");
//     } catch (error) {
//       toast.error("Update failed");
//     } finally {
//       setUploadingFields((prev) => ({ ...prev, [uploadKey]: false }));
//     }
//   };

//   const handleSave = async () => {
//     if (!formData.service_user_name?.trim()) {
//       return toast.error("Service User Name is required.");
//     }

//     setLoading(true);
//     try {
//       // 1. Strip protected fields
//       const { id: profileId, created_at, ...payload } = formData;

//       // 2. Simple Update
//       const { error } = await supabase
//         .from("service_user_intake")
//         .update(payload)
//         .eq("id", id); // 'id' comes from useParams()

//       if (error) throw error;

//       toast.success("Profile updated successfully!");
//       router.push("/service-users");
//     } catch (err) {
//       console.error(err);
//       toast.error("Update failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (fetching) {
//     return (
//       <div className="h-screen flex items-center justify-center ">
//         <Loader2 className="animate-spin text-black" size={40} />
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen py-10 px-4">
//       <div className="max-w-4xl mx-auto">
//         <div className="mb-8 flex justify-between items-center">
//           <div>
//             <Button
//               variant="ghost"
//               onClick={() => router.back()}
//               className="mb-4 -ml-4 hover:bg-black/5"
//             >
//               <ArrowLeft className="mr-2 h-4 w-4" /> Back
//             </Button>
//             <h1 className="text-4xl font-black text-black tracking-tight">
//               Edit Intake Record
//             </h1>
//             <p className="text-black/50 font-medium">
//               Updating documentation for {formData.service_user_name}
//             </p>
//           </div>

//           <div className="flex gap-3">
//             <div className="p-3 bg-black text-white rounded-2xl">
//               <User size={24} />
//             </div>
//           </div>
//         </div>

//         <Card className="mb-6 border-black/10">
//           <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
//             <div className="space-y-4 md:col-span-2 border-b border-black/5 pb-6 mb-2">
//               <Label className="font-black uppercase tracking-widest text-[10px]">
//                 Profile Picture
//               </Label>
//               <div className="flex items-center gap-6">
//                 {/* Preview Circle */}
//                 <div className="h-24 w-24 rounded-2xl border-2 border-black/10 flex items-center justify-center overflow-hidden bg-white shadow-inner">
//                   {formData.profile_image_url ? (
//                     <img
//                       src={formData.profile_image_url}
//                       alt="Profile"
//                       className="h-full w-full object-cover"
//                     />
//                   ) : (
//                     <User className="h-10 w-10 text-black/20" />
//                   )}
//                 </div>

//                 {/* Upload Controls */}
//                 <div className="flex-1 space-y-2">
//                   <Input
//                     type="file"
//                     accept="image/*"
//                     onChange={(e) => handleFileUpload(e, "profile_image")}
//                     disabled={uploadingFields["profile_image"]}
//                     className="border-black/10 focus:ring-black h-10"
//                   />
//                   <p className="text-[10px] font-bold text-black/40 uppercase">
//                     {uploadingFields["profile_image"]
//                       ? "Uploading..."
//                       : "JPG or PNG. Max 2MB."}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase tracking-widest text-[10px]">
//                 Property
//               </Label>
//               <Select
//                 value={formData.property_name}
//                 onValueChange={(val) =>
//                   setFormData({ ...formData, property_name: val })
//                 }
//               >
//                 <SelectTrigger className="border-black/10 focus:ring-black h-12">
//                   <SelectValue placeholder="Select Property" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Malborne House">Malborne House</SelectItem>
//                   <SelectItem value="215 St Pauls">215 St Pauls</SelectItem>
//                   <SelectItem value="217-219 St Pauls">
//                     217-219 St Pauls
//                   </SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase tracking-widest text-[10px]">
//                 Status
//               </Label>
//               <Select
//                 value={formData.status}
//                 onValueChange={(val) =>
//                   setFormData({ ...formData, status: val })
//                 }
//               >
//                 <SelectTrigger className="border-black/10 focus:ring-black h-12">
//                   <SelectValue placeholder="Select Property" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Active">Active</SelectItem>
//                   <SelectItem value="Inactive">Inactive</SelectItem>
//                   <SelectItem value="Pending">Pending</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Service User Name <span className="text-red-500">*</span>
//               </Label>
//               <Input
//                 placeholder="Enter full name"
//                 value={formData.service_user_name}
//                 onChange={(e) =>
//                   setFormData({
//                     ...formData,
//                     service_user_name: e.target.value,
//                   })
//                 }
//                 className="border-black/10 focus:ring-black h-12 font-bold"
//               />
//             </div>
//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 About Me File (Primary Doc)
//               </Label>
//               <Input
//                 type="file"
//                 onChange={(e) => handleFileUpload(e, "about_file")}
//                 disabled={uploadingFields["about_file"]}
//                 className="border-black/10 focus:ring-black h-12"
//               />
//               {formData.about_file_url && (
//                 <p className="text-[10px] font-bold text-black/40">
//                   Current file is active
//                 </p>
//               )}
//             </div>
//           </CardContent>
//         </Card>

//         {/* <DocumentSection title="EET Documents" field="eet_documents" icon={FileText} {...{formData, addListEntry, updateListField, removeListEntry, uploadingFields, handleFileUpload}} /> */}
//         <DocumentSection
//           title="Onboarding Documents"
//           field="onboarding_documents"
//           icon={User}
//           {...{
//             formData,
//             addListEntry,
//             updateListField,
//             removeListEntry,
//             uploadingFields,
//             handleFileUpload,
//           }}
//         />
//         <DocumentSection
//           title="Additional Documents"
//           field="additional_documents"
//           icon={Plus}
//           {...{
//             formData,
//             addListEntry,
//             updateListField,
//             removeListEntry,
//             uploadingFields,
//             handleFileUpload,
//           }}
//         />

//         <DocumentSection
//           title="Independence Passport"
//           field="Independence_passport"
//           icon={Plus}
//           {...{
//             formData,
//             addListEntry,
//             updateListField,
//             removeListEntry,
//             uploadingFields,
//             handleFileUpload,
//           }}
//         />

//         <div className="mt-10 pt-8 border-t border-black/10 flex justify-center">
//           <Button
//             onClick={handleSave}
//             disabled={loading}
//             className="bg-black text-[#fdfbf7] hover:bg-black/80 px-16 py-7 text-lg rounded-2xl shadow-xl transition-all font-black uppercase tracking-widest"
//           >
//             {loading ? (
//               <Loader2 className="animate-spin mr-2" />
//             ) : (
//               <Save className="mr-2 h-5 w-5" />
//             )}
//             Save Changes
//           </Button>
//         </div>
//       </div>
//     </div>
//   );
// }

// "use client";

// import React, { useState, useEffect } from "react";
// import {
//   Plus,
//   Trash2,
//   FileText,
//   Loader2,
//   Save,
//   User,
//   CheckCircle2,
//   Youtube,
//   Instagram,
//   Music2,
//   ArrowLeft,
//   Users,
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { toast } from "sonner";
// import { useRouter, useParams } from "next/navigation";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

// const supabase = createClient();

// const AFRICAN_COUNTRIES = [
//   "Nigeria",
//   "Ghana",
//   "Kenya",
//   "Ethiopia",
//   "South Africa",
//   "Uganda",
//   "Other African",
// ];
// const ASIAN_COUNTRIES = [
//   "India",
//   "Pakistan",
//   "Bangladesh",
//   "China",
//   "Philippines",
//   "Vietnam",
//   "Other Asian",
// ];
// const CARIBBEAN_COUNTRIES = [
//   "Jamaica",
//   "Trinidad and Tobago",
//   "Barbados",
//   "Grenada",
//   "St Lucia",
//   "Other Caribbean",
// ];

// const DocumentSection = ({
//   title,
//   field,
//   icon: Icon,
//   formData,
//   addListEntry,
//   updateListField,
//   removeListEntry,
//   uploadingFields,
//   handleFileUpload,
// }) => (
//   <Card className="bg-[#FFFDD0] border-black/10 shadow-sm mb-6">
//     <CardHeader className="border-b border-black/5 flex flex-row items-center justify-between">
//       <CardTitle className="text-black text-lg flex items-center gap-2 font-black uppercase tracking-widest">
//         <Icon className="h-5 w-5" /> {title}
//       </CardTitle>
//       <Button
//         variant="outline"
//         size="sm"
//         onClick={() => addListEntry(field)}
//         className="border-black text-black hover:bg-black hover:text-white transition-all font-bold"
//       >
//         <Plus className="h-4 w-4 mr-1" /> Add
//       </Button>
//     </CardHeader>
//     <CardContent className="space-y-4 pt-6">
//       {formData[field]?.map((item, index) => (
//         <div
//           key={item.id || index}
//           className="flex gap-4 items-end bg-[#FFFDD0] p-4 border border-black/5 rounded-xl shadow-sm"
//         >
//           <div className="flex-2 space-y-2">
//             <Label className="text-[10px] font-black uppercase text-black/50 tracking-tighter">
//               Document Title / Description
//             </Label>
//             <Input
//               value={item.name}
//               onChange={(e) =>
//                 updateListField(field, index, "name", e.target.value)
//               }
//               placeholder="Enter document details here..."
//               className="bg-white border-black/10 focus:ring-black w-full"
//             />
//           </div>
//           <div className="flex-1 space-y-2">
//             <Label className="text-[10px] font-black uppercase text-black/50 flex justify-between">
//               File
//               {item.url && (
//                 <span className="text-black flex items-center gap-1">
//                   <CheckCircle2 size={12} /> Attached
//                 </span>
//               )}
//             </Label>
//             <Input
//               type="file"
//               onChange={(e) => handleFileUpload(e, field, index)}
//               disabled={uploadingFields[`${field}-${index}`]}
//               className="bg-white border-black/10"
//             />
//           </div>
//           <Button
//             variant="ghost"
//             size="icon"
//             onClick={() => removeListEntry(field, index)}
//             className="text-black/40 hover:text-red-600 hover:bg-red-50 mb-1"
//           >
//             {uploadingFields[`${field}-${index}`] ? (
//               <Loader2 className="animate-spin" />
//             ) : (
//               <Trash2 className="h-4 w-4" />
//             )}
//           </Button>
//         </div>
//       ))}
//     </CardContent>
//   </Card>
// );

// export default function EditServiceUserForm() {
//   const router = useRouter();
//   const { id } = useParams();
//   const [loading, setLoading] = useState(false);
//   const [fetching, setFetching] = useState(true);
//   const [uploadingFields, setUploadingFields] = useState({});

//   const [formData, setFormData] = useState({
//     service_user_name: "",
//     property_name: "",
//     status: "",
//     about_file_url: "",
//     about_file_path: "",
//     profile_image_url: "",
//     profile_image_path: "",

//     // Form inputs matching state
//     ni_number: "",
//     dob: "",
//     gender: "",
//     contact_number: "",
//     email: "",
//     ethnic_group: "",
//     ethnic_origin: "",
//     nok_name: "",
//     nok_relationship: "",
//     nok_phone: "",
//     nok_email: "",
//     nok_address: "",

//     Independence_passport: [],
//     onboarding_documents: [],
//     additional_documents: [],
//   });

//   // Fetch existing data
//   useEffect(() => {
//     const fetchUserData = async () => {
//       try {
//         const { data, error } = await supabase
//           .from("service_user_intake")
//           .select("*")
//           .eq("id", id)
//           .single();

//         if (error) throw error;
//         if (data) {
//           setFormData({
//             ...data,
//             ni_number: data.ni_number || "",
//             dob: data.dob || "",
//             gender: data.gender || "",
//             contact_number: data.contact_number || "",
//             email: data.email || "",
//             ethnic_group: data.ethnic_group || "",
//             ethnic_origin: data.ethnic_origin || "",
//             nok_name: data.nok_name || "",
//             nok_relationship: data.nok_relationship || "",
//             nok_phone: data.nok_phone || "",
//             nok_email: data.nok_email || "",
//             nok_address: data.nok_address || "",
//             Independence_passport: data.Independence_passport || [],
//             onboarding_documents: data.onboarding_documents || [],
//             additional_documents: data.additional_documents || [],
//           });
//         }
//       } catch (err) {
//         toast.error("Failed to load user record");
//         router.push("/service-users");
//       } finally {
//         setFetching(false);
//       }
//     };
//     fetchUserData();
//   }, [id, router]);

//   const handleSelectChange = (field, value) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//   };

//   const getEthnicOrigins = () => {
//     switch (formData.ethnic_group) {
//       case "asian":
//       case "asian-british":
//         return ASIAN_COUNTRIES;
//       case "african":
//       case "black-british":
//         return AFRICAN_COUNTRIES;
//       case "caribbean":
//         return CARIBBEAN_COUNTRIES;
//       case "white":
//         return ["British", "Irish", "European", "Other White"];
//       case "mixed":
//         return ["Mixed White & Black", "Mixed White & Asian", "Other Mixed"];
//       default:
//         return [];
//     }
//   };

//   const addListEntry = (field) => {
//     setFormData((prev) => ({
//       ...prev,
//       [field]: [
//         ...prev[field],
//         { id: crypto.randomUUID(), name: "", url: "", file_path: "" },
//       ],
//     }));
//   };

//   const updateListField = (field, index, key, value) => {
//     setFormData((prev) => {
//       const updatedList = [...prev[field]];
//       updatedList[index] = { ...updatedList[index], [key]: value };
//       return { ...prev, [field]: updatedList };
//     });
//   };

//   const removeListEntry = async (field, index) => {
//     const item = formData[field][index];
//     if (item.file_path) {
//       try {
//         const { error } = await supabase.storage
//           .from("service-user-intake-docs")
//           .remove([item.file_path]);
//         if (error) throw error;
//       } catch (err) {
//         toast.error("Failed to remove file from storage");
//         return;
//       }
//     }
//     const updatedList = formData[field].filter((_, i) => i !== index);
//     setFormData({ ...formData, [field]: updatedList });
//     toast.success("Document removed");
//   };

//   const handleFileUpload = async (e, field, index = null) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const uploadKey = index !== null ? `${field}-${index}` : field;
//     setUploadingFields((prev) => ({ ...prev, [uploadKey]: true }));

//     try {
//       const fileExt = file.name.split(".").pop();
//       const fileName =
//         index !== null ? `${field}_${index}.${fileExt}` : `${field}.${fileExt}`;

//       const filePath = `${id}/${field}/${fileName}`;

//       const { error: uploadError } = await supabase.storage
//         .from("service-user-intake-docs")
//         .upload(filePath, file, { upsert: true });

//       if (uploadError) throw uploadError;

//       const { data } = supabase.storage
//         .from("service-user-intake-docs")
//         .getPublicUrl(filePath);

//       if (index !== null) {
//         const updatedList = [...formData[field]];
//         updatedList[index] = {
//           ...updatedList[index],
//           url: data.publicUrl,
//           file_path: filePath,
//         };
//         setFormData({ ...formData, [field]: updatedList });
//       } else {
//         setFormData({
//           ...formData,
//           [`${field}_url`]: data.publicUrl,
//           [`${field}_path`]: filePath,
//         });
//       }
//       toast.success("File updated");
//     } catch (error) {
//       toast.error("Update failed");
//     } finally {
//       setUploadingFields((prev) => ({ ...prev, [uploadKey]: false }));
//     }
//   };

//   const handleSave = async () => {
//     if (!formData.service_user_name?.trim()) {
//       return toast.error("Service User Name is required.");
//     }

//     const baseFileUploaded = !!formData.about_file_url;

//     const manualFieldsFilled = !!(
//       formData.dob &&
//       formData.gender &&
//       formData.ni_number &&
//       formData.contact_number &&
//       formData.email &&
//       formData.ethnic_group &&
//       formData.ethnic_origin &&
//       formData.nok_name &&
//       formData.nok_relationship &&
//       formData.nok_phone &&
//       formData.nok_email &&
//       formData.nok_address
//     );

//     if (!baseFileUploaded && !manualFieldsFilled) {
//       return toast.error(
//         "Validation failed: Please either fill out all of the identity form fields or upload an 'About Me File'."
//       );
//     }

//     setLoading(true);
//     try {
//       const { id: profileId, created_at, ...payload } = formData;

//       const { error } = await supabase
//         .from("service_user_intake")
//         .update(payload)
//         .eq("id", id);

//       if (error) throw error;

//       toast.success("Profile updated successfully!");
//       router.push("/service-users");
//     } catch (err) {
//       console.error(err);
//       toast.error("Update failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (fetching) {
//     return (
//       <div className="h-screen flex items-center justify-center ">
//         <Loader2 className="animate-spin text-black" size={40} />
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen py-10 px-4">
//       <div className="max-w-4xl mx-auto">
//         <div className="mb-8 flex justify-between items-center">
//           <div>
//             <Button
//               variant="ghost"
//               onClick={() => router.back()}
//               className="mb-4 -ml-4 hover:bg-black/5"
//             >
//               <ArrowLeft className="mr-2 h-4 w-4" /> Back
//             </Button>
//             <h1 className="text-4xl font-black text-black tracking-tight">
//               Edit Intake Record
//             </h1>
//             <p className="text-black/50 font-medium">
//               Updating documentation for {formData.service_user_name}
//             </p>
//           </div>

//           <div className="flex gap-3">
//             <div className="p-3 bg-black text-white rounded-2xl">
//               <User size={24} />
//             </div>
//           </div>
//         </div>

//         <Card className="mb-6 border-black/10">
//           <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
//             <div className="space-y-4 md:col-span-2 border-b border-black/5 pb-6 mb-2">
//               <Label className="font-black uppercase tracking-widest text-[10px]">
//                 Profile Picture
//               </Label>
//               <div className="flex items-center gap-6">
//                 <div className="h-24 w-24 rounded-2xl border-2 border-black/10 flex items-center justify-center overflow-hidden bg-white shadow-inner">
//                   {formData.profile_image_url ? (
//                     <img
//                       src={formData.profile_image_url}
//                       alt="Profile"
//                       className="h-full w-full object-cover"
//                     />
//                   ) : (
//                     <User className="h-10 w-10 text-black/20" />
//                   )}
//                 </div>

//                 <div className="flex-1 space-y-2">
//                   <Input
//                     type="file"
//                     accept="image/*"
//                     onChange={(e) => handleFileUpload(e, "profile_image")}
//                     disabled={uploadingFields["profile_image"]}
//                     className="border-black/10 focus:ring-black h-10"
//                   />
//                   <p className="text-[10px] font-bold text-black/40 uppercase">
//                     {uploadingFields["profile_image"]
//                       ? "Uploading..."
//                       : "JPG or PNG. Max 2MB."}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase tracking-widest text-[10px]">
//                 Property
//               </Label>
//               <Select
//                 value={formData.property_name}
//                 onValueChange={(val) =>
//                   setFormData({ ...formData, property_name: val })
//                 }
//               >
//                 <SelectTrigger className="border-black/10 focus:ring-black h-12">
//                   <SelectValue placeholder="Select Property" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Malborne House">Malborne House</SelectItem>
//                   <SelectItem value="215 St Pauls">215 St Pauls</SelectItem>
//                   <SelectItem value="217-219 St Pauls">
//                     217-219 St Pauls
//                   </SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase tracking-widest text-[10px]">
//                 Status
//               </Label>
//               <Select
//                 value={formData.status}
//                 onValueChange={(val) =>
//                   setFormData({ ...formData, status: val })
//                 }
//               >
//                 <SelectTrigger className="border-black/10 focus:ring-black h-12">
//                   <SelectValue placeholder="Select Property" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="Active">Active</SelectItem>
//                   <SelectItem value="Inactive">Inactive</SelectItem>
//                   <SelectItem value="Pending">Pending</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Service User Name <span className="text-red-500">*</span>
//               </Label>
//               <Input
//                 placeholder="Enter full name"
//                 value={formData.service_user_name}
//                 onChange={(e) =>
//                   setFormData({
//                     ...formData,
//                     service_user_name: e.target.value,
//                   })
//                 }
//                 className="border-black/10 focus:ring-black h-12 font-bold"
//               />
//             </div>
//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 About Me File (Primary Doc) {!formData.dob && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 type="file"
//                 onChange={(e) => handleFileUpload(e, "about_file")}
//                 disabled={uploadingFields["about_file"]}
//                 className="border-black/10 focus:ring-black h-12"
//               />
//               {formData.about_file_url && (
//                 <p className="text-[10px] font-bold text-[#1f6b4a]">
//                   Current file is active
//                 </p>
//               )}
//             </div>

//             {/* --- SERVICE USER PERSONAL DETAILS --- */}
//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Date of Birth {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 type="date"
//                 value={formData.dob}
//                 onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
//                 className="border-black/10 focus:ring-black h-12"
//               />
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Gender {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Select
//                 value={formData.gender}
//                 onValueChange={(val) => handleSelectChange("gender", val)}
//               >
//                 <SelectTrigger className="border-black/10 focus:ring-black h-12 bg-white">
//                   <SelectValue placeholder="Select Gender" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="male">Male</SelectItem>
//                   <SelectItem value="female">Female</SelectItem>
//                   <SelectItem value="non-binary">Non-binary</SelectItem>
//                   <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 National Insurance Number {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 placeholder="e.g. QQ 12 34 56 A"
//                 value={formData.ni_number}
//                 onChange={(e) => setFormData({ ...formData, ni_number: e.target.value.toUpperCase() })}
//                 className="border-black/10 focus:ring-black h-12 uppercase"
//               />
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Contact Number {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 type="tel"
//                 placeholder="e.g. 07123456789"
//                 value={formData.contact_number}
//                 onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
//                 className="border-black/10 focus:ring-black h-12"
//               />
//             </div>

//             <div className="space-y-2 md:col-span-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Email Address {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 type="email"
//                 placeholder="user@example.com"
//                 value={formData.email}
//                 onChange={(e) => setFormData({ ...formData, email: e.target.value })}
//                 className="border-black/10 focus:ring-black h-12"
//               />
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Ethnic Origin Group {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Select
//                 value={formData.ethnic_group}
//                 onValueChange={(val) => {
//                   handleSelectChange("ethnic_group", val);
//                   handleSelectChange("ethnic_origin", "");
//                 }}
//               >
//                 <SelectTrigger className="bg-[#e1dbd2] border-none h-12">
//                   <SelectValue placeholder="Select group" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="asian">Asian</SelectItem>
//                   <SelectItem value="asian-british">Asian British</SelectItem>
//                   <SelectItem value="african">African</SelectItem>
//                   <SelectItem value="black-british">Black British</SelectItem>
//                   <SelectItem value="caribbean">Caribbean</SelectItem>
//                   <SelectItem value="mixed">Mixed</SelectItem>
//                   <SelectItem value="white">White</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Ethnic Origin {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Select
//                 disabled={!formData.ethnic_group || getEthnicOrigins().length === 0}
//                 value={formData.ethnic_origin}
//                 onValueChange={(val) => handleSelectChange("ethnic_origin", val)}
//               >
//                 <SelectTrigger className="bg-[#e1dbd2] border-none h-12">
//                   <SelectValue placeholder={formData.ethnic_group ? "Select origin" : "Select group first"} />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {getEthnicOrigins().map((origin) => (
//                     <SelectItem key={origin} value={origin.toLowerCase()}>
//                       {origin}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//           </CardContent>
//         </Card>

//         {/* --- NEXT OF KIN CARD SECTION --- */}
//         <Card className="bg-[#FFFDD0] border-black/10 shadow-sm mb-6">
//           <CardHeader className="border-b border-black/5">
//             <CardTitle className="text-black text-lg flex items-center gap-2 font-black uppercase tracking-widest">
//               <Users className="h-5 w-5" /> Next of Kin Details
//             </CardTitle>
//           </CardHeader>
//           <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Full Name {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 placeholder="Next of kin full name"
//                 value={formData.nok_name}
//                 onChange={(e) => setFormData({ ...formData, nok_name: e.target.value })}
//                 className="bg-white border-black/10 focus:ring-black h-12"
//               />
//             </div>
//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Relationship {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 placeholder="e.g. Parent, Spouse, Sibling"
//                 value={formData.nok_relationship}
//                 onChange={(e) => setFormData({ ...formData, nok_relationship: e.target.value })}
//                 className="bg-white border-black/10 focus:ring-black h-12"
//               />
//             </div>
//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Phone Number {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 type="tel"
//                 placeholder="Emergency contact number"
//                 value={formData.nok_phone}
//                 onChange={(e) => setFormData({ ...formData, nok_phone: e.target.value })}
//                 className="bg-white border-black/10 focus:ring-black h-12"
//               />
//             </div>
//             <div className="space-y-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Email Address {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 type="email"
//                 placeholder="nok@example.com"
//                 value={formData.nok_email}
//                 onChange={(e) => setFormData({ ...formData, nok_email: e.target.value })}
//                 className="bg-white border-black/10 focus:ring-black h-12"
//               />
//             </div>
//             <div className="space-y-2 md:col-span-2">
//               <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
//                 Postal Address {!formData.about_file_url && <span className="text-red-500">*</span>}
//               </Label>
//               <Input
//                 placeholder="Full physical address"
//                 value={formData.nok_address}
//                 onChange={(e) => setFormData({ ...formData, nok_address: e.target.value })}
//                 className="bg-white border-black/10 focus:ring-black h-12"
//               />
//             </div>
//           </CardContent>
//         </Card>

//         <DocumentSection
//           title="Onboarding Documents"
//           field="onboarding_documents"
//           icon={User}
//           {...{
//             formData,
//             addListEntry,
//             updateListField,
//             removeListEntry,
//             uploadingFields,
//             handleFileUpload,
//           }}
//         />
//         <DocumentSection
//           title="Additional Documents"
//           field="additional_documents"
//           icon={Plus}
//           {...{
//             formData,
//             addListEntry,
//             updateListField,
//             removeListEntry,
//             uploadingFields,
//             handleFileUpload,
//           }}
//         />

//         <DocumentSection
//           title="Independence Passport"
//           field="Independence_passport"
//           icon={Plus}
//           {...{
//             formData,
//             addListEntry,
//             updateListField,
//             removeListEntry,
//             uploadingFields,
//             handleFileUpload,
//           }}
//         />

//         <div className="mt-10 pt-8 border-t border-black/10 flex justify-center">
//           <Button
//             onClick={handleSave}
//             disabled={loading}
//             className="bg-black text-[#fdfbf7] hover:bg-black/80 px-16 py-7 text-lg rounded-2xl shadow-xl transition-all font-black uppercase tracking-widest"
//           >
//             {loading ? (
//               <Loader2 className="animate-spin mr-2" />
//             ) : (
//               <Save className="mr-2 h-5 w-5" />
//             )}
//             Save Changes
//           </Button>
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  FileText,
  Loader2,
  Save,
  User,
  CheckCircle2,
  Youtube,
  Instagram,
  Music2,
  ArrowLeft,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const supabase = createClient();

const AFRICAN_COUNTRIES = [
  "Nigeria",
  "Ghana",
  "Kenya",
  "Ethiopia",
  "South Africa",
  "Uganda",
  "Other African",
];
const ASIAN_COUNTRIES = [
  "India",
  "Pakistan",
  "Bangladesh",
  "China",
  "Philippines",
  "Vietnam",
  "Other Asian",
];
const CARIBBEAN_COUNTRIES = [
  "Jamaica",
  "Trinidad and Tobago",
  "Barbados",
  "Grenada",
  "St Lucia",
  "Other Caribbean",
];

const DocumentSection = ({
  title,
  field,
  icon: Icon,
  formData,
  addListEntry,
  updateListField,
  removeListEntry,
  uploadingFields,
  handleFileUpload,
}) => (
  <Card className="bg-[#FFFDD0] border-black/10 shadow-sm mb-6">
    <CardHeader className="border-b border-black/5 flex flex-row items-center justify-between">
      <CardTitle className="text-black text-lg flex items-center gap-2 font-black uppercase tracking-widest">
        <Icon className="h-5 w-5" /> {title}
      </CardTitle>
      <Button
        variant="outline"
        size="sm"
        onClick={() => addListEntry(field)}
        className="border-black text-black hover:bg-black hover:text-white transition-all font-bold"
      >
        <Plus className="h-4 w-4 mr-1" /> Add
      </Button>
    </CardHeader>
    <CardContent className="space-y-4 pt-6">
      {formData[field]?.map((item, index) => (
        <div
          key={item.id || index}
          className="flex gap-4 items-end bg-[#FFFDD0] p-4 border border-black/5 rounded-xl shadow-sm"
        >
          <div className="flex-2 space-y-2">
            <Label className="text-[10px] font-black uppercase text-black/50 tracking-tighter">
              Document Title / Description
            </Label>
            <Input
              value={item.name}
              onChange={(e) =>
                updateListField(field, index, "name", e.target.value)
              }
              placeholder="Enter document details here..."
              className="bg-white border-black/10 focus:ring-black w-full"
            />
          </div>
          <div className="flex-1 space-y-2">
            <Label className="text-[10px] font-black uppercase text-black/50 flex justify-between">
              File
              {item.url && (
                <span className="text-black flex items-center gap-1">
                  <CheckCircle2 size={12} /> Attached
                </span>
              )}
            </Label>
            <Input
              type="file"
              onChange={(e) => handleFileUpload(e, field, index)}
              disabled={uploadingFields[`${field}-${index}`]}
              className="bg-white border-black/10"
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeListEntry(field, index)}
            className="text-black/40 hover:text-red-600 hover:bg-red-50 mb-1"
          >
            {uploadingFields[`${field}-${index}`] ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      ))}
    </CardContent>
  </Card>
);

export default function EditServiceUserForm() {
  const router = useRouter();
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [uploadingFields, setUploadingFields] = useState({});

  const [properties, setProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);
  const [organisations, setOrganisations] = useState([]);
  const [loadingOrganisations, setLoadingOrganisations] = useState(true);

  const [formData, setFormData] = useState({
    service_user_name: "",
    property_name: "",
    status: "",
    governing_body: "", // Added state field
    about_file_url: "",
    about_file_path: "",
    profile_image_url: "",
    profile_image_path: "",

    ni_number: "",
    dob: "",
    gender: "",
    contact_number: "",
    email: "",
    ethnic_group: "",
    ethnic_origin: "",
    nok_name: "",
    nok_relationship: "",
    nok_phone: "",
    nok_email: "",
    nok_address: "",

    Independence_passport: [],
    onboarding_documents: [],
    additional_documents: [],
  });

  // Fetch existing data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data, error } = await supabase
          .from("service_user_intake")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;
        if (data) {
          setFormData({
            ...data,
            governing_body: data.governing_body || "",
            ni_number: data.ni_number || "",
            dob: data.dob || "",
            gender: data.gender || "",
            contact_number: data.contact_number || "",
            email: data.email || "",
            ethnic_group: data.ethnic_group || "",
            ethnic_origin: data.ethnic_origin || "",
            nok_name: data.nok_name || "",
            nok_relationship: data.nok_relationship || "",
            nok_phone: data.nok_phone || "",
            nok_email: data.nok_email || "",
            nok_address: data.nok_address || "",
            Independence_passport: data.Independence_passport || [],
            onboarding_documents: data.onboarding_documents || [],
            additional_documents: data.additional_documents || [],
          });
        }
      } catch (err) {
        toast.error("Failed to load user record");
        router.push("/service-users");
      } finally {
        setFetching(false);
      }
    };
    fetchUserData();
  }, [id, router]);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const { data, error } = await supabase
          .from("properties") // Replace with your actual properties table name if different
          .select("id, property_name");
        if (!error && data) setProperties(data);
      } catch (err) {
        console.error("Error loading properties:", err);
      } finally {
        setLoadingProperties(false);
      }
    };
    fetchProperties();

    const fetchOrganisations = async () => {
      try {
        const { data, error } = await supabase
          .from("organisations")
          .select("id, name, status")
          .in("status", ["Active", "Onboarding"])
          .order("name", { ascending: true });
        if (error) throw error;
        setOrganisations(data || []);
      } catch (err) {
        console.error("Error loading organisations:", err);
        toast.error("Failed to load governing bodies");
      } finally {
        setLoadingOrganisations(false);
      }
    };
    fetchOrganisations();
  }, []);

  const handleSelectChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const getEthnicOrigins = () => {
    switch (formData.ethnic_group) {
      case "asian":
      case "asian-british":
        return ASIAN_COUNTRIES;
      case "african":
      case "black-british":
        return AFRICAN_COUNTRIES;
      case "caribbean":
        return CARIBBEAN_COUNTRIES;
      case "white":
        return ["British", "Irish", "European", "Other White"];
      case "mixed":
        return ["Mixed White & Black", "Mixed White & Asian", "Other Mixed"];
      default:
        return [];
    }
  };

  const addListEntry = (field) => {
    setFormData((prev) => ({
      ...prev,
      [field]: [
        ...prev[field],
        { id: crypto.randomUUID(), name: "", url: "", file_path: "" },
      ],
    }));
  };

  const updateListField = (field, index, key, value) => {
    setFormData((prev) => {
      const updatedList = [...prev[field]];
      updatedList[index] = { ...updatedList[index], [key]: value };
      return { ...prev, [field]: updatedList };
    });
  };

  const removeListEntry = async (field, index) => {
    const item = formData[field][index];
    if (item.file_path) {
      try {
        const { error } = await supabase.storage
          .from("service-user-intake-docs")
          .remove([item.file_path]);
        if (error) throw error;
      } catch (err) {
        toast.error("Failed to remove file from storage");
        return;
      }
    }
    const updatedList = formData[field].filter((_, i) => i !== index);
    setFormData({ ...formData, [field]: updatedList });
    toast.success("Document removed");
  };

  const handleFileUpload = async (e, field, index = null) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadKey = index !== null ? `${field}-${index}` : field;
    setUploadingFields((prev) => ({ ...prev, [uploadKey]: true }));

    try {
      const fileExt = file.name.split(".").pop();
      const fileName =
        index !== null ? `${field}_${index}.${fileExt}` : `${field}.${fileExt}`;

      const filePath = `${id}/${field}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("service-user-intake-docs")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("service-user-intake-docs")
        .getPublicUrl(filePath);

      if (index !== null) {
        const updatedList = [...formData[field]];
        updatedList[index] = {
          ...updatedList[index],
          url: data.publicUrl,
          file_path: filePath,
        };
        setFormData({ ...formData, [field]: updatedList });
      } else {
        setFormData({
          ...formData,
          [`${field}_url`]: data.publicUrl,
          [`${field}_path`]: filePath,
        });
      }
      toast.success("File updated");
    } catch (error) {
      toast.error("Update failed");
    } finally {
      setUploadingFields((prev) => ({ ...prev, [uploadKey]: false }));
    }
  };

  const handleSave = async () => {
    if (!hasPermission("service_users.edit")) {
      toast.error("You do not have permission to edit service users.");
      return;
    }

    // Only the Name field remains strictly compulsory
    if (!formData.service_user_name?.trim()) {
      return toast.error("Service User Name is required.");
    }

    setLoading(true);
    try {
      const { id: profileId, created_at, ...payload } = formData;

      // Clean empty strings to null for database stability (fixes the Date "" error)
      const cleanedPayload = Object.entries(payload).reduce(
        (acc, [key, value]) => {
          acc[key] = value === "" ? null : value;
          return acc;
        },
        {},
      );

      const { error } = await supabase
        .from("service_user_intake")
        .update(cleanedPayload) // send the cleaned data instead
        .eq("id", id);

      if (error) throw error;

      toast.success("Profile updated successfully!");
      router.push("/service-users");
    } catch (err) {
      // Keep logging details in case there are other mismatched columns
      console.error("Supabase Error Details:", err?.message, err?.details, err);
      toast.error(err?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="h-screen flex items-center justify-center ">
        <Loader2 className="animate-spin text-black" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <Button
              variant="ghost"
              onClick={() => router.back()}
              className="mb-4 -ml-4 hover:bg-black/5"
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <h1 className="text-4xl font-black text-black tracking-tight">
              Edit Intake Record
            </h1>
            <p className="text-black/50 font-medium">
              Updating documentation for {formData.service_user_name}
            </p>
          </div>

          <div className="flex gap-3">
            <div className="p-3 bg-black text-white rounded-2xl">
              <User size={24} />
            </div>
          </div>
        </div>

        <Card className="mb-6 border-black/10">
          <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4 md:col-span-2 border-b border-black/5 pb-6 mb-2">
              <Label className="font-black uppercase tracking-widest text-[10px]">
                Profile Picture
              </Label>
              <div className="flex items-center gap-6">
                <div className="h-24 w-24 rounded-2xl border-2 border-black/10 flex items-center justify-center overflow-hidden bg-white shadow-inner">
                  {formData.profile_image_url ? (
                    <img
                      src={formData.profile_image_url}
                      alt="Profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-10 w-10 text-black/20" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, "profile_image")}
                    disabled={uploadingFields["profile_image"]}
                    className="border-black/10 focus:ring-black h-10"
                  />
                  <p className="text-[10px] font-bold text-black/40 uppercase">
                    {uploadingFields["profile_image"]
                      ? "Uploading..."
                      : "JPG or PNG. Max 2MB."}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase tracking-widest text-[10px]">
                Assigned Property
              </Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, property_name: val })
                }
                value={formData.property_name}
                disabled={loadingProperties}
              >
                <SelectTrigger className="border-black/10 focus:ring-black h-12 bg-white w-full">
                  <SelectValue
                    placeholder={
                      loadingProperties
                        ? "Loading properties..."
                        : "Select Property"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {properties.map((property) => (
                    <SelectItem
                      key={property.id}
                      value={property.property_name}
                    >
                      {property.property_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase tracking-widest text-[10px]">
                Status
              </Label>
              <Select
                value={formData.status}
                onValueChange={(val) =>
                  setFormData({ ...formData, status: val })
                }
              >
                <SelectTrigger className="border-black/10 focus:ring-black h-12">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* --- GOVERNING BODY DROPDOWN --- */}
            <div className="space-y-2 md:col-span-2">
              <Label className="font-black uppercase tracking-widest text-[10px]">
                Governing Body
              </Label>
              <Select
                value={formData.governing_body || ""}
                onValueChange={(val) =>
                  setFormData({ ...formData, governing_body: val })
                }
                disabled={loadingOrganisations}
              >
                <SelectTrigger className="border-black/10 focus:ring-black h-12 bg-white">
                  <SelectValue placeholder={loadingOrganisations ? "Loading organisations..." : "Select Governing Body"} />
                </SelectTrigger>
                <SelectContent>
                  {organisations.map((organisation) => (
                    <SelectItem key={organisation.id} value={organisation.id}>
                      {organisation.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Service User Name <span className="text-red-500">*</span>
              </Label>
              <Input
                placeholder="Enter full name"
                value={formData.service_user_name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    service_user_name: e.target.value,
                  })
                }
                className="border-black/10 focus:ring-black h-12 font-bold"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                About Me File (Primary Doc)
              </Label>
              <Input
                type="file"
                onChange={(e) => handleFileUpload(e, "about_file")}
                disabled={uploadingFields["about_file"]}
                className="border-black/10 focus:ring-black h-12"
              />
              {formData.about_file_url && (
                <p className="text-[10px] font-bold text-[#1f6b4a]">
                  Current file is active
                </p>
              )}
            </div>

            {/* --- SERVICE USER PERSONAL DETAILS --- */}
            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Date of Birth
              </Label>
              <Input
                type="date"
                value={formData.dob}
                onChange={(e) =>
                  setFormData({ ...formData, dob: e.target.value })
                }
                className="border-black/10 focus:ring-black h-12"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Gender
              </Label>
              <Select
                value={formData.gender}
                onValueChange={(val) => handleSelectChange("gender", val)}
              >
                <SelectTrigger className="border-black/10 focus:ring-black h-12 bg-white">
                  <SelectValue placeholder="Select Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="non-binary">Non-binary</SelectItem>
                  <SelectItem value="prefer-not-to-say">
                    Prefer not to say
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                National Insurance Number
              </Label>
              <Input
                placeholder="e.g. QQ 12 34 56 A"
                value={formData.ni_number}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    ni_number: e.target.value.toUpperCase(),
                  })
                }
                className="border-black/10 focus:ring-black h-12 uppercase"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Contact Number
              </Label>
              <Input
                type="tel"
                placeholder="e.g. 07123456789"
                value={formData.contact_number}
                onChange={(e) =>
                  setFormData({ ...formData, contact_number: e.target.value })
                }
                className="border-black/10 focus:ring-black h-12"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Email Address
              </Label>
              <Input
                type="email"
                placeholder="user@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="border-black/10 focus:ring-black h-12"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Ethnic Origin Group
              </Label>
              <Select
                value={formData.ethnic_group}
                onValueChange={(val) => {
                  handleSelectChange("ethnic_group", val);
                  handleSelectChange("ethnic_origin", "");
                }}
              >
                <SelectTrigger className="bg-[#e1dbd2] border-none h-12">
                  <SelectValue placeholder="Select group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asian">Asian</SelectItem>
                  <SelectItem value="asian-british">Asian British</SelectItem>
                  <SelectItem value="african">African</SelectItem>
                  <SelectItem value="black-british">Black British</SelectItem>
                  <SelectItem value="caribbean">Caribbean</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                  <SelectItem value="white">White</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Ethnic Origin
              </Label>
              <Select
                disabled={
                  !formData.ethnic_group || getEthnicOrigins().length === 0
                }
                value={formData.ethnic_origin}
                onValueChange={(val) =>
                  handleSelectChange("ethnic_origin", val)
                }
              >
                <SelectTrigger className="bg-[#e1dbd2] border-none h-12">
                  <SelectValue
                    placeholder={
                      formData.ethnic_group
                        ? "Select origin"
                        : "Select group first"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {getEthnicOrigins().map((origin) => (
                    <SelectItem key={origin} value={origin.toLowerCase()}>
                      {origin}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* --- NEXT OF KIN CARD SECTION --- */}
        <Card className="bg-[#FFFDD0] border-black/10 shadow-sm mb-6">
          <CardHeader className="border-b border-black/5">
            <CardTitle className="text-black text-lg flex items-center gap-2 font-black uppercase tracking-widest">
              <Users className="h-5 w-5" /> Next of Kin Details
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Full Name
              </Label>
              <Input
                placeholder="Next of kin full name"
                value={formData.nok_name}
                onChange={(e) =>
                  setFormData({ ...formData, nok_name: e.target.value })
                }
                className="bg-white border-black/10 focus:ring-black h-12"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Relationship
              </Label>
              <Input
                placeholder="e.g. Parent, Spouse, Sibling"
                value={formData.nok_relationship}
                onChange={(e) =>
                  setFormData({ ...formData, nok_relationship: e.target.value })
                }
                className="bg-white border-black/10 focus:ring-black h-12"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Phone Number
              </Label>
              <Input
                type="tel"
                placeholder="Emergency contact number"
                value={formData.nok_phone}
                onChange={(e) =>
                  setFormData({ ...formData, nok_phone: e.target.value })
                }
                className="bg-white border-black/10 focus:ring-black h-12"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Email Address
              </Label>
              <Input
                type="email"
                placeholder="nok@example.com"
                value={formData.nok_email}
                onChange={(e) =>
                  setFormData({ ...formData, nok_email: e.target.value })
                }
                className="bg-white border-black/10 focus:ring-black h-12"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="font-black uppercase text-[10px] tracking-widest text-black/60">
                Postal Address
              </Label>
              <Input
                placeholder="Full physical address"
                value={formData.nok_address}
                onChange={(e) =>
                  setFormData({ ...formData, nok_address: e.target.value })
                }
                className="bg-white border-black/10 focus:ring-black h-12"
              />
            </div>
          </CardContent>
        </Card>

        <DocumentSection
          title="Onboarding Documents"
          field="onboarding_documents"
          icon={User}
          {...{
            formData,
            addListEntry,
            updateListField,
            removeListEntry,
            uploadingFields,
            handleFileUpload,
          }}
        />
        <DocumentSection
          title="Additional Documents"
          field="additional_documents"
          icon={Plus}
          {...{
            formData,
            addListEntry,
            updateListField,
            removeListEntry,
            uploadingFields,
            handleFileUpload,
          }}
        />

        <DocumentSection
          title="Independence Passport"
          field="Independence_passport"
          icon={Plus}
          {...{
            formData,
            addListEntry,
            updateListField,
            removeListEntry,
            uploadingFields,
            handleFileUpload,
          }}
        />

        <div className="mt-10 pt-8 border-t border-black/10 flex justify-center">
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-black text-[#fdfbf7] hover:bg-black/80 px-16 py-7 text-lg rounded-2xl shadow-xl transition-all font-black uppercase tracking-widest"
          >
            {loading ? (
              <Loader2 className="animate-spin mr-2" />
            ) : (
              <Save className="mr-2 h-5 w-5" />
            )}
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}
