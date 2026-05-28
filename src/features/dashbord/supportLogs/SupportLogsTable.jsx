// "use client";

// import { useState, useEffect } from "react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import {
//   AlertDialog,
//   AlertDialogAction,
//   AlertDialogCancel,
//   AlertDialogContent,
//   AlertDialogDescription,
//   AlertDialogFooter,
//   AlertDialogHeader,
//   AlertDialogTitle,
// } from "@/components/ui/alert-dialog";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { 
//   Table, 
//   TableBody, 
//   TableCell, 
//   TableHead, 
//   TableHeader, 
//   TableRow 
// } from "@/components/ui/table";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { motion } from "framer-motion";
// import { 
//   Plus, Search, Filter, UserCircle, Target, 
//   Edit3, Trash2, Calendar, User, Loader2, Mail, Phone 
// } from "lucide-react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { toast } from "sonner";
// import Link from "next/link";

// const container = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
// const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

// const SupportLogsTable = () => {
//   return (
//     <motion.div
//       variants={container}
//       initial="hidden"
//       animate="show"
//       className="space-y-6"
//     >
//       <motion.div
//         variants={item}
//         className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
//       >
//         <div>
//           <h1 className="text-2xl font-bold text-foreground">Support Logs</h1>
//           <p className="text-sm text-muted-foreground">
//             Manage support logs and documents
//           </p>
//         </div>
//         <Link href="/addSupportLogs">
//           <Button className="bg-[#123d2b] hover:bg-[#1f6b4a] shadow-sm">
//             <Plus className="mr-2 h-4 w-4" /> Add Support Log
//           </Button>
//         </Link>
//       </motion.div>
//     </motion.div>
//   );
// };

// export default SupportLogsTable;


// "use client";

// import React, { useState, useEffect } from "react";
// import { supabase } from "@/lib/supabase";
// import { motion, AnimatePresence } from "framer-motion";
// import { 
//   FileText, Search, MoreVertical, Trash2, 
//   ExternalLink, Calendar, User, Download 
// } from "lucide-react";
// import { toast } from "sonner";
// import { format } from "date-fns";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Card } from "@/components/ui/card";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";

// const SupportLogsTable = () => {
//   const [logs, setLogs] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");

//   useEffect(() => {
//     fetchLogs();
//   }, []);

//   const fetchLogs = async () => {
//     try {
//       const { data, error } = await supabase
//         .from("support_logs")
//         .select("*")
//         .order("created_at", { ascending: false });

//       if (error) throw error;
//       setLogs(data);
//     } catch (error) {
//       toast.error("Error loading logs");
//       console.error(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleDelete = async (log) => {
//     const confirmDelete = window.confirm("Are you sure? This will delete the record and the attached file forever.");
//     if (!confirmDelete) return;

//     try {
//       // 1. DELETE FROM STORAGE FIRST (Crucial Warning Step)
//       if (log.file_path) {
//         const { error: storageError } = await supabase.storage
//           .from("support_documents")
//           .remove([log.file_path]);

//         if (storageError) {
//           console.error("Storage delete error:", storageError);
//           // We continue anyway to try and clean the DB, or you can stop here
//         }
//       }

//       // 2. DELETE FROM DATABASE SECOND
//       const { error: dbError } = await supabase
//         .from("support_logs")
//         .delete()
//         .eq("id", log.id);

//       if (dbError) throw dbError;

//       toast.success("Log and associated file deleted successfully");
//       setLogs(logs.filter((item) => item.id !== log.id));
//     } catch (error) {
//       toast.error("Failed to delete record");
//       console.error(error);
//     }
//   };

//   const filteredLogs = logs.filter(log => 
//     log.service_user_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//     log.session_type?.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   return (
//     <div className="space-y-4">
//       {/* Search Bar */}
//       <div className="relative max-w-sm">
//         <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//         <Input
//           placeholder="Search by name or type..."
//           className="pl-9"
//           value={searchQuery}
//           onChange={(e) => setSearchQuery(e.target.value)}
//         />
//       </div>

