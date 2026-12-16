// "use client";

// import React, { useState, useEffect } from "react";
// import { useRouter, useParams } from "next/navigation";
// import { supabase } from "@/lib/supabase";
// import { motion, AnimatePresence } from "framer-motion";
// import { toast } from "sonner";
// import {
//   ArrowLeft,
//   FileText,
//   UserCircle,
//   Paperclip,
//   Loader2,
//   Save,
// } from "lucide-react";

// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Checkbox } from "@/components/ui/checkbox";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

// const container = {
//   hidden: { opacity: 0 },
//   show: { opacity: 1, transition: { staggerChildren: 0.1 } },
// };
// const item = {
//   hidden: { opacity: 0, y: 20 },
//   show: { opacity: 1, y: 0 },
// };

// const EditSupportLogPage = () => {
//   const router = useRouter();
//   const params = useParams();
//   const logId = params.logId || params.id; // Assuming the route is /support-logs/[logId]/edit

//   const [loading, setLoading] = useState(false);
//   const [fetching, setFetching] = useState(true);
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
//     service_user_name: "",
//     support_worker_name: "",
//     session_type: "",
//     session_mode: "",
//     session_date: "",
//     duration: "",
//     notes: "",
//     follow_up_date: null,
//     file_path: null,
//     file_url: null,
//   });

//   useEffect(() => {
//     // Only fetch if logId is actually present in the URL
//     if (logId) {
//       fetchLogData();
//     } else {
//       // If no ID, stop the loading spinner so we don't see a blank screen
//       setFetching(false);
//       toast.error("No Log ID found in URL");
//     }
//   }, [logId]);

//   const fetchLogData = async () => {
//     setFetching(true); // Ensure fetching is true when starting
//     try {
//       const { data, error } = await supabase
//         .from("support_logs")
//         .select("*")
//         .eq("id", logId)
//         .single();

//       if (error) throw error;

//       if (data) {
//         setFormData({
//           ...data,
//           // Ensure date is formatted correctly for the <input type="date" />
//           session_date: data.session_date
//             ? data.session_date.split("T")[0]
//             : "",
//           follow_up_date: data.follow_up_date
//             ? data.follow_up_date.split("T")[0]
//             : null,
//         });
//         if (data.follow_up_date) setShowFollowUpDate(true);
//       }
//     } catch (err) {
//       console.error("Fetch error:", err);
//       toast.error("Log not found or database error");
//     } finally {
//       setFetching(false); // This MUST run to hide the loading spinner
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

//   const handleUpdate = async () => {
//     setLoading(true);
//     try {
//       let uploadedFilePath = formData.file_path;
//       let publicUrl = formData.file_url;

//       // 1. Handle New File Upload
//       if (selectedFile) {
//         const fileExt = selectedFile.name.split(".").pop();
//         const fileName = `${Math.random()}.${fileExt}`;
//         const filePath = `support-logs/${fileName}`;

//         const { error: uploadError } = await supabase.storage
//           .from("support_documents") // Replace with your actual bucket name
//           .upload(filePath, selectedFile);

//         if (uploadError) throw uploadError;

//         uploadedFilePath = filePath;
//         const { data: urlData } = supabase.storage
//           .from("support_documents")
//           .getPublicUrl(filePath);

//         publicUrl = urlData.publicUrl;
//       }

//       // 2. Destructure to avoid sending DB-generated fields
//       const { id, created_at, updated_at, file_url, file_path, ...updateData } =
//         formData;

//       // 3. Update Database
//       const { error: updateError } = await supabase
//         .from("support_logs")
//         .update({
//           ...updateData,
//           file_path: uploadedFilePath, // Use the new path if uploaded, or old if not
//           file_url: publicUrl, // Use the new URL if uploaded, or old if not
//         })
//         .eq("id", logId);

//       if (updateError) throw updateError;

//       toast.success("Support log updated successfully");
//       router.back();
//     } catch (error) {
//       console.error("Full Update Error:", error);
//       toast.error(`Update failed: ${error.message}`);
//     } finally {
//       setLoading(false);
//     }
//   };

