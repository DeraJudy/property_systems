// "use client";

// import React, { useState, useEffect } from "react";
// import JSZip from "jszip";
// import { saveAs } from "file-saver";
// import jsPDF from "jspdf";
// // Use this specific import for compatibility with Next.js/Turbopack
// import autoTable from "jspdf-autotable";
// import { useRouter, useParams } from "next/navigation";
// import {
//   ArrowLeft,
//   User,
//   FileText,
//   ExternalLink,
//   Loader2,
//   Phone,
//   Mail,
//   Users,
//   Calendar,
//   Plus,
//   Trash2,
//   ClipboardList,
//   Edit,
//   Upload,
//   ShieldAlert,
//   Home,
//   Clock,
//   Copy,
//   Play,
//   Video,
//   Fingerprint,
//   ImageIcon,
//   Download,
//   Check,
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { toast } from "sonner";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogFooter,
// } from "@/components/ui/dialog";
// import { Label } from "@/components/ui/label";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Separator } from "@/components/ui/separator";
// import SignatureCanvas from "react-signature-canvas";
// import Link from "next/link";

// const supabase = createClient();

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
// const DocCard = ({ title, url }) => {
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
//       {/* Change from <a> to <button> to trigger the custom open logic */}
//       <button
//         onClick={() => openDocument(url)}
//         className="p-2 text-black hover:bg-[#e6f2ec] rounded-lg"
//       >
//         <ExternalLink size={16} />
//       </button>
//     </div>
//   );
// };

// export default function ViewServiceUserProfile() {
//   const router = useRouter();
//   const { id } = useParams();

//   // Basic Data State
//   const [userData, setUserData] = useState(null);
//   const [logs, setLogs] = useState([]);
//   const [kwsDocs, setKwsDocs] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // KWS Management State
//   const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
//   const [existingKWSList, setExistingKWSList] = useState([]);
//   const [selectedKWSId, setSelectedKWSId] = useState("new");
//   const [kwsName, setKwsName] = useState("");
//   const [docUrl, setDocUrl] = useState(null);
//   const [mediaUrl, setMediaUrl] = useState(null);
//   const [isUploadingDoc, setIsUploadingDoc] = useState(false);
//   const [isUploadingMedia, setIsUploadingMedia] = useState(false);
//   const [editingId, setEditingId] = useState(null);
//   const [viewingMedia, setViewingMedia] = useState(null);
//   const [docToDelete, setDocToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");

//   const [isUploadModalsOpen, setIsUploadModalsOpen] = useState(false);
//   const [uploadTargetField, setUploadTargetField] = useState(""); // "eet_documents", etc.
//   const [newDocName, setNewDocName] = useState("");
//   const [selectedFile, setSelectedFile] = useState(null);
//   const [isUploading, setIsUploading] = useState(false);
//   const [selectedLog, setSelectedLog] = useState(null);

//   const [logToDelete, setLogToDelete] = useState(null);
//   const [isDeleting, setIsDeleting] = useState(false);

//   const sigCanvas = React.useRef(null); // Ref for the signature canvas
//   const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
//   const [signingContext, setSigningContext] = useState(null);

//   // -For Deleting All from Support Logs and KWS Tables-
//   const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
//   const [deleteAllTarget, setDeleteAllTarget] = useState(""); // "logs" or "kws"

//   const [copiedId, setCopiedId] = useState(null);

//   // State for controlling the document preview modal
//   const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: "" });
//   const [isIframeLoading, setIsIframeLoading] = useState(false); // Add this line

//   const handleCopy = (log) => {
//     const textToCopy = `${log.session_date} - ${log.session_type}: ${log.notes}`;
//     navigator.clipboard.writeText(textToCopy);

//     // Set the ID of the copied log to show the feedback
//     setCopiedId(log.id);

//     // Hide it after 2 seconds
//     setTimeout(() => setCopiedId(null), 2000);
//   };

//   // To Call it from database and storage
//   const [independenceMilestones, setIndependenceMilestones] = useState([]);

//   // Export State
//   const [isExportModalOpen, setIsExportModalOpen] = useState(false);
//   const [exportStartDate, setExportStartDate] = useState("");
//   const [exportEndDate, setExportEndDate] = useState("");

//   // New Export Modal State
//   const [isFullExportModalOpen, setIsFullExportModalOpen] = useState(false);
//   const [exportConfig, setExportConfig] = useState({
//     format: "pdf", // 'pdf' or 'zip'
//     timeframe: "all", // 'all' or 'custom'
//     startDate: "",
//     endDate: "",
//   });

//   // Calculate progress: let's assume 10 sessions represents 100% independence for the visual
//   const kwsCount = kwsDocs.length;
//   const maxSessions = 50;
//   const progressPercentage = Math.min((kwsCount / maxSessions) * 100, 100);

//   // Helper to clear canvas
//   const clearSignature = () => sigCanvas.current?.clear();

//   const [sessionDate, setSessionDate] = useState(() => {
//     const now = new Date();
//     return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
//       .toISOString()
//       .slice(0, 16);
//   });

//   // Save signature logic
//   const saveSignature = async () => {
//     if (sigCanvas.current.isEmpty()) {
//       return toast.error("Please provide a signature first");
//     }

//     const signatureData = sigCanvas.current
//       .getTrimmedCanvas()
//       .toDataURL("image/png");

//     try {
//       const targetTable =
//         signingContext.table === "support"
//           ? "support_logs"
//           : "kws_finalized_records";

//       const column =
//         signingContext.type === "user"
//           ? "service_user_signature"
//           : "support_worker_signature";

//       const { error } = await supabase
//         .from(targetTable)
//         .update({ [column]: signatureData })
//         .eq("id", signingContext.logId);

//       if (error) throw error;

//       toast.success("Signature saved successfully");
//       setIsSignatureModalOpen(false);

//       // Clear the canvas for next time
//       clearSignature();

//       // Refresh the table data
//       fetchAllData();
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to save signature");
//     }
//   };

//   const [sortOrder, setSortOrder] = useState("desc"); // 'desc' = youngest first, 'asc' = oldest first
//   const [sortConfig, setSortConfig] = useState({
//     key: "session_date",
//     direction: "desc",
//   });

//   const toggleSortOrder = () => {
//     setSortConfig((prev) => ({
//       key: "session_date",
//       direction:
//         prev.key === "session_date" && prev.direction === "asc"
//           ? "desc"
//           : "asc",
//     }));
//   };

//   const sortedLogs = [...logs].sort((a, b) => {
//     let aValue = a[sortConfig.key] || "";
//     let bValue = b[sortConfig.key] || "";

//     // Date sorting logic
//     if (sortConfig.key === "session_date") {
//       const dateA = new Date(aValue);
//       const dateB = new Date(bValue);
//       return sortConfig.direction === "asc" ? dateA - dateB : dateB - dateA;
//     }

//     // Alphabetical sorting logic (Staff & Type)
//     aValue = aValue.toString().toLowerCase();
//     bValue = bValue.toString().toLowerCase();

//     if (sortConfig.direction === "asc") {
//       return aValue.localeCompare(bValue);
//     } else {
//       return bValue.localeCompare(aValue);
//     }
//   });

//   const fetchAllData = async () => {
//     try {
//       setLoading(true);
//       // 1. Main Profile
//       const { data: user, error: userError } = await supabase
//         .from("service_user_intake")
//         .select("*")
//         .eq("id", id)
//         .single();
//       if (userError) throw userError;

//       // 2. Support Logs
//       const { data: supportLogs } = await supabase
//         .from("support_logs")
//         .select("*")
//         .eq("service_user_id", id)
//         .order("session_date", { ascending: false });

//       // 3. KWS Dropdown options
//       const { data: dropdownData } = await supabase
//         .from("kws_documents")
//         .select("id, kws_name, doc_url, media_url");

//       // 4. KWS Table Records
//       const { data: tableData } = await supabase
//         .from("kws_finalized_records")
//         .select("*")
//         .eq("service_user_id", id)
//         .order("session_date", { ascending: false });

//       // 1. Fetch from Independence Journey
//       const { data: journeyData } = await supabase
//         .from("Independence Journey")
//         .select("*")
//         .eq("service_user_id", id);

//       // 2. Fetch from KWS Finalized Records
//       const { data: kwsData } = await supabase
//         .from("kws_finalized_records")
//         .select("*")
//         .eq("service_user_id", id);

//       const itemMap = new Map();

//       // First, add all KWS records to the map
//       (kwsData || []).forEach((item) => {
//         itemMap.set(item.id, { ...item, source: "kws" });
//       });

//       // Second, add Journey records.
//       // If an ID matches one from KWS, this will OVERWRITE it.
//       (journeyData || []).forEach((item) => {
//         itemMap.set(item.id, { ...item, source: "journey" });
//       });

//       // Convert the Map back to an array and sort
//       const combinedIndependence = Array.from(itemMap.values()).sort(
//         (a, b) => new Date(b.session_date) - new Date(a.session_date),
//       );

//       setUserData(user);
//       setLogs(supportLogs || []);
//       setExistingKWSList(dropdownData || []);
//       setIndependenceMilestones(combinedIndependence);
//       setKwsDocs(tableData || []);
//     } catch (err) {
//       console.error(err);
//       toast.error("Profile not found");
//       router.push("/service-users");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchAllData();
//   }, [id]);

//   // Add this function to handle the database deletion(Support Plan)
//   const handleDeleteLog = (log) => {
//     setLogToDelete(log);
//     setDeleteConfirmText(""); // Reset text when opening modal
//   };

//   const confirmDeleteLog = async () => {
//     // 1. Pattern Check: Double check the text matches "DELETE"
//     if (deleteConfirmText !== "DELETE") {
//       return toast.error("Please type DELETE to confirm");
//     }

//     setIsDeleting(true);
//     try {
//       // 2. Step 1: Delete from Storage first using the exact file_path from DB
//       // This matches the ${id}/${fileName} structure from SupportLogNewPage
//       if (logToDelete.file_path) {
//         const { error: storageError } = await supabase.storage
//           .from("support_documents")
//           .remove([logToDelete.file_path]);

//         if (storageError) {
//           console.error("Storage cleanup error:", storageError.message);
//           // We continue to ensure the DB record is removed even if the file is missing
//         }
//       }

//       // 3. Step 2: Delete from Database
//       const { error: dbError } = await supabase
//         .from("support_logs")
//         .delete()
//         .eq("id", logToDelete.id);

//       if (dbError) throw dbError;

//       toast.success("Support log and file deleted successfully");
//       setLogToDelete(null);
//       setDeleteConfirmText("");
//       fetchAllData(); // Refresh your table list
//     } catch (err) {
//       console.error(err);
//       toast.error("Deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   // --- KWS LOGIC ---
//   const handleKWSSelect = (e) => {
//     const kwsId = e.target.value;
//     setSelectedKWSId(kwsId);
//     if (kwsId === "new") {
//       setKwsName("");
//       setDocUrl(null);
//       setMediaUrl(null);
//       return;
//     }
//     const selected = existingKWSList.find((k) => k.id.toString() === kwsId);
//     if (selected) {
//       setKwsName(selected.kws_name);
//       setDocUrl(selected.doc_url);
//       setMediaUrl(selected.media_url);
//     }
//   };

//   const handleFileUpload = async (e, type) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const isDoc = type === "about_file";
//     const isProfile = type === "profile_image";

//     // Loading states
//     if (isDoc) setIsUploadingDoc(true);
//     if (isProfile) setLoading(true); // Or use a specific profile loading state

//     try {
//       // 1. Generate Path: UUID / category / timestamp_filename
//       const fileExt = file.name.split(".").pop();
//       const fileName = `${Date.now()}_${type}.${fileExt}`;
//       const filePath = `${id}/${type}/${fileName}`;

//       // 2. Upload to Storage (Using the correct bucket)
//       const { error: uploadError } = await supabase.storage
//         .from("service-user-intake-docs")
//         .upload(filePath, file);

//       if (uploadError) throw uploadError;

//       // 3. Get Public URL
//       const { data: urlData } = supabase.storage
//         .from("service-user-intake-docs")
//         .getPublicUrl(filePath);

//       // 4. Update Database
//       // map the 'type' to the actual database column name
//       const dbField = isProfile ? "profile_image_url" : "about_file_url";

//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .update({ [dbField]: urlData.publicUrl })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       // 5. Update Local State
//       setUserData({ ...userData, [dbField]: urlData.publicUrl });
//       toast.success(
//         `${isProfile ? "Profile photo" : "About document"} updated!`,
//       );
//     } catch (error) {
//       console.error("Upload Error:", error);
//       toast.error("Upload failed: " + error.message);
//     } finally {
//       setIsUploadingDoc(false);
//       setLoading(false);
//     }
//   };

//   const handleKWSFileUpload = async (e, type) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     // Determine if this is a KWS upload or a Profile upload
//     const isKWS = type === "doc" || type === "media";
//     const isProfile = type === "profile_image";
//     const isAbout = type === "about_file";

//     // 1. Set Loading States
//     if (type === "doc") setIsUploadingDoc(true);
//     if (type === "media") setIsUploadingMedia(true);
//     if (isProfile || isAbout) setLoading(true);

//     try {
//       // 2. Select the correct bucket and path
//       // KWS files go to 'kws-attachments', others go to 'service-user-intake-docs'
//       const bucket = isKWS ? "kws-attachments" : "service-user-intake-docs";
//       const fileExt = file.name.split(".").pop();
//       const fileName = `${Date.now()}_${type}.${fileExt}`;
//       const filePath = `${id}/${type}/${fileName}`;

//       // 3. Upload to Supabase Storage
//       const { error: uploadError } = await supabase.storage
//         .from(bucket)
//         .upload(filePath, file);

//       if (uploadError) throw uploadError;

//       // 4. Get Public URL
//       const { data: urlData } = supabase.storage
//         .from(bucket)
//         .getPublicUrl(filePath);

//       // 5. Route the result based on the type
//       if (isKWS) {
//         // For KWS, we just update the local URL state
//         // This URL is saved to the DB later when finalizeKWS() is called
//         if (type === "doc") setDocUrl(urlData.publicUrl);
//         if (type === "media") setMediaUrl(urlData.publicUrl);
//         toast.success(`${type === "doc" ? "Document" : "Media"} uploaded!`);
//       } else {
//         // For Profile/About, update the 'service_user_intake' table immediately
//         const dbField = isProfile ? "profile_image_url" : "about_file_url";

//         const { error: dbError } = await supabase
//           .from("service_user_intake")
//           .update({ [dbField]: urlData.publicUrl })
//           .eq("id", id);

//         if (dbError) throw dbError;

//         setUserData({ ...userData, [dbField]: urlData.publicUrl });
//         toast.success("Profile updated successfully!");
//       }
//     } catch (error) {
//       console.error("Upload Error:", error);
//       toast.error("Upload failed: " + error.message);
//     } finally {
//       setIsUploadingDoc(false);
//       setIsUploadingMedia(false);
//       setLoading(false);
//     }
//   };

//   const finalizeKWS = async () => {
//     if (!kwsName) return toast.error("Please provide a session title");

//     try {
//       const extractPath = (url) => {
//         if (!url) return null;
//         const parts = url.split("/kws-attachments/");
//         return parts.length > 1 ? parts[1] : null;
//       };

//       const payload = {
//         service_user_id: id,
//         kws_name: kwsName,
//         session_date: sessionDate,
//         doc_url: docUrl,
//         media_url: mediaUrl,
//         doc_storage_path: extractPath(docUrl),
//         media_storage_path: extractPath(mediaUrl),
//         is_manual_entry: selectedKWSId === "new",
//       };

//       // --- UPDATED LOGIC START ---
//       if (editingId) {
//         // If editingId exists, update the specific row
//         const { error } = await supabase
//           .from("kws_finalized_records")
//           .update(payload)
//           .eq("id", editingId);

//         if (error) throw error;
//         toast.success("Session updated successfully");
//       } else {
//         // If no editingId, it's a brand new record
//         const { error } = await supabase
//           .from("kws_finalized_records")
//           .insert([payload]);

//         if (error) throw error;
//         toast.success("Session saved successfully");
//       }
//       // --- UPDATED LOGIC END ---

//       // Cleanup UI State
//       setIsUploadModalOpen(false);
//       setEditingId(null); // CRITICAL: Reset the ID so the next "New" entry doesn't update this one
//       setDocUrl(null);
//       setMediaUrl(null);
//       setKwsName("");
//       fetchAllData();
//     } catch (err) {
//       console.error("Save Error:", err);
//       toast.error("Failed to save: " + err.message);
//     }
//   };

//   const confirmDelete = async () => {
//     if (deleteConfirmText !== "DELETE")
//       return toast.error("Type DELETE to confirm");
//     if (!docToDelete) return;

//     try {
//       // 1. Identify files to remove from Storage
//       // We use the storage paths saved during finalizeKWS
//       const filesToRemove = [];
//       if (docToDelete.doc_storage_path)
//         filesToRemove.push(docToDelete.doc_storage_path);
//       if (docToDelete.media_storage_path)
//         filesToRemove.push(docToDelete.media_storage_path);

//       // This will successfully find "john_doe/file.pdf" and delete it
//       await supabase.storage.from("kws-attachments").remove(filesToRemove);

//       // 2. DELETE FROM STORAGE FIRST
//       if (filesToRemove.length > 0) {
//         const { error: storageError } = await supabase.storage
//           .from("kws-attachments")
//           .remove(filesToRemove);

//         if (storageError) {
//           console.error("Storage cleanup failed:", storageError);
//           // We continue to DB deletion so the UI stays in sync,
//           // but we log the error for the admin.
//         }
//       }

//       // 3. DELETE FROM DATABASE SECOND
//       const { error: dbError } = await supabase
//         .from("kws_finalized_records")
//         .delete()
//         .eq("id", docToDelete.id);

//       if (dbError) throw dbError;

//       toast.success("Record and files permanently removed");

//       // Cleanup UI State
//       setDocToDelete(null);
//       setDeleteConfirmText("");
//       fetchAllData();
//     } catch (error) {
//       console.error("Deletion Error:", error);
//       toast.error("Failed to delete record: " + error.message);
//     }
//   };

//   // 1. Update handleCloseModal to include auto-delete logic
//   const handleCloseModal = async () => {
//     // --- AUTO-DELETE ON CANCEL ---
//     // If the user uploaded files but is now closing the modal WITHOUT saving (finalizing),
//     // we must delete those files from storage to prevent "orphans".
//     const filesToDelete = [];

//     const extractPath = (url) => {
//       if (!url) return null;
//       const parts = url.split("/kws-attachments/");
//       return parts.length > 1 ? parts[1] : null;
//     };

//     if (docUrl) filesToDelete.push(extractPath(docUrl));
//     if (mediaUrl) filesToDelete.push(extractPath(mediaUrl));

//     if (filesToDelete.length > 0) {
//       try {
//         await supabase.storage
//           .from("kws-attachments")
//           .remove(filesToDelete.filter(Boolean));
//         console.log("Cleanup: Orphaned files removed from storage.");
//       } catch (err) {
//         console.error("Cleanup Error:", err);
//       }
//     }

//     // --- RESET STATE ---
//     setIsUploadModalOpen(false);
//     setKwsName("");
//     setDocUrl(null);
//     setMediaUrl(null);
//     setSelectedKWSId("new");
//     setEditingId(null);
//   };

//   const handleNewDocUpload = async () => {
//     if (!newDocName || !selectedFile) {
//       return toast.error("Please provide both a name and a file.");
//     }

//     setIsUploading(true);
//     try {
//       const fileExt = selectedFile.name.split(".").pop();
//       // Path format: UUID/field/timestamp_name.ext
//       const filePath = `${id}/${uploadTargetField}/${Date.now()}_${newDocName.replace(/\s+/g, "_")}.${fileExt}`;

//       // 1. Upload to Storage
//       const { error: uploadError } = await supabase.storage
//         .from("service-user-intake-docs")
//         .upload(filePath, selectedFile);

//       if (uploadError) throw uploadError;

//       // 2. Get Public URL
//       const { data: urlData } = supabase.storage
//         .from("service-user-intake-docs")
//         .getPublicUrl(filePath);

//       // 3. Update Database (Append to existing array)
//       const newEntry = {
//         name: newDocName,
//         url: urlData.publicUrl,
//         file_path: filePath,
//         uploaded_at: new Date().toISOString(),
//       };

//       const updatedArray = [...(userData[uploadTargetField] || []), newEntry];

//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .update({ [uploadTargetField]: updatedArray })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       toast.success(`${newDocName} uploaded successfully!`);

//       // Refresh local state
//       setUserData({ ...userData, [uploadTargetField]: updatedArray });

