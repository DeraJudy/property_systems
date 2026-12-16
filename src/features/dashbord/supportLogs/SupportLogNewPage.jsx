// "use client";

// import React, { useState, useEffect } from "react";
// import { useRouter, useParams } from "next/navigation";
// import { supabase } from "@/lib/supabase"; // Adjust path to your supabase client
// import { motion, AnimatePresence } from "framer-motion";
// import { toast } from "sonner";
// import {
//   ArrowLeft,
//   FileText,
//   UserCircle,
//   Paperclip,
//   Loader2,
// } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Checkbox } from "@/components/ui/checkbox";
// import { usePermissions } from "@/context/PermissionsContext";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

// // Framer Motion variants
// const container = {
//   hidden: { opacity: 0 },
//   show: { opacity: 1, transition: { staggerChildren: 0.1 } },
// };
// const item = {
//   hidden: { opacity: 0, y: 20 },
//   show: { opacity: 1, y: 0 },
// };

// const SupportLogNewPage = () => {
//   const router = useRouter();
//   const { id } = useParams(); // Assuming the Service User ID comes from the URL
//   const { hasPermission, loading: permissionsLoading } = usePermissions();

//   const [loading, setLoading] = useState(false);
//   const [fetchingUser, setFetchingUser] = useState(true);
//   const [serviceUserName, setServiceUserName] = useState("");
//   const [showFollowUpDate, setShowFollowUpDate] = useState(false);
//   const [selectedFile, setSelectedFile] = useState(null);

//   // Static list of support workers
//   const supportWorkers = [
//     "Amna",
//     "Omar",
//     "Megan",
//     "Adnan",
//     "Abdul",
//     "Jamie",
//     "Jermaine",
//     "Zivile",
//     "Lukhmann Ali",
//     "Mikee",
//     "Marie McGill",
//     "Annar",
//     "Fiona",
//     "Joy",
//     "Monica",
//   ];

//   const [formData, setFormData] = useState({
//     service_user_id: id,
//     service_user_name: "",
//     support_worker_id: "",
//     support_worker_name: "",
//     session_type: "",
//     session_mode: "",
//     session_date: new Date().toISOString().split("T")[0],
//     // session_time: "",
//     duration: "",
//     notes: "",
//     follow_up_date: null,
//     file_path: null, // Critical for future deletion
//     file_url: null,
//   });

//   useEffect(() => {
//     if (!permissionsLoading && !hasPermission("support_logs.create")) {
//       toast.error("You do not have permission to create support logs.");
//       router.replace("/support-logs");
//     }
//   }, [permissionsLoading, hasPermission, router]);

//   useEffect(() => {
//     if (!permissionsLoading && hasPermission("support_logs.create"))
//       getInitialData();
//   }, [id, permissionsLoading, hasPermission]);

//   const getInitialData = async () => {
//     try {
//       // 1. Get Logged in Worker Info
//       const {
//         data: { user },
//         error: authError,
//       } = await supabase.auth.getUser();
//       if (authError || !user) {
//         toast.error("Session expired. Please login again.");
//         return;
//       }

//       const rawName = user.user_metadata?.full_name || user.email.split("@")[0];

//       // 2. Get Service User Details from service_user_intake (as per your image)
//       const { data: serviceUser, error: sError } = await supabase
//         .from("service_user_intake")
//         .select("service_user_name, organisation_id")
//         .eq("id", id)
//         .single();

//       if (sError) throw sError;

//       if (serviceUser) {
//         setServiceUserName(serviceUser.service_user_name);
//         setFormData((prev) => ({
//           ...prev,
//           service_user_name: serviceUser.service_user_name,
//           support_worker_name: rawName,
//           support_worker_id: user.id,
//         }));
//       }
//     } catch (err) {
//       console.error("Initialization error:", err);
//       toast.error("Could not load user data");
//     } finally {
//       setFetchingUser(false);
//     }
//   };

//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       const fileExt = file.name.split(".").pop();
//       const allowed = ["pdf", "doc", "docx"];
//       if (!allowed.includes(fileExt.toLowerCase())) {
//         toast.error("Invalid file type. Please upload PDF or Word docs.");
//         return;
//       }
//       setSelectedFile(file);
//     }
//   };

//   const generateDurations = () => {
//     const times = [];
//     for (let i = 15; i <= 240; i += 15) {
//       const hrs = Math.floor(i / 60);
//       const mins = i % 60;
//       times.push(
//         `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`,
//       );
//     }
//     return times;
//   };

//   const handleSave = async () => {
//     if (!hasPermission("support_logs.create")) {
//       toast.error("You do not have permission to create support logs.");
//       return;
//     }
//     setLoading(true);
//     try {
//       let uploadedFilePath = null;
//       let publicUrl = null;

