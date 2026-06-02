// "use client";

// import { useMemo, useState, useEffect } from "react";
// import PageBanner from "@/components/dashboard/PageBanner";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Progress } from "@/components/ui/progress";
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
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
//   DialogFooter,
//   DialogDescription,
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
// import { motion } from "framer-motion";
// import {
//   ClipboardCheck,
//   AlertTriangle,
//   Clock,
//   ShieldCheck,
//   FileWarning,
//   CalendarClock,
//   Plus,
//   Search,
//   FileText,
//   Upload,
//   Download,
//   FileSpreadsheet,
//   FileImage,
//   TrendingUp,
//   Activity,
//   Layers,
//   BookOpen,
//   Bell,
//   CheckCircle2,
//   Loader2,
// } from "lucide-react";
// import {
//   audits,
//   findings,
//   correctiveActions,
//   evidence,
//   templates,
//   activity,
//   complianceTrend,
//   findingsTrend,
//   riskDistribution,
//   escalationRules,
// } from "@/components/audit/complianceAuditData";
// import {
//   LineChart,
//   Line,
//   BarChart,
//   Bar,
//   PieChart,
//   Pie,
//   Cell,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
//   Legend,
// } from "recharts";
// import { toast } from "sonner";
// import { createClient } from "@/lib/superbase/clientUtils";

// const container = {
//   hidden: {},
//   show: { transition: { staggerChildren: 0.04 } },
// };
// const item = {
//   hidden: { opacity: 0, y: 10 },
//   show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
// };

// const riskColor = {
//   Low: "bg-muted text-foreground",
//   Medium: "bg-warning/15 text-warning-foreground border border-warning/30",
//   High: "bg-destructive/15 text-destructive border border-destructive/30",
//   Critical: "bg-destructive text-destructive-foreground",
// };

// const auditStatusColor = {
//   Draft: "bg-muted text-muted-foreground",
//   "In Progress": "bg-primary/15 text-primary border border-primary/30",
//   Review: "bg-warning/15 text-warning-foreground border border-warning/30",
//   Completed: "bg-success/15 text-success border border-success/30",
//   Archived: "bg-muted text-muted-foreground",
// };

// const findingStatusColor = {
//   Open: "bg-destructive/15 text-destructive",
//   Assigned: "bg-primary/15 text-primary",
//   "In Progress": "bg-warning/15 text-warning-foreground",
//   "Awaiting Review": "bg-accent text-accent-foreground",
//   Closed: "bg-success/15 text-success",
// };

// const actionStatusColor = {
//   Open: "bg-muted text-muted-foreground",
//   "In Progress": "bg-primary/15 text-primary",
//   Completed: "bg-warning/15 text-warning-foreground",
//   Verified: "bg-success/15 text-success",
//   Closed: "bg-success/15 text-success",
// };

// const RISK_COLORS = [
//   "hsl(var(--muted-foreground))",
//   "hsl(45 90% 55%)",
//   "hsl(20 90% 55%)",
//   "hsl(0 75% 50%)",
// ];

// const KpiCard = ({ icon: Icon, label, value, hint, accent }) => (
//   <motion.div variants={item}>
//     <Card className="tilt-card p-5 shadow-card relative overflow-hidden">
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
//           {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
//         </div>
//         <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/5 border border-border">
//           <Icon className="h-5 w-5 text-foreground" />
//         </div>
//       </div>
//     </Card>
//   </motion.div>
// );

// const ComplianceAuditPage = () => {
//   const supabase = createClient();
//   const [query, setQuery] = useState("");
//   const [newAuditOpen, setNewAuditOpen] = useState(false);
//   const [newFindingOpen, setNewFindingOpen] = useState(false);
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   const [dbAudits, setDbAudits] = useState([]);
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [isLoading, setIsLoading] = useState(true);

//   // Form State Configuration
//   const [formData, setFormData] = useState({
//     name: "",
//     type: "internal",
//     frequency: "One-Time",
//     client: "",
//     department: "",
//     auditor: "",
//     dueDate: "",
//     templateId: "",
//   });

//   const handleInputChange = (field, value) => {
//     setFormData((prev) => ({ ...prev, [field]: value }));
//   };

//   const stats = useMemo(() => {
//     const active = audits.filter(
//       (a) =>
//         a.status === "In Progress" ||
//         a.status === "Draft" ||
//         a.status === "Review",
//     ).length;
//     const openFindings = findings.filter((f) => f.status !== "Closed").length;
//     const overdueActions = correctiveActions.filter(
//       (a) =>
//         new Date(a.dueDate) < new Date("2026-06-01") &&
//         a.status !== "Verified" &&
//         a.status !== "Closed",
//     ).length;
//     const completed = audits.filter((a) => a.status === "Completed");
//     const compliance = completed.length
//       ? Math.round(
//           completed.reduce((s, a) => s + a.score, 0) / completed.length,
//         )
//       : 0;
//     const highRisk = findings.filter(
//       (f) => f.risk === "High" || f.risk === "Critical",
//     ).length;
//     const dueThisMonth = audits.filter((a) =>
//       a.dueDate.startsWith("2026-06"),
//     ).length;
//     return {
//       active,
//       openFindings,
//       overdueActions,
//       compliance,
//       highRisk,
//       dueThisMonth,
//     };
//   }, []);

//   const filteredAudits = audits.filter(
//     (a) =>
//       !query ||
//       a.name.toLowerCase().includes(query.toLowerCase()) ||
//       a.id.toLowerCase().includes(query.toLowerCase()),
//   );

//   const handleCreateAudit = async (e) => {
//     e.preventDefault();
//     if (!formData.name || !formData.dueDate) {
//       toast.error("Please fill out all required fields (Name & Due Date)");
//       return;
//     }

//     setIsSubmitting(true);

//     try {
//       // Logic for tracking weekly recurring days (Friday configuration)
//       const triggerDay = formData.frequency === "Weekly" ? 5 : null;

//       const { data, error } = await supabase
//         .from("scheduled_audits")
//         .insert([
//           {
//             name: formData.name,
//             type: formData.type,
//             frequency: formData.frequency,
//             client: formData.client || null,
//             department: formData.department || null,
//             auditor_name: formData.auditor || null,
//             due_date: formData.dueDate,
//             template_id: formData.templateId || null,
//             trigger_day_of_week: triggerDay,
//             status: "Draft",
//           },
//         ])
//         .select();

//       if (error) throw error;

//       toast.success("New audit scheduled and saved to database successfully!");
//       setNewAuditOpen(false);

//       // Clear form state
//       setFormData({
//         name: "",
//         type: "internal",
//         frequency: "One-Time",
//         client: "",
//         department: "",
//         auditor: "",
//         dueDate: "",
//         templateId: "",
//       });
//     } catch (error) {
//       console.error("Database insert error:", error.message);
//       toast.error(`Database error: ${error.message}`);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   // Fetch audits from the database
//   const fetchAudits = async () => {
//     setIsLoading(true);
//     try {
//       let queryBuilder = supabase
//         .from("scheduled_audits")
//         .select("*")
//         .order("created_at", { ascending: false });

