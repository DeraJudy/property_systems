// "use client";

// import { useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import { supabase } from "@/lib/superbase/client";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Card } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import {
//   Loader2,
//   Home,
//   FileText,
//   ShieldCheck,
//   ExternalLink,
//   Download,
//   AlertCircle,
//   ArrowLeft,
//   User
// } from "lucide-react";

// /**
//  * Helper to get public URL with a cache-busting timestamp.
//  * This ensures that if a file is replaced in storage, the browser
//  * fetches the new version instead of showing the cached one.
//  */
// function getFileUrl(path) {
//   if (!path) return null;
//   const { data } = supabase.storage.from("property-documents").getPublicUrl(path);
//   return `${data.publicUrl}?t=${Date.now()}`;
// }

// export default function PropertyDetails() {
//   const { id } = useParams();
//   const router = useRouter();
//   const [property, setProperty] = useState(null);
//   const [certificates, setCertificates] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (id) fetchPropertyData();
//   }, [id]);

//   async function fetchPropertyData() {
//     try {
//       setLoading(true);
      
//       //Fetch Property and join with profiles for the manager name
//       const { data: propData, error: propError } = await supabase
//         .from("properties")
//         .select(`
//           *,
//           manager:profiles!created_by(full_name)
//         `)
//         .eq("id", id)
//         .single();

//       if (propError) throw propError;

//       // 2. Fetch all certificates for this property
//       const { data: certs, error: certError } = await supabase
//         .from("property_certificates")
//         .select("*")
//         .eq("property_id", id)
//         .order('expiry_date', { ascending: true }); // Show soonest to expire first

//       if (certError) throw certError;

//       setProperty(propData);
//       setCertificates(certs || []);
//     } catch (error) {
//       console.error("Error fetching property details:", error.message);
//     } finally {
//       setLoading(false);
//     }
//   }
  

//   if (loading) {
//     return (
//       <div className="flex h-screen items-center justify-center ">
//         <Loader2 className="h-8 w-8 animate-spin text-foreground" />
//       </div>
//     );
//   }

//   if (!property) {
//     return (
//       <div className="p-10 text-center">
//         <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
//         <h2 className="text-xl font-bold">Property not found</h2>
//         <Button onClick={() => router.push("/properties")} className="mt-4">
//           Return to Dashboard
//         </Button>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6 min-h-screen ">
      
//       {/* Navigation */}
//       <Button
//         variant="ghost"
//         onClick={() => router.push("/properties")}
//         className="text-foreground  hover:bg-muted mb-2"
//       >
//         <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
//       </Button>

//       {/* Header Card */}
//       <Card className="overflow-hidden flex flex-col md:flex-row border-border bg-card shadow-sm">
//         <div className="w-full md:w-80 h-64 md:h-auto bg-muted shrink-0 relative">
//           {property.image_url ? (
//             <img
//               src={getFileUrl(property.image_url)}
//               alt={property.property_name}
//               className="w-full h-full object-cover"
//             />
//           ) : (
//             <div className="flex items-center justify-center h-full">
//               <Home className="h-12 w-12 text-foreground opacity-20" />
//             </div>
//           )}
//         </div>

//         <div className="p-6 flex-1 flex flex-col justify-between">
//           <div className="flex justify-between items-start">
//             <div>
//               <h1 className="text-3xl font-bold text-foreground">{property.property_name}</h1>
//               <p className="text-muted-foreground">{property.address}, {property.postcode}</p>
//             </div>
//             <Badge className="bg-primary text-primary-foreground capitalize px-3 py-1">
//               {property.status}
//             </Badge>
//           </div>

//           <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 pt-6 border-t border-border">
//             <StatBox label="Rooms" value={property.rooms || "0"} />
//             <StatBox label="Rent" value={property.rent ? `£${property.rent}` : "—"} />
//             <StatBox label="Organisation" value={property.organisation || "N/A"} />
//             <StatBox label="Manager" value={property.manager?.full_name || "Unassigned"} />
//           </div>
//         </div>
//       </Card>

//       {/* Detailed Content Tabs */}
//       <Tabs defaultValue="overview" className="w-full">
//         <TabsList className="bg-muted/40 p-1">
//           <TabsTrigger value="overview"
//           className='data-[state=active]:bg-background data-[state=active]:text-foreground'>
//             Overview
//           </TabsTrigger>
//           <TabsTrigger value="certificates" className='data-[state=active]:bg-background
//           data-[state=active]:text-foreground'>
//             Compliance
//           </TabsTrigger>
//           <TabsTrigger value="documents" className='data-[state=active]:bg-background
//           data-[state=active]:text-foreground'>
//             General Files
//           </TabsTrigger>
//         </TabsList>