//       // Close and Reset
//       setIsUploadModalsOpen(false);
//       setNewDocName("");
//       setSelectedFile(null);
//     } catch (error) {
//       console.error(error);
//       toast.error("Upload failed");
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   const handleExportLogs = (type) => {
//     let logsToExport = logs;

//     // Filter by date range if 'custom' is selected
//     if (type === "custom") {
//       if (!exportStartDate || !exportEndDate) {
//         return toast.error("Please select both a start and end date.");
//       }

//       const start = new Date(exportStartDate).getTime();
//       const end = new Date(exportEndDate);
//       end.setHours(23, 59, 59, 999);
//       const endTime = end.getTime();

//       logsToExport = logs.filter((log) => {
//         const logTime = new Date(log.session_date).getTime();
//         return logTime >= start && logTime <= endTime;
//       });
//     }

//     if (logsToExport.length === 0) {
//       return toast.error("No logs found for the selected date range.");
//     }

//     // Initialize jsPDF in landscape mode
//     const doc = new jsPDF("landscape");

//     // Add Document Title
//     doc.setFontSize(16);
//     // doc.setTextColor(18, 61, 43); // #123d2b
//     doc.setTextColor(0, 0, 0);
//     doc.text(
//       `${userData?.service_user_name || "Resident"} - Support Logs`,
//       14,
//       20,
//     );

//     // Add Date Range Subtitle if applicable
//     if (type === "custom") {
//       doc.setFontSize(10);
//       doc.setTextColor(100, 100, 100);
//       doc.text(
//         `Date Range: ${new Date(exportStartDate).toLocaleDateString()} to ${new Date(exportEndDate).toLocaleDateString()}`,
//         14,
//         28,
//       );
//     }

//     // Prepare Data for the Table
//     const tableData = logsToExport.map((log) => [
//       new Date(log.session_date).toLocaleDateString(),
//       log.support_worker_name || "",
//       (log.session_type || "").toUpperCase(),
//       log.duration || "",
//       log.notes || "",
//       log.file_url
//         ? {
//             content: "View Document",
//             // Make the text look like a link
//             styles: { textColor: [0, 112, 201], fontStyle: "bold" },
//             url: log.file_url, // Store the URL for the hook below
//           }
//         : "None",
//     ]);

//     // Generate the Styled Table
//     autoTable(doc, {
//       startY: type === "custom" ? 35 : 30,
//       head: [
//         [
//           "DATE ↓ (YOUNGEST)",
//           "STAFF",
//           "TYPE",
//           "DURATION",
//           "NOTES",
//           "ATTACHMENT",
//         ],
//       ],
//       body: tableData,
//       theme: "plain",
//       styles: {
//         font: "helvetica",
//         fontSize: 9,
//         textColor: [40, 40, 40],
//         lineColor: [240, 240, 240],
//         lineWidth: { bottom: 0.5 },
//         cellPadding: { top: 6, right: 6, bottom: 6, left: 4 },
//         valign: "middle",
//       },
//       headStyles: {
//         fillColor: [255, 253, 208], // Cream background (#FFFDD0)
//         textColor: [0, 0, 0], // Black text
//         fontStyle: "bold",
//         fontSize: 8,
//         halign: "left",
//       },
//       columnStyles: {
//         0: { fontStyle: "bold", cellWidth: 35 },
//         1: { fontStyle: "bold", cellWidth: 35, textColor: [0, 0, 0] },
//         2: { cellWidth: 30, fontSize: 8 },
//         3: { cellWidth: 25 },
//         4: { cellWidth: "auto", textColor: [100, 100, 100] },
//         5: { fontStyle: "italic", textColor: [150, 150, 150], cellWidth: 35 },
//       },
//       margin: { top: 30, right: 14, bottom: 20, left: 14 },

//       // NEW: Hook to inject clickable links
//       didDrawCell: function (data) {
//         // Check if we are in the "Attachment" column (index 5) and the cell has a URL
//         if (data.column.index === 5 && data.cell.raw && data.cell.raw.url) {
//           // doc.link creates an invisible clickable rectangle over the cell coordinates
//           doc.link(
//             data.cell.x,
//             data.cell.y,
//             data.cell.width,
//             data.cell.height,
//             {
//               url: data.cell.raw.url,
//             },
//           );
//         }
//       },

//       didDrawPage: function (data) {
//         // Add footer with page numbers
//         const str = "Page " + doc.internal.getNumberOfPages();
//         doc.setFontSize(8);
//         doc.setTextColor(150, 150, 150);
//         doc.text(
//           str,
//           data.settings.margin.left,
//           doc.internal.pageSize.height - 10,
//         );
//       },
//     });

//     // Save and download the PDF
//     const fileName = `${userData?.service_user_name || "Service_User"}_Support_Logs.pdf`;
//     doc.save(fileName.replace(/\s+/g, "_"));

//     // Cleanup states
//     setIsExportModalOpen(false);
//     setExportStartDate("");
//     setExportEndDate("");
//     toast.success("PDF exported successfully!");
//   };

//   // For Exporting both Support logs and KWS
//   const handleExportProfile = () => {
//     const doc = new jsPDF("p", "mm", "a4");
//     const userName = userData?.service_user_name || "Resident";
//     const cream = [245, 240, 230]; // #f5f0e6
//     const black = [0, 0, 0];

//     // --- 1. Background & Letterhead Framing ---
//     // Set page background to Cream
//     doc.setFillColor(...cream);
//     doc.rect(0, 0, 210, 297, "F");

//     // Top Black Bar
//     doc.setFillColor(...black);
//     doc.rect(0, 10, 210, 12, "F");

//     // Logo Square (Top Left)
//     doc.rect(15, 0, 45, 35, "F");
//     doc.setTextColor(...cream);
//     doc.setFontSize(16);
//     doc.setFont("helvetica", "bold");
//     doc.text("Kenley", 20, 15);
//     doc.text("Group", 20, 22);
//     doc.setFontSize(6);
//     doc.setFont("helvetica", "normal");
//     doc.text("HOMES WITH A HEARTBEAT", 20, 28);

//     // Footer Black Bar
//     doc.setFillColor(...black);
//     doc.rect(0, 282, 210, 15, "F");

//     // Footer Text (Contact Info)
//     doc.setTextColor(...cream);
//     doc.setFontSize(8);
//     doc.text("01733 567888 - 07429690208", 15, 291);
//     doc.text("kenleygroup.co.uk", 90, 291);
//     doc.text("217 St. Pauls Road, Peterborough, PE1 3EH", 145, 291);

//     // --- 2. Profile Content ---
//     doc.setTextColor(...black);
//     doc.setFontSize(22);
//     doc.text(userName.toUpperCase(), 15, 55);

//     doc.setFontSize(10);
//     doc.text(`PROPERTY: ${userData?.property_name || "N/A"}`, 15, 62);
//     doc.text(`REPORT GENERATED: ${new Date().toLocaleDateString()}`, 15, 67);

//     // --- 3. Support Logs Table ---
//     doc.setFontSize(12);
//     doc.text("SUPPORT LOGS & ATTACHMENTS", 15, 80);

//     const logRows = logs.map((log) => [
//       new Date(log.session_date).toLocaleDateString(),
//       log.support_worker_name || "",
//       (log.session_type || "").toUpperCase(),
//       log.duration || "",
//       log.notes || "",
//       log.file_url ? { content: "View Document", url: log.file_url } : "NONE",
//     ]);

//     autoTable(doc, {
//       startY: 85,
//       head: [["DATE ↓", "STAFF", "TYPE", "DUR", "NOTES", "FILE"]],
//       body: logRows,
//       theme: "plain",
//       styles: {
//         font: "helvetica",
//         fontSize: 8,
//         textColor: black,
//         lineColor: [200, 200, 200],
//         lineWidth: { bottom: 0.1 },
//         cellPadding: 4,
//       },
//       headStyles: {
//         fillColor: black,
//         textColor: cream,
//         fontStyle: "bold",
//       },
//       columnStyles: {
//         0: { fontStyle: "bold", cellWidth: 25 },
//         4: { cellWidth: 60 },
//         5: { fontStyle: "bold" },
//       },
//       didDrawCell: (data) => {
//         if (data.column.index === 5 && data.cell.raw?.url) {
//           doc.link(
//             data.cell.x,
//             data.cell.y,
//             data.cell.width,
//             data.cell.height,
//             { url: data.cell.raw.url },
//           );
//         }
//       },
//     });

//     // --- 4. KWS Table ---
//     const kwsStartY = doc.lastAutoTable.finalY + 15;
//     if (kwsStartY < 260) {
//       // Check for page overflow
//       doc.text("KEY WORKING SESSIONS", 15, kwsStartY);

//       const kwsRows = kwsDocs.map((kws) => [
//         kws.kws_name || "Untitled",
//         kws.doc_url ? { content: "VIEW DOCUMENT", url: kws.doc_url } : "N/A",
//         kws.media_url ? { content: "VIEW VIDEO", url: kws.media_url } : "N/A",
//       ]);

//       autoTable(doc, {
//         startY: kwsStartY + 5,
//         head: [["SESSION TITLE", "DOC LINK", "VIDEO LINK"]],
//         body: kwsRows,
//         theme: "plain",
//         headStyles: { fillColor: black, textColor: cream },
//         styles: { fontSize: 8, textColor: black },
//         didDrawCell: (data) => {
//           if (
//             (data.column.index === 1 || data.column.index === 2) &&
//             data.cell.raw?.url
//           ) {
//             doc.link(
//               data.cell.x,
//               data.cell.y,
//               data.cell.width,
//               data.cell.height,
//               { url: data.cell.raw.url },
//             );
//           }
//         },
//       });
//     }

//     // Save the document
//     const fileName = `${userName.replace(/\s+/g, "_")}_Record.pdf`;
//     doc.save(fileName);
//     toast.success("PDF Exported in Black & Cream format");
//   };

//   const handleFullProfileExport = async () => {
//     const { format, timeframe, startDate, endDate } = exportConfig;

//     if (timeframe === "custom" && (!startDate || !endDate)) {
//       return toast.error("Please select a valid date range");
//     }

//     toast.info(`Preparing your ${format.toUpperCase()} export...`);

//     try {
//       if (format === "zip") {
//         await generateZipExport(timeframe, startDate, endDate);
//       } else {
//         // PDF Only logic
//         handleExportProfile();
//       }
//       setIsFullExportModalOpen(false);
//     } catch (error) {
//       console.error("Export error:", error);
//       toast.error("Export failed. Please try again.");
//     }
//   };

//   const generateZipExport = async (timeframe, start, end) => {
//     const zip = new JSZip();
//     const residentName = userData?.service_user_name || "TESTING USER";
//     const folderName = `${residentName}_Export`.replace(/\s+/g, "_");
//     const mainFolder = zip.folder(folderName);
//     const attachmentsFolder = mainFolder.folder("attachments");

//     const doc = new jsPDF("p", "mm", "a4");

//     // Colors based on your preferences
//     const creamBackground = [255, 253, 208]; // #FFFDD0
//     const blackText = [0, 0, 0];

//     // Apply Cream Background to the entire page
//     doc.setFillColor(...creamBackground);
//     doc.rect(
//       0,
//       0,
//       doc.internal.pageSize.width,
//       doc.internal.pageSize.height,
//       "F",
//     );

//     // --- HEADER SECTION ---
//     doc.setTextColor(...blackText);
//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(22);
//     doc.text("Kenley Group", 105, 20, { align: "center" });

//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(10);
//     doc.text("HOMES WITH A HEARTBEAT", 105, 26, { align: "center" });

//     doc.setFontSize(14);
//     doc.setFont("helvetica", "bold");
//     doc.text(residentName.toUpperCase(), 14, 40);

//     doc.setFontSize(10);
//     doc.setFont("helvetica", "normal");
//     doc.text(
//       `PROPERTY: ${userData?.property_name || "217-219 St Pauls"}`,
//       14,
//       46,
//     );
//     doc.text(`REPORT GENERATED: ${new Date().toLocaleDateString()}`, 14, 52);

//     // --- SUPPORT LOGS & ATTACHMENTS ---
//     doc.setFont("helvetica", "bold");
//     doc.text("SUPPORT LOGS & ATTACHMENTS", 14, 62);

//     autoTable(doc, {
//       startY: 65,
//       head: [["DATE", "STAFF", "TYPE", "DUR", "NOTES", "FILE"]],
//       body: logs.map((log) => [
//         new Date(log.session_date).toLocaleDateString(),
//         log.staff_name || "N/A",
//         log.type || "GENERAL",
//         log.duration || "01:00",
//         log.notes || "N/A",
//         log.file_url ? "View Document" : "N/A",
//       ]),
//       headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255] },
//       bodyStyles: { fillColor: creamBackground, textColor: blackText },
//       alternateRowStyles: { fillColor: [245, 245, 220] }, // Slightly darker cream for stripes
//       theme: "striped",
//     });

//     // --- KEY WORKING SESSIONS ---
//     const currentY = doc.lastAutoTable.finalY + 10;
//     doc.setFont("helvetica", "bold");
//     doc.text("KEY WORKING SESSIONS", 14, currentY);

//     autoTable(doc, {
//       startY: currentY + 3,
//       head: [["SESSION TITLE", "DOC LINK", "VIDEO LINK"]],
//       body: kwsDocs.map((kws) => [
//         kws.title || "N/A",
//         kws.doc_url ? "VIEW DOCUMENT" : "N/A",
//         kws.video_url ? "VIEW VIDEO" : "N/A", // Links shown in table
//       ]),
//       headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255] },
//       bodyStyles: { fillColor: creamBackground, textColor: blackText },
//       theme: "grid",
//     });

//     // --- FOOTER SECTION ---
//     const finalY = doc.internal.pageSize.height - 15;
//     doc.setFontSize(8);
//     doc.setTextColor(50);
//     doc.text(
//       "01733 567888 - 07429690208 | kenleygroup.co.uk",
//       105,
//       finalY - 4,
//       { align: "center" },
//     );
//     doc.text("217 St. Pauls Road, Peterborough, PE1 3EH", 105, finalY, {
//       align: "center",
//     });

//     const pdfBlob = doc.output("blob");
//     mainFolder.file("Summary_Report.pdf", pdfBlob);

//     // --- FILE ATTACHMENTS (In the ZIP) ---
//     const fetchPromises = [];
//     const addFileToZip = async (url, fileName) => {
//       try {
//         const response = await fetch(url);
//         if (!response.ok) return;
//         const blob = await response.blob();
//         attachmentsFolder.file(fileName, blob);
//       } catch (err) {
//         console.error(`Failed to fetch ${fileName}`);
//       }
//     };

//     // Naming Support Logs based on your reference[cite: 4, 5]
//     logs.forEach((log, i) => {
//       if (log.file_url) {
//         const date = new Date(log.session_date).toISOString().split("T")[0];
//         const ext = log.file_url.split(".").pop().split("?")[0];
//         const name = `Support_Log_${date}_${log.staff_name || "Staff"}.${ext}`;
//         fetchPromises.push(addFileToZip(log.file_url, name));
//       }
//     });

//     // Naming KWS docs[cite: 4, 5]
//     kwsDocs.forEach((kws, i) => {
//       if (kws.doc_url) {
//         const ext = kws.doc_url.split(".").pop().split("?")[0];
//         const name = `KWS_Doc_${kws.title?.replace(/\s+/g, "_") || i}.${ext}`;
//         fetchPromises.push(addFileToZip(kws.doc_url, name));
//       }
//       // We do NOT add video files to the ZIP to prevent timeout, but the link remains in the PDF
//     });

//     await Promise.allSettled(fetchPromises);
//     const content = await zip.generateAsync({ type: "blob" });
//     saveAs(content, `${folderName}.zip`);
//     toast.success("Export successful!");
//   };

//   const handleDeleteItem = async (field, docToDelete) => {
//     // 1. Physical Confirmation
//     const confirm = window.confirm(
//       `Are you sure you want to delete "${docToDelete.name || "this document"}"?`,
//     );
//     if (!confirm) return;

//     try {
//       const bucketName = "service-user-intake-docs";

//       // 2. Extract the correct path for Supabase Storage
//       // Ensure docToDelete.file_path is the relative path (e.g., "folder/file.pdf")
//       const filePath = docToDelete.file_path || docToDelete.path;

//       if (filePath) {
//         const { error: storageError } = await supabase.storage
//           .from(bucketName)
//           .remove([filePath]);

//         if (storageError) {
//           console.error("Storage Error:", storageError);
//           // We continue to DB update even if storage fails to keep UI in sync,
//           // or you can return here if you want strict deletion.
//         }
//       }

//       // 3. Update the Database
//       let updatedData;
//       if (field === "independence_passport") {
//         updatedData = null; // Reset single object
//       } else {
//         // Filter out the item from the array (Onboarding/Additional)
//         updatedData = userData[field].filter(
//           (item) => item.file_path !== filePath,
//         );
//       }

//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .update({ [field]: updatedData })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       // 4. Update Local State for instant UI feedback
//       setUserData((prev) => ({
//         ...prev,
//         [field]: updatedData,
//       }));

//       toast.success("Document deleted successfully");
//     } catch (err) {
//       console.error("Delete operation failed:", err);
//       toast.error("Failed to delete the document");
//     }
//   };

//   // --- Add this near your other delete functions (approx. line 270) ---
//   const handleConfirmDeleteAll = async () => {
//     if (deleteConfirmText !== "DELETE ALL") {
//       return toast.error("Please type DELETE ALL to confirm");
//     }

//     setIsDeleting(true);
//     try {
//       if (deleteAllTarget === "logs") {
//         // 1. Clear Support Log Storage
//         const logPaths = logs.map((l) => l.file_path).filter(Boolean);
//         if (logPaths.length > 0) {
//           await supabase.storage.from("support_documents").remove(logPaths);
//         }
//         // 2. Clear Database
//         const { error } = await supabase
//           .from("support_logs")
//           .delete()
//           .eq("service_user_id", id);
//         if (error) throw error;
//         toast.success("All support logs deleted");
//       } else {
//         // 3. Clear KWS Storage
//         const kwsPaths = kwsDocs
//           .flatMap((d) => [d.doc_storage_path, d.media_storage_path])
//           .filter(Boolean);
//         if (kwsPaths.length > 0) {
//           await supabase.storage.from("kws-attachments").remove(kwsPaths);
//         }
//         // 4. Clear Database
//         const { error } = await supabase
//           .from("kws_finalized_records")
//           .delete()
//           .eq("service_user_id", id);
//         if (error) throw error;
//         toast.success("All KWS records deleted");
//       }

//       setIsDeleteAllModalOpen(false);
//       setDeleteConfirmText("");
//       fetchAllData(); // Refresh UI
//     } catch (err) {
//       console.error(err);
//       toast.error("Bulk deletion failed");
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const openDocument = (url) => {
//     if (!url) return;

//     setIsIframeLoading(true); // 1. Trigger loading spinner state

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

//   // --- Helper: Document Link Card ---
//   const DocCard = ({ title, url, onDelete }) => {
//     if (!url) return null;

//     return (
//       <div className="flex items-center justify-between p-4 bg-white border border-black rounded-xl shadow-sm">
//         <div className="flex items-center gap-3">
//           <div className="p-2 bg-[#e6f2ec] rounded-lg text-black">
//             <FileText size={18} />
//           </div>
//           <span className="text-sm font-bold text-black truncate max-w-40">
//             {title}
//           </span>
//         </div>
//         <div className="flex items-center gap-2">
//           <button
//             onClick={() => openDocument(url)}
//             className="p-2 text-black hover:bg-[#e6f2ec] rounded-lg border border-transparent hover:border-black/10"
//           >
//             <ExternalLink size={16} />
//           </button>
//           {onDelete && (
//             <button
//               onClick={onDelete}
//               className="p-2 text-red-500 hover:bg-red-50 rounded-lg border border-red-100"
//             >
//               <Trash2 size={16} />
//             </button>
//           )}
//         </div>
//       </div>
//     );
//   };

//   // --- NEW COMPONENT: Independence Timeline ---
//   const IndependenceTimeline = ({ id, sessions, progress, onAddClick }) => (
//     <div className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm space-y-8">
//       <div className="flex justify-between items-center border-b border-black/5 pb-6">
//         <div>
//           <h3 className="text-2xl font-black uppercase tracking-tighter text-black">
//             Independence Journey
//           </h3>
//           <p className="text-black/50 text-[10px] font-bold uppercase tracking-widest mt-1">
//             {sessions.length} / 50 Milestones Achieved
//           </p>
//         </div>
//         <Button
//           onClick={onAddClick}
//           className="bg-black hover:bg-black/80 text-white rounded-full px-6"
//         >
//           <Plus className="mr-2 h-4 w-4" /> Add Independence
//         </Button>
//       </div>

//       {/* Progress Bar */}
//       <div className="space-y-2">
//         <div className="flex justify-between text-[10px] font-black uppercase">
//           <span>Current Progress</span>
//           <span>{Math.round(progress)}%</span>
//         </div>
//         <div className="relative h-2 w-full bg-[#F5F5F0] rounded-full overflow-hidden border border-black/5">
//           <div
//             className="absolute top-0 left-0 h-full bg-black transition-all duration-1000 ease-out"
//             style={{ width: `${progress}%` }}
//           />
//         </div>
//       </div>

//       {/* Vertical Timeline */}
//       <div className="space-y-8 relative before:absolute before:left-2.75 before:top-2 before:bottom-2 before:w-0.5 before:bg-black/10">
//         {sessions.length > 0 ? (
//           sessions.map((doc) => (
//             <div
//               key={doc.id}
//               onClick={() =>
//                 router.push(`/service-users/${id}/independence/${doc.id}`)
//               }
//               className="relative pl-10 group flex justify-between items-start cursor-pointer hover:bg-black/2 p-2 rounded-xl transition-all"
//             >
//               <div className="flex gap-4">
//                 <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-white border-2 border-black flex items-center justify-center group-hover:scale-110 transition-transform">
//                   <div className="w-2 h-2 rounded-full bg-black" />
//                 </div>
//                 <div className="flex flex-col">
//                   {/* Badge to show if it came from a KWS session */}
//                   {/* <span className="text-[10px] font-black text-black/40 uppercase">
//                   {new Date(doc.session_date).toLocaleDateString()}
//                   {doc.source === 'kws' && <span className="ml-2 text-black/20">• KWS</span>}
//                 </span> */}
//                   <h4 className="text-lg font-bold text-black leading-tight">
//                     {doc.kws_name}
//                   </h4>
//                   {/* This handles notes from both tables: */}
//                   {/* <p className="text-xs text-black/60 italic line-clamp-1">
//                   {doc.service_user_notes || doc.notes || "Milestone achieved"}
//                 </p> */}
//                 </div>
//               </div>

//               {/* Only show Edit button if it's from the "Independence Journey" table */}
//               <Link
//                 href={`/service-users/${id}/independence/${doc.id}/edit`}
//                 onClick={(e) => e.stopPropagation()}
//               >
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="border border-black/10 rounded-full
//                 h-8 px-4 text-[10px] font-black uppercase"
//                 >
//                   <Edit className="h-3 w-3 mr-2" /> Edit Milestone
//                 </Button>
//               </Link>
//             </div>
//           ))
//         ) : (
//           <div className="py-12 text-center border-2 border-dashed border-black/10 rounded-2xl bg-[#F5F5F0]/30">
//             <p className="text-black/40 font-bold uppercase text-[10px] tracking-widest">
//               Waiting for first milestone
//             </p>
//           </div>
//         )}
//       </div>
//     </div>
//   );

//   if (loading)
//     return (
//       <div className="h-screen flex items-center justify-center ">
//         <Loader2 className="animate-spin text-blac" size={40} />
//       </div>
//     );

//   return (
//     <div className="min-h-screen py-10 px-4">
//       <div className="max-w-6xl mx-auto space-y-8">
//         {/* TOP NAV */}
//         <div className="flex justify-between items-center">
//           <Button
//             variant="ghost"
//             onClick={() => router.push("/service-users")}
//             className="text-black"
//           >
//             <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
//           </Button>
//           <Link href={`/service-users/${id}/edit`}>
//             <Button variant="outline" className="border-black text-black">
//               <Edit className="mr-2 h-4 w-4" /> Edit Profile
//             </Button>
//           </Link>
//         </div>

//         {/* HERO HEADER */}
//         <div className="bg-[#FFFDD0] text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
//           <div className="flex items-center gap-6">
//             <div>
//               <h1 className="text-3xl mt-10 text-black font-bold uppercase">
//                 {userData.service_user_name}
//               </h1>

//               <div className="flex flex-col gap-3">
//                 <div className="flex items-center gap-2 text-slate-500">
//                   <Home className="h-4 w-4" />
//                   <span className="text-xs font-bold uppercase tracking-tight">
//                     {userData?.property_name || "No Property Assigned"}
//                   </span>
//                 </div>

//                 {/* NEW: Export Button under Name and Address */}

//                 <Button
//                   onClick={() => setIsFullExportModalOpen(true)}
//                   className="bg-black hover:bg-[#FFFDF6] text-white hover:text-black font-bold text-xs h-9 w-fit px-6"
//                 >
//                   <Download className="mr-2 h-4 w-4" /> EXPORT FULL PROFILE
//                 </Button>
//               </div>
//             </div>
//           </div>

//           {/* Profile Image Section */}
//           <div className="relative group">
//             <div className="h-32 w-32 rounded-2xl border-4 border-white shadow-xl overflow-hidden bg-white flex items-center justify-center">
//               {userData?.profile_image_url ? (
//                 <img
//                   src={userData.profile_image_url}
//                   alt="Profile"
//                   className="h-full w-full object-cover"
//                 />
//               ) : (
//                 <div className="flex flex-col items-center justify-center w-full h-full bg-slate-50 text-slate-400 group-hover:bg-slate-100 transition-colors cursor-pointer relative">
//                   <ImageIcon className="h-8 w-8 mb-1" />
//                   <span className="text-[10px] font-bold uppercase tracking-tighter">
//                     No Photo
//                   </span>
//                   {/* Hidden Input for fancy upload triggering */}
//                   <input
//                     type="file"
//                     accept="image/*"
//                     className="absolute inset-0 opacity-0 cursor-pointer"
//                     onChange={(e) => handleFileUpload(e, "profile_image")}
//                   />
//                 </div>
//               )}

//               {userData?.profile_image_url && (
//                 <button
//                   onClick={() => handleDeleteItem("profile_image_url")}
//                   className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full shadow-lg z-10"
//                 >
//                   <Trash2 size={12} />
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>

//         <Tabs defaultValue="about" className="space-y-6">
//           <TabsList className="bg-[#e8e1d6] p-1 border border-[#e1dbd2] overflow-x-auto justify-start h-auto">
//             <TabsTrigger
//               value="about"
//               className="data-[state=active]:bg-black data-[state=active]:text-white"
//             >
//               About Me
//             </TabsTrigger>
//             <TabsTrigger
//               value="logs"
//               className="data-[state=active]:bg-black data-[state=active]:text-white"
//             >
//               Support Logs
//             </TabsTrigger>
//             <TabsTrigger
//               value="documents"
//               className="data-[state=active]:bg-black data-[state=active]:text-white"
//             >
//               Documents
//             </TabsTrigger>
//             <TabsTrigger
//               value="Independence_passport"
//               className="data-[state=active]:bg-black data-[state=active]:text-white"
//             >
//               Independence Passport
//             </TabsTrigger>
//             <TabsTrigger
//               value="onboarding"
//               className="data-[state=active]:bg-black data-[state=active]:text-white"
//             >
//               Onboarding
//             </TabsTrigger>
//             <TabsTrigger
//               value="personal_independence"
//               className="data-[state=active]:bg-black data-[state=active]:text-white"
//             >
//               Personal Independence
//             </TabsTrigger>
//             <TabsTrigger
//               value="kws"
//               className="data-[state=active]:bg-black data-[state=active]:text-white"
//             >
//               Key Working Session
//             </TabsTrigger>
//           </TabsList>

//           {/* ABOUT TAB */}
//           <TabsContent value="about">
//             {/* Check if manual profile information is present in DB */}
//             {userData?.dob ||
//             userData?.ni_number ||
//             userData?.contact_number ||
//             userData?.email ? (
//               <div className="space-y-6">
//                 {/* Profile & Demographic Information Grid */}
//                 <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//                   <CardHeader className="pb-2 border-b border-black/5">
//                     <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
//                       <User className="h-4 w-4 text-black" /> Personal Details
//                     </CardTitle>
//                   </CardHeader>
//                   <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                         Date of Birth
//                       </span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5">
//                         {userData.dob || "—"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                         Gender
//                       </span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">
//                         {userData.gender || "—"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                         National Insurance Number
//                       </span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 uppercase font-mono tracking-wide">
//                         {userData.ni_number || "—"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                         Contact Number
//                       </span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2">
//                         <Phone size={12} className="text-slate-400" />{" "}
//                         {userData.contact_number || "—"}
//                       </p>
//                     </div>
//                     <div className="space-y-1 md:col-span-2">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                         Email Address
//                       </span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2 lowercase">
//                         <Mail size={12} className="text-slate-400" />{" "}
//                         {userData.email || "—"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                         Ethnic Origin Group
//                       </span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">
//                         {userData.ethnic_group || "—"}
//                       </p>
//                     </div>
//                     <div className="space-y-1">
//                       <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                         Ethnic Origin Country
//                       </span>
//                       <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">
//                         {userData.ethnic_origin || "—"}
//                       </p>
//                     </div>
//                   </CardContent>
//                 </Card>

//                 {/* Next of Kin Profile Information */}
//                 {userData?.nok_name && (
//                   <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//                     <CardHeader className="pb-2 border-b border-black/5">
//                       <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
//                         <Users className="h-4 w-4 text-black" /> Next of Kin
//                         Details
//                       </CardTitle>
//                     </CardHeader>
//                     <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//                       <div className="space-y-1">
//                         <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                           Full Name
//                         </span>
//                         <p className="bg-white p-2.5 rounded-lg border border-black/5">
//                           {userData.nok_name}
//                         </p>
//                       </div>
//                       <div className="space-y-1">
//                         <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                           Relationship
//                         </span>
//                         <p className="bg-white p-2.5 rounded-lg border border-black/5 capitalize">
//                           {userData.nok_relationship || "—"}
//                         </p>
//                       </div>
//                       <div className="space-y-1">
//                         <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                           Emergency Phone
//                         </span>
//                         <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2">
//                           <Phone size={12} className="text-slate-400" />{" "}
//                           {userData.nok_phone || "—"}
//                         </p>
//                       </div>
//                       <div className="space-y-1">
//                         <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                           Email Address
//                         </span>
//                         <p className="bg-white p-2.5 rounded-lg border border-black/5 flex items-center gap-2 lowecase">
//                           <Mail size={12} className="text-slate-400" />{" "}
//                           {userData.nok_email || "—"}
//                         </p>
//                       </div>
//                       <div className="space-y-1 md:col-span-2">
//                         <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400">
//                           Postal Address
//                         </span>
//                         <p className="bg-white p-2.5 rounded-lg border border-black/5">
//                           {userData.nok_address || "—"}
//                         </p>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 )}
//               </div>
//             ) : userData?.about_file_url ? (
//               /* Fallback display option: If info is absent, render the active primary document module */
//               <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//                 <CardHeader className="pb-2">
//                   <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
//                     <FileText className="h-4 w-4 text-black" /> About Me
//                   </CardTitle>
//                 </CardHeader>
//                 <CardContent>
//                   <div className="flex flex-col gap-3">
//                     <p className="text-[11px] text-slate-500 font-medium italic">
//                       "Primary record for service user intake and background."
//                     </p>
//                     <div className="flex gap-2 w-full">
//                       <Button
//                         className="flex-1 bg-black hover:bg-[#FFFDF6] hover:text-black font-bold text-xs py-5"
//                         onClick={() => openDocument(userData.about_file_url)}
//                       >
//                         <ExternalLink className="mr-2 h-4 w-4" /> VIEW ABOUT
//                       </Button>
//                       <Button
//                         variant="destructive"
//                         className="px-4"
//                         onClick={() => handleDeleteItem("about_file_url")}
//                       >
//                         <Trash2 size={16} />
//                       </Button>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>
//             ) : (
//               /* Notification Module: Shown when both metadata inputs and files are completely missing */
//               <div className="border border-dashed border-red-300 rounded-xl p-8 flex flex-col items-center bg-red-50/40 text-center">
//                 <ShieldAlert className="h-10 w-10 text-red-500 mb-3" />
//                 <h3 className="text-xs font-black uppercase tracking-wider text-red-900 mb-1">
//                   Missing Profile Records
//                 </h3>
//                 <p className="text-[11px] font-medium text-slate-500 max-w-sm mb-5">
//                   No formal identity info fields or uploaded background
//                   documentation file has been added for this service user.
//                 </p>
//                 <label className="w-full max-w-xs">
//                   <Input
//                     type="file"
//                     className="hidden"
//                     onChange={(e) => handleFileUpload(e, "about_file")}
//                   />
//                   <div
//                     className="bg-black text-white text-[10px] font-black py-3 rounded-lg
//         text-center cursor-pointer hover:bg-white hover:text-black transition-colors shadow-sm"
//                   >
//                     UPLOAD ABOUT FILE NOW
//                   </div>
//                 </label>
//               </div>
//             )}
//           </TabsContent>

//           {/* TAB: SUPPORT LOGS */}
//           <TabsContent value="logs">
//             <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//               <CardHeader className="border-b border-[#e1dbd2]/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
//                 <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
//                   <ClipboardList className="w-4 h-4" /> Session History
//                 </CardTitle>

//                 <div className="flex flex-wrap items-center gap-3">
//                   <div className="flex flex-wrap items-center gap-3">
//                     {logs.length > 0 && (
//                       <Button
//                         variant="destructive"
//                         size="sm"
//                         className="h-9"
//                         onClick={() => {
//                           setDeleteAllTarget("logs");
//                           setIsDeleteAllModalOpen(true);
//                         }}
//                       >
//                         <Trash2 className="mr-2 h-4 w-4" /> Delete All Logs
//                       </Button>
//                     )}
//                   </div>

//                   {/* DEDICATED SORTING SELECT */}
//                   <div className="flex items-center gap-2 bg-[#fcfcfc] border border-[#e1dbd2] rounded-lg px-3 py-1 shadow-sm">
//                     <Label className="text-[10px] font-black text-gray-400 uppercase whitespace-nowrap">
//                       Sort By
//                     </Label>
//                     <select
//                       className="bg-transparent text-xs font-bold text-black outline-none cursor-pointer py-1"
//                       value={`${sortConfig.key}-${sortConfig.direction}`}
//                       onChange={(e) => {
//                         const [key, direction] = e.target.value.split("-");
//                         setSortConfig({ key, direction });
//                       }}
//                     >
//                       <option value="session_date-desc">
//                         Date: Newest to Oldest
//                       </option>
//                       <option value="session_date-asc">
//                         Date: Oldest to Newest
//                       </option>
//                       <option value="support_worker_name-asc">
//                         Staff: A to Z
//                       </option>
//                       <option value="support_worker_name-desc">
//                         Staff: Z to A
//                       </option>
//                       <option value="session_type-asc">Type: A to Z</option>
//                       <option value="session_type-desc">Type: Z to A</option>
//                     </select>
//                   </div>

//                   <Button
//                     variant="outline"
//                     onClick={() => setIsExportModalOpen(true)}
//                     className="border-black text-black hover:bg-[#FFFDD0] h-9"
//                   >
//                     <Download className="mr-2 h-4 w-4" /> Export
//                   </Button>

//                   <Link href={`/service-users/${id}/add`}>
//                     <Button
//                       variant="outline"
//                       className="border-black text-black hover:bg-[#FFFDF6] hover:text-black h-9"
//                     >
//                       <Plus className="mr-2 h-4 w-4" /> Add Support Log
//                     </Button>
//                   </Link>
//                 </div>
//               </CardHeader>
//               <CardContent className="pt-6">
//                 {logs.length > 0 ? (
//                   <div className="overflow-hidden border border-[#e1dbd2] rounded-xl bg-white shadow-sm">
//                     <table className="w-full text-left text-sm border-collapse border border-[#e1dbd2]">
//                       <thead>
//                         <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
//                           {/* Added border-r to all headers for vertical lines */}
//                           <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                             Edit
//                           </th>
//                           <th
//                             className="py-4 px-4 cursor-pointer hover:bg-[#ece6de] transition-colors border-r border-[#e1dbd2]"
//                             onClick={toggleSortOrder}
//                           >
//                             {/* Changed flex items-center to flex-col items-start */}
//                             <div className="flex flex-col items-start leading-tight">
//                               <span className="flex items-center gap-1 font-semibold">
//                                 Support Date {sortOrder === "asc" ? "↑" : "↓"}
//                               </span>
//                               {/* Removed ml-1 since it's now on a new line underneath */}
//                               <span className="text-[8px] opacity-50">
//                                 ({sortOrder === "asc" ? "Oldest" : "Youngest"})
//                               </span>
//                             </div>
//                           </th>
//                           <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                             Details
//                           </th>
//                           <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                             Support Type
//                           </th>
//                           <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                             Mode
//                           </th>
//                           <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                             Duration
//                           </th>
//                           {/* <th className="py-4 px-4 border-r border-[#e1dbd2]">Follow-Up Date</th> */}
//                           <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                             Attachments
//                           </th>
//                           <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                             Copy
//                           </th>
//                           <th className="py-4 px-4 border-r border-[#e1dbd2]">
//                             Created By
//                           </th>
//                           <th className="py-4 px-4 text-right">Delete</th>
//                         </tr>
//                       </thead>
//                       <tbody className="divide-y divide-[#e1dbd2]">
//                         {sortedLogs.map((log) => (
//                           <tr
//                             key={log.id}
//                             className="hover:bg-[#fdfbf9] transition-colors group cursor-pointer"
//                             onClick={() => setSelectedLog(log)}
//                           >
//                             {/* Added border-r to all cells for vertical lines */}
//                             <td
//                               className="py-4 px-4 border-r border-[#e1dbd2]"
//                               onClick={(e) => e.stopPropagation()}
//                             >
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 className="h-8 w-8 text-black hover:bg-[#ece6de]"
//                                 onClick={() =>
//                                   router.push(
//                                     `/service-users/${log.id}/editSupport`,
//                                   )
//                                 }
//                               >
//                                 <Edit className="h-4 w-4" />
//                               </Button>
//                             </td>

//                             <td className="py-4 px-4 whitespace-nowrap font-bold text-black border-r border-[#e1dbd2]">
//                               {new Date(log.session_date).toLocaleDateString()}
//                             </td>

//                             <td
//                               className="py-4 px-4 text-xs text-gray-600 max-w-lg whitespace-normal line-clamp-6 border-r border-[#e1dbd2]"
//                               title={log.notes}
//                             >
//                               {log.notes}
//                             </td>

//                             <td className="py-4 px-4 border-r border-[#e1dbd2]">
//                               <Badge
//                                 variant="outline"
//                                 className="text-[10px] uppercase border-black text-black"
//                               >
//                                 {log.session_type}
//                               </Badge>
//                             </td>

//                             <td className="py-4 px-4 text-black font-bold border-r capitalize border-[#e1dbd2]">
//                               {log.session_mode}
//                             </td>

//                             <td className="py-4 px-4 font-mono text-xs text-black border-r border-[#e1dbd2]">
//                               {log.duration}
//                             </td>

//                             {/* <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2]">{log.follow_up_date}</td> */}

//                             <td className="py-4 px-4 border-r border-[#e1dbd2]">
//                               {log.file_url ? (
//                                 <div className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit">
//                                   <FileText className="w-3 h-3" /> View
//                                 </div>
//                               ) : (
//                                 <span className="text-[10px] text-gray-400 italic">
//                                   None
//                                 </span>
//                               )}
//                             </td>

//                             {/* THE COPY BUTTON */}
//                             <td
//                               className="py-4 px-4 border-r border-[#e1dbd2] relative"
//                               onClick={(e) => e.stopPropagation()}
//                             >
//                               <Button
//                                 variant="ghost"
//                                 size="sm"
//                                 className={`h-8 px-2 transition-all ${
//                                   copiedId === log.id
//                                     ? "text-black bg-green-50"
//                                     : "text-black hover:bg-[#ece6de]"
//                                 }`}
//                                 onClick={() => handleCopy(log)}
//                               >
//                                 {copiedId === log.id ? (
//                                   <>
//                                     <Check className="h-3 w-3 mr-1" />
//                                     <span className="text-[10px]">Copied</span>
//                                   </>
//                                 ) : (
//                                   <>
//                                     <Copy className="h-3 w-3 mr-1" />
//                                     <span className="text-[10px]">Copy</span>
//                                   </>
//                                 )}
//                               </Button>
//                             </td>

//                             <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2]">
//                               {log.support_worker_name}
//                             </td>

//                             <td
//                               className="py-4 px-4 text-right"
//                               onClick={(e) => e.stopPropagation()}
//                             >
//                               <Button
//                                 variant="ghost"
//                                 size="icon"
//                                 className="h-8 w-8 text-red-600 hover:bg-red-50"
//                                 onClick={() => handleDeleteLog(log)}
//                               >
//                                 <Trash2 className="h-4 w-4" />
//                               </Button>
//                             </td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 ) : (
//                   <div className="text-center py-12 text-muted-foreground italic text-sm">
//                     No support logs found for this resident.
//                   </div>
//                 )}
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* DOCUMENTS TAB */}
//           <TabsContent value="documents">
//             <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//               <CardHeader>
//                 {/* Example for Document Section */}
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-lg font-bold text-black flex items-center gap-2">
//                     <FileText size={20} /> Additional Documents
//                   </h3>
//                   <Button
//                     onClick={() => {
//                       setUploadTargetField("additional_documents");
//                       setIsUploadModalsOpen(true);
//                     }}
//                     variant="outline"
//                     size="sm"
//                     className="border-[#fffdf6] text-black hover:bg-[#FFFDD0]"
//                   >
//                     <Plus size={16} className="mr-1" /> Add Document
//                   </Button>
//                 </div>
//               </CardHeader>

//               <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 {userData.additional_documents?.map((doc, i) => (
//                   <DocCard
//                     key={i}
//                     title={doc.name || `Document ${i + 1}`}
//                     url={doc.url}
//                     onDelete={() =>
//                       handleDeleteItem("additional_documents", doc)
//                     }
//                   />
//                 )) || (
//                   <p className="col-span-2 text-center py-6 italic text-gray-400">
//                     No documents found.
//                   </p>
//                 )}
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* Independence_passport TAB */}
//           <TabsContent value="Independence_passport">
//             <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//               <CardHeader>
//                 {/* Example for Independence Passport Section */}
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-lg font-bold text-black flex items-center gap-2">
//                     <FileText size={20} /> Independence Passport
//                   </h3>
//                   <Button
//                     onClick={() => {
//                       setUploadTargetField("Independence_passport");
//                       setIsUploadModalsOpen(true);
//                     }}
//                     variant="outline"
//                     size="sm"
//                     className="border-[#fffdf6] text-black hover:bg-[#FFFDD0]"
//                   >
//                     <Plus size={16} className="mr-1" /> Add Document
//                   </Button>
//                 </div>
//               </CardHeader>