//       const { data, error } = await queryBuilder;
//       if (error) throw error;
//       setDbAudits(data || []);
//     } catch (error) {
//       console.error("Error fetching audits:", error.message);
//       toast.error("Failed to load audits from database");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchAudits();
//   }, []);

//   // Compute filtered audits dynamically based on search query and status drop-down
//   const dynamicFilteredAudits = useMemo(() => {
//     return dbAudits.filter((a) => {
//       const matchesSearch =
//         !query ||
//         a.name?.toLowerCase().includes(query.toLowerCase()) ||
//         a.id?.toLowerCase().includes(query.toLowerCase());

//       const matchesStatus =
//         statusFilter === "all" ||
//         a.status?.toLowerCase() === statusFilter.toLowerCase() ||
//         // Handle slight string mappings if your DB status is 'In Progress' but value is 'progress'
//         (statusFilter === "progress" && a.status === "In Progress");

//       return matchesSearch && matchesStatus;
//     });
//   }, [dbAudits, query, statusFilter]);

//   const handleNotImplemented = (label) => toast.success(`${label} — saved`);

//   return (
//     <main>
//       <PageBanner
//         title="Compliance Audit"
//         subtitle="Conduct internal audits, manage findings, track remediation, and demonstrate continuous compliance readiness."
//         category="compliance"
//       />

//       <motion.div
//         variants={container}
//         initial="hidden"
//         animate="show"
//         className="space-y-6"
//       >
//         <Tabs defaultValue="dashboard" className="space-y-6">
//           <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
//             <TabsList className="flex flex-wrap h-auto">
//               <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
//               <TabsTrigger value="audits">Audits</TabsTrigger>
//               <TabsTrigger value="findings">Findings</TabsTrigger>
//               <TabsTrigger value="actions">Corrective Actions</TabsTrigger>
//               <TabsTrigger value="reports">Reports</TabsTrigger>
//               <TabsTrigger value="settings">Settings</TabsTrigger>
//             </TabsList>

//             <div className="flex items-center gap-2">
//               <div className="relative">
//                 <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
//                 <Input
//                   value={query}
//                   onChange={(e) => setQuery(e.target.value)}
//                   placeholder="Search audits, findings, evidence..."
//                   className="pl-9 h-9 w-64"
//                 />
//               </div>
//               <Dialog open={newAuditOpen} onOpenChange={setNewAuditOpen}>
//                 <DialogTrigger asChild>
//                   <Button size="sm" className="gap-2">
//                     <Plus className="h-4 w-4" /> New Audit
//                   </Button>
//                 </DialogTrigger>
//                 <DialogContent>
//                   <DialogHeader>
//                     <DialogTitle>Schedule New Audit</DialogTitle>
//                     <DialogDescription>
//                       Create a one-time or recurring audit from a template.
//                     </DialogDescription>
//                   </DialogHeader>
//                   <form onSubmit={handleCreateAudit} className="space-y-3">
//                     <div>
//                       <Label htmlFor="audit-name">
//                         Audit Name <span className="text-destructive">*</span>
//                       </Label>
//                       <Input
//                         id="audit-name"
//                         value={formData.name}
//                         onChange={(e) =>
//                           handleInputChange("name", e.target.value)
//                         }
//                         placeholder="e.g. Q3 Governance Audit"
//                         required
//                       />
//                     </div>
//                     <div className="grid grid-cols-2 gap-3">
//                       <div>
//                         <Label htmlFor="audit-type">Audit Type</Label>
//                         <Select
//                           value={formData.type}
//                           onValueChange={(val) =>
//                             handleInputChange("type", val)
//                           }
//                         >
//                           <SelectTrigger id="audit-type">
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="internal">Internal</SelectItem>
//                             <SelectItem value="compliance">
//                               Compliance
//                             </SelectItem>
//                             <SelectItem value="regulatory">
//                               Regulatory
//                             </SelectItem>
//                             <SelectItem value="external">External</SelectItem>
//                           </SelectContent>
//                         </Select>
//                       </div>
//                       <div>
//                         <Label htmlFor="audit-frequency">Frequency</Label>
//                         <Select
//                           value={formData.frequency}
//                           onValueChange={(val) =>
//                             handleInputChange("frequency", val)
//                           }
//                         >
//                           <SelectTrigger id="audit-frequency">
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             <SelectItem value="One-Time">One-Time</SelectItem>
//                             <SelectItem value="Weekly">
//                               Weekly (Every Friday)
//                             </SelectItem>
//                             <SelectItem value="Monthly">Monthly</SelectItem>
//                             <SelectItem value="Quarterly">Quarterly</SelectItem>
//                             <SelectItem value="Annually">Annually</SelectItem>
//                           </SelectContent>
//                         </Select>
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-2 gap-3">
//                       <div>
//                         <Label htmlFor="audit-client">Client</Label>
//                         <Input
//                           id="audit-client"
//                           value={formData.client}
//                           onChange={(e) =>
//                             handleInputChange("client", e.target.value)
//                           }
//                           placeholder="Organisation"
//                         />
//                       </div>
//                       <div>
//                         <Label htmlFor="audit-dept">Department</Label>
//                         <Input
//                           id="audit-dept"
//                           value={formData.department}
//                           onChange={(e) =>
//                             handleInputChange("department", e.target.value)
//                           }
//                           placeholder="Department"
//                         />
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-2 gap-3">
//                       <div>
//                         <Label htmlFor="audit-auditor">Auditor</Label>
//                         <Input
//                           id="audit-auditor"
//                           value={formData.auditor}
//                           onChange={(e) =>
//                             handleInputChange("auditor", e.target.value)
//                           }
//                           placeholder="Assigned auditor"
//                         />
//                       </div>
//                       <div>
//                         <Label htmlFor="audit-date">
//                           Due Date <span className="text-destructive">*</span>
//                         </Label>
//                         <Input
//                           id="audit-date"
//                           type="date"
//                           value={formData.dueDate}
//                           onChange={(e) =>
//                             handleInputChange("dueDate", e.target.value)
//                           }
//                           required
//                         />
//                       </div>
//                     </div>
//                     <div>
//                       <Label htmlFor="audit-template">Template</Label>
//                       <Select
//                         value={formData.templateId}
//                         onValueChange={(val) =>
//                           handleInputChange("templateId", val)
//                         }
//                       >
//                         <SelectTrigger id="audit-template">
//                           <SelectValue placeholder="Select template" />
//                         </SelectTrigger>
//                         <SelectContent>
//                           {templates.map((t) => (
//                             <SelectItem key={t.id} value={t.id}>
//                               {t.name}
//                             </SelectItem>
//                           ))}
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <DialogFooter className="pt-2">
//                       <Button
//                         type="button"
//                         variant="outline"
//                         onClick={() => setNewAuditOpen(false)}
//                       >
//                         Cancel
//                       </Button>
//                       <Button type="submit" disabled={isSubmitting}>
//                         {isSubmitting ? (
//                           <>
//                             <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                             Saving...
//                           </>
//                         ) : (
//                           "Create Audit"
//                         )}
//                       </Button>
//                     </DialogFooter>
//                   </form>
//                 </DialogContent>
//               </Dialog>
//             </div>
//           </div>

//           {/* DASHBOARD */}
//           <TabsContent value="dashboard" className="space-y-6">
//             <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
//               <KpiCard
//                 icon={ClipboardCheck}
//                 label="Active Audits"
//                 value={stats.active}
//                 hint="Draft, In Progress, Review"
//                 accent="hsl(54 100% 70%)"
//               />
//               <KpiCard
//                 icon={FileWarning}
//                 label="Open Findings"
//                 value={stats.openFindings}
//                 hint="Across all audits"
//                 accent="hsl(20 90% 60%)"
//               />
//               <KpiCard
//                 icon={Clock}
//                 label="Overdue Actions"
//                 value={stats.overdueActions}
//                 hint="Past due, not closed"
//                 accent="hsl(0 80% 60%)"
//               />
//               <KpiCard
//                 icon={ShieldCheck}
//                 label="Compliance Score"
//                 value={`${stats.compliance}%`}
//                 hint="Avg. completed audits"
//                 accent="hsl(140 60% 55%)"
//               />
//               <KpiCard
//                 icon={AlertTriangle}
//                 label="High-Risk"
//                 value={stats.highRisk}
//                 hint="High + Critical findings"
//                 accent="hsl(0 75% 55%)"
//               />
//               <KpiCard
//                 icon={CalendarClock}
//                 label="Due This Month"
//                 value={stats.dueThisMonth}
//                 hint="Audits scheduled"
//                 accent="hsl(210 80% 60%)"
//               />
//             </div>

//             <div className="grid gap-4 lg:grid-cols-2">
//               <Card className="p-5 shadow-card">
//                 <div className="mb-3">
//                   <h3 className="font-semibold text-foreground">
//                     Risk Distribution
//                   </h3>
//                   <p className="text-xs text-muted-foreground">
//                     Across all open findings
//                   </p>
//                 </div>
//                 <ResponsiveContainer width="100%" height={240}>
//                   <PieChart>
//                     <Pie
//                       data={riskDistribution}
//                       dataKey="value"
//                       nameKey="name"
//                       innerRadius={50}
//                       outerRadius={85}
//                       paddingAngle={3}
//                     >
//                       {riskDistribution.map((_, i) => (
//                         <Cell key={i} fill={RISK_COLORS[i]} />
//                       ))}
//                     </Pie>
//                     <Tooltip
//                       contentStyle={{
//                         background: "hsl(var(--card))",
//                         border: "1px solid hsl(var(--border))",
//                         borderRadius: 8,
//                       }}
//                     />
//                     <Legend wrapperStyle={{ fontSize: 11 }} />
//                   </PieChart>
//                 </ResponsiveContainer>
//               </Card>

//               <Card className="p-5 shadow-card">
//                 <div className="mb-3 flex items-center gap-2">
//                   <Activity className="h-4 w-4 text-foreground" />
//                   <h3 className="font-semibold text-foreground">
//                     Recent Activity
//                   </h3>
//                 </div>
//                 <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
//                   {activity.map((a) => (
//                     <div key={a.id} className="flex gap-3 text-sm">
//                       <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-foreground" />
//                       <div className="flex-1">
//                         <p className="text-foreground leading-tight">
//                           {a.description}
//                         </p>
//                         <p className="text-xs text-muted-foreground">
//                           {a.user} · {a.timestamp}
//                         </p>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </Card>
//             </div>
//           </TabsContent>

//           {/* AUDITS */}
//           {/* <TabsContent value="audits">
//             <Card className="shadow-card">
//               <div className="p-4 border-b border-border flex items-center justify-between">
//                 <div>
//                   <h3 className="font-semibold text-foreground">All Audits</h3>
//                   <p className="text-xs text-muted-foreground">
//                     {filteredAudits.length} audits
//                   </p>
//                 </div>
//                 <div className="flex gap-2">
//                   <Select defaultValue="all">
//                     <SelectTrigger className="w-36 h-9">
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="all">All Statuses</SelectItem>
//                       <SelectItem value="draft">Draft</SelectItem>
//                       <SelectItem value="progress">In Progress</SelectItem>
//                       <SelectItem value="review">Review</SelectItem>
//                       <SelectItem value="completed">Completed</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>ID</TableHead>
//                     <TableHead>Audit</TableHead>
//                     <TableHead>Client / Dept</TableHead>
//                     <TableHead>Auditor</TableHead>
//                     <TableHead>Due</TableHead>
//                     <TableHead>Frequency</TableHead>
//                     <TableHead>Status</TableHead>
//                     <TableHead className="text-right">Score</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {filteredAudits.map((a) => (
//                     <TableRow key={a.id} className="cursor-pointer">
//                       <TableCell className="font-mono text-xs">
//                         {a.id}
//                       </TableCell>
//                       <TableCell className="font-medium">{a.name}</TableCell>
//                       <TableCell className="text-sm">
//                         <div>{a.client}</div>
//                         <div className="text-xs text-muted-foreground">
//                           {a.department}
//                         </div>
//                       </TableCell>
//                       <TableCell className="text-sm">{a.auditor}</TableCell>
//                       <TableCell className="text-sm">{a.dueDate}</TableCell>
//                       <TableCell className="text-xs">{a.frequency}</TableCell>
//                       <TableCell>
//                         <span
//                           className={`px-2 py-0.5 text-xs rounded-full ${auditStatusColor[a.status]}`}
//                         >
//                           {a.status}
//                         </span>
//                       </TableCell>
//                       <TableCell className="text-right font-semibold">
//                         {a.score > 0 ? `${a.score}%` : "—"}
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </Card>
//           </TabsContent> */}

//           <TabsContent value="audits">
//             <Card className="shadow-card">
//               <div className="p-4 border-b border-border flex items-center justify-between">
//                 <div>
//                   <h3 className="font-semibold text-foreground">All Audits</h3>
//                   <p className="text-xs text-muted-foreground">
//                     {isLoading
//                       ? "Loading..."
//                       : `${dynamicFilteredAudits.length} database audits`}
//                   </p>
//                 </div>
//                 <div className="flex gap-2">
//                   <Select value={statusFilter} onValueChange={setStatusFilter}>
//                     <SelectTrigger className="w-36 h-9">
//                       <SelectValue placeholder="All Statuses" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="all">All Statuses</SelectItem>
//                       <SelectItem value="draft">Draft</SelectItem>
//                       <SelectItem value="progress">In Progress</SelectItem>
//                       <SelectItem value="review">Review</SelectItem>
//                       <SelectItem value="completed">Completed</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 </div>
//               </div>