//   if (fetching) {
//     return (
//       <div className="flex h-screen items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin text-[#123d2b]" />
//       </div>
//     );
//   }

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
//             Edit Support Log
//           </h1>
//           <p className="text-sm text-muted-foreground">
//             Modify the details of this session
//           </p>
//         </div>
//       </motion.div>

//       <motion.div variants={item}>
//         <Card className="shadow-card p-6 space-y-6">
//           <div className="grid gap-4 sm:grid-cols-2">
//             <div>
//               <Label>Service User</Label>
//               <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-muted rounded-md border border-input text-sm font-semibold text-[#123d2b]">
//                 <UserCircle className="w-4 h-4" /> {formData.service_user_name}
//               </div>
//             </div>

//             <div>
//               <Label>Support Worker</Label>
//               <Select
//                 // Ensure this value is never undefined/null or Select won't show the label
//                 value={formData.support_worker_name || ""}
//                 onValueChange={(val) =>
//                   setFormData((prev) => ({ ...prev, support_worker_name: val }))
//                 }
//               >
//                 <SelectTrigger className="mt-1">
//                   <SelectValue placeholder="Select worker">
//                     {formData.support_worker_name}
//                   </SelectValue>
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
//                 value={formData.session_type}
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
//                 value={formData.session_mode}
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
//                 value={formData.duration}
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
//                   checked={showFollowUpDate}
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
//                       value={formData.follow_up_date || ""}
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
//               value={formData.notes}
//               onChange={(e) =>
//                 setFormData({ ...formData, notes: e.target.value })
//               }
//             />
//           </div>

//           <div>
//             <Label>
//               Update Attachment (Current file will be kept if empty)
//             </Label>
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
//                 {selectedFile
//                   ? selectedFile.name
//                   : formData.file_url
//                     ? "Update document"
//                     : "Click to upload document"}
//               </label>
//             </div>
//           </div>

//           <div className="flex gap-3 pt-2">
//             <Button
//               onClick={handleUpdate}
//               disabled={loading}
//               className="bg-[#123d2b] hover:bg-[#1f6b4a] text-white"
//             >
//               {loading ? (
//                 <Loader2 className="w-4 h-4 animate-spin mr-2" />
//               ) : (
//                 <Save className="w-4 h-4 mr-2" />
//               )}
//               Update Changes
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

// export default EditSupportLogPage;




























