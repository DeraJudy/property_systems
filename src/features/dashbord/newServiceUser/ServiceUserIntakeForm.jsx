// "use client";

// import React, { useState, useEffect } from "react"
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
//   ArrowLeft,
//   Music2,
//   Home,
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { toast } from "sonner";
// import { useRouter } from "next/navigation"; // 1. Import useRouter
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
//   <Card className="bg-[#fbf8f2] border-[#e1dbd2] shadow-sm mb-6">
//     <CardHeader className="border-b border-[#e1dbd2] flex flex-row items-center justify-between">
//       <CardTitle className="text-black text-lg flex items-center gap-2">
//         <Icon className="h-5 w-5" /> {title}
//       </CardTitle>
//       <Button
//         variant="outline"
//         size="sm"
//         onClick={() => addListEntry(field)}
//         className="border-[#1f6b4a] text-black"
//       >
//         <Plus className="h-4 w-4 mr-1" /> Add
//       </Button>
//     </CardHeader>
//     <CardContent className="space-y-4 pt-6">
//       {formData[field].map((item, index) => (
//         <div
//           key={item.id || index}
//           className="flex gap-4 items-end bg-white p-4 border rounded-xl shadow-sm"
//         >
//           <div className="flex-2 space-y-2">
//             <Label className="text-[10px] font-bold uppercase text-gray-500">
//               Document Title / Description
//             </Label>
//             <Input
//               value={item.name}
//               onChange={(e) =>
//                 updateListField(field, index, "name", e.target.value)
//               }
//               placeholder="Enter document details here..."
//               className="bg-gray-50 w-full"
//             />
//           </div>
//           <div className="flex-1 space-y-2">
//             <Label className="text-[10px] font-bold uppercase text-gray-500 flex justify-between">
//               File
//               {item.url && (
//                 <span className="text-emerald-600 flex items-center gap-1">
//                   <CheckCircle2 size={12} /> OK
//                 </span>
//               )}
//             </Label>
//             <Input
//               type="file"
//               onChange={(e) => handleFileUpload(e, field, index)}
//               disabled={uploadingFields[`${field}-${index}`]}
//             />
//           </div>
//           <Button
//             variant="ghost"
//             size="icon"
//             onClick={() => removeListEntry(field, index)}
//             className="text-red-500 hover:bg-red-50 mb-1"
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

// export default function ServiceUserIntakeForm() {
//   const router = useRouter(); // 2. Initialize router
//   const [loading, setLoading] = useState(false);
//   const [uploadingFields, setUploadingFields] = useState({});
//   const [properties, setProperties] = useState([]); // State to hold fetched properties
//   const [loadingProperties, setLoadingProperties] = useState(true);

//   const [tempId] = useState(crypto.randomUUID());

//   const [formData, setFormData] = useState({
//     service_user_name: "",
//     property_name: "",
//     status: "",
//     profile_image_url: "", // New field
//     profile_image_path: "",
//     about_file_url: "",
//     about_file_path: "",
//     Independence_passport : [],
//     onboarding_documents: [],
//     additional_documents: [],
//   });

//   // Fetch properties from Supabase on mount
//   useEffect(() => {
//     async function fetchProperties() {
//       try {
//         const { data, error } = await supabase
//           .from("properties")
//           .select("id, property_name") // Updated to match your schema
//           .order("property_name", { ascending: true });

//         if (error) throw error;
//         setProperties(data || []);
//       } catch (error) {
//         console.error("Error fetching properties:", error);
//         toast.error("Failed to load properties from database");
//       } finally {
//         setLoadingProperties(false);
//       }
//     }

//     fetchProperties();
//   }, []);

//   const socialLinks = [
//     {
//       icon: <Music2 className="h-5 w-5" />,
//       href: "https://tiktok.com",
//       label: "TikTok",
//     },
//     {
//       icon: <Instagram className="h-5 w-5" />,
//       href: "https://instagram.com",
//       label: "Instagram",
//     },
//     {
//       icon: <Youtube className="h-5 w-5" />,
//       href: "https://youtube.com",
//       label: "YouTube",
//     },
//   ];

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

//   // const handleFileUpload = async (e, field, index = null) => {
//   //   const file = e.target.files[0];
//   //   if (!file) return;

//   //   const uploadKey = index !== null ? `${field}-${index}` : field;
//   //   setUploadingFields(prev => ({ ...prev, [uploadKey]: true }));

//   //   try {
//   //     const fileExt = file.name.split(".").pop();
//   //     const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
//   //     const userFolder = formData.service_user_name?.trim() ? formData.service_user_name.replace(/\s+/g, '_') : "unsorted_uploads";
//   //     const filePath = `${userFolder}/${field}/${fileName}`;

//   //     const { error: uploadError } = await supabase.storage
//   //       .from("service-user-intake-docs")
//   //       .upload(filePath, file);

//   //     if (uploadError) throw uploadError;

//   //     const { data } = supabase.storage.from("service-user-intake-docs").getPublicUrl(filePath);

//   //     if (index !== null) {
//   //       const updatedList = [...formData[field]];
//   //       updatedList[index] = { ...updatedList[index], url: data.publicUrl, file_path: filePath };
//   //       setFormData({ ...formData, [field]: updatedList });
//   //     } else {
//   //       setFormData({ ...formData, [`${field}_url`]: data.publicUrl, [`${field}_path`]: filePath });
//   //     }
//   //     toast.success("File uploaded");
//   //   } catch (error) {
//   //     toast.error("Upload failed");
//   //   } finally {
//   //     setUploadingFields(prev => ({ ...prev, [uploadKey]: false }));
//   //   }
//   // };

//   // const handleSave = async () => {
//   //   if (!formData.service_user_name?.trim()) {
//   //     return toast.error("You must enter a Service User Name before saving.");
//   //   }
//   //   setLoading(true);
//   //   try {
//   //     const { error } = await supabase.from("service_user_intake").insert([formData]);
//   //     if (error) throw error;

//   //     toast.success("Record saved successfully!");

//   //     // 3. Redirect to the list page
//   //     router.push("/service-users");

//   //   } catch (err) {
//   //     toast.error("Database save failed");
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };

//   const handleFileUpload = async (e, field, index = null) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const uploadKey = index !== null ? `${field}-${index}` : field;
//     setUploadingFields((prev) => ({ ...prev, [uploadKey]: true }));

//     try {
//       const fileExt = file.name.split(".").pop();
//       // Static filename for overwriting
//       const fileName =
//         index !== null ? `${field}_${index}.${fileExt}` : `${field}.${fileExt}`;

//       // PATH: uses the generated tempId instead of the Name
//       const filePath = `${tempId}/${field}/${fileName}`;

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
//       toast.success("File uploaded to ID folder");
//     } catch (error) {
//       toast.error("Upload failed");
//     } finally {
//       setUploadingFields((prev) => ({ ...prev, [uploadKey]: false }));
//     }
//   };

//   // 3. Update handleSave to include the ID
//   const handleSave = async () => {
//     setLoading(true);
//     try {
//       // We force the database to use the SAME ID we used for the files
//       const finalData = { ...formData, id: tempId };

//       const { error } = await supabase
//         .from("service_user_intake")
//         .insert([finalData]);
//       if (error) throw error;

//       toast.success("User created with ID-linked storage!");
//       router.push("/service-users");
//     } catch (err) {
//       toast.error("Save failed");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="max-w-4xl mx-auto py-10 px-4">
//       <Button
//         variant="ghost"
//         onClick={() => router.back()}
//         className="mb-4 -ml-4 hover:bg-black/5"
//       >
//         <ArrowLeft className="mr-2 h-4 w-4" /> Back
//       </Button>

//       <div className="mb-8 flex justify-between items-center">
//         <div>
//           <h1 className="text-3xl font-bold text-black">
//             Service User Intake
//           </h1>
//           <p className="text-gray-500">Documentation Management</p>
//         </div>
//         <div className="flex gap-3">
//           {socialLinks.map((link) => (
//             <a
//               key={link.label}
//               href={link.href}
//               target="_blank"
//               rel="noopener noreferrer"
//               className="p-2 rounded-full border border-[#e1dbd2] text-black hover:bg-yellow-200 transition-colors"
//             >
//               {link.icon}
//             </a>
//           ))}
//         </div>
//       </div>