//         <TabsContent value="overview" className="mt-4">
//           <Card className="p-6 border-border bg-card">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//               <div className="space-y-4">
//                 <h3 className="font-bold text-foreground uppercase text-xs tracking-wider">Location Details</h3>
//                 <DetailItem label="City" value={property.city} />
//                property-d <DetailItem label="Postcode" value={property.postcode} />
//                 <DetailItem label="Full Address" value={property.address} />
//               </div>
//               <div className="space-y-4">
//                 <h3 className="font-bold text-foreground uppercase text-xs tracking-wider">Management</h3>
//                 <DetailItem label="Property Manager" value={property.manager?.full_name} />
//                 <DetailItem label="Organisation" value={property.organisation} />
//                 <DetailItem label="Current Status" value={property.status} />
//               </div>
//             </div>
//           </Card>
//         </TabsContent>

//         <TabsContent value="certificates" className="mt-4 text-foreground">
//           <Card className="p-6 space-y-4 border-border bg-card">
//             <h3 className="font-bold text-foreground flex items-center gap-2 mb-2">
//               <ShieldCheck className="h-5 w-5" /> Safety & Compliance
//             </h3>
//             {certificates.length > 0 ? (
//               <div className="grid gap-3">
//                 {certificates.map(cert => (
//                   <FileRow
//                     key={cert.id}
//                     label={cert.certificate_type}
//                     subtext={`Expiry: ${cert.expiry_date || 'No date'}`}
//                     path={cert.document_url}
//                     icon={<ShieldCheck className="text-foreground" />}
//                   />
//                 ))}
//               </div>
//             ) : (
//               <EmptyState message="No compliance certificates have been uploaded yet." />
//             )}
//           </Card>
//         </TabsContent>

//         <TabsContent value="documents" className="mt-4">
//           <Card className="p-6 space-y-4 border-border bg-card">
//             <h3 className="font-bold text-foreground flex items-center gap-2 mb-2">
//               <FileText className="h-5 w-5" /> Property Documents
//             </h3>
//             <div className="grid gap-3 text-foreground">
//               {property.lease_url ? (
//                 <FileRow label="Lease Agreement" path={property.lease_url} />
//               ) : null}
//               {property.floor_plan_url ? (
//                 <FileRow label="Floor Plan" path={property.floor_plan_url} />
//               ) : null}
//               {property.insurance_url ? (
//                 <FileRow label="Insurance Document" path={property.insurance_url} />
//               ) : null}
              
//               {!property.lease_url && !property.floor_plan_url && !property.insurance_url && (
//                 <EmptyState message="No general documents available for this property." />
//               )}
//             </div>
//           </Card>
//         </TabsContent>
//       </Tabs>
//     </div>
//   );
// }

// /* --- UI COMPONENTS --- */

// function StatBox({ label, value }) {
//   return (
//     <div className="space-y-1">
//       <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{label}</p>
//       <p className="text-lg font-bold text-foreground truncate">{value}</p>
//     </div>
//   );
// }

// function DetailItem({ label, value }) {
//   return (
//     <div className="border-b border-border pb-2">
//       <p className="text-xs text-muted-foreground font-medium">{label}</p>
//       <p className="text-foreground font-semibold">{value || "—"}</p>
//     </div>
//   );
// }

// function FileRow({ label, subtext, path, icon = <FileText className="text-foreground" /> }) {
//   const url = getFileUrl(path);

//   if (!path) return null;

//   return (
//     <div className="flex items-center justify-between p-4 border rounded-xl border-border
//     bg-card  hover:shadow-md transition-all group">
//       <div className="flex items-center gap-4">
//         <div className="p-2 bg-muted rounded-lg group-hover:bg-accent transition-colors">
//           {icon}
//         </div>
//         <div>
//           <p className="font-bold text-foreground capitalize">{label.replace(/_/g, ' ')}</p>
//           {subtext && <p className="text-xs text-muted-foreground font-medium">{subtext}</p>}
//         </div>
//       </div>
//       <div className="flex items-center gap-2">
//         <Button variant="ghost" size="sm" asChild className="text-foreground hover:text-foreground
//         hover:bg-accent">
//           <a href={url} target="_blank" rel="noreferrer">
//             <ExternalLink size={16} className="mr-2" /> View
//           </a>
//         </Button>
//         <Button variant="ghost" size="sm" asChild className="text-foreground hover:text-foreground
//         hover:bg-accent">
//           <a href={url} download>
//             <Download size={16} className="mr-2" /> Get
//           </a>
//         </Button>
//       </div>
//     </div>
//   );
// }

// function EmptyState({ message }) {
//   return (
//     <div className="text-center py-12 border-2 border-dashed border-border rounded-2xl bg-card/50">
//       <AlertCircle className="mx-auto h-10 w-10 text-foreground opacity-20 mb-3" />
//       <p className="text-sm font-medium text-muted-foreground">{message}</p>
//     </div>
//   );
// }








"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/superbase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2,
  Home,
  FileText,
  ShieldCheck,
  ExternalLink,
  Download,
  AlertCircle,
  ArrowLeft,
  ShieldAlert,
  Trash2,
  Upload,
  X,
  Image,
  Video,
  FileSpreadsheet,
  FileArchive,
  File
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import PropertyRoomsTab from "@/components/property-tabs/PropertyRoomsTab";



