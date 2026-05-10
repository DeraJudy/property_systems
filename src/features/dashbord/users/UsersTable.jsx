// "use client";

// import { useEffect, useState } from "react";
// import { supabase } from "@/lib/superbase/client";

// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";

// import { Plus, PlusCircle } from "lucide-react";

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
// import { Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
// import Link from "next/link";

// // Helper functions for UI styling
// const roleColor = (r) => {
//   if (r === "admin") return "bg-[#1f6b4a]/10 text-[#1f6b4a]";
//   if (r === "support_worker") return "bg-[#2B7FFF]/10 text-[#2B7FFF]";
//   if (r === "finance") return "bg-[#F59E0B]/10 text-[#F59E0B]";
//   if (r === "hr") return "bg-[#2FA36B]/10 text-[#2FA36B]";
//   return "bg-[#ece7df] text-[#6b7d74]";
// };

// const statusDot = (s) => {
//   if (s === "active") return "bg-black";
//   if (s === "pending") return "bg-[#F59E0B]";
//   return "bg-[#6b7d74]";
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
//   const [selectedRole, setSelectedRole] = useState("all"); // State for the filter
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
      
//       if (!error) {
//         setCurrentUserRole(profile.role);
//       }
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

//   // UPDATED: Combined Filter Logic (Search + Role)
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

//   if (loading) return <div className="p-8 text-center">Loading permissions...</div>;

//   return (
//     <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
//       {/* HEADER */}
//       <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//         <div>
//           <h1 className="text-2xl font-bold text-black">Users</h1>
//           <p className="text-sm text-muted-foreground">Manage system users and permissions</p>
//         </div>

//         <Link href="/users/AddUser" className="w-full sm:w-auto">
//             <Button>
//             <PlusCircle className="mr-2 h-4 w-4" />
//             Add User
//             </Button>
//         </Link>
//       </motion.div>

//       {/* SEARCH + FILTER */}
//       <motion.div variants={item} className="flex flex-col gap-3 sm:flex-row">
//         <div className="relative flex-1">
//           <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
//           <Input
//             placeholder="Search users..."
//             className="pl-9 border-[#e1dbd2]"
//             value={search}
//             onChange={(e) => {
//               setSearch(e.target.value);
//               setPage(1); // Reset to page 1 on search
//             }}
//           />
//         </div>

//         {/* Updated Role Select with Functionality */}
//         <Select 
//           value={selectedRole} 
//           onValueChange={(value) => {
//             setSelectedRole(value);
//             setPage(1); // Reset to page 1 on filter
//           }}
//         >
//           <SelectTrigger className="w-full sm:w-40 border-[#e1dbd2]">
//             <Filter className="mr-2 h-4 w-4 text-[#1f6b4a]" />
//             <SelectValue placeholder="Role" />
//           </SelectTrigger>
//           <SelectContent>
//             <SelectItem value="all">All Roles</SelectItem>
//             <SelectItem value="admin">Admin</SelectItem>
//             <SelectItem value="support_worker">Support</SelectItem>
//             <SelectItem value="finance">Finance</SelectItem>
//             <SelectItem value="hr">HR</SelectItem>
//           </SelectContent>
//         </Select>
//       </motion.div>

//       {/* TABLE */}
//       <motion.div variants={item}>
//         <Card className="border-[#e1dbd2] overflow-hidden bg-white">
//           <Table>
//             <TableHeader className="">
//               <TableRow>
//                 <TableHead className="px-5">Name</TableHead>
//                 <TableHead className="hidden md:table-cell">Email</TableHead>
//                 <TableHead>Role</TableHead>
//                 <TableHead>Status</TableHead>
//                 {canManage && (
//                   <>
//                     <TableHead>Action</TableHead>
//                     <TableHead>Assign Role</TableHead>
//                   </>
//                 )}
//               </TableRow>
//             </TableHeader>

//             <TableBody>
//               {paginatedUsers.length > 0 ? (
//                 paginatedUsers.map((user) => (
//                   <TableRow key={user.id} className="hover:bg-[#e6f2ec]/30 border-[#e1dbd2]">
//                     <TableCell>
//                       <div className="flex items-center py-2 px-2 gap-3">
//                         {user.avatar_url ? (
//                           <img src={user.avatar_url} className="h-8 w-8 rounded-full object-cover" alt="" />
//                         ) : (
//                           <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black text-xs font-semibold text-[#FFFDD0]">
//                             {initials(user.full_name)}
//                           </div>
//                         )}
//                         <span className="font-medium text-black">{user.full_name}</span>
//                       </div>
//                     </TableCell>

//                     <TableCell className="hidden md:table-cell text-sm text-muted-foreground">
//                       {user.email || "—"}
//                     </TableCell>

//                     <TableCell>
//                       <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${roleColor(user.role)}`}>
//                         {user.role?.replace("_", " ")}
//                       </span>
//                     </TableCell>

//                     <TableCell>
//                       <div className="flex items-center gap-2">
//                         <span className={`h-2 w-2 rounded-full ${statusDot(user.status)}`} />
//                         <span className="text-sm capitalize">{user.status}</span>
//                       </div>
//                     </TableCell>

