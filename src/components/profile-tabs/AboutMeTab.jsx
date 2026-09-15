
// "use client";

// import React, { useState, useEffect } from "react";
// import { useParams } from "next/navigation";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";
// import {
//   FileText,
//   ExternalLink,
//   Trash2,
//   ShieldAlert,
//   Loader2,
//   AlertTriangle,
//   Users,
//   Save,
//   UserCheck,
//   Edit2,
//   XCircle,
//   Download,
// } from "lucide-react";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { autoTable } from "jspdf-autotable";
// import { jsPDF } from "jspdf";

// import {
//   ETHNIC_GROUPS,
//   ETHNIC_ORIGINS_BY_GROUP,
// } from "@/constants/ethnicityData";

// // Regex Validations
// const UK_NI_REGEX =
//   /^(?:QQ|[A-CEGHJ-PR-TW-Z][A-CEGHJ-N-PR-TW-Z])\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]$/i;
// const UK_PHONE_REGEX =
//   /^(?:(?:\+44\s?|(?:0))(?:(?:\d{5}\s?\d{4,5})|(?:\d{4}\s?\d{6})|(?:\d{3}\s?\d{7})|(?:\d{2}\s?\d{8})|(?:\d{4}\s?\d{3}\s?\d{3})))$/;

// export default function AboutMeTab({
//   userData,
//   handleFileUpload,
//   isUploadingDoc,
//   openDocument,
//   onProfileUpdate,
// }) {
//   const { id } = useParams();

//   // Extract service_user_name from userData
//   const serviceUserName =
//     userData?.service_user_name || userData?.full_name || "N/A";

//   const [isEditing, setIsEditing] = useState(false);

//   const [formData, setFormData] = useState({
//     dob: "",
//     gender: "",
//     ni_number: "",
//     contact_number: "",
//     email: "",
//     ethnic_group: "",
//     ethnic_origin: "",
//     nok_name: "",
//     nok_relationship: "",
//     nok_phone: "",
//     nok_email: "",
//     nok_address: "",
//     pa_name: "",
//     pa_email: "",
//   });

//   const [isSaving, setIsSaving] = useState(false);
//   const [isDeleting, setIsDeleting] = useState(false);
//   const [isDeleteOpen, setIsDeleteOpen] = useState(false);
//   const [deleteConfirmation, setDeleteConfirmation] = useState("");

//   useEffect(() => {
//     if (userData) {
//       setFormData({
//         dob: userData.dob || "",
//         gender: userData.gender || "",
//         ni_number: userData.ni_number || "",
//         contact_number: userData.contact_number || "",
//         email: userData.email || "",
//         ethnic_group: userData.ethnic_group || "",
//         ethnic_origin: userData.ethnic_origin || "",
//         nok_name: userData.nok_name || "",
//         nok_relationship: userData.nok_relationship || "",
//         nok_phone: userData.nok_phone || "",
//         nok_email: userData.nok_email || "",
//         nok_address: userData.nok_address || "",
//         pa_name: userData.pa_name || "",
//         pa_email: userData.pa_email || "",
//       });
//     }
//   }, [userData]);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;

//     // Auto uppercase NI number input
//     if (name === "ni_number") {
//       setFormData((prev) => ({ ...prev, [name]: value.toUpperCase() }));
//       return;
//     }

//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   // Handler for Ethnic Group selection: resets downstream ethnic_origin
//   const handleEthnicGroupChange = (e) => {
//     const selectedGroup = e.target.value;
//     setFormData((prev) => ({
//       ...prev,
//       ethnic_group: selectedGroup,
//       ethnic_origin: "",
//     }));
//   };

//   const toggleEdit = () => {
//     if (isEditing && userData) {
//       setFormData({
//         dob: userData.dob || "",
//         gender: userData.gender || "",
//         ni_number: userData.ni_number || "",
//         contact_number: userData.contact_number || "",
//         email: userData.email || "",
//         ethnic_group: userData.ethnic_group || "",
//         ethnic_origin: userData.ethnic_origin || "",
//         nok_name: userData.nok_name || "",
//         nok_relationship: userData.nok_relationship || "",
//         nok_phone: userData.nok_phone || "",
//         nok_email: userData.nok_email || "",
//         nok_address: userData.nok_address || "",
//         pa_name: userData.pa_name || "",
//         pa_email: userData.pa_email || "",
//       });
//     }
//     setIsEditing(!isEditing);
//   };

//   // Updated Email Regular Expression (supports single quotes/apostrophes)
//   const EMAIL_REGEX = /^[a-zA-Z0-9._%'+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

//   // Validation function before saving
//   const validateForm = () => {
//     if (formData.ni_number && !UK_NI_REGEX.test(formData.ni_number.trim())) {
//       toast.error(
//         "Invalid UK National Insurance Number format (e.g. QQ 12 34 56 C).",
//       );
//       return false;
//     }

//     if (
//       formData.contact_number &&
//       !UK_PHONE_REGEX.test(formData.contact_number.trim())
//     ) {
//       toast.error(
//         "Invalid UK Contact Phone Number format (e.g. 07123456789 or +44 7123 456789).",
//       );
//       return false;
//     }

//     if (formData.nok_phone && !UK_PHONE_REGEX.test(formData.nok_phone.trim())) {
//       toast.error(
//         "Invalid Next of Kin UK Phone Number format (e.g. 07123456789 or +44 7123 456789).",
//       );
//       return false;
//     }

//     // Validate PA Email format client-side before sending to database
//     if (formData.pa_email && !EMAIL_REGEX.test(formData.pa_email.trim())) {
//       toast.error("Invalid Personal Advisor Email Address format.");
//       return false;
//     }

//     if (formData.email && !EMAIL_REGEX.test(formData.email.trim())) {
//       toast.error("Invalid Service User Email Address format.");
//       return false;
//     }

//     if (formData.nok_email && !EMAIL_REGEX.test(formData.nok_email.trim())) {
//       toast.error("Invalid Next of Kin Email Address format.");
//       return false;
//     }

//     return true;
//   };

//   // Convert empty string entries to NULL so PostgreSQL constraints don't fail
//   const sanitizeValue = (val) => {
//     if (typeof val === "string") {
//       const trimmed = val.trim();
//       return trimmed === "" ? null : trimmed;
//     }
//     return val || null;
//   };

//   const handleSaveChanges = async () => {
//     if (!id) {
//       toast.error("Missing Service User Identifier.");
//       return;
//     }

//     if (!validateForm()) return;

//     setIsSaving(true);
//     try {
//       const payload = {
//         dob: sanitizeValue(formData.dob),
//         gender: sanitizeValue(formData.gender),
//         ni_number: sanitizeValue(formData.ni_number),
//         contact_number: sanitizeValue(formData.contact_number),
//         email: sanitizeValue(formData.email),
//         ethnic_group: sanitizeValue(formData.ethnic_group),
//         ethnic_origin: sanitizeValue(formData.ethnic_origin),
//         nok_name: sanitizeValue(formData.nok_name),
//         nok_relationship: sanitizeValue(formData.nok_relationship),
//         nok_phone: sanitizeValue(formData.nok_phone),
//         nok_email: sanitizeValue(formData.nok_email),
//         nok_address: sanitizeValue(formData.nok_address),
//         pa_name: sanitizeValue(formData.pa_name),
//         pa_email: sanitizeValue(formData.pa_email),
//       };

//       const { error } = await supabase
//         .from("service_user_intake")
//         .update(payload)
//         .eq("id", id);

//       if (error) throw error;

//       toast.success("Profile details saved successfully");
//       setIsEditing(false);

//       if (onProfileUpdate) {
//         await onProfileUpdate();
//       }
      
//     } catch (err) {
//       console.error("Save error:", err.message || err);
//       toast.error(`Failed to save changes: ${err.message || "Unknown error"}`);
//     } finally {
//       setIsSaving(false);
//     }
//   };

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
//       const urlParts = userData.about_file_url.split(
//         "/storage/v1/object/public/service-user-intake-docs/",
//       );
//       if (urlParts.length < 2) {
//         throw new Error("Invalid storage bucket link structure encountered.");
//       }
//       const storagePath = urlParts[1];

