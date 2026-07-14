// "use client";

// import React, { useMemo, useState, useEffect } from "react";
// import PageBanner from "@/components/dashboard/PageBanner";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Separator } from "@/components/ui/separator";
// import { motion } from "framer-motion";
// import {
//   Headphones, Plus, Search, Filter, Clock, AlertTriangle, CheckCircle2, User2,
//   Flame, CalendarClock, Paperclip, MessageSquarePlus, History, Building2, UserCircle, Send, Loader2, Edit2, Trash2,
//   ExternalLink, X, FileText, Download
// } from "lucide-react";
// import { toast } from "sonner";
// import { priorityRank } from "@/components/ServiceDeskData";
// import { supabase } from "@/lib/supabase";

// const container = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
// const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

// const priorityStyle = {
//   Low: "bg-muted text-muted-foreground border-border",
//   Medium: "bg-info/10 text-info border-info/20",
//   High: "bg-warning/10 text-warning border-warning/20",
//   Urgent: "bg-destructive/15 text-destructive border-destructive/30",
// };

// const statusStyle = {
//   New: "bg-info/10 text-info border-info/20",
//   "In Progress": "bg-warning/10 text-warning border-warning/20",
//   "Waiting for Information": "bg-accent text-accent-foreground border-accent",
//   Completed: "bg-primary/10 text-primary border-primary/20",
//   Cancelled: "bg-muted text-muted-foreground border-border",
// };

// const isOverdue = (t) => {
//   if (t.status === "Completed" || t.status === "Cancelled") return false;
//   if (!t.dueDate) return false;

//   // Combine date and time strings (defaulting to midnight if no time is provided)
//   const timeString = t.dueTime ? t.dueTime : "00:00";
//   const dueDateTime = new Date(`${t.dueDate}T${timeString}`);

//   return dueDateTime < new Date();
// };

// // Helper function to resolve preview type via file extension
// const getFileType = (fileName) => {
//   if (!fileName) return "unknown";
//   const ext = fileName.split('.').pop().toLowerCase();
//   if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext)) return "image";
//   if (["mp4", "webm", "ogg", "mov"].includes(ext)) return "video";
//   if (ext === "pdf") return "pdf";
//   if (["docx", "doc"].includes(ext)) return "docx";
//   if (["xlsx", "xls"].includes(ext)) return "xlsx";
//   return "other";
// };

// const KpiCard = ({ icon: Icon, label, value, hint, accent }) => (
//   <motion.div variants={item}>
//     <Card className="tilt-card relative overflow-hidden p-5 shadow-card">
//       <div className="absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-20 blur-2xl" style={{ background: accent }} />
//       <div className="flex items-start justify-between">
//         <div>
//           <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
//           <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
//           {hint && <p className="mt-1 text-xs text-muted-foreground truncate max-w-40">{hint}</p>}
//         </div>
//         <div className="rounded-xl bg-foreground/5 p-2.5">
//           <Icon className="h-5 w-5 text-foreground" />
//         </div>
//       </div>
//     </Card>
//   </motion.div>
// );

// const NewTaskDialog = ({ onCreate, userRole, systemUsers, currentUserId, realProperties, realServiceUsers }) => {
//   const [open, setOpen] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [attachedFiles, setAttachedFiles] = useState([]);
//   const [form, setForm] = useState({
//     title: "", description: "", assignedTo: "", priority: "Medium",
//     dueDate: "", dueTime: "12:00", expectedOutcome: "", relatedProperty: "", relatedServiceUser: "",
//   });

//   const canCreateTask = userRole === "admin" || userRole === "cys_admin";
//   if (!canCreateTask) return null;

//   const activeCreator = systemUsers.find(u => u.id === currentUserId);
//   const activeCreatorName = activeCreator ? (activeCreator.full_name || activeCreator.email) : "Unknown User";

//   const handleFileChange = (e) => {
//     if (e.target.files) {
//       setAttachedFiles(Array.from(e.target.files));
//     }
//   };

//   const submit = async () => {
//     if (!form.title.trim()) { toast.error("Task title is required"); return; }
//     if (!form.assignedTo) { toast.error("Please assign the task to a staff member"); return; }
//     if (!form.dueDate) { toast.error("Please set a due date"); return; }

//     setIsSubmitting(true);
//     try {
//       const now = new Date();
//       const stamp = now.toISOString().slice(0, 10) + " " + now.toTimeString().slice(0, 5);

//       const targetStaff = systemUsers.find(u => u.id === form.assignedTo);
//       const staffLabel = targetStaff ? (targetStaff.full_name || targetStaff.email) : "Unassigned";

//       const uploadedAttachments = [];
//       for (const file of attachedFiles) {
//         const fileParts = file.name.split('.');
//         const fileExt = fileParts.pop();
//         const baseName = fileParts.join('.').replace(/[^a-zA-Z0-9]/g, "_");
//         // Update 1: Rename the unique system files layout systematically upon upload transitions
//         const uniqueFileName = `${baseName}_${Date.now()}.${fileExt}`;
//         const filePath = `tasks/${uniqueFileName}`;

//         const { data: storageData, error: uploadError } = await supabase.storage
//           .from("task-attachments")
//           .upload(filePath, file);

//         if (uploadError) throw uploadError;

//         const { data: { publicUrl } } = supabase.storage
//           .from("task-attachments")
//           .getPublicUrl(filePath);

//         uploadedAttachments.push({
//           name: uniqueFileName, // Saves the new systematically structured name transaction
//           size: file.size,
//           uploadedAt: stamp,
//           storagePath: filePath,
//           url: publicUrl
//         });
//       }

//       const dbPayload = {
//         title: form.title.trim(),
//         description: form.description || "",
//         assigned_to_id: form.assignedTo,
//         assigned_to_name: staffLabel,
//         created_by_name: activeCreatorName,
//         created_by_id: currentUserId,
//         priority: form.priority,
//         status: "New",
//         due_date: form.dueDate,
//         due_time: form.dueTime,
//         expected_outcome: form.expectedOutcome || "",
//         related_property: form.relatedProperty || null,
//         related_service_user: form.relatedServiceUser || null,
//         attachments: uploadedAttachments,
//         comments: [],
//         activity: [
//           { id: "v1", type: "created", by: activeCreatorName, at: stamp, detail: `Task created by ${activeCreatorName}` },
//           { id: "v2", type: "assigned", by: activeCreatorName, at: stamp, detail: `Assigned to ${staffLabel}` },
//         ],
//       };

//       const { data, error } = await supabase
//         .from("tasks")
//         .insert([dbPayload])
//         .select()
//         .single();

//       if (error) throw error;

//       if (data) {
//         const uiTask = {
//           id: data.id,
//           ref: data.ref,
//           title: data.title,
//           description: data.description,
//           assignedTo: data.assigned_to_name,
//           assignedToId: data.assigned_to_id,
//           createdBy: data.created_by_name,
//           createdById: data.created_by_id,
//           priority: data.priority,
//           status: data.status,
//           createdAt: new Date(data.created_at).toISOString().slice(0, 10),
//           dueDate: data.due_date,
//           dueTime: data.due_time,
//           expectedOutcome: data.expected_outcome,
//           relatedProperty: data.related_property,
//           relatedServiceUser: data.related_service_user,
//           attachments: data.attachments || [],
//           comments: data.comments || [],
//           activity: data.activity || []
//         };