//       // 1. Handle File Upload if file exists
//       if (selectedFile) {
//         const fileExt = selectedFile.name.split(".").pop();
//         const fileName = `${id}/${Math.random()}.${fileExt}`; // Organized by service user folder
//         const filePath = `${fileName}`;

//         const { error: uploadError } = await supabase.storage
//           .from("support_documents")
//           .upload(filePath, selectedFile);

//         if (uploadError) throw uploadError;

//         uploadedFilePath = filePath;
//         const { data: urlData } = supabase.storage
//           .from("support_documents")
//           .getPublicUrl(filePath);
//         publicUrl = urlData.publicUrl;
//       }

//       // 2. Save to support_logs table
//       const { error: insertError } = await supabase
//         .from("support_logs")
//         .insert([
//           {
//             ...formData,
//             file_path: uploadedFilePath, // Storing this makes deletion easy!
//             file_url: publicUrl,
//             created_at: new Date(),
//           },
//         ]);

//       if (insertError) throw insertError;

//       toast.success("Support log saved successfully");
//       router.back();
//     } catch (error) {
//       console.error("Save error:", error);
//       toast.error(error.message || "Failed to save log");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <motion.div
//       variants={container}
//       initial="hidden"
//       animate="show"
//       className="space-y-6 max-w-3xl p-4 mx-auto"
//     >
//       <motion.div variants={item} className="flex items-center gap-4">
//         <Button variant="ghost" size="icon" onClick={() => router.back()}>
//           <ArrowLeft className="h-4 w-4" />
//         </Button>
//         <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
//           <FileText className="h-5 w-5 text-accent-foreground" />
//         </div>
//         <div>
//           <h1 className="text-2xl font-bold text-foreground">
//             New Support Log
//           </h1>
//           <p className="text-sm text-muted-foreground">
//             Record a support session
//           </p>
//         </div>
//       </motion.div>

//       <motion.div variants={item}>
//         <Card className="shadow-card p-6 space-y-6">
//           <div className="grid gap-4 sm:grid-cols-2">
//             <div>
//               <Label>Service User</Label>
//               <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-muted rounded-md border border-input text-sm font-semibold text-black">
//                 <UserCircle className="w-4 h-4" />{" "}
//                 {fetchingUser ? "Loading..." : serviceUserName}
//               </div>
//             </div>

//             <div>
//               <Label>Support Worker</Label>
//               <Select
//                 onValueChange={(val) =>
//                   setFormData({ ...formData, support_worker_name: val })
//                 }
//               >
//                 <SelectTrigger className="mt-1">
//                   <SelectValue placeholder="Select worker" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {supportWorkers.map((worker) => (
//                     <SelectItem key={worker} value={worker}>
//                       {worker}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>

//             <div>
//               <Label>Session Type</Label>
//               <Select
//                 onValueChange={(val) =>
//                   setFormData({ ...formData, session_type: val })
//                 }
//               >
//                 <SelectTrigger className="mt-1">
//                   <SelectValue placeholder="Select type" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="appointment">Appointment</SelectItem>
//                   <SelectItem value="1to1">1:1 Session</SelectItem>
//                   <SelectItem value="welfare">Welfare Check</SelectItem>
//                   <SelectItem value="support">Support</SelectItem>
//                   <SelectItem value="general">General</SelectItem>
//                   <SelectItem value="room-check">Room Check</SelectItem>
//                   <SelectItem value="hb">HB</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div>
//               <Label>Mode of Support</Label>
//               <Select
//                 onValueChange={(val) =>
//                   setFormData({ ...formData, session_mode: val })
//                 }
//               >
//                 <SelectTrigger className="mt-1">
//                   <SelectValue placeholder="Select mode" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="in-person">In-Person</SelectItem>
//                   <SelectItem value="phone">By Phone</SelectItem>
//                   <SelectItem value="email">Email</SelectItem>
//                   <SelectItem value="text">Text Message</SelectItem>
//                   <SelectItem value="post">By Post</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>

//             <div>
//               <Label>Session Date</Label>
//               <Input
//                 className="mt-1"
//                 type="date"
//                 value={formData.session_date}
//                 onChange={(e) =>
//                   setFormData({ ...formData, session_date: e.target.value })
//                 }
//               />
//             </div>

//             <div>
//               <Label>Duration (HH:MM)</Label>
//               <Select
//                 onValueChange={(val) =>
//                   setFormData({ ...formData, duration: val })
//                 }
//               >
//                 <SelectTrigger className="mt-1">
//                   <SelectValue placeholder="Select duration" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {generateDurations().map((time) => (
//                     <SelectItem key={time} value={time}>
//                       {time}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="flex flex-col justify-end pb-1">
//               <div className="flex items-center gap-2">
//                 <Checkbox
//                   id="followup"
//                   onCheckedChange={(checked) => setShowFollowUpDate(checked)}
//                 />
//                 <Label
//                   htmlFor="followup"
//                   className="text-sm cursor-pointer font-medium"
//                 >
//                   Follow-up required
//                 </Label>
//               </div>
//             </div>

