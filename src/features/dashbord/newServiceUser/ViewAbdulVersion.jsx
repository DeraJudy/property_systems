"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  User,
  ClipboardList,
  BookOpen,
  MessageSquare,
  Sprout,
  Fingerprint,
  Heart,
  HeartPulse,
  GraduationCap,
  Wallet,
  ShieldCheck,
  Home,
  Copy,
  ArrowLeft,
  Users,
  Video,
  ImageIcon, 
  Download,
  ShieldAlert,
  Plus,
  Trash2,
  Edit,
  Loader2,
  FileText,
  ExternalLink,
  File,
} from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import Link from "next/link";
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
import { Separator } from "@/components/ui/separator";

import AboutMeTab from "@/components/service_user_profile/AboutMeTab";
import DailyLogs from "@/components/service_user_profile/DailyLogs";
import KeyWorkingSessionsTab from "@/components/service_user_profile/Keyworkingsessions";
import Support_Planning from "@/components/service_user_profile/Support_Planning";
import { supabase } from "@/lib/supabase";
import AdditionalDocumentsTab from "@/components/service_user_profile/AdditionalDocumentTab";
import OutcomeContainer from "@/components/service_user_profile/Outcomes";
import IdentityStatusSection from "@/components/service_user_profile/Identity_Status"
import HealthWellbeingSection from "@/components/service_user_profile/Health_Wellbeing"
import ProfessionalFeedbackContainer from "@/components/service_user_profile/ProfessionalFeedback";
import EducationWorkContainer from "@/components/service_user_profile/Education_Work";
import IndependenceMoneySection from "@/components/service_user_profile/IndependenceMoney";
import SafeguardingContainer from "@/components/service_user_profile/Safeguarding";
import AccommodationSectionContainer from "@/components/service_user_profile/Accommodation_Rights";


// const supabase = createClient();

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

// 1. At the top of your function, extract the parent parameters from window location
let backUrl = "/service-users";
if (typeof window !== "undefined") {
  const currentParams = new URLSearchParams(window.location.search);
  const fromMode = currentParams.get("fromMode");
  const fromGov = currentParams.get("fromGov");
  const fromProp = currentParams.get("fromProp");

  const returnParams = new URLSearchParams();
  if (fromMode) returnParams.append("fromMode", fromMode);
  if (fromGov) returnParams.append("fromGov", fromGov);
  if (fromProp) returnParams.append("fromProp", fromProp);

  const queryStr = returnParams.toString();
  if (queryStr) {
    backUrl = `/service-users?${queryStr}`;
  }
}

export default function RegwellDashboard() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id || "1";

  // Basic View Data Sync & Layout Engine State
  const [activeTab, setActiveTab] = useState(0); // Set to default '2' (Daily logs) as per design layout
  const [userData, setUserData] = useState(null);
  const [logs, setLogs] = useState([]);
  const [kwsDocs, setKwsDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [copiedId, setCopiedId] = useState(null);

  // State for controlling the document preview modal
  const [previewCtx, setPreviewCtx] = useState({ /*isOpen: false,*/ url: "" });
  const [isIframeLoading, setIsIframeLoading] = useState(false); // Add this line

  const handleCopy = (log) => {
    const textToCopy = `${log.session_date} - ${log.session_type}: ${log.notes}`;
    navigator.clipboard.writeText(textToCopy);

    // Set the ID of the copied log to show the feedback
    setCopiedId(log.id);

    // Hide it after 2 seconds
    setTimeout(() => setCopiedId(null), 2000);
  };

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

  // const handleFileUpload = async (e, type) => {
  //   const file = e.target.files[0];
  //   if (!file) return;

  //   const isDoc = type === "about_file";
  //   const isProfile = type === "profile_image";

  //   // Loading states
  //   if (isDoc) setIsUploadingDoc(true);
  //   if (isProfile) setLoading(true); // Or use a specific profile loading state

  //   try {
  //     // 1. Generate Path: UUID / category / timestamp_filename
  //     const fileExt = file.name.split(".").pop();
  //     const fileName = `${Date.now()}_${type}.${fileExt}`;
  //     const filePath = `${id}/${type}/${fileName}`;

  //     // 2. Upload to Storage (Using the correct bucket)
  //     const { error: uploadError } = await supabase.storage
  //       .from("service-user-intake-docs")
  //       .upload(filePath, file);

  //     if (uploadError) throw uploadError;

  //     // 3. Get Public URL
  //     const { data: urlData } = supabase.storage
  //       .from("service-user-intake-docs")
  //       .getPublicUrl(filePath);

  //     // 4. Update Database
  //     // map the 'type' to the actual database column name
  //     const dbField = isProfile ? "profile_image_url" : "about_file_url";

  //     const { error: dbError } = await supabase
  //       .from("service_user_intake")
  //       .update({ [dbField]: urlData.publicUrl })
  //       .eq("id", id);

  //     if (dbError) throw dbError;

  //     // 5. Update Local State
  //     setUserData({ ...userData, [dbField]: urlData.publicUrl });
  //     toast.success(
  //       `${isProfile ? "Profile photo" : "About document"} updated!`,
  //     );
  //   } catch (error) {
  //     console.error("Upload Error:", error);
  //     toast.error("Upload failed: " + error.message);
  //   } finally {
  //     setIsUploadingDoc(false);
  //     setLoading(false);
  //   }
  // };

  const handleFileUpload = async (e, type) => {
  const file = e.target.files[0];
  if (!file) return;

  const isDoc = type === "about_file";
  const isProfile = type === "profile_image";

  // 1. Align loading states with your JSX conditions
  if (isDoc) setIsUploadingDoc(true);
  if (isProfile) setIsUploadingImage(true); // Matches your JSX condition: isUploadingImage

  try {
    // 2. Generate Path: UUID / category / timestamp_filename
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}_${type}.${fileExt}`;
    const filePath = `${id}/${type}/${fileName}`;

    // 3. Upload to Storage
    const { error: uploadError } = await supabase.storage
      .from("service-user-intake-docs")
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    // 4. Get Public URL
    const { data: urlData } = supabase.storage
      .from("service-user-intake-docs")
      .getPublicUrl(filePath);

    // 5. Update Database column maps
    const dbField = isProfile ? "profile_image_url" : "about_file_url";

    const { error: dbError } = await supabase
      .from("service_user_intake")
      .update({ [dbField]: urlData.publicUrl })
      .eq("id", id);

    if (dbError) throw dbError;

    // 6. Update Local State smoothly
    setUserData((prev) => ({ 
      ...prev, 
      [dbField]: urlData.publicUrl 
    }));
    
    toast.success(
      `${isProfile ? "Profile photo" : "About document"} updated!`
    );
  } catch (error) {
    console.error("Upload Error:", error);
    toast.error("Upload failed: " + error.message);
  } finally {
    // 7. Clean up individual states cleanly
    if (isDoc) setIsUploadingDoc(false);
    if (isProfile) setIsUploadingImage(false); // Shuts down the local loader loop inside the circle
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

  // const handleDeleteItem = async (field, docToDelete) => {
  //   // 1. Physical Confirmation
  //   // const confirm = window.confirm(
  //   //   `Are you sure you want to delete "${docToDelete.name || "this document"}"?`,
  //   // );
  //   // if (!confirm) return;

  //   try {
  //     const bucketName = "service-user-intake-docs";

  //     // 2. Extract the correct path for Supabase Storage
  //     // Ensure docToDelete.file_path is the relative path (e.g., "folder/file.pdf")
  //     const filePath = docToDelete.file_path || docToDelete.path;

  //     if (filePath) {
  //       const { error: storageError } = await supabase.storage
  //         .from(bucketName)
  //         .remove([filePath]);

  //       if (storageError) {
  //         console.error("Storage Error:", storageError);
  //         // We continue to DB update even if storage fails to keep UI in sync,
  //         // or you can return here if you want strict deletion.
  //       }
  //     }

  //     // 3. Update the Database
  //     let updatedData;
  //     if (field === "independence_passport") {
  //       updatedData = null; // Reset single object
  //     } else {
  //       // Filter out the item from the array (Onboarding/Additional)
  //       updatedData = userData[field].filter(
  //         (item) => item.file_path !== filePath,
  //       );
  //     }

  //     const { error: dbError } = await supabase
  //       .from("service_user_intake")
  //       .update({ [field]: updatedData })
  //       .eq("id", id);

  //     if (dbError) throw dbError;

  //     // 4. Update Local State for instant UI feedback
  //     setUserData((prev) => ({
  //       ...prev,
  //       [field]: updatedData,
  //     }));

  //     toast.success("Document deleted successfully");
  //   } catch (err) {
  //     console.error("Delete operation failed:", err);
  //     toast.error("Failed to delete the document");
  //   }
  // };

  const handleDeleteItem = async (field, docToDelete) => {
  try {
    const bucketName = "service-user-intake-docs";

    // 1. Safely extract file path
    let filePath = docToDelete?.file_path || docToDelete?.path;

    // Fix for profile image URL string parsing
    if (!filePath && field === "profile_image_url" && userData?.profile_image_url) {
      const url = userData.profile_image_url;
      
      // Look for the bucket name in the URL and grab everything after it
      const bucketSearchStr = `/${bucketName}/`;
      if (url.includes(bucketSearchStr)) {
        filePath = url.split(bucketSearchStr)[1];
      } else {
        // Fallback split if URL format differs slightly
        filePath = url.split('/storage/v1/object/public/')[1]?.replace(`${bucketName}/`, '') || url;
      }
    }

    // Debugging point: Make sure this logs exactly: "userId/profile_image/filename.jpg"
    console.log("Attempting to delete from storage:", filePath);

    if (filePath) {
      const { error: storageError } = await supabase.storage
        .from(bucketName)
        .remove([filePath]); // Needs array format: ['folder/subfolder/file.png']

      if (storageError) {
        console.error("Supabase Storage Deletion Error:", storageError);
        toast.error(`Storage error: ${storageError.message}`);
        return; // Stop here if storage fails so state doesn't get out of sync
      }
    }

    // 2. Update the Database
    let updatedData;
    if (field === "independence_passport" || field === "profile_image_url") {
      updatedData = null; 
    } else {
      updatedData = Array.isArray(userData?.[field]) 
        ? userData[field].filter((item) => item?.file_path !== filePath)
        : [];
    }

    const { error: dbError } = await supabase
      .from("service_user_intake")
      .update({ [field]: updatedData })
      .eq("id", id);

    if (dbError) throw dbError;

    // 3. Update Local State
    setUserData((prev) => ({
      ...prev,
      [field]: updatedData,
    }));

    toast.success("Profile image deleted successfully");
  } catch (err) {
    console.error("Delete operation failed:", err);
    toast.error("Failed to delete the item");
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
        url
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

  const tabs = [
    {
      id: 0,
      label: "About me",
      icon: User,
      description: "Personal details and history background context.",
    },
    {
      id: 1,
      label: "Support & planning",
      icon: ClipboardList,
      description: "Risk assessments and custom support planning modules.",
    },
    {
      id: 2,
      label: "Daily logs",
      icon: BookOpen,
      description: "Shift summaries and interactive continuous support logs.",
    },
    {
      id: 3,
      label: "Key working sessions",
      icon: MessageSquare,
      description: "",
    },
    {
      id: 4,
      label: "Outcomes",
      icon: Sprout,
      description: "Placement tracking stability metrics.",
    },
    {
      id: 5,
      label: "Identity & status",
      icon: Fingerprint,
      description: "Legal compliance background verification documents.",
    },
    {
      id: 6,
      label: "Health & wellbeing",
      icon: HeartPulse,
      description: "Clinical tracking and emotional health updates.",
    },
    {
      id: 7,
      label: "Education & work",
      icon: GraduationCap,
      description: "Accreditation records and job training progress.",
    },
    {
      id: 8,
      label: "Independence & money",
      icon: Wallet,
      description: "Budgetary workflows and financial management training.",
    },
    {
      id: 9,
      label: "Safeguarding",
      icon: ShieldCheck,
      description: "Incidents log monitoring profiles.",
    },
    {
      id: 10,
      label: "Accommodation & rights",
      icon: Home,
      description: "Tenancy rules and local flat guidelines.",
    },
    {
      id: 11,
      label: "Professional feedback",
      icon: Users,
      description: "Social worker checkins and outer reviews.",
    },

    {
      id: 12,
      label: "Additional Document",
      icon: File,
      description: "Social worker checkins and outer reviews.",
    },
  ];

  const activeTabMeta = tabs.find((tab) => tab.id === activeTab) || tabs[0];

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center rounded-4xl bg-[#060606]">
        <Loader2 className="animate-spin text-white" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen text-[#F4EFE0] py-6 ">
      <div className="mx-auto max-w-7xl">
        <div className="overflow-hidden rounded-4xl border border-white/10 bg-[#060606] 
        shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
          <div className="bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.04),transparent)] p-6 sm:p-8">
  <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
    <div className="space-y-4 w-full">
      {/* Navigation and Action Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4 pb-2">
        <Button
          variant="ghost"
          onClick={() => router.push(backUrl)}
          className="text-slate-300 hover:text-white hover:bg-white/10 w-full sm:w-auto 
          justify-center sm:justify-start"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
        </Button>
        <Link
          href={`/service-users/${id}/edit`}
          className="w-full sm:w-auto"
        >
          <Button
            variant="outline"
            className="border-white/20 text-white bg-transparent hover:bg-white 
            hover:text-black w-full sm:w-auto justify-center transition-colors"
          >
            <Edit className="mr-2 h-4 w-4" /> Edit Profile
          </Button>
        </Link>
      </div>

      {/* Main Profile Info Row */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center">
        
        {/* Profile Image Section */}
        <div className="relative group shrink-0">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full border border-white/10 bg-slate-800 flex items-center justify-center overflow-hidden shadow-inner relative">
            {isUploadingImage ? (
      /* Loading State inside the circle */
      <div className="flex flex-col items-center justify-center w-full h-full bg-slate-800 text-slate-400">
        <Loader2 className="h-5 w-5 sm:h-6 sm:w-6 animate-spin text-sky-500" />
        <span className="text-[8px] font-medium uppercase tracking-tighter mt-1">
          Uploading
        </span>
      </div>
    ) : userData?.profile_image_url ? (
      /* Image View State */
      <img
        src={userData.profile_image_url}
        alt={userData?.service_user_name || "Profile"}
        className="h-full w-full object-cover"
      />
    ) : (
      /* Empty / Upload Trigger State */
      <div className="flex flex-col items-center justify-center w-full h-full bg-slate-800 text-slate-400 group-hover:bg-slate-700 transition-colors cursor-pointer relative">
        <ImageIcon className="h-5 w-5 sm:h-6 sm:w-6 mb-0.5" />
        <span className="text-[8px] font-bold uppercase tracking-tighter">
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

          {/* Delete Action Button (Only show if not loading and image exists) */}
  {!isUploadingImage && userData?.profile_image_url && (
    <button
      onClick={() => handleDeleteItem("profile_image_url")}
      className="absolute -top-1 -right-1 p-1 bg-red-500 text-white rounded-full shadow-lg z-10 hover:bg-red-600 transition-colors"
    >
      <Trash2 size={12} />
    </button>
  )}
</div>

        {/* Text Details */}
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
            Service user profile
          </p>

          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            {userData?.service_user_name || "Reaper Mills Bloodthorn"}
          </h1>

          <p className="max-w-2xl text-sm text-slate-300">
            {userData?.property_name || "Standalone flat, Peterborough"}
          </p>
        </div>
      </div>

    </div>
  </div>
</div>

          <div className="space-y-8 p-4 sm:p-6 lg:p-8">
            <div
              className="rounded-4xl border border-white/10 bg-[#111]"
            >
              <div className="">

                <div className="p-4 sm:p-6">
                    <h2
                    className="text-base font-semibold uppercase tracking-[0.35em] 
                  text-slate-400"
                  >
                    Profile sections
                  </h2>
                  <p className="mt-2 text-sm text-slate-300">
                    Choose a section to view records, documents, plans and
                    progress.
                  </p>
                </div>

                <Tabs
                  value={String(activeTab)}
                  onValueChange={(value) => setActiveTab(Number(value))}
                >
                  {/* =======================
                      TABS SECTION (TOP)
                  ======================= */}
                  <div className="mt-6 p-4 sm:p-6">
                    <TabsList
                      className="grid w-full h-auto bg-[#111] p-0 
                    grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-white"
                    >
                      {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                          <TabsTrigger
                            key={tab.id}
                            value={String(tab.id)}
                            className="h-auto p-5 rounded-xl border border-white/10
                            bg-[#0a0a0a] flex flex-col items-center justify-center
                            gap-3 text-center text-white data-[state=active]:bg-[#3F7A69] 
                            data-[state=active]:text-white hover:text-[#3F7A69] "
                          >
                            <Icon className="h-5 w-5" />
                            <div>
                              <p className="font-medium">{tab.label}</p>
                            </div>
                          </TabsTrigger>
                        );
                      })}
                    </TabsList>
                  </div>

                  {/* =======================
                      SEPARATOR
                  ======================= */}
                  <div className="my-80 md:my-48 border-t border-white/10" />

                  {/* =======================
                      CONTENT SECTION (BOTTOM)
                  ======================= */}
                  <div className="bg-[#F2ECDC] p-6 mt-20 lg:mt-0 min-h-125 ">
                    <div className="mb-6">
                      <p className="text-xs uppercase tracking-widest text-[#3F7A69]">
                        {activeTabMeta.label}
                      </p>
                      <p className="text-sm text-[#666] mt-2">
                        {activeTabMeta.description}
                      </p>
                    </div>

                    {/* TAB CONTENTS */}
                    <TabsContent value="0">
                      <AboutMeTab
                        userData={userData}
                        handleFileUpload={handleFileUpload}
                        isUploadingDoc={isUploadingDoc}
                        handleDeleteItem={handleDeleteItem}
                        openDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="1">
                      <Support_Planning
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="2">
                      <DailyLogs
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
                        setSortConfig={setSortConfig} // <-- Added
                        openDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="3">
                      <KeyWorkingSessionsTab
                        kwsDocs={kwsDocs}
                        setIsUploadModalOpen={setIsUploadModalOpen}
                        setSelectedKWSId={setSelectedLog}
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

                    <TabsContent value="4">
                      <OutcomeContainer
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />

                    </TabsContent>

                    <TabsContent value="5">
                      <IdentityStatusSection 
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="6">
                      <HealthWellbeingSection
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="7">
                      <EducationWorkContainer 
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="8">
                      <IndependenceMoneySection 
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="9">
                      <SafeguardingContainer 
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="10">
                      <AccommodationSectionContainer 
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="11">
                      <ProfessionalFeedbackContainer 
                        initialUserData={userData} 
                        serviceUserId={id} 
                        onOpenDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="12">
                      <AdditionalDocumentsTab 
                        userData={userData}
                        setUploadTargetField={setUploadTargetField}
                        setIsUploadModalsOpen={setIsUploadModalsOpen}
                        handleDeleteItem={handleDeleteItem}
                        openDocument={openDocument}
                      />
                    </TabsContent>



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
                  </div>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </div>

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
      <Dialog open={!!viewingMedia} onOpenChange={() => setViewingMedia(null)}>
        <DialogContent className="max-w-3xl">
          {/* Add these two lines to fix the error */}
          <DialogHeader>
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
      </Dialog>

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
              <ShieldAlert className="w-5 h-5 text-red-600" /> Confirm Deletion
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
                      {new Date(selectedLog.session_date).toLocaleDateString()}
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
                    {selectedLog.notes || "No notes provided for this session."}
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
              {deleteAllTarget === "logs" ? "Support Logs" : "KWS Records"} and
              their attached files for this resident.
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
              Choose to export all historical logs or filter by a specific date
              range. The file will download as a CSV.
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
          <div className="flex-1 w-full h-full bg-zinc-100 relative"> */}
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
            )} */}
          {/* </div>
        </DialogContent>
      </Dialog> */}
    </div>
  );
}