//       <div className="rounded-xl border border-border bg-card overflow-hidden">
//         <table className="w-full text-sm">
//           <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
//             <tr>
//               <th className="px-4 py-3 text-left">Service User</th>
//               <th className="px-4 py-3 text-left">Session</th>
//               <th className="px-4 py-3 text-left">Date</th>
//               <th className="px-4 py-3 text-left">Worker</th>
//               <th className="px-4 py-3 text-left">File</th>
//               <th className="px-4 py-3 text-right">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y">
//             <AnimatePresence mode="popLayout">
//               {filteredLogs.map((log) => (
//                 <motion.tr 
//                   layout
//                   initial={{ opacity: 0 }}
//                   animate={{ opacity: 1 }}
//                   exit={{ opacity: 0 }}
//                   key={log.id} 
//                   className="hover:bg-accent/50 transition-colors"
//                 >
//                   <td className="px-4 py-3 font-semibold text-[#123d2b]">
//                     {log.service_user_name}
//                   </td>
//                   <td className="px-4 py-3">
//                     <span className="capitalize px-2 py-1 rounded-full bg-primary/10 text-[10px] font-bold border border-primary/20">
//                       {log.session_type}
//                     </span>
//                   </td>
//                   <td className="px-4 py-3 text-muted-foreground">
//                     {log.session_date ? format(new Date(log.session_date), "dd MMM yyyy") : "N/A"}
//                   </td>
//                   <td className="px-4 py-3 text-xs">
//                     <div className="flex items-center gap-1">
//                       <User className="h-3 w-3" /> {log.support_worker_name}
//                     </div>
//                   </td>
//                   <td className="px-4 py-3">
//                     {log.file_url ? (
//                       <a 
//                         href={log.file_url} 
//                         target="_blank" 
//                         rel="noreferrer"
//                         className="text-blue-600 hover:underline flex items-center gap-1"
//                       >
//                         <Download className="h-3 w-3" /> View
//                       </a>
//                     ) : (
//                       <span className="text-muted-foreground italic text-xs">No file</span>
//                     )}
//                   </td>
//                   <td className="px-4 py-3 text-right">
//                     <DropdownMenu>
//                       <DropdownMenuTrigger asChild>
//                         <Button variant="ghost" size="icon" className="h-8 w-8">
//                           <MoreVertical className="h-4 w-4" />
//                         </Button>
//                       </DropdownMenuTrigger>
//                       <DropdownMenuContent align="end">
//                         <DropdownMenuItem className="text-destructive font-medium" onClick={() => handleDelete(log)}>
//                           <Trash2 className="mr-2 h-4 w-4" /> Delete Log
//                         </DropdownMenuItem>
//                       </DropdownMenuContent>
//                     </DropdownMenu>
//                   </td>
//                 </motion.tr>
//               ))}
//             </AnimatePresence>
//           </tbody>
//         </table>
        
//         {filteredLogs.length === 0 && !loading && (
//           <div className="p-8 text-center text-muted-foreground">
//             No support logs found.
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default SupportLogsTable;



// "use client";
// import React, { useState, useEffect } from 'react';
// import { supabase } from '@/lib/supabase';
// import { ChevronRight, Building2, User, FileText } from 'lucide-react';
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import PageBanner from '@/components/dashboard/PageBanner';

// export default function SupportLogs() {
//   const [properties, setProperties] = useState([]);
//   const [selectedProperty, setSelectedProperty] = useState(null);
//   const [serviceUsers, setServiceUsers] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetchProperties();
//   }, []);

//   async function fetchProperties() {
//     setLoading(true);
//     const { data, error } = await supabase
//       .from('properties')
//       .select('property_name, id');
    
//     if (error) console.error('Error fetching properties:', error);
//     else setProperties(data);
//     setLoading(false);
//   }

//   async function handlePropertyClick(propertyName) {
//     setSelectedProperty(propertyName);
//     setLoading(true);
    
//     // Fetch service users linked to this property name
//     const { data, error } = await supabase
//       .from('service_user_intake')
//       .select('*')
//       .eq('property_name', propertyName);

//     if (error) console.error('Error fetching service users:', error);
//     else setServiceUsers(data);
//     setLoading(false);
//   }

//   return (
//     <div className="p-6 space-y-6 max-w-6xl mx-auto">

//       <PageBanner title="Service Logs" subtitle="Manage resident support logs" category="people" />

//       <header className="flex justify-between items-center border-b pb-4">
//         <h1 className="text-2xl font-bold text-[#123d2b]">Support Logs</h1>
//       </header>

//       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//         {/* Properties List */}
//         <Card className="md:col-span-1 shadow-sm border-none bg-slate-50">
//           <CardHeader>
//             <CardTitle className="text-sm uppercase tracking-wider text-slate-500">Properties</CardTitle>
//           </CardHeader>
//           <CardContent className="space-y-2">
//             {properties.map((prop) => (
//               <button
//                 key={prop.id}
//                 onClick={() => handlePropertyClick(prop.property_name)}
//                 className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${
//                   selectedProperty === prop.property_name 
//                   ? 'bg-[#123d2b] text-white shadow-md' 
//                   : 'bg-white text-slate-700 hover:bg-slate-100'
//                 }`}
//               >
//                 <div className="flex items-center gap-3">
//                   <Building2 size={18} />
//                   <span className="font-medium text-sm">{prop.property_name}</span>
//                 </div>
//                 <ChevronRight size={16} opacity={0.5} />
//               </button>
//             ))}
//           </CardContent>
//         </Card>

