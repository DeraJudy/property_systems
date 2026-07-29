// "use client";

// import { useEffect, useState } from "react";
// import { supabase } from "@/lib/superbase/client";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { PlusCircle, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { motion } from "framer-motion";
// import Link from "next/link";

// // Hierarchy via weight + surface, never hue — per the no-accent rule.
// const roleColor = (r) => {
//   if (r === "admin") return "bg-primary text-primary-foreground";
//   if (r === "support_worker") return "bg-accent text-foreground";
//   if (r === "finance") return "bg-muted text-foreground";
//   if (r === "hr") return "bg-muted text-foreground";
//   return "bg-muted text-muted-foreground";
// };

// const statusDot = (s) => {
//   if (s === "active") return "bg-foreground";
//   if (s === "pending") return "bg-muted-foreground";
//   return "bg-muted-foreground/40";
// };

// const container = {
//   hidden: {},
//   show: { transition: { staggerChildren: 0.05 } },
// };

// const item = {
//   hidden: { opacity: 0, y: 10 },
//   show: { opacity: 1, y: 0 },
// };

// export default function UsersTable() {
//   const [users, setUsers] = useState([]);
//   const [search, setSearch] = useState("");
//   const [selectedRole, setSelectedRole] = useState("all");
//   const [page, setPage] = useState(1);
//   const [currentUserRole, setCurrentUserRole] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const USERS_PER_PAGE = 8;

//   async function checkUserPermissions() {
//     const { data: { user } } = await supabase.auth.getUser();
//     if (user) {
//       const { data: profile, error } = await supabase
//         .from("profiles")
//         .select("role")
//         .eq("id", user.id)
//         .single();
      
//       if (!error) setCurrentUserRole(profile.role);
//     }
//     setLoading(false);
//   }

//   async function fetchUsers() {
//     const { data, error } = await supabase
//       .from("profiles")
//       .select("*")
//       .order("created_at", { ascending: false });

//     if (error) {
//       console.error("Error fetching users:", error);
//       return;
//     }
//     setUsers(data);
//   }

//   useEffect(() => {
//     checkUserPermissions();
//     fetchUsers();
//   }, []);

//   const canManage = currentUserRole === "admin" || currentUserRole === "hr";

//   async function updateStatus(id, status) {
//     await supabase.from("profiles").update({ status }).eq("id", id);
//     fetchUsers();
//   }

//   async function updateRole(id, role) {
//     await supabase.from("profiles").update({ role }).eq("id", id);
//     fetchUsers();
//   }

//   function initials(name) {
//     if (!name) return "";
//     return name.split(" ").map((n) => n[0]).join("");
//   }

//   const filteredUsers = users.filter((u) => {
//     const matchesSearch = 
//       u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
//       u.email?.toLowerCase().includes(search.toLowerCase());
//     const matchesRole = selectedRole === "all" || u.role === selectedRole;
//     return matchesSearch && matchesRole;
//   });

//   const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
//   const paginatedUsers = filteredUsers.slice(
//     (page - 1) * USERS_PER_PAGE,
//     page * USERS_PER_PAGE
//   );

//   if (loading) return <div className="p-8 text-center text-sm font-bold uppercase tracking-widest">Loading...</div>;

//   return (
//     <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 p-10 sm:px-6 lg:px-8">
//       {/* HEADER */}
//       <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
//         <div>
//           <p className="mb-1 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Administration</p>
//           <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-primary">Users</h1>
//         </div>

//         <Link href="/users/AddUser" className="w-full sm:w-auto">
//           <Button className="h-11 w-full sm:w-auto rounded-xl px-6 font-bold shadow-sm transition-transform hover:scale-105 active:scale-95">
//             <PlusCircle className="mr-2 h-4 w-4" />
//             Add User
//           </Button>
//         </Link>
//       </motion.div>

