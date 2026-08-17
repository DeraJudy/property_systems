// import React, { useState, useEffect } from "react";
// import { supabase } from "@/lib/supabaseClient";
// import { toast } from "sonner";
// import { Save, Edit3, X, Loader2 } from "lucide-react";

// export default function MedicalTab({ userData, onProfileUpdate }) {
//   const id = userData?.id;

//   const [isEditing, setIsEditing] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);

//   const [formData, setFormData] = useState({
//     nhs_number: "",
//     is_smoker: false,
//     social_worker_details: "",
//     mental_health_act_status: "",
//     physical_health_history: "",
//     risk_of_harm_from_others: "",
//     allergies: "",
//     interview_precautions: "",
//     mental_health_history: "",
//     medication_treatment_details: "",
//     forensic_background: "",
//   });

//   // Sync component state with parent userData prop
//   useEffect(() => {
//     if (userData) {
//       setFormData({
//         nhs_number: userData.nhs_number || "",
//         is_smoker: userData.is_smoker ?? false,
//         social_worker_details: userData.social_worker_details || "",
//         mental_health_act_status: userData.mental_health_act_status || "",
//         physical_health_history: userData.physical_health_history || "",
//         risk_of_harm_from_others: userData.risk_of_harm_from_others || "",
//         allergies: userData.allergies || "",
//         interview_precautions: userData.interview_precautions || "",
//         mental_health_history: userData.mental_health_history || "",
//         medication_treatment_details: userData.medication_treatment_details || "",
//         forensic_background: userData.forensic_background || "",
//       });
//     }
//   }, [userData]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleToggleSmoker = (value) => {
//     if (!isEditing) return;
//     setFormData((prev) => ({ ...prev, is_smoker: value }));
//   };

//   const handleCancel = () => {
//     if (userData) {
//       setFormData({
//         nhs_number: userData.nhs_number || "",
//         is_smoker: userData.is_smoker ?? false,
//         social_worker_details: userData.social_worker_details || "",
//         mental_health_act_status: userData.mental_health_act_status || "",
//         physical_health_history: userData.physical_health_history || "",
//         risk_of_harm_from_others: userData.risk_of_harm_from_others || "",
//         allergies: userData.allergies || "",
//         interview_precautions: userData.interview_precautions || "",
//         mental_health_history: userData.mental_health_history || "",
//         medication_treatment_details: userData.medication_treatment_details || "",
//         forensic_background: userData.forensic_background || "",
//       });
//     }
//     setIsEditing(false);
//   };

//   const handleSaveChanges = async () => {
//     if (!id) {
//       toast.error("Missing Service User Identifier.");
//       return;
//     }

//     setIsSaving(true);
//     try {
//       const payload = {
//         nhs_number: formData.nhs_number.trim() || null,
//         is_smoker: formData.is_smoker,
//         social_worker_details: formData.social_worker_details.trim() || null,
//         mental_health_act_status: formData.mental_health_act_status.trim() || null,
//         physical_health_history: formData.physical_health_history.trim() || null,
//         risk_of_harm_from_others: formData.risk_of_harm_from_others.trim() || null,
//         allergies: formData.allergies.trim() || null,
//         interview_precautions: formData.interview_precautions.trim() || null,
//         mental_health_history: formData.mental_health_history.trim() || null,
//         medication_treatment_details: formData.medication_treatment_details.trim() || null,
//         forensic_background: formData.forensic_background.trim() || null,
//       };

//       const { error } = await supabase
//         .from("service_user_intake")
//         .update(payload)
//         .eq("id", id);

//       if (error) throw error;

//       toast.success("Medical details updated successfully.");
//       setIsEditing(false);

//       if (onProfileUpdate) {
//         await onProfileUpdate();
//       }
//     } catch (err) {
//       console.error("Save error:", err);
//       toast.error(`Failed to save medical details: ${err.message || "Unknown error"}`);
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   return (
//     <div className="space-y-6">
//       {/* Top Action Bar */}
//       <div className="flex justify-end gap-3">
//         {!isEditing ? (
//           <button
//             onClick={() => setIsEditing(true)}
//             className="flex items-center gap-2 px-4 py-2 bg-[#2d3748] text-white text-sm font-medium rounded-md hover:bg-black transition-colors"
//           >
//             <Edit3 className="w-4 h-4" /> Edit Details
//           </button>
//         ) : (
//           <>
//             <button
//               onClick={handleCancel}
//               disabled={isSaving}
//               className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors disabled:opacity-50"
//             >
//               <X className="w-4 h-4" /> Cancel
//             </button>
//             <button
//               onClick={handleSaveChanges}
//               disabled={isSaving}
//               className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-md hover:bg-emerald-700 transition-colors disabled:opacity-50"
//             >
//               {isSaving ? (
//                 <>
//                   <Loader2 className="w-4 h-4 animate-spin" /> Saving...
//                 </>
//               ) : (
//                 <>
//                   <Save className="w-4 h-4" /> Save Changes
//                 </>
//               )}
//             </button>
//           </>
//         )}
//       </div>

//       {/* Grid Layout */}
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//         {/* Left Column */}
//         <div className="space-y-4">
//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               NHS Number
//             </label>
//             <input
//               type="text"
//               name="nhs_number"
//               placeholder="NHS Number"
//               disabled={!isEditing}
//               value={formData.nhs_number}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Social Worker / CPN / Probation Office Details
//             </label>
//             <textarea
//               name="social_worker_details"
//               rows={4}
//               placeholder="Social Worker / CPN / Probation Office Details"
//               disabled={!isEditing}
//               value={formData.social_worker_details}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Physical Health history
//             </label>
//             <textarea
//               name="physical_health_history"
//               rows={4}
//               placeholder="Physical Health history"
//               disabled={!isEditing}
//               value={formData.physical_health_history}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Allergies
//             </label>
//             <textarea
//               name="allergies"
//               rows={4}
//               placeholder="Allergies"
//               disabled={!isEditing}
//               value={formData.allergies}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Mental Health history
//             </label>
//             <textarea
//               name="mental_health_history"
//               rows={4}
//               placeholder="Mental Health history"
//               disabled={!isEditing}
//               value={formData.mental_health_history}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Forensic background
//             </label>
//             <textarea
//               name="forensic_background"
//               rows={4}
//               placeholder="Forensic background"
//               disabled={!isEditing}
//               value={formData.forensic_background}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>
//         </div>

//         {/* Right Column */}
//         <div className="space-y-4">
//           <div>
//             <label className="block text-xs font-medium text-gray-600 mb-1">
//               Smoker Y/N
//             </label>
//             <div className="inline-flex rounded-full bg-[#f0eeee] p-1 border border-gray-300">
//               <button
//                 type="button"
//                 onClick={() => handleToggleSmoker(true)}
//                 className={`px-5 py-1 text-xs font-semibold rounded-full transition-all ${
//                   formData.is_smoker
//                     ? "bg-[#3A4856] text-white shadow-sm"
//                     : "text-gray-600 hover:text-black"
//                 }`}
//               >
//                 Yes
//               </button>
//               <button
//                 type="button"
//                 onClick={() => handleToggleSmoker(false)}
//                 className={`px-5 py-1 text-xs font-semibold rounded-full transition-all ${
//                   !formData.is_smoker
//                     ? "bg-[#FF85A1] text-white shadow-sm"
//                     : "text-gray-600 hover:text-black"
//                 }`}
//               >
//                 No
//               </button>
//             </div>
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Detained / sectioned under the mental health act or community order
//             </label>
//             <textarea
//               name="mental_health_act_status"
//               rows={4}
//               placeholder="Detained / sectioned under the mental health act or community order"
//               disabled={!isEditing}
//               value={formData.mental_health_act_status}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Is the applicant at risk of harm from others
//             </label>
//             <textarea
//               name="risk_of_harm_from_others"
//               rows={4}
//               placeholder="Is the applicant at risk of harm from others"
//               disabled={!isEditing}
//               value={formData.risk_of_harm_from_others}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Should any precautions be taken into account when interviewing the applicant
//             </label>
//             <textarea
//               name="interview_precautions"
//               rows={4}
//               placeholder="Should any precautions be taken into account when interviewing the applicant"
//               disabled={!isEditing}
//               value={formData.interview_precautions}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>

//           <div>
//             <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//               Medication or Treatment details
//             </label>
//             <textarea
//               name="medication_treatment_details"
//               rows={8}
//               placeholder="Medication or Treatment details"
//               disabled={!isEditing}
//               value={formData.medication_treatment_details}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }











// import React, { useState, useEffect } from "react";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";
// import { Save, Edit3, X, Loader2, FileTextIcon, UserCheck } from "lucide-react";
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
// import RichTextEditor from "@/components/RichTextEditor";

// export default function MedicalTab({ userData, onProfileUpdate }) {
//   const id = userData?.id;

//   const [isEditing, setIsEditing] = useState(false);
//   const [isSaving, setIsSaving] = useState(false);

//   const [formData, setFormData] = useState({
//     nhs_number: "",
//     is_smoker: false,
//     social_worker_details: "",
//     mental_health_act_status: "",
//     physical_health_history: "",
//     risk_of_harm_from_others: "",
//     allergies: "",
//     interview_precautions: "",
//     mental_health_history: "",
//     medication_treatment_details: "",
//     forensic_background: "",
//   });

//   // Sync component state with parent userData prop
//   useEffect(() => {
//     if (userData) {
//       setFormData({
//         nhs_number: userData.nhs_number || "",
//         is_smoker: userData.is_smoker ?? false,
//         social_worker_details: userData.social_worker_details || "",
//         mental_health_act_status: userData.mental_health_act_status || "",
//         physical_health_history: userData.physical_health_history || "",
//         risk_of_harm_from_others: userData.risk_of_harm_from_others || "",
//         allergies: userData.allergies || "",
//         interview_precautions: userData.interview_precautions || "",
//         mental_health_history: userData.mental_health_history || "",
//         medication_treatment_details:
//           userData.medication_treatment_details || "",
//         forensic_background: userData.forensic_background || "",
//       });
//     }
//   }, [userData]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleToggleSmoker = (value) => {
//     if (!isEditing) return;
//     setFormData((prev) => ({ ...prev, is_smoker: value }));
//   };

//   const handleCancel = () => {
//     if (userData) {
//       setFormData({
//         nhs_number: userData.nhs_number || "",
//         is_smoker: userData.is_smoker ?? false,
//         social_worker_details: userData.social_worker_details || "",
//         mental_health_act_status: userData.mental_health_act_status || "",
//         physical_health_history: userData.physical_health_history || "",
//         risk_of_harm_from_others: userData.risk_of_harm_from_others || "",
//         allergies: userData.allergies || "",
//         interview_precautions: userData.interview_precautions || "",
//         mental_health_history: userData.mental_health_history || "",
//         medication_treatment_details:
//           userData.medication_treatment_details || "",
//         forensic_background: userData.forensic_background || "",
//       });
//     }
//     setIsEditing(false);
//   };

//   // Helper to normalize empty strings/HTML to null
//   const cleanValue = (val) => {
//     if (typeof val !== "string") return val;
//     const stripped = val.replace(/<[^>]*>/g, "").trim();
//     return stripped === "" ? null : val.trim();
//   };

//   const handleSaveChanges = async () => {
//     if (!id) {
//       toast.error("Missing Service User Identifier.");
//       return;
//     }

//     setIsSaving(true);
//     try {
//       const payload = {
//         nhs_number: cleanValue(formData.nhs_number),
//         is_smoker: Boolean(formData.is_smoker),
//         social_worker_details: cleanValue(formData.social_worker_details),
//         mental_health_act_status: cleanValue(formData.mental_health_act_status),
//         physical_health_history: cleanValue(formData.physical_health_history),
//         risk_of_harm_from_others: cleanValue(formData.risk_of_harm_from_others),
//         allergies: cleanValue(formData.allergies),
//         interview_precautions: cleanValue(formData.interview_precautions),
//         mental_health_history: cleanValue(formData.mental_health_history),
//         medication_treatment_details: cleanValue(
//           formData.medication_treatment_details,
//         ),
//         forensic_background: cleanValue(formData.forensic_background),
//       };

//       const { error } = await supabase
//         .from("service_user_intake")
//         .update(payload)
//         .eq("id", id);

//       if (error) throw error;

//       toast.success("Medical details updated successfully.");
//       setIsEditing(false);

//       if (onProfileUpdate) {
//         await onProfileUpdate();
//       }
//     } catch (err) {
//       console.error("Save error:", err);
//       toast.error(
//         `Failed to save medical details: ${err.message || "Unknown error"}`,
//       );
//     } finally {
//       setIsSaving(false);
//     }
//   };

//   return (
//     <div className="space-y-6 sm:mt-10 bg-[#FFFDD0] rounded-2xl py-10 px-9">
//       <div className=" pb-2 flex justify-between ">
//         <h1 className="text-xl font-black uppercase tracking-wider text-black">
//           <FileTextIcon className="w-5 h-5 text-black inline-block mr-2" />
//           Medical History
//         </h1>
//       </div>

//       <Card className="shadow-sm bg-[#FFFDD0]">
//         <div className="flex justify-between items-center px-6 py-4 shadow-sm">
//           <div>
//             <h2 className="text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
//               <UserCheck className="w-4 h-4 text-black" /> Personal Medical
//               Details
//             </h2>
//             <p className="text-[11px] text-slate-700 font-medium">
//               {isEditing
//                 ? "Update personal information and Next of Kin details below."
//                 : "View personal medical information."}
//             </p>
//           </div>

//           {/* Top Action Bar */}
//           <div className="flex justify-end gap-3">
//             {!isEditing ? (
//               <button
//                 onClick={() => setIsEditing(true)}
//                 className="flex items-center gap-2 px-4 py-2 bg-[#2d3748] text-white text-sm font-medium rounded-md hover:bg-black transition-colors"
//               >
//                 <Edit3 className="w-4 h-4" /> Edit Details
//               </button>
//             ) : (
//               <>
//                 <button
//                   onClick={handleCancel}
//                   disabled={isSaving}
//                   className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors disabled:opacity-50"
//                 >
//                   <X className="w-4 h-4" /> Cancel
//                 </button>
//                 <button
//                   onClick={handleSaveChanges}
//                   disabled={isSaving}
//                   className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-md hover:bg-emerald-700 transition-colors disabled:opacity-50"
//                 >
//                   {isSaving ? (
//                     <>
//                       <Loader2 className="w-4 h-4 animate-spin" /> Saving...
//                     </>
//                   ) : (
//                     <>
//                       <Save className="w-4 h-4" /> Save Changes
//                     </>
//                   )}
//                 </button>
//               </>
//             )}
//           </div>
//         </div>

//         {/* Grid Layout */}
//         <div className="pt-6 px-7 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
//           {/* Left Column */}
//           <div className="space-y-4">
//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 NHS Number
//               </label>
//               <input
//                 type="text"
//                 name="nhs_number"
//                 placeholder="NHS Number"
//                 disabled={!isEditing}
//                 value={formData.nhs_number}
//                 onChange={handleChange}
//                 className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80"
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Social Worker / CPN / Probation Office Details
//               </label>
//               <textarea
//                 name="social_worker_details"
//                 rows={4}
//                 placeholder="Social Worker / CPN / Probation Office Details"
//                 disabled={!isEditing}
//                 value={formData.social_worker_details}
//                 onChange={handleChange}
//                 className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Physical Health history
//               </label>
//               {/* <textarea
//               name="physical_health_history"
//               rows={4}
//               placeholder="Physical Health history"
//               disabled={!isEditing}
//               value={formData.physical_health_history}
//               onChange={handleChange}
//               className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//             /> */}

//               <RichTextEditor
//                 value={formData.physical_health_history}
//                 onChange={(value) =>
//                   setFormData((prev) => ({
//                     ...prev,
//                     physical_health_history: value,
//                   }))
//                 }
//                 placeholder="Enter physical health history..."
//                 disabled={!isEditing}
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Allergies
//               </label>
//               <textarea
//                 name="allergies"
//                 rows={4}
//                 placeholder="Allergies"
//                 disabled={!isEditing}
//                 value={formData.allergies}
//                 onChange={handleChange}
//                 className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Mental Health history
//               </label>

//               <RichTextEditor
//                 value={formData.mental_health_history}
//                 onChange={(value) =>
//                   setFormData((prev) => ({
//                     ...prev,
//                     mental_health_history: value,
//                   }))
//                 }
//                 placeholder="Enter mental health history..."
//                 disabled={!isEditing}
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Forensic background
//               </label>

//               <RichTextEditor
//                 value={formData.forensic_background}
//                 onChange={(value) =>
//                   setFormData((prev) => ({
//                     ...prev,
//                     forensic_background: value,
//                   }))
//                 }
//                 placeholder="Forensic Background..."
//                 disabled={!isEditing}
//               />
//             </div>
//           </div>

//           {/* Right Column */}
//           <div className="space-y-4">
//             <div>
//               <label className="block text-xs font-medium text-gray-600 mb-1">
//                 Smoker Y/N
//               </label>
//               <div className="inline-flex rounded-full bg-[#f0eeee] p-1 border border-gray-300">
//                 <button
//                   type="button"
//                   onClick={() => handleToggleSmoker(true)}
//                   className={`px-5 py-1 text-xs font-semibold rounded-full transition-all ${
//                     formData.is_smoker
//                       ? "bg-[#3A4856] text-white shadow-sm"
//                       : "text-gray-600 hover:text-black"
//                   }`}
//                 >
//                   Yes
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => handleToggleSmoker(false)}
//                   className={`px-5 py-1 text-xs font-semibold rounded-full transition-all ${
//                     !formData.is_smoker
//                       ? "bg-[#FF85A1] text-white shadow-sm"
//                       : "text-gray-600 hover:text-black"
//                   }`}
//                 >
//                   No
//                 </button>
//               </div>
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Detained / sectioned under the mental health act or community
//                 order
//               </label>