//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>Date</TableHead>
//                     <TableHead>Audit</TableHead>
//                     <TableHead>Client / Dept</TableHead>
//                     <TableHead>Auditor</TableHead>
//                     <TableHead>Due</TableHead>
//                     <TableHead>Frequency</TableHead>
//                     <TableHead>Status</TableHead>
//                     <TableHead className="text-right">Score</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {isLoading ? (
//                     <TableRow>
//                       <TableCell
//                         colSpan={8}
//                         className="text-center py-8 text-muted-foreground"
//                       >
//                         <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
//                         Fetching audit records...
//                       </TableCell>
//                     </TableRow>
//                   ) : dynamicFilteredAudits.length === 0 ? (
//                     <TableRow>
//                       <TableCell
//                         colSpan={8}
//                         className="text-center py-8 text-muted-foreground"
//                       >
//                         No audits found matching the criteria.
//                       </TableCell>
//                     </TableRow>
//                   ) : (
//                     dynamicFilteredAudits.map((a) => (
//                       <TableRow
//                         key={a.id}
//                         className="cursor-pointer hover:bg-muted/40 transition-colors"
//                       >
//                         <TableCell
//                           className=" font-medium max-w-[80px] "
//                           title={a.id}
//                         >
//                           {/* {a.id.slice(0, 8)}... */}
//                           {a.created_at
//                             ? new Date(a.created_at).toLocaleDateString()
//                             : "—"
//                           }
//                         </TableCell>
//                         <TableCell className="font-medium">{a.name}</TableCell>
//                         <TableCell className="text-sm">
//                           <div>{a.client || "—"}</div>
//                           <div className="text-xs text-muted-foreground">
//                             {a.department || "—"}
//                           </div>
//                         </TableCell>
//                         <TableCell className="text-sm">
//                           {a.auditor_name || "Unassigned"}
//                         </TableCell>
//                         <TableCell className="text-sm">
//                           {a.due_date
//                             ? new Date(a.due_date).toLocaleDateString()
//                             : "—"}
//                         </TableCell>
//                         <TableCell className="text-xs">
//                           <Badge variant="secondary" className="font-normal">
//                             {a.frequency}
//                           </Badge>
//                         </TableCell>
//                         <TableCell>
//                           <span
//                             className={`px-2 py-0.5 text-xs rounded-full ${auditStatusColor[a.status] || "bg-muted"}`}
//                           >
//                             {a.status}
//                           </span>
//                         </TableCell>
//                         <TableCell className="text-right font-semibold">
//                           {a.score && a.score > 0 ? `${a.score}%` : "—"}
//                         </TableCell>
//                       </TableRow>
//                     ))
//                   )}
//                 </TableBody>
//               </Table>
//             </Card>
//           </TabsContent>

//           {/* FINDINGS */}
//           <TabsContent value="findings" className="space-y-4">
//             <div className="flex justify-end">
//               <Dialog open={newFindingOpen} onOpenChange={setNewFindingOpen}>
//                 <DialogTrigger asChild>
//                   <Button size="sm" className="gap-2">
//                     <Plus className="h-4 w-4" /> Raise Finding
//                   </Button>
//                 </DialogTrigger>
//                 <DialogContent>
//                   <DialogHeader>
//                     <DialogTitle>Raise New Finding</DialogTitle>
//                   </DialogHeader>
//                   <div className="space-y-3">
//                     <div>
//                       <Label>Title</Label>
//                       <Input placeholder="Short finding title" />
//                     </div>
//                     <div>
//                       <Label>Description</Label>
//                       <Textarea rows={3} />
//                     </div>
//                     <div>
//                       <Label>Root Cause</Label>
//                       <Textarea rows={2} />
//                     </div>
//                     <div className="grid grid-cols-2 gap-3">
//                       <div>
//                         <Label>Risk Rating</Label>
//                         <Select defaultValue="Medium">
//                           <SelectTrigger>
//                             <SelectValue />
//                           </SelectTrigger>
//                           <SelectContent>
//                             {["Low", "Medium", "High", "Critical"].map((r) => (
//                               <SelectItem key={r} value={r}>
//                                 {r}
//                               </SelectItem>
//                             ))}
//                           </SelectContent>
//                         </Select>
//                       </div>
//                       <div>
//                         <Label>Due Date</Label>
//                         <Input type="date" />
//                       </div>
//                     </div>
//                     <div className="grid grid-cols-2 gap-3">
//                       <div>
//                         <Label>Department</Label>
//                         <Input />
//                       </div>
//                       <div>
//                         <Label>Owner</Label>
//                         <Input />
//                       </div>
//                     </div>
//                   </div>
//                   <DialogFooter>
//                     <Button
//                       variant="outline"
//                       onClick={() => setNewFindingOpen(false)}
//                     >
//                       Cancel
//                     </Button>
//                     <Button
//                       onClick={() => {
//                         setNewFindingOpen(false);
//                         handleNotImplemented("Finding raised");
//                       }}
//                     >
//                       Raise
//                     </Button>
//                   </DialogFooter>
//                 </DialogContent>
//               </Dialog>
//             </div>
//             <Card className="shadow-card">
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>Number</TableHead>
//                     <TableHead>Title</TableHead>
//                     <TableHead>Audit</TableHead>
//                     <TableHead>Owner</TableHead>
//                     <TableHead>Risk</TableHead>
//                     <TableHead>Due</TableHead>
//                     <TableHead>Status</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {findings.map((f) => (
//                     <TableRow key={f.id}>
//                       <TableCell className="font-mono text-xs">
//                         {f.number}
//                       </TableCell>
//                       <TableCell className="font-medium">{f.title}</TableCell>
//                       <TableCell className="font-mono text-xs text-muted-foreground">
//                         {f.audit}
//                       </TableCell>
//                       <TableCell className="text-sm">{f.owner}</TableCell>
//                       <TableCell>
//                         <span
//                           className={`px-2 py-0.5 text-xs rounded-full ${riskColor[f.risk]}`}
//                         >
//                           {f.risk}
//                         </span>
//                       </TableCell>
//                       <TableCell className="text-sm">{f.dueDate}</TableCell>
//                       <TableCell>
//                         <span
//                           className={`px-2 py-0.5 text-xs rounded-full ${findingStatusColor[f.status]}`}
//                         >
//                           {f.status}
//                         </span>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </Card>
//           </TabsContent>

//           {/* CORRECTIVE ACTIONS */}
//           <TabsContent value="actions" className="space-y-4">
//             <div className="grid gap-4 md:grid-cols-4">
//               {["Open", "In Progress", "Completed", "Verified"].map((s) => {
//                 const count = correctiveActions.filter(
//                   (a) => a.status === s,
//                 ).length;
//                 return (
//                   <Card key={s} className="p-4 shadow-card">
//                     <p className="text-xs uppercase tracking-wider text-muted-foreground">
//                       {s}
//                     </p>
//                     <p className="text-2xl font-bold mt-1">{count}</p>
//                   </Card>
//                 );
//               })}
//             </div>
//             <Card className="shadow-card">
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>ID</TableHead>
//                     <TableHead>Description</TableHead>
//                     <TableHead>Finding</TableHead>
//                     <TableHead>Assigned</TableHead>
//                     <TableHead>Due</TableHead>
//                     <TableHead>Priority</TableHead>
//                     <TableHead className="w-40">Progress</TableHead>
//                     <TableHead>Status</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {correctiveActions.map((a) => (
//                     <TableRow key={a.id}>
//                       <TableCell className="font-mono text-xs">
//                         {a.id}
//                       </TableCell>
//                       <TableCell className="font-medium">
//                         {a.description}
//                       </TableCell>
//                       <TableCell className="font-mono text-xs text-muted-foreground">
//                         {a.findingId}
//                       </TableCell>
//                       <TableCell className="text-sm">{a.assignedTo}</TableCell>
//                       <TableCell className="text-sm">{a.dueDate}</TableCell>
//                       <TableCell>
//                         <Badge
//                           variant={
//                             a.priority === "Critical" || a.priority === "High"
//                               ? "destructive"
//                               : "secondary"
//                           }
//                           className="text-xs"
//                         >
//                           {a.priority}
//                         </Badge>
//                       </TableCell>
//                       <TableCell>
//                         <div className="flex items-center gap-2">
//                           <Progress value={a.progress} className="h-1.5" />
//                           <span className="text-xs text-muted-foreground w-8">
//                             {a.progress}%
//                           </span>
//                         </div>
//                       </TableCell>
//                       <TableCell>
//                         <span
//                           className={`px-2 py-0.5 text-xs rounded-full ${actionStatusColor[a.status]}`}
//                         >
//                           {a.status}
//                         </span>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </Card>
//           </TabsContent>