//       {/* SEARCH + FILTER */}
//       <motion.div variants={item} className="flex flex-col gap-3 sm:flex-row">
//         <div className="relative flex-1">
//           <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//           <Input
//             placeholder="Search by name or email..."
//             className="h-12 border-border bg-card pl-11 rounded-xl focus:ring-primary w-full"
//             value={search}
//             onChange={(e) => {
//               setSearch(e.target.value);
//               setPage(1);
//             }}
//           />
//         </div>

//         <Select value={selectedRole} onValueChange={(v) => { setSelectedRole(v); setPage(1); }}>
//           <SelectTrigger className="h-12 w-full sm:w-48 border-border bg-card rounded-xl font-bold">
//             <div className="flex items-center gap-2">
//               <Filter className="h-4 w-4 text-primary" />
//               <SelectValue placeholder="All Roles" />
//             </div>
//           </SelectTrigger>
//           <SelectContent className="rounded-xl border-border">
//             <SelectItem value="all">All Roles</SelectItem>
//             <SelectItem value="admin">Admin</SelectItem>
//             <SelectItem value="support_worker">Support</SelectItem>
//             <SelectItem value="finance">Finance</SelectItem>
//             <SelectItem value="hr">HR</SelectItem>
//           </SelectContent>
//         </Select>
//       </motion.div>

//       {/* DATA PRESENTATION */}
//       <motion.div variants={item}>
//         {/* MOBILE CARD LIST (Hidden on Desktop) */}
//         <div className="space-y-4 md:hidden">
//           {paginatedUsers.length > 0 ? (
//             paginatedUsers.map((user) => (
//               <Card key={user.id} className="p-5 border-border bg-card rounded-2xl shadow-sm space-y-4">
//                 <div className="flex items-start justify-between gap-3">
//                   <div className="flex items-center gap-3">
//                     {user.avatar_url ? (
//                       <img src={user.avatar_url} className="h-10 w-10 rounded-full border border-border object-cover" alt="" />
//                     ) : (
//                       <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-black text-primary-foreground">
//                         {initials(user.full_name)}
//                       </div>
//                     )}
//                     <div>
//                       <h4 className="font-bold text-primary text-base">{user.full_name}</h4>
//                       <p className="text-xs font-medium text-muted-foreground break-all">{user.email || "—"}</p>
//                     </div>
//                   </div>

//                   <div className="flex flex-col items-end gap-1.5 shrink-0">
//                     <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${roleColor(user.role)}`}>
//                       {user.role?.replace("_", " ")}
//                     </span>
//                     <div className="flex items-center gap-1.5">
//                       <span className={`h-1.5 w-1.5 rounded-full ${statusDot(user.status)}`} />
//                       <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{user.status}</span>
//                     </div>
//                   </div>
//                 </div>

//                 {canManage && (
//                   <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
//                     <div>
//                       <label className="block text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Status Action</label>
//                       <Select onValueChange={(v) => updateStatus(user.id, v)}>
//                         <SelectTrigger className="h-9 w-full border-border bg-background text-[10px] font-bold rounded-lg uppercase">
//                           <SelectValue placeholder="Change Status" />
//                         </SelectTrigger>
//                         <SelectContent className="rounded-lg">
//                           <SelectItem value="active">Activate</SelectItem>
//                           <SelectItem value="inactive">Deactivate</SelectItem>
//                           <SelectItem value="pending">Pending</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>

//                     <div>
//                       <label className="block text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Assign Role</label>
//                       <Select onValueChange={(v) => updateRole(user.id, v)}>
//                         <SelectTrigger className="h-9 w-full border-border bg-background text-[10px] font-bold rounded-lg uppercase">
//                           <SelectValue placeholder="Change Role" />
//                         </SelectTrigger>
//                         <SelectContent className="rounded-lg">
//                           <SelectItem value="admin">Admin</SelectItem>
//                           <SelectItem value="cys_admin">CYS Admin</SelectItem>
//                           <SelectItem value="private_office">Private Office</SelectItem>
//                           <SelectItem value="hr">HR</SelectItem>
//                           <SelectItem value="finance">Finance</SelectItem>
//                           <SelectItem value="support_worker">Support</SelectItem>
//                           <SelectItem value="auditor">Auditor</SelectItem>
//                           <SelectItem value="gch_auditor">GCH Auditor</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                   </div>
//                 )}
//               </Card>
//             ))
//           ) : (
//             <Card className="p-12 text-center border-border bg-card rounded-2xl">
//               <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">No Results Found</p>
//             </Card>
//           )}
//         </div>