//               <RichTextEditor
//                 value={formData.mental_health_act_status}
//                 onChange={(value) =>
//                   setFormData((prev) => ({
//                     ...prev,
//                     mental_health_act_status: value,
//                   }))
//                 }
//                 placeholder="Detained / sectioned under the mental health act or community order"
//                 disabled={!isEditing}
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Is the applicant at risk of harm from others
//               </label>

//               <RichTextEditor
//                 name="risk_of_harm_from_others"
//                 value={formData.risk_of_harm_from_others}
//                 onChange={(value) =>
//                   setFormData((prev) => ({
//                     ...prev,
//                     risk_of_harm_from_others: value,
//                   }))
//                 }
//                 placeholder="Is the applicant at risk of harm from others"
//                 disabled={!isEditing}
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Should any precautions be taken into account when interviewing
//                 the applicant
//               </label>
//               <textarea
//                 name="interview_precautions"
//                 rows={4}
//                 placeholder="Should any precautions be taken into account when interviewing the applicant"
//                 disabled={!isEditing}
//                 value={formData.interview_precautions}
//                 onChange={handleChange}
//                 className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
//                 Medication or Treatment details
//               </label>
//               <RichTextEditor
//                 name="medication_treatment_details"
//                 value={formData.medication_treatment_details}
//                 onChange={(value) =>
//                   setFormData((prev) => ({
//                     ...prev,
//                     medication_treatment_details: value,
//                   }))
//                 }
//                 placeholder="Medication or Treatment details"
//                 disabled={!isEditing}
//               />
//             </div>
//           </div>
//         </div>
//       </Card>
//     </div>
//   );
// }