//       <Card className="mb-6 border-[#e1dbd2]">
//         <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
//           <div className="space-y-2">
//             <Label className="font-bold">
//               Service User Name <span className="text-red-500">*</span>
//             </Label>
//             <Input
//               placeholder="Enter full name"
//               value={formData.service_user_name}
//               onChange={(e) =>
//                 setFormData({ ...formData, service_user_name: e.target.value })
//               }
//               className="border-2 focus:ring-black"
//             />
//           </div>
//           <div className="space-y-2">
//             <Label className="font-bold">About File (Primary Doc)</Label>
//             <Input
//               type="file"
//               onChange={(e) => handleFileUpload(e, "about_file")}
//               disabled={uploadingFields["about_file"]}
//             />
//           </div>
//           <div className="space-y-4 md:col-span-2 border-b pb-6">
//             <Label className="font-bold">Profile Picture</Label>
//             <div className="flex items-center gap-6">
//               <div className="h-24 w-24 rounded-full border-2 border-dashed border-[#e1dbd2] flex items-center justify-center overflow-hidden bg-white">
//                 {formData.profile_image_url ? (
//                   <img
//                     src={formData.profile_image_url}
//                     alt="Preview"
//                     className="h-full w-full object-cover"
//                   />
//                 ) : (
//                   <User className="h-10 w-10 text-gray-300" />
//                 )}
//               </div>
//               <div className="flex-1">
//                 <Input
//                   type="file"
//                   accept="image/*"
//                   onChange={(e) => handleFileUpload(e, "profile_image")}
//                   disabled={uploadingFields["profile_image"]}
//                 />
//                 <p className="text-xs text-gray-500 mt-1">
//                   PNG, JPG or GIF (max. 2MB)
//                 </p>
//               </div>

//               {/* Add Property name */}
//               {/* <div className="space-y-2">
//                 <Label className="font-bold">Assigned Property</Label>
//                 <Select
//                   onValueChange={(val) =>
//                     setFormData({ ...formData, property_name: val })
//                   }
//                   value={formData.property_name}
//                 >
//                   <SelectTrigger className="border-2 focus:ring-black bg-white">
//                     <SelectValue placeholder="Select Property" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="Malborne House">
//                       Malborne House
//                     </SelectItem>
//                     <SelectItem value="215 St Pauls">215 St Pauls</SelectItem>
//                     <SelectItem value="217-219 St Pauls">
//                       217-219 St Pauls
//                     </SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div> */}

//               {/* Dynamic Property Name Select */}
// <div className="space-y-2">
//   <Label className="font-bold">Assigned Property</Label>
//   <Select
//     onValueChange={(val) =>
//       setFormData({ ...formData, property_name: val })
//     }
//     value={formData.property_name}
//     disabled={loadingProperties}
//   >
//     <SelectTrigger className="border-2 focus:ring-black bg-white min-w-[180px]">
//       <SelectValue
//         placeholder={
//           loadingProperties
//             ? "Loading properties..."
//             : "Select Property"
//         }
//       />
//     </SelectTrigger>
//     <SelectContent>
//       {properties.map((property) => (
//         <SelectItem key={property.id} value={property.property_name}>
//           {property.property_name}
//         </SelectItem>
//       ))}
//     </SelectContent>
//   </Select>
// </div>


//               <div className="space-y-2">
//                       <Label className="font-black uppercase tracking-widest text-[10px]">Status</Label>
//                       <Select 
//                         value={formData.status} 
//                         onValueChange={(val) => setFormData({...formData, status: val})}
//                       >
//                         <SelectTrigger className="border-black/10 focus:ring-black h-12">
//                           <SelectValue placeholder="Select Status" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="Active">Active</SelectItem>
//                           <SelectItem value="Inactive">Inactive</SelectItem>
//                           <SelectItem value="Pending">Pending</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>

//             </div>
//           </div>
//         </CardContent>
//       </Card>