//         {/* DESKTOP TABLE VIEW (Hidden on Mobile) */}
//         <Card className="hidden md:block overflow-hidden border-border bg-card rounded-3xl shadow-sm">
//           <div className="overflow-x-auto w-full">
//             <Table>
//               <TableHeader className="bg-muted/30">
//                 <TableRow className="border-border hover:bg-transparent">
//                   <TableHead className="h-14 px-6 text-[10px] font-black uppercase tracking-widest 
//                   min-w-45">Name</TableHead>
//                   <TableHead className="text-[10px] font-black uppercase tracking-widest min-w-50">
//                     Email
//                   </TableHead>
//                   <TableHead className="text-[10px] font-black uppercase tracking-widest min-w-30">
//                     Role
//                   </TableHead>
//                   <TableHead className="text-[10px] font-black uppercase tracking-widest min-w-25">
//                     Status
//                   </TableHead>
//                   {canManage && (
//                     <>
//                       <TableHead className="text-[10px] font-black uppercase tracking-widest 
//                       text-center min-w-35">Action</TableHead>
//                       <TableHead className="text-[10px] font-black uppercase tracking-widest 
//                       text-center pr-6 min-w-40">Assign</TableHead>
//                     </>
//                   )}
//                 </TableRow>
//               </TableHeader>

//               <TableBody>
//                 {paginatedUsers.length > 0 ? (
//                   paginatedUsers.map((user) => (
//                     <TableRow key={user.id} className="border-border hover:bg-accent/20 transition-colors">
//                       <TableCell className="px-6 py-4">
//                         <div className="flex items-center gap-3">
//                           {user.avatar_url ? (
//                             <img src={user.avatar_url} className="h-9 w-9 rounded-full border border-border object-cover" alt="" />
//                           ) : (
//                             <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-black text-primary-foreground">
//                               {initials(user.full_name)}
//                             </div>
//                           )}
//                           <span className="font-bold text-primary whitespace-nowrap">{user.full_name}</span>
//                         </div>
//                       </TableCell>

//                       <TableCell className="text-sm font-medium text-muted-foreground whitespace-nowrap">
//                         {user.email || "—"}
//                       </TableCell>

//                       <TableCell>
//                         <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-widest ${roleColor(user.role)} whitespace-nowrap`}>
//                           {user.role?.replace("_", " ")}
//                         </span>
//                       </TableCell>

//                       <TableCell>
//                         <div className="flex items-center gap-2">
//                           <span className={`h-1.5 w-1.5 rounded-full ${statusDot(user.status)}`} />
//                           <span className="text-[10px] font-bold uppercase tracking-wide whitespace-nowrap">{user.status}</span>
//                         </div>
//                       </TableCell>

//                       {canManage && (
//                         <>
//                           <TableCell className="text-center">
//                             <Select onValueChange={(v) => updateStatus(user.id, v)}>
//                               <SelectTrigger className="h-8 w-28 mx-auto border-border bg-background text-[10px] font-bold rounded-lg uppercase">
//                                 <SelectValue placeholder="Status" />
//                               </SelectTrigger>
//                               <SelectContent className="rounded-lg">
//                                 <SelectItem value="active">Activate</SelectItem>
//                                 <SelectItem value="inactive">Deactivate</SelectItem>
//                                 <SelectItem value="pending">Pending</SelectItem>
//                               </SelectContent>
//                             </Select>
//                           </TableCell>