//         {/* Service Users Display */}
//         <Card className="md:col-span-2 border-none shadow-sm">
//           <CardHeader className="border-b">
//             <CardTitle className="text-lg flex items-center gap-2">
//               {selectedProperty ? `Residents: ${selectedProperty}` : "Select a Property"}
//             </CardTitle>
//           </CardHeader>
//           <CardContent className="p-0">
//             {loading ? (
//               <div className="p-8 text-center text-slate-400">Loading records...</div>
//             ) : serviceUsers.length > 0 ? (
//               <div className="divide-y">
//                 {serviceUsers.map((user) => (
//                   <div key={user.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
//                     <div className="flex items-center gap-4">
//                       <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-[#123d2b]">
//                         <User size={20} />
//                       </div>
//                       <div>
//                         <h3 className="font-semibold text-slate-900">{user.service_user_name || "Unknown Resident"}</h3>
//                         <div className="flex gap-2 mt-1">
//                            <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${
//                              user.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
//                            }`}>
//                              {user.status}
//                            </span>
//                         </div>
//                       </div>
//                     </div>
//                     <button className="text-sm font-medium text-[#123d2b] hover:underline flex items-center gap-1">
//                       <FileText size={16} />
//                       View Logs
//                     </button>
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <div className="p-12 text-center">
//                 <p className="text-slate-400">
//                   {selectedProperty 
//                     ? "No service users assigned to this location." 
//                     : "Please select a property from the left to view resident logs."}
//                 </p>
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Folder, ChevronLeft, UserCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import PageBanner from '@/components/dashboard/PageBanner';
import Navbar from '@/components/Navbar'

export default function SupportLogs() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [serviceUsers, setServiceUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProperties();
  }, []);

  async function fetchProperties() {
    setLoading(true);
    const { data, error } = await supabase
      .from('properties')
      .select('property_name, id');
    
    if (error) console.error('Error fetching properties:', error);
    else setProperties(data);
    setLoading(false);
  }

  async function handlePropertyClick(propertyName) {
    setSelectedProperty(propertyName);
    setLoading(true);
    
    const { data, error } = await supabase
      .from('service_user_intake')
      .select('*')
      .eq('property_name', propertyName);

    if (error) console.error('Error fetching service users:', error);
    else setServiceUsers(data);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#FFFDD0] text-black font-sans">

      <Navbar />
      <div className="max-w-6xl p-8 mx-auto">
        
        <PageBanner title="Support Logs" subtitle="Manage resident support logs" category="people" />

        <AnimatePresence mode="wait">
          {!selectedProperty ? (
            /* PROPERTY FOLDERS */
            <motion.div 
              key="properties"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mt-12"
            >
              {properties.map((prop) => (
                <button
                  key={prop.id}
                  onClick={() => handlePropertyClick(prop.property_name)}
                  className="group flex flex-col items-center gap-3 transition-transform hover:scale-105"
                >
                  <Folder 
                    size={100} 
                    className="text-black fill-black filter drop-shadow-md transition-all group-hover:opacity-80" 
                    strokeWidth={1.5}
                  />
                  <span className="text-center font-bold text-sm tracking-tight uppercase 
                  wrap-break-word max-w-30">
                    {prop.property_name}
                  </span>
                </button>
              ))}
            </motion.div>
          ) : (
            /* SERVICE USER FOLDERS */
            <motion.div 
              key="users"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 mt-8"
            >
              <div className="flex justify-between items-end border-b-2 border-black pb-4">
                <div>
                  <button 
                    onClick={() => setSelectedProperty(null)}
                    className="flex items-center gap-2 font-bold uppercase text-[10px] tracking-widest mb-2 hover:bg-black hover:text-[#FFFDD0] px-2 transition-colors"
                  >
                    <ChevronLeft size={14} /> Back to Properties
                  </button>
                  <h2 className="text-3xl font-black uppercase tracking-tighter">{selectedProperty}</h2>
                </div>
                <p className="font-bold text-xs uppercase opacity-60">{serviceUsers.length} Files Found</p>
              </div>

              {loading ? (
                <div className="py-20 text-center font-black uppercase tracking-widest animate-pulse">Accessing Files...</div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                  {serviceUsers.length > 0 ? (
                    serviceUsers.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => window.location.href = `/support-logs/${user.id}`}
                        className="group flex flex-col items-center gap-3 transition-transform hover:scale-105 relative"
                      >
                        <div className="relative">
                          <Folder 
                            size={100} 
                            className="text-black fill-black group-hover:text-black group-hover:fill-black transition-all filter drop-shadow-md"
                            strokeWidth={2}
                          />
                        </div>
                        <div className="text-center">
                          <p className="font-bold text-sm  leading-tight tracking-tight px-2">
                            {user.service_user_name}
                          </p>
                          <span className="text-[8px] font-black bg-black text-[#FFFDD0] px-1 mt-1 inline-block uppercase">
                            {user.status}
                          </span>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="col-span-full border-4 border-dashed border-black/10 py-20 text-center font-black uppercase text-black/20">
                      Empty Directory
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}