//       {/* <DocumentSection title="EET Documents" field="eet_documents" icon={FileText} {...{formData, addListEntry, updateListField, removeListEntry, uploadingFields, handleFileUpload}} /> */}
//       <DocumentSection
//         title="Onboarding Documents"
//         field="onboarding_documents"
//         icon={User}
//         {...{
//           formData,
//           addListEntry,
//           updateListField,
//           removeListEntry,
//           uploadingFields,
//           handleFileUpload,
//         }}
//       />
//       <DocumentSection
//         title="Additional Documents"
//         field="additional_documents"
//         icon={Plus}
//         {...{
//           formData,
//           addListEntry,
//           updateListField,
//           removeListEntry,
//           uploadingFields,
//           handleFileUpload,
//         }}
//       />
//       <DocumentSection
//         title="Independence Passport"
//         field="Independence_passport"
//         icon={Plus}
//         {...{
//           formData,
//           addListEntry,
//           updateListField,
//           removeListEntry,
//           uploadingFields,
//           handleFileUpload,
//         }}
//       />

//       <div className="mt-10 pt-6 border-t border-[#e1dbd2] flex justify-center">
//         <Button
//           onClick={handleSave}
//           disabled={loading}
//           className="bg-black hover:bg-yellow-200 hover:text-black px-12 py-6 text-lg rounded-full shadow-lg"
//         >
//           {loading ? (
//             <Loader2 className="animate-spin mr-2" />
//           ) : (
//             <Save className="mr-2 h-5 w-5" />
//           )}
//           Complete & Save Intake Record
//         </Button>
//       </div>
//     </div>
//   );
// }


"use client";