//         onCreate(uiTask);
//         toast.success(`${data.ref || "Task"} created and saved successfully!`);
//         setOpen(false);
//         setAttachedFiles([]);
//         setForm({ title: "", description: "", assignedTo: "", priority: "Medium", dueDate: "", dueTime: "12:00", expectedOutcome: "", relatedProperty: "", relatedServiceUser: "" });
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error(err.message || "File upload or task validation runtime error.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogTrigger asChild>
//         <Button><Plus className="mr-2 h-4 w-4" />New Task</Button>
//       </DialogTrigger>
//       <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
//         <DialogHeader className="mb-4">
//           <DialogTitle>Create Service Desk Task</DialogTitle>
//           <DialogDescription>Assign work to a colleague. This records down into the cloud dashboard system database.</DialogDescription>
//         </DialogHeader>

//         <div className="flex flex-col gap-6 py-2">
//           <div className="space-y-2">
//             <Label>Task title *</Label>
//             <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Replace boiler thermostat — 12 Oak Avenue" />
//           </div>

//           <div className="space-y-2">
//             <Label>Description</Label>
//             <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="What needs to be done?" />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//             <div className="space-y-2">
//               <Label>Assigned to *</Label>
//               <Select value={form.assignedTo} onValueChange={(v) => setForm({ ...form, assignedTo: v })}>
//                 <SelectTrigger><SelectValue placeholder="Select staff member" /></SelectTrigger>
//                 <SelectContent>
//                   {systemUsers.map((s) => (
//                     <SelectItem key={s.id} value={s.id}>
//                       {s.full_name || s.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Priority</Label>
//               <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
//                 <SelectTrigger><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   {["Low", "Medium", "High", "Urgent"].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//             <div className="md:col-span-2 space-y-2">
//               <Label>Due date *</Label>
//               <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
//             </div>
//             <div className="space-y-2">
//               <Label>Due time</Label>
//               <Input type="time" value={form.dueTime} onChange={(e) => setForm({ ...form, dueTime: e.target.value })} />
//             </div>
//           </div>

//           <div className="space-y-2">
//             <Label>Expected outcome</Label>
//             <Input value={form.expectedOutcome} onChange={(e) => setForm({ ...form, expectedOutcome: e.target.value })} placeholder="How will we know it's done?" />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//             <div className="space-y-2">
//               <Label>Related property (optional)</Label>
//               <Select value={form.relatedProperty} onValueChange={(v) => setForm({ ...form, relatedProperty: v })}>
//                 <SelectTrigger><SelectValue placeholder="Select Property" /></SelectTrigger>
//                 <SelectContent>
//                   {realProperties && realProperties.length > 0 ? (
//                     realProperties.map((p) => {
//                       const displayProperty = p.name || p.address || p.property_name || `Property ${p.id}`;
//                       return (
//                         <SelectItem key={p.id} value={displayProperty}>
//                           {displayProperty}
//                         </SelectItem>
//                       );
//                     })
//                   ) : (
//                     <SelectItem value="none" disabled>No properties available</SelectItem>
//                   )}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Related service user (optional)</Label>
//               <Select value={form.relatedServiceUser} onValueChange={(v) => setForm({ ...form, relatedServiceUser: v })}>
//                 <SelectTrigger><SelectValue placeholder="Select Service User" /></SelectTrigger>
//                 <SelectContent>
//                   {realServiceUsers && realServiceUsers.length > 0 ? (
//                     realServiceUsers.map((su) => {
//                       const fullName = su.service_user_name || `User ID: ${su.id}`;
//                       return (
//                         <SelectItem key={su.id} value={fullName}>
//                           {fullName}
//                         </SelectItem>
//                       );
//                     })
//                   ) : (
//                     <SelectItem value="none" disabled>No service users found</SelectItem>
//                   )}
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <div className="space-y-2">
//             <Label>Attachments (optional)</Label>
//             <Input type="file" multiple onChange={handleFileChange} />
//             {attachedFiles.length > 0 && (
//               <div className="mt-2 text-xs text-muted-foreground space-y-1">
//                 <p className="font-semibold">Selected Files:</p>
//                 {attachedFiles.map((f, i) => (
//                   <p key={i} className="flex items-center gap-1"><Paperclip className="h-3 w-3" /> {f.name}</p>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <DialogFooter className="mt-6 gap-2">
//           <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
//           <Button onClick={submit} disabled={isSubmitting}>
//             {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
//             Create & Save
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// const EditTaskDialog = ({ task, open, setOpen, onUpdate, systemUsers, currentUserId, realProperties, realServiceUsers }) => {
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [attachedFiles, setAttachedFiles] = useState([]);
//   const [form, setForm] = useState({
//     title: "", description: "", assignedTo: "", priority: "Medium", status: "New",
//     dueDate: "", dueTime: "12:00", expectedOutcome: "", relatedProperty: "", relatedServiceUser: "",
//   });

//   // Sync state whenever the active task changes
//   useEffect(() => {
//     if (task) {
//       setForm({
//         title: task.title || "",
//         description: task.description || "",
//         assignedTo: task.assignedToId || "",
//         priority: task.priority || "Medium",
//         status: task.status || "New",
//         dueDate: task.dueDate || "",
//         dueTime: task.dueTime || "12:00",
//         expectedOutcome: task.expectedOutcome || "",
//         relatedProperty: task.relatedProperty || "",
//         relatedServiceUser: task.relatedServiceUser || "",
//       });
//       setAttachedFiles([]);
//     }
//   }, [task, open]);

//   const activeModifier = systemUsers.find(u => u.id === currentUserId);
//   const activeModifierName = activeModifier ? (activeModifier.full_name || activeModifier.email) : "Unknown User";

//   const handleFileChange = (e) => {
//     if (e.target.files) {
//       setAttachedFiles(Array.from(e.target.files));
//     }
//   };

//   const submit = async () => {
//     if (!form.title.trim()) { toast.error("Task title is required"); return; }
//     if (!form.assignedTo) { toast.error("Please assign the task to a staff member"); return; }
//     if (!form.dueDate) { toast.error("Please set a due date"); return; }

//     setIsSubmitting(true);
//     try {
//       const now = new Date();
//       const stamp = now.toISOString().slice(0, 10) + " " + now.toTimeString().slice(0, 5);

//       const targetStaff = systemUsers.find(u => u.id === form.assignedTo);
//       const staffLabel = targetStaff ? (targetStaff.full_name || targetStaff.email) : "Unassigned";

//       // Process new file attachments if any were supplied
//       const uploadedAttachments = [...(task.attachments || [])];
//       for (const file of attachedFiles) {
//         const fileParts = file.name.split('.');
//         const fileExt = fileParts.pop();
//         const baseName = fileParts.join('.').replace(/[^a-zA-Z0-9]/g, "_");
//         const uniqueFileName = `${baseName}_${Date.now()}.${fileExt}`;
//         const filePath = `tasks/${uniqueFileName}`;

//         const { data: storageData, error: uploadError } = await supabase.storage
//           .from("task-attachments")
//           .upload(filePath, file);

//         if (uploadError) throw uploadError;

//         const { data: { publicUrl } } = supabase.storage
//           .from("task-attachments")
//           .getPublicUrl(filePath);

//         uploadedAttachments.push({
//           name: uniqueFileName,
//           size: file.size,
//           uploadedAt: stamp,
//           storagePath: filePath,
//           url: publicUrl
//         });
//       }

//       // Generate activity history timeline log entries for structural adjustments
//       const additionalActivities = [];
//       if (form.status !== task.status) {
//         additionalActivities.push({ id: "edit_" + Date.now() + "_1", type: "status", by: activeModifierName, at: stamp, detail: `Status updated to ${form.status} during admin modification` });
//       }
//       if (form.assignedTo !== task.assignedToId) {
//         additionalActivities.push({ id: "edit_" + Date.now() + "_2", type: "assigned", by: activeModifierName, at: stamp, detail: `Reassigned to ${staffLabel}` });
//       }
//       if (additionalActivities.length === 0) {
//         additionalActivities.push({ id: "edit_" + Date.now() + "_3", type: "updated", by: activeModifierName, at: stamp, detail: `Task parameters amended by ${activeModifierName}` });
//       }

//       const dbPayload = {
//         title: form.title.trim(),
//         description: form.description || "",
//         assigned_to_id: form.assignedTo,
//         assigned_to_name: staffLabel,
//         priority: form.priority,
//         status: form.status,
//         due_date: form.dueDate,
//         due_time: form.dueTime,
//         expected_outcome: form.expectedOutcome || "",
//         related_property: form.relatedProperty || null,
//         related_service_user: form.relatedServiceUser || null,
//         attachments: uploadedAttachments,
//         activity: [...(task.activity || []), ...additionalActivities]
//       };

//       const { error } = await supabase
//         .from("tasks")
//         .update(dbPayload)
//         .eq("id", task.id);

//       if (error) throw error;

//       const uiTask = {
//         ...task,
//         title: dbPayload.title,
//         description: dbPayload.description,
//         assignedTo: dbPayload.assigned_to_name,
//         assignedToId: dbPayload.assigned_to_id,
//         priority: dbPayload.priority,
//         status: dbPayload.status,
//         dueDate: dbPayload.due_date,
//         dueTime: dbPayload.due_time,
//         expectedOutcome: dbPayload.expected_outcome,
//         relatedProperty: dbPayload.related_property,
//         relatedServiceUser: dbPayload.related_service_user,
//         attachments: dbPayload.attachments,
//         activity: dbPayload.activity
//       };

//       onUpdate(uiTask);
//       toast.success(`${task.ref || "Task"} has been modified successfully!`);
//       setOpen(false);
//     } catch (err) {
//       console.error(err);
//       toast.error(err.message || "Failed to update backend records.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
//         <DialogHeader className="mb-4">
//           <DialogTitle>Edit Task Details — {task?.ref}</DialogTitle>
//           <DialogDescription>Modify task specifications, updates or targets in real-time records.</DialogDescription>
//         </DialogHeader>

//         <div className="flex flex-col gap-6 py-2">
//           <div className="space-y-2">
//             <Label>Task title *</Label>
//             <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Replace boiler thermostat" />
//           </div>

//           <div className="space-y-2">
//             <Label>Description</Label>
//             <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="What needs to be done?" />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//             <div className="space-y-2">
//               <Label>Assigned to *</Label>
//               <Select value={form.assignedTo} onValueChange={(v) => setForm({ ...form, assignedTo: v })}>
//                 <SelectTrigger><SelectValue placeholder="Select staff member" /></SelectTrigger>
//                 <SelectContent>
//                   {systemUsers.map((s) => (
//                     <SelectItem key={s.id} value={s.id}>
//                       {s.full_name || s.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Priority</Label>
//               <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
//                 <SelectTrigger><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   {["Low", "Medium", "High", "Urgent"].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Status</Label>
//               <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
//                 <SelectTrigger><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   {["New", "In Progress", "Waiting for Information", "Completed", "Cancelled"].map((s) => (
//                     <SelectItem key={s} value={s}>{s}</SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//             <div className="md:col-span-2 space-y-2">
//               <Label>Due date *</Label>
//               <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
//             </div>
//             <div className="space-y-2">
//               <Label>Due time</Label>
//               <Input type="time" value={form.dueTime} onChange={(e) => setForm({ ...form, dueTime: e.target.value })} />
//             </div>
//           </div>

//           <div className="space-y-2">
//             <Label>Expected outcome</Label>
//             <Input value={form.expectedOutcome} onChange={(e) => setForm({ ...form, expectedOutcome: e.target.value })} placeholder="How will we know it's done?" />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//             <div className="space-y-2">
//               <Label>Related property (optional)</Label>
//               <Select value={form.relatedProperty} onValueChange={(v) => setForm({ ...form, relatedProperty: v })}>
//                 <SelectTrigger><SelectValue placeholder="Select Property" /></SelectTrigger>
//                 <SelectContent>
//                   {realProperties && realProperties.length > 0 ? (
//                     realProperties.map((p) => {
//                       const displayProperty = p.name || p.address || p.property_name || `Property ${p.id}`;
//                       return (
//                         <SelectItem key={p.id} value={displayProperty}>
//                           {displayProperty}
//                         </SelectItem>
//                       );
//                     })
//                   ) : (
//                     <SelectItem value="none" disabled>No properties available</SelectItem>
//                   )}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Related service user (optional)</Label>
//               <Select value={form.relatedServiceUser} onValueChange={(v) => setForm({ ...form, relatedServiceUser: v })}>
//                 <SelectTrigger><SelectValue placeholder="Select Service User" /></SelectTrigger>
//                 <SelectContent>
//                   {realServiceUsers && realServiceUsers.length > 0 ? (
//                     realServiceUsers.map((su) => {
//                       const fullName = su.service_user_name || `User ID: ${su.id}`;
//                       return (
//                         <SelectItem key={su.id} value={fullName}>
//                           {fullName}
//                         </SelectItem>
//                       );
//                     })
//                   ) : (
//                     <SelectItem value="none" disabled>No service users found</SelectItem>
//                   )}
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <div className="space-y-2">
//             <Label>Add Attachments (optional)</Label>
//             <Input type="file" multiple onChange={handleFileChange} />
//             {task?.attachments?.length > 0 && (
//               <div className="text-xs text-muted-foreground mt-1">
//                 <span className="font-semibold text-foreground/80">Existing Attachments ({task.attachments.length})</span>
//               </div>
//             )}
//             {attachedFiles.length > 0 && (
//               <div className="mt-2 text-xs text-muted-foreground space-y-1">
//                 <p className="font-semibold text-foreground/80">New Files Ready to Upload:</p>
//                 {attachedFiles.map((f, i) => (
//                   <p key={i} className="flex items-center gap-1"><Paperclip className="h-3 w-3" /> {f.name}</p>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <DialogFooter className="mt-6 gap-2">
//           <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
//           <Button onClick={submit} disabled={isSubmitting}>
//             {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
//             Save Changes
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// const TaskDetail = ({ task, open, onOpenChange, onUpdate, systemUsers, currentUserId, onPreviewAttachment }) => {
//   const [note, setNote] = useState("");
//   const [updating, setUpdating] = useState(false);
//   if (!task) return null;

//   const activeUser = systemUsers.find(u => u.id === currentUserId);
//   const currentStaffName = activeUser ? (activeUser.full_name || activeUser.email) : "Unknown User";

//   const stamp = () => {
//     const d = new Date();
//     return d.toISOString().slice(0, 10) + " " + d.toTimeString().slice(0, 5);
//   };

//   const saveToDatabase = async (updatedFields) => {
//     setUpdating(true);
//     try {
//       const dbPayload = {
//         status: updatedFields.status,
//         assigned_to_id: updatedFields.assignedToId,
//         assigned_to_name: updatedFields.assignedTo,
//         comments: updatedFields.comments,
//         activity: updatedFields.activity
//       };

//       const { error } = await supabase
//         .from("tasks")
//         .update(dbPayload)
//         .eq("id", task.id);

//       if (error) throw error;
//       onUpdate(updatedFields);
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to sync structural changes.");
//     } finally {
//       setUpdating(false);
//     }
//   };

//   const setStatus = (s) => {
//     const updated = {
//       ...task,
//       status: s,
//       activity: [
//         ...task.activity,
//         { id: "v" + Date.now(), type: s === "Completed" ? "completed" : "status", by: currentStaffName, at: stamp(), detail: `Status changed to ${s}` },
//       ],
//     };
//     saveToDatabase(updated);
//     toast.success(`Status updated to ${s}`);
//   };

//   const setNoteComment = () => {
//     if (!note.trim()) return;
//     const updated = {
//       ...task,
//       comments: [...task.comments, { id: "c" + Date.now(), author: currentStaffName, body: note.trim(), at: stamp() }],
//       activity: [...task.activity, { id: "v" + Date.now(), type: "note", by: currentStaffName, at: stamp(), detail: `${currentStaffName} added a note` }],
//     };
//     saveToDatabase(updated);
//     setNote("");
//     toast.success("Note saved to database!");
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-6 md:p-8 space-y-6">
//         <DialogHeader className="pb-4 border-b border-border/60">
//           <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
//             <div className="space-y-1">
//               <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground font-medium">
//                 <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-foreground/80">{task.ref}</span>
//                 <span>·</span>
//                 <span>Created {task.createdAt} by <b className="text-foreground/80 font-semibold">{task.createdBy}</b></span>
//               </div>
//               <DialogTitle className="text-xl font-bold tracking-tight text-foreground">{task.title}</DialogTitle>
//             </div>
//             <div className="flex gap-2 self-start shrink-0">
//               <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityStyle[task.priority]}`}>{task.priority}</span>
//               <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle[task.status]}`}>{task.status}</span>
//             </div>
//           </div>
//         </DialogHeader>

//         <div className="grid gap-6 md:grid-cols-3 mt-2">
//           <div className="md:col-span-5 space-y-6">
//             <Card className="p-5 shadow-card space-y-4">
//               <div>
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Description</p>
//                 <p className="mt-1.5 text-sm text-foreground/90 leading-relaxed">{task.description || "—"}</p>
//               </div>
//               {task.expectedOutcome && (
//                 <div className="pt-3 border-t border-border/40">
//                   <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Expected outcome</p>
//                   <p className="mt-1.5 text-sm text-foreground/90 leading-relaxed">{task.expectedOutcome}</p>
//                 </div>
//               )}
//             </Card>

//             {task.attachments && task.attachments.length > 0 && (
//               <Card className="p-5 shadow-card">
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
//                   <Paperclip className="h-3.5 w-3.5" /> Attachments
//                 </p>
//                 <div className="grid gap-2">
//                   {task.attachments.map((file, idx) => (
//                     <button
//                       key={idx}
//                       type="button"
//                       onClick={() => onPreviewAttachment({
//                         name: file.name,
//                         url: file.url,
//                         type: getFileType(file.name)
//                       })}
//                       // Update 2: Button content simplifies visually to static "View" configuration
//                       className="text-left w-full text-sm bg-muted/40 p-2.5 rounded-lg flex items-center justify-between border border-border/50 hover:bg-muted/80 transition-colors cursor-pointer"
//                     >
//                       <span className="truncate font-medium text-foreground/80 flex items-center gap-1.5">
//                         <Paperclip className="h-3.5 w-3.5 text-muted-foreground" /> View
//                       </span>
//                       <span className="text-xs text-muted-foreground shrink-0 pl-2">
//                         {file.size ? `${(file.size / 1024).toFixed(1)} KB` : "View file"}
//                       </span>
//                     </button>
//                   ))}
//                 </div>
//               </Card>
//             )}

//             <Card className="p-5 shadow-card space-y-4">
//               <div className="flex items-center gap-2 border-b border-border/40 pb-2">
//                 <MessageSquarePlus className="h-4 w-4 text-muted-foreground" />
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Notes & comments</p>
//               </div>
//               <div className="space-y-3 max-h-75 overflow-y-auto pr-1">
//                 {task.comments.length === 0 && <p className="text-sm text-muted-foreground italic">No notes yet.</p>}
//                 {task.comments.map((c) => (
//                   <div key={c.id} className="rounded-lg border border-border/60 bg-muted/20 p-3.5 space-y-1">
//                     <div className="flex items-center justify-between text-xs">
//                       <span className="font-bold text-foreground">{c.author}</span>
//                       <span className="text-muted-foreground">{c.at}</span>
//                     </div>
//                     <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{c.body}</p>
//                   </div>
//                 ))}
//               </div>
//               <div className="flex gap-2 pt-2">
//                 <Textarea rows={2} value={note} disabled={updating} onChange={(e) => setNote(e.target.value)} placeholder="Add an official status update note..." className="resize-none" />
//                 <Button onClick={setNoteComment} disabled={updating || !note.trim()} className="self-end h-10 w-10 p-0 shrink-0"><Send className="h-4 w-4" /></Button>
//               </div>
//             </Card>

//             <Card className="p-5 shadow-card space-y-4">
//               <div className="flex items-center gap-2 border-b border-border/40 pb-2">
//                 <History className="h-4 w-4 text-muted-foreground" />
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Activity timeline</p>
//               </div>
//               <ol className="relative border-l border-border/80 ml-2 pl-4 space-y-4">
//                 {task.activity.map((a) => (
//                   <li key={a.id} className="relative">
//                     <span className="absolute -left-5.5 top-1 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background" />
//                     <p className="text-sm font-medium text-foreground">{a.detail}</p>
//                     {/* <p className="text-xs text-muted-foreground mt-0.5">{a.by} · {a.at}</p> */}
//                   </li>
//                 ))}
//               </ol>
//             </Card>
//           </div>

//           <div className="space-y-6 md:col-span-5">
//             <Card className="p-5 shadow-card space-y-4">
//               <div>
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</p>
//                 <Select value={task.status} disabled={updating} onValueChange={(v) => setStatus(v)}>
//                   <SelectTrigger className="mt-2 w-full"><SelectValue /></SelectTrigger>
//                   <SelectContent>
//                     {["New", "In Progress", "Waiting for Information", "Completed", "Cancelled"].map((s) => (
//                       <SelectItem key={s} value={s}>{s}</SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>
//               <Separator />
//               <div>
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Assigned to</p>
//                 <Select value={task.assignedToId || "none"} disabled={true}>
//                   <SelectTrigger className="mt-2 w-full opacity-90 border-dashed">
//                     <SelectValue placeholder={task.assignedTo || "Unassigned"} />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value={task.assignedToId || "none"}>
//                       {task.assignedTo || "Unassigned"}
//                     </SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//               <Separator />
//               <div className="space-y-3 text-sm pt-1">
//                 <div className="flex items-start justify-between gap-2">
//                   <span className="text-muted-foreground font-medium">Due</span>
//                   <span className="font-semibold text-right text-foreground">
//                     {task.dueDate} {task.dueTime ? `at ${task.dueTime}` : ""}
//                   </span>
//                 </div>
//                 <div className="flex items-center justify-between gap-2">
//                   <span className="text-muted-foreground font-medium">Created</span>
//                   <span className="font-semibold text-foreground">{task.createdAt}</span>
//                 </div>
//                 {task.relatedProperty && (
//                   <div className="flex items-start justify-between gap-4 pt-2 border-t border-border/30">
//                     <span className="text-muted-foreground font-medium flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />Property</span>
//                     <span className="text-right text-xs font-semibold text-foreground/90 max-w-35 truncate">{task.relatedProperty}</span>
//                   </div>
//                 )}
//                 {task.relatedServiceUser && (
//                   <div className="flex items-start justify-between gap-4">
//                     <span className="text-muted-foreground font-medium flex items-center gap-1"><UserCircle className="h-3.5 w-3.5" />User</span>
//                     <span className="text-xs text-right font-semibold text-foreground/90 max-w-35 truncate">{task.relatedServiceUser}</span>
//                   </div>
//                 )}
//               </div>
//             </Card>
//           </div>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };

// const TaskTable = ({ tasks, onOpen, onEditClick, userRole, onDeleteTask }) => {
//   const isAuthorized = userRole === "admin" || userRole === "cys_admin";

//   return (
//     <Card className="overflow-hidden shadow-card">
//       <Table>
//         <TableHeader>
//           <TableRow>
//             <TableHead>Ref</TableHead>
//             <TableHead>Task</TableHead>
//             <TableHead className="hidden sm:table-cell">Assigned</TableHead>
//             <TableHead>Priority</TableHead>
//             <TableHead className="hidden md:table-cell">Due</TableHead>
//             <TableHead>Status</TableHead>
//             {isAuthorized && <TableHead className="text-right">Actions</TableHead>}
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {tasks.length === 0 && (
//             <TableRow><TableCell colSpan={isAuthorized ? 7 : 6} className="py-10 text-center text-sm text-muted-foreground">No tasks match your filters.</TableCell></TableRow>
//           )}
//           {tasks.map((t) => {
//             const overdue = isOverdue(t);
//             return (
//               <TableRow key={t.id} className="cursor-pointer hover:bg-accent/30" onClick={() => onOpen(t)}>
//                 <TableCell className="font-mono text-xs text-muted-foreground">{t.ref}</TableCell>
//                 <TableCell className="max-w-70 font-medium text-foreground">
//                   <div className="flex items-center gap-2">
//                     {overdue && <Flame className="h-3.5 w-3.5 text-destructive" />}
//                     <span className="truncate">{t.title}</span>
//                   </div>
//                 </TableCell>
//                 <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{t.assignedTo}</TableCell>
//                 <TableCell>
//                   <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${priorityStyle[t.priority]}`}>{t.priority}</span>
//                 </TableCell>
//                 <TableCell className={`hidden md:table-cell text-sm ${overdue ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
//                   {t.dueDate} {t.dueTime ? `@ ${t.dueTime}` : ""}
//                 </TableCell>
//                 {/* <TableCell>
//                   <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle[t.status]}`}>{t.status}</span>
//                 </TableCell> */}
//                 <TableCell>
//   <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
//     overdue
//       ? "bg-destructive/15 text-destructive border-destructive/30" // Red styling for Overdue
//       : statusStyle[t.status]
//   }`}>
//     {overdue ? "Overdue" : t.status}
//   </span>
// </TableCell>
//                 {isAuthorized && (
//             <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
//               <div className="flex items-center justify-end gap-1.5">
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-7 w-7 text-muted-foreground hover:text-foreground"
//                   onClick={() => onEditClick(t)} // Updated to trigger edit dialog state
//                 >
//                   <Edit2 className="h-3.5 w-3.5" />
//                 </Button>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
//                   onClick={() => onDeleteTask(t)}
//                 >
//                   <Trash2 className="h-3.5 w-3.5" />
//                 </Button>
//               </div>
//             </TableCell>
//           )}
//         </TableRow>
//       );
//     })}
//         </TableBody>
//       </Table>
//     </Card>
//   );
// };

// const ServiceDeskPage = () => {
//   const [tasks, setTasks] = useState([]);
//   const [tab, setTab] = useState("dashboard");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [priorityFilter, setPriorityFilter] = useState("all");
//   const [assigneeFilter, setAssigneeFilter] = useState("all");
//   const [sortDue, setSortDue] = useState("asc");
//   const [active, setActive] = useState(null);
//   const [detailOpen, setDetailOpen] = useState(false);
//   const [activePreview, setActivePreview] = useState(null);

//   const [users, setUsers] = useState([]);
//   const [properties, setProperties] = useState([]);
//   const [serviceUsers, setServiceUsers] = useState([]);
//   const [currentUserId, setCurrentUserId] = useState(null);
//   const [currentUserRole, setCurrentUserRole] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // Add these next to your existing active/detail state lines:
// const [editActive, setEditActive] = useState(null);
// const [editOpen, setEditOpen] = useState(false);

//   useEffect(() => {
//     async function initPageData() {
//       try {
//         const { data: { user } } = await supabase.auth.getUser();
//         if (user) {
//           setCurrentUserId(user.id);
//           const { data: profile, error } = await supabase
//             .from("profiles")
//             .select("role")
//             .eq("id", user.id)
//             .single();

//           if (!error && profile) {
//             setCurrentUserRole(profile.role);
//           }
//         }

//         const { data: profilesData } = await supabase
//           .from("profiles")
//           .select("*")
//           .order("created_at", { ascending: false });
//         if (profilesData) setUsers(profilesData);

//         const { data: propertyData } = await supabase
//           .from("properties")
//           .select("*");
//         if (propertyData) setProperties(propertyData);

//         const { data: serviceUserData } = await supabase
//           .from("service_user_intake")
//           .select("*");
//         if (serviceUserData) setServiceUsers(serviceUserData);

//         const { data: dbTasks, error: taskError } = await supabase
//           .from("tasks")
//           .select("*")
//           .order("created_at", { ascending: false });

//         if (!taskError && dbTasks) {
//           const mappedTasks = dbTasks.map(t => ({
//             id: t.id,
//             ref: t.ref,
//             title: t.title,
//             description: t.description,
//             assignedTo: t.assigned_to_name,
//             assignedToId: t.assigned_to_id,
//             createdBy: t.created_by_name,
//             createdById: t.created_by_id,
//             priority: t.priority,
//             status: t.status,
//             createdAt: new Date(t.created_at).toISOString().slice(0, 10),
//             dueDate: t.due_date,
//             dueTime: t.due_time,
//             expectedOutcome: t.expected_outcome,
//             relatedProperty: t.related_property,
//             relatedServiceUser: t.related_service_user,
//             attachments: t.attachments || [],
//             comments: t.comments || [],
//             activity: t.activity || []
//           }));
//           setTasks(mappedTasks);
//         }

//       } catch (error) {
//         console.error("Data integration error:", error);
//       } finally {
//         setLoading(false);
//       }
//     }

//     initPageData();
//   }, []);

//   const openTask = (t) => { setActive(t); setDetailOpen(true); };
//   const upsertTask = (t) => {
//     setTasks((prev) => prev.map((x) => (x.id === t.id ? t : x)));
//     setActive(t);
//   };
//   const createTask = (t) => setTasks((prev) => [t, ...prev]);

//   const handleEditClick = (t) => {
//   setEditActive(t);
//   setEditOpen(true);
// };

//   const handleDeleteTask = async (targetTask) => {
//     const confirmation = window.confirm(`Are you sure you want to permanently delete task ${targetTask.ref}? This will delete all linked storage files layout assets.`);
//     if (!confirmation) return;

//     try {
//       if (targetTask.attachments && targetTask.attachments.length > 0) {
//         const filePaths = targetTask.attachments
//           .map(file => file.storagePath)
//           .filter(Boolean);

//         if (filePaths.length > 0) {
//           const { error: storageError } = await supabase.storage
//             .from("task-attachments")
//             .remove(filePaths);

//           if (storageError) {
//             console.error("Storage clean failed:", storageError);
//           }
//         }
//       }

//       const { error: dbError } = await supabase
//         .from("tasks")
//         .delete()
//         .eq("id", targetTask.id);

//       if (dbError) throw dbError;

//       setTasks((prev) => prev.filter((item) => item.id !== targetTask.id));
//       toast.success(`Task ${targetTask.ref} and all linked assets removed from database.`);
//     } catch (err) {
//       console.error(err);
//       toast.error(err.message || "Failed to remove task transactions.");
//     }
//   };

//   const filtered = useMemo(() => {
//     let list = tasks.filter((t) => {
//       if (search && !(`${t.ref} ${t.title} ${t.assignedTo}`.toLowerCase().includes(search.toLowerCase()))) return false;
//       if (statusFilter !== "all" && t.status !== statusFilter) return false;
//       if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
//       if (assigneeFilter !== "all" && t.assignedTo !== assigneeFilter) return false;
//       return true;
//     });
//     list = [...list].sort((a, b) => {
//       const av = new Date(a.dueDate).getTime();
//       const bv = new Date(b.dueDate).getTime();
//       return sortDue === "asc" ? av - bv : bv - av;
//     });
//     return list;
//   }, [tasks, search, statusFilter, priorityFilter, assigneeFilter, sortDue]);

//   const open = tasks.filter((t) => t.status !== "Completed" && t.status !== "Cancelled");
//   const completed = tasks.filter((t) => t.status === "Completed");
//   const mine = tasks.filter((t) => t.assignedToId === currentUserId);
//   const overdue = tasks.filter(isOverdue);
//   const highPriority = open.filter((t) => t.priority === "High" || t.priority === "Urgent");

//   const completedThisWeek = completed.filter((t) => {
//     const last = t.activity[t.activity.length - 1];
//     if (!last) return false;
//     const d = new Date(last.at.slice(0, 10));
//     const week = new Date(); week.setDate(week.getDate() - 7);
//     return d >= week;
//   }).length;

//   const currentProfile = users.find(u => u.id === currentUserId);
//   const activeStaffNameHint = currentProfile ? (currentProfile.full_name || currentProfile.email) : "My account";

// useEffect(() => {
//   const interval = setInterval(() => {
//     // This forces a component re-render to recalculate `isOverdue(t)` dynamically in useMemo
//     setTasks(prev => [...prev]);
//   }, 60000); // 1 minute intervals

//   return () => clearInterval(interval);
// }, []);

//   if (loading) {
//     return (
//       <div className="flex h-[60vh] w-full items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
//       </div>
//     );
//   }

//   return (
//     <div>
//       <PageBanner title="Service Desk" subtitle="Assign tasks, track progress, hit deadlines" category="operations" />

//       <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
//         <motion.div variants={item} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
//           <div>
//             <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground"><Headphones className="h-6 w-6" />Service Desk</h1>
//             <p className="text-sm text-muted-foreground">Internal task management for staff</p>
//           </div>
//           <NewTaskDialog
//             onCreate={createTask}
//             userRole={currentUserRole}
//             systemUsers={users}
//             currentUserId={currentUserId}
//             realProperties={properties}
//             realServiceUsers={serviceUsers}
//           />
//         </motion.div>

//         <Tabs value={tab} onValueChange={setTab}>
//           <TabsList className="glass">
//             <TabsTrigger value="dashboard">All Tasks</TabsTrigger>
//             <TabsTrigger value="open">Open Tasks <Badge variant="outline" className="ml-2">{open.length}</Badge></TabsTrigger>
//             <TabsTrigger value="mine">My Tasks <Badge variant="outline" className="ml-2">{mine.length}</Badge></TabsTrigger>
//             <TabsTrigger value="completed">Completed <Badge variant="outline" className="ml-2">{completed.length}</Badge></TabsTrigger>
//           </TabsList>

//           <TabsContent value="dashboard" className="space-y-6">
//             <motion.div variants={container} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
//               <KpiCard icon={Clock} label="Total open" value={open.length} hint="Across all staff" accent="hsl(210 90% 60%)" />
//               <KpiCard icon={AlertTriangle} label="High priority" value={highPriority.length} hint="High & Urgent" accent="hsl(35 95% 55%)" />
//               <KpiCard icon={Flame} label="Overdue" value={overdue.length} hint="Past due date" accent="hsl(0 85% 55%)" />
//               <KpiCard icon={CheckCircle2} label="Completed this week" value={completedThisWeek} hint="Last 7 days" accent="hsl(140 60% 50%)" />
//               <KpiCard icon={User2} label="Assigned to me" value={mine.length} hint={activeStaffNameHint} accent="hsl(54 100% 65%)" />
//             </motion.div>

//             <motion.div variants={item}>
//               <Card className="p-4 shadow-card">
//                 <div className="mb-3 flex items-center justify-between">
//                   <p className="text-sm font-semibold text-foreground">Upcoming & overdue</p>
//                   <Button variant="ghost" size="sm" onClick={() => setTab("open")}>View all open</Button>
//                 </div>
//                 <TaskTable
//                   tasks={[...overdue, ...open.filter((t) => !overdue.includes(t))].slice(0, 6)}
//                   onOpen={openTask}
//                   onEditClick={handleEditClick}
//                   userRole={currentUserRole}
//                   onDeleteTask={handleDeleteTask}
//                 />
//               </Card>
//             </motion.div>
//           </TabsContent>

//           <TabsContent value="open" className="space-y-4">
//             <motion.div variants={item} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
//               <div className="relative flex-1 min-w-50">
//                 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//                 <Input placeholder="Search tasks, ref, assignee..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
//               </div>
//               <Select value={statusFilter} onValueChange={setStatusFilter}>
//                 <SelectTrigger className="w-full sm:w-42.5"><Filter className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All statuses</SelectItem>
//                   {["New", "In Progress", "Waiting for Information", "Completed", "Cancelled"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
//                 </SelectContent>
//               </Select>
//               <Select value={priorityFilter} onValueChange={setPriorityFilter}>
//                 <SelectTrigger className="w-full sm:w-37.5"><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All priorities</SelectItem>
//                   {["Low", "Medium", "High", "Urgent"].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
//                 </SelectContent>
//               </Select>
//               <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
//                 <SelectTrigger className="w-full sm:w-45"><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All staff</SelectItem>
//                   {users.map((s) => <SelectItem key={s.id} value={s.full_name || s.email}>{s.full_name || s.email}</SelectItem>)}
//                 </SelectContent>
//               </Select>
//               <Select value={sortDue} onValueChange={(v) => setSortDue(v)}>
//                 <SelectTrigger className="w-full sm:w-42.5"><CalendarClock className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="asc">Due date ↑</SelectItem>
//                   <SelectItem value="desc">Due date ↓</SelectItem>
//                 </SelectContent>
//               </Select>
//             </motion.div>
//             <motion.div variants={item}>
//               <TaskTable
//                 tasks={filtered.filter((t) => t.status !== "Completed" && t.status !== "Cancelled")}
//                 onOpen={openTask}
//                 onEditClick={handleEditClick}
//                 userRole={currentUserRole}
//                 onDeleteTask={handleDeleteTask}
//               />
//             </motion.div>
//           </TabsContent>

//           <TabsContent value="mine" className="space-y-4">
//             <motion.div variants={item}>
//               <TaskTable
//                 tasks={tasks
//                   .filter((t) => t.assignedToId === currentUserId)
//                   .sort((a, b) => (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0))
//                 }
//                 onOpen={openTask}
//                 onEditClick={handleEditClick}
//                 userRole={currentUserRole}
//                 onDeleteTask={handleDeleteTask}
//               />
//             </motion.div>
//           </TabsContent>

//           <TabsContent value="completed" className="space-y-4">
//             <motion.div variants={item}>
//               <TaskTable
//                 tasks={completed}
//                 onOpen={openTask}
//                 userRole={currentUserRole}
//                 onEditClick={handleEditClick}
//                 onDeleteTask={handleDeleteTask}
//               />
//             </motion.div>
//           </TabsContent>
//         </Tabs>
//       </motion.div>

//       <TaskDetail
//         task={active}
//         open={detailOpen}
//         onOpenChange={setDetailOpen}
//         onUpdate={upsertTask}
//         systemUsers={users}
//         currentUserId={currentUserId}
//         onPreviewAttachment={(previewObj) => setActivePreview(previewObj)}
//       />

//       <EditTaskDialog
//   task={editActive}
//   open={editOpen}
//   setOpen={setEditOpen}
//   onUpdate={upsertTask}
//   systemUsers={users}
//   currentUserId={currentUserId}
//   realProperties={properties}
//   realServiceUsers={serviceUsers}
// />

//       {/* Document View Preview Modal Markup */}
//       {/* Update 3: Explicit fixed stack ordering layout ensures active preview context covers task detail dashboard completely */}
//       {activePreview && (
//         <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
//           <div className="bg-white border border-black rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
//             {/* Modal Header */}
//             <div className="flex justify-between items-center px-6 py-4 border-b border-black/5 bg-white">
//               <div className="overflow-hidden mr-4">
//                 <span className="text-[10px] font-black uppercase text-black/40 tracking-widest block">
//                   Document Preview
//                 </span>
//                 {/* Update 2: Replaced technical file.name layout token reference with simplified "View Asset" */}
//                 <h3 className="text-sm font-bold text-black truncate">
//                   View Asset
//                 </h3>
//               </div>
//               <div className="flex items-center gap-2 shrink-0">
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   onClick={() => setActivePreview(null)}
//                   className="h-9 w-9 text-black hover:bg-black/5 rounded-full"
//                 >
//                   <X size={18} />
//                 </Button>
//               </div>
//             </div>

//             {/* Modal View Box */}
//             <div className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center min-h-75">
//               {activePreview.type === "image" && (
//                 <img
//                   src={activePreview.url}
//                   alt="Asset Preview"
//                   className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-sm"
//                 />
//               )}

//               {activePreview.type === "video" && (
//                 <video
//                   src={activePreview.url}
//                   controls
//                   className="w-full max-h-[65vh] bg-black rounded-lg shadow-sm"
//                   autoPlay
//                 />
//               )}

//               {activePreview.type === "pdf" && (
//                 <iframe
//                   src={`${activePreview.url}#toolbar=0`}
//                   className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
//                   title="PDF Preview"
//                 />
//               )}

//               {/* Native Embedded Frame for Office Files (.docx, .doc, .xlsx, .xls) */}
//               {["docx", "xlsx"].includes(activePreview.type) && (
//                 <iframe
//                   src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activePreview.url)}`}
//                   className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
//                   title="Office Document Framework Viewer"
//                 />
//               )}

//               {/* Unrecognized Fallback Display */}
//               {["other", "unknown"].includes(activePreview.type) && (
//                 <div className="p-8 text-center max-w-sm space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
//                   <div className="w-16 h-16 bg-black/5 border border-black/10 rounded-2xl flex items-center justify-center mx-auto">
//                     <FileText size={32} className="text-black/60" />
//                   </div>
//                   <div>
//                     <h4 className="text-sm font-bold text-black uppercase tracking-tight">
//                       Preview Restricted
//                     </h4>
//                     <p className="text-xs text-black/60 mt-1 leading-normal">
//                       This type of asset file cannot be natively rendered inline. Please download it to view content.
//                     </p>
//                   </div>
//                   <Button
//                     onClick={() => window.open(activePreview.url, "_blank")}
//                     className="bg-black text-white hover:bg-black/80 rounded-xl text-xs font-bold w-full"
//                   >
//                     <Download size={14} className="mr-2" /> Download File
//                   </Button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ServiceDeskPage;






// "use client";

// import React, { useMemo, useState, useEffect } from "react";
// import PageBanner from "@/components/dashboard/PageBanner";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Separator } from "@/components/ui/separator";
// import { motion } from "framer-motion";
// import {
//   Headphones,
//   Plus,
//   Search,
//   Filter,
//   Clock,
//   AlertTriangle,
//   CheckCircle2,
//   User2,
//   Flame,
//   CalendarClock,
//   Paperclip,
//   MessageSquarePlus,
//   History,
//   Building2,
//   UserCircle,
//   Send,
//   Loader2,
//   Edit2,
//   Trash2,
//   ExternalLink,
//   X,
//   FileText,
//   Download,
// } from "lucide-react";
// import { toast } from "sonner";
// import { priorityRank } from "@/components/ServiceDeskData";
// import { supabase } from "@/lib/supabase";

// const container = {
//   hidden: {},
//   show: { transition: { staggerChildren: 0.04 } },
// };
// const item = {
//   hidden: { opacity: 0, y: 10 },
//   show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
// };

// const priorityStyle = {
//   Low: "bg-muted text-muted-foreground border-border",
//   Medium: "bg-info/10 text-info border-info/20",
//   High: "bg-warning/10 text-warning border-warning/20",
//   Urgent: "bg-destructive/15 text-destructive border-destructive/30",
// };

// const statusStyle = {
//   New: "bg-info/10 text-info border-info/20",
//   "In Progress": "bg-warning/10 text-warning border-warning/20",
//   "Waiting for Information": "bg-accent text-accent-foreground border-accent",
//   Completed: "bg-primary/10 text-primary border-primary/20",
//   Cancelled: "bg-muted text-muted-foreground border-border",
// };

// const isOverdue = (t) => {
//   if (t.status === "Completed" || t.status === "Cancelled") return false;
//   if (!t.dueDate) return false;

//   // Combine date and time strings (defaulting to midnight if no time is provided)
//   const timeString = t.dueTime ? t.dueTime : "00:00";
//   const dueDateTime = new Date(`${t.dueDate}T${timeString}`);

//   return dueDateTime < new Date();
// };

// // Helper function to resolve preview type via file extension
// const getFileType = (fileName) => {
//   if (!fileName) return "unknown";
//   const ext = fileName.split(".").pop().toLowerCase();
//   if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext))
//     return "image";
//   if (["mp4", "webm", "ogg", "mov"].includes(ext)) return "video";
//   if (ext === "pdf") return "pdf";
//   if (["docx", "doc"].includes(ext)) return "docx";
//   if (["xlsx", "xls"].includes(ext)) return "xlsx";
//   return "other";
// };

// const KpiCard = ({ icon: Icon, label, value, hint, accent }) => (
//   <motion.div variants={item}>
//     <Card className="tilt-card relative overflow-hidden p-5 shadow-card">
//       <div
//         className="absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-20 blur-2xl"
//         style={{ background: accent }}
//       />
//       <div className="flex items-start justify-between">
//         <div>
//           <p className="text-xs uppercase tracking-wider text-muted-foreground">
//             {label}
//           </p>
//           <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
//           {hint && (
//             <p className="mt-1 text-xs text-muted-foreground truncate max-w-40">
//               {hint}
//             </p>
//           )}
//         </div>
//         <div className="rounded-xl bg-foreground/5 p-2.5">
//           <Icon className="h-5 w-5 text-foreground" />
//         </div>
//       </div>
//     </Card>
//   </motion.div>
// );

// const NewTaskDialog = ({
//   onCreate,
//   userRole,
//   systemUsers,
//   currentUserId,
//   realProperties,
//   realServiceUsers,
// }) => {
//   const [open, setOpen] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [attachedFiles, setAttachedFiles] = useState([]);
//   const [form, setForm] = useState({
//     title: "",
//     description: "",
//     assignedTo: "",
//     priority: "Medium",
//     dueDate: "",
//     dueTime: "12:00",
//     expectedOutcome: "",
//     relatedProperty: "",
//     relatedServiceUser: "",
//   });

//   const canCreateTask = userRole === "admin" || userRole === "cys_admin";
//   if (!canCreateTask) return null;

//   const activeCreator = systemUsers.find((u) => u.id === currentUserId);
//   const activeCreatorName = activeCreator
//     ? activeCreator.full_name || activeCreator.email
//     : "Unknown User";

//   const handleFileChange = (e) => {
//     if (e.target.files) {
//       setAttachedFiles(Array.from(e.target.files));
//     }
//   };

//   const submit = async () => {
//     if (!form.title.trim()) {
//       toast.error("Task title is required");
//       return;
//     }
//     if (!form.assignedTo) {
//       toast.error("Please assign the task to a staff member");
//       return;
//     }
//     if (!form.dueDate) {
//       toast.error("Please set a due date");
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       const now = new Date();
//       const stamp =
//         now.toISOString().slice(0, 10) + " " + now.toTimeString().slice(0, 5);

//       const targetStaff = systemUsers.find((u) => u.id === form.assignedTo);
//       const staffLabel = targetStaff
//         ? targetStaff.full_name || targetStaff.email
//         : "Unassigned";

//       const uploadedAttachments = [];
//       for (const file of attachedFiles) {
//         const fileParts = file.name.split(".");
//         const fileExt = fileParts.pop();
//         const baseName = fileParts.join(".").replace(/[^a-zA-Z0-9]/g, "_");
//         // Update 1: Rename the unique system files layout systematically upon upload transitions
//         const uniqueFileName = `${baseName}_${Date.now()}.${fileExt}`;
//         const filePath = `tasks/${uniqueFileName}`;

//         const { data: storageData, error: uploadError } = await supabase.storage
//           .from("task-attachments")
//           .upload(filePath, file);

//         if (uploadError) throw uploadError;

//         const {
//           data: { publicUrl },
//         } = supabase.storage.from("task-attachments").getPublicUrl(filePath);

//         uploadedAttachments.push({
//           name: uniqueFileName, // Saves the new systematically structured name transaction
//           size: file.size,
//           uploadedAt: stamp,
//           storagePath: filePath,
//           url: publicUrl,
//         });
//       }

//       const dbPayload = {
//         title: form.title.trim(),
//         description: form.description || "",
//         assigned_to_id: form.assignedTo,
//         assigned_to_name: staffLabel,
//         created_by_name: activeCreatorName,
//         created_by_id: currentUserId,
//         priority: form.priority,
//         status: "New",
//         due_date: form.dueDate,
//         due_time: form.dueTime,
//         expected_outcome: form.expectedOutcome || "",
//         related_property: form.relatedProperty || null,
//         related_service_user: form.relatedServiceUser || null,
//         attachments: uploadedAttachments,
//         comments: [],
//         activity: [
//           {
//             id: "v1",
//             type: "created",
//             by: activeCreatorName,
//             at: stamp,
//             detail: `Task created by ${activeCreatorName}`,
//           },
//           {
//             id: "v2",
//             type: "assigned",
//             by: activeCreatorName,
//             at: stamp,
//             detail: `Assigned to ${staffLabel}`,
//           },
//         ],
//       };

//       const { data, error } = await supabase
//         .from("tasks")
//         .insert([dbPayload])
//         .select()
//         .single();

//       if (error) throw error;

//       if (data) {
//         const uiTask = {
//           id: data.id,
//           ref: data.ref,
//           title: data.title,
//           description: data.description,
//           assignedTo: data.assigned_to_name,
//           assignedToId: data.assigned_to_id,
//           createdBy: data.created_by_name,
//           createdById: data.created_by_id,
//           priority: data.priority,
//           status: data.status,
//           createdAt: new Date(data.created_at).toISOString().slice(0, 10),
//           dueDate: data.due_date,
//           dueTime: data.due_time,
//           expectedOutcome: data.expected_outcome,
//           relatedProperty: data.related_property,
//           relatedServiceUser: data.related_service_user,
//           attachments: data.attachments || [],
//           comments: data.comments || [],
//           activity: data.activity || [],
//         };

//         onCreate(uiTask);
//         toast.success(`${data.ref || "Task"} created and saved successfully!`);
//         setOpen(false);
//         setAttachedFiles([]);
//         setForm({
//           title: "",
//           description: "",
//           assignedTo: "",
//           priority: "Medium",
//           dueDate: "",
//           dueTime: "12:00",
//           expectedOutcome: "",
//           relatedProperty: "",
//           relatedServiceUser: "",
//         });

//         if (targetStaff?.phone_number) {
//           try {
//             const message = `Regwell

//             Hello ${staffLabel},

//             A new task has been assigned to you.

//             Task:
//             ${data.title}

//             Priority:
//             ${data.priority}

//             Due:
//             ${data.due_date} ${data.due_time ?? ""}

//             Please log in to the system to view the complete task details.`;

//             const response = await fetch("/api/send-sms", {
//               method: "POST",
//               headers: {
//                 "Content-Type": "application/json",
//               },
//               body: JSON.stringify({
//                 phone: targetStaff.phone_number,
//                 message,
//               }),
//             });

//             const result = await response.json();

//             if (!response.ok || !result.success) {
//               console.error("SMS failed:", result.error);
//             }
//           } catch (smsError) {
//             console.error("SMS failed:", smsError);
//           }
//         }
//       }

//     } catch (err) {
//       console.error(err);
//       toast.error(
//         err.message || "File upload or task validation runtime error.",
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogTrigger asChild>
//         <Button>
//           <Plus className="mr-2 h-4 w-4" />
//           New Task
//         </Button>
//       </DialogTrigger>
//       <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
//         <DialogHeader className="mb-4">
//           <DialogTitle>Create Service Desk Task</DialogTitle>
//           <DialogDescription>
//             Assign work to a colleague. This records down into the cloud
//             dashboard system database.
//           </DialogDescription>
//         </DialogHeader>

//         <div className="flex flex-col gap-6 py-2">
//           <div className="space-y-2">
//             <Label>Task title *</Label>
//             <Input
//               value={form.title}
//               onChange={(e) => setForm({ ...form, title: e.target.value })}
//               placeholder="e.g. Replace boiler thermostat — 12 Oak Avenue"
//             />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//             <div className="space-y-2">
//               <Label>Assigned to *</Label>
//               <Select
//                 value={form.assignedTo}
//                 onValueChange={(v) => setForm({ ...form, assignedTo: v })}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select staff member" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {systemUsers.map((s) => (
//                     <SelectItem key={s.id} value={s.id}>
//                       {s.full_name || s.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Priority</Label>
//               <Select
//                 value={form.priority}
//                 onValueChange={(v) => setForm({ ...form, priority: v })}
//               >
//                 <SelectTrigger>
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {["Low", "Medium", "High", "Urgent"].map((p) => (
//                     <SelectItem key={p} value={p}>
//                       {p}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//             <div className="md:col-span-2 space-y-2">
//               <Label>Due date *</Label>
//               <Input
//                 type="date"
//                 value={form.dueDate}
//                 onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
//               />
//             </div>
//             <div className="space-y-2">
//               <Label>Due time</Label>
//               <Input
//                 type="time"
//                 value={form.dueTime}
//                 onChange={(e) => setForm({ ...form, dueTime: e.target.value })}
//               />
//             </div>
//           </div>

//           {/* <div className="space-y-2">
//             <Label>Attachments (optional)</Label>
//             <Input type="file" multiple onChange={handleFileChange} />
//             {attachedFiles.length > 0 && (
//               <div className="mt-2 text-xs text-muted-foreground space-y-1">
//                 <p className="font-semibold">Selected Files:</p>
//                 {attachedFiles.map((f, i) => (
//                   <p key={i} className="flex items-center gap-1"><Paperclip className="h-3 w-3" /> {f.name}</p>
//                 ))}
//               </div>
//             )}
//           </div> */}
//         </div>

//         <DialogFooter className="mt-6 gap-2">
//           <Button variant="ghost" onClick={() => setOpen(false)}>
//             Cancel
//           </Button>
//           <Button onClick={submit} disabled={isSubmitting}>
//             {isSubmitting ? (
//               <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//             ) : null}
//             Create & Save
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// const EditTaskDialog = ({
//   task,
//   open,
//   setOpen,
//   onUpdate,
//   systemUsers,
//   currentUserId,
//   realProperties,
//   realServiceUsers,
// }) => {
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [attachedFiles, setAttachedFiles] = useState([]);
//   const [form, setForm] = useState({
//     title: "",
//     description: "",
//     assignedTo: "",
//     priority: "Medium",
//     status: "New",
//     dueDate: "",
//     dueTime: "12:00",
//     expectedOutcome: "",
//     relatedProperty: "",
//     relatedServiceUser: "",
//   });

//   // Sync state whenever the active task changes
//   useEffect(() => {
//     if (task) {
//       setForm({
//         title: task.title || "",
//         description: task.description || "",
//         assignedTo: task.assignedToId || "",
//         priority: task.priority || "Medium",
//         status: task.status || "New",
//         dueDate: task.dueDate || "",
//         dueTime: task.dueTime || "12:00",
//         expectedOutcome: task.expectedOutcome || "",
//         relatedProperty: task.relatedProperty || "",
//         relatedServiceUser: task.relatedServiceUser || "",
//       });
//       setAttachedFiles([]);
//     }
//   }, [task, open]);

//   const activeModifier = systemUsers.find((u) => u.id === currentUserId);
//   const activeModifierName = activeModifier
//     ? activeModifier.full_name || activeModifier.email
//     : "Unknown User";

//   const handleFileChange = (e) => {
//     if (e.target.files) {
//       setAttachedFiles(Array.from(e.target.files));
//     }
//   };

//   const submit = async () => {
//     if (!form.title.trim()) {
//       toast.error("Task title is required");
//       return;
//     }
//     if (!form.assignedTo) {
//       toast.error("Please assign the task to a staff member");
//       return;
//     }
//     if (!form.dueDate) {
//       toast.error("Please set a due date");
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       const now = new Date();
//       const stamp =
//         now.toISOString().slice(0, 10) + " " + now.toTimeString().slice(0, 5);

//       const targetStaff = systemUsers.find((u) => u.id === form.assignedTo);
//       const staffLabel = targetStaff
//         ? targetStaff.full_name || targetStaff.email
//         : "Unassigned";

//       // Process new file attachments if any were supplied
//       const uploadedAttachments = [...(task.attachments || [])];
//       for (const file of attachedFiles) {
//         const fileParts = file.name.split(".");
//         const fileExt = fileParts.pop();
//         const baseName = fileParts.join(".").replace(/[^a-zA-Z0-9]/g, "_");
//         const uniqueFileName = `${baseName}_${Date.now()}.${fileExt}`;
//         const filePath = `tasks/${uniqueFileName}`;

//         const { data: storageData, error: uploadError } = await supabase.storage
//           .from("task-attachments")
//           .upload(filePath, file);

//         if (uploadError) throw uploadError;

//         const {
//           data: { publicUrl },
//         } = supabase.storage.from("task-attachments").getPublicUrl(filePath);

//         uploadedAttachments.push({
//           name: uniqueFileName,
//           size: file.size,
//           uploadedAt: stamp,
//           storagePath: filePath,
//           url: publicUrl,
//         });
//       }

//       // Generate activity history timeline log entries for structural adjustments
//       const additionalActivities = [];
//       if (form.status !== task.status) {
//         additionalActivities.push({
//           id: "edit_" + Date.now() + "_1",
//           type: "status",
//           by: activeModifierName,
//           at: stamp,
//           detail: `Status updated to ${form.status} during admin modification`,
//         });
//       }
//       if (form.assignedTo !== task.assignedToId) {
//         additionalActivities.push({
//           id: "edit_" + Date.now() + "_2",
//           type: "assigned",
//           by: activeModifierName,
//           at: stamp,
//           detail: `Reassigned to ${staffLabel}`,
//         });
//       }
//       if (additionalActivities.length === 0) {
//         additionalActivities.push({
//           id: "edit_" + Date.now() + "_3",
//           type: "updated",
//           by: activeModifierName,
//           at: stamp,
//           detail: `Task parameters amended by ${activeModifierName}`,
//         });
//       }

//       const dbPayload = {
//         title: form.title.trim(),
//         description: form.description || "",
//         assigned_to_id: form.assignedTo,
//         assigned_to_name: staffLabel,
//         priority: form.priority,
//         status: form.status,
//         due_date: form.dueDate,
//         due_time: form.dueTime,
//         expected_outcome: form.expectedOutcome || "",
//         related_property: form.relatedProperty || null,
//         related_service_user: form.relatedServiceUser || null,
//         attachments: uploadedAttachments,
//         activity: [...(task.activity || []), ...additionalActivities],
//       };

//       const { error } = await supabase
//         .from("tasks")
//         .update(dbPayload)
//         .eq("id", task.id);

//       if (error) throw error;

//       const uiTask = {
//         ...task,
//         title: dbPayload.title,
//         description: dbPayload.description,
//         assignedTo: dbPayload.assigned_to_name,
//         assignedToId: dbPayload.assigned_to_id,
//         priority: dbPayload.priority,
//         status: dbPayload.status,
//         dueDate: dbPayload.due_date,
//         dueTime: dbPayload.due_time,
//         expectedOutcome: dbPayload.expected_outcome,
//         relatedProperty: dbPayload.related_property,
//         relatedServiceUser: dbPayload.related_service_user,
//         attachments: dbPayload.attachments,
//         activity: dbPayload.activity,
//       };

//       onUpdate(uiTask);
//       toast.success(`${task.ref || "Task"} has been modified successfully!`);
//       setOpen(false);
//     } catch (err) {
//       console.error(err);
//       toast.error(err.message || "Failed to update backend records.");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <Dialog open={open} onOpenChange={setOpen}>
//       <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
//         <DialogHeader className="mb-4">
//           <DialogTitle>Edit Task Details — {task?.ref}</DialogTitle>
//           <DialogDescription>
//             Modify task specifications, updates or targets in real-time records.
//           </DialogDescription>
//         </DialogHeader>

//         <div className="flex flex-col gap-6 py-2">
//           <div className="space-y-2">
//             <Label>Task title *</Label>
//             <Input
//               value={form.title}
//               onChange={(e) => setForm({ ...form, title: e.target.value })}
//               placeholder="e.g. Replace boiler thermostat"
//             />
//           </div>

//           <div className="space-y-2">
//             <Label>Description</Label>
//             <Textarea
//               value={form.description}
//               onChange={(e) =>
//                 setForm({ ...form, description: e.target.value })
//               }
//               rows={3}
//               placeholder="What needs to be done?"
//             />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//             <div className="space-y-2">
//               <Label>Assigned to *</Label>
//               <Select
//                 value={form.assignedTo}
//                 onValueChange={(v) => setForm({ ...form, assignedTo: v })}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select staff member" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {systemUsers.map((s) => (
//                     <SelectItem key={s.id} value={s.id}>
//                       {s.full_name || s.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Priority</Label>
//               <Select
//                 value={form.priority}
//                 onValueChange={(v) => setForm({ ...form, priority: v })}
//               >
//                 <SelectTrigger>
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {["Low", "Medium", "High", "Urgent"].map((p) => (
//                     <SelectItem key={p} value={p}>
//                       {p}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Status</Label>
//               <Select
//                 value={form.status}
//                 onValueChange={(v) => setForm({ ...form, status: v })}
//               >
//                 <SelectTrigger>
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {[
//                     "New",
//                     "In Progress",
//                     "Waiting for Information",
//                     "Completed",
//                     "Cancelled",
//                   ].map((s) => (
//                     <SelectItem key={s} value={s}>
//                       {s}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
//             <div className="md:col-span-2 space-y-2">
//               <Label>Due date *</Label>
//               <Input
//                 type="date"
//                 value={form.dueDate}
//                 onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
//               />
//             </div>
//             <div className="space-y-2">
//               <Label>Due time</Label>
//               <Input
//                 type="time"
//                 value={form.dueTime}
//                 onChange={(e) => setForm({ ...form, dueTime: e.target.value })}
//               />
//             </div>
//           </div>

//           <div className="space-y-2">
//             <Label>Expected outcome</Label>
//             <Input
//               value={form.expectedOutcome}
//               onChange={(e) =>
//                 setForm({ ...form, expectedOutcome: e.target.value })
//               }
//               placeholder="How will we know it's done?"
//             />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//             <div className="space-y-2">
//               <Label>Related property (optional)</Label>
//               <Select
//                 value={form.relatedProperty}
//                 onValueChange={(v) => setForm({ ...form, relatedProperty: v })}
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select Property" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {realProperties && realProperties.length > 0 ? (
//                     realProperties.map((p) => {
//                       const displayProperty =
//                         p.name ||
//                         p.address ||
//                         p.property_name ||
//                         `Property ${p.id}`;
//                       return (
//                         <SelectItem key={p.id} value={displayProperty}>
//                           {displayProperty}
//                         </SelectItem>
//                       );
//                     })
//                   ) : (
//                     <SelectItem value="none" disabled>
//                       No properties available
//                     </SelectItem>
//                   )}
//                 </SelectContent>
//               </Select>
//             </div>
//             <div className="space-y-2">
//               <Label>Related service user (optional)</Label>
//               <Select
//                 value={form.relatedServiceUser}
//                 onValueChange={(v) =>
//                   setForm({ ...form, relatedServiceUser: v })
//                 }
//               >
//                 <SelectTrigger>
//                   <SelectValue placeholder="Select Service User" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   {realServiceUsers && realServiceUsers.length > 0 ? (
//                     realServiceUsers.map((su) => {
//                       const fullName =
//                         su.service_user_name || `User ID: ${su.id}`;
//                       return (
//                         <SelectItem key={su.id} value={fullName}>
//                           {fullName}
//                         </SelectItem>
//                       );
//                     })
//                   ) : (
//                     <SelectItem value="none" disabled>
//                       No service users found
//                     </SelectItem>
//                   )}
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <div className="space-y-2">
//             <Label>Add Attachments (optional)</Label>
//             <Input type="file" multiple onChange={handleFileChange} />
//             {task?.attachments?.length > 0 && (
//               <div className="text-xs text-muted-foreground mt-1">
//                 <span className="font-semibold text-foreground/80">
//                   Existing Attachments ({task.attachments.length})
//                 </span>
//               </div>
//             )}
//             {attachedFiles.length > 0 && (
//               <div className="mt-2 text-xs text-muted-foreground space-y-1">
//                 <p className="font-semibold text-foreground/80">
//                   New Files Ready to Upload:
//                 </p>
//                 {attachedFiles.map((f, i) => (
//                   <p key={i} className="flex items-center gap-1">
//                     <Paperclip className="h-3 w-3" /> {f.name}
//                   </p>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>

//         <DialogFooter className="mt-6 gap-2">
//           <Button variant="ghost" onClick={() => setOpen(false)}>
//             Cancel
//           </Button>
//           <Button onClick={submit} disabled={isSubmitting}>
//             {isSubmitting ? (
//               <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//             ) : null}
//             Save Changes
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// };

// const TaskDetail = ({
//   task,
//   open,
//   onOpenChange,
//   onUpdate,
//   systemUsers,
//   currentUserId,
//   onPreviewAttachment,
// }) => {
//   const [note, setNote] = useState("");
//   const [updating, setUpdating] = useState(false);
//   if (!task) return null;

//   const activeUser = systemUsers.find((u) => u.id === currentUserId);
//   const currentStaffName = activeUser
//     ? activeUser.full_name || activeUser.email
//     : "Unknown User";

//   const stamp = () => {
//     const d = new Date();
//     return d.toISOString().slice(0, 10) + " " + d.toTimeString().slice(0, 5);
//   };

//   const saveToDatabase = async (updatedFields) => {
//     setUpdating(true);
//     try {
//       const dbPayload = {
//         status: updatedFields.status,
//         assigned_to_id: updatedFields.assignedToId,
//         assigned_to_name: updatedFields.assignedTo,
//         comments: updatedFields.comments,
//         activity: updatedFields.activity,
//       };

//       const { error } = await supabase
//         .from("tasks")
//         .update(dbPayload)
//         .eq("id", task.id);

//       if (error) throw error;
//       onUpdate(updatedFields);
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to sync structural changes.");
//     } finally {
//       setUpdating(false);
//     }
//   };

//   const setStatus = (s) => {
//     const updated = {
//       ...task,
//       status: s,
//       activity: [
//         ...task.activity,
//         {
//           id: "v" + Date.now(),
//           type: s === "Completed" ? "completed" : "status",
//           by: currentStaffName,
//           at: stamp(),
//           detail: `Status changed to ${s}`,
//         },
//       ],
//     };
//     saveToDatabase(updated);
//     toast.success(`Status updated to ${s}`);
//   };

//   const setNoteComment = () => {
//     if (!note.trim()) return;
//     const updated = {
//       ...task,
//       comments: [
//         ...task.comments,
//         {
//           id: "c" + Date.now(),
//           author: currentStaffName,
//           body: note.trim(),
//           at: stamp(),
//         },
//       ],
//       activity: [
//         ...task.activity,
//         {
//           id: "v" + Date.now(),
//           type: "note",
//           by: currentStaffName,
//           at: stamp(),
//           detail: `${currentStaffName} added a note`,
//         },
//       ],
//     };
//     saveToDatabase(updated);
//     setNote("");
//     toast.success("Note saved to database!");
//   };

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-6 md:p-8 space-y-6">
//         <DialogHeader className="pb-4 border-b border-border/60">
//           <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
//             <div className="space-y-1">
//               <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground font-medium">
//                 <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-foreground/80">
//                   {task.ref}
//                 </span>
//                 <span>·</span>
//                 <span>
//                   Created {task.createdAt} by{" "}
//                   <b className="text-foreground/80 font-semibold">
//                     {task.createdBy}
//                   </b>
//                 </span>
//               </div>
//               <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
//                 {task.title}
//               </DialogTitle>
//             </div>
//             <div className="flex gap-2 self-start shrink-0">
//               <span
//                 className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityStyle[task.priority]}`}
//               >
//                 {task.priority}
//               </span>
//               <span
//                 className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle[task.status]}`}
//               >
//                 {task.status}
//               </span>
//             </div>
//           </div>
//         </DialogHeader>

//         <div className="grid gap-6 md:grid-cols-3 mt-2">
//           <div className="md:col-span-5 space-y-6">
//             <Card className="p-5 shadow-card space-y-4">
//               <div>
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
//                   Description
//                 </p>
//                 <p className="mt-1.5 text-sm text-foreground/90 leading-relaxed">
//                   {task.description || "—"}
//                 </p>
//               </div>
//               {task.expectedOutcome && (
//                 <div className="pt-3 border-t border-border/40">
//                   <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
//                     Expected outcome
//                   </p>
//                   <p className="mt-1.5 text-sm text-foreground/90 leading-relaxed">
//                     {task.expectedOutcome}
//                   </p>
//                 </div>
//               )}
//             </Card>

//             {task.attachments && task.attachments.length > 0 && (
//               <Card className="p-5 shadow-card">
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
//                   <Paperclip className="h-3.5 w-3.5" /> Attachments
//                 </p>
//                 <div className="grid gap-2">
//                   {task.attachments.map((file, idx) => (
//                     <button
//                       key={idx}
//                       type="button"
//                       onClick={() =>
//                         onPreviewAttachment({
//                           name: file.name,
//                           url: file.url,
//                           type: getFileType(file.name),
//                         })
//                       }
//                       // Update 2: Button content simplifies visually to static "View" configuration
//                       className="text-left w-full text-sm bg-muted/40 p-2.5 rounded-lg flex items-center justify-between border border-border/50 hover:bg-muted/80 transition-colors cursor-pointer"
//                     >
//                       <span className="truncate font-medium text-foreground/80 flex items-center gap-1.5">
//                         <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />{" "}
//                         View
//                       </span>
//                       <span className="text-xs text-muted-foreground shrink-0 pl-2">
//                         {file.size
//                           ? `${(file.size / 1024).toFixed(1)} KB`
//                           : "View file"}
//                       </span>
//                     </button>
//                   ))}
//                 </div>
//               </Card>
//             )}

//             <Card className="p-5 shadow-card space-y-4">
//               <div className="flex items-center gap-2 border-b border-border/40 pb-2">
//                 <MessageSquarePlus className="h-4 w-4 text-muted-foreground" />
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
//                   Notes & comments
//                 </p>
//               </div>
//               <div className="space-y-3 max-h-75 overflow-y-auto pr-1">
//                 {task.comments.length === 0 && (
//                   <p className="text-sm text-muted-foreground italic">
//                     No notes yet.
//                   </p>
//                 )}
//                 {task.comments.map((c) => (
//                   <div
//                     key={c.id}
//                     className="rounded-lg border border-border/60 bg-muted/20 p-3.5 space-y-1"
//                   >
//                     <div className="flex items-center justify-between text-xs">
//                       <span className="font-bold text-foreground">
//                         {c.author}
//                       </span>
//                       <span className="text-muted-foreground">{c.at}</span>
//                     </div>
//                     <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
//                       {c.body}
//                     </p>
//                   </div>
//                 ))}
//               </div>
//               <div className="flex gap-2 pt-2">
//                 <Textarea
//                   rows={2}
//                   value={note}
//                   disabled={updating}
//                   onChange={(e) => setNote(e.target.value)}
//                   placeholder="Add an official status update note..."
//                   className="resize-none"
//                 />
//                 <Button
//                   onClick={setNoteComment}
//                   disabled={updating || !note.trim()}
//                   className="self-end h-10 w-10 p-0 shrink-0"
//                 >
//                   <Send className="h-4 w-4" />
//                 </Button>
//               </div>
//             </Card>

//             <Card className="p-5 shadow-card space-y-4">
//               <div className="flex items-center gap-2 border-b border-border/40 pb-2">
//                 <History className="h-4 w-4 text-muted-foreground" />
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
//                   Activity timeline
//                 </p>
//               </div>
//               <ol className="relative border-l border-border/80 ml-2 pl-4 space-y-4">
//                 {task.activity.map((a) => (
//                   <li key={a.id} className="relative">
//                     <span className="absolute -left-5.5 top-1 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background" />
//                     <p className="text-sm font-medium text-foreground">
//                       {a.detail}
//                     </p>
//                     {/* <p className="text-xs text-muted-foreground mt-0.5">{a.by} · {a.at}</p> */}
//                   </li>
//                 ))}
//               </ol>
//             </Card>
//           </div>

//           <div className="space-y-6 md:col-span-5">
//             <Card className="p-5 shadow-card space-y-4">
//               <div>
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
//                   Status
//                 </p>
//                 <Select
//                   value={task.status}
//                   disabled={updating}
//                   onValueChange={(v) => setStatus(v)}
//                 >
//                   <SelectTrigger className="mt-2 w-full">
//                     <SelectValue />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {[
//                       "New",
//                       "In Progress",
//                       "Waiting for Information",
//                       "Completed",
//                       "Cancelled",
//                     ].map((s) => (
//                       <SelectItem key={s} value={s}>
//                         {s}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>
//               <Separator />
//               <div>
//                 <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
//                   Assigned to
//                 </p>
//                 <Select value={task.assignedToId || "none"} disabled={true}>
//                   <SelectTrigger className="mt-2 w-full opacity-90 border-dashed">
//                     <SelectValue
//                       placeholder={task.assignedTo || "Unassigned"}
//                     />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value={task.assignedToId || "none"}>
//                       {task.assignedTo || "Unassigned"}
//                     </SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//               <Separator />
//               <div className="space-y-3 text-sm pt-1">
//                 <div className="flex items-start justify-between gap-2">
//                   <span className="text-muted-foreground font-medium">Due</span>
//                   <span className="font-semibold text-right text-foreground">
//                     {task.dueDate} {task.dueTime ? `at ${task.dueTime}` : ""}
//                   </span>
//                 </div>
//                 <div className="flex items-center justify-between gap-2">
//                   <span className="text-muted-foreground font-medium">
//                     Created
//                   </span>
//                   <span className="font-semibold text-foreground">
//                     {task.createdAt}
//                   </span>
//                 </div>
//                 {task.relatedProperty && (
//                   <div className="flex items-start justify-between gap-4 pt-2 border-t border-border/30">
//                     <span className="text-muted-foreground font-medium flex items-center gap-1">
//                       <Building2 className="h-3.5 w-3.5" />
//                       Property
//                     </span>
//                     <span className="text-right text-xs font-semibold text-foreground/90 max-w-35 truncate">
//                       {task.relatedProperty}
//                     </span>
//                   </div>
//                 )}
//                 {task.relatedServiceUser && (
//                   <div className="flex items-start justify-between gap-4">
//                     <span className="text-muted-foreground font-medium flex items-center gap-1">
//                       <UserCircle className="h-3.5 w-3.5" />
//                       User
//                     </span>
//                     <span className="text-xs text-right font-semibold text-foreground/90 max-w-35 truncate">
//                       {task.relatedServiceUser}
//                     </span>
//                   </div>
//                 )}
//               </div>
//             </Card>
//           </div>
//         </div>
//       </DialogContent>
//     </Dialog>
//   );
// };

// const TaskTable = ({ tasks, onOpen, onEditClick, userRole, onDeleteTask }) => {
//   const isAuthorized = userRole === "admin" || userRole === "cys_admin";

//   return (
//     <Card className="overflow-hidden shadow-card">
//       <Table>
//         <TableHeader>
//           <TableRow>
//             <TableHead>Ref</TableHead>
//             <TableHead>Task</TableHead>
//             <TableHead className="hidden sm:table-cell">Assigned</TableHead>
//             <TableHead>Priority</TableHead>
//             <TableHead className="hidden md:table-cell">Due</TableHead>
//             <TableHead>Status</TableHead>
//             {isAuthorized && (
//               <TableHead className="text-right">Actions</TableHead>
//             )}
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {tasks.length === 0 && (
//             <TableRow>
//               <TableCell
//                 colSpan={isAuthorized ? 7 : 6}
//                 className="py-10 text-center text-sm text-muted-foreground"
//               >
//                 No tasks match your filters.
//               </TableCell>
//             </TableRow>
//           )}
//           {tasks.map((t) => {
//             const overdue = isOverdue(t);
//             return (
//               <TableRow
//                 key={t.id}
//                 className="cursor-pointer hover:bg-accent/30"
//                 onClick={() => onOpen(t)}
//               >
//                 <TableCell className="font-mono text-xs text-muted-foreground">
//                   {t.ref}
//                 </TableCell>
//                 <TableCell className="max-w-70 font-medium text-foreground">
//                   <div className="flex items-center gap-2">
//                     {overdue && (
//                       <Flame className="h-3.5 w-3.5 text-destructive" />
//                     )}
//                     <span className="truncate">{t.title}</span>
//                   </div>
//                 </TableCell>
//                 <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
//                   {t.assignedTo}
//                 </TableCell>
//                 <TableCell>
//                   <span
//                     className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${priorityStyle[t.priority]}`}
//                   >
//                     {t.priority}
//                   </span>
//                 </TableCell>
//                 <TableCell
//                   className={`hidden md:table-cell text-sm ${overdue ? "text-destructive font-semibold" : "text-muted-foreground"}`}
//                 >
//                   {t.dueDate} {t.dueTime ? `@ ${t.dueTime}` : ""}
//                 </TableCell>
//                 {/* <TableCell>
//                   <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle[t.status]}`}>{t.status}</span>
//                 </TableCell> */}
//                 <TableCell>
//                   <span
//                     className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
//                       overdue
//                         ? "bg-destructive/15 text-destructive border-destructive/30" // Red styling for Overdue
//                         : statusStyle[t.status]
//                     }`}
//                   >
//                     {overdue ? "Overdue" : t.status}
//                   </span>
//                 </TableCell>
//                 {isAuthorized && (
//                   <TableCell
//                     className="text-right"
//                     onClick={(e) => e.stopPropagation()}
//                   >
//                     <div className="flex items-center justify-end gap-1.5">
//                       <Button
//                         variant="ghost"
//                         size="icon"
//                         className="h-7 w-7 text-muted-foreground hover:text-foreground"
//                         onClick={() => onEditClick(t)} // Updated to trigger edit dialog state
//                       >
//                         <Edit2 className="h-3.5 w-3.5" />
//                       </Button>
//                       <Button
//                         variant="ghost"
//                         size="icon"
//                         className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
//                         onClick={() => onDeleteTask(t)}
//                       >
//                         <Trash2 className="h-3.5 w-3.5" />
//                       </Button>
//                     </div>
//                   </TableCell>
//                 )}
//               </TableRow>
//             );
//           })}
//         </TableBody>
//       </Table>
//     </Card>
//   );
// };

// const ServiceDeskPage = () => {
//   const [tasks, setTasks] = useState([]);
//   const [tab, setTab] = useState("dashboard");
//   const [search, setSearch] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [priorityFilter, setPriorityFilter] = useState("all");
//   const [assigneeFilter, setAssigneeFilter] = useState("all");
//   const [sortDue, setSortDue] = useState("asc");
//   const [active, setActive] = useState(null);
//   const [detailOpen, setDetailOpen] = useState(false);
//   const [activePreview, setActivePreview] = useState(null);

//   const [users, setUsers] = useState([]);
//   const [properties, setProperties] = useState([]);
//   const [serviceUsers, setServiceUsers] = useState([]);
//   const [currentUserId, setCurrentUserId] = useState(null);
//   const [currentUserRole, setCurrentUserRole] = useState(null);
//   const [loading, setLoading] = useState(true);

//   // Add these next to your existing active/detail state lines:
//   const [editActive, setEditActive] = useState(null);
//   const [editOpen, setEditOpen] = useState(false);

//   useEffect(() => {
//     async function initPageData() {
//       try {
//         const {
//           data: { user },
//         } = await supabase.auth.getUser();
//         if (user) {
//           setCurrentUserId(user.id);
//           const { data: profile, error } = await supabase
//             .from("profiles")
//             .select("role")
//             .eq("id", user.id)
//             .single();

//           if (!error && profile) {
//             setCurrentUserRole(profile.role);
//           }
//         }

//         const { data: profilesData } = await supabase
//           .from("profiles")
//           .select("*")
//           .order("created_at", { ascending: false });
//         if (profilesData) setUsers(profilesData);

//         const { data: propertyData } = await supabase
//           .from("properties")
//           .select("*");
//         if (propertyData) setProperties(propertyData);

//         const { data: serviceUserData } = await supabase
//           .from("service_user_intake")
//           .select("*");
//         if (serviceUserData) setServiceUsers(serviceUserData);

//         const { data: dbTasks, error: taskError } = await supabase
//           .from("tasks")
//           .select("*")
//           .order("created_at", { ascending: false });

//         if (!taskError && dbTasks) {
//           const mappedTasks = dbTasks.map((t) => ({
//             id: t.id,
//             ref: t.ref,
//             title: t.title,
//             description: t.description,
//             assignedTo: t.assigned_to_name,
//             assignedToId: t.assigned_to_id,
//             createdBy: t.created_by_name,
//             createdById: t.created_by_id,
//             priority: t.priority,
//             status: t.status,
//             createdAt: new Date(t.created_at).toISOString().slice(0, 10),
//             dueDate: t.due_date,
//             dueTime: t.due_time,
//             expectedOutcome: t.expected_outcome,
//             relatedProperty: t.related_property,
//             relatedServiceUser: t.related_service_user,
//             attachments: t.attachments || [],
//             comments: t.comments || [],
//             activity: t.activity || [],
//           }));
//           setTasks(mappedTasks);
//         }
//       } catch (error) {
//         console.error("Data integration error:", error);
//       } finally {
//         setLoading(false);
//       }
//     }

//     initPageData();
//   }, []);

//   const openTask = (t) => {
//     setActive(t);
//     setDetailOpen(true);
//   };
//   const upsertTask = (t) => {
//     setTasks((prev) => prev.map((x) => (x.id === t.id ? t : x)));
//     setActive(t);
//   };
//   const createTask = (t) => setTasks((prev) => [t, ...prev]);

//   const handleEditClick = (t) => {
//     setEditActive(t);
//     setEditOpen(true);
//   };

//   const handleDeleteTask = async (targetTask) => {
//     const confirmation = window.confirm(
//       `Are you sure you want to permanently delete task ${targetTask.ref}? This will delete all linked storage files layout assets.`,
//     );
//     if (!confirmation) return;

//     try {
//       if (targetTask.attachments && targetTask.attachments.length > 0) {
//         const filePaths = targetTask.attachments
//           .map((file) => file.storagePath)
//           .filter(Boolean);

//         if (filePaths.length > 0) {
//           const { error: storageError } = await supabase.storage
//             .from("task-attachments")
//             .remove(filePaths);

//           if (storageError) {
//             console.error("Storage clean failed:", storageError);
//           }
//         }
//       }

//       const { error: dbError } = await supabase
//         .from("tasks")
//         .delete()
//         .eq("id", targetTask.id);

//       if (dbError) throw dbError;

//       setTasks((prev) => prev.filter((item) => item.id !== targetTask.id));
//       toast.success(
//         `Task ${targetTask.ref} and all linked assets removed from database.`,
//       );
//     } catch (err) {
//       console.error(err);
//       toast.error(err.message || "Failed to remove task transactions.");
//     }
//   };

//   const filtered = useMemo(() => {
//     let list = tasks.filter((t) => {
//       if (
//         search &&
//         !`${t.ref} ${t.title} ${t.assignedTo}`
//           .toLowerCase()
//           .includes(search.toLowerCase())
//       )
//         return false;
//       if (statusFilter !== "all" && t.status !== statusFilter) return false;
//       if (priorityFilter !== "all" && t.priority !== priorityFilter)
//         return false;
//       if (assigneeFilter !== "all" && t.assignedTo !== assigneeFilter)
//         return false;
//       return true;
//     });
//     list = [...list].sort((a, b) => {
//       const av = new Date(a.dueDate).getTime();
//       const bv = new Date(b.dueDate).getTime();
//       return sortDue === "asc" ? av - bv : bv - av;
//     });
//     return list;
//   }, [tasks, search, statusFilter, priorityFilter, assigneeFilter, sortDue]);

//   const open = tasks.filter(
//     (t) => t.status !== "Completed" && t.status !== "Cancelled",
//   );
//   const completed = tasks.filter((t) => t.status === "Completed");
//   const mine = tasks.filter((t) => t.assignedToId === currentUserId);
//   const overdue = tasks.filter(isOverdue);
//   const highPriority = open.filter(
//     (t) => t.priority === "High" || t.priority === "Urgent",
//   );

//   const completedThisWeek = completed.filter((t) => {
//     const last = t.activity[t.activity.length - 1];
//     if (!last) return false;
//     const d = new Date(last.at.slice(0, 10));
//     const week = new Date();
//     week.setDate(week.getDate() - 7);
//     return d >= week;
//   }).length;

//   const currentProfile = users.find((u) => u.id === currentUserId);
//   const activeStaffNameHint = currentProfile
//     ? currentProfile.full_name || currentProfile.email
//     : "My account";

//   useEffect(() => {
//     const interval = setInterval(() => {
//       // This forces a component re-render to recalculate `isOverdue(t)` dynamically in useMemo
//       setTasks((prev) => [...prev]);
//     }, 60000); // 1 minute intervals

//     return () => clearInterval(interval);
//   }, []);

//   if (loading) {
//     return (
//       <div className="flex h-[60vh] w-full items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
//       </div>
//     );
//   }

//   return (
//     <div className="p-10">
//       <PageBanner
//         title="Live Maintenance Tracker"
//         subtitle="Assign tasks, track progress, hit deadlines"
//         category="operations"
//       />

//       <motion.div
//         variants={container}
//         initial="hidden"
//         animate="show"
//         className="space-y-6"
//       >
//         <motion.div
//           variants={item}
//           className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
//         >
//           <div>
//             <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
//               <Headphones className="h-6 w-6" />
//               Service Desk
//             </h1>
//             <p className="text-sm text-muted-foreground">
//               Internal task management for staff
//             </p>
//           </div>
//           <NewTaskDialog
//             onCreate={createTask}
//             userRole={currentUserRole}
//             systemUsers={users}
//             currentUserId={currentUserId}
//             realProperties={properties}
//             realServiceUsers={serviceUsers}
//           />
//         </motion.div>

//         <Tabs value={tab} onValueChange={setTab}>
//           <TabsList className="glass">
//             <TabsTrigger value="dashboard">All Tasks</TabsTrigger>
//             <TabsTrigger value="open">
//               Open Tasks{" "}
//               <Badge variant="outline" className="ml-2">
//                 {open.length}
//               </Badge>
//             </TabsTrigger>
//             <TabsTrigger value="mine">
//               My Tasks{" "}
//               <Badge variant="outline" className="ml-2">
//                 {mine.length}
//               </Badge>
//             </TabsTrigger>
//             <TabsTrigger value="completed">
//               Completed{" "}
//               <Badge variant="outline" className="ml-2">
//                 {completed.length}
//               </Badge>
//             </TabsTrigger>
//           </TabsList>

//           <TabsContent value="dashboard" className="space-y-6">
//             <motion.div
//               variants={container}
//               initial="hidden"
//               animate="show"
//               className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
//             >
//               <KpiCard
//                 icon={Clock}
//                 label="Total open"
//                 value={open.length}
//                 hint="Across all staff"
//                 accent="hsl(210 90% 60%)"
//               />
//               <KpiCard
//                 icon={AlertTriangle}
//                 label="High priority"
//                 value={highPriority.length}
//                 hint="High & Urgent"
//                 accent="hsl(35 95% 55%)"
//               />
//               <KpiCard
//                 icon={Flame}
//                 label="Overdue"
//                 value={overdue.length}
//                 hint="Past due date"
//                 accent="hsl(0 85% 55%)"
//               />
//               <KpiCard
//                 icon={CheckCircle2}
//                 label="Completed this week"
//                 value={completedThisWeek}
//                 hint="Last 7 days"
//                 accent="hsl(140 60% 50%)"
//               />
//               <KpiCard
//                 icon={User2}
//                 label="Assigned to me"
//                 value={mine.length}
//                 hint={activeStaffNameHint}
//                 accent="hsl(54 100% 65%)"
//               />
//             </motion.div>

//             <motion.div variants={item}>
//               <Card className="p-4 shadow-card">
//                 <div className="mb-3 flex items-center justify-between">
//                   <p className="text-sm font-semibold text-foreground">
//                     Upcoming & overdue
//                   </p>
//                   <Button
//                     variant="ghost"
//                     size="sm"
//                     onClick={() => setTab("open")}
//                   >
//                     View all open
//                   </Button>
//                 </div>
//                 <TaskTable
//                   tasks={[
//                     ...overdue,
//                     ...open.filter((t) => !overdue.includes(t)),
//                   ].slice(0, 6)}
//                   onOpen={openTask}
//                   onEditClick={handleEditClick}
//                   userRole={currentUserRole}
//                   onDeleteTask={handleDeleteTask}
//                 />
//               </Card>
//             </motion.div>
//           </TabsContent>

//           <TabsContent value="open" className="space-y-4">
//             <motion.div
//               variants={item}
//               className="flex flex-col gap-3 sm:flex-row sm:flex-wrap"
//             >
//               <div className="relative flex-1 min-w-50">
//                 <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//                 <Input
//                   placeholder="Search tasks, ref, assignee..."
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   className="pl-9"
//                 />
//               </div>
//               <Select value={statusFilter} onValueChange={setStatusFilter}>
//                 <SelectTrigger className="w-full sm:w-42.5">
//                   <Filter className="mr-2 h-4 w-4" />
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All statuses</SelectItem>
//                   {[
//                     "New",
//                     "In Progress",
//                     "Waiting for Information",
//                     "Completed",
//                     "Cancelled",
//                   ].map((s) => (
//                     <SelectItem key={s} value={s}>
//                       {s}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               <Select value={priorityFilter} onValueChange={setPriorityFilter}>
//                 <SelectTrigger className="w-full sm:w-37.5">
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All priorities</SelectItem>
//                   {["Low", "Medium", "High", "Urgent"].map((p) => (
//                     <SelectItem key={p} value={p}>
//                       {p}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
//                 <SelectTrigger className="w-full sm:w-45">
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All staff</SelectItem>
//                   {users.map((s) => (
//                     <SelectItem key={s.id} value={s.full_name || s.email}>
//                       {s.full_name || s.email}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//               <Select value={sortDue} onValueChange={(v) => setSortDue(v)}>
//                 <SelectTrigger className="w-full sm:w-42.5">
//                   <CalendarClock className="mr-2 h-4 w-4" />
//                   <SelectValue />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="asc">Due date ↑</SelectItem>
//                   <SelectItem value="desc">Due date ↓</SelectItem>
//                 </SelectContent>
//               </Select>
//             </motion.div>
//             <motion.div variants={item}>
//               <TaskTable
//                 tasks={filtered.filter(
//                   (t) => t.status !== "Completed" && t.status !== "Cancelled",
//                 )}
//                 onOpen={openTask}
//                 onEditClick={handleEditClick}
//                 userRole={currentUserRole}
//                 onDeleteTask={handleDeleteTask}
//               />
//             </motion.div>
//           </TabsContent>

//           <TabsContent value="mine" className="space-y-4">
//             <motion.div variants={item}>
//               <TaskTable
//                 tasks={tasks
//                   .filter((t) => t.assignedToId === currentUserId)
//                   .sort(
//                     (a, b) =>
//                       (priorityRank[b.priority] || 0) -
//                       (priorityRank[a.priority] || 0),
//                   )}
//                 onOpen={openTask}
//                 onEditClick={handleEditClick}
//                 userRole={currentUserRole}
//                 onDeleteTask={handleDeleteTask}
//               />
//             </motion.div>
//           </TabsContent>

//           <TabsContent value="completed" className="space-y-4">
//             <motion.div variants={item}>
//               <TaskTable
//                 tasks={completed}
//                 onOpen={openTask}
//                 userRole={currentUserRole}
//                 onEditClick={handleEditClick}
//                 onDeleteTask={handleDeleteTask}
//               />
//             </motion.div>
//           </TabsContent>
//         </Tabs>
//       </motion.div>

//       <TaskDetail
//         task={active}
//         open={detailOpen}
//         onOpenChange={setDetailOpen}
//         onUpdate={upsertTask}
//         systemUsers={users}
//         currentUserId={currentUserId}
//         onPreviewAttachment={(previewObj) => setActivePreview(previewObj)}
//       />

//       <EditTaskDialog
//         task={editActive}
//         open={editOpen}
//         setOpen={setEditOpen}
//         onUpdate={upsertTask}
//         systemUsers={users}
//         currentUserId={currentUserId}
//         realProperties={properties}
//         realServiceUsers={serviceUsers}
//       />

//       {/* Document View Preview Modal Markup */}
//       {/* Update 3: Explicit fixed stack ordering layout ensures active preview context covers task detail dashboard completely */}
//       {activePreview && (
//         <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
//           <div className="bg-white border border-black rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
//             {/* Modal Header */}
//             <div className="flex justify-between items-center px-6 py-4 border-b border-black/5 bg-white">
//               <div className="overflow-hidden mr-4">
//                 <span className="text-[10px] font-black uppercase text-black/40 tracking-widest block">
//                   Document Preview
//                 </span>
//                 {/* Update 2: Replaced technical file.name layout token reference with simplified "View Asset" */}
//                 <h3 className="text-sm font-bold text-black truncate">
//                   View Asset
//                 </h3>
//               </div>
//               <div className="flex items-center gap-2 shrink-0">
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   onClick={() => setActivePreview(null)}
//                   className="h-9 w-9 text-black hover:bg-black/5 rounded-full"
//                 >
//                   <X size={18} />
//                 </Button>
//               </div>
//             </div>

//             {/* Modal View Box */}
//             <div className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center min-h-75">
//               {activePreview.type === "image" && (
//                 <img
//                   src={activePreview.url}
//                   alt="Asset Preview"
//                   className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-sm"
//                 />
//               )}

//               {activePreview.type === "video" && (
//                 <video
//                   src={activePreview.url}
//                   controls
//                   className="w-full max-h-[65vh] bg-black rounded-lg shadow-sm"
//                   autoPlay
//                 />
//               )}

//               {activePreview.type === "pdf" && (
//                 <iframe
//                   src={`${activePreview.url}#toolbar=0`}
//                   className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
//                   title="PDF Preview"
//                 />
//               )}

//               {/* Native Embedded Frame for Office Files (.docx, .doc, .xlsx, .xls) */}
//               {["docx", "xlsx"].includes(activePreview.type) && (
//                 <iframe
//                   src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activePreview.url)}`}
//                   className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
//                   title="Office Document Framework Viewer"
//                 />
//               )}

//               {/* Unrecognized Fallback Display */}
//               {["other", "unknown"].includes(activePreview.type) && (
//                 <div className="p-8 text-center max-w-sm space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
//                   <div className="w-16 h-16 bg-black/5 border border-black/10 rounded-2xl flex items-center justify-center mx-auto">
//                     <FileText size={32} className="text-black/60" />
//                   </div>
//                   <div>
//                     <h4 className="text-sm font-bold text-black uppercase tracking-tight">
//                       Preview Restricted
//                     </h4>
//                     <p className="text-xs text-black/60 mt-1 leading-normal">
//                       This type of asset file cannot be natively rendered
//                       inline. Please download it to view content.
//                     </p>
//                   </div>
//                   <Button
//                     onClick={() => window.open(activePreview.url, "_blank")}
//                     className="bg-black text-white hover:bg-black/80 rounded-xl text-xs font-bold w-full"
//                   >
//                     <Download size={14} className="mr-2" /> Download File
//                   </Button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ServiceDeskPage;





"use client";

import React, { useMemo, useState, useEffect } from "react";
import PageBanner from "@/components/dashboard/PageBanner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { motion } from "framer-motion";
import {
  Headphones,
  Plus,
  Search,
  Filter,
  Clock,
  AlertTriangle,
  CheckCircle2,
  User2,
  Flame,
  CalendarClock,
  Paperclip,
  MessageSquarePlus,
  History,
  Building2,
  UserCircle,
  Send,
  Loader2,
  Edit2,
  Trash2,
  ExternalLink,
  X,
  FileText,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import { priorityRank } from "@/components/ServiceDeskData";
import { supabase } from "@/lib/supabase";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const priorityStyle = {
  Low: "bg-muted text-muted-foreground border-border",
  Medium: "bg-info/10 text-info border-info/20",
  High: "bg-warning/10 text-warning border-warning/20",
  Urgent: "bg-destructive/15 text-destructive border-destructive/30",
};

const statusStyle = {
  New: "bg-info/10 text-info border-info/20",
  "In Progress": "bg-warning/10 text-warning border-warning/20",
  "Waiting for Information": "bg-accent text-accent-foreground border-accent",
  Completed: "bg-primary/10 text-primary border-primary/20",
  Cancelled: "bg-muted text-muted-foreground border-border",
};

const isOverdue = (t) => {
  if (t.status === "Completed" || t.status === "Cancelled") return false;
  if (!t.dueDate) return false;

  // Combine date and time strings (defaulting to midnight if no time is provided)
  const timeString = t.dueTime ? t.dueTime : "00:00";
  const dueDateTime = new Date(`${t.dueDate}T${timeString}`);

  return dueDateTime < new Date();
};

// Helper function to resolve preview type via file extension
const getFileType = (fileName) => {
  if (!fileName) return "unknown";
  const ext = fileName.split(".").pop().toLowerCase();
  if (["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext))
    return "image";
  if (["mp4", "webm", "ogg", "mov"].includes(ext)) return "video";
  if (ext === "pdf") return "pdf";
  if (["docx", "doc"].includes(ext)) return "docx";
  if (["xlsx", "xls"].includes(ext)) return "xlsx";
  return "other";
};

const KpiCard = ({ icon: Icon, label, value, hint, accent }) => (
  <motion.div variants={item}>
    <Card className="tilt-card relative overflow-hidden p-5 shadow-card">
      <div
        className="absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-20 blur-2xl"
        style={{ background: accent }}
      />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
          {hint && (
            <p className="mt-1 text-xs text-muted-foreground truncate max-w-40">
              {hint}
            </p>
          )}
        </div>
        <div className="rounded-xl bg-foreground/5 p-2.5">
          <Icon className="h-5 w-5 text-foreground" />
        </div>
      </div>
    </Card>
  </motion.div>
);

const NewTaskDialog = ({
  onCreate,
  userRole,
  systemUsers,
  currentUserId,
  realProperties,
  realServiceUsers,
}) => {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    dueDate: "",
    dueTime: "12:00",
    expectedOutcome: "",
    relatedProperty: "",
    relatedServiceUser: "",
  });

  // Updated to allow admin, cys_admin, and private_office to create tasks
  const canCreateTask = ["admin", "cys_admin", "private_office"].includes(userRole);
  if (!canCreateTask) return null;

  const activeCreator = systemUsers.find((u) => u.id === currentUserId);
  const activeCreatorName = activeCreator
    ? activeCreator.full_name || activeCreator.email
    : "Unknown User";

  const handleFileChange = (e) => {
    if (e.target.files) {
      setAttachedFiles(Array.from(e.target.files));
    }
  };

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("Task title is required");
      return;
    }
    if (!form.assignedTo) {
      toast.error("Please assign the task to a staff member");
      return;
    }
    if (!form.dueDate) {
      toast.error("Please set a due date");
      return;
    }

    setIsSubmitting(true);
    try {
      const now = new Date();
      const stamp =
        now.toISOString().slice(0, 10) + " " + now.toTimeString().slice(0, 5);

      const targetStaff = systemUsers.find((u) => u.id === form.assignedTo);
      const staffLabel = targetStaff
        ? targetStaff.full_name || targetStaff.email
        : "Unassigned";

      const uploadedAttachments = [];
      for (const file of attachedFiles) {
        const fileParts = file.name.split(".");
        const fileExt = fileParts.pop();
        const baseName = fileParts.join(".").replace(/[^a-zA-Z0-9]/g, "_");
        const uniqueFileName = `${baseName}_${Date.now()}.${fileExt}`;
        const filePath = `tasks/${uniqueFileName}`;

        const { data: storageData, error: uploadError } = await supabase.storage
          .from("task-attachments")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("task-attachments").getPublicUrl(filePath);

        uploadedAttachments.push({
          name: uniqueFileName,
          size: file.size,
          uploadedAt: stamp,
          storagePath: filePath,
          url: publicUrl,
        });
      }

      const dbPayload = {
        title: form.title.trim(),
        description: form.description || "",
        assigned_to_id: form.assignedTo,
        assigned_to_name: staffLabel,
        created_by_name: activeCreatorName,
        created_by_id: currentUserId,
        priority: form.priority,
        status: "New",
        due_date: form.dueDate,
        due_time: form.dueTime,
        expected_outcome: form.expectedOutcome || "",
        related_property: form.relatedProperty || null,
        related_service_user: form.relatedServiceUser || null,
        attachments: uploadedAttachments,
        comments: [],
        activity: [
          {
            id: "v1",
            type: "created",
            by: activeCreatorName,
            at: stamp,
            detail: `Task created by ${activeCreatorName}`,
          },
          {
            id: "v2",
            type: "assigned",
            by: activeCreatorName,
            at: stamp,
            detail: `Assigned to ${staffLabel}`,
          },
        ],
      };

      const { data, error } = await supabase
        .from("tasks")
        .insert([dbPayload])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const uiTask = {
          id: data.id,
          ref: data.ref,
          title: data.title,
          description: data.description,
          assignedTo: data.assigned_to_name,
          assignedToId: data.assigned_to_id,
          createdBy: data.created_by_name,
          createdById: data.created_by_id,
          priority: data.priority,
          status: data.status,
          createdAt: new Date(data.created_at).toISOString().slice(0, 10),
          dueDate: data.due_date,
          dueTime: data.due_time,
          expectedOutcome: data.expected_outcome,
          relatedProperty: data.related_property,
          relatedServiceUser: data.related_service_user,
          attachments: data.attachments || [],
          comments: data.comments || [],
          activity: data.activity || [],
        };

        onCreate(uiTask);
        toast.success(`${data.ref || "Task"} created and saved successfully!`);
        setOpen(false);
        setAttachedFiles([]);
        setForm({
          title: "",
          description: "",
          assignedTo: "",
          priority: "Medium",
          dueDate: "",
          dueTime: "12:00",
          expectedOutcome: "",
          relatedProperty: "",
          relatedServiceUser: "",
        });

        if (targetStaff?.phone_number) {
          try {
            const message = `Regwell

            Hello ${staffLabel},

            A new task has been assigned to you.

            Task:
            ${data.title}

            Priority:
            ${data.priority}

            Due:
            ${data.due_date} ${data.due_time ?? ""}

            Please log in to the system to view the complete task details.`;

            const response = await fetch("/api/send-sms", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                phone: targetStaff.phone_number,
                message,
              }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
              console.error("SMS failed:", result.error);
            }
          } catch (smsError) {
            console.error("SMS failed:", smsError);
          }
        }
      }

    } catch (err) {
      console.error(err);
      toast.error(
        err.message || "File upload or task validation runtime error.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          New Task
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
        <DialogHeader className="mb-4">
          <DialogTitle>Create Live Maintenance Tracker</DialogTitle>
          <DialogDescription>
            Assign work to a colleague. This records down into the cloud
            dashboard system database.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 py-2">
          <div className="space-y-2">
            <Label>Task title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Replace boiler thermostat — 12 Oak Avenue"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label>Assigned to *</Label>
              <Select
                value={form.assignedTo}
                onValueChange={(v) => setForm({ ...form, assignedTo: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select staff member" />
                </SelectTrigger>
                <SelectContent>
                  {systemUsers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.full_name || s.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm({ ...form, priority: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Low", "Medium", "High", "Urgent"].map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-2">
              <Label>Due date *</Label>
              <Input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Due time</Label>
              <Input
                type="time"
                value={form.dueTime}
                onChange={(e) => setForm({ ...form, dueTime: e.target.value })}
              />
            </div>
          </div>
        </div>

        <DialogFooter className="mt-6 gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Create & Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const EditTaskDialog = ({
  task,
  open,
  setOpen,
  onUpdate,
  systemUsers,
  currentUserId,
  realProperties,
  realServiceUsers,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    status: "New",
    dueDate: "",
    dueTime: "12:00",
    expectedOutcome: "",
    relatedProperty: "",
    relatedServiceUser: "",
  });

  // Sync state whenever the active task changes
  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || "",
        description: task.description || "",
        assignedTo: task.assignedToId || "",
        priority: task.priority || "Medium",
        status: task.status || "New",
        dueDate: task.dueDate || "",
        dueTime: task.dueTime || "12:00",
        expectedOutcome: task.expectedOutcome || "",
        relatedProperty: task.relatedProperty || "",
        relatedServiceUser: task.relatedServiceUser || "",
      });
      setAttachedFiles([]);
    }
  }, [task, open]);

  const activeModifier = systemUsers.find((u) => u.id === currentUserId);
  const activeModifierName = activeModifier
    ? activeModifier.full_name || activeModifier.email
    : "Unknown User";

  const handleFileChange = (e) => {
    if (e.target.files) {
      setAttachedFiles(Array.from(e.target.files));
    }
  };

  const submit = async () => {
    if (!form.title.trim()) {
      toast.error("Task title is required");
      return;
    }
    if (!form.assignedTo) {
      toast.error("Please assign the task to a staff member");
      return;
    }
    if (!form.dueDate) {
      toast.error("Please set a due date");
      return;
    }

    setIsSubmitting(true);
    try {
      const now = new Date();
      const stamp =
        now.toISOString().slice(0, 10) + " " + now.toTimeString().slice(0, 5);

      const targetStaff = systemUsers.find((u) => u.id === form.assignedTo);
      const staffLabel = targetStaff
        ? targetStaff.full_name || targetStaff.email
        : "Unassigned";

      // Process new file attachments if any were supplied
      const uploadedAttachments = [...(task.attachments || [])];
      for (const file of attachedFiles) {
        const fileParts = file.name.split(".");
        const fileExt = fileParts.pop();
        const baseName = fileParts.join(".").replace(/[^a-zA-Z0-9]/g, "_");
        const uniqueFileName = `${baseName}_${Date.now()}.${fileExt}`;
        const filePath = `tasks/${uniqueFileName}`;

        const { data: storageData, error: uploadError } = await supabase.storage
          .from("task-attachments")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const {
          data: { publicUrl },
        } = supabase.storage.from("task-attachments").getPublicUrl(filePath);

        uploadedAttachments.push({
          name: uniqueFileName,
          size: file.size,
          uploadedAt: stamp,
          storagePath: filePath,
          url: publicUrl,
        });
      }

      // Generate activity history timeline log entries for structural adjustments
      const additionalActivities = [];
      if (form.status !== task.status) {
        additionalActivities.push({
          id: "edit_" + Date.now() + "_1",
          type: "status",
          by: activeModifierName,
          at: stamp,
          detail: `Status updated to ${form.status} during admin modification`,
        });
      }
      if (form.assignedTo !== task.assignedToId) {
        additionalActivities.push({
          id: "edit_" + Date.now() + "_2",
          type: "assigned",
          by: activeModifierName,
          at: stamp,
          detail: `Reassigned to ${staffLabel}`,
        });
      }
      if (additionalActivities.length === 0) {
        additionalActivities.push({
          id: "edit_" + Date.now() + "_3",
          type: "updated",
          by: activeModifierName,
          at: stamp,
          detail: `Task parameters amended by ${activeModifierName}`,
        });
      }

      const dbPayload = {
        title: form.title.trim(),
        description: form.description || "",
        assigned_to_id: form.assignedTo,
        assigned_to_name: staffLabel,
        priority: form.priority,
        status: form.status,
        due_date: form.dueDate,
        due_time: form.dueTime,
        expected_outcome: form.expectedOutcome || "",
        related_property: form.relatedProperty || null,
        related_service_user: form.relatedServiceUser || null,
        attachments: uploadedAttachments,
        activity: [...(task.activity || []), ...additionalActivities],
      };

      const { error } = await supabase
        .from("tasks")
        .update(dbPayload)
        .eq("id", task.id);

      if (error) throw error;

      const uiTask = {
        ...task,
        title: dbPayload.title,
        description: dbPayload.description,
        assignedTo: dbPayload.assigned_to_name,
        assignedToId: dbPayload.assigned_to_id,
        priority: dbPayload.priority,
        status: dbPayload.status,
        dueDate: dbPayload.due_date,
        dueTime: dbPayload.due_time,
        expectedOutcome: dbPayload.expected_outcome,
        relatedProperty: dbPayload.related_property,
        relatedServiceUser: dbPayload.related_service_user,
        attachments: dbPayload.attachments,
        activity: dbPayload.activity,
      };

      onUpdate(uiTask);
      toast.success(`${task.ref || "Task"} has been modified successfully!`);
      setOpen(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update backend records.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8">
        <DialogHeader className="mb-4">
          <DialogTitle>Edit Task Details — {task?.ref}</DialogTitle>
          <DialogDescription>
            Modify task specifications, updates or targets in real-time records.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-6 py-2">
          <div className="space-y-2">
            <Label>Task title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Replace boiler thermostat"
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              placeholder="What needs to be done?"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-2">
              <Label>Assigned to *</Label>
              <Select
                value={form.assignedTo}
                onValueChange={(v) => setForm({ ...form, assignedTo: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select staff member" />
                </SelectTrigger>
                <SelectContent>
                  {systemUsers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.full_name || s.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm({ ...form, priority: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Low", "Medium", "High", "Urgent"].map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => setForm({ ...form, status: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[
                    "New",
                    "In Progress",
                    "Waiting for Information",
                    "Completed",
                    "Cancelled",
                  ].map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-2">
              <Label>Due date *</Label>
              <Input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Due time</Label>
              <Input
                type="time"
                value={form.dueTime}
                onChange={(e) => setForm({ ...form, dueTime: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Expected outcome</Label>
            <Input
              value={form.expectedOutcome}
              onChange={(e) =>
                setForm({ ...form, expectedOutcome: e.target.value })
              }
              placeholder="How will we know it's done?"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label>Related property (optional)</Label>
              <Select
                value={form.relatedProperty}
                onValueChange={(v) => setForm({ ...form, relatedProperty: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Property" />
                </SelectTrigger>
                <SelectContent>
                  {realProperties && realProperties.length > 0 ? (
                    realProperties.map((p) => {
                      const displayProperty =
                        p.name ||
                        p.address ||
                        p.property_name ||
                        `Property ${p.id}`;
                      return (
                        <SelectItem key={p.id} value={displayProperty}>
                          {displayProperty}
                        </SelectItem>
                      );
                    })
                  ) : (
                    <SelectItem value="none" disabled>
                      No properties available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Related service user (optional)</Label>
              <Select
                value={form.relatedServiceUser}
                onValueChange={(v) =>
                  setForm({ ...form, relatedServiceUser: v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Service User" />
                </SelectTrigger>
                <SelectContent>
                  {realServiceUsers && realServiceUsers.length > 0 ? (
                    realServiceUsers.map((su) => {
                      const fullName =
                        su.service_user_name || `User ID: ${su.id}`;
                      return (
                        <SelectItem key={su.id} value={fullName}>
                          {fullName}
                        </SelectItem>
                      );
                    })
                  ) : (
                    <SelectItem value="none" disabled>
                      No service users found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Add Attachments (optional)</Label>
            <Input type="file" multiple onChange={handleFileChange} />
            {task?.attachments?.length > 0 && (
              <div className="text-xs text-muted-foreground mt-1">
                <span className="font-semibold text-foreground/80">
                  Existing Attachments ({task.attachments.length})
                </span>
              </div>
            )}
            {attachedFiles.length > 0 && (
              <div className="mt-2 text-xs text-muted-foreground space-y-1">
                <p className="font-semibold text-foreground/80">
                  New Files Ready to Upload:
                </p>
                {attachedFiles.map((f, i) => (
                  <p key={i} className="flex items-center gap-1">
                    <Paperclip className="h-3 w-3" /> {f.name}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="mt-6 gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const TaskDetail = ({
  task,
  open,
  onOpenChange,
  onUpdate,
  systemUsers,
  currentUserId,
  onPreviewAttachment,
}) => {
  const [note, setNote] = useState("");
  const [updating, setUpdating] = useState(false);
  if (!task) return null;

  const activeUser = systemUsers.find((u) => u.id === currentUserId);
  const currentStaffName = activeUser
    ? activeUser.full_name || activeUser.email
    : "Unknown User";

  const stamp = () => {
    const d = new Date();
    return d.toISOString().slice(0, 10) + " " + d.toTimeString().slice(0, 5);
  };

  const saveToDatabase = async (updatedFields) => {
    setUpdating(true);
    try {
      const dbPayload = {
        status: updatedFields.status,
        assigned_to_id: updatedFields.assignedToId,
        assigned_to_name: updatedFields.assignedTo,
        comments: updatedFields.comments,
        activity: updatedFields.activity,
      };

      const { error } = await supabase
        .from("tasks")
        .update(dbPayload)
        .eq("id", task.id);

      if (error) throw error;
      onUpdate(updatedFields);
    } catch (err) {
      console.error(err);
      toast.error("Failed to sync structural changes.");
    } finally {
      setUpdating(false);
    }
  };

  const setStatus = (s) => {
    const updated = {
      ...task,
      status: s,
      activity: [
        ...task.activity,
        {
          id: "v" + Date.now(),
          type: s === "Completed" ? "completed" : "status",
          by: currentStaffName,
          at: stamp(),
          detail: `Status changed to ${s}`,
        },
      ],
    };
    saveToDatabase(updated);
    toast.success(`Status updated to ${s}`);
  };

  const setNoteComment = () => {
    if (!note.trim()) return;
    const updated = {
      ...task,
      comments: [
        ...task.comments,
        {
          id: "c" + Date.now(),
          author: currentStaffName,
          body: note.trim(),
          at: stamp(),
        },
      ],
      activity: [
        ...task.activity,
        {
          id: "v" + Date.now(),
          type: "note",
          by: currentStaffName,
          at: stamp(),
          detail: `${currentStaffName} added a note`,
        },
      ],
    };
    saveToDatabase(updated);
    setNote("");
    toast.success("Note saved to database!");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-6 md:p-8 space-y-6">
        <DialogHeader className="pb-4 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground font-medium">
                <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-foreground/80">
                  {task.ref}
                </span>
                <span>·</span>
                <span>
                  Created {task.createdAt} by{" "}
                  <b className="text-foreground/80 font-semibold">
                    {task.createdBy}
                  </b>
                </span>
              </div>
              <DialogTitle className="text-xl font-bold tracking-tight text-foreground">
                {task.title}
              </DialogTitle>
            </div>
            <div className="flex gap-2 self-start shrink-0">
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityStyle[task.priority]}`}
              >
                {task.priority}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle[task.status]}`}
              >
                {task.status}
              </span>
            </div>
          </div>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-3 mt-2">
          <div className="md:col-span-5 space-y-6">
            <Card className="p-5 shadow-card space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Description
                </p>
                <p className="mt-1.5 text-sm text-foreground/90 leading-relaxed">
                  {task.description || "—"}
                </p>
              </div>
              {task.expectedOutcome && (
                <div className="pt-3 border-t border-border/40">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Expected outcome
                  </p>
                  <p className="mt-1.5 text-sm text-foreground/90 leading-relaxed">
                    {task.expectedOutcome}
                  </p>
                </div>
              )}
            </Card>

            {task.attachments && task.attachments.length > 0 && (
              <Card className="p-5 shadow-card">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-1.5">
                  <Paperclip className="h-3.5 w-3.5" /> Attachments
                </p>
                <div className="grid gap-2">
                  {task.attachments.map((file, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        onPreviewAttachment({
                          name: file.name,
                          url: file.url,
                          type: getFileType(file.name),
                        })
                      }
                      className="text-left w-full text-sm bg-muted/40 p-2.5 rounded-lg flex items-center justify-between border border-border/50 hover:bg-muted/80 transition-colors cursor-pointer"
                    >
                      <span className="truncate font-medium text-foreground/80 flex items-center gap-1.5">
                        <Paperclip className="h-3.5 w-3.5 text-muted-foreground" />{" "}
                        View
                      </span>
                      <span className="text-xs text-muted-foreground shrink-0 pl-2">
                        {file.size
                          ? `${(file.size / 1024).toFixed(1)} KB`
                          : "View file"}
                      </span>
                    </button>
                  ))}
                </div>
              </Card>
            )}

            <Card className="p-5 shadow-card space-y-4">
              <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                <MessageSquarePlus className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Notes & comments
                </p>
              </div>
              <div className="space-y-3 max-h-75 overflow-y-auto pr-1">
                {task.comments.length === 0 && (
                  <p className="text-sm text-muted-foreground italic">
                    No notes yet.
                  </p>
                )}
                {task.comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-border/60 bg-muted/20 p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-foreground">
                        {c.author}
                      </span>
                      <span className="text-muted-foreground">{c.at}</span>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                      {c.body}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <Textarea
                  rows={2}
                  value={note}
                  disabled={updating}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add an official status update note..."
                  className="resize-none"
                />
                <Button
                  onClick={setNoteComment}
                  disabled={updating || !note.trim()}
                  className="self-end h-10 w-10 p-0 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </Card>

            <Card className="p-5 shadow-card space-y-4">
              <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                <History className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Activity timeline
                </p>
              </div>
              <ol className="relative border-l border-border/80 ml-2 pl-4 space-y-4">
                {task.activity.map((a) => (
                  <li key={a.id} className="relative">
                    <span className="absolute -left-5.5 top-1 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background" />
                    <p className="text-sm font-medium text-foreground">
                      {a.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </Card>
          </div>

          <div className="space-y-6 md:col-span-5">
            <Card className="p-5 shadow-card space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Status
                </p>
                <Select
                  value={task.status}
                  disabled={updating}
                  onValueChange={(v) => setStatus(v)}
                >
                  <SelectTrigger className="mt-2 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "New",
                      "In Progress",
                      "Waiting for Information",
                      "Completed",
                      "Cancelled",
                    ].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Assigned to
                </p>
                <Select value={task.assignedToId || "none"} disabled={true}>
                  <SelectTrigger className="mt-2 w-full opacity-90 border-dashed">
                    <SelectValue
                      placeholder={task.assignedTo || "Unassigned"}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={task.assignedToId || "none"}>
                      {task.assignedTo || "Unassigned"}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="space-y-3 text-sm pt-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-muted-foreground font-medium">Due</span>
                  <span className="font-semibold text-right text-foreground">
                    {task.dueDate} {task.dueTime ? `at ${task.dueTime}` : ""}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground font-medium">
                    Created
                  </span>
                  <span className="font-semibold text-foreground">
                    {task.createdAt}
                  </span>
                </div>
                {task.relatedProperty && (
                  <div className="flex items-start justify-between gap-4 pt-2 border-t border-border/30">
                    <span className="text-muted-foreground font-medium flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5" />
                      Property
                    </span>
                    <span className="text-right text-xs font-semibold text-foreground/90 max-w-35 truncate">
                      {task.relatedProperty}
                    </span>
                  </div>
                )}
                {task.relatedServiceUser && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-muted-foreground font-medium flex items-center gap-1">
                      <UserCircle className="h-3.5 w-3.5" />
                      User
                    </span>
                    <span className="text-xs text-right font-semibold text-foreground/90 max-w-35 truncate">
                      {task.relatedServiceUser}
                    </span>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const TaskTable = ({ tasks, onOpen, onEditClick, userRole, onDeleteTask }) => {
  // Updated authorization check to include private_office
  const isAuthorized = ["admin", "cys_admin", "private_office"].includes(userRole);

  return (
    <Card className="overflow-hidden shadow-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Ref</TableHead>
            <TableHead>Task</TableHead>
            <TableHead className="hidden sm:table-cell">Assigned</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead className="hidden md:table-cell">Due</TableHead>
            <TableHead>Status</TableHead>
            {isAuthorized && (
              <TableHead className="text-right">Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={isAuthorized ? 7 : 6}
                className="py-10 text-center text-sm text-muted-foreground"
              >
                No tasks match your filters.
              </TableCell>
            </TableRow>
          )}
          {tasks.map((t) => {
            const overdue = isOverdue(t);
            return (
              <TableRow
                key={t.id}
                className="cursor-pointer hover:bg-accent/30"
                onClick={() => onOpen(t)}
              >
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {t.ref}
                </TableCell>
                <TableCell className="max-w-70 font-medium text-foreground">
                  <div className="flex items-center gap-2">
                    {overdue && (
                      <Flame className="h-3.5 w-3.5 text-destructive" />
                    )}
                    <span className="truncate">{t.title}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                  {t.assignedTo}
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${priorityStyle[t.priority]}`}
                  >
                    {t.priority}
                  </span>
                </TableCell>
                <TableCell
                  className={`hidden md:table-cell text-sm ${overdue ? "text-destructive font-semibold" : "text-muted-foreground"}`}
                >
                  {t.dueDate} {t.dueTime ? `@ ${t.dueTime}` : ""}
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      overdue
                        ? "bg-destructive/15 text-destructive border-destructive/30"
                        : statusStyle[t.status]
                    }`}
                  >
                    {overdue ? "Overdue" : t.status}
                  </span>
                </TableCell>
                {isAuthorized && (
                  <TableCell
                    className="text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-foreground"
                        onClick={() => onEditClick(t)}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                        onClick={() => onDeleteTask(t)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
};

const ServiceDeskPage = () => {
  const [tasks, setTasks] = useState([]);
  const [tab, setTab] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [sortDue, setSortDue] = useState("asc");
  const [active, setActive] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [activePreview, setActivePreview] = useState(null);

  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [serviceUsers, setServiceUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [currentUserRole, setCurrentUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const [editActive, setEditActive] = useState(null);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    async function initPageData() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          setCurrentUserId(user.id);
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

          if (!error && profile) {
            setCurrentUserRole(profile.role);
          }
        }

        const { data: profilesData } = await supabase
          .from("profiles")
          .select("*")
          .order("created_at", { ascending: false });
        if (profilesData) setUsers(profilesData);

        const { data: propertyData } = await supabase
          .from("properties")
          .select("*");
        if (propertyData) setProperties(propertyData);

        const { data: serviceUserData } = await supabase
          .from("service_user_intake")
          .select("*");
        if (serviceUserData) setServiceUsers(serviceUserData);

        const { data: dbTasks, error: taskError } = await supabase
          .from("tasks")
          .select("*")
          .order("created_at", { ascending: false });

        if (!taskError && dbTasks) {
          const mappedTasks = dbTasks.map((t) => ({
            id: t.id,
            ref: t.ref,
            title: t.title,
            description: t.description,
            assignedTo: t.assigned_to_name,
            assignedToId: t.assigned_to_id,
            createdBy: t.created_by_name,
            createdById: t.created_by_id,
            priority: t.priority,
            status: t.status,
            createdAt: new Date(t.created_at).toISOString().slice(0, 10),
            dueDate: t.due_date,
            dueTime: t.due_time,
            expectedOutcome: t.expected_outcome,
            relatedProperty: t.related_property,
            relatedServiceUser: t.related_service_user,
            attachments: t.attachments || [],
            comments: t.comments || [],
            activity: t.activity || [],
          }));
          setTasks(mappedTasks);
        }
      } catch (error) {
        console.error("Data integration error:", error);
      } finally {
        setLoading(false);
      }
    }

    initPageData();
  }, []);

  const openTask = (t) => {
    setActive(t);
    setDetailOpen(true);
  };
  const upsertTask = (t) => {
    setTasks((prev) => prev.map((x) => (x.id === t.id ? t : x)));
    setActive(t);
  };
  const createTask = (t) => setTasks((prev) => [t, ...prev]);

  const handleEditClick = (t) => {
    setEditActive(t);
    setEditOpen(true);
  };

  const handleDeleteTask = async (targetTask) => {
    const confirmation = window.confirm(
      `Are you sure you want to permanently delete task ${targetTask.ref}? This will delete all linked storage files layout assets.`,
    );
    if (!confirmation) return;

    try {
      if (targetTask.attachments && targetTask.attachments.length > 0) {
        const filePaths = targetTask.attachments
          .map((file) => file.storagePath)
          .filter(Boolean);

        if (filePaths.length > 0) {
          const { error: storageError } = await supabase.storage
            .from("task-attachments")
            .remove(filePaths);

          if (storageError) {
            console.error("Storage clean failed:", storageError);
          }
        }
      }

      const { error: dbError } = await supabase
        .from("tasks")
        .delete()
        .eq("id", targetTask.id);

      if (dbError) throw dbError;

      setTasks((prev) => prev.filter((item) => item.id !== targetTask.id));
      toast.success(
        `Task ${targetTask.ref} and all linked assets removed from database.`,
      );
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to remove task transactions.");
    }
  };

  const filtered = useMemo(() => {
    let list = tasks.filter((t) => {
      if (
        search &&
        !`${t.ref} ${t.title} ${t.assignedTo}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
        return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter)
        return false;
      if (assigneeFilter !== "all" && t.assignedTo !== assigneeFilter)
        return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      const av = new Date(a.dueDate).getTime();
      const bv = new Date(b.dueDate).getTime();
      return sortDue === "asc" ? av - bv : bv - av;
    });
    return list;
  }, [tasks, search, statusFilter, priorityFilter, assigneeFilter, sortDue]);

  const open = tasks.filter(
    (t) => t.status !== "Completed" && t.status !== "Cancelled",
  );
  const completed = tasks.filter((t) => t.status === "Completed");
  const mine = tasks.filter((t) => t.assignedToId === currentUserId);
  const overdue = tasks.filter(isOverdue);
  const highPriority = open.filter(
    (t) => t.priority === "High" || t.priority === "Urgent",
  );

  const completedThisWeek = completed.filter((t) => {
    const last = t.activity[t.activity.length - 1];
    if (!last) return false;
    const d = new Date(last.at.slice(0, 10));
    const week = new Date();
    week.setDate(week.getDate() - 7);
    return d >= week;
  }).length;

  const currentProfile = users.find((u) => u.id === currentUserId);
  const activeStaffNameHint = currentProfile
    ? currentProfile.full_name || currentProfile.email
    : "My account";

  useEffect(() => {
    const interval = setInterval(() => {
      setTasks((prev) => [...prev]);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-10">
      <PageBanner
        title="Live Maintenance Tracker"
        subtitle="Assign tasks, track progress, hit deadlines"
        category="operations"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <motion.div
          variants={item}
          className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground">
              <Headphones className="h-6 w-6" />
              Live Maintenance Tracker
            </h1>
            <p className="text-sm text-muted-foreground">
              Internal task management for staff
            </p>
          </div>
          <NewTaskDialog
            onCreate={createTask}
            userRole={currentUserRole}
            systemUsers={users}
            currentUserId={currentUserId}
            realProperties={properties}
            realServiceUsers={serviceUsers}
          />
        </motion.div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="glass">
            <TabsTrigger value="dashboard">All Tasks</TabsTrigger>
            <TabsTrigger value="open">
              Open Tasks{" "}
              <Badge variant="outline" className="ml-2">
                {open.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="mine">
              My Tasks{" "}
              <Badge variant="outline" className="ml-2">
                {mine.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed{" "}
              <Badge variant="outline" className="ml-2">
                {completed.length}
              </Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
            >
              <KpiCard
                icon={Clock}
                label="Total open"
                value={open.length}
                hint="Across all staff"
                accent="hsl(210 90% 60%)"
              />
              <KpiCard
                icon={AlertTriangle}
                label="High priority"
                value={highPriority.length}
                hint="High & Urgent"
                accent="hsl(35 95% 55%)"
              />
              <KpiCard
                icon={Flame}
                label="Overdue"
                value={overdue.length}
                hint="Past due date"
                accent="hsl(0 85% 55%)"
              />
              <KpiCard
                icon={CheckCircle2}
                label="Completed this week"
                value={completedThisWeek}
                hint="Last 7 days"
                accent="hsl(140 60% 50%)"
              />
              <KpiCard
                icon={User2}
                label="Assigned to me"
                value={mine.length}
                hint={activeStaffNameHint}
                accent="hsl(54 100% 65%)"
              />
            </motion.div>

            <motion.div variants={item}>
              <Card className="p-4 shadow-card">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">
                    Upcoming & overdue
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setTab("open")}
                  >
                    View all open
                  </Button>
                </div>
                <TaskTable
                  tasks={[
                    ...overdue,
                    ...open.filter((t) => !overdue.includes(t)),
                  ].slice(0, 6)}
                  onOpen={openTask}
                  onEditClick={handleEditClick}
                  userRole={currentUserRole}
                  onDeleteTask={handleDeleteTask}
                />
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="open" className="space-y-4">
            <motion.div
              variants={item}
              className="flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            >
              <div className="relative flex-1 min-w-50">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search tasks, ref, assignee..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-42.5">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {[
                    "New",
                    "In Progress",
                    "Waiting for Information",
                    "Completed",
                    "Cancelled",
                  ].map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full sm:w-37.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All priorities</SelectItem>
                  {["Low", "Medium", "High", "Urgent"].map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                <SelectTrigger className="w-full sm:w-45">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All staff</SelectItem>
                  {users.map((s) => (
                    <SelectItem key={s.id} value={s.full_name || s.email}>
                      {s.full_name || s.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortDue} onValueChange={(v) => setSortDue(v)}>
                <SelectTrigger className="w-full sm:w-42.5">
                  <CalendarClock className="mr-2 h-4 w-4" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">Due date ↑</SelectItem>
                  <SelectItem value="desc">Due date ↓</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>
            <motion.div variants={item}>
              <TaskTable
                tasks={filtered.filter(
                  (t) => t.status !== "Completed" && t.status !== "Cancelled",
                )}
                onOpen={openTask}
                onEditClick={handleEditClick}
                userRole={currentUserRole}
                onDeleteTask={handleDeleteTask}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="mine" className="space-y-4">
            <motion.div variants={item}>
              <TaskTable
                tasks={tasks
                  .filter((t) => t.assignedToId === currentUserId)
                  .sort(
                    (a, b) =>
                      (priorityRank[b.priority] || 0) -
                      (priorityRank[a.priority] || 0),
                  )}
                onOpen={openTask}
                onEditClick={handleEditClick}
                userRole={currentUserRole}
                onDeleteTask={handleDeleteTask}
              />
            </motion.div>
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            <motion.div variants={item}>
              <TaskTable
                tasks={completed}
                onOpen={openTask}
                userRole={currentUserRole}
                onEditClick={handleEditClick}
                onDeleteTask={handleDeleteTask}
              />
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>

      <TaskDetail
        task={active}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onUpdate={upsertTask}
        systemUsers={users}
        currentUserId={currentUserId}
        onPreviewAttachment={(previewObj) => setActivePreview(previewObj)}
      />

      <EditTaskDialog
        task={editActive}
        open={editOpen}
        setOpen={setEditOpen}
        onUpdate={upsertTask}
        systemUsers={users}
        currentUserId={currentUserId}
        realProperties={properties}
        realServiceUsers={serviceUsers}
      />

      {/* Document View Preview Modal Markup */}
      {activePreview && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-black rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-black/5 bg-white">
              <div className="overflow-hidden mr-4">
                <span className="text-[10px] font-black uppercase text-black/40 tracking-widest block">
                  Document Preview
                </span>
                <h3 className="text-sm font-bold text-black truncate">
                  View Asset
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setActivePreview(null)}
                  className="h-9 w-9 text-black hover:bg-black/5 rounded-full"
                >
                  <X size={18} />
                </Button>
              </div>
            </div>

            {/* Modal View Box */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#fdfbf7] flex items-center justify-center min-h-75">
              {activePreview.type === "image" && (
                <img
                  src={activePreview.url}
                  alt="Asset Preview"
                  className="max-w-full max-h-[65vh] object-contain rounded-lg shadow-sm"
                />
              )}

              {activePreview.type === "video" && (
                <video
                  src={activePreview.url}
                  controls
                  className="w-full max-h-[65vh] bg-black rounded-lg shadow-sm"
                  autoPlay
                />
              )}

              {activePreview.type === "pdf" && (
                <iframe
                  src={`${activePreview.url}#toolbar=0`}
                  className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
                  title="PDF Preview"
                />
              )}

              {/* Native Embedded Frame for Office Files (.docx, .doc, .xlsx, .xls) */}
              {["docx", "xlsx"].includes(activePreview.type) && (
                <iframe
                  src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(activePreview.url)}`}
                  className="w-full h-[65vh] border-none rounded-lg bg-white shadow-sm"
                  title="Office Document Framework Viewer"
                />
              )}

              {/* Unrecognized Fallback Display */}
              {["other", "unknown"].includes(activePreview.type) && (
                <div className="p-8 text-center max-w-sm space-y-4 bg-white border border-black/10 rounded-2xl shadow-sm">
                  <div className="w-16 h-16 bg-black/5 border border-black/10 rounded-2xl flex items-center justify-center mx-auto">
                    <FileText size={32} className="text-black/60" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-black uppercase tracking-tight">
                      Preview Restricted
                    </h4>
                    <p className="text-xs text-black/60 mt-1 leading-normal">
                      This type of asset file cannot be natively rendered
                      inline. Please download it to view content.
                    </p>
                  </div>
                  <Button
                    onClick={() => window.open(activePreview.url, "_blank")}
                    className="bg-black text-white hover:bg-black/80 rounded-xl text-xs font-bold w-full"
                  >
                    <Download size={14} className="mr-2" /> Download File
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceDeskPage;