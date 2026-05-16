// "use client";

// import React, { useState, useEffect } from "react";
// import { useRouter, useParams } from "next/navigation";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   ArrowLeft,
//   User,
//   Calendar,
//   Sparkles,
//   Search,
//   Database,
//   Layers,
//   ArrowUpRight,
//   TrendingUp,
//   Map as MapIcon,
//   Eye,
//   Edit2,
//   Trash2
// } from "lucide-react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Input } from "@/components/ui/input";

// const supabase = createClient();

// // Animation Variants
// const containerVariants = {
//   hidden: { opacity: 0 },
//   show: { opacity: 1, transition: { staggerChildren: 0.05 } }
// };

// const itemVariants = {
//   hidden: { opacity: 0, y: 15 },
//   show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
// };

// export default function UserIndependencePage() {
//   const router = useRouter();
//   const { id } = useParams();

//   const [userProfile, setUserProfile] = useState(null);
//   const [independenceMilestones, setIndependenceMilestones] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [filterSource, setFilterSource] = useState("all");

//   const fetchAllData = async () => {
//     try {
//       setLoading(true);

//       // 1. Fetch Main Profile (Targeting service_user_name)
//       const { data: user, error: userError } = await supabase
//         .from("service_user_intake")
//         .select("id, service_user_name, status, profile_image_url")
//         .eq("id", id)
//         .single();
      
//       if (userError) throw userError;
//       setUserProfile(user);

//       // 2. Fetch from Independence Journey (newIndependence data)
//       const { data: journeyData } = await supabase
//         .from("Independence Journey")
//         .select("*")
//         .eq("service_user_id", id);

//       // 3. Fetch from KWS Records
//       const { data: kwsData } = await supabase
//         .from("kws_finalized_records")
//         .select("*")
//         .eq("service_user_id", id);

//       // Combine and Map Data
//       const itemMap = new Map();

//       (kwsData || []).forEach((item) => {
//         itemMap.set(item.id, { ...item, source: "kws" });
//       });

//       // Journey data takes precedence or adds to the list
//       (journeyData || []).forEach((item) => {
//         itemMap.set(item.id, { ...item, source: "journey" });
//       });

//       const combined = Array.from(itemMap.values()).sort(
//         (a, b) => new Date(b.session_date) - new Date(a.session_date)
//       );

//       setIndependenceMilestones(combined);
//     } catch (err) {
//       console.error(err);
//       toast.error("Profile not found");
//       router.push("/personal-independence");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (id) fetchAllData();
//   }, [id]);

//   // Action Logic Handlers
//   const handleView = (item) => {
//     toast.info(`Viewing ${item.source === 'journey' ? 'Journey' : 'KWS'} milestone: ${item.id}`);
//     router.push(`/personal-independence/${item.source}/${item.id}`);
//   };

//   const handleEdit = (item) => {
//     toast.info(`Opening editor for entry ${item.id}`);
//     router.push(`/personal-independence/${item.source}/${item.id}/edit`);
//   };

//   const handleDelete = async (item) => {
//     const table = item.source === 'journey' ? 'Independence Journey' : 'kws_finalized_records';
    
//     if (confirm("Are you sure you want to delete this independence record?")) {
//       try {
//         const { error } = await supabase
//           .from(table)
//           .delete()
//           .eq("id", item.id);

//         if (error) throw error;

//         toast.success("Record deleted successfully");
//         // Optimistically update screen list state immediately
//         setIndependenceMilestones(prev => prev.filter(m => !(m.id === item.id && m.source === item.source)));
//       } catch (err) {
//         console.error(err);
//         toast.error("Failed to delete record");
//       }
//     }
//   };

//   const filteredMilestones = independenceMilestones.filter((item) => {
//     const searchStr = (item.notes || item.session_title || item.kws_name || "").toLowerCase();
//     const matchesSearch = searchStr.includes(searchTerm.toLowerCase());
//     const matchesFilter = filterSource === "all" || item.source === filterSource;
//     return matchesSearch && matchesFilter;
//   });