//                           <TableCell className="text-right pr-6">
//                             <Select onValueChange={(v) => updateRole(user.id, v)}>
//                               <SelectTrigger className="h-8 w-32 ml-auto border-border bg-background text-[10px] font-bold rounded-lg uppercase">
//                                 <SelectValue placeholder="Role" />
//                               </SelectTrigger>
//                               <SelectContent className="rounded-lg">
//                                 <SelectItem value="admin">Admin</SelectItem>
//                                 <SelectItem value="cys_admin">CYS Admin</SelectItem>
//                                 <SelectItem value="private_office">Private Office</SelectItem>
//                                 <SelectItem value="hr">HR</SelectItem>
//                                 <SelectItem value="finance">Finance</SelectItem>
//                                 <SelectItem value="support_worker">Support</SelectItem>
//                                 <SelectItem value="auditor">Auditor</SelectItem>
//                                 <SelectItem value="gch_auditor">GCH Auditor</SelectItem>
//                               </SelectContent>
//                             </Select>
//                           </TableCell>
//                         </>
//                       )}
//                     </TableRow>
//                   ))
//                 ) : (
//                   <TableRow>
//                     <TableCell colSpan={canManage ? 6 : 4} className="h-40 text-center">
//                       <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">No Results Found</p>
//                     </TableCell>
//                   </TableRow>
//                 )}
//               </TableBody>
//             </Table>
//           </div>
//         </Card>

//         {/* PAGINATION CONTROLS (Responsive for both states) */}
//         {totalPages > 1 && (
//           <div className="mt-4 flex flex-col sm:flex-row gap-4 items-center justify-between border border-border md:border-t md:border-x-0 md:border-b-0 bg-card md:bg-muted/20 px-6 py-4 rounded-2xl md:rounded-b-3xl md:rounded-t-none shadow-sm">
//             <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
//               Page {page} of {totalPages}
//             </p>
//             <div className="flex gap-2 w-full sm:w-auto justify-center sm:justify-end">
//               <Button
//                 variant="outline"
//                 size="sm"
//                 disabled={page === 1}
//                 onClick={() => setPage(page - 1)}
//                 className="h-9 w-full sm:w-9 rounded-lg border-border bg-background p-0"
//               >
//                 <ChevronLeft className="h-4 w-4 mx-auto" />
//               </Button>
//               <Button
//                 variant="outline"
//                 size="sm"
//                 disabled={page === totalPages}
//                 onClick={() => setPage(page + 1)}
//                 className="h-9 w-full sm:w-9 rounded-lg border-border bg-background p-0"
//               >
//                 <ChevronRight className="h-4 w-4 mx-auto" />
//               </Button>
//             </div>
//           </div>
//         )}
//       </motion.div>
//     </motion.div>
//   );
// }





"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/superbase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlusCircle, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import Link from "next/link";

const roleColor = (r) => {
  if (r === "admin") return "bg-primary text-primary-foreground";
  if (r === "support_worker") return "bg-accent text-foreground";
  if (r === "finance") return "bg-muted text-foreground";
  if (r === "hr") return "bg-muted text-foreground";
  return "bg-muted text-muted-foreground";
};

const statusDot = (s) => {
  if (s === "active") return "bg-foreground";
  if (s === "pending") return "bg-muted-foreground";
  return "bg-muted-foreground/40";
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
};