//               <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 {userData.Independence_passport?.map((doc, i) => (
//                   <DocCard
//                     key={i}
//                     title={doc.name || `Independence Passport Doc ${i + 1}`}
//                     url={doc.url}
//                     onDelete={() =>
//                       handleDeleteItem("Independence_passport", doc)
//                     }
//                   />
//                 )) || (
//                   <p className="col-span-2 text-center py-6 italic text-gray-400">
//                     Independence Passport documents.
//                   </p>
//                 )}
//               </CardContent>
//             </Card>
//           </TabsContent>

//           {/* ONBOARDING TAB */}
//           <TabsContent value="onboarding">
//             <Card className="border border-black shadow-sm bg-[#FFFDD0]">
//               <CardHeader>
//                 {/* Example for Onboarding Section */}
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-lg font-bold text-black flex items-center gap-2">
//                     <FileText size={20} /> Onboarding Documents
//                   </h3>
//                   <Button
//                     onClick={() => {
//                       setUploadTargetField("onboarding_documents");
//                       setIsUploadModalsOpen(true);
//                     }}
//                     variant="outline"
//                     size="sm"
//                     className="border-[#fffdf6] text-black hover:bg-[#FFFDD0]"
//                   >
//                     <Plus size={16} className="mr-1" /> Add Document
//                   </Button>
//                 </div>
//               </CardHeader>
//               <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 {userData.onboarding_documents?.map((doc, i) => (
//                   <DocCard
//                     key={i}
//                     title={doc.name || `Onboarding Doc ${i + 1}`}
//                     url={doc.url}
//                     onDelete={() =>
//                       handleDeleteItem("onboarding_documents", doc)
//                     }
//                   />
//                 )) || (
//                   <p className="col-span-2 text-center py-6 italic text-gray-400">
//                     No onboarding documents.
//                   </p>
//                 )}
//               </CardContent>
//             </Card>
//           </TabsContent>

//           <TabsContent value="personal_independence">
//             <IndependenceTimeline
//               id={id}
//               sessions={independenceMilestones}
//               progress={progressPercentage}
//               onAddClick={() =>
//                 router.push(`/service-users/${id}/independence/new`)
//               }
//             />
//           </TabsContent>