//       const { error: storageError } = await supabase.storage
//         .from("service-user-intake-docs")
//         .remove([storagePath]);

//       if (storageError) {
//         console.error("Storage error:", storageError.message || storageError);
//       }

//       const { error: dbError } = await supabase
//         .from("service_user_intake")
//         .update({ about_file_url: null })
//         .eq("id", id);

//       if (dbError) throw dbError;

//       toast.success("About Me document deleted successfully");
//       setIsDeleteOpen(false);
//       setDeleteConfirmation("");
//       window.location.reload();
//     } catch (err) {
//       console.error("Deletion failed:", err.message || err);
//       toast.error(
//         `Could not complete deletion: ${err.message || "Unknown Error"}`,
//       );
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const openDeleteModal = () => {
//     setDeleteConfirmation("");
//     setIsDeleteOpen(true);
//   };

//   // Derive country/heritage options dynamically based on current selected group
//   const availableOrigins = ETHNIC_ORIGINS_BY_GROUP[formData.ethnic_group] || [];

//   // const handleExportPDF = () => {
//   //   try {
//   //     const doc = new jsPDF({
//   //       orientation: "portrait",
//   //       unit: "mm",
//   //       format: "a4",
//   //     });

//   //     // Kenley Group Brand Colors
//   //     const GREEN_BG = [27, 94, 58];
//   //     const CREAM_BG = [253, 251, 247];
//   //     const TEXT_DARK = [30, 41, 59];
//   //     const TEXT_MUTED = [100, 116, 139];
//   //     const BORDER_COLOR = [226, 232, 240];

//   //     const pageWidth = doc.internal.pageSize.getWidth();
//   //     const pageHeight = doc.internal.pageSize.getHeight();

//   //     // 1. Full Page Background
//   //     doc.setFillColor(...CREAM_BG);
//   //     doc.rect(0, 0, pageWidth, pageHeight, "F");

//   //     // 2. Kenley Group Top Header Banner
//   //     doc.setFillColor(...GREEN_BG);
//   //     doc.rect(0, 12, pageWidth, 18, "F");

//   //     doc.rect(14, 0, 48, 40, "F");

//   //     doc.setTextColor(255, 255, 255);
//   //     doc.setFont("serif", "normal");
//   //     doc.setFontSize(22);
//   //     doc.text("Kenley", 18, 16);
//   //     doc.setFontSize(20);
//   //     doc.text("Group", 18, 24);

//   //     doc.setFont("helvetica", "normal");
//   //     doc.setFontSize(5.5);
//   //     doc.text("HOMES WITH A HEARTBEAT", 18, 31);

//   //     // 3. Document Title Header
//   //     let currentY = 52;

//   //     doc.setFont("helvetica", "bold");
//   //     doc.setFontSize(14);
//   //     doc.setTextColor(...TEXT_DARK);
//   //     doc.text("SERVICE USER PROFILE — ABOUT ME RECORD", 14, currentY);

//   //     currentY += 4;
//   //     doc.setDrawColor(...GREEN_BG);
//   //     doc.setLineWidth(0.8);
//   //     doc.line(14, currentY, pageWidth - 14, currentY);

//   //     currentY += 10;

//   //     const renderSection = (title, items) => {
//   //       doc.setFont("helvetica", "bold");
//   //       doc.setFontSize(10);
//   //       doc.setTextColor(...GREEN_BG);
//   //       doc.text(title.toUpperCase(), 14, currentY);

//   //       currentY += 4;

//   //       autoTable(doc, {
//   //         startY: currentY,
//   //         margin: { left: 14, right: 14 },
//   //         theme: "plain",
//   //         styles: {
//   //           fontSize: 8.5,
//   //           cellPadding: 2.5,
//   //           textColor: TEXT_DARK,
//   //         },
//   //         columnStyles: {
//   //           0: { fontStyle: "bold", cellWidth: 65, textColor: [50, 50, 50] },
//   //           1: { fontStyle: "normal", cellWidth: "auto" },
//   //         },
//   //         body: items,
//   //         didDrawCell: (data) => {
//   //           const { cell } = data;
//   //           doc.setDrawColor(...BORDER_COLOR);
//   //           doc.setLineWidth(0.15);
//   //           doc.line(
//   //             cell.x,
//   //             cell.y + cell.height,
//   //             cell.x + cell.width,
//   //             cell.y + cell.height,
//   //           );
//   //         },
//   //       });

//   //       currentY = doc.lastAutoTable.finalY + 8;
//   //     };

//   //     renderSection("Personal Details Profile", [
//   //       ["Service User Name", serviceUserName],
//   //       ["Date of Birth", formData.dob || "N/A"],
//   //       ["Gender", formData.gender || "N/A"],
//   //       ["UK National Insurance Number", formData.ni_number || "N/A"],
//   //       ["UK Contact Phone Number", formData.contact_number || "N/A"],
//   //       ["Email Address", formData.email || "N/A"],
//   //       ["Ethnic Origin Group", formData.ethnic_group || "N/A"],
//   //       ["Ethnic Origin Country / Background", formData.ethnic_origin || "N/A"],
//   //       ["P.A Name", formData.pa_name || "N/A"],
//   //       ["P.A Email Address", formData.pa_email || "N/A"],
//   //     ]);

//   //     renderSection("Next of Kin Details", [
//   //       ["Full Name", formData.nok_name || "N/A"],
//   //       ["Relationship", formData.nok_relationship || "N/A"],
//   //       ["Emergency Phone (UK)", formData.nok_phone || "N/A"],
//   //       ["Email Address", formData.nok_email || "N/A"],
//   //       ["Postal Address", formData.nok_address || "N/A"],
//   //     ]);

//   //     const footerTop = pageHeight - 22;

//   //     doc.setDrawColor(...GREEN_BG);
//   //     doc.setLineWidth(0.6);
//   //     doc.line(14, footerTop, pageWidth - 14, footerTop);

//   //     doc.setFont("helvetica", "normal");
//   //     doc.setFontSize(7.5);
//   //     doc.setTextColor(...TEXT_MUTED);

//   //     doc.text(
//   //       "Kenley Group Service User Intake Management System",
//   //       14,
//   //       footerTop + 6,
//   //     );
//   //     doc.text("217 St. Pauls Road, Peterborough, PE1 3EH", 14, footerTop + 10);

//   //     doc.text("01733 567888 | 07429690208", pageWidth - 14, footerTop + 6, {
//   //       align: "right",
//   //     });
//   //     doc.text("kenleygroup.co.uk", pageWidth - 14, footerTop + 10, {
//   //       align: "right",
//   //     });

//   //     const fileSlug = formData.email
//   //       ? formData.email.replace(/[^a-zA-Z0-9]/g, "_")
//   //       : "Profile";
//   //     doc.save(`Kenley_Group_About_Me_${fileSlug}.pdf`);

//   //     toast.success("Profile exported in official Kenley Group format!");
//   //   } catch (err) {
//   //     console.error("PDF Export Error:", err);
//   //     toast.error("Failed to generate PDF document.");
//   //   }
//   // };



//   const handleExportPDF = () => {
//   try {
//     const doc = new jsPDF({
//       orientation: "portrait",
//       unit: "mm",
//       format: "a4",
//     });

//     // Kenley Group Brand Colors
//     const GREEN_BG = [27, 94, 58];
//     const CREAM_BG = [253, 251, 247];
//     const TEXT_DARK = [30, 41, 59];
//     const TEXT_MUTED = [100, 116, 139];
//     const BORDER_COLOR = [226, 232, 240];

//     const pageWidth = doc.internal.pageSize.getWidth();
//     const pageHeight = doc.internal.pageSize.getHeight();

//     // 1. Full Page Background
//     doc.setFillColor(...CREAM_BG);
//     doc.rect(0, 0, pageWidth, pageHeight, "F");

//     // 2. Kenley Group Top Header Banner
//     doc.setFillColor(...GREEN_BG);
//     doc.rect(0, 12, pageWidth, 18, "F");

//     doc.rect(14, 0, 48, 40, "F");

//     doc.setTextColor(255, 255, 255);
//     doc.setFont("serif", "normal");
//     doc.setFontSize(22);
//     doc.text("Kenley", 18, 16);
//     doc.setFontSize(20);
//     doc.text("Group", 18, 24);

//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(5.5);
//     doc.text("HOMES WITH A HEARTBEAT", 18, 31);

//     // 3. Document Title Header
//     let currentY = 52;

//     doc.setFont("helvetica", "bold");
//     doc.setFontSize(14);
//     doc.setTextColor(...TEXT_DARK);
//     doc.text("SERVICE USER PROFILE — ABOUT ME RECORD", 14, currentY);

//     currentY += 4;
//     doc.setDrawColor(...GREEN_BG);
//     doc.setLineWidth(0.8);
//     doc.line(14, currentY, pageWidth - 14, currentY);

//     currentY += 10;

//     const renderSection = (title, items) => {
//       // Add page split check if currentY exceeds printable height
//       if (currentY > pageHeight - 35) {
//         doc.addPage();
//         // Re-apply background on new page
//         doc.setFillColor(...CREAM_BG);
//         doc.rect(0, 0, pageWidth, pageHeight, "F");
//         currentY = 20;
//       }

//       doc.setFont("helvetica", "bold");
//       doc.setFontSize(10);
//       doc.setTextColor(...GREEN_BG);
//       doc.text(title.toUpperCase(), 14, currentY);

//       currentY += 4;

//       autoTable(doc, {
//         startY: currentY,
//         margin: { left: 14, right: 14 },
//         theme: "plain",
//         styles: {
//           fontSize: 8.5,
//           cellPadding: 2.5,
//           textColor: TEXT_DARK,
//           overflow: "linebreak",
//         },
//         columnStyles: {
//           0: { fontStyle: "bold", cellWidth: 65, textColor: [50, 50, 50] },
//           1: { fontStyle: "normal", cellWidth: "auto" },
//         },
//         body: items,
//         didDrawCell: (data) => {
//           const { cell } = data;
//           doc.setDrawColor(...BORDER_COLOR);
//           doc.setLineWidth(0.15);
//           doc.line(
//             cell.x,
//             cell.y + cell.height,
//             cell.x + cell.width,
//             cell.y + cell.height
//           );
//         },
//       });

//       currentY = doc.lastAutoTable.finalY + 8;
//     };

//     // Personal Details Profile
//     renderSection("Personal Details Profile", [
//       ["Service User Name", serviceUserName],
//       ["Date of Birth", formData.dob || "N/A"],
//       ["Gender", formData.gender || "N/A"],
//       ["UK National Insurance Number", formData.ni_number || "N/A"],
//       ["NHS Number", formData.nhs_number || "N/A"],
//       ["UK Contact Phone Number", formData.contact_number || "N/A"],
//       ["Email Address", formData.email || "N/A"],
//       ["Ethnic Origin Group", formData.ethnic_group || "N/A"],
//       ["Ethnic Origin Country / Background", formData.ethnic_origin || "N/A"],
//       ["P.A Name", formData.pa_name || "N/A"],
//       ["P.A Email Address", formData.pa_email || "N/A"],
//       ["Social Worker Details", formData.social_worker_details || "N/A"],
//     ]);

//     // Next of Kin Details
//     renderSection("Next of Kin Details", [
//       ["Full Name", formData.nok_name || "N/A"],
//       ["Relationship", formData.nok_relationship || "N/A"],
//       ["Emergency Phone (UK)", formData.nok_phone || "N/A"],
//       ["Email Address", formData.nok_email || "N/A"],
//       ["Postal Address", formData.nok_address || "N/A"],
//     ]);

//     // Medical & Mental Health Details
//     renderSection("Medical & Health Overview", [
//       ["Mental Health Act Status", formData.mental_health_act_status || "N/A"],
//       ["Mental Health History", formData.mental_health_history || "N/A"],
//       ["Physical Health History", formData.physical_health_history || "N/A"],
//       ["Allergies", formData.allergies || "N/A"],
//       ["Medication & Treatment Details", formData.medication_treatment_details || "N/A"],
//     ]);

//     // Risk Assessment & Safety
//     renderSection("Risk & Safety Assessment", [
//       ["Risk of Harm from Others", formData.risk_of_harm_from_others || "N/A"],
//       ["Interview Precautions", formData.interview_precautions || "N/A"],
//       ["Forensic Background", formData.forensic_background || "N/A"],
//     ]);

//     // Footer
//     const footerTop = pageHeight - 22;

//     doc.setDrawColor(...GREEN_BG);
//     doc.setLineWidth(0.6);
//     doc.line(14, footerTop, pageWidth - 14, footerTop);

//     doc.setFont("helvetica", "normal");
//     doc.setFontSize(7.5);
//     doc.setTextColor(...TEXT_MUTED);

//     doc.text(
//       "Kenley Group Service User Intake Management System",
//       14,
//       footerTop + 6
//     );
//     doc.text("217 St. Pauls Road, Peterborough, PE1 3EH", 14, footerTop + 10);

//     doc.text("01733 567888 | 07429690208", pageWidth - 14, footerTop + 6, {
//       align: "right",
//     });
//     doc.text("kenleygroup.co.uk", pageWidth - 14, footerTop + 10, {
//       align: "right",
//     });

//     const fileSlug = formData.email
//       ? formData.email.replace(/[^a-zA-Z0-9]/g, "_")
//       : "Profile";
//     doc.save(`Kenley_Group_About_Me_${fileSlug}.pdf`);

//     toast.success("Profile exported in official Kenley Group format!");
//   } catch (err) {
//     console.error("PDF Export Error:", err);
//     toast.error("Failed to generate PDF document.");
//   }
// };


  

//   return (
//     <div className="space-y-6 sm:mt-10 bg-[#FFFDD0] rounded-2xl py-10 px-9">
//       {/* Top Main Section Header: About Me */}
//       <div className=" pb-2 flex justify-between ">
//         <h1 className="text-xl font-black uppercase tracking-wider text-black">
//           <FileText className="w-5 h-5 text-black inline-block mr-2" />
//           About Me
//         </h1>

//         <Button
//           type="button"
//           onClick={handleExportPDF}
//           className="bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg px-4 py-2 flex items-center gap-2 shadow-sm"
//         >
//           <Download className="w-3.5 h-3.5" />
//           Export to PDF
//         </Button>
//       </div>

//       {/* SECTION 1: Personal Profile Details Grid */}
//       <Card className="shadow-sm bg-[#FFFDD0]">
//         <div className="flex justify-between items-center px-6 py-4 shadow-sm">
//           <div>
//             <h2 className="text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
//               <UserCheck className="w-4 h-4 text-black" /> Personal Details
//               Profile
//             </h2>
//             <p className="text-[11px] text-slate-700 font-medium">
//               {isEditing
//                 ? "Update personal information and Next of Kin details below."
//                 : "View personal details and Next of Kin information."}
//             </p>
//           </div>

//           <div className="flex items-center gap-2">
//             <Button
//               type="button"
//               onClick={toggleEdit}
//               disabled={isSaving}
//               variant={isEditing ? "outline" : "default"}
//               className={
//                 isEditing
//                   ? "border-black text-black hover:bg-black/5 font-bold text-xs rounded-lg px-4 py-2 flex items-center gap-2"
//                   : "bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg px-4 py-2 flex items-center gap-2 shadow-sm"
//               }
//             >
//               {isEditing ? (
//                 <>
//                   <XCircle className="w-3.5 h-3.5" /> Cancel Edit
//                 </>
//               ) : (
//                 <>
//                   <Edit2 className="w-3.5 h-3.5" /> Edit Profile
//                 </>
//               )}
//             </Button>

//             {isEditing && (
//               <Button
//                 onClick={handleSaveChanges}
//                 disabled={isSaving}
//                 className="bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg px-4 py-2 flex items-center gap-2 shadow-sm"
//               >
//                 {isSaving ? (
//                   <Loader2 className="w-3.5 h-3.5 animate-spin" />
//                 ) : (
//                   <Save className="w-3.5 h-3.5" />
//                 )}
//                 {isSaving ? "Saving..." : "Save Changes"}
//               </Button>
//             )}
//           </div>
//         </div>

//         <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Date of Birth
//             </label>
//             <Input
//               type="date"
//               name="dob"
//               value={formData.dob}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Gender
//             </label>
//             <Input
//               type="text"
//               name="gender"
//               value={formData.gender}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="e.g. Male / Female"
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               UK National Insurance Number
//             </label>
//             <Input
//               type="text"
//               name="ni_number"
//               value={formData.ni_number}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               maxLength={9}
//               placeholder="e.g. QQ 12 34 56 C"
//               className={`border-black/20 rounded-lg text-xs font-mono uppercase ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               UK Contact Phone Number
//             </label>
//             <Input
//               type="text"
//               name="contact_number"
//               value={formData.contact_number}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="e.g. 07123 456789 or +44 7123 456789"
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1 md:col-span-2">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Email Address
//             </label>
//             <Input
//               type="email"
//               name="email"
//               value={formData.email}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="user@example.com"
//               className={`border-black/20 rounded-lg text-xs lowercase ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Ethnic Origin Group
//             </label>
//             <select
//               name="ethnic_group"
//               value={formData.ethnic_group}
//               onChange={handleEthnicGroupChange}
//               disabled={!isEditing}
//               className={`w-full h-9 px-3 rounded-lg border border-black/20 text-xs focus:outline-none focus:ring-2 focus:ring-black transition-colors ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white text-slate-800"
//               }`}
//             >
//               <option value="">-- Select Ethnic Group --</option>
//               {ETHNIC_GROUPS.map((group) => (
//                 <option key={group} value={group}>
//                   {group}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Ethnic Origin Country / Background
//             </label>
//             <select
//               name="ethnic_origin"
//               value={formData.ethnic_origin}
//               onChange={handleInputChange}
//               disabled={
//                 !isEditing ||
//                 !formData.ethnic_group ||
//                 formData.ethnic_group === "Prefer not to say"
//               }
//               className={`w-full h-9 px-3 rounded-lg border border-black/20 text-xs focus:outline-none focus:ring-2 focus:ring-black transition-colors ${
//                 !isEditing ||
//                 !formData.ethnic_group ||
//                 formData.ethnic_group === "Prefer not to say"
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white text-slate-800"
//               }`}
//             >
//               <option value="">
//                 {!formData.ethnic_group
//                   ? "-- Select Ethnic Group First --"
//                   : "-- Select Ethnic Country / Origin --"}
//               </option>
//               {availableOrigins.map((origin) => (
//                 <option key={origin} value={origin}>
//                   {origin}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               P.A Name
//             </label>
//             <Input
//               type="text"
//               name="pa_name"
//               value={formData.pa_name}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="Personal Advisor Name"
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               P.A Email Address
//             </label>
//             <Input
//               type="email"
//               name="pa_email"
//               value={formData.pa_email}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="personaladvisor@example.com"
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>
//         </CardContent>
//       </Card>

//       {/* SECTION 2: Next of Kin Profile Information */}
//       <Card className="shadow-sm bg-[#FFFDD0]">
//         <CardHeader className="pb-2 shadow-sm px-6 pt-4">
//           <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-black">
//             <Users className="h-4 w-4" /> Next of Kin Details
//           </CardTitle>
//         </CardHeader>
//         <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Full Name
//             </label>
//             <Input
//               type="text"
//               name="nok_name"
//               value={formData.nok_name}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="Full name of Next of Kin"
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Relationship
//             </label>
//             <Input
//               type="text"
//               name="nok_relationship"
//               value={formData.nok_relationship}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="e.g. Mother, Spouse, Sister"
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Emergency Phone (UK)
//             </label>
//             <Input
//               type="text"
//               name="nok_phone"
//               value={formData.nok_phone}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="e.g. 07123 456789 or +44 7123 456789"
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Email Address
//             </label>
//             <Input
//               type="email"
//               name="nok_email"
//               value={formData.nok_email}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="nok@example.com"
//               className={`border-black/20 rounded-lg text-xs lowercase ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>

//           <div className="space-y-1 md:col-span-2">
//             <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
//               Postal Address
//             </label>
//             <Input
//               type="text"
//               name="nok_address"
//               value={formData.nok_address}
//               onChange={handleInputChange}
//               readOnly={!isEditing}
//               placeholder="Full postal address"
//               className={`border-black/20 rounded-lg text-xs ${
//                 !isEditing
//                   ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
//                   : "bg-white focus:ring-black"
//               }`}
//             />
//           </div>
//         </CardContent>
//       </Card>

//       {/* Save Button */}
//       {isEditing && (
//         <div className="flex justify-end">
//           <Button
//             onClick={handleSaveChanges}
//             disabled={isSaving}
//             className="bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg px-6 py-2.5 flex items-center gap-2 shadow-md"
//           >
//             {isSaving ? (
//               <Loader2 className="w-4 h-4 animate-spin" />
//             ) : (
//               <Save className="w-4 h-4" />
//             )}
//             {isSaving ? "Saving Changes..." : "Save Profile Updates"}
//           </Button>
//         </div>
//       )}

//       {/* SECTION 3: Attached Document Management Section */}
//       <Card className="bg-[#FFFDD0] shadow-sm rounded-xl">
//         <CardContent className="pt-6 px-4 sm:px-6">
//           {userData?.about_file_url ? (
//             <div className="w-full flex flex-col">
//               <div className="w-full overflow-x-auto border border-black rounded-xl bg-white shadow-sm hidden min-[701px]:block">
//                 <table className="w-full text-left text-sm border-collapse table-fixed min-w-150">
//                   <thead>
//                     <tr className="bg-[#f9f7f4] border-b border-black text-black uppercase text-[10px] font-black tracking-widest">
//                       <th className="py-4 px-4 border-r border-black min-w-50">
//                         Name of Document
//                       </th>
//                       <th className="py-4 px-4 border-r border-black w-48">
//                         Attachment
//                       </th>
//                       <th className="py-4 px-4 text-center w-36">Action</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-black">
//                     <tr className="hover:bg-[#fdfbf9] transition-colors">
//                       <td className="py-4 px-4 font-bold text-black border-r border-black">
//                         <div className="flex flex-col">
//                           <span>About Me Document</span>
//                           <span className="text-[10px] text-slate-500 font-medium italic mt-0.5">
//                             Primary record for service user intake and
//                             background.
//                           </span>
//                         </div>
//                       </td>
//                       <td className="py-4 px-4 border-r border-black">
//                         <div
//                           onClick={() =>
//                             openDocument &&
//                             openDocument(userData.about_file_url)
//                           }
//                           className="flex items-center gap-1 text-[10px] font-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit hover:bg-black hover:text-white transition-colors cursor-pointer max-w-full"
//                         >
//                           <FileText className="w-3 h-3 shrink-0" />
//                           <span className="truncate max-w-30">About File</span>
//                         </div>
//                       </td>
//                       <td className="py-4 px-4 text-center">
//                         <div className="flex items-center justify-center gap-2">
//                           <Button
//                             variant="ghost"
//                             size="sm"
//                             className="h-8 px-3 text-black hover:bg-[#ece6de] font-bold text-xs flex items-center gap-1"
//                             onClick={() =>
//                               openDocument &&
//                               openDocument(userData.about_file_url)
//                             }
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

//               <div className="grid grid-cols-1 gap-4 min-[701px]:hidden">
//                 <div className="bg-[#FFFDD0] border border-black rounded-xl p-4 shadow-sm space-y-3">
//                   <div className="flex justify-between items-start border-b border-black/20 pb-2">
//                     <div>
//                       <span className="text-xs font-black block text-black">
//                         About Me Intake Profile
//                       </span>
//                       <span className="text-[10px] text-slate-600 italic">
//                         Primary record for service user intake
//                       </span>
//                     </div>
//                     <div className="flex gap-1.5">
//                       <Button
//                         variant="outline"
//                         size="icon"
//                         className="h-8 w-8 text-black border-black"
//                         onClick={() =>
//                           openDocument && openDocument(userData.about_file_url)
//                         }
//                       >
//                         <ExternalLink className="h-3.5 w-3.5" />
//                       </Button>
//                       <Button
//                         variant="outline"
//                         size="icon"
//                         className="h-8 w-8 text-red-600 border-black hover:bg-red-50"
//                         onClick={openDeleteModal}
//                       >
//                         <Trash2 className="h-3.5 w-3.5" />
//                       </Button>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ) : (
//             <div className="border border-dashed border-red-500 rounded-xl p-8 flex flex-col items-center bg-red-50/40 text-center">
//               <ShieldAlert className="h-10 w-10 text-red-500 mb-3" />
//               <h3 className="text-xs font-black uppercase tracking-wider text-red-900 mb-1">
//                 Missing About Document
//               </h3>
//               <p className="text-[11px] font-medium text-slate-600 max-w-sm mb-5">
//                 No formal background documentation file has been added for this
//                 service user.
//               </p>
//               <label className="w-full max-w-xs">
//                 <Input
//                   type="file"
//                   className="hidden"
//                   onChange={(e) => handleFileUpload(e, "about_file")}
//                   disabled={isUploadingDoc}
//                 />
//                 <div className="bg-black text-white text-[10px] font-black py-3 rounded-lg text-center cursor-pointer hover:bg-slate-800 transition-colors shadow-sm uppercase">
//                   {isUploadingDoc ? "Uploading..." : "Upload About Document"}
//                 </div>
//               </label>
//             </div>
//           )}
//         </CardContent>
//       </Card>

//       {/* SECTION 4: Security Affirmation Delete Modal Overlay */}
//       <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
//         <DialogContent className="sm:max-w-md bg-white border border-black rounded-xl">
//           <DialogHeader>
//             <DialogTitle className="flex items-center gap-2 text-destructive font-bold text-xl">
//               <AlertTriangle className="w-5 h-5 text-red-600" />
//               Destructive Action Protocol
//             </DialogTitle>
//             <DialogDescription className="text-sm text-gray-600 pt-2">
//               Warning: This action completely deletes the About Me record file
//               and clears the linked object storage permanently.
//             </DialogDescription>
//           </DialogHeader>
//           <div className="space-y-2 py-3">
//             <label className="text-xs font-black text-black uppercase tracking-wider block">
//               Type <span className="underline select-none">DELETE</span> to
//               authorize:
//             </label>
//             <Input
//               value={deleteConfirmation}
//               onChange={(e) => setDeleteConfirmation(e.target.value)}
//               placeholder="Type uppercase DELETE here..."
//               className="border-black focus:ring-black rounded-lg text-sm font-semibold tracking-wide"
//               disabled={isDeleting}
//             />
//           </div>
//           <DialogFooter className="flex sm:justify-end gap-2">
//             <Button
//               variant="outline"
//               onClick={() => setIsDeleteOpen(false)}
//               disabled={isDeleting}
//               className="rounded-lg text-sm font-bold border-black"
//             >
//               Cancel
//             </Button>
//             <Button
//               onClick={handleExecuteDelete}
//               disabled={deleteConfirmation !== "DELETE" || isDeleting}
//               className="bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center"
//             >
//               {isDeleting && (
//                 <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
//               )}
//               Confirm Purge
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }





