import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Save, Edit3, X, Loader2, FileTextIcon, UserCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import RichTextEditor from "@/components/RichTextEditor";

// Helper function to normalize empty strings/HTML to null
const cleanValue = (val) => {
  if (typeof val !== "string") return val;
  const stripped = val.replace(/<[^>]*>/g, "").trim();
  return stripped === "" ? null : val.trim();
};

// Moved OUTSIDE MedicalTab to prevent re-creation on every render cycle
const RenderRichText = ({ isEditing, value, onChange, placeholder, name }) => {
  if (isEditing) {
    return (
      <RichTextEditor
        name={name}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        disabled={false}
      />
    );
  }

  return (
    <div className="w-full min-h-20 bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 opacity-90 overflow-y-auto">
      {value && cleanValue(value) ? (
        <div
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: value }}
        />
      ) : (
        <span className="text-gray-400 italic">No details provided.</span>
      )}
    </div>
  );
};

export default function MedicalTab({ userData, onProfileUpdate }) {
  const id = userData?.id;

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    nhs_number: "",
    is_smoker: false,
    social_worker_details: "",
    mental_health_act_status: "",
    physical_health_history: "",
    risk_of_harm_from_others: "",
    allergies: "",
    interview_precautions: "",
    mental_health_history: "",
    medication_treatment_details: "",
    forensic_background: "",
  });

  // Sync component state with parent userData prop
  useEffect(() => {
    if (userData) {
      setFormData({
        nhs_number: userData.nhs_number || "",
        is_smoker: userData.is_smoker ?? false,
        social_worker_details: userData.social_worker_details || "",
        mental_health_act_status: userData.mental_health_act_status || "",
        physical_health_history: userData.physical_health_history || "",
        risk_of_harm_from_others: userData.risk_of_harm_from_others || "",
        allergies: userData.allergies || "",
        interview_precautions: userData.interview_precautions || "",
        mental_health_history: userData.mental_health_history || "",
        medication_treatment_details:
          userData.medication_treatment_details || "",
        forensic_background: userData.forensic_background || "",
      });
    }
  }, [userData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggleSmoker = (value) => {
    if (!isEditing) return;
    setFormData((prev) => ({ ...prev, is_smoker: value }));
  };

  const handleCancel = () => {
    if (userData) {
      setFormData({
        nhs_number: userData.nhs_number || "",
        is_smoker: userData.is_smoker ?? false,
        social_worker_details: userData.social_worker_details || "",
        mental_health_act_status: userData.mental_health_act_status || "",
        physical_health_history: userData.physical_health_history || "",
        risk_of_harm_from_others: userData.risk_of_harm_from_others || "",
        allergies: userData.allergies || "",
        interview_precautions: userData.interview_precautions || "",
        mental_health_history: userData.mental_health_history || "",
        medication_treatment_details:
          userData.medication_treatment_details || "",
        forensic_background: userData.forensic_background || "",
      });
    }
    setIsEditing(false);
  };

  const handleSaveChanges = async () => {
    if (!id) {
      toast.error("Missing Service User Identifier.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        nhs_number: cleanValue(formData.nhs_number),
        is_smoker: Boolean(formData.is_smoker),
        social_worker_details: cleanValue(formData.social_worker_details),
        mental_health_act_status: cleanValue(
          formData.mental_health_act_status,
        ),
        physical_health_history: cleanValue(formData.physical_health_history),
        risk_of_harm_from_others: cleanValue(
          formData.risk_of_harm_from_others,
        ),
        allergies: cleanValue(formData.allergies),
        interview_precautions: cleanValue(formData.interview_precautions),
        mental_health_history: cleanValue(formData.mental_health_history),
        medication_treatment_details: cleanValue(
          formData.medication_treatment_details,
        ),
        forensic_background: cleanValue(formData.forensic_background),
      };

      const { error } = await supabase
        .from("service_user_intake")
        .update(payload)
        .eq("id", id);

      if (error) throw error;

      toast.success("Medical details updated successfully.");
      setIsEditing(false);

      if (onProfileUpdate) {
        await onProfileUpdate();
      }
    } catch (err) {
      console.error("Save error:", err);
      toast.error(
        `Failed to save medical details: ${err.message || "Unknown error"}`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:mt-10 bg-[#FFFDD0] rounded-2xl py-10 px-9">
      <div className="pb-2 flex justify-between">
        <h1 className="text-xl font-black uppercase tracking-wider text-black flex items-center gap-2">
          <FileTextIcon className="w-5 h-5 text-black" />
          Medical History
        </h1>
      </div>

      <Card className="shadow-sm bg-[#FFFDD0]">
        <div className="flex justify-between items-center px-6 py-4 shadow-sm">
          <div>
            <h2 className="text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-black" /> Personal Medical Details
            </h2>
            <p className="text-[11px] text-slate-700 font-medium">
              {isEditing
                ? "Update personal information below."
                : "View personal medical information."}
            </p>
          </div>

          {/* Top Action Bar */}
          <div className="flex justify-end gap-3">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-[#2d3748] text-white text-sm font-medium rounded-md hover:bg-black transition-colors"
              >
                <Edit3 className="w-4 h-4" /> Edit Details
              </button>
            ) : (
              <>
                <button
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors disabled:opacity-50"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
                <button
                  onClick={handleSaveChanges}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-md hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Save Changes
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Grid Layout */}
        <div className="pt-6 px-7 pb-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium text-slate-800">
          {/* Left Column */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                NHS Number
              </label>
              <input
                type="text"
                name="nhs_number"
                placeholder="NHS Number"
                disabled={!isEditing}
                value={formData.nhs_number}
                onChange={handleChange}
                className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Social Worker / CPN / Probation Office Details
              </label>
              <textarea
                name="social_worker_details"
                rows={4}
                placeholder="Social Worker / CPN / Probation Office Details"
                disabled={!isEditing}
                value={formData.social_worker_details}
                onChange={handleChange}
                className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Physical Health history
              </label>
              <RenderRichText
                isEditing={isEditing}
                name="physical_health_history"
                value={formData.physical_health_history}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    physical_health_history: value,
                  }))
                }
                placeholder="Enter physical health history..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Allergies
              </label>
              <textarea
                name="allergies"
                rows={4}
                placeholder="Allergies"
                disabled={!isEditing}
                value={formData.allergies}
                onChange={handleChange}
                className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Mental Health history
              </label>
              <RenderRichText
                isEditing={isEditing}
                name="mental_health_history"
                value={formData.mental_health_history}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    mental_health_history: value,
                  }))
                }
                placeholder="Enter mental health history..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Forensic background
              </label>
              <RenderRichText
                isEditing={isEditing}
                name="forensic_background"
                value={formData.forensic_background}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    forensic_background: value,
                  }))
                }
                placeholder="Forensic Background..."
              />
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            {/* <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Smoker Y/N
              </label>
              <div className="inline-flex rounded-full bg-[#f0eeee] p-1 border border-gray-300">
                <button
                  type="button"
                  onClick={() => handleToggleSmoker(true)}
                  disabled={!isEditing}
                  className={`px-5 py-1 text-xs font-semibold rounded-full transition-all ${
                    formData.is_smoker
                      ? "bg-[#3A4856] text-white shadow-sm"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleSmoker(false)}
                  disabled={!isEditing}
                  className={`px-5 py-1 text-xs font-semibold rounded-full transition-all ${
                    !formData.is_smoker
                      ? "bg-[#FF85A1] text-white shadow-sm"
                      : "text-gray-600 hover:text-black"
                  }`}
                >
                  No
                </button>
              </div>
            </div> */}

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Detained / sectioned under the mental health act or community order
              </label>
              <RenderRichText
                isEditing={isEditing}
                name="mental_health_act_status"
                value={formData.mental_health_act_status}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    mental_health_act_status: value,
                  }))
                }
                placeholder="Detained / sectioned details..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Is the applicant at risk of harm from others
              </label>
              <RenderRichText
                isEditing={isEditing}
                name="risk_of_harm_from_others"
                value={formData.risk_of_harm_from_others}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    risk_of_harm_from_others: value,
                  }))
                }
                placeholder="Risk of harm details..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Should any precautions be taken into account when interviewing the applicant
              </label>
              <textarea
                name="interview_precautions"
                rows={4}
                placeholder="Interview precautions..."
                disabled={!isEditing}
                value={formData.interview_precautions}
                onChange={handleChange}
                className="w-full bg-[#f0eeee] border border-gray-300 rounded-md p-3 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 disabled:opacity-80 resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                Medication or Treatment details
              </label>
              <RenderRichText
                isEditing={isEditing}
                name="medication_treatment_details"
                value={formData.medication_treatment_details}
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    medication_treatment_details: value,
                  }))
                }
                placeholder="Medication or Treatment details..."
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}