//           {/* REPORTS */}
//           <TabsContent value="reports">
//             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
//               {[
//                 {
//                   name: "Audit Summary",
//                   desc: "Detailed summary per audit including scores and sections.",
//                 },
//                 {
//                   name: "Findings Report",
//                   desc: "All findings filtered by status, risk, and owner.",
//                 },
//                 {
//                   name: "Action Tracker",
//                   desc: "Remediation progress across all corrective actions.",
//                 },
//                 {
//                   name: "Compliance Scorecard",
//                   desc: "Weighted compliance scoring across the org.",
//                 },
//                 {
//                   name: "Department Compliance",
//                   desc: "Comparative report across departments.",
//                 },
//                 {
//                   name: "Client Compliance",
//                   desc: "Per-client compliance posture and trends.",
//                 },
//                 {
//                   name: "Executive Summary",
//                   desc: "Board-level overview of compliance state.",
//                 },
//               ].map((r) => (
//                 <Card key={r.name} className="p-5 shadow-card tilt-card">
//                   <div className="flex items-center gap-2 mb-2">
//                     <FileText className="h-4 w-4 text-foreground" />
//                     <h4 className="font-semibold text-foreground">{r.name}</h4>
//                   </div>
//                   <p className="text-sm text-muted-foreground mb-4">{r.desc}</p>
//                   <div className="flex gap-2">
//                     <Button
//                       size="sm"
//                       variant="outline"
//                       className="flex-1"
//                       onClick={() =>
//                         handleNotImplemented(`${r.name} exported as PDF`)
//                       }
//                     >
//                       PDF
//                     </Button>
//                     <Button
//                       size="sm"
//                       variant="outline"
//                       className="flex-1"
//                       onClick={() =>
//                         handleNotImplemented(`${r.name} exported as Excel`)
//                       }
//                     >
//                       Excel
//                     </Button>
//                     <Button
//                       size="sm"
//                       variant="outline"
//                       className="flex-1"
//                       onClick={() =>
//                         handleNotImplemented(`${r.name} exported as CSV`)
//                       }
//                     >
//                       CSV
//                     </Button>
//                   </div>
//                 </Card>
//               ))}
//             </div>
//           </TabsContent>

//           {/* SETTINGS */}
//           <TabsContent value="settings" className="space-y-4">
//             <Card className="p-5 shadow-card">
//               <h3 className="font-semibold text-foreground mb-1">
//                 Escalation Workflow
//               </h3>
//               <p className="text-xs text-muted-foreground mb-4">
//                 Automatic notifications for overdue corrective actions.
//               </p>
//               <div className="space-y-2">
//                 {escalationRules.map((r) => (
//                   <div
//                     key={r.day}
//                     className="flex items-center gap-4 rounded-lg border border-border p-3"
//                   >
//                     <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-foreground/5 border border-border">
//                       <Bell className="h-4 w-4" />
//                     </div>
//                     <div className="flex-1">
//                       <p className="font-medium text-foreground text-sm">
//                         Day {r.day}
//                         {r.day > 0 ? " overdue" : ""}
//                       </p>
//                       <p className="text-xs text-muted-foreground">
//                         {r.action}
//                       </p>
//                     </div>
//                     <Badge variant="outline">Active</Badge>
//                   </div>
//                 ))}
//                 <div className="flex items-center gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
//                   <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
//                     <AlertTriangle className="h-4 w-4" />
//                   </div>
//                   <div className="flex-1">
//                     <p className="font-medium text-foreground text-sm">
//                       Critical findings
//                     </p>
//                     <p className="text-xs text-muted-foreground">
//                       Immediate notification to Executive Team and Compliance
//                       Admin.
//                     </p>
//                   </div>
//                   <Badge>Always on</Badge>
//                 </div>
//               </div>
//             </Card>

//             <Card className="p-5 shadow-card">
//               <h3 className="font-semibold text-foreground mb-1">
//                 Roles & Permissions
//               </h3>
//               <p className="text-xs text-muted-foreground mb-4">
//                 Respects the existing Kenley RBAC architecture.
//               </p>
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>Role</TableHead>
//                     <TableHead>Permissions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {[
//                     {
//                       role: "Compliance Admin",
//                       perm: "Full access — manage templates, audits, findings, actions, settings.",
//                     },
//                     {
//                       role: "Auditor",
//                       perm: "Create and conduct audits, raise findings, upload evidence.",
//                     },
//                     {
//                       role: "Manager",
//                       perm: "View findings and actions for their department.",
//                     },
//                     {
//                       role: "Staff",
//                       perm: "View and update actions assigned to them.",
//                     },
//                     {
//                       role: "Executive",
//                       perm: "Read-only access to dashboards and reports.",
//                     },
//                   ].map((r) => (
//                     <TableRow key={r.role}>
//                       <TableCell className="font-medium">{r.role}</TableCell>
//                       <TableCell className="text-sm text-muted-foreground">
//                         {r.perm}
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </Card>

//             <Card className="p-5 shadow-card">
//               <h3 className="font-semibold text-foreground mb-1">
//                 Notifications
//               </h3>
//               <p className="text-xs text-muted-foreground mb-4">
//                 Uses the existing notification framework.
//               </p>
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
//                 {[
//                   "Audit Assigned",
//                   "Audit Due",
//                   "Audit Overdue",
//                   "Finding Assigned",
//                   "Action Assigned",
//                   "Action Overdue",
//                   "Finding Closed",
//                   "Audit Completed",
//                 ].map((n) => (
//                   <div
//                     key={n}
//                     className="flex items-center gap-2 rounded-lg border border-border p-2"
//                   >
//                     <CheckCircle2 className="h-3.5 w-3.5 text-success" />
//                     {n}
//                   </div>
//                 ))}
//               </div>
//             </Card>
//           </TabsContent>
//         </Tabs>
//       </motion.div>
//     </main>
//   );
// };

// export default ComplianceAuditPage;

"use client";

import { useMemo, useState, useEffect } from "react";
import PageBanner from "@/components/dashboard/PageBanner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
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
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  AlertTriangle,
  Clock,
  ShieldCheck,
  FileWarning,
  CalendarClock,
  Plus,
  Search,
  FileText,
  Upload,
  Download,
  FileSpreadsheet,
  FileImage,
  TrendingUp,
  Activity,
  Layers,
  BookOpen,
  Bell,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  audits,
  findings,
  correctiveActions,
  evidence,
  templates,
  activity,
  complianceTrend,
  findingsTrend,
  riskDistribution,
  escalationRules,
} from "@/components/audit/complianceAuditData";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { toast } from "sonner";
import { createClient } from "@/lib/superbase/clientUtils";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const riskColor = {
  Low: "bg-muted text-foreground",
  Medium: "bg-warning/15 text-warning-foreground border border-warning/30",
  High: "bg-destructive/15 text-destructive border border-destructive/30",
  Critical: "bg-destructive text-destructive-foreground",
};