"use client";

import React, { useState, useEffect } from "react";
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
  Users,
  Save,
  UserCheck,
  Edit2,
  XCircle,
  Download,
  GraduationCap,
  Stethoscope,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { autoTable } from "jspdf-autotable";
import { jsPDF } from "jspdf";
import { usePermissions } from "@/context/PermissionsContext";

import {
  ETHNIC_GROUPS,
  ETHNIC_ORIGINS_BY_GROUP,
} from "@/constants/ethnicityData";

// Regex Validations
const UK_NI_REGEX =
  /^(?:QQ|[A-CEGHJ-PR-TW-Z][A-CEGHJ-N-PR-TW-Z])\s?\d{2}\s?\d{2}\s?\d{2}\s?[A-D]$/i;
const UK_PHONE_REGEX =
  /^(?:(?:\+44\s?|(?:0))(?:(?:\d{5}\s?\d{4,5})|(?:\d{4}\s?\d{6})|(?:\d{3}\s?\d{7})|(?:\d{2}\s?\d{8})|(?:\d{4}\s?\d{3}\s?\d{3})))$/;

// Helper to calculate age dynamically from DOB
const calculateAge = (dob) => {
  if (!dob) return "N/A";
  const birthDate = new Date(dob);
  const today = new Date();
  if (isNaN(birthDate.getTime())) return "N/A";

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age >= 0 ? `${age} years old` : "N/A";
};

export default function AboutMeTab({
  userData,
  handleFileUpload,
  isUploadingDoc,
  openDocument,
  onProfileUpdate,
}) {
  const { hasPermission } = usePermissions();
  const canDeleteAboutMe = hasPermission("service_user_about_me.delete");
  const { id } = useParams();

  const serviceUserName =
    userData?.service_user_name || userData?.full_name || "N/A";

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    dob: "",
    gender: "",
    ni_number: "",
    contact_number: "",
    email: "",
    ethnic_group: "",
    ethnic_origin: "",
    nok_name: "",
    nok_relationship: "",
    nok_phone: "",
    nok_email: "",
    nok_address: "",
    pa_name: "",
    pa_email: "",
    // New Fields
    gp: "",
    dentist: "",
    optician: "",
    is_in_college: "NO",
    college_name: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");

  useEffect(() => {
    if (userData) {
      setFormData({
        dob: userData.dob || "",
        gender: userData.gender || "",
        ni_number: userData.ni_number || "",
        contact_number: userData.contact_number || "",
        email: userData.email || "",
        ethnic_group: userData.ethnic_group || "",
        ethnic_origin: userData.ethnic_origin || "",
        nok_name: userData.nok_name || "",
        nok_relationship: userData.nok_relationship || "",
        nok_phone: userData.nok_phone || "",
        nok_email: userData.nok_email || "",
        nok_address: userData.nok_address || "",
        pa_name: userData.pa_name || "",
        pa_email: userData.pa_email || "",
        gp: userData.gp || "",
        dentist: userData.dentist || "",
        optician: userData.optician || "",
        is_in_college: userData.is_in_college ? "YES" : "NO",
        college_name: userData.college_name || "",
      });
    }
  }, [userData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "ni_number") {
      setFormData((prev) => ({ ...prev, [name]: value.toUpperCase() }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCollegeToggle = (e) => {
    const selectedValue = e.target.value;
    setFormData((prev) => ({
      ...prev,
      is_in_college: selectedValue,
      college_name: selectedValue === "NO" ? "" : prev.college_name,
    }));
  };

  const handleEthnicGroupChange = (e) => {
    const selectedGroup = e.target.value;
    setFormData((prev) => ({
      ...prev,
      ethnic_group: selectedGroup,
      ethnic_origin: "",
    }));
  };

  const toggleEdit = () => {
    if (isEditing && userData) {
      setFormData({
        dob: userData.dob || "",
        gender: userData.gender || "",
        ni_number: userData.ni_number || "",
        contact_number: userData.contact_number || "",
        email: userData.email || "",
        ethnic_group: userData.ethnic_group || "",
        ethnic_origin: userData.ethnic_origin || "",
        nok_name: userData.nok_name || "",
        nok_relationship: userData.nok_relationship || "",
        nok_phone: userData.nok_phone || "",
        nok_email: userData.nok_email || "",
        nok_address: userData.nok_address || "",
        pa_name: userData.pa_name || "",
        pa_email: userData.pa_email || "",
        gp: userData.gp || "",
        dentist: userData.dentist || "",
        optician: userData.optician || "",
        is_in_college: userData.is_in_college ? "YES" : "NO",
        college_name: userData.college_name || "",
      });
    }
    setIsEditing(!isEditing);
  };

  const EMAIL_REGEX = /^[a-zA-Z0-9._%'+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const validateForm = () => {
    if (formData.ni_number && !UK_NI_REGEX.test(formData.ni_number.trim())) {
      toast.error(
        "Invalid UK National Insurance Number format (e.g. QQ 12 34 56 C)."
      );
      return false;
    }

    if (
      formData.contact_number &&
      !UK_PHONE_REGEX.test(formData.contact_number.trim())
    ) {
      toast.error(
        "Invalid UK Contact Phone Number format (e.g. 07123456789 or +44 7123 456789)."
      );
      return false;
    }

    if (
      formData.nok_phone &&
      !UK_PHONE_REGEX.test(formData.nok_phone.trim())
    ) {
      toast.error(
        "Invalid Next of Kin UK Phone Number format (e.g. 07123456789 or +44 7123 456789)."
      );
      return false;
    }

    if (formData.pa_email && !EMAIL_REGEX.test(formData.pa_email.trim())) {
      toast.error("Invalid Personal Advisor Email Address format.");
      return false;
    }

    if (formData.email && !EMAIL_REGEX.test(formData.email.trim())) {
      toast.error("Invalid Service User Email Address format.");
      return false;
    }

    if (formData.nok_email && !EMAIL_REGEX.test(formData.nok_email.trim())) {
      toast.error("Invalid Next of Kin Email Address format.");
      return false;
    }

    if (formData.is_in_college === "YES" && !formData.college_name.trim()) {
      toast.error("Please enter the college name.");
      return false;
    }

    return true;
  };

  const sanitizeValue = (val) => {
    if (typeof val === "string") {
      const trimmed = val.trim();
      return trimmed === "" ? null : trimmed;
    }
    return val || null;
  };

  const handleSaveChanges = async () => {
    if (!id) {
      toast.error("Missing Service User Identifier.");
      return;
    }

    if (!validateForm()) return;

    setIsSaving(true);
    try {
      const payload = {
        dob: sanitizeValue(formData.dob),
        gender: sanitizeValue(formData.gender),
        ni_number: sanitizeValue(formData.ni_number),
        contact_number: sanitizeValue(formData.contact_number),
        email: sanitizeValue(formData.email),
        ethnic_group: sanitizeValue(formData.ethnic_group),
        ethnic_origin: sanitizeValue(formData.ethnic_origin),
        nok_name: sanitizeValue(formData.nok_name),
        nok_relationship: sanitizeValue(formData.nok_relationship),
        nok_phone: sanitizeValue(formData.nok_phone),
        nok_email: sanitizeValue(formData.nok_email),
        nok_address: sanitizeValue(formData.nok_address),
        pa_name: sanitizeValue(formData.pa_name),
        pa_email: sanitizeValue(formData.pa_email),
        gp: sanitizeValue(formData.gp),
        dentist: sanitizeValue(formData.dentist),
        optician: sanitizeValue(formData.optician),
        is_in_college: formData.is_in_college === "YES",
        college_name:
          formData.is_in_college === "YES"
            ? sanitizeValue(formData.college_name)
            : null,
      };

      const { error } = await supabase
        .from("service_user_intake")
        .update(payload)
        .eq("id", id);

      if (error) throw error;

      toast.success("Profile details saved successfully");
      setIsEditing(false);

      if (onProfileUpdate) {
        await onProfileUpdate();
      }
    } catch (err) {
      console.error("Save error:", err.message || err);
      toast.error(`Failed to save changes: ${err.message || "Unknown error"}`);
    } finally {
      setIsSaving(false);
    }
  };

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
      const urlParts = userData.about_file_url.split(
        "/storage/v1/object/public/service-user-intake-docs/"
      );
      if (urlParts.length < 2) {
        throw new Error("Invalid storage bucket link structure encountered.");
      }
      const storagePath = urlParts[1];

      const { error: storageError } = await supabase.storage
        .from("service-user-intake-docs")
        .remove([storagePath]);

      if (storageError) {
        console.error("Storage error:", storageError.message || storageError);
      }

      const { error: dbError } = await supabase
        .from("service_user_intake")
        .update({ about_file_url: null })
        .eq("id", id);

      if (dbError) throw dbError;

      toast.success("About Me document deleted successfully");
      setIsDeleteOpen(false);
      setDeleteConfirmation("");
      window.location.reload();
    } catch (err) {
      console.error("Deletion failed:", err.message || err);
      toast.error(
        `Could not complete deletion: ${err.message || "Unknown Error"}`
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const openDeleteModal = () => {
    setDeleteConfirmation("");
    setIsDeleteOpen(true);
  };

  const availableOrigins = ETHNIC_ORIGINS_BY_GROUP[formData.ethnic_group] || [];

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const GREEN_BG = [27, 94, 58];
      const CREAM_BG = [253, 251, 247];
      const TEXT_DARK = [30, 41, 59];
      const TEXT_MUTED = [100, 116, 139];
      const BORDER_COLOR = [226, 232, 240];

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      doc.setFillColor(...CREAM_BG);
      doc.rect(0, 0, pageWidth, pageHeight, "F");

      doc.setFillColor(...GREEN_BG);
      doc.rect(0, 12, pageWidth, 18, "F");
      doc.rect(14, 0, 48, 40, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("serif", "normal");
      doc.setFontSize(22);
      doc.text("Kenley", 18, 16);
      doc.setFontSize(20);
      doc.text("Group", 18, 24);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(5.5);
      doc.text("HOMES WITH A HEARTBEAT", 18, 31);

      let currentY = 52;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(...TEXT_DARK);
      doc.text("SERVICE USER PROFILE — ABOUT ME RECORD", 14, currentY);

      currentY += 4;
      doc.setDrawColor(...GREEN_BG);
      doc.setLineWidth(0.8);
      doc.line(14, currentY, pageWidth - 14, currentY);

      currentY += 10;

      const renderSection = (title, items) => {
        if (currentY > pageHeight - 35) {
          doc.addPage();
          doc.setFillColor(...CREAM_BG);
          doc.rect(0, 0, pageWidth, pageHeight, "F");
          currentY = 20;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...GREEN_BG);
        doc.text(title.toUpperCase(), 14, currentY);

        currentY += 4;

        autoTable(doc, {
          startY: currentY,
          margin: { left: 14, right: 14 },
          theme: "plain",
          styles: {
            fontSize: 8.5,
            cellPadding: 2.5,
            textColor: TEXT_DARK,
            overflow: "linebreak",
          },
          columnStyles: {
            0: { fontStyle: "bold", cellWidth: 65, textColor: [50, 50, 50] },
            1: { fontStyle: "normal", cellWidth: "auto" },
          },
          body: items,
          didDrawCell: (data) => {
            const { cell } = data;
            doc.setDrawColor(...BORDER_COLOR);
            doc.setLineWidth(0.15);
            doc.line(
              cell.x,
              cell.y + cell.height,
              cell.x + cell.width,
              cell.y + cell.height
            );
          },
        });

        currentY = doc.lastAutoTable.finalY + 8;
      };

      renderSection("Personal Details Profile", [
        ["Service User Name", serviceUserName],
        ["Date of Birth", formData.dob || "N/A"],
        ["Age", calculateAge(formData.dob)],
        ["Gender", formData.gender || "N/A"],
        ["UK National Insurance Number", formData.ni_number || "N/A"],
        ["UK Contact Phone Number", formData.contact_number || "N/A"],
        ["Email Address", formData.email || "N/A"],
        ["Ethnic Origin Group", formData.ethnic_group || "N/A"],
        ["Ethnic Origin Country / Background", formData.ethnic_origin || "N/A"],
        ["P.A Name", formData.pa_name || "N/A"],
        ["P.A Email Address", formData.pa_email || "N/A"],
      ]);

      renderSection("Education Details", [
        ["Currently in College", formData.is_in_college],
        ["College Name", formData.is_in_college === "YES" ? formData.college_name || "N/A" : "N/A"],
      ]);

      renderSection("Healthcare Providers", [
        ["GP Practice / Doctor", formData.gp || "N/A"],
        ["Dentist Practice", formData.dentist || "N/A"],
        ["Optician Practice", formData.optician || "N/A"],
      ]);

      renderSection("Next of Kin Details", [
        ["Full Name", formData.nok_name || "N/A"],
        ["Relationship", formData.nok_relationship || "N/A"],
        ["Emergency Phone (UK)", formData.nok_phone || "N/A"],
        ["Email Address", formData.nok_email || "N/A"],
        ["Postal Address", formData.nok_address || "N/A"],
      ]);

      renderSection("Medical History", [
        ["NHS Number", formData.nhs_number || "N/A"],
        ["Social Worker Details", formData.social_worker_details || "N/A"],
        ["Mental Health Act Status", formData.mental_health_act_status || "N/A"],
        ["Physical Health History", formData.physical_health_history || "N/A"],
        ["Risk of Harm from Others", formData.risk_of_harm_from_others || "N/A"],
        ["Allergies", formData.allergies || "N/A"],
        ["Interview Precautions", formData.interview_precautions || "N/A"],
        ["Mental Health History", formData.mental_health_history || "N/A"],
        ["Medication / Treatment Details", formData.medication_treatment_details || "N/A"],
        ["Forensic Background", formData.forensic_background || "N/A"],
      ]);

      const footerTop = pageHeight - 22;

      doc.setDrawColor(...GREEN_BG);
      doc.setLineWidth(0.6);
      doc.line(14, footerTop, pageWidth - 14, footerTop);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(...TEXT_MUTED);

      doc.text(
        "Kenley Group Service User Intake Management System",
        14,
        footerTop + 6
      );
      doc.text("217 St. Pauls Road, Peterborough, PE1 3EH", 14, footerTop + 10);

      doc.text("01733 567888 | 07429690208", pageWidth - 14, footerTop + 6, {
        align: "right",
      });
      doc.text("kenleygroup.co.uk", pageWidth - 14, footerTop + 10, {
        align: "right",
      });


      const fileSlug = serviceUserName
        ? serviceUserName.replace(/[^a-zA-Z0-9]/g, "_")
        : "Profile";
      doc.save(`Kenley_Group_About_Me_${fileSlug}.pdf`);

      toast.success("Profile exported in official Kenley Group format!");
    } catch (err) {
      console.error("PDF Export Error:", err);
      toast.error("Failed to generate PDF document.");
    }
  };

  return (
    <div className="space-y-6 sm:mt-10 bg-[#FFFDD0] rounded-2xl py-10 px-9">
      {/* Top Main Section Header: About Me */}
      <div className="pb-2 flex justify-between">
        <h1 className="text-xl font-black uppercase tracking-wider text-black">
          <FileText className="w-5 h-5 text-black inline-block mr-2" />
          About Me
        </h1>

        <Button
          type="button"
          onClick={handleExportPDF}
          className="bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg px-4 py-2 flex items-center gap-2 shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          Export to PDF
        </Button>
      </div>

      {/* SECTION 1: Personal Profile Details Grid */}
      <Card className="shadow-sm bg-[#FFFDD0]">
        <div className="flex justify-between items-center px-6 py-4 shadow-sm">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-black" /> Personal Details
              Profile
            </h2>
            <p className="text-[11px] text-slate-700 font-medium">
              {isEditing
                ? "Update personal information and Next of Kin details below."
                : "View personal details and Next of Kin information."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={toggleEdit}
              disabled={isSaving}
              variant={isEditing ? "outline" : "default"}
              className={
                isEditing
                  ? "border-black text-black hover:bg-black/5 font-bold text-xs rounded-lg px-4 py-2 flex items-center gap-2"
                  : "bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg px-4 py-2 flex items-center gap-2 shadow-sm"
              }
            >
              {isEditing ? (
                <>
                  <XCircle className="w-3.5 h-3.5" /> Cancel Edit
                </>
              ) : (
                <>
                  <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                </>
              )}
            </Button>

            {isEditing && (
              <Button
                onClick={handleSaveChanges}
                disabled={isSaving}
                className="bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg px-4 py-2 flex items-center gap-2 shadow-sm"
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            )}
          </div>
        </div>

        <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Date of Birth
            </label>
            <Input
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleInputChange}
              readOnly={!isEditing}
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Age (calculated from DOB)
            </label>
            <Input
              type="text"
              value={calculateAge(formData.dob)}
              readOnly
              className="bg-slate-100/70 cursor-not-allowed text-slate-600 border-black/20 rounded-lg text-xs font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Gender
            </label>
            <Input
              type="text"
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="e.g. Male / Female"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              UK National Insurance Number
            </label>
            <Input
              type="text"
              name="ni_number"
              value={formData.ni_number}
              onChange={handleInputChange}
              readOnly={!isEditing}
              maxLength={9}
              placeholder="e.g. QQ 12 34 56 C"
              className={`border-black/20 rounded-lg text-xs font-mono uppercase ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              UK Contact Phone Number
            </label>
            <Input
              type="text"
              name="contact_number"
              value={formData.contact_number}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="e.g. 07123 456789 or +44 7123 456789"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Email Address
            </label>
            <Input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="user@example.com"
              className={`border-black/20 rounded-lg text-xs lowercase ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>


          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Ethnic Origin Group
            </label>
            <select
              name="ethnic_group"
              value={formData.ethnic_group}
              onChange={handleEthnicGroupChange}
              disabled={!isEditing}
              className={`w-full h-9 px-3 rounded-lg border border-black/20 text-xs focus:outline-none focus:ring-2 focus:ring-black transition-colors ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white text-slate-800"
              }`}
            >
              <option value="">-- Select Ethnic Group --</option>
              {ETHNIC_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Ethnic Origin Country / Background
            </label>
            <select
              name="ethnic_origin"
              value={formData.ethnic_origin}
              onChange={handleInputChange}
              disabled={
                !isEditing ||
                !formData.ethnic_group ||
                formData.ethnic_group === "Prefer not to say"
              }
              className={`w-full h-9 px-3 rounded-lg border border-black/20 text-xs focus:outline-none focus:ring-2 focus:ring-black transition-colors ${
                !isEditing ||
                !formData.ethnic_group ||
                formData.ethnic_group === "Prefer not to say"
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white text-slate-800"
              }`}
            >
              <option value="">
                {!formData.ethnic_group
                  ? "-- Select Ethnic Group First --"
                  : "-- Select Ethnic Country / Origin --"}
              </option>
              {availableOrigins.map((origin) => (
                <option key={origin} value={origin}>
                  {origin}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              P.A Name
            </label>
            <Input
              type="text"
              name="pa_name"
              value={formData.pa_name}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="Personal Advisor Name"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              P.A Email Address
            </label>
            <Input
              type="email"
              name="pa_email"
              value={formData.pa_email}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="personaladvisor@example.com"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>
        </CardContent>
      </Card>

      {/* SECTION 2: Education Details */}
      <Card className="shadow-sm bg-[#FFFDD0]">
        <CardHeader className="pb-2 shadow-sm px-6 pt-4">
          <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-black">
            <GraduationCap className="h-4 w-4" /> Education Details
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Is the tenant currently in college?
            </label>
            <select
              name="is_in_college"
              value={formData.is_in_college}
              onChange={handleCollegeToggle}
              disabled={!isEditing}
              className={`w-full h-9 px-3 rounded-lg border border-black/20 text-xs focus:outline-none focus:ring-2 focus:ring-black transition-colors ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white text-slate-800"
              }`}
            >
              <option value="NO">NO</option>
              <option value="YES">YES</option>
            </select>
          </div>

          {formData.is_in_college === "YES" && (
            <div className="space-y-1">
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
                College Name
              </label>
              <Input
                type="text"
                name="college_name"
                value={formData.college_name}
                onChange={handleInputChange}
                readOnly={!isEditing}
                placeholder="Enter college name"
                className={`border-black/20 rounded-lg text-xs ${
                  !isEditing
                    ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                    : "bg-white focus:ring-black"
                }`}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* SECTION 3: Healthcare Providers */}
      <Card className="shadow-sm bg-[#FFFDD0]">
        <CardHeader className="pb-2 shadow-sm px-6 pt-4">
          <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-black">
            <Stethoscope className="h-4 w-4" /> Healthcare Providers
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium text-slate-800">
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              GP (General Practitioner)
            </label>
            <Input
              type="text"
              name="gp"
              value={formData.gp}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="e.g. Dr. Smith / City Medical Centre"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Dentist
            </label>
            <Input
              type="text"
              name="dentist"
              value={formData.dentist}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="e.g. Bright Dental Practice"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Optician
            </label>
            <Input
              type="text"
              name="optician"
              value={formData.optician}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="e.g. Vision Express / Local Optician"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>
        </CardContent>
      </Card>

      {/* SECTION 4: Next of Kin Profile Information */}
      <Card className="shadow-sm bg-[#FFFDD0]">
        <CardHeader className="pb-2 shadow-sm px-6 pt-4">
          <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2 text-black">
            <Users className="h-4 w-4" /> Next of Kin Details
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Full Name
            </label>
            <Input
              type="text"
              name="nok_name"
              value={formData.nok_name}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="Full name of Next of Kin"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Relationship
            </label>
            <Input
              type="text"
              name="nok_relationship"
              value={formData.nok_relationship}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="e.g. Mother, Spouse, Sister"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Emergency Phone (UK)
            </label>
            <Input
              type="text"
              name="nok_phone"
              value={formData.nok_phone}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="e.g. 07123 456789 or +44 7123 456789"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Email Address
            </label>
            <Input
              type="email"
              name="nok_email"
              value={formData.nok_email}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="nok@example.com"
              className={`border-black/20 rounded-lg text-xs lowercase ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-600">
              Postal Address
            </label>
            <Input
              type="text"
              name="nok_address"
              value={formData.nok_address}
              onChange={handleInputChange}
              readOnly={!isEditing}
              placeholder="Full postal address"
              className={`border-black/20 rounded-lg text-xs ${
                !isEditing
                  ? "bg-slate-100/70 cursor-not-allowed text-slate-600"
                  : "bg-white focus:ring-black"
              }`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      {isEditing && (
        <div className="flex justify-end">
          <Button
            onClick={handleSaveChanges}
            disabled={isSaving}
            className="bg-black hover:bg-slate-800 text-white font-bold text-xs rounded-lg px-6 py-2.5 flex items-center gap-2 shadow-md"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {isSaving ? "Saving Changes..." : "Save Profile Updates"}
          </Button>
        </div>
      )}

      {/* SECTION 5: Attached Document Management Section */}
      <Card className="bg-[#FFFDD0] shadow-sm rounded-xl">
        <CardContent className="pt-6 px-4 sm:px-6">
          {userData?.about_file_url ? (
            <div className="w-full flex flex-col">
              <div className="w-full overflow-x-auto border border-black rounded-xl bg-white shadow-sm hidden min-[701px]:block">
                <table className="w-full text-left text-sm border-collapse table-fixed min-w-150">
                  <thead>
                    <tr className="bg-[#f9f7f4] border-b border-black text-black uppercase text-[10px] font-black tracking-widest">
                      <th className="py-4 px-4 border-r border-black min-w-50">
                        Name of Document
                      </th>
                      <th className="py-4 px-4 border-r border-black w-48">
                        Attachment
                      </th>
                      <th className="py-4 px-4 text-center w-36">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black">
                    <tr className="hover:bg-[#fdfbf9] transition-colors">
                      <td className="py-4 px-4 font-bold text-black border-r border-black">
                        <div className="flex flex-col">
                          <span>About Me Document</span>
                          <span className="text-[10px] text-slate-500 font-medium italic mt-0.5">
                            Primary record for service user intake and
                            background.
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 border-r border-black">
                        <div
                          onClick={() =>
                            openDocument &&
                            openDocument(userData.about_file_url)
                          }
                          className="flex items-center gap-1 text-[10px] font-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit hover:bg-black hover:text-white transition-colors cursor-pointer max-w-full"
                        >
                          <FileText className="w-3 h-3 shrink-0" />
                          <span className="truncate max-w-30">About File</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-3 text-black hover:bg-[#ece6de] font-bold text-xs flex items-center gap-1"
                            onClick={() =>
                              openDocument &&
                              openDocument(userData.about_file_url)
                            }
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> View
                          </Button>
                          {canDeleteAboutMe && <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:bg-red-50"
                            onClick={openDeleteModal}
                          >
                            <Trash2 size={16} />
                          </Button>}
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 gap-4 min-[701px]:hidden">
                <div className="bg-[#FFFDD0] border border-black rounded-xl p-4 shadow-sm space-y-3">
                  <div className="flex justify-between items-start border-b border-black/20 pb-2">
                    <div>
                      <span className="text-xs font-black block text-black">
                        About Me Intake Profile
                      </span>
                      <span className="text-[10px] text-slate-600 italic">
                        Primary record for service user intake
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-black border-black"
                        onClick={() =>
                          openDocument && openDocument(userData.about_file_url)
                        }
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Button>
                      {canDeleteAboutMe && <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8 text-red-600 border-black hover:bg-red-50"
                        onClick={openDeleteModal}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-red-500 rounded-xl p-8 flex flex-col items-center bg-red-50/40 text-center">
              <ShieldAlert className="h-10 w-10 text-red-500 mb-3" />
              <h3 className="text-xs font-black uppercase tracking-wider text-red-900 mb-1">
                Missing About Document
              </h3>
              <p className="text-[11px] font-medium text-slate-600 max-w-sm mb-5">
                No formal background documentation file has been added for this
                service user.
              </p>
              <label className="w-full max-w-xs">
                <Input
                  type="file"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, "about_file")}
                  disabled={isUploadingDoc}
                />
                <div className="bg-black text-white text-[10px] font-black py-3 rounded-lg text-center cursor-pointer hover:bg-slate-800 transition-colors shadow-sm uppercase">
                  {isUploadingDoc ? "Uploading..." : "Upload About Document"}
                </div>
              </label>
            </div>
          )}
        </CardContent>
      </Card>

      {/* SECTION 6: Security Affirmation Delete Modal Overlay */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-black rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive font-bold text-xl">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Destructive Action Protocol
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600 pt-2">
              Warning: This action completely deletes the About Me record file
              and clears the linked object storage permanently.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-3">
            <label className="text-xs font-black text-black uppercase tracking-wider block">
              Type <span className="underline select-none">DELETE</span> to
              authorize:
            </label>
            <Input
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="Type uppercase DELETE here..."
              className="border-black focus:ring-black rounded-lg text-sm font-semibold tracking-wide"
              disabled={isDeleting}
            />
          </div>
          <DialogFooter className="flex sm:justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              disabled={isDeleting}
              className="rounded-lg text-sm font-bold border-black"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExecuteDelete}
              disabled={deleteConfirmation !== "DELETE" || isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center"
            >
              {isDeleting && (
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
              )}
              Confirm Purge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}