//                     {canManage && (
//                       <>
//                         <TableCell>
//                           <Select onValueChange={(value) => updateStatus(user.id, value)}>
//                             <SelectTrigger className="w-28 h-8 text-[10px] border-[#e1dbd2]">
//                               <SelectValue placeholder="Status" />
//                             </SelectTrigger>
//                             <SelectContent>
//                               <SelectItem value="active">Activate</SelectItem>
//                               <SelectItem value="inactive">Deactivate</SelectItem>
//                               <SelectItem value="pending">Pending</SelectItem>
//                             </SelectContent>
//                           </Select>
//                         </TableCell>

//                         <TableCell>
//                           <Select onValueChange={(value) => updateRole(user.id, value)}>
//                             <SelectTrigger className="w-32 h-8 text-[10px] border-[#e1dbd2]">
//                               <SelectValue placeholder="Set Role" />
//                             </SelectTrigger>
//                             <SelectContent>
//                               <SelectItem value="admin">Admin</SelectItem>
//                               <SelectItem value="hr">HR</SelectItem>
//                               <SelectItem value="finance">Finance</SelectItem>
//                               <SelectItem value="support_worker">Support</SelectItem>
//                               <SelectItem value="auditor">Auditor</SelectItem>
//                             </SelectContent>
//                           </Select>
//                         </TableCell>
//                       </>
//                     )}
//                   </TableRow>
//                 ))
//               ) : (
//                 <TableRow>
//                   <TableCell colSpan={canManage ? 8 : 6} className="h-32 text-center text-muted-foreground">
//                     No users found matching your criteria.
//                   </TableCell>
//                 </TableRow>
//               )}
//             </TableBody>
//           </Table>

//           {/* Pagination Controls */}
//           {totalPages > 1 && (
//             <div className="flex items-center justify-between px-6 py-4 border-t border-[#e1dbd2] bg-[#fbf8f2]/50">
//               <p className="text-sm text-muted-foreground">
//                 Page {page} of {totalPages}
//               </p>
//               <div className="flex gap-2">
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   disabled={page === 1}
//                   onClick={() => setPage(page - 1)}
//                   className="border-[#e1dbd2]"
//                 >
//                   <ChevronLeft className="h-4 w-4" />
//                 </Button>
//                 <Button
//                   variant="outline"
//                   size="sm"
//                   disabled={page === totalPages}
//                   onClick={() => setPage(page + 1)}
//                   className="border-[#e1dbd2]"
//                 >
//                   <ChevronRight className="h-4 w-4" />
//                 </Button>
//               </div>
//             </div>
//           )}
//         </Card>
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

// Hierarchy via weight + surface, never hue — per the no-accent rule.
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

  async function updateStatus(id, status) {
    await supabase.from("profiles").update({ status }).eq("id", id);
    fetchUsers();
  }

  async function updateRole(id, role) {
    await supabase.from("profiles").update({ role }).eq("id", id);
    fetchUsers();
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
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* HEADER */}
      <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Administration</p>
          <h1 className="text-4xl font-black tracking-tight text-primary">Users</h1>
        </div>

        <Link href="/users/AddUser">
          <Button className="h-11 rounded-xl px-6 font-bold shadow-sm transition-transform hover:scale-105 active:scale-95">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </Link>
      </motion.div>

      {/* SEARCH + FILTER */}
      <motion.div variants={item} className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            className="h-12 border-border bg-card pl-11 rounded-xl focus:ring-primary"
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

      {/* TABLE */}
      <motion.div variants={item}>
        <Card className="overflow-hidden border-border bg-card rounded-3xl shadow-sm">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="h-14 px-6 text-[10px] font-black uppercase tracking-widest">Name</TableHead>
                <TableHead className="hidden md:table-cell text-[10px] font-black uppercase tracking-widest">Email</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">Role</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                {canManage && (
                  <>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center">Action</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest text-center pr-6">Assign</TableHead>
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
                        <span className="font-bold text-primary">{user.full_name}</span>
                      </div>
                    </TableCell>

                    <TableCell className="hidden md:table-cell text-sm font-medium text-muted-foreground">
                      {user.email || "—"}
                    </TableCell>

                    <TableCell>
                      <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-black uppercase tracking-widest ${roleColor(user.role)}`}>
                        {user.role?.replace("_", " ")}
                      </span>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full ${statusDot(user.status)}`} />
                        <span className="text-[10px] font-bold uppercase tracking-wide">{user.status}</span>
                      </div>
                    </TableCell>

                    {canManage && (
                      <>
                        <TableCell className="text-center">
                          <Select onValueChange={(v) => updateStatus(user.id, v)}>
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
                          <Select onValueChange={(v) => updateRole(user.id, v)}>
                            <SelectTrigger className="h-8 w-32 ml-auto border-border bg-background text-[10px] font-bold rounded-lg uppercase">
                              <SelectValue placeholder="Role" />
                            </SelectTrigger>
                            <SelectContent className="rounded-lg">
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="hr">HR</SelectItem>
                              <SelectItem value="finance">Finance</SelectItem>
                              <SelectItem value="support_worker">Support</SelectItem>
                              <SelectItem value="auditor">Auditor</SelectItem>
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

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-border bg-muted/20 px-6 py-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="h-9 w-9 rounded-lg border-border bg-background p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                  className="h-9 w-9 rounded-lg border-border bg-background p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}