import React, { useState, useEffect } from "react"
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
  ArrowLeft,
  Music2,
  Home,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
  <Card className="bg-[#fbf8f2] border-[#e1dbd2] shadow-sm mb-6">
    <CardHeader className="border-b border-[#e1dbd2] flex flex-row items-center justify-between">
      <CardTitle className="text-black text-lg flex items-center gap-2">
        <Icon className="h-5 w-5" /> {title}
      </CardTitle>
      <Button
        variant="outline"
        size="sm"
        onClick={() => addListEntry(field)}
        className="border-[#1f6b4a] text-black"
      >
        <Plus className="h-4 w-4 mr-1" /> Add
      </Button>
    </CardHeader>
    <CardContent className="space-y-4 pt-6">
      {formData[field].map((item, index) => (
        <div
          key={item.id || index}
          className="flex gap-4 items-end bg-white p-4 border rounded-xl shadow-sm"
        >
          <div className="flex-2 space-y-2">
            <Label className="text-[10px] font-bold uppercase text-gray-500">
              Document Title / Description
            </Label>
            <Input
              value={item.name}
              onChange={(e) =>
                updateListField(field, index, "name", e.target.value)
              }
              placeholder="Enter document details here..."
              className="bg-gray-50 w-full"
            />
          </div>
          <div className="flex-1 space-y-2">
            <Label className="text-[10px] font-bold uppercase text-gray-500 flex justify-between">
              File
              {item.url && (
                <span className="text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 size={12} /> OK
                </span>
              )}
            </Label>
            <Input
              type="file"
              onChange={(e) => handleFileUpload(e, field, index)}
              disabled={uploadingFields[`${field}-${index}`]}
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => removeListEntry(field, index)}
            className="text-red-500 hover:bg-red-50 mb-1"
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

export default function ServiceUserIntakeForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadingFields, setUploadingFields] = useState({});
  const [properties, setProperties] = useState([]);
  const [loadingProperties, setLoadingProperties] = useState(true);

  const [tempId] = useState(crypto.randomUUID());

  const [formData, setFormData] = useState({
    service_user_name: "",
    property_name: "",
    status: "",
    profile_image_url: "",
    profile_image_path: "",
    about_file_url: "",
    about_file_path: "",
    
    // Form Inputs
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

  useEffect(() => {
    async function fetchProperties() {
      try {
        const { data, error } = await supabase
          .from("properties")
          .select("id, property_name")
          .order("property_name", { ascending: true });

        if (error) throw error;
        setProperties(data || []);
      } catch (error) {
        console.error("Error fetching properties:", error);
        toast.error("Failed to load properties from database");
      } finally {
        setLoadingProperties(false);
      }
    }

    fetchProperties();
  }, []);

  const socialLinks = [
    {
      icon: <Music2 className="h-5 w-5" />,
      href: "https://tiktok.com",
      label: "TikTok",
    },
    {
      icon: <Instagram className="h-5 w-5" />,
      href: "https://instagram.com",
      label: "Instagram",
    },
    {
      icon: <Youtube className="h-5 w-5" />,
      href: "https://youtube.com",
      label: "YouTube",
    },
  ];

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

      const filePath = `${tempId}/${field}/${fileName}`;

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
      toast.success("File uploaded to ID folder");
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setUploadingFields((prev) => ({ ...prev, [uploadKey]: false }));
    }
  };

  const handleSave = async () => {
    if (!formData.service_user_name?.trim()) {
      return toast.error("You must enter a Service User Name before saving.");
    }

    // Check if About File is uploaded
    const baseFileUploaded = !!formData.about_file_url;

    // Check if manual fields are complete
    const manualFieldsFilled = !!(
      formData.dob &&
      formData.gender &&
      formData.ni_number &&
      formData.contact_number &&
      formData.email &&
      formData.ethnic_group &&
      formData.ethnic_origin &&
      formData.nok_name &&
      formData.nok_relationship &&
      formData.nok_phone &&
      formData.nok_email &&
      formData.nok_address
    );

    // Conditional Validation Rule: Must have About File OR fill the inputs
    if (!baseFileUploaded && !manualFieldsFilled) {
      return toast.error(
        "Validation failed: Please either fill out all of the identity form fields or upload an 'About File'."
      );
    }

    setLoading(true);
    try {
      const finalData = { ...formData, id: tempId };

      const { error } = await supabase
        .from("service_user_intake")
        .insert([finalData]);
      if (error) throw error;

      toast.success("User created with ID-linked storage!");
      router.push("/service-users");
    } catch (err) {
      toast.error("Save failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="mb-4 -ml-4 hover:bg-black/5"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-black">
            Service User Intake
          </h1>
          <p className="text-gray-500">Documentation Management</p>
        </div>
        <div className="flex gap-3">
          {socialLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full border border-[#e1dbd2] text-black hover:bg-yellow-200 transition-colors"
            >
              {link.icon}
            </a>
          ))}
        </div>
      </div>

      <Card className="mb-6 border-[#e1dbd2]">
        <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="font-bold">
              Service User Name <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="Enter full name"
              value={formData.service_user_name}
              onChange={(e) =>
                setFormData({ ...formData, service_user_name: e.target.value })
              }
              className="border-2 focus:ring-black"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-bold">
              About File (Primary Doc) {!formData.dob && <span className="text-red-500">*</span>}
            </Label>
            <Input
              type="file"
              onChange={(e) => handleFileUpload(e, "about_file")}
              disabled={uploadingFields["about_file"]}
            />
            <p className="text-[11px] text-gray-400">
              *Optional if filling out fields below completely.
            </p>
          </div>
          <div className="space-y-4 md:col-span-2 border-b pb-6">
            <Label className="font-bold">Profile Picture</Label>
            <div className="flex items-center gap-6">
              <div className="h-24 w-24 rounded-full border-2 border-dashed border-[#e1dbd2] flex items-center justify-center overflow-hidden bg-white">
                {formData.profile_image_url ? (
                  <img
                    src={formData.profile_image_url}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-10 w-10 text-gray-300" />
                )}
              </div>
              <div className="flex-1">
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "profile_image")}
                  disabled={uploadingFields["profile_image"]}
                />
                <p className="text-xs text-gray-500 mt-1">
                  PNG, JPG or GIF (max. 2MB)
                </p>
              </div>

              <div className="space-y-2">
                <Label className="font-bold">Assigned Property</Label>
                <Select
                  onValueChange={(val) =>
                    setFormData({ ...formData, property_name: val })
                  }
                  value={formData.property_name}
                  disabled={loadingProperties}
                >
                  <SelectTrigger className="border-2 focus:ring-black bg-white min-w-[180px]">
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
                      <SelectItem key={property.id} value={property.property_name}>
                        {property.property_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="font-black uppercase tracking-widest text-[10px]">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(val) => setFormData({...formData, status: val})}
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
            </div>
          </div>

          {/* --- SERVICE USER PERSONAL DETAILS --- */}
          <div className="space-y-2">
            <Label className="font-bold">
              Date of Birth {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              type="date"
              value={formData.dob}
              onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
              className="border-2 focus:ring-black"
            />
          </div>

          <div className="space-y-2">
            <Label className="font-bold">
              Gender {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Select 
              value={formData.gender} 
              onValueChange={(val) => handleSelectChange("gender", val)}
            >
              <SelectTrigger className="border-2 focus:ring-black bg-white">
                <SelectValue placeholder="Select Gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="non-binary">Non-binary</SelectItem>
                <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="font-bold">
              National Insurance Number {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              placeholder="e.g. QQ 12 34 56 A"
              value={formData.ni_number}
              onChange={(e) => setFormData({ ...formData, ni_number: e.target.value.toUpperCase() })}
              className="border-2 focus:ring-black uppercase"
            />
          </div>

          <div className="space-y-2">
            <Label className="font-bold">
              Contact Number {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              type="tel"
              placeholder="e.g. 07123456789"
              value={formData.contact_number}
              onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
              className="border-2 focus:ring-black"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label className="font-bold">
              Email Address {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              type="email"
              placeholder="user@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="border-2 focus:ring-black"
            />
          </div>

          <div className="space-y-2">
            <Label className="font-bold">
              Ethnic Origin Group {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Select
              value={formData.ethnic_group}
              onValueChange={(val) => {
                handleSelectChange("ethnic_group", val);
                handleSelectChange("ethnic_origin", "");
              }}
            >
              <SelectTrigger className="bg-[#e1dbd2] border-none">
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
            <Label className="font-bold">
              Ethnic Origin {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Select
              disabled={!formData.ethnic_group || getEthnicOrigins().length === 0}
              value={formData.ethnic_origin}
              onValueChange={(val) => handleSelectChange("ethnic_origin", val)}
            >
              <SelectTrigger className="bg-[#e1dbd2] border-none">
                <SelectValue placeholder={formData.ethnic_group ? "Select origin" : "Select group first"} />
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
      <Card className="bg-[#fbf8f2] border-[#e1dbd2] shadow-sm mb-6">
        <CardHeader className="border-b border-[#e1dbd2]">
          <CardTitle className="text-black text-lg flex items-center gap-2">
            <Users className="h-5 w-5" /> Next of Kin Details
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="font-bold">
              Full Name {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              placeholder="Next of kin full name"
              value={formData.nok_name}
              onChange={(e) => setFormData({ ...formData, nok_name: e.target.value })}
              className="bg-white border-2 focus:ring-black"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-bold">
              Relationship {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              placeholder="e.g. Parent, Spouse, Sibling"
              value={formData.nok_relationship}
              onChange={(e) => setFormData({ ...formData, nok_relationship: e.target.value })}
              className="bg-white border-2 focus:ring-black"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-bold">
              Phone Number {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              type="tel"
              placeholder="Emergency contact number"
              value={formData.nok_phone}
              onChange={(e) => setFormData({ ...formData, nok_phone: e.target.value })}
              className="bg-white border-2 focus:ring-black"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-bold">
              Email Address {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              type="email"
              placeholder="nok@example.com"
              value={formData.nok_email}
              onChange={(e) => setFormData({ ...formData, nok_email: e.target.value })}
              className="bg-white border-2 focus:ring-black"
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label className="font-bold">
              Postal Address {!formData.about_file_url && <span className="text-red-500">*</span>}
            </Label>
            <Input
              placeholder="Full physical address"
              value={formData.nok_address}
              onChange={(e) => setFormData({ ...formData, nok_address: e.target.value })}
              className="bg-white border-2 focus:ring-black"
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

      <div className="mt-10 pt-6 border-t border-[#e1dbd2] flex justify-center">
        <Button
          onClick={handleSave}
          disabled={loading}
          className="bg-black hover:bg-yellow-200 hover:text-black px-12 py-6 text-lg rounded-full shadow-lg"
        >
          {loading ? (
            <Loader2 className="animate-spin mr-2" />
          ) : (
            <Save className="mr-2 h-5 w-5" />
          )}
          Complete & Save Intake Record
        </Button>
      </div>
    </div>
  );
}