//             <AnimatePresence>
//               {showFollowUpDate && (
//                 <motion.div
//                   initial={{ opacity: 0, height: 0 }}
//                   animate={{ opacity: 1, height: "auto" }}
//                   exit={{ opacity: 0, height: 0 }}
//                   className="sm:col-span-2"
//                 >
//                   <div className="pt-2">
//                     <Label className="text-foreground font-medium">
//                       Follow-up date
//                     </Label>
//                     <Input
//                       className="mt-1 border-border focus:ring-ring"
//                       type="date"
//                       onChange={(e) =>
//                         setFormData({
//                           ...formData,
//                           follow_up_date: e.target.value,
//                         })
//                       }
//                     />
//                   </div>
//                 </motion.div>
//               )}
//             </AnimatePresence>
//           </div>

//           <div>
//             <Label>Session Notes</Label>
//             <Textarea
//               className="mt-1"
//               rows={5}
//               placeholder="Record session details..."
//               onChange={(e) =>
//                 setFormData({ ...formData, notes: e.target.value })
//               }
//             />
//           </div>

//           <div>
//             <Label>Attachments (PDF, DOC, DOCX only)</Label>
//             <div className="mt-1 relative">
//               <input
//                 type="file"
//                 accept=".pdf,.doc,.docx"
//                 onChange={handleFileChange}
//                 className="hidden"
//                 id="file-upload"
//               />
//               <label
//                 htmlFor="file-upload"
//                 className="flex items-center gap-2 rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground cursor-pointer hover:bg-accent/30 transition-colors"
//               >
//                 <Paperclip className="h-4 w-4" />
//                 {selectedFile ? selectedFile.name : "Click to upload document"}
//               </label>
//             </div>
//           </div>

//           <div className="flex gap-3 pt-2">
//             <Button
//               onClick={handleSave}
//               disabled={loading}
//               className="bg-black hover:bg-[#1f6b4a] text-white"
//             >
//               {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
//               Save Log
//             </Button>
//             <Button variant="outline" onClick={() => router.back()}>
//               Cancel
//             </Button>
//           </div>
//         </Card>
//       </motion.div>
//     </motion.div>
//   );
// };

// export default SupportLogNewPage;


