//   if (loading) {
//     return (
//       <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
//         <motion.div 
//           animate={{ rotate: 360 }} 
//           transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
//           className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full"
//         />
//         <p className="text-muted-foreground animate-pulse font-medium">Loading independence journey...</p>
//       </div>
//     );
//   }

//   return (
//     <div className="max-w-7xl mx-auto p-6 space-y-8 bg-gradient-to-b from-background to-muted/10 min-h-screen">
      
//       {/* Dynamic Header with Service User Name */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6">
//         <div className="flex items-center gap-4">
//           <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-full">
//             <ArrowLeft className="w-4 h-4" />
//           </Button>
//           <div>
//             <h1 className="text-3xl font-bold tracking-tight text-foreground">
//               {userProfile?.service_user_name || "Service User Profile"}
//             </h1>
//             <p className="text-muted-foreground flex items-center gap-2">
//               <MapIcon className="w-3.5 h-3.5" /> Independence Roadmap & Progress
//             </p>
//           </div>
//         </div>
//         <div className="flex gap-2">
//           <Badge variant="secondary" className="px-4 py-1.5 rounded-full bg-primary/10 text-primary border-primary/20">
//             {userProfile?.status || "Active"}
//           </Badge>
//         </div>
//       </div>

//       {/* Summary Cards Section */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//         <Card className="bg-primary/5 border-primary/10">
//           <CardContent className="pt-6">
//             <div className="flex items-center justify-between">
//               <div>
//                 <p className="text-sm font-medium text-muted-foreground">Total Milestones</p>
//                 <h3 className="text-3xl font-bold">{independenceMilestones.length}</h3>
//               </div>
//               <div className="p-3 bg-primary/10 rounded-xl text-primary">
//                 <TrendingUp className="w-6 h-6" />
//               </div>
//             </div>
//           </CardContent>
//         </Card>
//       </div>

//       {/* Search and Filters */}
//       <div className="flex flex-col md:flex-row gap-4 items-center">
//         <div className="relative flex-1">
//           <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
//           <Input 
//             placeholder="Search milestones..." 
//             className="pl-10" 
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//           />
//         </div>
//         <div className="flex bg-muted p-1 rounded-lg">
//           {['all', 'journey', 'kws'].map((src) => (
//             <button
//               key={src}
//               onClick={() => setFilterSource(src)}
//               className={`px-4 py-1.5 text-xs font-bold rounded-md transition-all ${
//                 filterSource === src ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
//               }`}
//             >
//               {src.toUpperCase()}
//             </button>
//           ))}
//         </div>
//       </div>

//       {/* Timeline Grid */}
//       <AnimatePresence mode="popLayout">
//         <motion.div 
//           variants={containerVariants}
//           initial="hidden"
//           animate="show"
//           className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
//         >
//           {filteredMilestones.map((item) => {
//             const isJourney = item.source === 'journey';
            
//             return (
//               <motion.div 
//                 key={`${item.source}-${item.id}`} 
//                 variants={itemVariants} 
//                 layout
//                 whileHover={{ y: -8, scale: 1.02 }}
//                 transition={{ type: "spring", stiffness: 300 }}
//               >
//                 <Card className={`
//                   h-full relative overflow-hidden transition-all duration-500 flex flex-col justify-between
//                   bg-zinc-950/80 text-[#EDE6D6] backdrop-blur-xl
//                   ${isJourney ? 'border-indigo-500/30 shadow-indigo-500/10' : 'border-emerald-500/30 shadow-emerald-500/10'}
//                   border
//                   shadow-2xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]
//                   ${isJourney ? 'hover:shadow-indigo-500/20' : 'hover:shadow-emerald-500/20'}
//                 `}>
                  
//                   {/* Decorative Glowing Core */}
//                   <div className={`absolute -right-4 -top-4 w-24 h-24 blur-3xl opacity-20 rounded-full 
//                     ${isJourney ? 'bg-indigo-500' : 'bg-emerald-500'}`} 
//                   />