"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  FileText,
  UserCircle,
  Paperclip,
  Loader2,
  Save,
  X,
  ExternalLink,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const EditSupportLogPage = () => {
  const router = useRouter();
  const params = useParams();
  const logId = params.logId || params.id;

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [showFollowUpDate, setShowFollowUpDate] = useState(false);
  
  // State for newly selected files to upload
  const [selectedFiles, setSelectedFiles] = useState([]);
  
  // State for files already existing in the database
  const [existingFiles, setExistingFiles] = useState([]);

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
    service_user_name: "",
    support_worker_name: "",
    session_type: "",
    session_mode: "",
    session_date: "",
    duration: "",
    notes: "",
    follow_up_date: null,
    file_paths: [],
    file_urls: [],
  });

  useEffect(() => {
    if (logId) {
      fetchLogData();
    } else {
      setFetching(false);
      toast.error("No Log ID found in URL");
    }
  }, [logId]);

  const fetchLogData = async () => {
    setFetching(true);
    try {
      const { data, error } = await supabase
        .from("support_logs")
        .select("*")
        .eq("id", logId)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          ...data,
          session_date: data.session_date
            ? data.session_date.split("T")[0]
            : "",
          follow_up_date: data.follow_up_date
            ? data.follow_up_date.split("T")[0]
            : null,
          file_paths: data.file_paths || [],
          file_urls: data.file_urls || [],
        });

        // Map existing URLs and paths for easy manipulation and display
        const paths = data.file_paths || [];
        const urls = data.file_urls || [];
        const initialExisting = urls.map((url, index) => ({
          url,
          path: paths[index] || null,
          name: paths[index] ? paths[index].split("/").pop() : `Attachment ${index + 1}`,
        }));
        setExistingFiles(initialExisting);

        if (data.follow_up_date) setShowFollowUpDate(true);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Log not found or database error");
    } finally {
      setFetching(false);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    // Allow all file types — append to selected files array
    setSelectedFiles((prev) => [...prev, ...files]);
  };

  const removeSelectedFile = (indexToRemove) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const removeExistingFile = (indexToRemove) => {
    setExistingFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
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

  const handleUpdate = async () => {
    setLoading(true);
    try {
      // 1. Keep surviving existing files
      const updatedFilePaths = existingFiles.map((f) => f.path).filter(Boolean);
      const updatedPublicUrls = existingFiles.map((f) => f.url).filter(Boolean);

      // 2. Upload any new files selected by user
      for (const file of selectedFiles) {
        const fileExt = file.name.split(".").pop();
        // Keep the real file name (made safe for storage) so it shows in Regwell and emails.
        const safeName =
          file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || `file.${fileExt}`;
        const fileName = `${formData.service_user_id || "log"}/${Date.now()}_${safeName}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("support_documents")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        updatedFilePaths.push(filePath);

        const { data: urlData } = supabase.storage
          .from("support_documents")
          .getPublicUrl(filePath);

        updatedPublicUrls.push(urlData.publicUrl);
      }

      // 3. Exclude DB system fields from payload
      const { id, created_at, updated_at, file_path, file_url, file_paths, file_urls, ...updateData } = formData;

      // 4. Update Database
      const { error: updateError } = await supabase
        .from("support_logs")
        .update({
          ...updateData,
          file_paths: updatedFilePaths,
          file_urls: updatedPublicUrls,
        })
        .eq("id", logId);

      if (updateError) throw updateError;

      toast.success("Support log updated successfully");
      router.back();
    } catch (error) {
      console.error("Full Update Error:", error);
      toast.error(`Update failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#123d2b]" />
      </div>
    );
  }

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
            Edit Support Log
          </h1>
          <p className="text-sm text-muted-foreground">
            Modify the details of this session
          </p>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Card className="shadow-card p-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Service User</Label>
              <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-muted rounded-md border border-input text-sm font-semibold text-[#123d2b]">
                <UserCircle className="w-4 h-4" /> {formData.service_user_name}
              </div>
            </div>

            <div>
              <Label>Support Worker</Label>
              <Select
                value={formData.support_worker_name || ""}
                onValueChange={(val) =>
                  setFormData((prev) => ({ ...prev, support_worker_name: val }))
                }
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select worker">
                    {formData.support_worker_name}
                  </SelectValue>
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
                value={formData.session_type}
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
                value={formData.session_mode}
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
                value={formData.duration}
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
                  checked={showFollowUpDate}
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
                      value={formData.follow_up_date || ""}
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
              value={formData.notes || ""}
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
                Click to upload additional documents
              </label>
            </div>

            {/* Display Currently Saved Files */}
            {existingFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  Current Attachments ({existingFiles.length}):
                </p>
                <div className="flex flex-wrap gap-2">
                  {existingFiles.map((fileObj, idx) => (
                    <div
                      key={`existing-${idx}`}
                      className="flex items-center gap-2 bg-blue-50 text-blue-900 border border-blue-200 px-3 py-1.5 rounded-md text-xs"
                    >
                      <a
                        href={fileObj.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="max-w-45 truncate underline flex items-center gap-1 hover:text-blue-700"
                      >
                        {fileObj.name}
                        <ExternalLink className="w-3 h-3 inline" />
                      </a>
                      <button
                        type="button"
                        onClick={() => removeExistingFile(idx)}
                        className="text-blue-500 hover:text-destructive"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Display Newly Selected Files Preview */}
            {selectedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">
                  New Files to Upload ({selectedFiles.length}):
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={`new-${idx}`}
                      className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-md text-xs border"
                    >
                      <span className="max-w-45 truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeSelectedFile(idx)}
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
              onClick={handleUpdate}
              disabled={loading}
              className="bg-[#123d2b] hover:bg-[#1f6b4a] text-white"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Update Changes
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

export default EditSupportLogPage;