"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase"; // Adjust path to your supabase client
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  FileText,
  UserCircle,
  Paperclip,
  Loader2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { usePermissions } from "@/context/PermissionsContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Framer Motion variants
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const SupportLogNewPage = () => {
  const router = useRouter();
  const { id } = useParams(); // Assuming the Service User ID comes from the URL
  const { hasPermission, loading: permissionsLoading } = usePermissions();

  const [loading, setLoading] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(true);
  const [serviceUserName, setServiceUserName] = useState("");
  const [showFollowUpDate, setShowFollowUpDate] = useState(false);
  
  const [selectedFiles, setSelectedFiles] = useState([]);

  // Static list of support workers
  const supportWorkers = [
    "Amna",
    "Omar",
    "Megan",
    "Adnan",
    "Abdul",
    "Jamie",
    "Jermaine",
    "Zivile",
    "Lukhmann Ali",
    "Mikee",
    "Marie McGill",
    "Annar",
    "Fiona",
    "Joy",
    "Monica",
  ];

  const [formData, setFormData] = useState({
    service_user_id: id,
    service_user_name: "",
    support_worker_id: "",
    support_worker_name: "",
    session_type: "",
    session_mode: "",
    session_date: new Date().toISOString().split("T")[0],
    duration: "",
    notes: "",
    follow_up_date: null,
    file_paths: [],
    file_urls: [],
  });

  useEffect(() => {
    if (!permissionsLoading && !hasPermission("support_logs.create")) {
      toast.error("You do not have permission to create support logs.");
      router.replace("/support-logs");
    }
  }, [permissionsLoading, hasPermission, router]);

  useEffect(() => {
    if (!permissionsLoading && hasPermission("support_logs.create"))
      getInitialData();
  }, [id, permissionsLoading, hasPermission]);

  const getInitialData = async () => {
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) {
        toast.error("Session expired. Please login again.");
        return;
      }

      const rawName = user.user_metadata?.full_name || user.email.split("@")[0];

      const { data: serviceUser, error: sError } = await supabase
        .from("service_user_intake")
        .select("service_user_name, organisation_id")
        .eq("id", id)
        .single();

      if (sError) throw sError;

      if (serviceUser) {
        setServiceUserName(serviceUser.service_user_name);
        setFormData((prev) => ({
          ...prev,
          service_user_name: serviceUser.service_user_name,
          support_worker_name: rawName,
          support_worker_id: user.id,
        }));
      }
    } catch (err) {
      console.error("Initialization error:", err);
      toast.error("Could not load user data");
    } finally {
      setFetchingUser(false);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    // Removed type restriction check — all file types are now allowed
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeFile = (indexToRemove) => {
    setSelectedFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const generateDurations = () => {
    const times = [];
    for (let i = 15; i <= 240; i += 15) {
      const hrs = Math.floor(i / 60);
      const mins = i % 60;
      times.push(
        `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`,
      );
    }
    return times;
  };

  const handleSave = async () => {
    if (!hasPermission("support_logs.create")) {
      toast.error("You do not have permission to create support logs.");
      return;
    }
    setLoading(true);
    try {
      const uploadedFilePaths = [];
      const publicUrls = [];

      // 1. Loop and upload each selected file
      for (const file of selectedFiles) {
        const fileExt = file.name.split(".").pop();
        // Keep the real file name (made safe for storage) so it shows in Regwell and emails.
        const safeName =
          file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || `file.${fileExt}`;
        const fileName = `${id}/${Date.now()}_${safeName}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("support_documents")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        uploadedFilePaths.push(filePath);
        
        const { data: urlData } = supabase.storage
          .from("support_documents")
          .getPublicUrl(filePath);
          
        publicUrls.push(urlData.publicUrl);
      }

      // 2. Save to support_logs table with array values
      const { error: insertError } = await supabase
        .from("support_logs")
        .insert([
          {
            ...formData,
            file_paths: uploadedFilePaths,
            file_urls: publicUrls,
            created_at: new Date(),
          },
        ]);

      if (insertError) throw insertError;

      toast.success("Support log saved successfully");
      router.back();
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.message || "Failed to save log");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-3xl p-4 mx-auto"
    >
      <motion.div variants={item} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
          <FileText className="h-5 w-5 text-accent-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            New Support Log
          </h1>
          <p className="text-sm text-muted-foreground">
            Record a support session
          </p>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Card className="shadow-card p-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Service User</Label>
              <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-muted rounded-md border border-input text-sm font-semibold text-black">
                <UserCircle className="w-4 h-4" />{" "}
                {fetchingUser ? "Loading..." : serviceUserName}
              </div>
            </div>

            <div>
              <Label>Support Worker</Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, support_worker_name: val })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select worker" />
                </SelectTrigger>
                <SelectContent>
                  {supportWorkers.map((worker) => (
                    <SelectItem key={worker} value={worker}>
                      {worker}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Session Type</Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, session_type: val })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="appointment">Appointment</SelectItem>
                  <SelectItem value="1to1">1:1 Session</SelectItem>
                  <SelectItem value="welfare">Welfare Check</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="room-check">Room Check</SelectItem>
                  <SelectItem value="hb">HB</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Mode of Support</Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, session_mode: val })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in-person">In-Person</SelectItem>
                  <SelectItem value="phone">By Phone</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                  <SelectItem value="text">Text Message</SelectItem>
                  <SelectItem value="post">By Post</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Session Date</Label>
              <Input
                className="mt-1"
                type="date"
                value={formData.session_date}
                onChange={(e) =>
                  setFormData({ ...formData, session_date: e.target.value })
                }
              />
            </div>

            <div>
              <Label>Duration (HH:MM)</Label>
              <Select
                onValueChange={(val) =>
                  setFormData({ ...formData, duration: val })
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  {generateDurations().map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col justify-end pb-1">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="followup"
                  onCheckedChange={(checked) => setShowFollowUpDate(checked)}
                />
                <Label
                  htmlFor="followup"
                  className="text-sm cursor-pointer font-medium"
                >
                  Follow-up required
                </Label>
              </div>
            </div>

            <AnimatePresence>
              {showFollowUpDate && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="sm:col-span-2"
                >
                  <div className="pt-2">
                    <Label className="text-foreground font-medium">
                      Follow-up date
                    </Label>
                    <Input
                      className="mt-1 border-border focus:ring-ring"
                      type="date"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          follow_up_date: e.target.value,
                        })
                      }
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <Label>Session Notes</Label>
            <Textarea
              className="mt-1"
              rows={5}
              placeholder="Record session details..."
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
            />
          </div>

          <div>
            <Label>Attachments (Multiple files allowed)</Label>
            <div className="mt-1 relative">
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
                className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground cursor-pointer hover:bg-accent/30 transition-colors"
              >
                <Paperclip className="h-4 w-4" />
                Click to upload documents
              </label>
            </div>

            {/* Selected Files List Preview */}
            {selectedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  Selected Files ({selectedFiles.length}):
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-md text-xs border"
                    >
                      <span className="max-w-50 truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(idx)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleSave}
              disabled={loading}
              className="bg-black hover:bg-[#1f6b4a] text-white"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Save Log
            </Button>
            <Button variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default SupportLogNewPage;