const auditStatusColor = {
  Draft: "bg-muted text-muted-foreground",
  "In Progress": "bg-primary/15 text-primary border border-primary/30",
  Review: "bg-warning/15 text-warning-foreground border border-warning/30",
  Completed: "bg-success/15 text-success border border-success/30",
  Archived: "bg-muted text-muted-foreground",
};

const findingStatusColor = {
  Open: "bg-destructive/15 text-destructive",
  Assigned: "bg-primary/15 text-primary",
  "In Progress": "bg-warning/15 text-warning-foreground",
  "Awaiting Review": "bg-accent text-accent-foreground",
  Closed: "bg-success/15 text-success",
};

const actionStatusColor = {
  Open: "bg-muted text-muted-foreground",
  "In Progress": "bg-primary/15 text-primary",
  Completed: "bg-warning/15 text-warning-foreground",
  Verified: "bg-success/15 text-success",
  Closed: "bg-success/15 text-success",
};

const RISK_COLORS = [
  "hsl(var(--muted-foreground))",
  "hsl(45 90% 55%)",
  "hsl(20 90% 55%)",
  "hsl(0 75% 50%)",
];

const KpiCard = ({ icon: Icon, label, value, hint, accent }) => (
  <motion.div variants={item}>
    <Card className="tilt-card p-5 shadow-card relative overflow-hidden">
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
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/5 border border-border">
          <Icon className="h-5 w-5 text-foreground" />
        </div>
      </div>
    </Card>
  </motion.div>
);