function AttachmentIcon({ name }) {
  const extension = name.split(".").pop()?.toLowerCase();

  if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension))
    return <Image className="h-4 w-4" />;

  if (["mp4", "mov", "avi", "mkv", "webm"].includes(extension))
    return <Video className="h-4 w-4" />;

  if (["xls", "xlsx", "csv"].includes(extension))
    return <FileSpreadsheet className="h-4 w-4" />;

  if (["zip", "rar", "7z"].includes(extension))
    return <FileArchive className="h-4 w-4" />;

  if (["pdf", "doc", "docx", "txt"].includes(extension))
    return <FileText className="h-4 w-4" />;

  return <File className="h-4 w-4" />;
}

// Helper: Sanitize file names to stay consistent across platforms
const sanitizeFileName = (file) => {
  if (!file || !file.name) {
    throw new Error("Invalid file.");
  }

  const parts = file.name.split(".");
  const extension = parts.pop();
  const baseName = parts
    .join(".")
    .replace(/[^a-z0-9]/gi, "_")
    .toLowerCase();

  return `${Date.now()}_${crypto.randomUUID()}_${baseName}.${extension}`;
};

/**
 * Helper to get public URL with a cache-busting timestamp.
 */
function getFileUrl(path) {
  if (!path) return null;
  const { data } = supabase.storage.from("property-documents").getPublicUrl(path);
  return `${data.publicUrl}?t=${Date.now()}`;
}

export default function PropertyDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [property, setProperty] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [riskAssessments, setRiskAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [propertyConditions, setPropertyConditions] = useState([]);

  const [supportWorkers, setSupportWorkers] = useState([]);

  const [selectedSupportWorker, setSelectedSupportWorker] = useState("");

  const [conditionDate, setConditionDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [conditionNotes, setConditionNotes] = useState("");
  const [uploadedAttachments, setUploadedAttachments] = useState([]);
  const [uploadingAttachments, setUploadingAttachments] = useState(false);
  

  const [savingCondition, setSavingCondition] = useState(false);

  const [conditionToDelete, setConditionToDelete] = useState(null);

  const [attachmentToDelete, setAttachmentToDelete] = useState(null);

  const [conditionForAttachment, setConditionForAttachment] = useState(null);

  // Form states for inline risk assessment addition
  const [newRiskName, setNewRiskName] = useState("");
  const [uploadingRisk, setUploadingRisk] = useState(false);

  // Document Preview Canvas States
  const [isIframeLoading, setIsIframeLoading] = useState(false);
  const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: "" });

  // Custom Delete Modal Context State
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    assessmentId: null,
    fileUrl: null,
    assessmentName: ""
  });

  useEffect(() => {
    if (id) fetchPropertyData();
  }, [id]);

  async function fetchPropertyData() {
    try {
      setLoading(true);
      
      // 1. Fetch Property details
      const { data: propData, error: propError } = await supabase
        .from("properties")
        .select(`
          *,
          manager:profiles!created_by(full_name)
        `)
        .eq("id", id)
        .single();

      if (propError) throw propError;

      // 2. Fetch all certificates for this property
      const { data: certs, error: certError } = await supabase
        .from("property_certificates")
        .select("*")
        .eq("property_id", id)
        .order('expiry_date', { ascending: true });

      if (certError) throw certError;

      // 3. Fetch all location risk assessments from table
      const { data: risks, error: riskError } = await supabase
        .from("location_risk_assessments")
        .select("*")
        .eq("property_id", id)
        .order('created_at', { ascending: false });

      if (riskError) throw riskError;

      const { data: workers, error: workerError } = await supabase
        .from("profiles")
        .select("id, full_name")
        .order("full_name");

      if (workerError) throw workerError;

      const { data: conditions, error: conditionError } = await supabase
        .from("property_conditions")
        .select("*")
        .eq("property_id", id)
        .order("condition_date", { ascending: false });

      if (conditionError) throw conditionError;

      setProperty(propData);
      setCertificates(certs || []);
      setRiskAssessments(risks || []);
      setSupportWorkers(workers || []);
      setPropertyConditions(conditions || []);
    } catch (error) {
      console.error("Error fetching property details:", error.message);
      toast.error("Failed to load property details.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSavePropertyCondition() {
    if (!selectedSupportWorker) {
      toast.error("Please select a support worker.");
      return;
    }

    if (!conditionNotes.trim()) {
      toast.error("Please enter condition notes.");
      return;
    }
    setSavingCondition(true);
    try {

      const worker = supportWorkers.find(
        (w) => w.id === selectedSupportWorker
      );


      const { error } = await supabase
      .from("property_conditions")
      .insert({
        property_id: id,
        support_worker_id: selectedSupportWorker,
        support_worker_name: worker?.full_name || "",
        notes: conditionNotes,
        condition_date: conditionDate,
        attachments: uploadedAttachments,
      });

      if (error) throw error;

      toast.success("Property condition saved.");

      setConditionNotes("");
      setUploadedAttachments([]);

      fetchPropertyData();
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setSavingCondition(false);
    }
  }

  async function handleAttachmentUpload(e) {
    try {
      const files = Array.from(e.target.files || []);

      if (!files.length) return;

      setUploadingAttachments(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in again.");
      }

      const uploads = [];

      for (const file of files) {

        const MAX_SIZE = 100 * 1024 * 1024;

        if (file.size > MAX_SIZE) {
          toast.error(`${file.name} exceeds 100MB.`);
          continue;
        }

        const filePath = `${user.id}/property-condition-attachments/${sanitizeFileName(file)}`;

        const { data, error } = await supabase.storage
          .from("property-documents")
          .upload(filePath, file);

        if (error) {
          toast.error(error.message);
          continue;
        }

        uploads.push({
          name: file.name,
          path: data.path,
          url: getFileUrl(data.path),
        });
      }

      e.target.value = "";

      setUploadedAttachments((prev) => [...prev, ...uploads]);

      toast.success(`${uploads.length} attachment(s) uploaded.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingAttachments(false);
    }
  }
  
  
  async function deletePropertyCondition() {
    try {
      if (!conditionToDelete) return;
      const condition = conditionToDelete;
      if (condition.attachments?.length) {
        const paths = condition.attachments.map((a) => a.path);

        const { error } = await supabase.storage
        .from("property-documents")
        .remove(paths);

        if (error) throw error;
      }

      const { error } = await supabase
        .from("property_conditions")
        .delete()
        .eq("id", condition.id);

      if (error) throw error;

      setPropertyConditions((prev) =>
        prev.filter((x) => x.id !== condition.id)
      );

      toast.success("Deleted successfully.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setConditionToDelete(null);
    }
  }

  async function deleteAttachment() {
    try {
      if (!conditionForAttachment || !attachmentToDelete) return;

      const updatedAttachments =
        conditionForAttachment.attachments.filter(
          (a) => a.path !== attachmentToDelete.path
        );

      const { error: storageError } = await supabase.storage
        .from("property-documents")
        .remove([attachmentToDelete.path]);

      if (storageError) throw storageError;

      const { error } = await supabase
        .from("property_conditions")
        .update({
          attachments: updatedAttachments,
        })
        .eq("id", conditionForAttachment.id);

      if (error) throw error;

      setPropertyConditions((prev) =>
        prev.map((item) =>
          item.id === conditionForAttachment.id
            ? {
                ...item,
                attachments: updatedAttachments,
              }
            : item
        )
      );

      toast.success("Attachment deleted.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAttachmentToDelete(null);
      setConditionForAttachment(null);
    }
  }

  function openDeleteConditionDialog(condition) {
    setConditionToDelete(condition);
  }

  function openDeleteAttachmentDialog(condition, attachment) {
    setConditionForAttachment(condition);
    setAttachmentToDelete(attachment);
  }

  // Handle Document Preview Canvas Triggering
  const openDocument = (url) => {
    if (!url) return;

    setIsIframeLoading(true);

    const extension = new URL(url)
      .pathname
      .split(".")
      .pop()
      .toLowerCase();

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
      isOpen: true,
      url: processedUrl,
    });
  };

  const closePreview = () => {
    setPreviewCtx({ isOpen: false, url: "" });
    setIsIframeLoading(false);
  };

  /**
   * Forces an immediate file blob download directly via Supabase storage.
   * This bypasses CORS browser view limitations to trigger immediate file saving.
   */
  const handleDownloadFile = async (storagePath, fallbackFileName = "document") => {
    if (!storagePath) return;
    const toastId = toast.loading("Downloading file...");
    
    try {
      const { data, error } = await supabase.storage
        .from("property-documents")
        .download(storagePath);

      if (error) throw error;

      // Extract real file extension from storage path
      const extension = storagePath.split(".").pop() || "";
      const downloadName = fallbackFileName.toLowerCase().replace(/[^a-z0-9]/gi, "_");
      const fullFileName = extension ? `${downloadName}.${extension}` : downloadName;

      // Generate a temporary object URL to simulate continuous download stream
      const blobUrl = URL.createObjectURL(data);
      const tempLink = document.createElement("a");
      tempLink.href = blobUrl;
      tempLink.download = fullFileName;
      
      document.body.appendChild(tempLink);
      tempLink.click();
      
      // Clean up temporary DOM tree elements
      document.body.removeChild(tempLink);
      URL.revokeObjectURL(blobUrl);

      toast.success("Download complete.", { id: toastId });
    } catch (err) {
      console.error("Download failure:", err);
      toast.error("Failed to parse and download file.", { id: toastId });
    }
  };

  // Handle addition/upload of a new Location Risk Assessment
  const handleAddRiskAssessment = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!newRiskName.trim()) {
      toast.error("Please provide an assessment name before uploading a document.");
      return;
    }

    setUploadingRisk(true);
    const toastId = toast.loading("Uploading risk assessment document...");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Authentication missing. Please log in.");

      // Upload file to the storage bucket under location-risk-assessments path
      const cleanPath = `${user.id}/location-risk-assessments/${sanitizeFileName(file)}`;
      const { data: storageData, error: storageError } = await supabase.storage
        .from("property-documents")
        .upload(cleanPath, file);

      if (storageError) throw storageError;

      // Insert information row into the database table
      const { data: newRecord, error: dbError } = await supabase
        .from("location_risk_assessments")
        .insert({
          property_id: id,
          assessment_name: newRiskName,
          document_url: storageData.path
        })
        .select()
        .single();

      if (dbError) throw dbError;

      setRiskAssessments(prev => [newRecord, ...prev]);
      setNewRiskName("");
      toast.success("Location risk assessment added successfully!", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error(`Failed to add assessment: ${err.message}`, { id: toastId });
    } finally {
      setUploadingRisk(false);
    }
  };

  // Trigger custom delete modal display
  const triggerDeleteModal = (assessment) => {
    setDeleteModal({
      isOpen: true,
      assessmentId: assessment.id,
      fileUrl: assessment.document_url,
      assessmentName: assessment.assessment_name
    });
  };

  // Confirmed clean execution routine on targeted risk item rows
  const handleConfirmDeleteRiskAssessment = async () => {
    const { assessmentId, fileUrl } = deleteModal;
    setDeleteModal(prev => ({ ...prev, isOpen: false }));
    const toastId = toast.loading("Deleting record...");
    
    try {
      // 1. Delete from database table
      const { error: dbError } = await supabase
        .from("location_risk_assessments")
        .delete()
        .eq("id", assessmentId);

      if (dbError) throw dbError;

      // 2. Clear out file asset from storage bucket
      if (fileUrl) {
        await supabase.storage.from("property-documents").remove([fileUrl]);
      }

      setRiskAssessments(prev => prev.filter(item => item.id !== assessmentId));
      toast.success("Assessment deleted successfully.", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error(`Deletion failed: ${err.message}`, { id: toastId });
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center ">
        <Loader2 className="h-8 w-8 animate-spin text-foreground" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="p-10 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h2 className="text-xl font-bold">Property not found</h2>
        <Button onClick={() => router.push("/properties")} className="mt-4">
          Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8 space-y-6 min-h-screen relative">
      
      {/* Navigation */}
      <Button
        variant="ghost"
        onClick={() => router.push("/properties")}
        className="text-foreground  hover:bg-muted mb-2"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
      </Button>

      {/* Header Card */}
      <Card className="overflow-hidden flex flex-col md:flex-row border-border bg-card shadow-sm">
        <div className="w-full md:w-80 h-64 md:h-auto bg-muted shrink-0 relative">
          {property.image_url ? (
            <img
              src={getFileUrl(property.image_url)}
              alt={property.property_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <Home className="h-12 w-12 text-foreground opacity-20" />
            </div>
          )}
        </div>

        <div className="p-6 flex-1 flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{property.property_name}</h1>
              <p className="text-muted-foreground">{property.address}, {property.postcode}</p>
            </div>
            <Badge className="bg-primary text-primary-foreground capitalize px-3 py-1">
              {property.status}
            </Badge>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8 pt-6 border-t border-border">
            <StatBox label="Rooms" value={property.rooms || "0"} />
            {/* <StatBox label="Rent" value={property.rent ? `£${property.rent}` : "—"} /> */}
            <StatBox label="Organisation" value={property.organisation || "N/A"} />
            {/* <StatBox label="Manager" value={property.manager?.full_name || "Unassigned"} /> */}
          </div>
        </div>
      </Card>

      {/* Detailed Content Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-muted/40 p-1 flex flex-wrap gap-1 h-auto">
          <TabsTrigger value="overview" className='data-[state=active]:bg-background data-[state=active]:text-foreground'>
            Overview
          </TabsTrigger>
          <TabsTrigger value="rooms" className='data-[state=active]:bg-background data-[state=active]:text-foreground'>
            Rooms
          </TabsTrigger>
          <TabsTrigger value="certificates" className='data-[state=active]:bg-background data-[state=active]:text-foreground'>
            Compliance
          </TabsTrigger>
          <TabsTrigger value="documents" className='data-[state=active]:bg-background data-[state=active]:text-foreground'>
            General Files
          </TabsTrigger>
          <TabsTrigger value="locationRisk" className='data-[state=active]:bg-background data-[state=active]:text-foreground'>
            Location Risk
          </TabsTrigger>
          <TabsTrigger value="propertyCondition" className='data-[state=active]:bg-background data-[state=active]:text-foreground'>
            Property Condition
          </TabsTrigger>
        </TabsList>

        {/* OVERVIEW TAB */}
        <TabsContent value="overview" className="mt-4">
          <Card className="p-6 border-border bg-card">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h3 className="font-bold text-foreground uppercase text-xs tracking-wider">Location Details</h3>
                <DetailItem label="City" value={property.city} />
                <DetailItem label="Postcode" value={property.postcode} />
                <DetailItem label="Full Address" value={property.address} />
              </div>
              <div className="space-y-4">
                <h3 className="font-bold text-foreground uppercase text-xs tracking-wider">Management</h3>
                {/* <DetailItem label="Property Manager" value={property.manager?.full_name} /> */}
                <DetailItem label="Organisation" value={property.organisation} />
                <DetailItem label="Current Status" value={property.status} />
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* COMPLIANCE TAB */}
        <TabsContent value="certificates" className="mt-4 text-foreground">
          <Card className="p-6 space-y-4 border-border bg-card">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-2">
              <ShieldCheck className="h-5 w-5" /> Safety & Compliance
            </h3>
            {certificates.length > 0 ? (
              <div className="grid gap-3">
                {certificates.map(cert => (
                  <FileRow
                    key={cert.id}
                    label={cert.certificate_type}
                    subtext={`Expiry: ${cert.expiry_date || 'No date'}`}
                    path={cert.document_url}
                    icon={<ShieldCheck className="text-foreground" />}
                    onViewClick={openDocument}
                    onDownloadClick={() => handleDownloadFile(cert.document_url, cert.certificate_type)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState message="No compliance certificates have been uploaded yet." />
            )}
          </Card>
        </TabsContent>

        {/* GENERAL DOCUMENTS TAB */}
        <TabsContent value="documents" className="mt-4">
          <Card className="p-6 space-y-4 border-border bg-card">
            <h3 className="font-bold text-foreground flex items-center gap-2 mb-2">
              <FileText className="h-5 w-5" /> Property Documents
            </h3>
            <div className="grid gap-3 text-foreground">
              {property.lease_url ? (
                <FileRow 
                  label="Lease Agreement" 
                  path={property.lease_url} 
                  onViewClick={openDocument} 
                  onDownloadClick={() => handleDownloadFile(property.lease_url, "Lease_Agreement")}
                />
              ) : null}
              {property.floor_plan_url ? (
                <FileRow 
                  label="Floor Plan" 
                  path={property.floor_plan_url} 
                  onViewClick={openDocument} 
                  onDownloadClick={() => handleDownloadFile(property.floor_plan_url, "Floor_Plan")}
                />
              ) : null}
              {property.insurance_url ? (
                <FileRow 
                  label="Insurance Document" 
                  path={property.insurance_url} 
                  onViewClick={openDocument} 
                  onDownloadClick={() => handleDownloadFile(property.insurance_url, "Insurance_Document")}
                />
              ) : null}
              
              {!property.lease_url && !property.floor_plan_url && !property.insurance_url && (
                <EmptyState message="No general documents available for this property." />
              )}
            </div>
          </Card>
        </TabsContent>

        {/* LOCATION RISK ASSESSMENT TAB */}
        <TabsContent value="locationRisk" className="mt-4 text-foreground">
          <Card className="p-6 space-y-6 border-border bg-card">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-destructive" /> Location Risk Assessments
                </h3>
                <p className="text-xs text-muted-foreground mt-1">Manage physical, environmental, and regional risk audit criteria documents.</p>
              </div>
            </div>

            {/* Inline Action Area to add assessments */}
            <div className="bg-muted/40 p-4 rounded-xl border border-border grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="riskNameInput" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Assessment Name
                </Label>
                <Input
                  id="riskNameInput"
                  placeholder="e.g. Asbestos Review 2026, Ground Contamination Survey"
                  value={newRiskName}
                  onChange={(e) => setNewRiskName(e.target.value)}
                  disabled={uploadingRisk}
                  className="bg-card border-border h-11"
                />
              </div>
              <div>
                <Input
                  type="file"
                  id="riskFileInput"
                  className="hidden"
                  onChange={handleAddRiskAssessment}
                  disabled={uploadingRisk || !newRiskName.trim()}
                />
                <Button
                  asChild
                  disabled={uploadingRisk || !newRiskName.trim()}
                  className="w-full h-11 bg-primary text-primary-foreground font-bold rounded-lg cursor-pointer"
                >
                  <label htmlFor="riskFileInput" className="flex items-center justify-center gap-2 cursor-pointer">
                    {uploadingRisk ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    Upload Attachment
                  </label>
                </Button>
              </div>
            </div>

            {/* Assessment Records Grid Display */}
            {riskAssessments.length > 0 ? (
              <div className="grid gap-3 mt-4">
                {riskAssessments.map(risk => (
                  <div
                    key={risk.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-xl border-border bg-card hover:shadow-md transition-all group gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-muted rounded-lg group-hover:bg-accent transition-colors">
                        <ShieldAlert className="text-foreground h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-bold text-foreground capitalize">{risk.assessment_name}</p>
                        <p className="text-xs text-muted-foreground font-medium">
                          Uploaded on: {new Date(risk.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => openDocument(getFileUrl(risk.document_url))} 
                        className="text-foreground hover:bg-accent"
                      >
                        <ExternalLink size={16} className="mr-2" /> View
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleDownloadFile(risk.document_url, risk.assessment_name)}
                        className="text-foreground hover:bg-accent"
                      >
                        <Download size={16} className="mr-2" /> Download
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => triggerDeleteModal(risk)}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 size={16} className="mr-2" /> Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState message="No location risk assessments have been uploaded yet." />
            )}
          </Card>
        </TabsContent>

        <TabsContent value="propertyCondition" className="mt-4 text-foreground">
          <Card className="p-6 space-y-6 border-border bg-card">

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <h3 className="font-bold text-foreground flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Property Condition
                </h3>

                <p className="text-xs text-muted-foreground mt-1">
                  Record property inspections, notes and supporting videos.
                </p>
              </div>
            </div>

            {/* Add New Record */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="space-y-2">
                <Label>Support Worker</Label>

                <Select
                  value={selectedSupportWorker}
                  onValueChange={setSelectedSupportWorker}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select support worker" />
                  </SelectTrigger>

                  <SelectContent>
                    {supportWorkers.map(worker => (
                      <SelectItem
                        key={worker.id}
                        value={worker.id}
                      >
                        {worker.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Date</Label>

                <Input
                  type="date"
                  value={conditionDate}
                  onChange={(e) => setConditionDate(e.target.value)}
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label>Condition Notes</Label>

                <Textarea
                  rows={5}
                  placeholder="Describe the current condition of the property..."
                  value={conditionNotes}
                  onChange={(e) => setConditionNotes(e.target.value)}
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label>Property Attachment</Label>

                <Input
                  type="file"
                  multiple={true}
                  onChange={handleAttachmentUpload}
                />

                {uploadingAttachments && (
                  <p className="text-sm text-muted-foreground">
                    Uploading attachment(s)...
                  </p>
                )}

                {uploadedAttachments.length > 0 && (

                    <div className="space-y-2">

                        {uploadedAttachments.map(attachment => (

                            <div
                                key={attachment.path}
                                className="text-sm border rounded p-2"
                            >
                                ✅ {attachment.name}
                            </div>

                        ))}

                    </div>

                )}

              </div>

            </div>

            <div className="flex justify-end">

              <Button
                onClick={handleSavePropertyCondition}
                disabled={
                  savingCondition ||
                  uploadingAttachments
                }
              >
                {savingCondition ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Property Condition"
                )}
              </Button>

            </div>

            <Separator />

            {/* History */}

            {propertyConditions.length ? (

              <div className="space-y-4">

                {propertyConditions.map((condition) => (

                  <Card
                    key={condition.id}
                    className="p-5 border-border"
                  >

                    <div className="flex justify-between items-start gap-6">

                      <div className="space-y-2 flex-1">

                        <div className="flex gap-2 flex-wrap">

                          <Badge variant="secondary">
                            {condition.support_worker_name}
                          </Badge>

                          <Badge variant="outline">
                            {condition.condition_date}
                          </Badge>

                        </div>

                        <p className="text-sm whitespace-pre-wrap">
                          {condition.notes}
                        </p>

                      </div>

                      <div className="w-full mt-4 space-y-3">

                        {condition.attachments?.length > 0 && (

                          <>
                            <Label>
                              Attachments ({condition.attachments.length})
                            </Label>

                            {condition.attachments.map((attachment) => (

                              <div
                                key={attachment.path}
                                className="flex items-center justify-between rounded-md border p-3"
                              >

                                <div className="flex items-center gap-2">

                                  <AttachmentIcon name={attachment.name} />

                                  <span className="text-sm">
                                    {attachment.name}
                                  </span>

                                </div>

                                <div className="flex gap-2">

                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      openDocument(getFileUrl(attachment.path))
                                    }
                                  >
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    View
                                  </Button>

                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      handleDownloadFile(
                                        attachment.path,
                                        attachment.name
                                      )
                                    }
                                  >
                                    <Download className="h-4 w-4 mr-2" />
                                    Download
                                  </Button>

                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() =>
                                      openDeleteAttachmentDialog(condition, attachment)
                                    }
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete
                                  </Button>

                                </div>

                              </div>

                            ))}

                          </>

                        )}

                        <div className="flex justify-end">

                          <Button
                            variant="destructive"
                            onClick={() => openDeleteConditionDialog(condition)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete Property Condition
                          </Button>

                        </div>

                      </div>

                    </div>

                  </Card>

                ))}

              </div>

            ) : (

              <EmptyState message="No property condition records have been added." />

            )}

          </Card>
        </TabsContent>

        <TabsContent value="rooms" className="mt-4">
          <PropertyRoomsTab 
            property={property} 
            onPropertyUpdate={setProperty} 
          />
        </TabsContent>
      </Tabs>

      {/* ======================= DELIBERATE CONFIRMATION MODAL ======================= */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-10000 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-card border border-border p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            <button 
              onClick={() => setDeleteModal(prev => ({ ...prev, isOpen: false }))} 
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-md p-1 transition-colors"
            >
              <X size={18} />
            </button>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-destructive/10 rounded-full shrink-0 text-destructive">
                <Trash2 size={24} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-foreground">Confirm Permanent Deletion</h3>
                <p className="text-sm text-muted-foreground">
                  Are you absolutely sure you want to remove <strong className="text-foreground">"{deleteModal.assessmentName}"</strong>? This cleans out the storage database item completely.
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => setDeleteModal(prev => ({ ...prev, isOpen: false }))}
                className="border-border text-foreground hover:bg-muted"
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleConfirmDeleteRiskAssessment}
                className="bg-destructive text-destructive-foreground font-semibold hover:bg-destructive/90"
              >
                Delete File Record
              </Button>
            </div>
          </Card>
        </div>
      )}

      {conditionToDelete && (
        <div className="fixed inset-0 z-10000 bg-black/60 flex items-center justify-center">
          <Card className="max-w-md w-full p-6">

            <h3 className="text-lg font-bold">
              Delete Property Condition?
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              This will permanently delete this property condition and all attached attachments.
            </p>

            <div className="flex justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => setConditionToDelete(null)}
              >
                Cancel
              </Button>

              <Button
                variant="destructive"
                onClick={deletePropertyCondition}
              >
                Delete
              </Button>
            </div>

          </Card>
        </div>
      )}

      {attachmentToDelete && (
        <div className="fixed inset-0 z-10000 bg-black/60 flex items-center justify-center">
          <Card className="max-w-md w-full p-6">

            <h3 className="text-lg font-bold">
              Delete Attachment?
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              This attachment will be permanently removed from storage.
            </p>

            <div className="flex justify-end gap-3 mt-6">

              <Button
                variant="outline"
                onClick={() => {
                  setAttachmentToDelete(null);
                  setConditionForAttachment(null);
                }}
              >
                Cancel
              </Button>

              <Button
                variant="destructive"
                onClick={deleteAttachment}
              >
                Delete
              </Button>

            </div>

          </Card>
        </div>
      )}

      {/* ======================= FULL VIEW DOCUMENT WINDOW ======================= */}
      {previewCtx.url && (
        <div 
          className="fixed inset-0 z-9999 bg-black/90 flex flex-col w-screen h-screen" 
          onClick={closePreview}
        >
          <div 
            className="h-14 w-full px-4 sm:px-6 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-white shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-semibold text-xs sm:text-sm uppercase tracking-wider text-zinc-300 truncate mr-2">
              Evidence Viewer Matrix
            </h3>
            <button 
              onClick={closePreview} 
              className="h-9 px-3 sm:px-4 rounded-md bg-zinc-800 hover:bg-red-600 text-white text-xs font-bold transition-colors uppercase tracking-wider whitespace-nowrap"
            >
              Close Window
            </button>
          </div>

          <div 
            className="flex-1 w-full bg-zinc-900 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {isIframeLoading && (
              <div className="absolute inset-0 z-20 bg-zinc-950/90 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-white" />
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                  Rendering Document Source...
                </p>
              </div>
            )}
            <iframe 
              src={previewCtx.url} 
              title="Document Preview Content Canvas" 
              className="w-full h-full border-0 bg-white" 
              onLoad={() => setIsIframeLoading(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* --- UI COMPONENTS --- */

function StatBox({ label, value }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{label}</p>
      <p className="text-lg font-bold text-foreground truncate">{value}</p>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="border-b border-border pb-2">
      <p className="text-xs text-muted-foreground font-medium">{label}</p>
      <p className="text-foreground font-semibold">{value || "—"}</p>
    </div>
  );
}

function FileRow({ label, subtext, path, icon = <FileText className="text-foreground" />, onViewClick, onDownloadClick }) {
  const url = getFileUrl(path);

  if (!path) return null;

  return (
    <div className="flex items-center justify-between p-4 border rounded-xl border-border bg-card hover:shadow-md transition-all group">
      <div className="flex items-center gap-4">
        <div className="p-2 bg-muted rounded-lg group-hover:bg-accent transition-colors">
          {icon}
        </div>
        <div>
          <p className="font-bold text-foreground capitalize">{label.replace(/_/g, ' ')}</p>
          {subtext && <p className="text-xs text-muted-foreground font-medium">{subtext}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => onViewClick?.(url)} 
          className="text-foreground hover:bg-accent"
        >
          <ExternalLink size={16} className="mr-2" /> View
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onDownloadClick}
          className="text-foreground hover:bg-accent"
        >
          <Download size={16} className="mr-2" /> Download
        </Button>
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="text-center py-12 border-2 border-dashed border-border rounded-2xl bg-card/50">
      <AlertCircle className="mx-auto h-10 w-10 text-foreground opacity-20 mb-3" />
      <p className="text-sm font-medium text-muted-foreground">{message}</p>
    </div>
  );
}