export default function UsersTable() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("all");
  const [page, setPage] = useState(1);
  const [currentUserRole, setCurrentUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const USERS_PER_PAGE = 8;

  async function checkUserPermissions() {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      
      if (!error) setCurrentUserRole(profile.role);
    }
    setLoading(false);
  }

  async function fetchUsers() {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching users:", error);
      return;
    }
    setUsers(data);
  }

  useEffect(() => {
    checkUserPermissions();
    fetchUsers();
  }, []);

  const canManage = currentUserRole === "admin" || currentUserRole === "hr";

  async function updateStatus(id, newStatus) {
    try {
      // 1. Update status in database
      const { error } = await supabase
        .from("profiles")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      // Optimistically update local state so UI updates smoothly
      setUsers((prevUsers) =>
        prevUsers.map((u) => (u.id === id ? { ...u, status: newStatus } : u))
      );
    } catch (err) {
      console.error("Failed to update status:", err.message);
    }
  }

  async function updateRole(id, role) {
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role })
        .eq("id", id);

      if (error) throw error;

      setUsers((prevUsers) =>
        prevUsers.map((u) => (u.id === id ? { ...u, role } : u))
      );
    } catch (err) {
      console.error("Failed to update role:", err.message);
    }
  }

  function initials(name) {
    if (!name) return "";
    return name.split(" ").map((n) => n[0]).join("");
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch = 
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = selectedRole === "all" || u.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice(
    (page - 1) * USERS_PER_PAGE,
    page * USERS_PER_PAGE
  );

  if (loading) return <div className="p-8 text-center text-sm font-bold uppercase tracking-widest">Loading...</div>;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 p-10 sm:px-6 lg:px-8">
      {/* HEADER */}
      <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Administration</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-primary">Users</h1>
        </div>

        <Link href="/users/AddUser" className="w-full sm:w-auto">
          <Button className="h-11 w-full sm:w-auto rounded-xl px-6 font-bold shadow-sm transition-transform hover:scale-105 active:scale-95">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </Link>
      </motion.div>

      {/* SEARCH + FILTER */}
      <motion.div variants={item} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            className="h-12 border-border bg-card pl-11 rounded-xl focus:ring-primary w-full"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <Select value={selectedRole} onValueChange={(v) => { setSelectedRole(v); setPage(1); }}>
          <SelectTrigger className="h-12 w-full sm:w-48 border-border bg-card rounded-xl font-bold">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-primary" />
              <SelectValue placeholder="All Roles" />
            </div>
          </SelectTrigger>
          <SelectContent className="rounded-xl border-border">
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="support_worker">Support</SelectItem>
            <SelectItem value="finance">Finance</SelectItem>
            <SelectItem value="hr">HR</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* DATA PRESENTATION */}
      <motion.div variants={item}>
        {/* MOBILE CARD LIST (Hidden on Desktop) */}
        <div className="space-y-4 md:hidden">
          {paginatedUsers.length > 0 ? (
            paginatedUsers.map((user) => (
              <Card key={user.id} className="p-5 border-border bg-card rounded-2xl shadow-sm space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {user.avatar_url ? (
                      <img src={user.avatar_url} className="h-10 w-10 rounded-full border border-border object-cover" alt="" />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-black text-primary-foreground">
                        {initials(user.full_name)}
                      </div>
                    )}
                    <div>
                      <h4 className="font-bold text-primary text-base">{user.full_name}</h4>
                      <p className="text-xs font-medium text-muted-foreground break-all">{user.email || "—"}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${roleColor(user.role)}`}>
                      {user.role?.replace("_", " ")}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`h-1.5 w-1.5 rounded-full ${statusDot(user.status)}`} />
                      <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{user.status}</span>
                    </div>
                  </div>
                </div>

                {canManage && (
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-border">
                    <div>
                      <label className="block text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Status Action</label>
                      <Select value={user.status} onValueChange={(v) => updateStatus(user.id, v)}>
                        <SelectTrigger className="h-9 w-full border-border bg-background text-[10px] font-bold rounded-lg uppercase">
                          <SelectValue placeholder="Change Status" />
                        </SelectTrigger>
                        <SelectContent className="rounded-lg">
                          <SelectItem value="active">Activate</SelectItem>
                          <SelectItem value="inactive">Deactivate</SelectItem>
                          <SelectItem value="pending">Pending</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-black uppercase tracking-widest text-muted-foreground mb-1">Assign Role</label>
                      <Select value={user.role} onValueChange={(v) => updateRole(user.id, v)}>
                        <SelectTrigger className="h-9 w-full border-border bg-background text-[10px] font-bold rounded-lg uppercase">
                          <SelectValue placeholder="Change Role" />
                        </SelectTrigger>
                        <SelectContent className="rounded-lg">
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="cys_admin">CYS Admin</SelectItem>
                          <SelectItem value="private_office">Private Office</SelectItem>
                          <SelectItem value="hr">HR</SelectItem>
                          <SelectItem value="finance">Finance</SelectItem>
                          <SelectItem value="support_worker">Support</SelectItem>
                          <SelectItem value="auditor">Auditor</SelectItem>
                          <SelectItem value="gch_auditor">GCH Auditor</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}
              </Card>
            ))
          ) : (
            <Card className="p-12 text-center border-border bg-card rounded-2xl">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">No Results Found</p>
            </Card>
          )}
        </div>

        {/* DESKTOP TABLE VIEW (Hidden on Mobile) */}
        <Card className="hidden md:block overflow-hidden border-border bg-card rounded-3xl shadow-sm">
          <div className="overflow-x-auto w-full">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="h-14 px-6 text-[10px] font-black uppercase tracking-widest min-w-45">Name</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest min-w-50">Email</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest min-w-30">Role</TableHead>
                  <TableHead className="text-[10px] font-black uppercase tracking-widest min-w-25">Status</TableHead>
                  {canManage && (
                    <>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-center min-w-35">Action</TableHead>
                      <TableHead className="text-[10px] font-black uppercase tracking-widest text-center pr-6 min-w-40">Assign</TableHead>
                    </>
                  )}
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user) => (
                    <TableRow key={user.id} className="border-border hover:bg-accent/20 transition-colors">
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} className="h-9 w-9 rounded-full border border-border object-cover" alt="" />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-black text-primary-foreground">
                              {initials(user.full_name)}
                            </div>
                          )}
                          <span className="font-bold text-primary whitespace-nowrap">{user.full_name}</span>
                        </div>
                      </TableCell>

                      <TableCell className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                        {user.email || "—"}
                      </TableCell>

                      <TableCell>
                        <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-widest ${roleColor(user.role)} whitespace-nowrap`}>
                          {user.role?.replace("_", " ")}
                        </span>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={`h-1.5 w-1.5 rounded-full ${statusDot(user.status)}`} />
                          <span className="text-[10px] font-bold uppercase tracking-wide whitespace-nowrap">{user.status}</span>
                        </div>
                      </TableCell>

                      {canManage && (
                        <>
                          <TableCell className="text-center">
                            <Select value={user.status} onValueChange={(v) => updateStatus(user.id, v)}>
                              <SelectTrigger className="h-8 w-28 mx-auto border-border bg-background text-[10px] font-bold rounded-lg uppercase">
                                <SelectValue placeholder="Status" />
                              </SelectTrigger>
                              <SelectContent className="rounded-lg">
                                <SelectItem value="active">Activate</SelectItem>
                                <SelectItem value="inactive">Deactivate</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>

                          <TableCell className="text-right pr-6">
                            <Select value={user.role} onValueChange={(v) => updateRole(user.id, v)}>
                              <SelectTrigger className="h-8 w-32 ml-auto border-border bg-background text-[10px] font-bold rounded-lg uppercase">
                                <SelectValue placeholder="Role" />
                              </SelectTrigger>
                              <SelectContent className="rounded-lg">
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="cys_admin">CYS Admin</SelectItem>
                                <SelectItem value="private_office">Private Office</SelectItem>
                                <SelectItem value="hr">HR</SelectItem>
                                <SelectItem value="finance">Finance</SelectItem>
                                <SelectItem value="support_worker">Support</SelectItem>
                                <SelectItem value="auditor">Auditor</SelectItem>
                                <SelectItem value="gch_auditor">GCH Auditor</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={canManage ? 6 : 4} className="h-40 text-center">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">No Results Found</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>

        {/* PAGINATION CONTROLS */}
        {totalPages > 1 && (
          <div className="mt-4 flex flex-col sm:flex-row gap-4 items-center justify-between border border-border md:border-t md:border-x-0 md:border-b-0 bg-card md:bg-muted/20 px-6 py-4 rounded-2xl md:rounded-b-3xl md:rounded-t-none shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2 w-full sm:w-auto justify-center sm:justify-end">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="h-9 w-full sm:w-9 rounded-lg border-border bg-background p-0"
              >
                <ChevronLeft className="h-4 w-4 mx-auto" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="h-9 w-full sm:w-9 rounded-lg border-border bg-background p-0"
              >
                <ChevronRight className="h-4 w-4 mx-auto" />
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}