const ComplianceAuditPage = () => {
  const supabase = createClient();
  const [query, setQuery] = useState("");
  const [newAuditOpen, setNewAuditOpen] = useState(false);
  const [newFindingOpen, setNewFindingOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Database Live States
  const [dbAudits, setDbAudits] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoadingAudits, setIsLoadingAudits] = useState(true);
  const [currentUser, setCurrentUser] = useState("Guest User");

  // Dropdown States fueled directly from profiles
  const [usersList, setUsersList] = useState([]);
  const [adminsList, setAdminsList] = useState([]);

  // Form State Setup
  const [formData, setFormData] = useState({
    name: "",
    type: "internal",
    frequency: "One-Time",
    client: "",
    department: "",
    auditor: "",
    dueDate: "",
    templateId: "",
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // 1. Core Profile Identity Resolver
  const getActiveUser = async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      setCurrentUser("Guest User");
      return;
    }
    const metadataName =
      user.user_metadata?.full_name || user.user_metadata?.name;
    if (metadataName) {
      setCurrentUser(metadataName);
    } else {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();
      if (profile) setCurrentUser(profile.full_name);
    }
  };

  // 2. Fetch Live Audits
  const fetchAudits = async () => {
    setIsLoadingAudits(true);
    try {
      const { data, error } = await supabase
        .from("scheduled_audits")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDbAudits(data || []);
    } catch (error) {
      console.error("Error fetching audits:", error.message);
      toast.error("Failed to load audits from database");
    } finally {
      setIsLoadingAudits(false);
    }
  };

  // 3. Dropdown Populator matching actual columns (id, full_name, role)
  const fetchFormDropdownData = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .order("full_name", { ascending: true });

      if (error) throw error;

      if (profiles) {
        setUsersList(profiles);

        // Filter out profiles where the role is either 'admin' or 'hr'
        const filteredAuditors = profiles.filter(
          (p) =>
            p.role?.toLowerCase() === "admin" || p.role?.toLowerCase() === "hr",
        );
        setAdminsList(filteredAuditors); // This state feeds the Auditor dropdown select mapping
      }
    } catch (err) {
      console.error("Error getting form setup records:", err.message);
    }
  };

  useEffect(() => {
    getActiveUser();
    fetchAudits();
    fetchFormDropdownData();
  }, []);

  // When Client is chosen, dynamically set both client name and auto-extract their profile role
  const handleClientChange = (profileId) => {
    const selectedProfile = usersList.find((u) => u.id === profileId);
    if (selectedProfile) {
      setFormData((prev) => ({
        ...prev,
        client: selectedProfile.full_name,
        department: selectedProfile.role
          ? selectedProfile.role.replace("_", " ")
          : "No Role Assigned",
      }));
    }
  };

  // Filter computations for the live list view
  const dynamicFilteredAudits = useMemo(() => {
    return dbAudits.filter((a) => {
      const matchesSearch =
        !query ||
        a.name?.toLowerCase().includes(query.toLowerCase()) ||
        a.id?.toLowerCase().includes(query.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        a.status?.toLowerCase() === statusFilter.toLowerCase() ||
        (statusFilter === "progress" && a.status === "In Progress");

      return matchesSearch && matchesStatus;
    });
  }, [dbAudits, query, statusFilter]);

  const stats = useMemo(() => {
    const active = audits.filter(
      (a) =>
        a.status === "In Progress" ||
        a.status === "Draft" ||
        a.status === "Review",
    ).length;
    const openFindings = findings.filter((f) => f.status !== "Closed").length;
    const overdueActions = correctiveActions.filter(
      (a) =>
        new Date(a.dueDate) < new Date("2026-06-01") &&
        a.status !== "Verified" &&
        a.status !== "Closed",
    ).length;
    const completed = audits.filter((a) => a.status === "Completed");
    const compliance = completed.length
      ? Math.round(
          completed.reduce((s, a) => s + a.score, 0) / completed.length,
        )
      : 0;
    const highRisk = findings.filter(
      (f) => f.risk === "High" || f.risk === "Critical",
    ).length;
    const dueThisMonth = audits.filter((a) =>
      a.dueDate.startsWith("2026-06"),
    ).length;
    return {
      active,
      openFindings,
      overdueActions,
      compliance,
      highRisk,
      dueThisMonth,
    };
  }, []);

  const handleCreateAudit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.dueDate) {
      toast.error("Please specify a name and scheduled due date");
      return;
    }

    setIsSubmitting(true);

    try {
      const triggerDay = formData.frequency === "Weekly" ? 5 : null;

      const { error } = await supabase.from("scheduled_audits").insert([
        {
          name: formData.name,
          type: formData.type,
          frequency: formData.frequency,
          client: formData.client || null,
          department: formData.department || null,
          auditor_name: formData.auditor || null,
          due_date: formData.dueDate,
          template_id: formData.templateId || null,
          trigger_day_of_week: triggerDay,
          status: "Draft",
        },
      ]);

      if (error) throw error;

      toast.success("Audit entry generated and pushed to database!");
      setNewAuditOpen(false);

      setFormData({
        name: "",
        type: "internal",
        frequency: "One-Time",
        client: "",
        department: "",
        auditor: "",
        dueDate: "",
        templateId: "",
      });

      // Refresh list instantly
      await fetchAudits();
    } catch (error) {
      console.error("Database Save Execution Error:", error.message);
      toast.error(`Insertion Failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNotImplemented = (label) => toast.success(`${label} — saved`);

  return (
    <main>
      <PageBanner
        title="Compliance Audit"
        subtitle="Conduct internal audits, manage findings, track remediation, and demonstrate continuous compliance readiness."
        category="compliance"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <Tabs defaultValue="dashboard" className="space-y-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <TabsList className="flex flex-wrap h-auto">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="audits">Audits</TabsTrigger>
              <TabsTrigger value="findings">Findings</TabsTrigger>
              <TabsTrigger value="actions">Corrective Actions</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search audits, findings, evidence..."
                  className="pl-9 h-9 w-64"
                />
              </div>
              <Dialog open={newAuditOpen} onOpenChange={setNewAuditOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" /> New Audit
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Schedule New Audit</DialogTitle>
                    <DialogDescription>
                      Create a one-time or recurring audit from a template.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateAudit} className="space-y-3">
                    <div>
                      <Label htmlFor="audit-name">
                        Audit Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="audit-name"
                        value={formData.name}
                        onChange={(e) =>
                          handleInputChange("name", e.target.value)
                        }
                        placeholder="e.g. Weekly Care Compliance Audit"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="audit-type">Audit Type</Label>
                        <Select
                          value={formData.type}
                          onValueChange={(val) =>
                            handleInputChange("type", val)
                          }
                        >
                          <SelectTrigger id="audit-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="internal">Internal</SelectItem>
                            <SelectItem value="compliance">
                              Compliance
                            </SelectItem>
                            <SelectItem value="regulatory">
                              Regulatory
                            </SelectItem>
                            <SelectItem value="external">External</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="audit-frequency">Frequency</Label>
                        <Select
                          value={formData.frequency}
                          onValueChange={(val) =>
                            handleInputChange("frequency", val)
                          }
                        >
                          <SelectTrigger id="audit-frequency">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="One-Time">One-Time</SelectItem>
                            <SelectItem value="Weekly">
                              Weekly (Every Friday)
                            </SelectItem>
                            <SelectItem value="Monthly">Monthly</SelectItem>
                            <SelectItem value="Quarterly">Quarterly</SelectItem>
                            <SelectItem value="Annually">Annually</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Client Selection (All profiles mapped dynamically) */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="audit-client">Client</Label>
                        <Select onValueChange={handleClientChange}>
                          <SelectTrigger id="audit-client">
                            <SelectValue placeholder="Select Profile Account" />
                          </SelectTrigger>
                          <SelectContent>
                            {usersList.map((u) => (
                              <SelectItem key={u.id} value={u.id}>
                                {u.full_name || "Unnamed profile"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Department Input (Automatically shows the chosen client's role) */}
                      <div>
                        <Label htmlFor="audit-dept">Department / Role</Label>
                        <Input
                          id="audit-dept"
                          value={formData.department}
                          readOnly
                          placeholder="Auto-derived from role"
                          className="bg-muted text-muted-foreground font-medium cursor-not-allowed"
                        />
                      </div>
                    </div>

                    {/* Auditor Selector (Populates using profiles with 'admin' structural roles) */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="audit-auditor">Auditor</Label>
                        <Select
                          value={formData.auditor}
                          onValueChange={(val) =>
                            handleInputChange("auditor", val)
                          }
                        >
                          <SelectTrigger id="audit-auditor">
                            <SelectValue placeholder="Assign Admin" />
                          </SelectTrigger>
                          <SelectContent>
                            {adminsList.length === 0 ? (
                              <SelectItem value="none" disabled>
                                No designated admins found
                              </SelectItem>
                            ) : (
                              adminsList.map((admin) => (
                                <SelectItem
                                  key={admin.id}
                                  value={admin.full_name}
                                >
                                  {admin.full_name}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="audit-date">
                          Due Date <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="audit-date"
                          type="date"
                          value={formData.dueDate}
                          onChange={(e) =>
                            handleInputChange("dueDate", e.target.value)
                          }
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="audit-template">Template</Label>
                      <Select
                        value={formData.templateId}
                        onValueChange={(val) =>
                          handleInputChange("templateId", val)
                        }
                      >
                        <SelectTrigger id="audit-template">
                          <SelectValue placeholder="Select template blueprint" />
                        </SelectTrigger>
                        <SelectContent>
                          {templates.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <DialogFooter className="pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setNewAuditOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          "Create Audit"
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* DASHBOARD */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <KpiCard
                icon={ClipboardCheck}
                label="Active Audits"
                value={stats.active}
                hint="Draft, In Progress, Review"
                accent="hsl(54 100% 70%)"
              />
              <KpiCard
                icon={FileWarning}
                label="Open Findings"
                value={stats.openFindings}
                hint="Across all audits"
                accent="hsl(20 90% 60%)"
              />
              <KpiCard
                icon={Clock}
                label="Overdue Actions"
                value={stats.overdueActions}
                hint="Past due, not closed"
                accent="hsl(0 80% 60%)"
              />
              <KpiCard
                icon={ShieldCheck}
                label="Compliance Score"
                value={`${stats.compliance}%`}
                hint="Avg. completed audits"
                accent="hsl(140 60% 55%)"
              />
              <KpiCard
                icon={AlertTriangle}
                label="High-Risk"
                value={stats.highRisk}
                hint="High + Critical findings"
                accent="hsl(0 75% 55%)"
              />
              <KpiCard
                icon={CalendarClock}
                label="Due This Month"
                value={stats.dueThisMonth}
                hint="Audits scheduled"
                accent="hsl(210 80% 60%)"
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-5 shadow-card">
                <div className="mb-3">
                  <h3 className="font-semibold text-foreground">
                    Risk Distribution
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Across all open findings
                  </p>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {riskDistribution.map((_, i) => (
                        <Cell key={i} fill={RISK_COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              <Card className="p-5 shadow-card">
                <div className="mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-foreground" />
                  <h3 className="font-semibold text-foreground">
                    Recent Activity
                  </h3>
                </div>
                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {activity.map((a) => (
                    <div key={a.id} className="flex gap-3 text-sm">
                      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-foreground" />
                      <div className="flex-1">
                        <p className="text-foreground leading-tight">
                          {a.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {a.user} · {a.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* AUDITS TAB - LINKED DIRECTLY TO DATABASE */}
          <TabsContent value="audits">
            <Card className="shadow-card">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">All Audits</h3>
                  <p className="text-xs text-muted-foreground">
                    {isLoadingAudits
                      ? "Loading records..."
                      : `${dynamicFilteredAudits.length} database audits`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-36 h-9">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="progress">In Progress</SelectItem>
                      <SelectItem value="review">Review</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Audit</TableHead>
                    <TableHead>Client / Dept</TableHead>
                    <TableHead>Auditor</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Frequency</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Score</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingAudits ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-8 text-muted-foreground"
                      >
                        <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                        Syncing live data lists...
                      </TableCell>
                    </TableRow>
                  ) : dynamicFilteredAudits.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-8 text-muted-foreground"
                      >
                        No scheduled audits found inside table matching search
                        criteria.
                      </TableCell>
                    </TableRow>
                  ) : (
                    dynamicFilteredAudits.map((a) => (
                      <TableRow
                        key={a.id}
                        className="cursor-pointer hover:bg-muted/40 transition-colors"
                      >
                        <TableCell className="text-sm">
                          {a.created_at
                            ? new Date(a.created_at).toLocaleDateString()
                            : "—"}
                        </TableCell>
                        <TableCell className="font-medium">{a.name}</TableCell>
                        <TableCell className="text-sm">
                          <div>{a.client || "—"}</div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {a.department || "—"}
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">
                          {a.auditor_name || "Unassigned"}
                        </TableCell>
                        <TableCell className="text-sm">
                          {a.due_date
                            ? new Date(a.due_date).toLocaleDateString()
                            : "—"}
                        </TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="secondary" className="font-normal">
                            {a.frequency}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-0.5 text-xs rounded-full ${auditStatusColor[a.status] || "bg-muted"}`}
                          >
                            {a.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {a.score && a.score > 0 ? `${a.score}%` : "—"}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* FINDINGS */}
          <TabsContent value="findings" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={newFindingOpen} onOpenChange={setNewFindingOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-2">
                    <Plus className="h-4 w-4" /> Raise Finding
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Raise New Finding</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3">
                    <div>
                      <Label>Title</Label>
                      <Input placeholder="Short finding title" />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea rows={3} />
                    </div>
                    <div>
                      <Label>Root Cause</Label>
                      <Textarea rows={2} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Risk Rating</Label>
                        <Select defaultValue="Medium">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {["Low", "Medium", "High", "Critical"].map((r) => (
                              <SelectItem key={r} value={r}>
                                {r}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Due Date</Label>
                        <Input type="date" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label>Department</Label>
                        <Input />
                      </div>
                      <div>
                        <Label>Owner</Label>
                        <Input />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() => setNewFindingOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={() => {
                        setNewFindingOpen(false);
                        handleNotImplemented("Finding raised");
                      }}
                    >
                      Raise
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <Card className="shadow-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Number</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Audit</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Risk</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {findings.map((f) => (
                    <TableRow key={f.id}>
                      <TableCell className="font-mono text-xs">
                        {f.number}
                      </TableCell>
                      <TableCell className="font-medium">{f.title}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {f.audit}
                      </TableCell>
                      <TableCell className="text-sm">{f.owner}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full ${riskColor[f.risk]}`}
                        >
                          {f.risk}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">{f.dueDate}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full ${findingStatusColor[f.status]}`}
                        >
                          {f.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* CORRECTIVE ACTIONS */}
          <TabsContent value="actions" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-4">
              {["Open", "In Progress", "Completed", "Verified"].map((s) => {
                const count = correctiveActions.filter(
                  (a) => a.status === s,
                ).length;
                return (
                  <Card key={s} className="p-4 shadow-card">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {s}
                    </p>
                    <p className="text-2xl font-bold mt-1">{count}</p>
                  </Card>
                );
              })}
            </div>
            <Card className="shadow-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Finding</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="w-40">Progress</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {correctiveActions.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-mono text-xs">
                        {a.id}
                      </TableCell>
                      <TableCell className="font-medium">
                        {a.description}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {a.findingId}
                      </TableCell>
                      <TableCell className="text-sm">{a.assignedTo}</TableCell>
                      <TableCell className="text-sm">{a.dueDate}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            a.priority === "Critical" || a.priority === "High"
                              ? "destructive"
                              : "secondary"
                          }
                          className="text-xs"
                        >
                          {a.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={a.progress} className="h-1.5" />
                          <span className="text-xs text-muted-foreground w-8">
                            {a.progress}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full ${actionStatusColor[a.status]}`}
                        >
                          {a.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* REPORTS */}
          <TabsContent value="reports">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  name: "Audit Summary",
                  desc: "Detailed summary per audit including scores and sections.",
                },
                {
                  name: "Findings Report",
                  desc: "All findings filtered by status, risk, and owner.",
                },
                {
                  name: "Action Tracker",
                  desc: "Remediation progress across all corrective actions.",
                },
                {
                  name: "Compliance Scorecard",
                  desc: "Weighted compliance scoring across the org.",
                },
                {
                  name: "Department Compliance",
                  desc: "Comparative report across departments.",
                },
                {
                  name: "Client Compliance",
                  desc: "Per-client compliance posture and trends.",
                },
                {
                  name: "Executive Summary",
                  desc: "Board-level overview of compliance state.",
                },
              ].map((r) => (
                <Card key={r.name} className="p-5 shadow-card tilt-card">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-4 w-4 text-foreground" />
                    <h4 className="font-semibold text-foreground">{r.name}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{r.desc}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        handleNotImplemented(`${r.name} exported as PDF`)
                      }
                    >
                      PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        handleNotImplemented(`${r.name} exported as Excel`)
                      }
                    >
                      Excel
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        handleNotImplemented(`${r.name} exported as CSV`)
                      }
                    >
                      CSV
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* SETTINGS */}
          <TabsContent value="settings" className="space-y-4">
            <Card className="p-5 shadow-card">
              <h3 className="font-semibold text-foreground mb-1">
                Escalation Workflow
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Automatic notifications for overdue corrective actions.
              </p>
              <div className="space-y-2">
                {escalationRules.map((r) => (
                  <div
                    key={r.day}
                    className="flex items-center gap-4 rounded-lg border border-border p-3"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-foreground/5 border border-border">
                      <Bell className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground text-sm">
                        Day {r.day}
                        {r.day > 0 ? " overdue" : ""}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {r.action}
                      </p>
                    </div>
                    <Badge variant="outline">Active</Badge>
                  </div>
                ))}
                <div className="flex items-center gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground text-sm">
                      Critical findings
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Immediate notification to Executive Team and Compliance
                      Admin.
                    </p>
                  </div>
                  <Badge>Always on</Badge>
                </div>
              </div>
            </Card>

            <Card className="p-5 shadow-card">
              <h3 className="font-semibold text-foreground mb-1">
                Roles & Permissions
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Respects the existing Kenley RBAC architecture.
              </p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead>Permissions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    {
                      role: "Compliance Admin",
                      perm: "Full access — manage templates, audits, findings, actions, settings.",
                    },
                    {
                      role: "Auditor",
                      perm: "Create and conduct audits, raise findings, upload evidence.",
                    },
                    {
                      role: "Manager",
                      perm: "View findings and actions for their department.",
                    },
                    {
                      role: "Staff",
                      perm: "View and update actions assigned to them.",
                    },
                    {
                      role: "Executive",
                      perm: "Read-only access to dashboards and reports.",
                    },
                  ].map((r) => (
                    <TableRow key={r.role}>
                      <TableCell className="font-medium">{r.role}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {r.perm}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>

            <Card className="p-5 shadow-card">
              <h3 className="font-semibold text-foreground mb-1">
                Notifications
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Uses the existing notification framework.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                {[
                  "Audit Assigned",
                  "Audit Due",
                  "Audit Overdue",
                  "Finding Assigned",
                  "Action Assigned",
                  "Action Overdue",
                  "Finding Closed",
                  "Audit Completed",
                ].map((n) => (
                  <div
                    key={n}
                    className="flex items-center gap-2 rounded-lg border border-border p-2"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                    {n}
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </main>
  );
};

export default ComplianceAuditPage;