//                   <div>
//                     <CardHeader className="relative z-10 pb-2">
//                       <div className="flex justify-between items-center mb-1">
//                         <span className="text-[10px] font-mono text-muted-foreground opacity-60">
//                           #{item.id.toString().slice(0, 6)}
//                         </span>
//                         <div className="flex items-center gap-1 text-[10px] text-muted-foreground/80">
//                           <Calendar className="w-3 h-3" />
//                           {item.session_date ? new Date(item.session_date).toLocaleDateString() : "N/A"}
//                         </div>
//                       </div>
//                       <CardTitle className="text-xl font-semibold tracking-tight leading-tight pt-1">
//                         {item.session_title || item.kws_name || "Untitled Milestone"}
//                       </CardTitle>
//                     </CardHeader>

//                     <CardContent className="relative z-10 pb-4">
//                       <p className="text-sm text-[#EDE6D6]/60 line-clamp-2 italic mb-2">
//                         {item.notes ? `"${item.notes}"` : "No description summary attached to this entry record."}
//                       </p>
//                     </CardContent>
//                   </div>

//                   {/* High Tech Action Row Link Section */}
//                   <div className="relative z-10 px-6 pb-5 mt-auto">
//                     <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-1">
                      
//                       {/* Left: View Action Link */}
//                       <Button 
//                         variant="ghost" 
//                         size="sm" 
//                         onClick={() => handleView(item)}
//                         className="h-8 px-2.5 rounded-md bg-white/5 hover:bg-white/10 text-xs font-medium text-[#EDE6D6] flex items-center gap-1.5 transition-all group"
//                       >
//                         <Eye className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity" />
//                         <span>View</span>
//                         <ArrowUpRight className="w-3 h-3 opacity-40 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
//                       </Button>

//                       {/* Right: Operational Toolsets */}
//                       <div className="flex items-center gap-1">
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           onClick={() => handleEdit(item)}
//                           className="w-8 h-8 rounded-md bg-white/5 hover:bg-amber-500/20 hover:text-amber-400 transition-colors"
//                           title="Edit Record"
//                         >
//                           <Edit2 className="w-3.5 h-3.5" />
//                         </Button>
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           onClick={() => handleDelete(item)}
//                           className="w-8 h-8 rounded-md bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 transition-colors"
//                           title="Delete Record"
//                         >
//                           <Trash2 className="w-3.5 h-3.5" />
//                         </Button>
//                       </div>

//                     </div>
//                   </div>

//                 </Card>
//               </motion.div>
//             );
//           })}
//         </motion.div>
//       </AnimatePresence>
//     </div>
//   );
// }



"use client";