//           {/* KWS TAB (Integrated logic) */}
//           <TabsContent value="kws">
//             <div className="border border-black shadow-sm bg-[#FFFDD0] p-8 rounded-2xl">
//               <div className="flex justify-between items-center mb-8">
//                 <div>
//                   <h2 className="text-2xl font-bold text-black">
//                     Key Working Sessions
//                   </h2>
//                   <p className="text-sm text-gray-500">
//                     Audit trail of session evidence and documents
//                   </p>
//                 </div>
//                 <div className="flex gap-2">
//                   {kwsDocs.length > 0 && (
//                     <Button
//                       variant="destructive"
//                       onClick={() => {
//                         setDeleteAllTarget("kws");
//                         setIsDeleteAllModalOpen(true);
//                       }}
//                     >
//                       <Trash2 size={20} className="mr-2" /> Delete All Sessions
//                     </Button>
//                   )}
//                   {/* Existing New Session Record Button... */}

//                   <Button
//                     onClick={() => setIsUploadModalOpen(true)}
//                     className=" text-white"
//                   >
//                     <Plus size={20} className="mr-2" /> New Session Record
//                   </Button>
//                 </div>
//               </div>

//               <div className="border rounded-xl bg-white overflow-hidden shadow-sm">
//                 {/* --- KWS Table Layout (Around Line 750) --- */}
//                 <div className="border rounded-xl bg-white overflow-hidden shadow-sm">
//                   <table className="w-full text-left border-collapse">
//                     <thead className="bg-[#fcfcfc] border-b border-[#e1dbd2]">
//                       <tr>
//                         <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black">
//                           Title
//                         </th>
//                         <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black">
//                           Attachment
//                         </th>
//                         <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
//                           Media
//                         </th>
//                         <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
//                           Service User Sign
//                         </th>
//                         <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-center">
//                           Support Worker Sign
//                         </th>
//                         <th className="p-4 text-[10px] uppercase font-black tracking-widest text-black text-right">
//                           Actions
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-[#f7f2e9]">
//                       {kwsDocs.map((doc) => (
//                         <tr
//                           key={doc.id}
//                           className="hover:bg-[#f1f8f5]/50 transition-colors group"
//                         >
//                           <td className="p-4 text-sm font-bold text-black">
//                             {doc.kws_name}
//                           </td>

//                           <td className="p-4">
//                             {doc.doc_url && (
//                               <Button
//                                 variant="ghost"
//                                 className="h-7 text-[10px] font-black bg-[#f1f8f5] text-black"
//                                 onClick={() => openDocument(doc.doc_url)}
//                               >
//                                 <FileText className="w-3.5 h-3.5 mr-1" /> VIEW
//                                 DOC
//                               </Button>
//                             )}
//                           </td>

//                           <td className="p-4 text-center">
//                             {doc.media_url && (
//                               <div
//                                 className="relative h-10 w-16 mx-auto bg-black rounded cursor-pointer overflow-hidden group/media"
//                                 onClick={() => setViewingMedia(doc.media_url)}
//                               >
//                                 <Play className="absolute inset-0 m-auto text-white w-3 h-3 fill-white z-10" />
//                                 <video
//                                   src={doc.media_url}
//                                   className="object-cover w-full h-full opacity-60"
//                                 />
//                               </div>
//                             )}
//                           </td>

//                           {/* Service User Signature Column */}
//                           <td className="p-4 text-center">
//                             {doc.service_user_signature ? (
//                               <div className="relative inline-block group/sig">
//                                 <img
//                                   src={doc.service_user_signature}
//                                   alt="Sign"
//                                   className="h-8 border bg-white rounded mx-auto cursor-pointer hover:border-blue-400 transition-all"
//                                 />
//                                 <button
//                                   onClick={() => {
//                                     setSigningContext({
//                                       logId: doc.id,
//                                       type: "user",
//                                       table: "kws",
//                                     });
//                                     setIsSignatureModalOpen(true);
//                                   }}
//                                   className="absolute -top-2 -right-2 bg-blue-600 text-white p-1 rounded-full opacity-0 group-hover/sig:opacity-100 transition-opacity shadow-lg"
//                                   title="Edit Signature"
//                                 >
//                                   <Edit size={10} />
//                                 </button>
//                               </div>
//                             ) : (
//                               <Button
//                                 variant="outline"
//                                 size="sm"
//                                 className="text-[10px] h-7 border-dashed border-black/30"
//                                 onClick={() => {
//                                   setSigningContext({
//                                     logId: doc.id,
//                                     type: "user",
//                                     table: "kws",
//                                   });
//                                   setIsSignatureModalOpen(true);
//                                 }}
//                               >
//                                 Sign
//                               </Button>
//                             )}
//                           </td>

//                           {/* Support Worker Signature Column */}
//                           <td className="p-4 text-center">
//                             {doc.support_worker_signature ? (
//                               <div className="relative inline-block group/sig">
//                                 <img
//                                   src={doc.support_worker_signature}
//                                   alt="Sign"
//                                   className="h-8 border bg-white rounded mx-auto cursor-pointer hover:border-blue-400 transition-all"
//                                 />
//                                 <button
//                                   onClick={() => {
//                                     setSigningContext({
//                                       logId: doc.id,
//                                       type: "worker",
//                                       table: "kws",
//                                     });
//                                     setIsSignatureModalOpen(true);
//                                   }}
//                                   className="absolute -top-2 -right-2 bg-blue-600 text-white p-1 rounded-full opacity-0 group-hover/sig:opacity-100 transition-opacity shadow-lg"
//                                   title="Edit Signature"
//                                 >
//                                   <Edit size={10} />
//                                 </button>
//                               </div>
//                             ) : (
//                               <Button
//                                 variant="outline"
//                                 size="sm"
//                                 className="text-[10px] h-7 border-dashed border-black/30"
//                                 onClick={() => {
//                                   setSigningContext({
//                                     logId: doc.id,
//                                     type: "worker",
//                                     table: "kws",
//                                   });
//                                   setIsSignatureModalOpen(true);
//                                 }}
//                               >
//                                 Sign
//                               </Button>
//                             )}
//                           </td>

//                           <td className="p-4 text-right">
//                             <div className="flex justify-end gap-1">
//                               <Button
//                                 size="icon"
//                                 variant="ghost"
//                                 className="h-8 w-8 text-black"
//                                 onClick={() => {
//                                   setEditingId(doc.id);
//                                   setKwsName(doc.kws_name);
//                                   setDocUrl(doc.doc_url);
//                                   setMediaUrl(doc.media_url);
//                                   setIsUploadModalOpen(true);
//                                 }}
//                               >
//                                 <Edit size={15} />
//                               </Button>
//                               <Button
//                                 size="icon"
//                                 variant="ghost"
//                                 className="h-8 w-8 text-red-500"
//                                 onClick={() => setDocToDelete(doc)}
//                               >
//                                 <Trash2 size={15} />
//                               </Button>
//                             </div>
//                           </td>
//                         </tr>
//                       ))}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             </div>
//           </TabsContent>
//         </Tabs>

//         {/* MODALS - EXACTLY AS IN COMMENTED PART */}
//         {/* <Dialog open={isUploadModalOpen} onOpenChange={(open) => !open && handleCloseModal()}> */}
//         <Dialog
//           open={isUploadModalOpen}
//           onOpenChange={(open) => {
//             if (!open) handleCloseModal(); // This catches the 'X' and clicking outside
//           }}
//         >
//           <DialogContent className="sm:max-w-lg bg-[#fbf8f2]">
//             <DialogHeader>
//               <DialogTitle className="text-xl font-bold text-blCK">
//                 Finalize Session Record
//               </DialogTitle>
//             </DialogHeader>
//             <div className="space-y-4 py-4">
//               <div>
//                 <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
//                   Link to Existing Session (Optional)
//                 </label>
//                 <select
//                   value={selectedKWSId}
//                   onChange={handleKWSSelect}
//                   className="w-full p-2 border rounded-lg bg-white"
//                 >
//                   <option value="new">-- Manual Entry --</option>
//                   {existingKWSList.map((k) => (
//                     <option key={k.id} value={k.id}>
//                       {k.kws_name}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//               <Separator />
//               <div>
//                 <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
//                   Session Title
//                 </label>
//                 <Input
//                   value={kwsName}
//                   onChange={(e) => setKwsName(e.target.value)}
//                   placeholder="Title"
//                 />
//               </div>
//               {/* <div>
//                 <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
//                   Date & Time
//                 </label>
//                 <Input
//                   type="datetime-local"
//                   value={sessionDate}
//                   onChange={(e) => setSessionDate(e.target.value)}
//                 />
//               </div> */}
//               <div className="grid grid-cols-1 gap-4">
//                 <div
//                   onClick={() => document.getElementById("doc-up").click()}
//                   className="border-2 border-dashed p-4 text-center cursor-pointer rounded-xl"
//                 >
//                   <input
//                     id="doc-up"
//                     type="file"
//                     className="hidden"
//                     accept=".pdf,.doc,.docx"
//                     onChange={(e) => handleKWSFileUpload(e, "doc")}
//                   />
//                   {isUploadingDoc ? (
//                     <Loader2 className="animate-spin mx-auto" />
//                   ) : (
//                     <FileText
//                       className={`mx-auto ${docUrl ? "text-green-500" : ""}`}
//                     />
//                   )}
//                   <span className="text-[10px] font-bold block mt-1 uppercase">
//                     {docUrl ? "Document Linked ✓" : "Click to Upload Doc"}
//                   </span>
//                 </div>
//                 <div
//                   onClick={() => document.getElementById("med-up").click()}
//                   className="border-2 border-dashed p-4 text-center cursor-pointer rounded-xl"
//                 >
//                   <input
//                     id="med-up"
//                     type="file"
//                     className="hidden"
//                     accept="video/*,image/*"
//                     onChange={(e) => handleKWSFileUpload(e, "media")}
//                   />
//                   {isUploadingMedia ? (
//                     <Loader2 className="animate-spin mx-auto" />
//                   ) : (
//                     <Video
//                       className={`mx-auto ${mediaUrl ? "text-green-500" : ""}`}
//                     />
//                   )}
//                   <span className="text-[10px] font-bold block mt-1 uppercase">
//                     {mediaUrl ? "Media Linked ✓" : "Click to Upload Media"}
//                   </span>
//                 </div>
//               </div>
//               <div className="flex gap-2">
//                 <Button
//                   variant="outline"
//                   className="flex-1"
//                   onClick={handleCloseModal}
//                 >
//                   Cancel
//                 </Button>
//                 <Button className="flex-2 bg-black" onClick={finalizeKWS}>
//                   Save Final Record
//                 </Button>
//               </div>
//             </div>
//           </DialogContent>
//         </Dialog>

//         {/* DELETE CONFIRMATION */}
//         <Dialog
//           open={!!docToDelete}
//           onOpenChange={(open) => !open && setDocToDelete(null)}
//         >
//           <DialogContent>
//             <DialogHeader>
//               <DialogTitle className="text-red-600 flex items-center gap-2">
//                 <ShieldAlert /> Confirm Deletion
//               </DialogTitle>
//             </DialogHeader>
//             <div className="space-y-4 py-4">
//               <p className="text-sm">
//                 Type <span className="font-bold text-red-600">DELETE</span> to
//                 confirm.
//               </p>
//               <Input
//                 value={deleteConfirmText}
//                 onChange={(e) => setDeleteConfirmText(e.target.value)}
//                 placeholder="DELETE"
//               />
//               <div className="flex gap-2">
//                 <Button
//                   variant="outline"
//                   className="flex-1"
//                   onClick={() => setDocToDelete(null)}
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   variant="destructive"
//                   className="flex-1"
//                   disabled={deleteConfirmText !== "DELETE"}
//                   onClick={confirmDelete}
//                 >
//                   Delete
//                 </Button>
//               </div>
//             </div>
//           </DialogContent>
//         </Dialog>

//         {/* MEDIA VIEWER */}
//         <Dialog
//           open={!!viewingMedia}
//           onOpenChange={() => setViewingMedia(null)}
//         >
//           <DialogContent className="max-w-3xl">
//             {/* Add these two lines to fix the error */}
//             <DialogHeader>
//               <DialogTitle className="sr-only">Media Preview</DialogTitle>
//               <DialogDescription className="sr-only">
//                 Viewing uploaded session evidence media.
//               </DialogDescription>
//             </DialogHeader>

//             {viewingMedia && (
//               <div className="pt-4">
//                 {viewingMedia.match(/\.(mp4|webm|mov)$/i) ? (
//                   <video
//                     src={viewingMedia}
//                     controls
//                     autoPlay
//                     className="w-full"
//                   />
//                 ) : (
//                   <img src={viewingMedia} alt="Evidence" className="w-full" />
//                 )}
//               </div>
//             )}
//           </DialogContent>
//         </Dialog>

//         <Dialog open={isUploadModalsOpen} onOpenChange={setIsUploadModalsOpen}>
//           <DialogContent className="fixed left-[50%] top-[50%] z-100 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border-[#e1dbd2] bg-[#fdfbf7] p-6 shadow-2xl duration-200">
//             <DialogHeader>
//               <DialogTitle className="text-black">
//                 Upload New Document
//               </DialogTitle>
//             </DialogHeader>
//             <div className="space-y-4 py-4">
//               <div className="space-y-2">
//                 <label className="text-sm font-bold text-black/20">
//                   Document Name
//                 </label>
//                 <Input
//                   placeholder="e.g. Health Certificate"
//                   value={newDocName}
//                   onChange={(e) => setNewDocName(e.target.value)}
//                 />
//               </div>
//               <div className="space-y-2">
//                 <label className="text-sm font-bold text-black/20">
//                   Select File
//                 </label>
//                 <Input
//                   type="file"
//                   onChange={(e) => setSelectedFile(e.target.files[0])}
//                   className="cursor-pointer"
//                 />
//               </div>
//               <Button
//                 onClick={handleNewDocUpload}
//                 disabled={isUploading}
//                 className="w-full bg-black hover:bg-[#fffdfg] text-white hover:text-black"
//               >
//                 {isUploading ? (
//                   <Loader2 className="animate-spin mr-2" />
//                 ) : (
//                   "Start Upload"
//                 )}
//               </Button>
//             </div>
//           </DialogContent>
//         </Dialog>

//         {/* Delete Support */}
//         <Dialog open={!!logToDelete} onOpenChange={() => setLogToDelete(null)}>
//           <DialogContent className="bg-[#fdfbf7] border-[#e1dbd2]">
//             <DialogHeader>
//               <DialogTitle className="text-black flex items-center gap-2">
//                 <ShieldAlert className="w-5 h-5 text-red-600" /> Confirm
//                 Deletion
//               </DialogTitle>
//             </DialogHeader>

//             <div className="space-y-4 py-4">
//               <p className="text-sm text-gray-600">
//                 This will permanently delete the support log and its associated
//                 file. To confirm, please type{" "}
//                 <span className="font-bold text-red-600">DELETE</span> below:
//               </p>
//               <Input
//                 placeholder="Type DELETE to confirm"
//                 value={deleteConfirmText}
//                 onChange={(e) => setDeleteConfirmText(e.target.value)}
//                 className="border-[#e1dbd2] focus:ring-red-500"
//               />
//             </div>

//             <div className="flex justify-end gap-3">
//               <Button variant="outline" onClick={() => setLogToDelete(null)}>
//                 Cancel
//               </Button>
//               <Button
//                 variant="destructive"
//                 onClick={confirmDeleteLog}
//                 disabled={isDeleting || deleteConfirmText !== "DELETE"}
//               >
//                 {isDeleting ? (
//                   <Loader2 className="w-4 h-4 animate-spin mr-2" />
//                 ) : null}
//                 Delete Record
//               </Button>
//             </div>
//           </DialogContent>
//         </Dialog>

//         {/* SUPPORT LOG DETAIL POPUP */}
//         <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
//           <DialogContent className="sm:max-w-125 border-[#e1dbd2] rounded-xl flex flex-col max-h-[90vh]">
//             <DialogHeader className="border-b border-[#f7f2e9] pb-4 shrink-0">
//               <DialogTitle className="text-black flex items-center gap-2">
//                 <ClipboardList className="h-5 w-5" /> Support Log Details
//               </DialogTitle>
//             </DialogHeader>

//             {/* SCROLLABLE AREA START */}
//             <div className="py-6 space-y-6 overflow-y-auto flex-1 pr-2 custom-scrollbar">
//               {selectedLog && (
//                 <>
//                   <div className="grid grid-cols-2 gap-4">
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Date & Time
//                       </Label>
//                       <p className="text-sm font-bold text-black">
//                         {new Date(
//                           selectedLog.session_date,
//                         ).toLocaleDateString()}
//                       </p>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Duration
//                       </Label>
//                       <p className="text-sm font-bold text-black">
//                         {selectedLog.duration}
//                       </p>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Support Worker
//                       </Label>
//                       <p className="text-sm font-bold text-black">
//                         {selectedLog.support_worker_name}
//                       </p>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Session Type
//                       </Label>
//                       <div>
//                         <Badge className="bg-black text-white text-[10px] uppercase">
//                           {selectedLog.session_type}
//                         </Badge>
//                       </div>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Follow Up Date
//                       </Label>
//                       <p className="text-sm font-bold text-black">
//                         {selectedLog.follow_up_date}
//                       </p>
//                     </div>
//                     <div>
//                       <Label className="text-[10px] font-black uppercase text-gray-400">
//                         Session Mode
//                       </Label>
//                       <p className="text-sm font-bold capitalize text-black">
//                         {selectedLog.session_mode}
//                       </p>
//                     </div>
//                   </div>

//                   <div className="bg-[#fcfcfc] border border-[#e1dbd2] p-4 rounded-lg">
//                     <div className="flex justify-between items-center mb-2">
//                       <Label className="text-[10px] font-black uppercase text-gray-400 block">
//                         Detailed Notes
//                       </Label>
//                       <button
//                         onClick={() => {
//                           if (selectedLog?.notes) {
//                             navigator.clipboard.writeText(selectedLog.notes);
//                             toast.success("Notes copied to clipboard");
//                           }
//                         }}
//                         className="flex items-center gap-1 text-[10px] font-black text-black transition-colors uppercase"
//                       >
//                         <Copy className="h-3 w-3" /> Copy
//                       </button>
//                     </div>
//                     {/* Notes will wrap and expand this container, which is now scrollable */}
//                     <p className="text-sm text-gray-700 leading-relaxed italic whitespace-pre-wrap">
//                       {selectedLog.notes ||
//                         "No notes provided for this session."}
//                     </p>
//                   </div>

//                   {/* <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#f7f2e9]">
//             <div>
//               <Label className="text-[10px] text-gray-400 uppercase font-bold">User Sign</Label>
//               <div className="h-20 border rounded bg-white flex items-center justify-center mt-1">
//                 {selectedLog.service_user_signature ? (
//                   <img src={selectedLog.service_user_signature} className="h-full object-contain" alt="User Sign" />
//                 ) : (
//                   <span className="text-xs text-gray-300 italic">Pending</span>
//                 )}
//               </div>
//             </div>
//             <div>
//               <Label className="text-[10px] text-gray-400 uppercase font-bold">Worker Sign</Label>
//               <div className="h-20 border rounded bg-white flex items-center justify-center mt-1">
//                 {selectedLog.support_worker_signature ? (
//                   <img src={selectedLog.support_worker_signature} className="h-full object-contain" alt="Worker Sign" />
//                 ) : (
//                   <span className="text-xs text-gray-300 italic">Pending</span>
//                 )}
//               </div>
//             </div>
//           </div> */}

//                   {selectedLog.file_url && (
//                     <div className="flex items-center justify-between p-3 border border-black/20 bg-[#f1f8f5] rounded-lg">
//                       <div className="flex items-center gap-2">
//                         <FileText className="h-5 w-5 text-black" />
//                         <span className="text-xs font-bold text-black">
//                           Attached Record
//                         </span>
//                       </div>
//                       <Button
//                         size="sm"
//                         className="bg-black hover:bg-[#fffdf6] text-white hover:text-black h-8 text-[10px] font-black"
//                         onClick={() => openDocument(selectedLog.file_url)}
//                       >
//                         VIEW ATTACHMENT
//                       </Button>
//                     </div>
//                   )}
//                 </>
//               )}
//             </div>
//             {/* SCROLLABLE AREA END */}

//             <DialogFooter className="border-t border-[#f7f2e9] pt-4 shrink-0">
//               <Button
//                 variant="outline"
//                 onClick={() => setSelectedLog(null)}
//                 className="w-full"
//               >
//                 Close Record
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>

//         {/* SIGNATURE DRAWING MODAL */}
//         <Dialog
//           open={isSignatureModalOpen}
//           onOpenChange={setIsSignatureModalOpen}
//         >
//           <DialogContent className="sm:max-w-md bg-[#fdfbf7]">
//             <DialogHeader>
//               <DialogTitle className="text-black flex items-center gap-2">
//                 <Edit className="w-5 h-5" />
//                 {signingContext?.type === "user"
//                   ? "Service User Signature"
//                   : "Support Worker Signature"}
//               </DialogTitle>
//               <DialogDescription>
//                 Please draw your signature in the box below.
//               </DialogDescription>
//             </DialogHeader>

//             <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
//               <SignatureCanvas
//                 ref={sigCanvas}
//                 penColor="black"
//                 canvasProps={{
//                   width: 445,
//                   height: 200,
//                   className: "signature-canvas cursor-crosshair",
//                 }}
//               />
//             </div>

//             <div className="flex justify-between items-center gap-3">
//               <Button
//                 variant="ghost"
//                 onClick={clearSignature}
//                 className="text-gray-500 text-xs"
//               >
//                 Clear Canvas
//               </Button>
//               <div className="flex gap-2">
//                 <Button
//                   variant="outline"
//                   onClick={() => setIsSignatureModalOpen(false)}
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   className="bg-black hover:bg-[#FFFDF6] text-white hover:text-black"
//                   onClick={saveSignature}
//                 >
//                   Confirm & Save
//                 </Button>
//               </div>
//             </div>
//           </DialogContent>
//         </Dialog>

//         {/* Delete All Modal - from Support Logs and KWS Records */}
//         <Dialog
//           open={isDeleteAllModalOpen}
//           onOpenChange={setIsDeleteAllModalOpen}
//         >
//           <DialogContent className="sm:max-w-md bg-white">
//             <DialogHeader>
//               <DialogTitle className="text-red-600 flex items-center gap-2 font-black">
//                 <ShieldAlert className="w-5 h-5" /> DANGER: DELETE ALL RECORDS
//               </DialogTitle>
//               <DialogDescription className="font-bold text-black/80">
//                 This will permanently delete ALL{" "}
//                 {deleteAllTarget === "logs" ? "Support Logs" : "KWS Records"}{" "}
//                 and their attached files for this resident.
//               </DialogDescription>
//             </DialogHeader>

//             <div className="p-4 bg-red-50 rounded-lg border border-red-100">
//               <Label className="text-[10px] uppercase font-black text-red-600 mb-2 block">
//                 Type "DELETE ALL" to confirm
//               </Label>
//               <Input
//                 value={deleteConfirmText}
//                 onChange={(e) => setDeleteConfirmText(e.target.value)}
//                 placeholder="DELETE ALL"
//                 className="border-red-200 focus:ring-red-500"
//               />
//             </div>

//             <DialogFooter className="gap-2">
//               <Button
//                 variant="outline"
//                 onClick={() => setIsDeleteAllModalOpen(false)}
//               >
//                 Cancel
//               </Button>
//               <Button
//                 variant="destructive"
//                 onClick={handleConfirmDeleteAll}
//                 disabled={deleteConfirmText !== "DELETE ALL" || isDeleting}
//               >
//                 {isDeleting ? "Deleting..." : "Permanently Delete Everything"}
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>

//         {/* EXPORT LOGS MODAL */}
//         <Dialog open={isExportModalOpen} onOpenChange={setIsExportModalOpen}>
//           <DialogContent className="sm:max-w-md bg-[#FFFDD0] border border-black">
//             <DialogHeader>
//               <DialogTitle className="text-black flex items-center gap-2">
//                 <Download className="w-5 h-5" /> Export Support Logs
//               </DialogTitle>
//               <DialogDescription className="text-black/70">
//                 Choose to export all historical logs or filter by a specific
//                 date range. The file will download as a CSV.
//               </DialogDescription>
//             </DialogHeader>

//             <div className="space-y-6 py-4">
//               {/* Custom Date Range Export */}
//               <div className="space-y-4 bg-white p-4 rounded-xl border border-black/10">
//                 <Label className="text-xs font-bold uppercase text-black">
//                   Export Date Range
//                 </Label>
//                 <div className="flex gap-4">
//                   <div className="flex-1 space-y-2">
//                     <Label className="text-[10px] text-gray-500 uppercase">
//                       Start Date
//                     </Label>
//                     <Input
//                       type="date"
//                       value={exportStartDate}
//                       onChange={(e) => setExportStartDate(e.target.value)}
//                       className="bg-white border-[#e1dbd2]"
//                     />
//                   </div>
//                   <div className="flex-1 space-y-2">
//                     <Label className="text-[10px] text-gray-500 uppercase">
//                       End Date
//                     </Label>
//                     <Input
//                       type="date"
//                       value={exportEndDate}
//                       onChange={(e) => setExportEndDate(e.target.value)}
//                       className="bg-white border-[#e1dbd2]"
//                     />
//                   </div>
//                 </div>
//                 <Button
//                   className="w-full bg-black hover:bg-[#FFFDF6] text-white hover:text-black"
//                   onClick={() => handleExportLogs("custom")}
//                 >
//                   Export Selected Range
//                 </Button>
//               </div>

//               <div className="flex items-center gap-4">
//                 <Separator className="flex-1 bg-black/20" />
//                 <span className="text-xs font-bold text-black/40 uppercase">
//                   OR
//                 </span>
//                 <Separator className="flex-1 bg-black/20" />
//               </div>

//               {/* Export All Logs */}
//               <div>
//                 <Button
//                   variant="outline"
//                   className="w-full border-black text-black bg-transparent hover:bg-white"
//                   onClick={() => handleExportLogs("all")}
//                 >
//                   Export All Logs
//                 </Button>
//               </div>
//             </div>
//           </DialogContent>
//         </Dialog>

//         <Dialog
//           open={isFullExportModalOpen}
//           onOpenChange={setIsFullExportModalOpen}
//         >
//           <DialogContent className="sm:max-w-md bg-[#fdfbf7] border-black">
//             <DialogHeader>
//               <DialogTitle className="text-xl font-bold text-black flex items-center gap-2">
//                 <FileText /> Export Options
//               </DialogTitle>
//               <DialogDescription>
//                 Select the format and date range for the resident's full record.
//               </DialogDescription>
//             </DialogHeader>

//             <div className="space-y-6 py-4">
//               {/* 1. Format Selection */}
//               <div className="space-y-3">
//                 <Label className="text-[10px] font-black uppercase text-gray-400">
//                   File Format
//                 </Label>
//                 <div className="flex gap-3">
//                   <Button
//                     variant={
//                       exportConfig.format === "pdf" ? "default" : "outline"
//                     }
//                     className={
//                       exportConfig.format === "pdf"
//                         ? "bg-black flex-1"
//                         : "flex-1 border-black"
//                     }
//                     onClick={() =>
//                       setExportConfig({ ...exportConfig, format: "pdf" })
//                     }
//                   >
//                     PDF Only
//                   </Button>
//                   <Button
//                     variant={
//                       exportConfig.format === "zip" ? "default" : "outline"
//                     }
//                     className={
//                       exportConfig.format === "zip"
//                         ? "bg-black flex-1"
//                         : "flex-1 border-black"
//                     }
//                     onClick={() =>
//                       setExportConfig({ ...exportConfig, format: "zip" })
//                     }
//                   >
//                     ZIP Bundle (Inc. Media)
//                   </Button>
//                 </div>
//               </div>

//               {/* 2. Timeframe Selection */}
//               <div className="space-y-3">
//                 <Label className="text-[10px] font-black uppercase text-gray-400">
//                   Timeframe
//                 </Label>
//                 <div className="flex gap-3">
//                   <Button
//                     variant={
//                       exportConfig.timeframe === "all" ? "secondary" : "outline"
//                     }
//                     className={`flex-1 ${exportConfig.timeframe === "all" ? "bg-[#FFFDD0] border-black" : "border-gray-200"}`}
//                     onClick={() =>
//                       setExportConfig({ ...exportConfig, timeframe: "all" })
//                     }
//                   >
//                     Export All
//                   </Button>
//                   <Button
//                     variant={
//                       exportConfig.timeframe === "custom"
//                         ? "secondary"
//                         : "outline"
//                     }
//                     className={`flex-1 ${exportConfig.timeframe === "custom" ? "bg-[#FFFDD0] border-black" : "border-gray-200"}`}
//                     onClick={() =>
//                       setExportConfig({ ...exportConfig, timeframe: "custom" })
//                     }
//                   >
//                     Custom Range
//                   </Button>
//                 </div>
//               </div>

//               {/* 3. Date Inputs (Conditional) */}
//               {exportConfig.timeframe === "custom" && (
//                 <div className="grid grid-cols-2 gap-4 p-4 bg-white border border-black/10 rounded-xl animate-in fade-in slide-in-from-top-2">
//                   <div className="space-y-2">
//                     <Label className="text-[10px] font-bold">Start Date</Label>
//                     <Input
//                       type="date"
//                       value={exportConfig.startDate}
//                       onChange={(e) =>
//                         setExportConfig({
//                           ...exportConfig,
//                           startDate: e.target.value,
//                         })
//                       }
//                     />
//                   </div>
//                   <div className="space-y-2">
//                     <Label className="text-[10px] font-bold">End Date</Label>
//                     <Input
//                       type="date"
//                       value={exportConfig.endDate}
//                       onChange={(e) =>
//                         setExportConfig({
//                           ...exportConfig,
//                           endDate: e.target.value,
//                         })
//                       }
//                     />
//                   </div>
//                 </div>
//               )}
//             </div>

//             <DialogFooter className="bg-[#f7f2e9] -m-6 p-6 mt-2">
//               <Button
//                 variant="ghost"
//                 onClick={() => setIsFullExportModalOpen(false)}
//               >
//                 Cancel
//               </Button>
//               <Button
//                 className="bg-black hover:bg-[#FFFDF6] text-white hover:text-black px-8"
//                 onClick={handleFullProfileExport}
//               >
//                 Generate {exportConfig.format.toUpperCase()}
//               </Button>
//             </DialogFooter>
//           </DialogContent>
//         </Dialog>

//         {/* Document View Modal */}
//         <Dialog
//           open={previewCtx.isOpen}
//           onOpenChange={(open) => {
//             if (!open) {
//               setPreviewCtx({ isOpen: false, url: "" });
//               setIsIframeLoading(false);
//             }
//           }}
//         >
//           <DialogContent className="max-w-5xl h-[85vh] p-0 flex flex-col bg-white overflow-hidden border border-black/20">
//             <DialogHeader className="p-4 border-b border-black/10 bg-[#f7f2e9]">
//               <DialogTitle className="text-sm font-bold tracking-wider uppercase">
//                 Document Preview
//               </DialogTitle>
//             </DialogHeader>
//             <div className="flex-1 w-full h-full bg-zinc-100 relative">
//               {/* Loading Indicator Overlay */}
//               {isIframeLoading && (
//                 <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 gap-3">
//                   <Loader2 className="h-8 w-8 animate-spin text-black" />
//                   <p className="text-xs font-bold text-gray-500 tracking-wide uppercase">
//                     Fetching Document Context...
//                   </p>
//                 </div>
//               )}

//               {previewCtx.url ? (
//                 <iframe
//                   src={previewCtx.url}
//                   title="Document Viewer"
//                   className="w-full h-full border-none"
//                   onLoad={() => setIsIframeLoading(false)} // Turn off loading indicator when browser finishes rendering
//                 />
//               ) : (
//                 <div className="flex items-center justify-center h-full text-xs text-gray-400 italic">
//                   No active document resource selected.
//                 </div>
//               )}
//             </div>
//           </DialogContent>
//         </Dialog>
//       </div>
//     </div>
//   );
// }

// Just to push
"use client";

import React, { useState, useEffect } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
// Use this specific import for compatibility with Next.js/Turbopack
import autoTable from "jspdf-autotable";
import { useRouter, useParams } from "next/navigation";
import {
  ArrowLeft,
  User,
  FileText,
  ExternalLink,
  Loader2,
  Phone,
  Mail,
  Users,
  Calendar,
  Plus,
  Trash2,
  ClipboardList,
  Edit,
  Upload,
  ShieldAlert,
  Home,
  Clock,
  Copy,
  Play,
  Video,
  Fingerprint,
  ImageIcon,
  Download,
  Check,
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import SignatureCanvas from "react-signature-canvas";
import Link from "next/link";

import AboutMeTab from "@/components/profile-tabs/AboutMeTab";
import MedicalTab from "@/components/profile-tabs/MedicalTab";
import SupportLogsTab from "@/components/profile-tabs/SupportLogsTab";
import DocumentsTab from "@/components/profile-tabs/DocumentsTab";
import IndependencePassportTab from "@/components/profile-tabs/IndependencePassportTab";
import OnboardingDocumentsTab from "@/components/profile-tabs/OnboardingDocumentsTab";
import KeyWorkingSessionsTab from "@/components/profile-tabs/KeyWorkingSessionsTab";
import SeriousIncidentsList from "@/components/profile-tabs/SeriousIncidents";
import CorrespondenceTab from "@/components/profile-tabs/CorrespondenceTab";
import QualityAssuranceTab from "@/components/profile-tabs/QualityAssuranceTab";
import MyVoiceTab from "@/components/profile-tabs/MyVoice";
import YPGuideTab from "@/components/profile-tabs/ypguide";
import AuditTab from "@/components/profile-tabs/AuditTab";
// import PropertyAssignmentTab from "@/components/profile-tabs/PropertyAssignmentTab";

const supabase = createClient();

// --- Helper: Data Display Row ---
const DataRow = ({ label, value }) => (
  <div className="py-3 border-b border-black/10 flex justify-between items-center">
    <span className="text-xs font-bold text-black/60 uppercase tracking-wider">
      {label}
    </span>
    <span className="text-black font-semibold">{value || "N/A"}</span>
  </div>
);

// --- Helper: Document Link Card ---
const DocCard = ({ title, url }) => {
  if (!url) return null;

  return (
    <div
      className="flex items-center justify-between p-4 bg-white border 
    border-black rounded-xl shadow-sm hover:shadow-md transition-all"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-[#e6f2ec] rounded-lg text-black">
          <FileText size={18} />
        </div>
        <span className="text-sm font-bold text-black truncate max-w-50">
          {title}
        </span>
      </div>
      {/* Change from <a> to <button> to trigger the custom open logic */}
      <button
        onClick={() => openDocument(url)}
        className="p-2 text-black hover:bg-[#e6f2ec] rounded-lg"
      >
        <ExternalLink size={16} />
      </button>
    </div>
  );
};

export default function ViewServiceUserProfile() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  // Basic Data State
  const [userData, setUserData] = useState(null);
  const [logs, setLogs] = useState([]);
  const [kwsDocs, setKwsDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  // KWS Management State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [existingKWSList, setExistingKWSList] = useState([]);
  const [selectedKWSId, setSelectedKWSId] = useState("new");
  const [kwsName, setKwsName] = useState("");
  const [docUrl, setDocUrl] = useState(null);
  const [mediaUrl, setMediaUrl] = useState(null);
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingMedia, setViewingMedia] = useState(null);
  const [docToDelete, setDocToDelete] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const [isUploadModalsOpen, setIsUploadModalsOpen] = useState(false);
  const [uploadTargetField, setUploadTargetField] = useState(""); // "eet_documents", etc.
  const [newDocName, setNewDocName] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  const [logToDelete, setLogToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const sigCanvas = React.useRef(null); // Ref for the signature canvas
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [signingContext, setSigningContext] = useState(null);

  // -For Deleting All from Support Logs and KWS Tables-
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [deleteAllTarget, setDeleteAllTarget] = useState(""); // "logs" or "kws"

  const [copiedId, setCopiedId] = useState(null);

  const [isUploadingProfile, setIsUploadingProfile] = useState(false);

  // State for controlling the document preview modal
  const [previewCtx, setPreviewCtx] = useState({ /*isOpen: false,*/ url: "" });
  const [isIframeLoading, setIsIframeLoading] = useState(false); // Add this line

  const [isMediaLoading, setIsMediaLoading] = useState(true);

  useEffect(() => {
    if (viewingMedia) {
      setIsMediaLoading(true);
    }
  }, [viewingMedia]);

  const handleCopy = (log) => {
    const textToCopy = `${log.session_date} - ${log.session_type}: ${log.notes}`;
    navigator.clipboard.writeText(textToCopy);

    // Set the ID of the copied log to show the feedback
    setCopiedId(log.id);

    // Hide it after 2 seconds
    setTimeout(() => setCopiedId(null), 2000);
  };

  // 1. At the top of your function, extract the parent parameters from window location
  let backUrl = "/service-users";

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.search) {
      const currentParams = new URLSearchParams(window.location.search);

      // 1. Read the values (if you need them in state)
      const fromMode = currentParams.get("fromMode");
      const fromGov = currentParams.get("fromGov");
      const fromProp = currentParams.get("fromProp");

      // Optionally save them to sessionStorage so they persist during navigation:
      if (fromMode) sessionStorage.setItem("fromMode", fromMode);
      if (fromGov) sessionStorage.setItem("fromGov", fromGov);
      if (fromProp) sessionStorage.setItem("fromProp", fromProp);

      // 2. Remove query parameters from the browser address bar immediately
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  // To Call it from database and storage
  const [independenceMilestones, setIndependenceMilestones] = useState([]);

  // Export State
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");

  // New Export Modal State
  const [isFullExportModalOpen, setIsFullExportModalOpen] = useState(false);
  const [exportConfig, setExportConfig] = useState({
    format: "pdf", // 'pdf' or 'zip'
    timeframe: "all", // 'all' or 'custom'
    startDate: "",
    endDate: "",
  });

  // Calculate progress: let's assume 10 sessions represents 100% independence for the visual
  const kwsCount = kwsDocs.length;
  const maxSessions = 50;
  const progressPercentage = Math.min((kwsCount / maxSessions) * 100, 100);

  // Helper to clear canvas
  const clearSignature = () => sigCanvas.current?.clear();

  const [sessionDate, setSessionDate] = useState(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });

  // Save signature logic
  const saveSignature = async () => {
    if (sigCanvas.current.isEmpty()) {
      return toast.error("Please provide a signature first");
    }

    const signatureData = sigCanvas.current
      .getTrimmedCanvas()
      .toDataURL("image/png");

    try {
      const targetTable =
        signingContext.table === "support"
          ? "support_logs"
          : "kws_finalized_records";

      const column =
        signingContext.type === "user"
          ? "service_user_signature"
          : "support_worker_signature";

      const { error } = await supabase
        .from(targetTable)
        .update({ [column]: signatureData })
        .eq("id", signingContext.logId);

      if (error) throw error;

      toast.success("Signature saved successfully");
      setIsSignatureModalOpen(false);

      // Clear the canvas for next time
      clearSignature();

      // Refresh the table data
      fetchAllData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to save signature");
    }
  };

  const [sortOrder, setSortOrder] = useState("desc"); // 'desc' = youngest first, 'asc' = oldest first
  const [sortConfig, setSortConfig] = useState({
    key: "session_date",
    direction: "desc",
  });

  const toggleSortOrder = () => {
    setSortConfig((prev) => ({
      key: "session_date",
      direction:
        prev.key === "session_date" && prev.direction === "asc"
          ? "desc"
          : "asc",
    }));
  };

  const sortedLogs = [...logs].sort((a, b) => {
    let aValue = a[sortConfig.key] || "";
    let bValue = b[sortConfig.key] || "";

    // Date sorting logic
    if (sortConfig.key === "session_date") {
      const dateA = new Date(aValue);
      const dateB = new Date(bValue);
      return sortConfig.direction === "asc" ? dateA - dateB : dateB - dateA;
    }

    // Alphabetical sorting logic (Staff & Type)
    aValue = aValue.toString().toLowerCase();
    bValue = bValue.toString().toLowerCase();

    if (sortConfig.direction === "asc") {
      return aValue.localeCompare(bValue);
    } else {
      return bValue.localeCompare(aValue);
    }
  });

  const [activeTab, setActiveTab] = useState("about");

  // 2. Read the initial tab parameter from URL on load
  useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const tabParam = searchParams.get("tab");
      if (tabParam) {
        setActiveTab(tabParam);
      }
    }
  }, []);

  // 3. Helper handler to change the tab and update the URL cleanly without reloading
  const handleTabChange = (value) => {
    setActiveTab(value);

    if (typeof window !== "undefined") {
      // 1. Capture the existing URL search params
      const currentParams = new URLSearchParams(window.location.search);

      // 2. Simply update or append the active tab
      currentParams.set("tab", value);

      // 3. Push the complete combined query string back to the router
      router.push(`/service-users/${id}?${currentParams.toString()}`, {
        scroll: false,
      });
    } else {
      router.push(`/service-users/${id}?tab=${value}`, { scroll: false });
    }
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      // 1. Main Profile
      const { data: user, error: userError } = await supabase
        .from("service_user_intake")
        .select("*")
        .eq("id", id)
        .single();
      if (userError) throw userError;

      // 2. Support Logs
      const { data: supportLogs } = await supabase
        .from("support_logs")
        .select("*")
        .eq("service_user_id", id)
        .order("session_date", { ascending: false });

      // 3. KWS Dropdown options
      const { data: dropdownData } = await supabase
        .from("kws_documents")
        .select("id, kws_name, doc_url, media_url");

      // 4. KWS Table Records
      const { data: tableData } = await supabase
        .from("kws_finalized_records")
        .select("*")
        .eq("service_user_id", id)
        .order("session_date", { ascending: false });

      // 1. Fetch from Independence Journey
      const { data: journeyData } = await supabase
        .from("Independence Journey")
        .select("*")
        .eq("service_user_id", id);

      // 2. Fetch from KWS Finalized Records
      const { data: kwsData } = await supabase
        .from("kws_finalized_records")
        .select("*")
        .eq("service_user_id", id);

      const itemMap = new Map();

      // First, add all KWS records to the map
      (kwsData || []).forEach((item) => {
        itemMap.set(item.id, { ...item, source: "kws" });
      });

      // Second, add Journey records.
      // If an ID matches one from KWS, this will OVERWRITE it.
      (journeyData || []).forEach((item) => {
        itemMap.set(item.id, { ...item, source: "journey" });
      });

      // Convert the Map back to an array and sort
      const combinedIndependence = Array.from(itemMap.values()).sort(
        (a, b) => new Date(b.session_date) - new Date(a.session_date),
      );

      setUserData(user);
      setLogs(supportLogs || []);
      setExistingKWSList(dropdownData || []);
      setIndependenceMilestones(combinedIndependence);
      setKwsDocs(tableData || []);
    } catch (err) {
      console.error(err);
      toast.error("Profile not found");
      router.push("/service-users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [id]);

  // Add this function to handle the database deletion(Support Plan)
  const handleDeleteLog = (log) => {
    setLogToDelete(log);
    setDeleteConfirmText(""); // Reset text when opening modal
  };

  const confirmDeleteLog = async () => {
    // 1. Pattern Check: Double check the text matches "DELETE"
    if (deleteConfirmText !== "DELETE") {
      return toast.error("Please type DELETE to confirm");
    }

    setIsDeleting(true);
    try {
      // 2. Step 1: Delete from Storage first using the exact file_path from DB
      // This matches the ${id}/${fileName} structure from SupportLogNewPage
      if (logToDelete.file_path) {
        const { error: storageError } = await supabase.storage
          .from("support_documents")
          .remove([logToDelete.file_path]);

        if (storageError) {
          console.error("Storage cleanup error:", storageError.message);
          // We continue to ensure the DB record is removed even if the file is missing
        }
      }

      // 3. Step 2: Delete from Database
      const { error: dbError } = await supabase
        .from("support_logs")
        .delete()
        .eq("id", logToDelete.id);

      if (dbError) throw dbError;

      toast.success("Support log and file deleted successfully");
      setLogToDelete(null);
      setDeleteConfirmText("");
      fetchAllData(); // Refresh your table list
    } catch (err) {
      console.error(err);
      toast.error("Deletion failed");
    } finally {
      setIsDeleting(false);
    }
  };

  // --- KWS LOGIC ---
  const handleKWSSelect = (e) => {
    const kwsId = e.target.value;
    setSelectedKWSId(kwsId);
    if (kwsId === "new") {
      setKwsName("");
      setDocUrl(null);
      setMediaUrl(null);
      return;
    }
    const selected = existingKWSList.find((k) => k.id.toString() === kwsId);
    if (selected) {
      setKwsName(selected.kws_name);
      setDocUrl(selected.doc_url);
      setMediaUrl(selected.media_url);
    }
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const isDoc = type === "about_file";
    const isProfile = type === "profile_image";

    // Loading states
    if (isDoc) setIsUploadingDoc(true);
    if (isProfile) setIsUploadingProfile(true); // Or use a specific profile loading state

    try {
      // 1. Generate Path: UUID / category / timestamp_filename
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${type}.${fileExt}`;
      const filePath = `${id}/${type}/${fileName}`;

      // 2. Upload to Storage (Using the correct bucket)
      const { error: uploadError } = await supabase.storage
        .from("service-user-intake-docs")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 3. Get Public URL
      const { data: urlData } = supabase.storage
        .from("service-user-intake-docs")
        .getPublicUrl(filePath);

      // 4. Update Database
      // map the 'type' to the actual database column name
      const dbField = isProfile ? "profile_image_url" : "about_file_url";

      const { error: dbError } = await supabase
        .from("service_user_intake")
        .update({ [dbField]: urlData.publicUrl })
        .eq("id", id);

      if (dbError) throw dbError;

      // 5. Update Local State
      setUserData({ ...userData, [dbField]: urlData.publicUrl });
      toast.success(
        `${isProfile ? "Profile photo" : "About document"} updated!`,
      );
    } catch (error) {
      console.error("Upload Error:", error);
      toast.error("Upload failed: " + error.message);
    } finally {
      setIsUploadingDoc(false);
      setIsUploadingProfile(false);
    }
  };

  const handleKWSFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    // Determine if this is a KWS upload or a Profile upload
    const isKWS = type === "doc" || type === "media";
    const isProfile = type === "profile_image";
    const isAbout = type === "about_file";

    // 1. Set Loading States
    if (type === "doc") setIsUploadingDoc(true);
    if (type === "media") setIsUploadingMedia(true);
    if (isProfile || isAbout) setLoading(true);
    if (isProfile) setIsUploadingProfile(true);

    try {
      // 2. Select the correct bucket and path
      // KWS files go to 'kws-attachments', others go to 'service-user-intake-docs'
      const bucket = isKWS ? "kws-attachments" : "service-user-intake-docs";
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${type}.${fileExt}`;
      const filePath = `${id}/${type}/${fileName}`;

      // 3. Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 4. Get Public URL
      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      // 5. Route the result based on the type
      if (isKWS) {
        // For KWS, we just update the local URL state
        // This URL is saved to the DB later when finalizeKWS() is called
        if (type === "doc") setDocUrl(urlData.publicUrl);
        if (type === "media") setMediaUrl(urlData.publicUrl);
        toast.success(`${type === "doc" ? "Document" : "Media"} uploaded!`);
      } else {
        // For Profile/About, update the 'service_user_intake' table immediately
        const dbField = isProfile ? "profile_image_url" : "about_file_url";

        const { error: dbError } = await supabase
          .from("service_user_intake")
          .update({ [dbField]: urlData.publicUrl })
          .eq("id", id);

        if (dbError) throw dbError;

        setUserData({ ...userData, [dbField]: urlData.publicUrl });
        toast.success("Profile updated successfully!");
      }
    } catch (error) {
      console.error("Upload Error:", error);
      toast.error("Upload failed: " + error.message);
    } finally {
      setIsUploadingDoc(false);
      setIsUploadingMedia(false);
      setLoading(false);
      setIsUploadingProfile(false);
    }
  };

  const finalizeKWS = async () => {
    if (!kwsName) return toast.error("Please provide a session title");

    try {
      const extractPath = (url) => {
        if (!url) return null;
        const parts = url.split("/kws-attachments/");
        return parts.length > 1 ? parts[1] : null;
      };

      const payload = {
        service_user_id: id,
        organisation_id: userData?.organisation_id ?? null,
        kws_name: kwsName,
        session_date: sessionDate,
        doc_url: docUrl,
        media_url: mediaUrl,
        doc_storage_path: extractPath(docUrl),
        media_storage_path: extractPath(mediaUrl),
        is_manual_entry: selectedKWSId === "new",
      };

      // --- UPDATED LOGIC START ---
      if (editingId) {
        // If editingId exists, update the specific row
        const { error } = await supabase
          .from("kws_finalized_records")
          .update(payload)
          .eq("id", editingId);

        if (error) throw error;
        toast.success("Session updated successfully");
      } else {
        // If no editingId, it's a brand new record
        const { error } = await supabase
          .from("kws_finalized_records")
          .insert([payload]);

        if (error) throw error;
        toast.success("Session saved successfully");
      }
      // --- UPDATED LOGIC END ---

      // Cleanup UI State
      setIsUploadModalOpen(false);
      setEditingId(null); // CRITICAL: Reset the ID so the next "New" entry doesn't update this one
      setDocUrl(null);
      setMediaUrl(null);
      setKwsName("");
      fetchAllData();
    } catch (err) {
      console.error("Save Error:", err);
      toast.error("Failed to save: " + err.message);
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirmText !== "DELETE")
      return toast.error("Type DELETE to confirm");
    if (!docToDelete) return;

    try {
      // 1. Identify files to remove from Storage
      // We use the storage paths saved during finalizeKWS
      const filesToRemove = [];
      if (docToDelete.doc_storage_path)
        filesToRemove.push(docToDelete.doc_storage_path);
      if (docToDelete.media_storage_path)
        filesToRemove.push(docToDelete.media_storage_path);

      // This will successfully find "john_doe/file.pdf" and delete it
      await supabase.storage.from("kws-attachments").remove(filesToRemove);

      // 2. DELETE FROM STORAGE FIRST
      if (filesToRemove.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("kws-attachments")
          .remove(filesToRemove);

        if (storageError) {
          console.error("Storage cleanup failed:", storageError);
          // We continue to DB deletion so the UI stays in sync,
          // but we log the error for the admin.
        }
      }

      // 3. DELETE FROM DATABASE SECOND
      const { error: dbError } = await supabase
        .from("kws_finalized_records")
        .delete()
        .eq("id", docToDelete.id);

      if (dbError) throw dbError;

      toast.success("Record and files permanently removed");

      // Cleanup UI State
      setDocToDelete(null);
      setDeleteConfirmText("");
      fetchAllData();
    } catch (error) {
      console.error("Deletion Error:", error);
      toast.error("Failed to delete record: " + error.message);
    }
  };

  // 1. Update handleCloseModal to include auto-delete logic
  const handleCloseModal = async () => {
    // --- AUTO-DELETE ON CANCEL ---
    // If the user uploaded files but is now closing the modal WITHOUT saving (finalizing),
    // we must delete those files from storage to prevent "orphans".
    const filesToDelete = [];

    const extractPath = (url) => {
      if (!url) return null;
      const parts = url.split("/kws-attachments/");
      return parts.length > 1 ? parts[1] : null;
    };

    if (docUrl) filesToDelete.push(extractPath(docUrl));
    if (mediaUrl) filesToDelete.push(extractPath(mediaUrl));

    if (filesToDelete.length > 0) {
      try {
        await supabase.storage
          .from("kws-attachments")
          .remove(filesToDelete.filter(Boolean));
        console.log("Cleanup: Orphaned files removed from storage.");
      } catch (err) {
        console.error("Cleanup Error:", err);
      }
    }

    // --- RESET STATE ---
    setIsUploadModalOpen(false);
    setKwsName("");
    setDocUrl(null);
    setMediaUrl(null);
    setSelectedKWSId("new");
    setEditingId(null);
  };

  const handleNewDocUpload = async () => {
    if (!newDocName || !selectedFile) {
      return toast.error("Please provide both a name and a file.");
    }

    setIsUploading(true);
    try {
      const fileExt = selectedFile.name.split(".").pop();
      // Path format: UUID/field/timestamp_name.ext
      const filePath = `${id}/${uploadTargetField}/${Date.now()}_${newDocName.replace(/\s+/g, "_")}.${fileExt}`;

      // 1. Upload to Storage
      const { error: uploadError } = await supabase.storage
        .from("service-user-intake-docs")
        .upload(filePath, selectedFile);

      if (uploadError) throw uploadError;

      // 2. Get Public URL
      const { data: urlData } = supabase.storage
        .from("service-user-intake-docs")
        .getPublicUrl(filePath);

      // 3. Update Database (Append to existing array)
      const newEntry = {
        name: newDocName,
        url: urlData.publicUrl,
        file_path: filePath,
        uploaded_at: new Date().toISOString(),
      };

      const updatedArray = [...(userData[uploadTargetField] || []), newEntry];

      const { error: dbError } = await supabase
        .from("service_user_intake")
        .update({ [uploadTargetField]: updatedArray })
        .eq("id", id);

      if (dbError) throw dbError;

      toast.success(`${newDocName} uploaded successfully!`);

      // Refresh local state
      setUserData({ ...userData, [uploadTargetField]: updatedArray });

      // Close and Reset
      setIsUploadModalsOpen(false);
      setNewDocName("");
      setSelectedFile(null);
    } catch (error) {
      console.error(error);
      toast.error("Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleExportLogs = (type) => {
    let logsToExport = logs;

    // Filter by date range if 'custom' is selected
    if (type === "custom") {
      if (!exportStartDate || !exportEndDate) {
        return toast.error("Please select both a start and end date.");
      }

      const start = new Date(exportStartDate).getTime();
      const end = new Date(exportEndDate);
      end.setHours(23, 59, 59, 999);
      const endTime = end.getTime();

      logsToExport = logs.filter((log) => {
        const logTime = new Date(log.session_date).getTime();
        return logTime >= start && logTime <= endTime;
      });
    }

    if (logsToExport.length === 0) {
      return toast.error("No logs found for the selected date range.");
    }

    // Initialize jsPDF in landscape mode
    const doc = new jsPDF("landscape");

    // Add Document Title
    doc.setFontSize(16);
    // doc.setTextColor(18, 61, 43); // #123d2b
    doc.setTextColor(0, 0, 0);
    doc.text(
      `${userData?.service_user_name || "Resident"} - Support Logs`,
      14,
      20,
    );

    // Add Date Range Subtitle if applicable
    if (type === "custom") {
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(
        `Date Range: ${new Date(exportStartDate).toLocaleDateString()} to ${new Date(exportEndDate).toLocaleDateString()}`,
        14,
        28,
      );
    }

    // Prepare Data for the Table
    const tableData = logsToExport.map((log) => [
      new Date(log.session_date).toLocaleDateString(),
      log.support_worker_name || "",
      (log.session_type || "").toUpperCase(),
      log.duration || "",
      log.notes || "",
      log.file_url
        ? {
            content: "View Document",
            // Make the text look like a link
            styles: { textColor: [0, 112, 201], fontStyle: "bold" },
            url: log.file_url, // Store the URL for the hook below
          }
        : "None",
    ]);

    // Generate the Styled Table
    autoTable(doc, {
      startY: type === "custom" ? 35 : 30,
      head: [
        [
          "DATE ↓ (YOUNGEST)",
          "STAFF",
          "TYPE",
          "DURATION",
          "NOTES",
          "ATTACHMENT",
        ],
      ],
      body: tableData,
      theme: "plain",
      styles: {
        font: "helvetica",
        fontSize: 9,
        textColor: [40, 40, 40],
        lineColor: [240, 240, 240],
        lineWidth: { bottom: 0.5 },
        cellPadding: { top: 6, right: 6, bottom: 6, left: 4 },
        valign: "middle",
      },
      headStyles: {
        fillColor: [255, 253, 208], // Cream background (#FFFDD0)
        textColor: [0, 0, 0], // Black text
        fontStyle: "bold",
        fontSize: 8,
        halign: "left",
      },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 35 },
        1: { fontStyle: "bold", cellWidth: 35, textColor: [0, 0, 0] },
        2: { cellWidth: 30, fontSize: 8 },
        3: { cellWidth: 25 },
        4: { cellWidth: "auto", textColor: [100, 100, 100] },
        5: { fontStyle: "italic", textColor: [150, 150, 150], cellWidth: 35 },
      },
      margin: { top: 30, right: 14, bottom: 20, left: 14 },

      // NEW: Hook to inject clickable links
      didDrawCell: function (data) {
        // Check if we are in the "Attachment" column (index 5) and the cell has a URL
        if (data.column.index === 5 && data.cell.raw && data.cell.raw.url) {
          // doc.link creates an invisible clickable rectangle over the cell coordinates
          doc.link(
            data.cell.x,
            data.cell.y,
            data.cell.width,
            data.cell.height,
            {
              url: data.cell.raw.url,
            },
          );
        }
      },

      didDrawPage: function (data) {
        // Add footer with page numbers
        const str = "Page " + doc.internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          str,
          data.settings.margin.left,
          doc.internal.pageSize.height - 10,
        );
      },
    });

    // Save and download the PDF
    const fileName = `${userData?.service_user_name || "Service_User"}_Support_Logs.pdf`;
    doc.save(fileName.replace(/\s+/g, "_"));

    // Cleanup states
    setIsExportModalOpen(false);
    setExportStartDate("");
    setExportEndDate("");
    toast.success("PDF exported successfully!");
  };

  // For Exporting both Support logs and KWS
  const handleExportProfile = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const userName = userData?.service_user_name || "Resident";
    const cream = [245, 240, 230]; // #f5f0e6
    const black = [0, 0, 0];

    // --- 1. Background & Letterhead Framing ---
    // Set page background to Cream
    doc.setFillColor(...cream);
    doc.rect(0, 0, 210, 297, "F");

    // Top Black Bar
    doc.setFillColor(...black);
    doc.rect(0, 10, 210, 12, "F");

    // Logo Square (Top Left)
    doc.rect(15, 0, 45, 35, "F");
    doc.setTextColor(...cream);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Kenley", 20, 15);
    doc.text("Group", 20, 22);
    doc.setFontSize(6);
    doc.setFont("helvetica", "normal");
    doc.text("HOMES WITH A HEARTBEAT", 20, 28);

    // Footer Black Bar
    doc.setFillColor(...black);
    doc.rect(0, 282, 210, 15, "F");

    // Footer Text (Contact Info)
    doc.setTextColor(...cream);
    doc.setFontSize(8);
    doc.text("01733 567888 - 07429690208", 15, 291);
    doc.text("kenleygroup.co.uk", 90, 291);
    doc.text("217 St. Pauls Road, Peterborough, PE1 3EH", 145, 291);

    // --- 2. Profile Content ---
    doc.setTextColor(...black);
    doc.setFontSize(22);
    doc.text(userName.toUpperCase(), 15, 55);

    doc.setFontSize(10);
    doc.text(`PROPERTY: ${userData?.property_name || "N/A"}`, 15, 62);
    doc.text(`REPORT GENERATED: ${new Date().toLocaleDateString()}`, 15, 67);

    // --- 3. Support Logs Table ---
    doc.setFontSize(12);
    doc.text("SUPPORT LOGS & ATTACHMENTS", 15, 80);

    const logRows = logs.map((log) => [
      new Date(log.session_date).toLocaleDateString(),
      log.support_worker_name || "",
      (log.session_type || "").toUpperCase(),
      log.duration || "",
      log.notes || "",
      log.file_url ? { content: "View Document", url: log.file_url } : "NONE",
    ]);

    autoTable(doc, {
      startY: 85,
      head: [["DATE ↓", "STAFF", "TYPE", "DUR", "NOTES", "FILE"]],
      body: logRows,
      theme: "plain",
      styles: {
        font: "helvetica",
        fontSize: 8,
        textColor: black,
        lineColor: [200, 200, 200],
        lineWidth: { bottom: 0.1 },
        cellPadding: 4,
      },
      headStyles: {
        fillColor: black,
        textColor: cream,
        fontStyle: "bold",
      },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 25 },
        4: { cellWidth: 60 },
        5: { fontStyle: "bold" },
      },
      didDrawCell: (data) => {
        if (data.column.index === 5 && data.cell.raw?.url) {
          doc.link(
            data.cell.x,
            data.cell.y,
            data.cell.width,
            data.cell.height,
            { url: data.cell.raw.url },
          );
        }
      },
    });

    // --- 4. KWS Table ---
    const kwsStartY = doc.lastAutoTable.finalY + 15;
    if (kwsStartY < 260) {
      // Check for page overflow
      doc.text("KEY WORKING SESSIONS", 15, kwsStartY);

      const kwsRows = kwsDocs.map((kws) => [
        kws.kws_name || "Untitled",
        kws.doc_url ? { content: "VIEW DOCUMENT", url: kws.doc_url } : "N/A",
        kws.media_url ? { content: "VIEW VIDEO", url: kws.media_url } : "N/A",
      ]);

      autoTable(doc, {
        startY: kwsStartY + 5,
        head: [["SESSION TITLE", "DOC LINK", "VIDEO LINK"]],
        body: kwsRows,
        theme: "plain",
        headStyles: { fillColor: black, textColor: cream },
        styles: { fontSize: 8, textColor: black },
        didDrawCell: (data) => {
          if (
            (data.column.index === 1 || data.column.index === 2) &&
            data.cell.raw?.url
          ) {
            doc.link(
              data.cell.x,
              data.cell.y,
              data.cell.width,
              data.cell.height,
              { url: data.cell.raw.url },
            );
          }
        },
      });
    }

    // Save the document
    const fileName = `${userName.replace(/\s+/g, "_")}_Record.pdf`;
    doc.save(fileName);
    toast.success("PDF Exported in Black & Cream format");
  };

  const handleFullProfileExport = async () => {
    const { format, timeframe, startDate, endDate } = exportConfig;

    if (timeframe === "custom" && (!startDate || !endDate)) {
      return toast.error("Please select a valid date range");
    }

    toast.info(`Preparing your ${format.toUpperCase()} export...`);

    try {
      if (format === "zip") {
        await generateZipExport(timeframe, startDate, endDate);
      } else {
        // PDF Only logic
        handleExportProfile();
      }
      setIsFullExportModalOpen(false);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Export failed. Please try again.");
    }
  };

  const generateZipExport = async (timeframe, start, end) => {
    const zip = new JSZip();
    const residentName = userData?.service_user_name || "TESTING USER";
    const folderName = `${residentName}_Export`.replace(/\s+/g, "_");
    const mainFolder = zip.folder(folderName);
    const attachmentsFolder = mainFolder.folder("attachments");

    const doc = new jsPDF("p", "mm", "a4");

    // Colors based on your preferences
    const creamBackground = [255, 253, 208]; // #FFFDD0
    const blackText = [0, 0, 0];

    // Apply Cream Background to the entire page
    doc.setFillColor(...creamBackground);
    doc.rect(
      0,
      0,
      doc.internal.pageSize.width,
      doc.internal.pageSize.height,
      "F",
    );

    // --- HEADER SECTION ---
    doc.setTextColor(...blackText);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Kenley Group", 105, 20, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("HOMES WITH A HEARTBEAT", 105, 26, { align: "center" });

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(residentName.toUpperCase(), 14, 40);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(
      `PROPERTY: ${userData?.property_name || "217-219 St Pauls"}`,
      14,
      46,
    );
    doc.text(`REPORT GENERATED: ${new Date().toLocaleDateString()}`, 14, 52);

    // --- SUPPORT LOGS & ATTACHMENTS ---
    doc.setFont("helvetica", "bold");
    doc.text("SUPPORT LOGS & ATTACHMENTS", 14, 62);

    autoTable(doc, {
      startY: 65,
      head: [["DATE", "STAFF", "TYPE", "DUR", "NOTES", "FILE"]],
      body: logs.map((log) => [
        new Date(log.session_date).toLocaleDateString(),
        log.staff_name || "N/A",
        log.type || "GENERAL",
        log.duration || "01:00",
        log.notes || "N/A",
        log.file_url ? "View Document" : "N/A",
      ]),
      headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255] },
      bodyStyles: { fillColor: creamBackground, textColor: blackText },
      alternateRowStyles: { fillColor: [245, 245, 220] }, // Slightly darker cream for stripes
      theme: "striped",
    });

    // --- KEY WORKING SESSIONS ---
    const currentY = doc.lastAutoTable.finalY + 10;
    doc.setFont("helvetica", "bold");
    doc.text("KEY WORKING SESSIONS", 14, currentY);

    autoTable(doc, {
      startY: currentY + 3,
      head: [["SESSION TITLE", "DOC LINK", "VIDEO LINK"]],
      body: kwsDocs.map((kws) => [
        kws.title || "N/A",
        kws.doc_url ? "VIEW DOCUMENT" : "N/A",
        kws.video_url ? "VIEW VIDEO" : "N/A", // Links shown in table
      ]),
      headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255] },
      bodyStyles: { fillColor: creamBackground, textColor: blackText },
      theme: "grid",
    });

    // --- FOOTER SECTION ---
    const finalY = doc.internal.pageSize.height - 15;
    doc.setFontSize(8);
    doc.setTextColor(50);
    doc.text(
      "01733 567888 - 07429690208 | kenleygroup.co.uk",
      105,
      finalY - 4,
      { align: "center" },
    );
    doc.text("217 St. Pauls Road, Peterborough, PE1 3EH", 105, finalY, {
      align: "center",
    });

    const pdfBlob = doc.output("blob");
    mainFolder.file("Summary_Report.pdf", pdfBlob);

    // --- FILE ATTACHMENTS (In the ZIP) ---
    const fetchPromises = [];
    const addFileToZip = async (url, fileName) => {
      try {
        const response = await fetch(url);
        if (!response.ok) return;
        const blob = await response.blob();
        attachmentsFolder.file(fileName, blob);
      } catch (err) {
        console.error(`Failed to fetch ${fileName}`);
      }
    };

    // Naming Support Logs based on your reference[cite: 4, 5]
    logs.forEach((log, i) => {
      if (log.file_url) {
        const date = new Date(log.session_date).toISOString().split("T")[0];
        const ext = log.file_url.split(".").pop().split("?")[0];
        const name = `Support_Log_${date}_${log.staff_name || "Staff"}.${ext}`;
        fetchPromises.push(addFileToZip(log.file_url, name));
      }
    });

    // Naming KWS docs[cite: 4, 5]
    kwsDocs.forEach((kws, i) => {
      if (kws.doc_url) {
        const ext = kws.doc_url.split(".").pop().split("?")[0];
        const name = `KWS_Doc_${kws.title?.replace(/\s+/g, "_") || i}.${ext}`;
        fetchPromises.push(addFileToZip(kws.doc_url, name));
      }
      // We do NOT add video files to the ZIP to prevent timeout, but the link remains in the PDF
    });

    await Promise.allSettled(fetchPromises);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${folderName}.zip`);
    toast.success("Export successful!");
  };

  const handleDeleteItem = async (field, docToDelete) => {
    const documentName =
      docToDelete?.name ||
      (field === "profile_image_url" ? "your profile photo" : "this document");
    const confirm = window.confirm(
      `Are you sure you want to delete "${documentName}"?`,
    );
    if (!confirm) return;

    try {
      const bucketName = "service-user-intake-docs";

      // const filePath = docToDelete.file_path || docToDelete.path;

      // 2. Extract the correct path for Supabase Storage
      let filePath = docToDelete?.file_path || docToDelete?.path;

      if (field === "profile_image_url" && userData?.profile_image_url) {
        const parts = userData.profile_image_url.split(`/${bucketName}/`);
        if (parts.length > 1) filePath = parts[1];
      }

      if (filePath) {
        const { error: storageError } = await supabase.storage
          .from(bucketName)
          .remove([filePath]);

        if (storageError) {
          console.error("Storage Error:", storageError);
          // We continue to DB update even if storage fails to keep UI in sync,
          // or you can return here if you want strict deletion.
        }
      }

      // 3. Update the Database
      // let updatedData;
      // if (field === "independence_passport") {
      //   updatedData = null; // Reset single object
      // } else {
      //   // Filter out the item from the array (Onboarding/Additional)
      //   updatedData = userData[field].filter(
      //     (item) => item.file_path !== filePath,
      //   );
      // }

      // 3. Update the Database safely based on field type
      let updatedData;
      if (field === "independence_passport" || field === "profile_image_url") {
        updatedData = null; // Reset single string or object fields to null
      } else {
        // Filter out the item from arrays (Onboarding/Additional Docs)
        updatedData = (userData[field] || []).filter(
          (item) => item.file_path !== filePath,
        );
      }

      const { error: dbError } = await supabase
        .from("service_user_intake")
        .update({ [field]: updatedData })
        .eq("id", id);

      if (dbError) throw dbError;

      // 4. Update Local State for instant UI feedback
      setUserData((prev) => ({
        ...prev,
        [field]: updatedData,
      }));

      toast.success("Document deleted successfully");
    } catch (err) {
      console.error("Delete operation failed:", err);
      toast.error("Failed to delete the document");
    }
  };

  // --- Add this near your other delete functions (approx. line 270) ---
  const handleConfirmDeleteAll = async () => {
    if (deleteConfirmText !== "DELETE ALL") {
      return toast.error("Please type DELETE ALL to confirm");
    }

    setIsDeleting(true);
    try {
      if (deleteAllTarget === "logs") {
        // 1. Clear Support Log Storage
        const logPaths = logs.map((l) => l.file_path).filter(Boolean);
        if (logPaths.length > 0) {
          await supabase.storage.from("support_documents").remove(logPaths);
        }
        // 2. Clear Database
        const { error } = await supabase
          .from("support_logs")
          .delete()
          .eq("service_user_id", id);
        if (error) throw error;
        toast.success("All support logs deleted");
      } else {
        // 3. Clear KWS Storage
        const kwsPaths = kwsDocs
          .flatMap((d) => [d.doc_storage_path, d.media_storage_path])
          .filter(Boolean);
        if (kwsPaths.length > 0) {
          await supabase.storage.from("kws-attachments").remove(kwsPaths);
        }
        // 4. Clear Database
        const { error } = await supabase
          .from("kws_finalized_records")
          .delete()
          .eq("service_user_id", id);
        if (error) throw error;
        toast.success("All KWS records deleted");
      }

      setIsDeleteAllModalOpen(false);
      setDeleteConfirmText("");
      fetchAllData(); // Refresh UI
    } catch (err) {
      console.error(err);
      toast.error("Bulk deletion failed");
    } finally {
      setIsDeleting(false);
    }
  };

  // const openDocument = (url) => {
  //   if (!url) return;

  //   setIsIframeLoading(true); // 1. Trigger loading spinner state

  //   const extension = url.split(".").pop().toLowerCase();
  //   const nativeBrowsers = ["pdf", "jpg", "jpeg", "png", "webp"];
  //   let processedUrl = url;

  //   if (
  //     !nativeBrowsers.includes(extension) &&
  //     ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
  //   ) {
  //     processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
  //   }

  //   setPreviewCtx({ isOpen: true, url: processedUrl });
  // };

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
      processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(
        url,
      )}`;
    }

    setPreviewCtx({
      url: processedUrl,
    });
  };

  const closePreview = () => {
    setPreviewCtx({ url: "" });
    setIsIframeLoading(false);
  };

  // --- Helper: Document Link Card ---
  const DocCard = ({ title, url, onDelete }) => {
    if (!url) return null;

    return (
      <div className="flex items-center justify-between p-4 bg-white border border-black rounded-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[#e6f2ec] rounded-lg text-black">
            <FileText size={18} />
          </div>
          <span className="text-sm font-bold text-black truncate max-w-40">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => openDocument(url)}
            className="p-2 text-black hover:bg-[#e6f2ec] rounded-lg border border-transparent hover:border-black/10"
          >
            <ExternalLink size={16} />
          </button>
          {onDelete && (
            <button
              onClick={onDelete}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg border border-red-100"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    );
  };

  // --- NEW COMPONENT: Independence Timeline ---
  const IndependenceTimeline = ({ id, sessions, progress, onAddClick }) => (
    <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl border border-black/5 shadow-sm space-y-6 sm:space-y-8 max-w-full overflow-hidden">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-black/5 pb-4 sm:pb-6">
        <div>
          <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tighter text-black">
            Independence Journey
          </h3>
          <p className="text-black/50 text-[10px] font-bold uppercase tracking-widest mt-1">
            {sessions.length} / 50 Milestones Achieved
          </p>
        </div>
        <Button
          onClick={onAddClick}
          className="bg-black hover:bg-black/80 text-white rounded-full px-5 sm:px-6 text-xs sm:text-sm w-full sm:w-auto h-10 shadow-sm transition-colors"
        >
          <Plus className="mr-2 h-4 w-4 shrink-0" /> Add Independence
        </Button>
      </div>

      {/* Progress Bar Container */}
      <div className="space-y-2">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-wider text-black">
          <span>Current Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="relative h-2.5 w-full bg-[#F5F5F0] rounded-full overflow-hidden border border-black/5">
          <div
            className="absolute top-0 left-0 h-full bg-black transition-all duration-1000 ease-out rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Vertical Timeline Wrapper */}
      <div className="space-y-4 sm:space-y-6 relative before:absolute before:left-2.75 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-black/10">
        {sessions.length > 0 ? (
          sessions.map((doc) => (
            <div
              key={doc.id}
              onClick={() =>
                router.push(`/service-users/${id}/independence/${doc.id}`)
              }
              className="relative pl-8 sm:pl-10 group flex flex-col sm:flex-row justify-between 
              items-start sm:items-center cursor-pointer hover:bg-black/2 p-2.5 sm:p-3 
              rounded-xl transition-all border border-transparent hover:border-black/5 gap-3"
            >
              {/* Timeline Bullet Node indicator point */}
              <div className="absolute left-0 top-3.25 sm:top-1/2 sm:-translate-y-1/2 w-5.5 h-5.5 sm:w-6 sm:h-6 rounded-full bg-white border-2 border-black flex items-center justify-center group-hover:scale-105 transition-transform z-10">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-black" />
              </div>

              {/* Title Header text wrapper elements */}
              <div className="flex flex-col min-w-0 flex-1 pr-2">
                <h4 className="text-base sm:text-lg font-bold text-black leading-snug wrap-break-word">
                  {doc.kws_name}
                </h4>
                {/* Optional description lines can be re-enabled here safely */}
                {/* <p className="text-xs text-black/60 italic line-clamp-2 mt-0.5 break-words">
                  {doc.service_user_notes || doc.notes || "Milestone achieved"}
                </p> */}
              </div>

              {/* Edit Milestone Call to Action */}
              <div
                className="w-full sm:w-auto pt-1 sm:pt-0 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <Link
                  href={`/service-users/${id}/independence/${doc.id}/edit`}
                  className="block w-full sm:w-auto"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    className="border border-black/10 rounded-full h-8 px-4 text-[10px] font-black uppercase w-full sm:w-auto bg-white hover:bg-gray-50 text-black shadow-sm transition-all flex items-center justify-center"
                  >
                    <Edit className="h-3 w-3 mr-2 shrink-0" /> Edit Milestone
                  </Button>
                </Link>
              </div>
            </div>
          ))
        ) : (
          /* Empty State Dashboard View Layout block */
          <div className="py-12 px-4 text-center border-2 border-dashed border-black/10 rounded-2xl bg-[#F5F5F0]/20">
            <p className="text-black/40 font-bold uppercase text-[10px] tracking-widest">
              Waiting for first milestone
            </p>
          </div>
        )}
      </div>
    </div>
  );

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center ">
        <Loader2 className="animate-spin text-blac" size={40} />
      </div>
    );

  return (
    <div className="min-h-screen py-10 px-4">
      <div className="w-full max-w-6xl mx-auto space-y-6 md:space-y-8 px-4 sm:px-6">
        {/* TOP NAV */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
          <Button
            variant="ghost"
            // onClick={() => router.push("/service-users")}
            // onClick={() => router.back()}
            onClick={() => router.push(backUrl)}
            className="text-black w-full sm:w-auto justify-center sm:justify-start"
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
          </Button>
          <Link href={`/service-users/${id}/edit`} className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="border-black text-black w-full sm:w-auto justify-center"
            >
              <Edit className="mr-2 h-4 w-4" /> Edit Profile
            </Button>
          </Link>
        </div>

        {/* HERO HEADER */}
        <div className="bg-[#FFFDD0] p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl flex flex-col-reverse md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start gap-4 w-full">
            <div className="space-y-2 w-full">
              <h1 className="text-2xl sm:text-3xl text-black font-bold uppercase wrap-break-word">
                {userData?.service_user_name}
              </h1>

              <div className="flex flex-col items-center md:items-start gap-3">
                <div className="flex items-center gap-2 text-slate-500 justify-center md:justify-start">
                  <Home className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-bold uppercase tracking-tight wrap-break-word">
                    {userData?.property_name || "No Property Assigned"}
                  </span>
                </div>

                {/* Export Button under Name and Address */}
                <Button
                  onClick={() => setIsFullExportModalOpen(true)}
                  className="bg-black hover:bg-[#FFFDF6] text-white hover:text-black font-bold text-xs h-9 w-full sm:w-fit px-6 mt-2 transition-colors duration-200"
                >
                  <Download className="mr-2 h-4 w-4" /> EXPORT FULL PROFILE
                </Button>
              </div>
            </div>
          </div>

          {/* Profile Image Section */}
          <div className="relative group">
            <div className="h-32 w-32 rounded-2xl border-4 border-white shadow-xl overflow-hidden bg-white flex items-center justify-center relative">
              {isUploadingProfile ? (
                <div className="flex flex-col items-center justify-center w-full h-full bg-slate-50 text-slate-400">
                  <Loader2 className="animate-spin text-black" size={24} />
                  <span className="text-[9px] font-black uppercase mt-1">
                    Uploading...
                  </span>
                </div>
              ) : userData?.profile_image_url ? (
                <>
                  <img
                    src={userData.profile_image_url}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                  <button
                    onClick={() => handleDeleteItem("profile_image_url")}
                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full shadow-lg z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center w-full h-full bg-slate-50 text-slate-400 group-hover:bg-slate-100 transition-colors cursor-pointer relative">
                  <ImageIcon className="h-8 w-8 mb-1" />
                  <span className="text-[10px] font-bold uppercase tracking-tighter">
                    No Photo
                  </span>
                  {/* Hidden Input for fancy upload triggering */}
                  <input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={(e) => handleFileUpload(e, "profile_image")}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="space-y-6"
        >
          {/* <TabsList className="bg-[#e8e1d6] p-1 border border-[#e1dbd2] overflow-x-auto justify-start h-auto">
            <TabsTrigger
              value="about"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              About Me
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Support Logs
            </TabsTrigger>
            <TabsTrigger
              value="documents"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Documents
            </TabsTrigger>
            <TabsTrigger
              value="Independence_passport"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Independence Passport
            </TabsTrigger>
            <TabsTrigger
              value="onboarding"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Onboarding
            </TabsTrigger>
            <TabsTrigger
              value="personal_independence"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Independence Journey
            </TabsTrigger>
            <TabsTrigger
              value="kws"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Key Working Session
            </TabsTrigger>
          </TabsList> */}

          {/* <TabsList className="flex flex-wrap justify-start gap-1 h-auto bg-[#e8e1d6] p-1 
            border border-[#e1dbd2] w-full">
            <TabsTrigger
              value="about"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              About Me
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              className="data-[state=active]:bg-black data-[state=active]:text-white"
            >
              Support Logs
            </TabsTrigger>
            <TabsTrigger
              value="documents"
              className="data-[state=active]:bg-black data-[state=active]:text-white 
              whitespace-normal text-center"
            >
              Documents
            </TabsTrigger>
            <TabsTrigger
              value="Independence_passport"
              className="data-[state=active]:bg-black data-[state=active]:text-white 
              whitespace-normal text-center"
            >
              Independence Passport
            </TabsTrigger>
            <TabsTrigger
              value="onboarding"
              className="data-[state=active]:bg-black data-[state=active]:text-white 
              whitespace-normal text-center"
            >
              Onboarding
            </TabsTrigger>
            <TabsTrigger
              value="personal_independence"
              className="data-[state=active]:bg-black data-[state=active]:text-white
              whitespace-normal text-center"
            >
              Independence Journey
            </TabsTrigger>
            <TabsTrigger
              value="kws"
              className="data-[state=active]:bg-black data-[state=active]:text-white
              whitespace-normal text-center"
            >
              Key Working Session
            </TabsTrigger>
          </TabsList> */}

          <div className="w-full bg-[#e8e1d6] p-1.5 border border-[#e1dbd2] rounded-lg mb-28 max-[420px]:mb-52 sm:mb-20 md:mb-12 lg:mb-8 xl:mb-6">
            {/* <TabsList className="h-auto w-full flex flex-wrap gap-1.5 justify-start bg-transparent p-0 border-0">
              <TabsTrigger
                value="about"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 rounded-md"
              >
                About Me
              </TabsTrigger>
              <TabsTrigger
                value="logs"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                Support Logs
              </TabsTrigger>
              <TabsTrigger
                value="voice"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                My Voice
              </TabsTrigger>    
              <TabsTrigger
                value="incidents"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                Serious Incidents
              </TabsTrigger>
              <TabsTrigger
                value="correspondence"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                Correspondence
              </TabsTrigger>
              <TabsTrigger
                value="qualityAssurance"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                Quality Assurance
              </TabsTrigger>
              <TabsTrigger
                value="documents"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                Documents
              </TabsTrigger>
              <TabsTrigger
                value="Independence_passport"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                Independence Passport
              </TabsTrigger>
              <TabsTrigger
                value="onboarding"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                Onboarding
              </TabsTrigger>
             
              <TabsTrigger
                value="kws"
                className="data-[state=active]:bg-black data-[state=active]:text-white 
                text-xs sm:text-sm px-3 py-1.5 sm:px-1 sm:py-0 rounded-md"
              >
                Key Working Session
              </TabsTrigger>
            </TabsList> */}

            <TabsList className="h-auto w-full grid grid-cols-2 sm:grid-cols-5 gap-2 bg-transparent p-0 border-0">
              <TabsTrigger
                value="about"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                About Me
              </TabsTrigger>
              <TabsTrigger
                value="medical"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                Medical
              </TabsTrigger>
              {/* <TabsTrigger
  value="accommodation"
  className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
>
  Property & Room
</TabsTrigger> */}
              <TabsTrigger
                value="logs"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                Support Logs
              </TabsTrigger>
              <TabsTrigger
                value="audit"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                Audit
              </TabsTrigger>
              {/* <TabsTrigger
    value="voice"
    className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
  >
    My Voice
  </TabsTrigger>    
  <TabsTrigger
    value="incidents"
    className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
  >
    Serious Incidents
  </TabsTrigger>
  <TabsTrigger
    value="correspondence"
    className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
  >
    Correspondence
  </TabsTrigger>
  <TabsTrigger
    value="qualityAssurance"
    className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
  >
    Quality Assurance
  </TabsTrigger> */}
              <TabsTrigger
                value="documents"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                Documents
              </TabsTrigger>
              <TabsTrigger
                value="Independence_passport"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                Independence Passport
              </TabsTrigger>
              <TabsTrigger
                value="onboarding"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                Onboarding
              </TabsTrigger>
              <TabsTrigger
                value="kws"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                Key Working Session
              </TabsTrigger>
              <TabsTrigger
                value="ypguide"
                className="data-[state=active]:bg-black data-[state=active]:text-white text-xs sm:text-sm px-3 py-2 rounded-md text-center border"
              >
                YP Guide
              </TabsTrigger>
            </TabsList>
          </div>

          {/* CLEAN REDIRECTED TABS CONTENT */}
          <TabsContent value="about">
            <AboutMeTab
              userData={userData}
              handleFileUpload={handleFileUpload}
              isUploadingDoc={isUploadingDoc}
              handleDeleteItem={handleDeleteItem}
              openDocument={openDocument} // <-- Added this line to pass down the viewer logic
              onProfileUpdate={fetchAllData}
            />
          </TabsContent>

          <TabsContent value="medical">
            <MedicalTab userData={userData} onProfileUpdate={fetchAllData} />
          </TabsContent>

          {/* <TabsContent value="accommodation">
            <PropertyAssignmentTab
              userData={userData}
              onProfileUpdate={fetchAllData}
            />
          </TabsContent> */}

          <TabsContent value="audit">
            <AuditTab logs={logs} userData={userData} />
          </TabsContent>

          <TabsContent value="logs">
            <SupportLogsTab
              logs={logs} // <-- Added
              id={id} // <-- Added
              sortOrder={sortOrder} // <-- Added
              router={router} // <-- Added
              sortedLogs={sortedLogs}
              setSelectedLog={setSelectedLog}
              handleDeleteLog={handleDeleteLog}
              handleCopy={handleCopy}
              copiedId={copiedId}
              setIsExportModalOpen={setIsExportModalOpen}
              setDeleteAllTarget={setDeleteAllTarget}
              setIsDeleteAllModalOpen={setIsDeleteAllModalOpen}
              toggleSortOrder={toggleSortOrder}
              sortConfig={sortConfig}
              setSortConfig={setSortConfig}
              openDocument={openDocument}
            />
          </TabsContent>

          {/* <TabsContent value="voice">
            <MyVoiceTab
              logs={logs} // <-- Added
              id={id} // <-- Added
              sortOrder={sortOrder} // <-- Added
              router={router} // <-- Added
              sortedLogs={sortedLogs}
              setSelectedLog={setSelectedLog}
              handleDeleteLog={handleDeleteLog}
              handleCopy={handleCopy}
              copiedId={copiedId}
              setIsExportModalOpen={setIsExportModalOpen}
              setDeleteAllTarget={setDeleteAllTarget}
              setIsDeleteAllModalOpen={setIsDeleteAllModalOpen}
              toggleSortOrder={toggleSortOrder}
              sortConfig={sortConfig}
              setSortConfig={setSortConfig}
              openDocument={openDocument}
            />
          </TabsContent> */}

          {/* <TabsContent value="incidents">
            <SeriousIncidentsList
            />
          </TabsContent>

          <TabsContent value="correspondence">
            <CorrespondenceTab />
          </TabsContent>

          <TabsContent value="qualityAssurance">
            <QualityAssuranceTab />
          </TabsContent> */}

          <TabsContent value="documents">
            <DocumentsTab
              userData={userData}
              setUploadTargetField={setUploadTargetField}
              setIsUploadModalsOpen={setIsUploadModalsOpen}
              handleDeleteItem={handleDeleteItem}
              openDocument={openDocument} // <-- Added this line to route the viewer handler
            />
          </TabsContent>

          <TabsContent value="Independence_passport">
            <IndependencePassportTab
              userData={userData}
              setUploadTargetField={setUploadTargetField}
              setIsUploadModalsOpen={setIsUploadModalsOpen}
              handleDeleteItem={handleDeleteItem}
              openDocument={openDocument} // <-- Added this line to pass down the viewer logic
            />
          </TabsContent>

          <TabsContent value="onboarding">
            <OnboardingDocumentsTab
              userData={userData}
              setUploadTargetField={setUploadTargetField}
              setIsUploadModalsOpen={setIsUploadModalsOpen}
              handleDeleteItem={handleDeleteItem}
              openDocument={openDocument}
            />
          </TabsContent>

          {/* <TabsContent value="personal_independence">
            <IndependenceJourneyTab
              id={id}
              independenceMilestones={independenceMilestones}
              progressPercentage={progressPercentage}
              router={router}
              IndependenceTimeline={IndependenceTimeline}
            />
          </TabsContent> */}

          <TabsContent value="kws">
            <KeyWorkingSessionsTab
              kwsDocs={kwsDocs}
              setIsUploadModalOpen={setIsUploadModalOpen}
              setSelectedKWSId={setSelectedKWSId}
              setEditingId={setEditingId}
              setKwsName={setKwsName}
              setDocUrl={setDocUrl}
              setMediaUrl={setMediaUrl}
              setSessionDate={setSessionDate}
              setViewingMedia={setViewingMedia}
              setDocToDelete={setDocToDelete}
              setDeleteAllTarget={setDeleteAllTarget}
              setIsDeleteAllModalOpen={setIsDeleteAllModalOpen}
              openDocument={openDocument}
            />
          </TabsContent>
          <TabsContent value="ypguide">
            <YPGuideTab
              userData={userData}
              setUploadTargetField={setUploadTargetField}
              setIsUploadModalsOpen={setIsUploadModalsOpen}
              handleDeleteItem={handleDeleteItem}
              openDocument={openDocument}
            />
          </TabsContent>
        </Tabs>

        {/* =======================
            DOCUMENT PREVIEW
        ======================= */}

        {previewCtx.url && (
          // <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center">

          //   <div className="relative w-[95vw] h-[95vh] bg-white rounded-xl overflow-hidden shadow-2xl">
          <div
            className="fixed inset-0 z-50 bg-[#111b21] backdrop-blur-sm flex items-center justify-center"
            onClick={closePreview}
          >
            <div
              className="relative w-full h-full bg-[#202c33] rounded-xl overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="h-14 px-5 border-b flex items-center justify-between bg-dark-50 text-white">
                <div>
                  {/* <h3 className="font-semibold text-sm text-white/80">
                    Document Preview
                  </h3> */}

                  {/* <p className="text-xs text-white/80">
                    Secure document viewer
                  </p> */}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={closePreview}
                    className="h-10 w-10 rounded-full hover:bg-dark-100 flex items-center justify-center text-white"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="relative h-[calc(95vh-56px)] bg-zinc-100">
                {isIframeLoading && (
                  <div className="absolute inset-0 z-20 bg-white/80 flex flex-col items-center justify-center gap-4">
                    <Loader2 className="w-10 h-10 animate-spin" />

                    <p className="text-xs uppercase tracking-wider text-gray-600">
                      Loading document...
                    </p>
                  </div>
                )}

                <iframe
                  src={previewCtx.url}
                  title="Document Preview"
                  className="w-full h-full border-0"
                  onLoad={() => setIsIframeLoading(false)}
                />
              </div>
            </div>
          </div>
        )}

        {/* MODALS - EXACTLY AS IN COMMENTED PART */}
        {/* <Dialog open={isUploadModalOpen} onOpenChange={(open) => !open && handleCloseModal()}> */}
        <Dialog
          open={isUploadModalOpen}
          onOpenChange={(open) => {
            if (!open) handleCloseModal(); // This catches the 'X' and clicking outside
          }}
        >
          <DialogContent className="sm:max-w-lg bg-[#fbf8f2]">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-blCK">
                Finalize Session Record
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
                  Link to Existing Session (Optional)
                </label>
                <select
                  value={selectedKWSId}
                  onChange={handleKWSSelect}
                  className="w-full p-2 border rounded-lg bg-white"
                >
                  <option value="new">-- Manual Entry --</option>
                  {existingKWSList.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.kws_name}
                    </option>
                  ))}
                </select>
              </div>
              <Separator />
              <div>
                <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
                  Session Title
                </label>
                <Input
                  value={kwsName}
                  onChange={(e) => setKwsName(e.target.value)}
                  placeholder="Title"
                />
              </div>
              {/* <div>
                <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
                  Date & Time
                </label>
                <Input
                  type="datetime-local"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                />
              </div> */}
              <div className="grid grid-cols-1 gap-4">
                <div
                  onClick={() => document.getElementById("doc-up").click()}
                  className="border-2 border-dashed p-4 text-center cursor-pointer rounded-xl"
                >
                  <input
                    id="doc-up"
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => handleKWSFileUpload(e, "doc")}
                  />
                  {isUploadingDoc ? (
                    <Loader2 className="animate-spin mx-auto" />
                  ) : (
                    <FileText
                      className={`mx-auto ${docUrl ? "text-green-500" : ""}`}
                    />
                  )}
                  <span className="text-[10px] font-bold block mt-1 uppercase">
                    {docUrl ? "Document Linked ✓" : "Click to Upload Doc"}
                  </span>
                </div>
                <div
                  onClick={() => document.getElementById("med-up").click()}
                  className="border-2 border-dashed p-4 text-center cursor-pointer rounded-xl"
                >
                  <input
                    id="med-up"
                    type="file"
                    className="hidden"
                    accept="video/*,image/*"
                    onChange={(e) => handleKWSFileUpload(e, "media")}
                  />
                  {isUploadingMedia ? (
                    <Loader2 className="animate-spin mx-auto" />
                  ) : (
                    <Video
                      className={`mx-auto ${mediaUrl ? "text-green-500" : ""}`}
                    />
                  )}
                  <span className="text-[10px] font-bold block mt-1 uppercase">
                    {mediaUrl ? "Media Linked ✓" : "Click to Upload Media"}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handleCloseModal}
                >
                  Cancel
                </Button>
                <Button className="flex-2 bg-black" onClick={finalizeKWS}>
                  Save Final Record
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* DELETE CONFIRMATION */}
        <Dialog
          open={!!docToDelete}
          onOpenChange={(open) => !open && setDocToDelete(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-red-600 flex items-center gap-2">
                <ShieldAlert /> Confirm Deletion
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm">
                Type <span className="font-bold text-red-600">DELETE</span> to
                confirm.
              </p>
              <Input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
              />
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setDocToDelete(null)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  disabled={deleteConfirmText !== "DELETE"}
                  onClick={confirmDelete}
                >
                  Delete
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* MEDIA VIEWER */}
        {/* <Dialog
          open={!!viewingMedia}
          onOpenChange={() => setViewingMedia(null)}
        >
          <DialogContent className="max-w-3xl">
            {/* Add these two lines to fix the error */}
        {/* <DialogHeader>
              <DialogTitle className="sr-only">Media Preview</DialogTitle>
              <DialogDescription className="sr-only">
                Viewing uploaded session evidence media.
              </DialogDescription>
            </DialogHeader>

            {viewingMedia && (
              <div className="pt-4">
                {viewingMedia.match(/\.(mp4|webm|mov)$/i) ? (
                  <video
                    src={viewingMedia}
                    controls
                    autoPlay
                    className="w-full"
                  />
                ) : (
                  <img src={viewingMedia} alt="Evidence" className="w-full" />
                )}
              </div>
            )}
          </DialogContent>
        </Dialog> */}
        {/* =======================
              MEDIA PREVIEW
        ======================= */}

        {viewingMedia && (
          <div
            className="fixed inset-0 z-50 bg-[#111b21] backdrop-blur-sm flex items-center justify-center"
            onClick={() => setViewingMedia(null)}
          >
            <div
              className="relative w-full h-full bg-[#202c33] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="h-14 px-5 border-b border-white/10 flex items-center justify-between bg-[#202c33] text-white">
                <h3 className="text-sm font-medium">Media Preview</h3>

                <button
                  onClick={() => setViewingMedia(null)}
                  className="h-10 w-10 rounded-full hover:bg-white/10 flex items-center justify-center transition"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="relative h-[calc(100vh-56px)] flex items-center justify-center bg-[#111b21]">
                {isMediaLoading && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                    <Loader2 className="w-10 h-10 animate-spin text-white" />
                  </div>
                )}

                {viewingMedia.match(/\.(mp4|webm|mov)$/i) ? (
                  <video
                    src={viewingMedia}
                    controls
                    autoPlay
                    className="max-w-full max-h-full rounded-lg"
                    onLoadedData={() => setIsMediaLoading(false)}
                  />
                ) : (
                  <img
                    src={viewingMedia}
                    alt="Evidence"
                    className="max-w-full max-h-full object-contain"
                    onLoad={() => setIsMediaLoading(false)}
                  />
                )}
              </div>
            </div>
          </div>
        )}
        <Dialog open={isUploadModalsOpen} onOpenChange={setIsUploadModalsOpen}>
          <DialogContent className="fixed left-[50%] top-[50%] z-100 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] border-[#e1dbd2] bg-[#fdfbf7] p-6 shadow-2xl duration-200">
            <DialogHeader>
              <DialogTitle className="text-black">
                Upload New Document
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-black/20">
                  Document Name
                </label>
                <Input
                  placeholder="e.g. Health Certificate"
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-black/20">
                  Select File
                </label>
                <Input
                  type="file"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                  className="cursor-pointer"
                />
              </div>
              <Button
                onClick={handleNewDocUpload}
                disabled={isUploading}
                className="w-full bg-black hover:bg-[#fffdfg] text-white hover:text-black"
              >
                {isUploading ? (
                  <Loader2 className="animate-spin mr-2" />
                ) : (
                  "Start Upload"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Support */}
        <Dialog open={!!logToDelete} onOpenChange={() => setLogToDelete(null)}>
          <DialogContent className="bg-[#fdfbf7] border-[#e1dbd2]">
            <DialogHeader>
              <DialogTitle className="text-black flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-600" /> Confirm
                Deletion
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <p className="text-sm text-gray-600">
                This will permanently delete the support log and its associated
                file. To confirm, please type{" "}
                <span className="font-bold text-red-600">DELETE</span> below:
              </p>
              <Input
                placeholder="Type DELETE to confirm"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="border-[#e1dbd2] focus:ring-red-500"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setLogToDelete(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDeleteLog}
                disabled={isDeleting || deleteConfirmText !== "DELETE"}
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Delete Record
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* SUPPORT LOG DETAIL POPUP */}
        <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
          <DialogContent className="sm:max-w-125 border-[#e1dbd2] rounded-xl flex flex-col max-h-[90vh]">
            <DialogHeader className="border-b border-[#f7f2e9] pb-4 shrink-0">
              <DialogTitle className="text-black flex items-center gap-2">
                <ClipboardList className="h-5 w-5" /> Support Log Details
              </DialogTitle>
            </DialogHeader>

            {/* SCROLLABLE AREA START */}
            <div className="py-6 space-y-6 overflow-y-auto flex-1 pr-2 custom-scrollbar">
              {selectedLog && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Date & Time
                      </Label>
                      <p className="text-sm font-bold text-black">
                        {new Date(
                          selectedLog.session_date,
                        ).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Duration
                      </Label>
                      <p className="text-sm font-bold text-black">
                        {selectedLog.duration}
                      </p>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Support Worker
                      </Label>
                      <p className="text-sm font-bold text-black">
                        {selectedLog.support_worker_name}
                      </p>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Session Type
                      </Label>
                      <div>
                        <Badge className="bg-black text-white text-[10px] uppercase">
                          {selectedLog.session_type}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Follow Up Date
                      </Label>
                      <p className="text-sm font-bold text-black">
                        {selectedLog.follow_up_date}
                      </p>
                    </div>
                    <div>
                      <Label className="text-[10px] font-black uppercase text-gray-400">
                        Session Mode
                      </Label>
                      <p className="text-sm font-bold capitalize text-black">
                        {selectedLog.session_mode}
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#fcfcfc] border border-[#e1dbd2] p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <Label className="text-[10px] font-black uppercase text-gray-400 block">
                        Detailed Notes
                      </Label>
                      <button
                        onClick={() => {
                          if (selectedLog?.notes) {
                            navigator.clipboard.writeText(selectedLog.notes);
                            toast.success("Notes copied to clipboard");
                          }
                        }}
                        className="flex items-center gap-1 text-[10px] font-black text-black 
                        transition-colors uppercase"
                      >
                        <Copy className="h-3 w-3" /> Copy
                      </button>
                    </div>
                    {/* Notes will wrap and expand this container, which is now scrollable */}
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {selectedLog.notes ||
                        "No notes provided for this session."}
                    </p>
                  </div>

                  {/* <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#f7f2e9]">
            <div>
              <Label className="text-[10px] text-gray-400 uppercase font-bold">User Sign</Label>
              <div className="h-20 border rounded bg-white flex items-center justify-center mt-1">
                {selectedLog.service_user_signature ? (
                  <img src={selectedLog.service_user_signature} className="h-full object-contain" alt="User Sign" />
                ) : (
                  <span className="text-xs text-gray-300 italic">Pending</span>
                )}
              </div>
            </div>
            <div>
              <Label className="text-[10px] text-gray-400 uppercase font-bold">Worker Sign</Label>
              <div className="h-20 border rounded bg-white flex items-center justify-center mt-1">
                {selectedLog.support_worker_signature ? (
                  <img src={selectedLog.support_worker_signature} className="h-full object-contain" alt="Worker Sign" />
                ) : (
                  <span className="text-xs text-gray-300 italic">Pending</span>
                )}
              </div>
            </div>
          </div> */}

                  {selectedLog.file_url && (
                    <div className="flex items-center justify-between p-3 border border-black/20 bg-[#f1f8f5] rounded-lg">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-black" />
                        <span className="text-xs font-bold text-black">
                          Attached Record
                        </span>
                      </div>
                      <Button
                        size="sm"
                        className="bg-black hover:bg-[#fffdf6] text-white hover:text-black h-8 text-[10px] font-black"
                        onClick={() => openDocument(selectedLog.file_url)}
                      >
                        VIEW ATTACHMENT
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
            {/* SCROLLABLE AREA END */}

            <DialogFooter className="border-t border-[#f7f2e9] pt-4 shrink-0">
              <Button
                variant="outline"
                onClick={() => setSelectedLog(null)}
                className="w-full"
              >
                Close Record
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* SIGNATURE DRAWING MODAL */}
        <Dialog
          open={isSignatureModalOpen}
          onOpenChange={setIsSignatureModalOpen}
        >
          <DialogContent className="sm:max-w-md bg-[#fdfbf7]">
            <DialogHeader>
              <DialogTitle className="text-black flex items-center gap-2">
                <Edit className="w-5 h-5" />
                {signingContext?.type === "user"
                  ? "Service User Signature"
                  : "Support Worker Signature"}
              </DialogTitle>
              <DialogDescription>
                Please draw your signature in the box below.
              </DialogDescription>
            </DialogHeader>

            <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
              <SignatureCanvas
                ref={sigCanvas}
                penColor="black"
                canvasProps={{
                  width: 445,
                  height: 200,
                  className: "signature-canvas cursor-crosshair",
                }}
              />
            </div>

            <div className="flex justify-between items-center gap-3">
              <Button
                variant="ghost"
                onClick={clearSignature}
                className="text-gray-500 text-xs"
              >
                Clear Canvas
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsSignatureModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-black hover:bg-[#FFFDF6] text-white hover:text-black"
                  onClick={saveSignature}
                >
                  Confirm & Save
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete All Modal - from Support Logs and KWS Records */}
        <Dialog
          open={isDeleteAllModalOpen}
          onOpenChange={setIsDeleteAllModalOpen}
        >
          <DialogContent className="sm:max-w-md bg-white">
            <DialogHeader>
              <DialogTitle className="text-red-600 flex items-center gap-2 font-black">
                <ShieldAlert className="w-5 h-5" /> DANGER: DELETE ALL RECORDS
              </DialogTitle>
              <DialogDescription className="font-bold text-black/80">
                This will permanently delete ALL{" "}
                {deleteAllTarget === "logs" ? "Support Logs" : "KWS Records"}{" "}
                and their attached files for this resident.
              </DialogDescription>
            </DialogHeader>

            <div className="p-4 bg-red-50 rounded-lg border border-red-100">
              <Label className="text-[10px] uppercase font-black text-red-600 mb-2 block">
                Type "DELETE ALL" to confirm
              </Label>
              <Input
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE ALL"
                className="border-red-200 focus:ring-red-500"
              />
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setIsDeleteAllModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleConfirmDeleteAll}
                disabled={deleteConfirmText !== "DELETE ALL" || isDeleting}
              >
                {isDeleting ? "Deleting..." : "Permanently Delete Everything"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* EXPORT LOGS MODAL */}
        <Dialog open={isExportModalOpen} onOpenChange={setIsExportModalOpen}>
          <DialogContent className="sm:max-w-md bg-[#FFFDD0] border border-black">
            <DialogHeader>
              <DialogTitle className="text-black flex items-center gap-2">
                <Download className="w-5 h-5" /> Export Support Logs
              </DialogTitle>
              <DialogDescription className="text-black/70">
                Choose to export all historical logs or filter by a specific
                date range. The file will download as a CSV.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Custom Date Range Export */}
              <div className="space-y-4 bg-white p-4 rounded-xl border border-black/10">
                <Label className="text-xs font-bold uppercase text-black">
                  Export Date Range
                </Label>
                <div className="flex gap-4">
                  <div className="flex-1 space-y-2">
                    <Label className="text-[10px] text-gray-500 uppercase">
                      Start Date
                    </Label>
                    <Input
                      type="date"
                      value={exportStartDate}
                      onChange={(e) => setExportStartDate(e.target.value)}
                      className="bg-white border-[#e1dbd2]"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label className="text-[10px] text-gray-500 uppercase">
                      End Date
                    </Label>
                    <Input
                      type="date"
                      value={exportEndDate}
                      onChange={(e) => setExportEndDate(e.target.value)}
                      className="bg-white border-[#e1dbd2]"
                    />
                  </div>
                </div>
                <Button
                  className="w-full bg-black hover:bg-[#FFFDF6] text-white hover:text-black"
                  onClick={() => handleExportLogs("custom")}
                >
                  Export Selected Range
                </Button>
              </div>

              <div className="flex items-center gap-4">
                <Separator className="flex-1 bg-black/20" />
                <span className="text-xs font-bold text-black/40 uppercase">
                  OR
                </span>
                <Separator className="flex-1 bg-black/20" />
              </div>

              {/* Export All Logs */}
              <div>
                <Button
                  variant="outline"
                  className="w-full border-black text-black bg-transparent hover:bg-white"
                  onClick={() => handleExportLogs("all")}
                >
                  Export All Logs
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog
          open={isFullExportModalOpen}
          onOpenChange={setIsFullExportModalOpen}
        >
          <DialogContent className="sm:max-w-md bg-[#fdfbf7] border-black">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-black flex items-center gap-2">
                <FileText /> Export Options
              </DialogTitle>
              <DialogDescription>
                Select the format and date range for the resident's full record.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* 1. Format Selection */}
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase text-gray-400">
                  File Format
                </Label>
                <div className="flex gap-3">
                  <Button
                    variant={
                      exportConfig.format === "pdf" ? "default" : "outline"
                    }
                    className={
                      exportConfig.format === "pdf"
                        ? "bg-black flex-1"
                        : "flex-1 border-black"
                    }
                    onClick={() =>
                      setExportConfig({ ...exportConfig, format: "pdf" })
                    }
                  >
                    PDF Only
                  </Button>
                  <Button
                    variant={
                      exportConfig.format === "zip" ? "default" : "outline"
                    }
                    className={
                      exportConfig.format === "zip"
                        ? "bg-black flex-1"
                        : "flex-1 border-black"
                    }
                    onClick={() =>
                      setExportConfig({ ...exportConfig, format: "zip" })
                    }
                  >
                    ZIP Bundle (Inc. Media)
                  </Button>
                </div>
              </div>

              {/* 2. Timeframe Selection */}
              <div className="space-y-3">
                <Label className="text-[10px] font-black uppercase text-gray-400">
                  Timeframe
                </Label>
                <div className="flex gap-3">
                  <Button
                    variant={
                      exportConfig.timeframe === "all" ? "secondary" : "outline"
                    }
                    className={`flex-1 ${exportConfig.timeframe === "all" ? "bg-[#FFFDD0] border-black" : "border-gray-200"}`}
                    onClick={() =>
                      setExportConfig({ ...exportConfig, timeframe: "all" })
                    }
                  >
                    Export All
                  </Button>
                  <Button
                    variant={
                      exportConfig.timeframe === "custom"
                        ? "secondary"
                        : "outline"
                    }
                    className={`flex-1 ${exportConfig.timeframe === "custom" ? "bg-[#FFFDD0] border-black" : "border-gray-200"}`}
                    onClick={() =>
                      setExportConfig({ ...exportConfig, timeframe: "custom" })
                    }
                  >
                    Custom Range
                  </Button>
                </div>
              </div>

              {/* 3. Date Inputs (Conditional) */}
              {exportConfig.timeframe === "custom" && (
                <div className="grid grid-cols-2 gap-4 p-4 bg-white border border-black/10 rounded-xl animate-in fade-in slide-in-from-top-2">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold">Start Date</Label>
                    <Input
                      type="date"
                      value={exportConfig.startDate}
                      onChange={(e) =>
                        setExportConfig({
                          ...exportConfig,
                          startDate: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold">End Date</Label>
                    <Input
                      type="date"
                      value={exportConfig.endDate}
                      onChange={(e) =>
                        setExportConfig({
                          ...exportConfig,
                          endDate: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="bg-[#f7f2e9] -m-6 p-6 mt-2">
              <Button
                variant="ghost"
                onClick={() => setIsFullExportModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                className="bg-black hover:bg-[#FFFDF6] text-white hover:text-black px-8"
                onClick={handleFullProfileExport}
              >
                Generate {exportConfig.format.toUpperCase()}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Document View Modal */}
        {/* <Dialog
          open={previewCtx.isOpen}
          onOpenChange={(open) => {
            if (!open) {
              setPreviewCtx({ isOpen: false, url: "" });
              setIsIframeLoading(false);
            }
          }}
        >
          <DialogContent className="max-w-5xl h-[85vh] p-0 flex flex-col bg-white overflow-hidden border border-black/20">
            <DialogHeader className="p-4 border-b border-black/10 bg-[#f7f2e9]">
              <DialogTitle className="text-sm font-bold tracking-wider uppercase">
                Document Preview
              </DialogTitle>
            </DialogHeader>
            <div className="flex-1 w-full h-full bg-zinc-100 relative">
              {/* Loading Indicator Overlay */}
        {/* {isIframeLoading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-black" />
                  <p className="text-xs font-bold text-gray-500 tracking-wide uppercase">
                    Fetching Document Context...
                  </p>
                </div>
              )}

              {previewCtx.url ? (
                <iframe
                  src={previewCtx.url}
                  title="Document Viewer"
                  className="w-full h-full border-none"
                  onLoad={() => setIsIframeLoading(false)} // Turn off loading indicator when browser finishes rendering
                />
              ) : (
                <div className="flex items-center justify-center h-full text-xs text-gray-400 italic">
                  No active document resource selected.
                </div>
              )}
            </div>
          </DialogContent> */}
        {/* </Dialog>} */}
      </div>
    </div>
  );
}
