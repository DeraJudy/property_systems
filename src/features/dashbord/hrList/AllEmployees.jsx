// "use client";

// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import JSZip from "jszip";
// import { saveAs } from "file-saver";
// import * as XLSX from "xlsx";
// import DataTableHeader from "@/components/dashboard/DataTableHeader";
// import StatusBadge from "@/components/dashboard/StatusBadge";
// import { Card } from "@/components/ui/card";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { motion } from "framer-motion";
// import {
//   ShieldCheck,
//   CalendarClock,
//   Users,
//   Trash2,
//   AlertCircle,
//   Edit,
//   Download,
//   RefreshCw,
//   Plus,
//   FileSpreadsheet,
//   Loader2, Search
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { supabase } from "@/lib/superbase/client";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { toast } from "sonner";

// import PageBanner from "@/components/dashboard/PageBanner";

// const container = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
// const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

// const AllEmployees = () => {
//   const [employeeList, setEmployeeList] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const router = useRouter();

//   const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
//   const [employeeToDelete, setEmployeeToDelete] = useState(null);
//   const [deleteConfirmation, setDeleteConfirmation] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);

//   const [searchTerm, setSearchTerm] = useState("");

//   useEffect(() => {
//     fetchEmployees();
//   }, []);

//   const fetchEmployees = async () => {
//     setLoading(true);
//     const { data, error } = await supabase.from("employees").select("*");
//     if (!error) setEmployeeList(data || []);
//     setLoading(false);
//   };

//   // --- Search Filtering Logic ---
// const filteredEmployees = employeeList.filter((employee) => {
//   const searchLower = searchTerm.toLowerCase();
//   return (
//     employee.full_name?.toLowerCase().includes(searchLower) ||
//     employee.job_role?.toLowerCase().includes(searchLower) ||
//     employee.email_address?.toLowerCase().includes(searchLower)
//   );
// });

//   const getAllFiles = async (folder) => {
//   // 🚨 HARD GUARD (this fixes your error)
//   if (!folder || typeof folder !== "string" || folder.trim() === "") {
//     throw new Error("Invalid folder path passed to Supabase");
//   }

//   const { data, error } = await supabase.storage
//     .from("employee-docs")
//     .list(folder);

//   if (error) throw error;

//   let files = [];

//   for (const item of data) {
//     const fullPath = `${folder}/${item.name}`;

//     if (item.metadata) {
//       files.push(fullPath);
//     } else {
//       const nested = await getAllFiles(fullPath);
//       files = files.concat(nested);
//     }
//   }

//   return files;
// };

//   const getAllFilesFlat = async (folderName) => {
//   const { data, error } = await supabase.storage
//     .from("employee-docs")
//     .list("", {
//       limit: 1000
//     });

//   if (error) throw error;

//   // 🔥 filter EVERYTHING under folder
//   return data
//     .map(item => item.name)
//     .filter(name => name.startsWith(folderName + "/"));
// };

// const handleDeleteEmployee = async () => {
//   if (deleteConfirmation !== "DELETE" || !employeeToDelete) return;

//   setIsDeleting(true);
//   try {
//     // 1. Collect all storage paths
//     const pathsToDelete = [];

//     // Fields that contain URLs
//     const storageFields = [
//       "evidence_address_url",
//       "photo_id_url",
//       "signed_app_url",
//       "rtw_check_url",
//       "insurance_url",
//       "dbs_doc_url",
//       "ref1_doc_url",
//       "ref2_doc_url",
//       "induction_checklist_url",
//       "training_record_url",
//       "appraisal_doc_url"
//     ];

//     // Function to extract relative path from a full Supabase URL
//     const getCleanPath = (url) => {
//       if (!url) return null;
//       try {
//         // If it's a full URL, split it to get the path after the bucket name
//         if (url.includes("/employee-docs/")) {
//           const path = url.split("/employee-docs/")[1];
//           return decodeURIComponent(path); // Fixes spaces/special chars
//         }
//         // If it's already a relative path, just decode it
//         return decodeURIComponent(url);
//       } catch (e) {
//         return null;
//       }
//     };

//     // Process Single Fields
//     storageFields.forEach((field) => {
//       const path = getCleanPath(employeeToDelete[field]);
//       if (path) pathsToDelete.push(path);
//     });

//     // Process Array Fields (Qualifications, Supervisions, etc.)
//     [
//       ...(employeeToDelete.qualifications || []),
//       ...(employeeToDelete.supervisions || []),
//       ...(employeeToDelete.other_documents || [])
//     ].forEach(doc => {
//       const path = getCleanPath(doc.file_path || doc.url);
//       if (path) pathsToDelete.push(path);
//     });

//     // 2. Storage Cleanup (Must happen before DB delete)
//     if (pathsToDelete.length > 0) {
//       console.log("Attempting to delete files:", pathsToDelete);

//       const { error: storageError } = await supabase.storage
//         .from("employee-docs")
//         .remove(pathsToDelete);

//       if (storageError) {
//         console.error("Storage cleanup warning:", storageError.message);
//         // We continue anyway so the DB record can be removed
//       }
//     }

//     // 3. Database Delete
//     const { error: dbError } = await supabase
//       .from("employees")
//       .delete()
//       .eq("id", employeeToDelete.id);

//     if (dbError) throw dbError;

//     // UI Updates
//     toast.success("Employee and all associated files removed");
//     setEmployeeToDelete(null);
//     setDeleteConfirmation("");
//     setIsDeleteDialogOpen(false);

//     // Refresh the table
//     if (typeof fetchEmployees === "function") {
//       fetchEmployees();
//     }

//   } catch (err) {
//     console.error("Deletion Error:", err);
//     toast.error("Could not complete deletion");
//   } finally {
//     setIsDeleting(false);
//   }
// };

//   // --- Spreadsheet Export Logic ---
//   const exportAllEmployees = () => {
//     if (employeeList.length === 0) return;
//     const headers = ["Full Name", "Job Role", "Email", "DOB", "Start Date", "DBS #", "Induction", "File Link"];
//     const dataRows = employeeList.map((e) => [
//       e.full_name, e.job_role, e.email_address, e.dob, e.start_date,
//       e.dbs_number || "N/A", e.induction_completed_date ? "Completed" : "Incomplete", e.photo_id_url || ""
//     ]);
//     const worksheet = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Staff Directory");
//     XLSX.writeFile(workbook, `Staff_Directory_${new Date().toISOString().split('T')[0]}.xlsx`);
//   };

//   const downloadEmployeeData = (employee, ev) => {
//     if (ev) ev.stopPropagation();
//     const rows = [
//       ["Employee", employee.full_name],
//       ["Role", employee.job_role],
//       ["Email", employee.email_address],
//     ];
//     const worksheet = XLSX.utils.aoa_to_sheet(rows);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
//     XLSX.writeFile(workbook, `${employee.full_name}_Report.xlsx`);
//   };

//   const handleDownloadAll = async (employee) => {
//   const toastId = toast.loading(`Preparing documents for ${employee.full_name}...`);

//   try {
//     const zip = new JSZip();
//     const folder = zip.folder(`${employee.full_name}_Documents`);
//     const spreadsheetData = [];

//     // 1. List all files in the employee's storage folder
//     // Based on your AddEmployee.jsx code, path is: employeeId/category/filename
//     const { data: categories, error: listError } = await supabase
//       .storage
//       .from("employee-docs")
//       .list(employee.id.toString());

//     if (listError) throw listError;

//     // 2. Loop through categories (Staff Documents, Qualifications, etc.)
//     for (const cat of categories) {
//       const { data: files } = await supabase
//         .storage
//         .from("employee-docs")
//         .list(`${employee.id}/${cat.name}`);

//       if (files) {
//         for (const file of files) {
//           const filePath = `${employee.id}/${cat.name}/${file.name}`;

//           // Download file blob
//           const { data: blob, error: downloadError } = await supabase
//             .storage
//             .from("employee-docs")
//             .download(filePath);

//           if (blob) {
//             // Add to ZIP folder
//             folder.file(`${cat.name}/${file.name}`, blob);

//             // Get Public URL for the spreadsheet
//             const { data: urlData } = supabase
//               .storage
//               .from("employee-docs")
//               .getPublicUrl(filePath);

//             spreadsheetData.push({
//               Category: cat.name,
//               FileName: file.name,
//               OnlineViewLink: urlData.publicUrl
//             });
//           }
//         }
//       }
//     }

//     // 3. Create the Spreadsheet
//     const ws = XLSX.utils.json_to_sheet(spreadsheetData);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Document Links");

//     // Convert workbook to buffer
//     const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
//     folder.file("Document_Index_Links.xlsx", excelBuffer);

//     // 4. Generate and save the ZIP
//     const content = await zip.generateAsync({ type: "blob" });
//     saveAs(content, `${employee.full_name}_All_Docs.zip`);

//     toast.success("Download complete!", { id: toastId });
//   } catch (error) {
//     console.error("Error generating bundle:", error);
//     toast.error("Failed to bundle documents.", { id: toastId });
//   }
// };

//   // --- Stats Calculations ---
//   const complianceIssuesList = employeeList.filter(e => !e.dbs_number || !e.induction_completed_date);
//   const expiringContractsList = employeeList.filter(e => e.last_appraisal_date === null);
//   const totalEmployees = employeeList.length;
//   const dbsCompliant = employeeList.filter(e => e.dbs_number).length;
//   const dbsPercent = totalEmployees ? Math.round((dbsCompliant / totalEmployees) * 100) : 0;

//   const EmployeeTable = ({ data, emptyMessage = "No records found." }) => {
//   if (data.length === 0) return <Card className="p-20 text-center">{emptyMessage}</Card>;
//   return (
//     <Card className="bg-[#FFFDD0]  border-[#e1dbd2] overflow-hidden">
//       <Table>
//         <TableHeader>
//           <TableRow>
//             {/* Arranged Header: Only Name and Actions */}
//             <TableHead className="font-bold text-black">Employee</TableHead>
//             <TableHead className="text-right font-bold text-[#123d2b]">Actions</TableHead>
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {data.map((e) => (
//             <TableRow key={e.id} className="hover:bg-[#e6f2ec] cursor-pointer" onClick={() => router.push(`/hrList/${e.id}`)}>
//               <TableCell className="font-medium text-black">{e.full_name}</TableCell>

//               <TableCell className="text-right" onClick={(ev) => ev.stopPropagation()}>
//                 <div className="flex justify-end gap-1">
//                   {/* <Button variant="ghost" size="sm" onClick={(ev) => downloadEmployeeData(e, ev)}>
//                     <Download className="h-4 w-4" />
//                   </Button> */}
//                   <Button
//   variant="outline"
//   size="sm"
//   onClick={(ev) => {
//     ev.stopPropagation(); // Prevents the row click (navigation) from firing
//     handleDownloadAll(e);  // Passes the employee object 'e'
//   }}
//   className="flex items-center gap-2 border-[#123d2b] text-[#123d2b] hover:bg-[#123d2b] hover:text-white"
// >
//   <Download className="h-4 w-4" />
// </Button>
//                   <Button variant="ghost" size="sm" onClick={() => router.push(`/hrList/${e.id}/edit`)}>
//                     <Edit className="h-4 w-4 text-black " />
//                   </Button>
//                   <Button variant="ghost" size="sm" onClick={() => { setEmployeeToDelete(e); setIsDeleteDialogOpen(true); }}>
//                     <Trash2 className="h-4 w-4 text-red-500" />
//                   </Button>
//                 </div>
//               </TableCell>
//             </TableRow>
//           ))}
//         </TableBody>
//       </Table>
//     </Card>
//   );
// };

//   if (loading) return <div className="p-10 text-center">Loading Workforce...</div>;

//   return (
//     <motion.div variants={container} initial="hidden" animate="show" className="p-6 min-h-screen space-y-6 ">

//       <PageBanner title="Workforce Directory" subtitle="Manage employee records and compliance" category="hr" />

//       <div className="flex justify-between items-center">
//         {/* <div>
//           <h2 className="font-black text-3xl text-black">Workforce Directory</h2>
//           <p className="text-[#6b7d74]">Manage employee records and compliance</p>
//         </div> */}
//         <div className="relative w-full max-w-sm">
//                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
//                   <Input
//                     placeholder="Search users..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                     className="pl-10 border-black/10 bg-white focus:ring-black"
//                   />
//                 </div>
//         <div className="flex gap-2">
//           <Button variant="outline" onClick={fetchEmployees}><RefreshCw className="mr-2 h-4 w-4 bg-[#FFFDD0] " /> Refresh</Button>
//           <Button variant="outline" onClick={exportAllEmployees}><FileSpreadsheet className="mr-2 h-4 w-4 bg-[#FFFDD0] " /> Export</Button>
//           <Button className="bg-black text-white hover:bg-[#123d2b]" onClick={() => router.push("/hrList/addEmployee")}><Plus className="mr-2 h-4 w-4" /> Add New Employee</Button>
//         </div>
//       </div>

//       <Tabs defaultValue="all">
//         <TabsList className="bg-[#ece7df]">
//           <TabsTrigger className="bg-[#FFFDD0]" value="all">All Staff</TabsTrigger>
//           {/* <TabsTrigger value="compliance">Compliance</TabsTrigger> */}
//         </TabsList>
//         <TabsContent value="all">
//   {/* Pass the filtered list here instead of employeeList */}
//   <EmployeeTable
//     data={filteredEmployees}
//     emptyMessage={searchTerm ? `No employees found matching "${searchTerm}"` : "No records found."}
//   />
// </TabsContent>
//         {/* <TabsContent value="all"><EmployeeTable data={employeeList} /></TabsContent> */}
//         {/* <TabsContent value="compliance"><EmployeeTable data={complianceIssuesList} /></TabsContent> */}
//       </Tabs>

//       <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
//         <DialogContent className="bg-[#fbf8f2]">
//           <DialogHeader>
//             <DialogTitle className="flex items-center gap-2"><AlertCircle className="text-red-600" /> Warning</DialogTitle>
//             <DialogDescription>
//               Permanently delete <b>{employeeToDelete?.full_name}</b> and all their files in <b>employee-docs</b>?
//             </DialogDescription>
//           </DialogHeader>
//           <div className="py-4 space-y-2">
//             <p className="text-sm">Type <span className="font-bold text-red-600">DELETE</span> to confirm:</p>
//             <Input value={deleteConfirmation} onChange={(e) => setDeleteConfirmation(e.target.value)} placeholder="DELETE" />
//           </div>
//           <DialogFooter>
//             <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
//             <Button disabled={deleteConfirmation !== "DELETE" || isDeleting} onClick={handleDeleteEmployee} className="bg-red-600">
//               {isDeleting ? <Loader2 className="animate-spin" /> : "Confirm Deletion"}
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>
//     </motion.div>
//   );
// };

// const StatCard = ({ icon, value, label, isPrimary, isWarning }) => (
//   <Card className={`p-4 border-[#e1dbd2] ${isPrimary ? 'bg-[#1f6b4a] text-white' : 'bg-white'}`}>
//     <div className="flex items-center gap-3">
//       <div className={`p-2 rounded ${isWarning ? 'bg-red-100 text-red-600' : 'bg-green-50 text-[#1f6b4a]'}`}>{icon}</div>
//       <div>
//         <p className="text-xl font-bold">{value}</p>
//         <p className="text-xs opacity-80">{label}</p>
//       </div>
//     </div>
//   </Card>
// );

// export default AllEmployees;






// "use client";

// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import JSZip from "jszip";
// import { saveAs } from "file-saver";
// import * as XLSX from "xlsx";
// import DataTableHeader from "@/components/dashboard/DataTableHeader";
// import StatusBadge from "@/components/dashboard/StatusBadge";
// import { Card } from "@/components/ui/card";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { motion } from "framer-motion";
// import {
//   ShieldCheck,
//   CalendarClock,
//   Users,
//   Trash2,
//   AlertCircle,
//   Edit,
//   Download,
//   RefreshCw,
//   Plus,
//   FileSpreadsheet,
//   Loader2,
//   Search,
//   LayoutGrid,
//   List,
//   Folder, // Added icons for view switching
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { supabase } from "@/lib/superbase/client";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { toast } from "sonner";

// import PageBanner from "@/components/dashboard/PageBanner";

// const container = {
//   hidden: {},
//   show: { transition: { staggerChildren: 0.04 } },
// };
// const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

// const AllEmployees = () => {
//   const [employeeList, setEmployeeList] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [viewMode, setViewMode] = useState("folder"); // Default to folder view
//   const router = useRouter();

//   const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
//   const [employeeToDelete, setEmployeeToDelete] = useState(null);
//   const [deleteConfirmation, setDeleteConfirmation] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);

//   const [searchTerm, setSearchTerm] = useState("");

//   useEffect(() => {
//     fetchEmployees();
//   }, []);

//   const fetchEmployees = async () => {
//     setLoading(true);
//     const { data, error } = await supabase.from("employees").select("*");
//     if (!error) setEmployeeList(data || []);
//     setLoading(false);
//   };

//   // --- Search Filtering Logic ---
//   const filteredEmployees = employeeList.filter((employee) => {
//     const searchLower = searchTerm.toLowerCase();
//     return (
//       employee.full_name?.toLowerCase().includes(searchLower) ||
//       employee.job_role?.toLowerCase().includes(searchLower) ||
//       employee.email_address?.toLowerCase().includes(searchLower)
//     );
//   });

//   const getAllFiles = async (folder) => {
//     // 🚨 HARD GUARD (this fixes your error)
//     if (!folder || typeof folder !== "string" || folder.trim() === "") {
//       throw new Error("Invalid folder path passed to Supabase");
//     }

//     const { data, error } = await supabase.storage
//       .from("employee-docs")
//       .list(folder);

//     if (error) throw error;

//     let files = [];

//     for (const item of data) {
//       const fullPath = `${folder}/${item.name}`;

//       if (item.metadata) {
//         files.push(fullPath);
//       } else {
//         const nested = await getAllFiles(fullPath);
//         files = files.concat(nested);
//       }
//     }

//     return files;
//   };

//   const getAllFilesFlat = async (folderName) => {
//     const { data, error } = await supabase.storage
//       .from("employee-docs")
//       .list("", {
//         limit: 1000,
//       });

//     if (error) throw error;

//     // 🔥 filter EVERYTHING under folder
//     return data
//       .map((item) => item.name)
//       .filter((name) => name.startsWith(folderName + "/"));
//   };

//   const handleDeleteEmployee = async () => {
//   if (deleteConfirmation !== "DELETE" || !employeeToDelete) return;

//   setIsDeleting(true);
//   try {
//     // 1. Collect all storage paths
//     const pathsToDelete = [];

//     // Fields that contain URLs
//     const storageFields = [
//       "evidence_address_url",
//       "photo_id_url",
//       "signed_app_url",
//       "rtw_check_url",
//       "insurance_url",
//       "dbs_doc_url",
//       "ref1_doc_url",
//       "ref2_doc_url",
//       "induction_checklist_url",
//       "training_record_url",
//       "appraisal_doc_url"
//     ];

//     // Function to extract relative path from a full Supabase URL
//     const getCleanPath = (url) => {
//       if (!url) return null;
//       try {
//         // If it's a full URL, split it to get the path after the bucket name
//         if (url.includes("/employee-docs/")) {
//           const path = url.split("/employee-docs/")[1];
//           return decodeURIComponent(path); // Fixes spaces/special chars
//         }
//         // If it's already a relative path, just decode it
//         return decodeURIComponent(url);
//       } catch (e) {
//         return null;
//       }
//     };

//     // Process Single Fields
//     storageFields.forEach((field) => {
//       const path = getCleanPath(employeeToDelete[field]);
//       if (path) pathsToDelete.push(path);
//     });

//     // Process Array Fields (Qualifications, Supervisions, etc.)
//     [
//       ...(employeeToDelete.qualifications || []),
//       ...(employeeToDelete.supervisions || []),
//       ...(employeeToDelete.other_documents || [])
//     ].forEach(doc => {
//       const path = getCleanPath(doc.file_path || doc.url);
//       if (path) pathsToDelete.push(path);
//     });

//     // 2. Storage Cleanup (Must happen before DB delete)
//     if (pathsToDelete.length > 0) {
//       console.log("Attempting to delete files:", pathsToDelete);

//       const { error: storageError } = await supabase.storage
//         .from("employee-docs")
//         .remove(pathsToDelete);

//       if (storageError) {
//         console.error("Storage cleanup warning:", storageError.message);
//         // We continue anyway so the DB record can be removed
//       }
//     }

//     // 3. Database Delete
//     const { error: dbError } = await supabase
//       .from("employees")
//       .delete()
//       .eq("id", employeeToDelete.id);

//     if (dbError) throw dbError;

//     // UI Updates
//     toast.success("Employee and all associated files removed");
//     setEmployeeToDelete(null);
//     setDeleteConfirmation("");
//     setIsDeleteDialogOpen(false);

//     // Refresh the table
//     if (typeof fetchEmployees === "function") {
//       fetchEmployees();
//     }

//   } catch (err) {
//     console.error("Deletion Error:", err);
//     toast.error("Could not complete deletion");
//   } finally {
//     setIsDeleting(false);
//   }
// };

//   // --- Spreadsheet Export Logic ---
//   const exportAllEmployees = () => {
//     if (employeeList.length === 0) return;
//     const headers = [
//       "Full Name",
//       "Job Role",
//       "Email",
//       "DOB",
//       "Start Date",
//       "DBS #",
//       "Induction",
//       "File Link",
//     ];
//     const dataRows = employeeList.map((e) => [
//       e.full_name,
//       e.job_role,
//       e.email_address,
//       e.dob,
//       e.start_date,
//       e.dbs_number || "N/A",
//       e.induction_completed_date ? "Completed" : "Incomplete",
//       e.photo_id_url || "",
//     ]);
//     const worksheet = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Staff Directory");
//     XLSX.writeFile(
//       workbook,
//       `Staff_Directory_${new Date().toISOString().split("T")[0]}.xlsx`,
//     );
//   };

//   const downloadEmployeeData = (employee, ev) => {
//     if (ev) ev.stopPropagation();
//     const rows = [
//       ["Employee", employee.full_name],
//       ["Role", employee.job_role],
//       ["Email", employee.email_address],
//     ];
//     const worksheet = XLSX.utils.aoa_to_sheet(rows);
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
//     XLSX.writeFile(workbook, `${employee.full_name}_Report.xlsx`);
//   };

//   const handleDownloadAll = async (employee) => {
//     const toastId = toast.loading(
//       `Preparing documents for ${employee.full_name}...`,
//     );

//     try {
//       const zip = new JSZip();
//       const folder = zip.folder(`${employee.full_name}_Documents`);
//       const spreadsheetData = [];

//       // 1. List all files in the employee's storage folder
//       // Based on your AddEmployee.jsx code, path is: employeeId/category/filename
//       const { data: categories, error: listError } = await supabase.storage
//         .from("employee-docs")
//         .list(employee.id.toString());

//       if (listError) throw listError;

//       // 2. Loop through categories (Staff Documents, Qualifications, etc.)
//       for (const cat of categories) {
//         const { data: files } = await supabase.storage
//           .from("employee-docs")
//           .list(`${employee.id}/${cat.name}`);

//         if (files) {
//           for (const file of files) {
//             const filePath = `${employee.id}/${cat.name}/${file.name}`;

//             // Download file blob
//             const { data: blob, error: downloadError } = await supabase.storage
//               .from("employee-docs")
//               .download(filePath);

//             if (blob) {
//               // Add to ZIP folder
//               folder.file(`${cat.name}/${file.name}`, blob);

//               // Get Public URL for the spreadsheet
//               const { data: urlData } = supabase.storage
//                 .from("employee-docs")
//                 .getPublicUrl(filePath);

//               spreadsheetData.push({
//                 Category: cat.name,
//                 FileName: file.name,
//                 OnlineViewLink: urlData.publicUrl,
//               });
//             }
//           }
//         }
//       }

//       // 3. Create the Spreadsheet
//       const ws = XLSX.utils.json_to_sheet(spreadsheetData);
//       const wb = XLSX.utils.book_new();
//       XLSX.utils.book_append_sheet(wb, ws, "Document Links");

//       // Convert workbook to buffer
//       const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
//       folder.file("Document_Index_Links.xlsx", excelBuffer);

//       // 4. Generate and save the ZIP
//       const content = await zip.generateAsync({ type: "blob" });
//       saveAs(content, `${employee.full_name}_All_Docs.zip`);

//       toast.success("Download complete!", { id: toastId });
//     } catch (error) {
//       console.error("Error generating bundle:", error);
//       toast.error("Failed to bundle documents.", { id: toastId });
//     }
//   };

//   // --- Stats Calculations ---
//   const complianceIssuesList = employeeList.filter(
//     (e) => !e.dbs_number || !e.induction_completed_date,
//   );
//   const expiringContractsList = employeeList.filter(
//     (e) => e.last_appraisal_date === null,
//   );
//   const totalEmployees = employeeList.length;
//   const dbsCompliant = employeeList.filter((e) => e.dbs_number).length;
//   const dbsPercent = totalEmployees
//     ? Math.round((dbsCompliant / totalEmployees) * 100)
//     : 0;

//   // --- Folder View Component ---

//   const FolderView = ({ data, emptyMessage }) => {
//     if (data.length === 0)
//       return (
//         <Card className="p-20 text-center bg-transparent border-dashed border-2">
//           {emptyMessage}
//         </Card>
//       );

//     return (
//       // Added motion.div wrapper here to ensure variants trigger correctly on mount
//       <motion.div
//         variants={container}
//         initial="hidden"
//         animate="show"
//         className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-y-10 gap-x-6"
//       >
//         {data.map((e) => (
//           <motion.div
//             key={e.id}
//             variants={item}
//             className="group relative flex flex-col items-center"
//           >
//             {/* Action Bar Overlay */}
//             <div className="absolute -top-4 right-2 z-30 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-2 group-hover:translate-y-0">
//               <div className="flex gap-1 bg-white border border-[#123d2b]/10 rounded-full p-1 shadow-lg ring-1 ring-black/5">
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-7 w-7 rounded-full hover:text-white"
//                   onClick={(ev) => {
//                     ev.stopPropagation();
//                     handleDownloadAll(e);
//                   }}
//                 >
//                   <Download size={12} />
//                 </Button>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-7 w-7 rounded-full hover:bg-black hover:text-white"
//                   onClick={(ev) => {
//                     ev.stopPropagation();
//                     router.push(`/hrList/${e.id}/edit`);
//                   }}
//                 >
//                   <Edit size={12} />
//                 </Button>
//                 <Button
//                   variant="ghost"
//                   size="icon"
//                   className="h-7 w-7 rounded-full text-red-600 hover:bg-red-600 hover:text-white"
//                   onClick={(ev) => {
//                     ev.stopPropagation();
//                     setEmployeeToDelete(e);
//                     setIsDeleteDialogOpen(true);
//                   }}
//                 >
//                   <Trash2 size={12} />
//                 </Button>
//               </div>
//             </div>

//             <div
//               onClick={() => router.push(`/hrList/${e.id}`)}
//               className="cursor-pointer relative flex flex-col items-center w-full"
//             >
//               <div className="relative mb-3 transition-transform duration-200 group-hover:scale-110">
//                 <Folder
//                   className="h-20 w-24 text-black fill-black group-hover:fill-black transition-colors drop-shadow-sm"
//                   strokeWidth={1.2}
//                 />
//                 <div className="absolute inset-0 flex items-center justify-center pt-3">
//                   {/* <Avatar className="h-7 w-7 border border-amber-200 shadow-sm">
//                     <AvatarFallback className="bg-white text-[10px] font-black text-amber-600">
//                       {e.full_name?.split(" ").map(n => n[0]).join("")}
//                     </AvatarFallback>
//                   </Avatar> */}
//                 </div>
//               </div>
//               <span className="text-[11px] font-bold text-center text-black uppercase tracking-wider line-clamp-2 px-2">
//                 {e.full_name}
//               </span>
//             </div>
//           </motion.div>
//         ))}
//       </motion.div>
//     );
//   };

//   // --- Grid View Component ---
//   // const GridView = ({ data, emptyMessage }) => {
//   //   if (data.length === 0) return <Card className="p-20 text-center">{emptyMessage}</Card>;
//   //   return (
//   //     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//   //       {data.map((e) => (
//   //         <Card
//   //           key={e.id}
//   //           className="bg-[#FFFDD0] border-[#e1dbd2] overflow-hidden hover:shadow-md transition-all cursor-pointer group"
//   //           onClick={() => router.push(`/hrList/${e.id}`)}
//   //         >
//   //           <div className="p-4 flex items-center gap-4">
//   //             <Avatar className="h-12 w-12 border-2 border-white shadow-sm">
//   //               <AvatarFallback className="bg-[#123d2b] text-white text-xs font-bold">
//   //                 {e.full_name?.split(" ").map(n => n[0]).join("")}
//   //               </AvatarFallback>
//   //             </Avatar>
//   //             <div className="flex-1 min-w-0">
//   //               <h3 className="font-bold text-black truncate">{e.full_name}</h3>
//   //               <p className="text-xs text-[#123d2b] font-medium opacity-70 truncate">{e.job_role}</p>
//   //             </div>
//   //           </div>
//   //           <div className="px-4 py-3 bg-black/5 flex justify-between items-center border-t border-[#e1dbd2]">
//   //              <div className="flex gap-1" onClick={(ev) => ev.stopPropagation()}>
//   //                 <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => router.push(`/hrList/${e.id}/edit`)}>
//   //                   <Edit className="h-4 w-4 text-black" />
//   //                 </Button>
//   //                 <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500" onClick={() => { setEmployeeToDelete(e); setIsDeleteDialogOpen(true); }}>
//   //                   <Trash2 className="h-4 w-4" />
//   //                 </Button>
//   //              </div>
//   //              <Button
//   //                variant="outline"
//   //                size="sm"
//   //                className="h-8 text-[10px] font-bold border-[#123d2b] text-[#123d2b] hover:bg-[#123d2b] hover:text-white"
//   //                onClick={(ev) => { ev.stopPropagation(); handleDownloadAll(e); }}
//   //              >
//   //                <Download className="h-3.5 w-3.5 mr-1" /> DOWNLOAD
//   //              </Button>
//   //           </div>
//   //         </Card>
//   //       ))}
//   //     </div>
//   //   );
//   // };

//   const GridView = ({ data, emptyMessage }) => {
//     if (data.length === 0)
//       return (
//         <Card className="p-20 text-center shadow-inner">{emptyMessage}</Card>
//       );
//     return (
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
//         {data.map((e) => (
//           <Card
//             key={e.id}
//             className="bg-linear-to-br from-[#FFFDD0] to-[#f7f5d9] border border-white/60 border-b-[6px] 
//             border-r-2 shadow-lg hover:shadow-2xl hover:-translate-y-2 active:translate-y-0 active:shadow-md transition-all duration-300 cursor-pointer group overflow-hidden rounded-xl"
//             onClick={() => router.push(`/hrList/${e.id}`)}
//           >
//             <div className="p-5 flex items-center gap-4 relative z-10">
//               <Avatar className="h-14 w-14 border-[3px] border-white shadow-[0_4px_10px_rgba(0,0,0,0.15)]">
//                 <AvatarFallback className="bg-black text-white text-sm font-bold">
//                   {e.full_name
//                     ?.split(" ")
//                     .map((n) => n[0])
//                     .join("")}
//                 </AvatarFallback>
//               </Avatar>
//               <div className="flex-1 min-w-0">
//                 <h3 className="font-extrabold text-black truncate text-lg drop-shadow-sm">
//                   {e.full_name}
//                 </h3>
//                 <p className="text-sm text-black font-semibold opacity-80 truncate">
//                   {e.job_role}
//                 </p>
//               </div>
//             </div>

//             {/* 3D Action Bar inside Card */}
//             <div className="px-4 py-3 bg-black/5 flex justify-between items-center border-t border-black/5 shadow-[inset_0_4px_6px_-4px_rgba(0,0,0,0.1)]">
//               <div
//                 className="flex gap-2"
//                 onClick={(ev) => ev.stopPropagation()}
//               >
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="h-9 w-9 p-0 bg-white shadow-sm border border-black/5 hover:bg-black hover:text-white active:scale-95 transition-all"
//                   onClick={() => router.push(`/hrList/${e.id}/edit`)}
//                 >
//                   <Edit className="h-4 w-4" />
//                 </Button>
//                 <Button
//                   variant="ghost"
//                   size="sm"
//                   className="h-9 w-9 p-0 bg-white shadow-sm border border-black/5 text-red-600 hover:bg-red-600 hover:text-white active:scale-95 transition-all"
//                   onClick={() => {
//                     setEmployeeToDelete(e);
//                     setIsDeleteDialogOpen(true);
//                   }}
//                 >
//                   <Trash2 className="h-4 w-4" />
//                 </Button>
//               </div>
//               <Button
//                 variant="outline"
//                 size="sm"
//                 className="h-9 text-[11px] font-bold border-b-[3px] border-black text-black 
//                  hover:bg-black hover:text-white active:border-b-0 active:translate-y-0.75 transition-all"
//                 onClick={(ev) => {
//                   ev.stopPropagation();
//                   handleDownloadAll(e);
//                 }}
//               >
//                 <Download className="h-3.5 w-3.5 mr-1" /> DOWNLOAD
//               </Button>
//             </div>
//           </Card>
//         ))}
//       </div>
//     );
//   };

//   const EmployeeTable = ({ data, emptyMessage = "No records found." }) => {
//     if (data.length === 0)
//       return <Card className="p-20 text-center">{emptyMessage}</Card>;
//     return (
//       <Card className="bg-[#FFFDD0]  border-[#e1dbd2] overflow-hidden">
//         <Table>
//           <TableHeader>
//             <TableRow>
//               {/* Arranged Header: Only Name and Actions */}
//               <TableHead className="font-bold text-black">Employee</TableHead>
//               <TableHead className="text-right font-bold text-black">
//                 Actions
//               </TableHead>
//             </TableRow>
//           </TableHeader>
//           <TableBody>
//             {data.map((e) => (
//               <TableRow
//                 key={e.id}
//                 className="hover:bg-[#e6f2ec] cursor-pointer"
//                 onClick={() => router.push(`/hrList/${e.id}`)}
//               >
//                 <TableCell className="font-medium text-black">
//                   {e.full_name}
//                 </TableCell>

//                 <TableCell
//                   className="text-right"
//                   onClick={(ev) => ev.stopPropagation()}
//                 >
//                   <div className="flex justify-end gap-1">
//                     {/* <Button variant="ghost" size="sm" onClick={(ev) => downloadEmployeeData(e, ev)}>
//                     <Download className="h-4 w-4" />
//                   </Button> */}
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={(ev) => {
//                         ev.stopPropagation(); // Prevents the row click (navigation) from firing
//                         handleDownloadAll(e); // Passes the employee object 'e'
//                       }}
//                       className="flex items-center gap-2 border-black text-black hover:text-white"
//                     >
//                       <Download className="h-4 w-4" />
//                     </Button>
//                     <Button
//                       variant="ghost"
//                       size="sm"
//                       onClick={() => router.push(`/hrList/${e.id}/edit`)}
//                     >
//                       <Edit className="h-4 w-4 text-black " />
//                     </Button>
//                     <Button
//                       variant="ghost"
//                       size="sm"
//                       onClick={() => {
//                         setEmployeeToDelete(e);
//                         setIsDeleteDialogOpen(true);
//                       }}
//                     >
//                       <Trash2 className="h-4 w-4 text-red-500" />
//                     </Button>
//                   </div>
//                 </TableCell>
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </Card>
//     );
//   };

//   if (loading)
//     return <div className="p-10 text-center">Loading Workforce...</div>;

//   return (
//     <motion.div
//       variants={container}
//       initial="hidden"
//       animate="show"
//       className="p-6 min-h-screen space-y-6 "
//     >
//       <PageBanner
//         title="Workforce Directory"
//         subtitle="Manage employee records and compliance"
//         category="hr"
//       />

//       <div className="flex justify-between items-center">
//         {/* <div>
//           <h2 className="font-black text-3xl text-black">Workforce Directory</h2>
//           <p className="text-[#6b7d74]">Manage employee records and compliance</p>
//         </div> */}
//         <div className="relative w-full max-w-sm">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
//           <Input
//             placeholder="Search users..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="pl-10 border-black/10 bg-white focus:ring-black"
//           />
//         </div>
//         <div className="flex gap-2">
//           <Button variant="outline" onClick={fetchEmployees}>
//             <RefreshCw className="mr-2 h-4 w-4 bg-[#FFFDD0] " /> Refresh
//           </Button>
//           <Button variant="outline" onClick={exportAllEmployees}>
//             <FileSpreadsheet className="mr-2 h-4 w-4 bg-[#FFFDD0] " /> Export
//           </Button>
//           <Button
//             className="bg-black text-white"
//             onClick={() => router.push("/hrList/addEmployee")}
//           >
//             <Plus className="mr-2 h-4 w-4" /> Add New Employee
//           </Button>
//         </div>
//       </div>

//       <Tabs defaultValue="all">
//         <div className="flex justify-between items-center bg-black/5 shadow-[inset_0_3px_6px_rgba(0,0,0,0.1)] rounded-xl p-1.5 border border-black/5">
//           <TabsList className="bg-transparent gap-2">
//             <TabsTrigger
//               className="data-[state=active]:bg-linear-to-b data-[state=active]:from-white data-[state=active]:to-[#FFFDD0] data-[state=active]:shadow-[0_4px_8px_rgba(0,0,0,0.1)] data-[state=active]:border-b-[3px] data-[state=active]:border-gray-300 data-[state=active]:font-bold transition-all rounded-lg px-4 py-2"
//               value="all"
//             >
//               All Staff
//             </TabsTrigger>
//           </TabsList>

//           {/* View Mode Toggle (3D tactile style) */}
//           <div className="flex gap-2 pr-1">
//             {[
//               { id: "folder", icon: Folder, label: "Folder" },
//               { id: "grid", icon: LayoutGrid, label: "Grid" },
//               { id: "list", icon: List, label: "List" },
//             ].map((view) => (
//               <Button
//                 key={view.id}
//                 variant={viewMode === view.id ? "secondary" : "ghost"}
//                 size="sm"
//                 onClick={() => setViewMode(view.id)}
//                 className={`h-9 px-3 transition-all ${
//                   viewMode === view.id
//                     ? "bg-white shadow-[0_3px_5px_rgba(0,0,0,0.1)] border-b-[3px] border-gray-300 text-black font-bold transform -translate-y-0.5"
//                     : "text-black/60 hover:bg-black/5 active:scale-95"
//                 }`}
//               >
//                 <view.icon className="h-4 w-4 mr-2" /> {view.label}
//               </Button>
//             ))}
//           </div>
//         </div>

//         <TabsContent value="all" className="mt-8">
//           {viewMode === "folder" && (
//             <FolderView
//               data={filteredEmployees}
//               emptyMessage={
//                 searchTerm
//                   ? `No employees found matching "${searchTerm}"`
//                   : "No records found."
//               }
//             />
//           )}
//           {viewMode === "grid" && (
//             <GridView
//               data={filteredEmployees}
//               emptyMessage={
//                 searchTerm
//                   ? `No employees found matching "${searchTerm}"`
//                   : "No records found."
//               }
//             />
//           )}
//           {viewMode === "list" && (
//             <EmployeeTable
//               data={filteredEmployees}
//               emptyMessage={
//                 searchTerm
//                   ? `No employees found matching "${searchTerm}"`
//                   : "No records found."
//               }
//             />
//           )}
//         </TabsContent>
//       </Tabs>

//       {/* 3D Dialog Overlay */}
//       <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
//          <DialogContent className="bg-[#fbf8f2]">
//            <DialogHeader>
//              <DialogTitle className="flex items-center gap-2"><AlertCircle className="text-red-600" /> Warning</DialogTitle>
//              <DialogDescription>
//                Permanently delete <b>{employeeToDelete?.full_name}</b> and all their files in <b>employee-docs</b>?
//              </DialogDescription>
//            </DialogHeader>
//            <div className="py-4 space-y-2">
//              <p className="text-sm">Type <span className="font-bold text-red-600">DELETE</span> to confirm:</p>
//              <Input value={deleteConfirmation} onChange={(e) => setDeleteConfirmation(e.target.value)} placeholder="DELETE" />
//            </div>
//            <DialogFooter>
//              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>Cancel</Button>
//              <Button disabled={deleteConfirmation !== "DELETE" || isDeleting} onClick={handleDeleteEmployee} className="bg-red-600">
//                {isDeleting ? <Loader2 className="animate-spin" /> : "Confirm Deletion"}
//              </Button>
//            </DialogFooter>
//          </DialogContent>
//        </Dialog>
//     </motion.div>
//   );
// };

// const StatCard = ({ icon, value, label, isPrimary, isWarning }) => (
//   <Card
//     className={`p-4 border-[#e1dbd2] ${isPrimary ? "bg-[#1f6b4a] text-white" : "bg-white"}`}
//   >
//     <div className="flex items-center gap-3">
//       <div
//         className={`p-2 rounded ${isWarning ? "bg-red-100 text-red-600" : "bg-green-50 text-[#1f6b4a]"}`}
//       >
//         {icon}
//       </div>
//       <div>
//         <p className="text-xl font-bold">{value}</p>
//         <p className="text-xs opacity-80">{label}</p>
//       </div>
//     </div>
//   </Card>
// );

// export default AllEmployees;






"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import * as XLSX from "xlsx";
import DataTableHeader from "@/components/dashboard/DataTableHeader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  CalendarClock,
  Users,
  Trash2,
  AlertCircle,
  Edit,
  Download,
  RefreshCw,
  Plus,
  FileSpreadsheet,
  Loader2,
  Search,
  LayoutGrid,
  List,
  Folder,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/superbase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

import PageBanner from "@/components/dashboard/PageBanner";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

const AllEmployees = () => {
  const [employeeList, setEmployeeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("folder"); // Default to folder view
  const router = useRouter();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("employees").select("*");
    if (!error) setEmployeeList(data || []);
    setLoading(false);
  };

  const filteredEmployees = employeeList.filter((employee) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      employee.full_name?.toLowerCase().includes(searchLower) ||
      employee.job_role?.toLowerCase().includes(searchLower) ||
      employee.email_address?.toLowerCase().includes(searchLower)
    );
  });

  const handleDeleteEmployee = async () => {
    if (deleteConfirmation !== "DELETE" || !employeeToDelete) return;

    setIsDeleting(true);
    try {
      const pathsToDelete = [];
      const storageFields = [
        "evidence_address_url",
        "photo_id_url",
        "signed_app_url",
        "rtw_check_url",
        "insurance_url",
        "dbs_doc_url",
        "ref1_doc_url",
        "ref2_doc_url",
        "induction_checklist_url",
        "training_record_url",
        "appraisal_doc_url"
      ];

      const getCleanPath = (url) => {
        if (!url) return null;
        try {
          if (url.includes("/employee-docs/")) {
            const path = url.split("/employee-docs/")[1];
            return decodeURIComponent(path);
          }
          return decodeURIComponent(url);
        } catch (e) {
          return null;
        }
      };

      storageFields.forEach((field) => {
        const path = getCleanPath(employeeToDelete[field]);
        if (path) pathsToDelete.push(path);
      });

      [
        ...(employeeToDelete.qualifications || []),
        ...(employeeToDelete.supervisions || []),
        ...(employeeToDelete.other_documents || [])
      ].forEach(doc => {
        const path = getCleanPath(doc.file_path || doc.url);
        if (path) pathsToDelete.push(path);
      });

      if (pathsToDelete.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("employee-docs")
          .remove(pathsToDelete);

        if (storageError) {
          console.error("Storage cleanup warning:", storageError.message);
        }
      }

      const { error: dbError } = await supabase
        .from("employees")
        .delete()
        .eq("id", employeeToDelete.id);

      if (dbError) throw dbError;

      toast.success("Employee and all associated files removed");
      setEmployeeToDelete(null);
      setDeleteConfirmation("");
      setIsDeleteDialogOpen(false);

      if (typeof fetchEmployees === "function") {
        fetchEmployees();
      }

    } catch (err) {
      console.error("Deletion Error:", err);
      toast.error("Could not complete deletion");
    } finally {
      setIsDeleting(false);
    }
  };

  const exportAllEmployees = () => {
    if (employeeList.length === 0) return;
    const headers = [
      "Full Name",
      "Job Role",
      "Email",
      "DOB",
      "Start Date",
      "DBS #",
      "Induction",
      "File Link",
    ];
    const dataRows = employeeList.map((e) => [
      e.full_name,
      e.job_role,
      e.email_address,
      e.dob,
      e.start_date,
      e.dbs_number || "N/A",
      e.induction_completed_date ? "Completed" : "Incomplete",
      e.photo_id_url || "",
    ]);
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Staff Directory");
    XLSX.writeFile(
      workbook,
      `Staff_Directory_${new Date().toISOString().split("T")[0]}.xlsx`,
    );
  };

  const handleDownloadAll = async (employee) => {
    const toastId = toast.loading(
      `Preparing documents for ${employee.full_name}...`,
    );

    try {
      const zip = new JSZip();
      const folder = zip.folder(`${employee.full_name}_Documents`);
      const spreadsheetData = [];

      const { data: categories, error: listError } = await supabase.storage
        .from("employee-docs")
        .list(employee.id.toString());

      if (listError) throw listError;

      for (const cat of categories) {
        const { data: files } = await supabase.storage
          .from("employee-docs")
          .list(`${employee.id}/${cat.name}`);

        if (files) {
          for (const file of files) {
            const filePath = `${employee.id}/${cat.name}/${file.name}`;

            const { data: blob, error: downloadError } = await supabase.storage
              .from("employee-docs")
              .download(filePath);

            if (blob) {
              folder.file(`${cat.name}/${file.name}`, blob);

              const { data: urlData } = supabase.storage
                .from("employee-docs")
                .getPublicUrl(filePath);

              spreadsheetData.push({
                Category: cat.name,
                FileName: file.name,
                OnlineViewLink: urlData.publicUrl,
              });
            }
          }
        }
      }

      const ws = XLSX.utils.json_to_sheet(spreadsheetData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Document Links");

      const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
      folder.file("Document_Index_Links.xlsx", excelBuffer);

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `${employee.full_name}_All_Docs.zip`);

      toast.success("Download complete!", { id: toastId });
    } catch (error) {
      console.error("Error generating bundle:", error);
      toast.error("Failed to bundle documents.", { id: toastId });
    }
  };

  const FolderView = ({ data, emptyMessage }) => {
    if (data.length === 0)
      return (
        <Card className="p-10 md:p-20 text-center bg-transparent border-dashed border-2">
          {emptyMessage}
        </Card>
      );

    return (
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-y-8 gap-x-4 md:gap-y-10 md:gap-x-6"
      >
        {data.map((e) => (
          <motion.div
            key={e.id}
            variants={item}
            className="group relative flex flex-col items-center"
          >
            {/* Quick Action Overlay (Now visible on mobile via long-press/taps adjustments, group-hover on desktop) */}
            <div className="absolute -top-4 right-1 md:right-2 z-30 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 translate-y-0 md:translate-y-2 md:group-hover:translate-y-0">
              <div className="flex gap-1 bg-white border border-[#123d2b]/10 rounded-full p-1 shadow-lg ring-1 ring-black/5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full hover:text-white"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    handleDownloadAll(e);
                  }}
                >
                  <Download size={12} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full hover:bg-black hover:text-white"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    router.push(`/hrList/${e.id}/edit`);
                  }}
                >
                  <Edit size={12} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full text-red-600 hover:bg-red-600 hover:text-white"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setEmployeeToDelete(e);
                    setIsDeleteDialogOpen(true);
                  }}
                >
                  <Trash2 size={12} />
                </Button>
              </div>
            </div>

            <div
              onClick={() => router.push(`/hrList/${e.id}`)}
              className="cursor-pointer relative flex flex-col items-center w-full"
            >
              <div className="relative mb-2 md:mb-3 transition-transform duration-200 group-hover:scale-110">
                <Folder
                  className="h-16 w-20 md:h-20 md:w-24 text-black fill-black drop-shadow-sm"
                  strokeWidth={1.2}
                />
              </div>
              <span className="text-[10px] md:text-[11px] font-bold text-center text-black uppercase tracking-wider line-clamp-2 px-1 md:px-2">
                {e.full_name}
              </span>
            </div>
          </motion.div>
        ))}
      </motion.div>
    );
  };

  const GridView = ({ data, emptyMessage }) => {
    if (data.length === 0)
      return (
        <Card className="p-10 md:p-20 text-center shadow-inner">{emptyMessage}</Card>
      );
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 pt-4">
        {data.map((e) => (
          <Card
            key={e.id}
            className="bg-linear-to-br from-[#FFFDD0] to-[#f7f5d9] border border-white/60 border-b-[6px] 
             border-r-2 shadow-lg hover:shadow-2xl hover:-translate-y-1 md:hover:-translate-y-2 active:translate-y-0 active:shadow-md transition-all duration-300 cursor-pointer group overflow-hidden rounded-xl"
            onClick={() => router.push(`/hrList/${e.id}`)}
          >
            <div className="p-4 md:p-5 flex items-center gap-4 relative z-10">
              <Avatar className="h-12 w-12 md:h-14 md:w-14 border-[3px] border-white shadow-[0_4px_10px_rgba(0,0,0,0.15)]">
                <AvatarFallback className="bg-black text-white text-sm font-bold">
                  {e.full_name
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <h3 className="font-extrabold text-black truncate text-base md:text-lg drop-shadow-sm">
                  {e.full_name}
                </h3>
                <p className="text-xs md:text-sm text-black font-semibold opacity-80 truncate">
                  {e.job_role}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 bg-black/5 flex justify-between items-center border-t border-black/5 shadow-[inset_0_4px_6px_-4px_rgba(0,0,0,0.1)]">
              <div
                className="flex gap-1.5 md:gap-2"
                onClick={(ev) => ev.stopPropagation()}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 md:h-9 md:w-9 p-0 bg-white shadow-sm border border-black/5 hover:bg-black hover:text-white active:scale-95 transition-all"
                  onClick={() => router.push(`/hrList/${e.id}/edit`)}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 md:h-9 md:w-9 p-0 bg-white shadow-sm border border-black/5 text-red-600 hover:bg-red-600 hover:text-white active:scale-95 transition-all"
                  onClick={() => {
                    setEmployeeToDelete(e);
                    setIsDeleteDialogOpen(true);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="h-8 md:h-9 text-[10px] md:text-[11px] font-bold border-b-[3px] border-black text-black 
                   hover:bg-black hover:text-white active:border-b-0 active:translate-y-0.75 transition-all"
                onClick={(ev) => {
                  ev.stopPropagation();
                  handleDownloadAll(e);
                }}
              >
                <Download className="h-3.5 w-3.5 mr-1" /> DOWNLOAD
              </Button>
            </div>
          </Card>
        ))}
      </div>
    );
  };

  const EmployeeTable = ({ data, emptyMessage = "No records found." }) => {
    if (data.length === 0)
      return <Card className="p-10 md:p-20 text-center">{emptyMessage}</Card>;
    return (
      <Card className="bg-[#FFFDD0] border-[#e1dbd2] overflow-hidden">
        {/* Responsive Table Container Wrapper */}
        <div className="w-full overflow-x-auto">
          <Table className="min-w-[400px] w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="font-bold text-black px-4">Employee</TableHead>
                <TableHead className="text-right font-bold text-black px-4">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((e) => (
                <TableRow
                  key={e.id}
                  className="hover:bg-[#e6f2ec] cursor-pointer"
                  onClick={() => router.push(`/hrList/${e.id}`)}
                >
                  <TableCell className="font-medium text-black px-4">
                    {e.full_name}
                  </TableCell>

                  <TableCell
                    className="text-right px-4"
                    onClick={(ev) => ev.stopPropagation()}
                  >
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          handleDownloadAll(e);
                        }}
                        className="flex items-center gap-2 h-8 px-2 md:px-3 border-black text-black hover:text-white"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8"
                        onClick={() => router.push(`/hrList/${e.id}/edit`)}
                      >
                        <Edit className="h-4 w-4 text-black" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8"
                        onClick={() => {
                          setEmployeeToDelete(e);
                          setIsDeleteDialogOpen(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    );
  };

  if (loading)
    return <div className="p-6 md:p-10 text-center">Loading Workforce...</div>;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="p-4 md:p-6 min-h-screen space-y-4 md:space-y-6"
    >
      <PageBanner
        title="Workforce Directory"
        subtitle="Manage employee records and compliance"
        category="hr"
      />

      {/* Main Top Actions Container - Fully Responsive Grid & Flex Flow */}
      <div className="flex flex-col gap-4 lg:flex-row lg:justify-between lg:items-center">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 border-black/10 bg-white focus:ring-black"
          />
        </div>
        
        {/* Dynamic Buttons Layout - wrap comfortably on mobiles */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <Button variant="outline" onClick={fetchEmployees} className="flex-1 sm:flex-initial">
            <RefreshCw className="mr-2 h-4 w-4" /> Refresh
          </Button>
          <Button variant="outline" onClick={exportAllEmployees} className="flex-1 sm:flex-initial">
            <FileSpreadsheet className="mr-2 h-4 w-4" /> Export
          </Button>
          <Button
            className="bg-black text-white w-full sm:w-auto"
            onClick={() => router.push("/hrList/addEmployee")}
          >
            <Plus className="mr-2 h-4 w-4" /> Add New Employee
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="w-full">
        {/* Segmented controls styling tailored for narrow widths */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center bg-black/5 shadow-[inset_0_3px_6px_rgba(0,0,0,0.1)] rounded-xl p-2 border border-black/5">
          <TabsList className="bg-transparent gap-2 justify-start w-full sm:w-auto">
            <TabsTrigger
              className="data-[state=active]:bg-linear-to-b data-[state=active]:from-white data-[state=active]:to-[#FFFDD0] data-[state=active]:shadow-[0_4px_8px_rgba(0,0,0,0.1)] data-[state=active]:border-b-[3px] data-[state=active]:border-gray-300 data-[state=active]:font-bold transition-all rounded-lg px-4 py-2 w-full sm:w-auto"
              value="all"
            >
              All Staff
            </TabsTrigger>
          </TabsList>

          {/* View Mode Switching controls container */}
          <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
            {[
              { id: "folder", icon: Folder, label: "Folder" },
              { id: "grid", icon: LayoutGrid, label: "Grid" },
              { id: "list", icon: List, label: "List" },
            ].map((view) => (
              <Button
                key={view.id}
                variant={viewMode === view.id ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setViewMode(view.id)}
                className={`h-9 px-2.5 md:px-3 flex-1 sm:flex-initial transition-all text-xs md:text-sm ${
                  viewMode === view.id
                    ? "bg-white shadow-[0_3px_5px_rgba(0,0,0,0.1)] border-b-[3px] border-gray-300 text-black font-bold transform -translate-y-0.5"
                    : "text-black/60 hover:bg-black/5 active:scale-95"
                }`}
              >
                <view.icon className="h-4 w-4 mr-1.5" /> {view.label}
              </Button>
            ))}
          </div>
        </div>

        <TabsContent value="all" className="mt-6 md:mt-8">
          {viewMode === "folder" && (
            <FolderView
              data={filteredEmployees}
              emptyMessage={
                searchTerm
                  ? `No employees found matching "${searchTerm}"`
                  : "No records found."
              }
            />
          )}
          {viewMode === "grid" && (
            <GridView
              data={filteredEmployees}
              emptyMessage={
                searchTerm
                  ? `No employees found matching "${searchTerm}"`
                  : "No records found."
              }
            />
          )}
          {viewMode === "list" && (
            <EmployeeTable
              data={filteredEmployees}
              emptyMessage={
                searchTerm
                  ? `No employees found matching "${searchTerm}"`
                  : "No records found."
              }
            />
          )}
        </TabsContent>
      </Tabs>

      {/* Responsive Dialog styling configuration */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
         <DialogContent className="bg-[#fbf8f2] max-w-[92vw] sm:max-w-[450px] rounded-xl p-5 md:p-6">
           <DialogHeader>
             <DialogTitle className="flex items-center gap-2 text-base md:text-lg">
               <AlertCircle className="text-red-600 flex-shrink-0" /> Warning
             </DialogTitle>
             <DialogDescription className="text-xs md:text-sm">
               Permanently delete <b>{employeeToDelete?.full_name}</b> and all their files in <b>employee-docs</b>?
             </DialogDescription>
           </DialogHeader>
           <div className="py-3 space-y-2">
             <p className="text-xs md:text-sm">Type <span className="font-bold text-red-600">DELETE</span> to confirm:</p>
             <Input value={deleteConfirmation} onChange={(e) => setDeleteConfirmation(e.target.value)} placeholder="DELETE" className="w-full" />
           </div>
           <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2">
             <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="w-full sm:w-auto">Cancel</Button>
             <Button disabled={deleteConfirmation !== "DELETE" || isDeleting} onClick={handleDeleteEmployee} className="bg-red-600 w-full sm:w-auto">
               {isDeleting ? <Loader2 className="animate-spin" /> : "Confirm Deletion"}
             </Button>
           </DialogFooter>
         </DialogContent>
       </Dialog>
    </motion.div>
  );
};

const StatCard = ({ icon, value, label, isPrimary, isWarning }) => (
  <Card
    className={`p-4 border-[#e1dbd2] w-full ${isPrimary ? "bg-[#1f6b4a] text-white" : "bg-white"}`}
  >
    <div className="flex items-center gap-3">
      <div
        className={`p-2 rounded flex-shrink-0 ${isWarning ? "bg-red-100 text-red-600" : "bg-green-50 text-[#1f6b4a]"}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-lg md:text-xl font-bold truncate">{value}</p>
        <p className="text-xs opacity-80 truncate">{label}</p>
      </div>
    </div>
  </Card>
);

export default AllEmployees;