import React, { useState, useEffect, use } from "react";
import { createClient } from "@supabase/supabase-js";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Calendar, Search, TrendingUp, Map as MapIcon, Eye, Lock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function UserIndependencePage({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const id = params.id;

  // Security Auth State
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Business Data State
  const [userProfile, setUserProfile] = useState(null);
  const [independenceMilestones, setIndependenceMilestones] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSource, setFilterSource] = useState("all");

  // Monitor Session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch Data strictly when logged in
  useEffect(() => {
    if (session && id) {
      fetchIndependenceData();
    }
  }, [session, id]);

  async function fetchIndependenceData() {
    try {
      setLoadingData(true);
      setDataError("");

      const { data: user, error: userError } = await supabase
        .from("service_user_intake")
        .select("id, service_user_name, status")
        .eq("id", id)
        .single();
      
      if (userError) throw userError;
      setUserProfile(user);

      const { data: journeyData } = await supabase
        .from("Independence Journey")
        .select("*")
        .eq("service_user_id", id);

      const { data: kwsData } = await supabase
        .from("kws_finalized_records")
        .select("*")
        .eq("service_user_id", id);

      const itemMap = new Map();
      (kwsData || []).forEach((item) => itemMap.set(item.id, { ...item, source: "kws" }));
      (journeyData || []).forEach((item) => itemMap.set(item.id, { ...item, source: "journey" }));

      const combined = Array.from(itemMap.values()).sort(
        (a, b) => new Date(b.session_date) - new Date(a.session_date)
      );
      setIndependenceMilestones(combined);
    } catch (err) {
      console.error(err);
      setDataError(err.message || "Failed to parse records under row-level parameters.");
    } finally {
      setLoadingData(false);
    }
  }

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    if (error) setAuthError(error.message);
  };

  const filteredMilestones = independenceMilestones.filter((item) => {
    const searchStr = (item.notes || item.session_title || item.kws_name || "").toLowerCase();
    return searchStr.includes(searchTerm.toLowerCase()) && (filterSource === "all" || item.source === filterSource);
  });

  if (authLoading) {
    return <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center font-mono text-xs">Verifying Access Clearances...</div>;
  }

  // --- RENDER ROUTE LOCK SHEET IF NO ACTIVE SESSION ---
  if (!session) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex flex-col items-center justify-center p-6 text-black">
        <div className="w-full max-w-sm bg-[#FFFDD0] border border-black/10 rounded-lg p-8 shadow-sm">
          <div className="text-center mb-6 space-y-1">
            <Lock className="w-8 h-8 mx-auto text-[#123d2b]" />
            <h1 className="text-xl font-serif font-bold text-[#123d2b]">Secure Client Portal</h1>
            <p className="text-xs text-black/50">Please authenticate to access the Independence Roadmap Logs.</p>
          </div>
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider mb-1">Email</label>
              <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="w-full p-2.5 bg-[#f5f0e6] border border-black/20 rounded text-xs outline-none" placeholder="staff@kenleygroup.com" />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider mb-1">Password</label>
              <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="w-full p-2.5 bg-[#f5f0e6] border border-black/20 rounded text-xs outline-none" />
            </div>
            {authError && <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded">⚠️ {authError}</p>}
            <button type="submit" className="w-full bg-black text-[#FFFDD0] py-2.5 rounded font-bold text-xs uppercase tracking-widest">Verify & Authorize Link</button>
          </form>
        </div>
      </div>
    );
  }

  if (loadingData) {
    return <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center font-mono text-xs">Decrypting Profile Registry...</div>;
  }

  if (dataError) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center p-6 text-black">
        <div className="bg-[#FFFDD0] border border-black/10 p-6 rounded-lg max-w-md text-center space-y-3">
          <ShieldAlert className="w-8 h-8 mx-auto text-red-600" />
          <h2 className="font-serif font-bold text-lg">Access Violation Exception</h2>
          <p className="text-xs text-black/60">{dataError}</p>
          <Button onClick={() => supabase.auth.signOut()} className="bg-black text-[#FFFDD0] text-xs">Disconnect Terminal</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 bg-[#f5f0e6] min-h-screen text-black">
      <div className="flex justify-between items-center border-b border-black/10 pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#123d2b]">{userProfile?.service_user_name || "Profile View"}</h1>
          <p className="text-xs text-black/50 flex items-center gap-1 mt-1"><MapIcon className="w-3.5 h-3.5" /> Dynamic Independence Timeline</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-emerald-900/10 text-emerald-900 border border-emerald-900/20">{userProfile?.status || "Active"}</Badge>
          <Button onClick={() => supabase.auth.signOut()} variant="outline" className="border-black text-xs uppercase font-bold h-8">Lock Vault</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#FFFDD0] border-black/10">
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-black/40 uppercase">Total Milestones</p>
              <h3 className="text-2xl font-bold">{independenceMilestones.length}</h3>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-800" />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <Input placeholder="Filter entries..." className="bg-white border-black/20" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <div className="flex bg-black/5 p-1 rounded-lg border">
          {["all", "journey", "kws"].map((src) => (
            <button key={src} onClick={() => setFilterSource(src)} className={`px-3 py-1 text-xs font-bold rounded ${filterSource === src ? "bg-white text-black shadow-sm" : "text-black/50"}`}>{src.toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMilestones.map((item) => (
          <Card key={item.id} className="bg-[#FFFDD0] border-black/10 p-5 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex justify-between text-[10px] font-mono text-black/40 mb-2">
                <span>#{item.id.toString().slice(0, 6)}</span>
                <span>{item.session_date ? new Date(item.session_date).toLocaleDateString() : "N/A"}</span>
              </div>
              <h4 className="font-serif font-bold text-base text-[#123d2b] mb-2">{item.session_title || item.kws_name}</h4>
              <p className="text-xs text-black/60 italic line-clamp-3">"{item.notes || "No log attached."}"</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}