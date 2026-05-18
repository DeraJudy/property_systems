// "use client";

// import React, { useState, useEffect, use } from "react";
// import { createClient } from "@supabase/supabase-js";
// import { 
//   Lock, ShieldAlert, ClipboardList, Map as MapIcon, 
//   Eye, FileText, ArrowRight, User, Video, Image as ImageIcon,
//   Paperclip, Download, ArrowLeft, X, Calendar, Layers
// } from "lucide-react";
// import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";

// const supabase = createClient(
//   process.env.NEXT_PUBLIC_SUPABASE_URL,
//   process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
// );

// export default function UnifiedSecureViewPage({ params: paramsPromise }) {
//   const params = use(paramsPromise);
//   const linkId = params.id;

//   // Verification & Content Loading States
//   const [isVerified, setIsVerified] = useState(false);
//   const [linkRecord, setLinkRecord] = useState(null);
//   const [loadingData, setLoadingData] = useState(true);
//   const [securityException, setSecurityException] = useState("");

//   // Input Form States
//   const [inputEmail, setInputEmail] = useState("");
//   const [authError, setAuthError] = useState("");

//   // Content Data Storage
//   const [serviceUser, setServiceUser] = useState(null);
//   const [supportLogs, setSupportLogs] = useState([]);
//   const [independenceMilestones, setIndependenceMilestones] = useState([]);
  
//   // Dynamic Viewing Routing States
//   const [selectedRecord, setSelectedRecord] = useState(null);
//   const [lightboxAsset, setLightboxAsset] = useState(null); // { url, type, title }

//   // 1. Initialize Page on Load and Check Expiration
//   useEffect(() => {
//     async function checkLinkValidity() {
//       try {
//         const { data, error } = await supabase
//           .from("expiring_links")
//           .select("*")
//           .eq("id", linkId)
//           .single();

//         if (error || !data) {
//           setSecurityException("The secure token link you followed does not exist or has been removed.");
//           setLoadingData(false);
//           return;
//         }

//         setLinkRecord(data);

//         if (new Date() > new Date(data.expires_at)) {
//           setSecurityException("Access Denied: This secure pass link has expired automatically for file security compliance.");
//           setLoadingData(false);
//           return;
//         }

//         setLoadingData(false);
//       } catch (err) {
//         setSecurityException("An unexpected security initialization error occurred.");
//         setLoadingData(false);
//       }
//     }

//     if (linkId) checkLinkValidity();
//   }, [linkId]);

//   // 2. Passwordless Email Match Verification Strategy
//   const handleEmailVerification = async (e) => {
//     e.preventDefault();
//     setAuthError("");
//     setLoadingData(true);

//     const enteredEmail = inputEmail.toLowerCase().trim();
//     const authorizedEmail = linkRecord?.allowed_email?.toLowerCase().trim();

//     if (enteredEmail !== authorizedEmail) {
//       setAuthError("Access Denied: That email address does not match the registered recipient list for this token link.");
//       setLoadingData(false);
//       return;
//     }

//     setIsVerified(true);
//     await fetchSecuredContent(linkRecord);
//   };

//   // 3. Fetch Core Profiling Datasets with Overwrite Map Requirements
//   async function fetchSecuredContent(exactLinkRecord) {
//     const routeParts = exactLinkRecord.original_url.split("/");
//     const serviceUserId = routeParts[routeParts.length - 1];

//     try {
//       const { data: userData, error: userError } = await supabase
//         .from("service_user_intake")
//         .select("*")
//         .eq("id", serviceUserId)
//         .single();

//       if (userError || !userData) throw new Error("Target account profile data structure missing.");
//       setServiceUser(userData);

//       if (exactLinkRecord.original_url.startsWith("/support-logs")) {
//         const { data: logs, error: logsError } = await supabase
//           .from("support_logs")
//           .select("*")
//           .eq("service_user_name", userData.service_user_name)
//           .order("session_date", { ascending: false });

//         if (logsError) throw logsError;
//         setSupportLogs((logs || []).map(log => ({ ...log, sourceTable: 'support_logs' })));
//       } else if (exactLinkRecord.original_url.startsWith("/personal-independence")) {
        
//         const { data: journeyData } = await supabase
//           .from("Independence Journey")
//           .select("*")
//           .eq("service_user_id", serviceUserId);

//         const { data: kwsData } = await supabase
//           .from("kws_finalized_records")
//           .select("*")
//           .eq("service_user_id", serviceUserId);

//         const itemMap = new Map();

//         // First, add all KWS records to the map
//         (kwsData || []).forEach(item => {
//           itemMap.set(item.id, { ...item, source: 'kws', sourceTable: 'kws_finalized_records' });
//         });

//         // Second, add Journey records. Overwrites duplicate IDs cleanly.
//         (journeyData || []).forEach(item => {
//           itemMap.set(item.id, { ...item, source: 'journey', sourceTable: 'Independence Journey' });
//         });

//         const combinedIndependence = Array.from(itemMap.values())
//           .sort((a, b) => new Date(b.session_date) - new Date(a.session_date));

//         setIndependenceMilestones(combinedIndependence);
//       }
//     } catch (err) {
//       console.error(err);
//       setSecurityException(err.message || "Database execution permission boundary fault.");
//     } finally {
//       setLoadingData(false);
//     }
//   }

//   // File parsing format utility
//   const getAssetDetails = (url) => {
//     if (!url || typeof url !== "string") return { type: "unknown", name: "File Attachment" };
//     const cleanUrl = url.split(/[?#]/)[0];
//     const filename = cleanUrl.substring(cleanUrl.lastIndexOf("/") + 1) || "Attachment Record";
//     const lowerUrl = cleanUrl.toLowerCase();
    
//     if (lowerUrl.endsWith(".pdf")) return { type: "pdf", name: filename };
//     if (/\.(mp4|webm|ogg|mov)$/i.test(lowerUrl)) return { type: "video", name: filename };
//     if (/\.(jpg|jpeg|png|gif|webp)$/i.test(lowerUrl)) return { type: "image", name: filename };
//     if (/\.(docx|doc)$/i.test(lowerUrl)) return { type: "docx", name: filename };
//     if (/\.(xlsx|xls)$/i.test(lowerUrl)) return { type: "xlsx", name: filename };
//     return { type: "other", name: filename };
//   };

//   // Extract assets helper array from any dynamic record structure safely
//   const gatherRecordAssets = (rec) => {
//     if (!rec) return [];
//     const list = [];
//     if (rec.doc_url) list.push(rec.doc_url);
//     if (rec.media_url) list.push(rec.media_url);
//     if (Array.isArray(rec.additional_evidence)) {
//       rec.additional_evidence.forEach(u => u && list.push(u));
//     }
//     return list.map(url => {
//       const parsed = getAssetDetails(url);
//       return { url, ...parsed };
//     });
//   };

//   // --- RENDERING CONFIGURATIONS ---

//   if (loadingData && !isVerified) {
//     return <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center font-mono text-xs text-black/40">Syncing authorization handshake signatures...</div>;
//   }

//   if (securityException) {
//     return (
//       <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center p-6 text-black">
//         <div className="bg-[#FFFDD0] border border-black/20 p-8 max-w-md w-full text-center space-y-4 rounded-xl shadow-sm">
//           <ShieldAlert className="w-10 h-10 mx-auto text-red-600" />
//           <h2 className="font-serif font-bold text-xl text-red-950">Restricted Link Policy Fault</h2>
//           <p className="text-xs text-black/70 leading-relaxed bg-red-50/50 p-3 rounded border border-red-200/40">{securityException}</p>
//         </div>
//       </div>
//     );
//   }

//   if (!isVerified) {
//     return (
//       <div className="min-h-screen bg-[#f5f0e6] flex flex-col items-center justify-center p-6 text-black">
//         <div className="w-full max-w-sm bg-[#FFFDD0] border border-black/10 rounded-2xl p-8 shadow-sm">
//           <div className="text-center mb-6 space-y-1">
//             <Lock className="w-8 h-8 mx-auto text-black" />
//             <h1 className="text-xl font-serif font-bold text-black">Identity Verification</h1>
//             <p className="text-xs text-black/50">Please enter your exact email address to authorize access to this link registry partition.</p>
//           </div>
//           <form onSubmit={handleEmailVerification} className="space-y-4">
//             <div>
//               <label className="block text-[10px] uppercase font-black tracking-wider mb-1 text-black/60">Your Email Address</label>
//               <Input type="email" required value={inputEmail} onChange={(e) => setInputEmail(e.target.value)} className="w-full bg-white border-black/20 text-xs h-10 rounded-lg" placeholder="example@domain.com" />
//             </div>
//             {authError && <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded font-medium">⚠️ {authError}</p>}
//             <button type="submit" className="w-full bg-black text-[#FFFDD0] py-2.5 rounded-lg font-bold text-xs uppercase tracking-widest hover:opacity-90 transition-opacity h-10">
//               Verify Email identity
//             </button>
//           </form>
//         </div>
//       </div>
//     );
//   }

//   if (loadingData && isVerified) {
//     return <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center font-mono text-xs text-black/40">Decrypting validated profile logs...</div>;
//   }

//   const isSupportLogView = linkRecord?.original_url?.startsWith("/support-logs");
//   const allCurrentAssets = gatherRecordAssets(selectedRecord);
//   const mediaAssets = allCurrentAssets.filter(a => a.type === "image" || a.type === "video");
//   const documentAssets = allCurrentAssets.filter(a => a.type !== "image" && a.type !== "video");

//   // --- INDIVIDUAL LAYER DRILLDOWN DETAIL RENDER ---
//   if (selectedRecord) {
//     return (
//       <div className={`min-h-screen p-6 text-black font-sans ${isSupportLogView ? "bg-[#FFFDD0]" : "bg-[#f5f0e6]"} relative`}>
//         <div className="max-w-4xl mx-auto space-y-6">
          
//           <Button 
//             variant="ghost" 
//             onClick={() => setSelectedRecord(null)} 
//             className="text-black hover:bg-black/5 text-xs font-bold uppercase tracking-wider rounded-lg h-9"
//           >
//             <ArrowLeft className="mr-2 h-4 w-4" /> Back to Summary Overview
//           </Button>

//           <Card className="border-0 bg-white rounded-2xl shadow-md p-6 md:p-8 space-y-6 overflow-hidden">
//             <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b pb-5">
//               <div>
//                 <Badge className="bg-white/10 text-black hover:bg-black/10 uppercase text-[9px] font-black px-2.5 py-0.5 rounded-md shadow-none">
//                   {selectedRecord.sourceTable === 'support_logs' ? "Support Log File" : (selectedRecord.source === 'kws' ? "KWS Finalized Record" : "Independence Milestone")}
//                 </Badge>
//                 <h2 className="text-2xl font-serif font-bold text-black mt-1.5 tracking-tight">
//                   {selectedRecord.session_title || selectedRecord.kws_name || selectedRecord.session_type || "Activity Entry Details"}
//                 </h2>
//               </div>
//               <div className="bg-neutral-50 border p-2 px-3 rounded-xl min-w-35 text-left sm:text-right">
//                 <span className="text-[9px] font-black uppercase text-black/40 tracking-wider block">Session Date</span>
//                 <span className="font-mono text-xs font-bold text-black flex items-center justify-start sm:justify-end gap-1 mt-0.5">
//                   <Calendar size={12} className="opacity-40" /> {new Date(selectedRecord.session_date).toLocaleDateString()}
//                 </span>
//               </div>
//             </div>

//             {/* Transcription Information Text Areas */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               {selectedRecord.support_worker_name && (
//                 <div className="md:col-span-2 bg-neutral-50/70 p-3.5 rounded-xl border border-black/5 flex items-center gap-2">
//                   <div className="w-8 h-8 bg-black/10 rounded-lg flex items-center justify-center text-white shrink-0">
//                     <User size={16}/>
//                   </div>
//                   <div>
//                     <span className="text-[9px] font-black uppercase text-black/40 tracking-widest block">Logging Staff Officer</span>
//                     <span className="text-xs font-bold uppercase text-black">{selectedRecord.support_worker_name}</span>
//                   </div>
//                 </div>
//               )}

//               <div className="space-y-2">
//                 <label className="text-[10px] font-black uppercase text-black/50 tracking-widest block">Primary Narrative / Case Transcripts</label>
//                 <div className="text-xs text-black/80 font-medium leading-relaxed bg-[#fdfbf7] p-4 rounded-xl border border-black/10 italic whitespace-pre-wrap min-h-[100px]">
//                   {selectedRecord.notes || selectedRecord.support_worker_notes ? `"${selectedRecord.notes || selectedRecord.support_worker_notes}"` : "No primary descriptions cataloged for this log partition entry."}
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <label className="text-[10px] font-black uppercase text-black/50 tracking-widest block">Service User Feedback Comments</label>
//                 <div className="text-xs text-black/80 font-medium leading-relaxed bg-[#fdfbf7] p-4 rounded-xl border border-black/10 whitespace-pre-wrap min-h-[100px]">
//                   {selectedRecord.service_user_notes ? `"${selectedRecord.service_user_notes}"` : "No individual response commentary linked directly to this timeline reference."}
//                 </div>
//               </div>
//             </div>

//             {/* --- EVIDENCE AND DYNAMIC ASSETS DISPLAY VAULT --- */}
//             {allCurrentAssets.length > 0 && (
//               <div className="space-y-6 pt-5 border-t border-black/5">
                
//                 {/* 1. VISUAL THUMBNAILS GRID (IMAGES & VIDEOS) */}
//                 {mediaAssets.length > 0 && (
//                   <div className="space-y-3">
//                     <h4 className="text-[10px] font-black uppercase tracking-wider text-black/50 flex items-center gap-1.5">
//                       <Layers size={12} /> Media Attachment Stream
//                     </h4>
//                     <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
//                       {mediaAssets.map((asset, i) => (
//                         <div 
//                           key={`thumb-${i}`}
//                           onClick={() => setLightboxAsset(asset)}
//                           className="group relative aspect-video rounded-xl overflow-hidden bg-neutral-900 border shadow-sm cursor-pointer hover:ring-2 hover:ring-black transition-all flex items-center justify-center"
//                         >
//                           {asset.type === "image" ? (
//                             <img src={asset.url} alt="Evidence" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
//                           ) : (
//                             <div className="w-full h-full relative bg-neutral-950 flex items-center justify-center">
//                               <video src={asset.url} className="w-full h-full object-cover opacity-60" muted playsInline />
//                               <div className="absolute inset-0 flex items-center justify-center">
//                                 <Video size={20} className="text-white drop-shadow" />
//                               </div>
//                             </div>
//                           )}
//                           {/* Centered Hover Eye Ring Icon Overlay */}
//                           <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
//                             <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center text-white shadow-md transform scale-90 group-hover:scale-100 transition-transform duration-200">
//                               <Eye size={18} />
//                             </div>
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//                 {/* 2. DOCUMENT INTERACTION ROW CONTAINER LIST */}
//                 {documentAssets.length > 0 && (
//                   <div className="space-y-2">
//                     <h4 className="text-[10px] font-black uppercase tracking-wider text-black/50 flex items-center gap-1.5">
//                       <Paperclip size={12} /> Supporting Document Assets
//                     </h4>
//                     <div className="space-y-2">
//                       {documentAssets.map((asset, i) => (
//                         <div 
//                           key={`doc-${i}`}
//                           className="flex items-center justify-between p-3 bg-neutral-50 hover:bg-neutral-100 border border-black/5 rounded-xl transition-colors gap-4"
//                         >
//                           <div className="flex items-center gap-3 min-w-0">
//                             <div className="w-9 h-9 rounded-xl bg-black/5 flex items-center justify-center text-black/60 shrink-0">
//                               <FileText size={18} />
//                             </div>
//                             <div className="min-w-0">
//                               <p className="text-xs font-bold text-black truncate pr-2" title={asset.name}>{asset.name}</p>
//                               <p className="text-[10px] font-mono text-black/40 uppercase font-bold mt-0.5">{asset.type} partition</p>
//                             </div>
//                           </div>
                          
//                           <div className="flex items-center gap-2 shrink-0">
//                             {asset.type === "pdf" ? (
//                               <Button 
//                                 onClick={() => setLightboxAsset(asset)}
//                                 size="sm" 
//                                 variant="outline" 
//                                 className="h-8 rounded-lg text-xs font-bold border-neutral-300 hover:border-black bg-white"
//                               >
//                                 <Eye size={14} className="mr-1.5" /> View Record
//                               </Button>
//                             ) : (
//                               <Button 
//                                 onClick={() => window.open(asset.url, "_blank")}
//                                 size="sm" 
//                                 variant="outline" 
//                                 className="h-8 rounded-lg text-xs font-bold border-neutral-300 hover:border-black bg-white"
//                               >
//                                 <Download size={14} className="mr-1.5" /> Download
//                               </Button>
//                             )}
//                           </div>
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 )}

//               </div>
//             )}

//             {/* Autograph Signature Canvas Matrix Blocks */}
//             {(selectedRecord.service_user_signature || selectedRecord.support_worker_signature) && (
//               <div className="pt-5 border-t border-black/5 grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 {selectedRecord.service_user_signature && (
//                   <div className="p-3 bg-neutral-50/50 border rounded-xl text-center">
//                     <div className="h-20 bg-white border border-dashed rounded-lg flex items-center justify-center p-1 overflow-hidden shadow-sm">
//                       <img src={selectedRecord.service_user_signature} alt="User Autograph" className="max-h-full max-w-full object-contain mix-blend-multiply" />
//                     </div>
//                     <span className="text-[9px] font-black uppercase tracking-wider text-black/40 block mt-2">Resident Signature Verification</span>
//                   </div>
//                 )}
//                 {selectedRecord.support_worker_signature && (
//                   <div className="p-3 bg-neutral-50/50 border rounded-xl text-center">
//                     <div className="h-20 bg-white border border-dashed rounded-lg flex items-center justify-center p-1 overflow-hidden shadow-sm">
//                       <img src={selectedRecord.support_worker_signature} alt="Staff Autograph" className="max-h-full max-w-full object-contain mix-blend-multiply" />
//                     </div>
//                     <span className="text-[9px] font-black uppercase tracking-wider text-black/40 block mt-2">Staff Sign-off Handshake</span>
//                   </div>
//                 )}
//               </div>
//             )}

//           </Card>
//         </div>

//         {/* --- GLOBAL LIGHTBOX OVERLAY WINDOW THEATER PLAYER --- */}
//         {lightboxAsset && (
//           <div className="fixed inset-0 bg-black/95 z-50 flex flex-col justify-between p-4 sm:p-6 animate-fade-in animate-duration-200">
//             {/* Top Toolbar line */}
//             <div className="flex items-center justify-between text-white border-b border-white/10 pb-3">
//               <div className="min-w-0 pr-4">
//                 <span className="text-[9px] uppercase font-mono tracking-widest text-white/40 block">Asset Viewer Hub</span>
//                 <h3 className="text-xs font-bold uppercase tracking-tight truncate max-w-xl">{lightboxAsset.name}</h3>
//               </div>
//               <button 
//                 onClick={() => setLightboxAsset(null)}
//                 className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center text-white"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             {/* Media Canvas Area */}
//             <div className="flex-1 my-4 flex items-center justify-center overflow-hidden">
//               {lightboxAsset.type === "image" && (
//                 <img src={lightboxAsset.url} alt="Preview Display" className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" />
//               )}
//               {lightboxAsset.type === "video" && (
//                 <video src={lightboxAsset.url} controls autoPlay className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" />
//               )}
//               {lightboxAsset.type === "pdf" && (
//                 <div className="w-full h-full max-w-4xl bg-white rounded-xl shadow-2xl overflow-hidden">
//                   <iframe src={lightboxAsset.url} className="w-full h-full border-0" title="PDF Full Render Window" />
//                 </div>
//               )}
//             </div>

//             {/* Bottom Actions Row Container */}
//             <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
//               <Button 
//                 onClick={() => setLightboxAsset(null)}
//                 size="sm" 
//                 variant="outline"
//                 className="border-white/20 text-white hover:bg-white/10 hover:text-white font-bold text-xs rounded-lg h-9 px-4 bg-transparent"
//               >
//                 Cancel
//               </Button>
//               <Button 
//                 onClick={() => window.open(lightboxAsset.url, "_blank")}
//                 size="sm" 
//                 className="bg-white text-black hover:bg-neutral-200 font-bold text-xs rounded-lg h-9 px-4"
//               >
//                 <Download size={14} className="mr-1.5" /> Download Asset File
//               </Button>
//             </div>
//           </div>
//         )}

//       </div>
//     );
//   }

//   // --- MAIN SUMMARY INDEX RECORD OVERVIEW BOARD ---
//   return (
//     <div className={`min-h-screen p-6 text-black font-sans ${isSupportLogView ? "bg-[#FFFDD0]" : "bg-[#f5f0e6]"}`}>
//       <div className="max-w-6xl mx-auto space-y-6">
        
//         {/* Global Nav Row Header */}
//         <div className="flex justify-between items-center border-b border-black/10 pb-4">
//           <div>
//             <span className="text-[10px] font-black uppercase tracking-widest text-black/40">Kenley Group Secure Portal View</span>
//             <h1 className="text-2xl font-serif font-bold text-white tracking-tight">{serviceUser?.service_user_name}</h1>
//           </div>
//           <div className="flex items-center gap-3">
//             <Badge className="bg-black/5 text-black border border-black/10 text-xs font-mono px-3 py-1 rounded-full shadow-none">
//               Pass Active Only
//             </Badge>
//           </div>
//         </div>

//         {/* CONDITION-A: SUPPORT CASE LOG LISTING TABLE */}
//         {isSupportLogView ? (
//           <Card className="border-0 bg-white rounded-2xl shadow-sm overflow-hidden">
//             <CardHeader className="border-b border-neutral-100 bg-neutral-50/50 py-4 px-6">
//               <CardTitle className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-2">
//                 <ClipboardList className="w-4 h-4 text-black" /> Resident Support Case Logs History
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="p-0">
//               <div className="overflow-x-auto">
//                 <table className="w-full text-left text-xs border-collapse">
//                   <thead>
//                     <tr className="bg-neutral-50 text-[10px] font-black uppercase tracking-wider text-black/50 border-b">
//                       <th className="p-3.5 pl-6 w-24 text-center">Action</th>
//                       <th className="p-3.5 w-32">Date</th>
//                       <th className="p-3.5 w-48">Worker Name</th>
//                       <th className="p-3.5 w-36">Session Type</th>
//                       <th className="p-3.5">Case Notes Summary</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-neutral-100">
//                     {supportLogs.map((log) => (
//                       <tr key={`support-row-${log.id}`} className="hover:bg-neutral-50/50 transition-colors">
//                         <td className="p-2 pl-6 text-center">
//                           <Button 
//                             onClick={() => setSelectedRecord(log)} 
//                             size="sm" 
//                             variant="outline" 
//                             className="h-7 text-[10px] uppercase border-neutral-300 font-bold tracking-tight rounded-md bg-transparent hover:border-black hover:bg-black hover:text-white"
//                           >
//                             <Eye className="w-3 h-3 mr-1" /> View
//                           </Button>
//                         </td>
//                         <td className="p-3.5 font-bold whitespace-nowrap text-neutral-800">{new Date(log.session_date).toLocaleDateString()}</td>
//                         <td className="p-3.5 uppercase font-bold text-neutral-900">{log.support_worker_name}</td>
//                         <td className="p-3.5">
//                           <Badge variant="outline" className="border-neutral-300 text-neutral-700 bg-neutral-50 font-bold uppercase text-[9px] rounded-md px-2 shadow-none">
//                             {log.session_type}
//                           </Badge>
//                         </td>
//                         <td className="p-3.5 text-neutral-500 italic max-w-sm truncate" title={log.notes}>{log.notes}</td>
//                       </tr>
//                     ))}
//                     {supportLogs.length === 0 && (
//                       <tr><td colSpan={5} className="p-12 text-center text-black/40 uppercase font-black tracking-wider">No verified entries exist for this profile.</td></tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             </CardContent>
//           </Card>
//         ) : (
//           /* CONDITION-B: DEDUPLICATED INDEPENDENCE MAP TIMELINE GRID */
//           <div className="space-y-4">
//             <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black/40">
//               <MapIcon className="w-4 h-4 text-black" /> Timeline Milestones & KWS Records
//             </div>
            
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//               {independenceMilestones.map((item) => (
//                 <Card 
//                   key={`timeline-card-${item.source}-${item.id}`} 
//                   className="bg-white border-0 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-200 min-h-[190px]"
//                 >
//                   <div className="space-y-2.5">
                    
//                     <h4 className="font-serif font-bold text-base text-black line-clamp-1 leading-snug">{item.session_title || item.kws_name}</h4>
//                     <p className="text-xs text-neutral-500 font-medium italic line-clamp-3 leading-relaxed">
//                       "{item.notes || item.support_worker_notes || "No descriptive logs attached."}"
//                     </p>
//                   </div>

//                   <div className="pt-3 border-t border-neutral-50 mt-4 flex justify-end">
//                     <Button 
//                       onClick={() => setSelectedRecord(item)}
//                       size="sm" 
//                       variant="ghost" 
//                       className="text-xs font-black uppercase tracking-tight text-black 
//                       hover:bg-black/5 hover:text-white rounded-lg h-8 px-2"
//                     >
//                       View Details <ArrowRight className="w-3.5 h-3.5 ml-1" />
//                     </Button>
//                   </div>
//                 </Card>
//               ))}
              
//               {independenceMilestones.length === 0 && (
//                 <div className="col-span-full text-center py-16 bg-white border border-dashed rounded-2xl text-xs text-black/40 uppercase font-black tracking-wider">
//                   No roadmap events found under this authorization pass.
//                 </div>
//               )}
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useState, useEffect, use } from "react";
import { createClient } from "@supabase/supabase-js";
import { 
  Lock, ShieldAlert, ClipboardList, Map as MapIcon, 
  Eye, FileText, ArrowRight, User, Video, Image as ImageIcon,
  Paperclip, Download, ArrowLeft, X, Calendar, Layers
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function UnifiedSecureViewPage({ params: paramsPromise }) {
  // Unwrap the dynamic params promise safely using React.use()
  const params = use(paramsPromise);
  const linkId = params?.id;

  // Verification & Content Loading States
  const [isVerified, setIsVerified] = useState(false);
  const [linkRecord, setLinkRecord] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [securityException, setSecurityException] = useState("");

  // Input Form States
  const [inputEmail, setInputEmail] = useState("");
  const [authError, setAuthError] = useState("");

  // Content Data Storage
  const [serviceUserMeta, setServiceUserMeta] = useState(null);
  const [independenceMilestones, setIndependenceMilestones] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Initial step: Check if the link record itself exists and hasn't expired
  useEffect(() => {
    if (!linkId) return;
    checkLinkValidity();
  }, [linkId]);

  async function checkLinkValidity() {
    try {
      setLoadingData(true);
      const { data, error } = await supabase
        .from("expiring_links")
        .select("*")
        .eq("id", linkId)
        .single();

      if (error || !data) {
        setSecurityException("This access portal configuration could not be verified or does not exist.");
        return;
      }

      // Verify expiration timestamp explicitly
      const expirationDate = new Date(data.expires_at);
      if (new Date() > expirationDate) {
        setSecurityException("This secure entry authorization key pass has expired.");
        return;
      }

      setLinkRecord(data);
    } catch (err) {
      console.error("Link authorization processing error:", err);
      setSecurityException("An unexpected authentication error occurred.");
    } finally {
      setLoadingData(false);
    }
  }

  // Handle matching user email submission pass
  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    setAuthError("");
    
    if (!linkRecord) return;

    const formattedInput = inputEmail.toLowerCase().trim();
    const allowedEmail = linkRecord.allowed_email.toLowerCase().trim();

    if (formattedInput !== allowedEmail) {
      setAuthError("Access Denied. Email address is not authorized under this secure link signature pass.");
      return;
    }

    // Email checks out -> Load targeted profile roadmap data
    await fetchRoadmapContent(linkRecord.original_url);
  };

//   async function fetchRoadmapContent(targetUrl) {
//     try {
//       setLoadingData(true);
      
//       // Filter out empty spaces and splits target url safely (e.g., "/support-logs/uuid")
//       const segments = targetUrl.split("/").filter(Boolean);
//       if (segments.length < 2) {
//         setSecurityException("The historical internal tracking reference format is invalid.");
//         return;
//       }

//       // The last segment will always represent the Service User's UUID
//       const serviceUserId = segments[segments.length - 1];

//       // 1. Fetch Service User Metadata Profile Card details
//       const { data: userProfile, error: profileError } = await supabase
//         .from("service_user_intake")
//         .select("*")
//         .eq("id", serviceUserId)
//         .maybeSingle();

//       if (profileError) console.error("Error fetching context profile metadata:", profileError);
//       if (userProfile) setServiceUserMeta(userProfile);

//       // 2. Fetch the actual logs or milestone collection rows
//       const { data: milestones, error: milestonesError } = await supabase
//         .from("Independence Journey")
//         .select("*")
//         .eq("service_user_id", serviceUserId)
//         .order("created_at", { ascending: false });

//       if (milestonesError) {
//         console.error("Error query payload execution:", milestonesError);
//         setAuthError("Failed to fetch roadmap details. Please verify database RLS privileges.");
//       } else {
//         setIndependenceMilestones(milestones || []);
//         setIsVerified(true);
//       }
//     } catch (err) {
//       console.error("Data ingestion failure:", err);
//       setAuthError("An unexpected error occurred while parsing profile logs.");
//     } finally {
//       setLoadingData(false);
//     }
//   }

    async function fetchRoadmapContent(targetUrl) {
    try {
      setLoadingData(true);
      setAuthError("");
      
      // Filter out empty spaces and split target url safely (e.g., "/personal-independence/uuid")
      const segments = targetUrl.split("/").filter(Boolean);
      if (segments.length < 2) {
        setSecurityException("The historical internal tracking reference format is invalid.");
        return;
      }

      const routePath = segments[0]; // e.g., "support-logs" or "personal-independence"
      const serviceUserId = segments[segments.length - 1];

      // 1. Fetch Service User Metadata Profile details
      const { data: userProfile, error: profileError } = await supabase
        .from("service_user_intake")
        .select("*")
        .eq("id", serviceUserId)
        .maybeSingle();

      if (profileError) console.error("Error fetching context profile metadata:", profileError);
      if (userProfile) setServiceUserMeta(userProfile);

      // 2. Conditional data loading depending on target view pathway
      if (routePath === "support-logs") {
        // Fetch standard support logs
        const { data: logs, error: logsError } = await supabase
          .from("support_logs")
          .select("*")
          .eq("service_user_id", serviceUserId)
          .order("created_at", { ascending: false });

        if (logsError) throw logsError;
        
        // Map them cleanly to match your card keys
        const formattedLogs = (logs || []).map(item => ({
          ...item,
          displayTitle: item.session_title || "Support Log Entry",
          displayNotes: item.notes || item.support_worker_notes,
          displayBadge: "Support Log",
          dateKey: item.created_at || item.session_date
        }));

        setIndependenceMilestones(formattedLogs);
        setIsVerified(true);

      } else {
        // Route path matches personal-independence -> Fetch BOTH tables concurrently
        const [journeyResponse, kwsResponse] = await Promise.all([
          supabase
            .from("Independence Journey")
            .select("*")
            .eq("service_user_id", serviceUserId),
          supabase
            .from("kws_finalized_records")
            .select("*")
            .eq("service_user_id", serviceUserId)
        ]);

        if (journeyResponse.error) console.error("Journey table read error:", journeyResponse.error);
        if (kwsResponse.error) console.error("KWS table read error:", kwsResponse.error);

        const journeyData = journeyResponse.data || [];
        const kwsData = kwsResponse.data || [];

        // Combine both structures cleanly using a Map to avoid item duplication issues
        const itemMap = new Map();

        // Feed KWS logs into collection mapper
        kwsData.forEach(item => {
          itemMap.set(item.id, {
            ...item,
            displayTitle: item.kws_name || item.session_title || "KWS Finalized Record",
            displayNotes: item.support_worker_notes || item.notes,
            displayBadge: "Key Work Session",
            dateKey: item.session_date || item.created_at
          });
        });

        // Feed Independence logs into collection mapper (Cleanly overwrites matching IDs)
        journeyData.forEach(item => {
          itemMap.set(item.id, {
            ...item,
            displayTitle: item.session_title || item.kws_name || "Independence Milestone",
            displayNotes: item.notes || item.support_worker_notes,
            displayBadge: "Independence Journey",
            dateKey: item.created_at || item.session_date
          });
        });

        // Convert Map values back to an array and sort descending by date
        const combinedTimeline = Array.from(itemMap.values()).sort((a, b) => {
          return new Date(b.dateKey) - new Date(a.dateKey);
        });

        setIndependenceMilestones(combinedTimeline);
        setIsVerified(true);
      }

    } catch (err) {
      console.error("Data ingestion failure:", err);
      setAuthError("An unexpected error occurred while parsing profile roadmap updates.");
    } finally {
      setLoadingData(false);
    }
  }

  if (loadingData && !isVerified && !securityException) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex flex-col items-center justify-center p-6 text-black">
        <div className="animate-pulse space-y-4 text-center">
          <div className="h-4 w-32 bg-black/10 rounded mx-auto" />
          <div className="h-3 w-48 bg-black/5 rounded mx-auto" />
        </div>
      </div>
    );
  }

  if (securityException) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex flex-col items-center justify-center p-6 text-black">
        <div className="w-full max-w-md bg-white border border-rose-100 rounded-2xl p-8 shadow-sm text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
          <h2 className="text-xl font-serif font-bold text-[#123d2b]">Access Key Exception</h2>
          <p className="text-sm text-black/60 leading-relaxed">{securityException}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-black flex flex-col items-center p-4 md:p-12 selection:bg-[#123d2b]/10">
      <div className="w-full max-w-5xl space-y-8">
        
        {/* Step A: Request Authorization Email Check Pass */}
        {!isVerified ? (
          <div className="max-w-md mx-auto bg-white border border-black/5 rounded-2xl p-8 shadow-sm mt-12">
            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 bg-[#123d2b]/5 rounded-full flex items-center justify-center mx-auto text-[#123d2b]">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-serif font-bold text-[#123d2b]">Secure Authorization</h1>
              <p className="text-xs text-black/50 leading-relaxed">
                Enter the exact email destination address where this portal entry key invitation was assigned.
              </p>
            </div>

            <form onSubmit={handleVerifyEmail} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700 mb-2">Verify Email Address</label>
                <Input
                  type="email"
                  required
                  placeholder="name@organization.com"
                  className="w-full p-3 bg-[#f5f0e6]/60 border border-black/10 rounded-xl text-sm focus-visible:ring-1 focus-visible:ring-[#123d2b] focus-visible:border-[#123d2b]"
                  value={inputEmail}
                  onChange={(e) => setInputEmail(e.target.value)}
                />
              </div>

              {authError && (
                <p className="text-xs text-rose-600 font-semibold bg-rose-50 border border-rose-100 p-2.5 rounded-lg text-center">
                  {authError}
                </p>
              )}

              <Button
                type="submit"
                className="w-full bg-[#123d2b] text-[#f5f0e6] py-3 rounded-xl font-bold hover:bg-[#123d2b]/90 transition text-xs uppercase tracking-widest"
              >
                Unlock Secure Logs Pass
              </Button>
            </form>
          </div>
        ) : (
          /* Step B: Authorized Data Dashboard View Layout */
          <div className="space-y-8 animate-fade-in w-full">
            
            {/* Header Meta Panel */}
            <div className="bg-white border border-black/5 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-[#123d2b] uppercase tracking-wider">
                  <ClipboardList className="w-4 h-4" /> Secure Client Link Review
                </div>
                <h1 className="text-3xl font-serif font-bold text-[#123d2b]">
                  {serviceUserMeta ? `${serviceUserMeta.first_name || ""} ${serviceUserMeta.last_name || ""}`.trim() || serviceUserMeta.service_user_name : "Client Profile Overview"}
                </h1>
                {serviceUserMeta?.property_name && (
                  <p className="text-xs text-neutral-500 font-medium"> Assigned Location: <span className="font-bold text-black">{serviceUserMeta.property_name}</span></p>
                )}
              </div>
              
              <Badge variant="outline" className="border-[#123d2b]/20 bg-[#123d2b]/5 text-[#123d2b] font-mono py-1 px-3 rounded-md text-xs">
                Active Viewing Session
              </Badge>
            </div>

            {/* Custom Accompanying Message Alert Context */}
            {linkRecord?.custom_message && (
              <div className="bg-[#123d2b]/5 border border-[#123d2b]/15 text-neutral-800 p-4 rounded-xl text-xs leading-relaxed italic">
                <span className="font-bold not-italic block uppercase tracking-wide text-[10px] text-[#123d2b] mb-1">Staff Dispatch Accompanying Note:</span>
                "{linkRecord.custom_message}"
              </div>
            )}

            {/* Main Milestones Milestone Cards Loop Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {independenceMilestones.map((item) => (
                <Card 
                  key={item.id} 
                  className="bg-white border border-black/5 rounded-xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
                >
                  <CardHeader className="p-4 bg-neutral-50/50 border-b border-black/2">
                    <div className="flex justify-between items-start gap-2">
                      <Badge className="text-[10px] font-bold uppercase bg-black text-[#f5f0e6] rounded-md tracking-wider">
                        {item.milestone_type || item.category || "General Log"}
                      </Badge>
                      {item.created_at && (
                        <span className="text-[10px] text-neutral-400 font-mono">
                          {new Date(item.created_at).toLocaleDateString("en-GB")}
                        </span>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="p-5 grow space-y-2">
                    <h4 className="font-serif font-bold text-base text-black line-clamp-1 leading-snug">
                      {item.session_title || item.kws_name || "Untitled Update Entry"}
                    </h4>
                    <p className="text-xs text-neutral-500 font-medium italic line-clamp-3 leading-relaxed">
                      "{item.notes || item.support_worker_notes || "No descriptive logs attached."}"
                    </p>
                  </CardContent>

                  <div className="p-4 border-t border-neutral-50 bg-neutral-50/20 flex justify-end">
                    <Button 
                      onClick={() => setSelectedRecord(item)}
                      size="sm" 
                      variant="ghost" 
                      className="text-xs font-black uppercase tracking-tight text-[#123d2b] hover:bg-[#123d2b]/5 rounded-lg h-8 px-3"
                    >
                      View Details <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </div>
                </Card>
              ))}
              
              {independenceMilestones.length === 0 && (
                <div className="col-span-full text-center py-16 bg-white border border-dashed border-black/10 rounded-2xl text-xs text-black/40 uppercase font-black tracking-wider">
                  No roadmap events found under this authorization pass.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating Lightbox Detail Overlay Dialog Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-black/5 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden animate-scale-in">
            <div className="p-5 border-b border-neutral-100 flex justify-between items-center bg-[#123d2b] text-[#f5f0e6]">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase font-mono tracking-widest text-white/60">Detailed Record Pass</span>
                <h3 className="font-serif font-bold text-lg leading-tight">
                  {selectedRecord.session_title || selectedRecord.kws_name || "Log Context"}
                </h3>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setSelectedRecord(null)}
                className="text-white hover:bg-white/10 rounded-full w-8 h-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto text-sm">
              <div className="grid grid-cols-2 gap-4 bg-[#f5f0e6]/40 p-3 rounded-xl border border-black/2">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Classification</span>
                  <span className="font-semibold text-xs text-neutral-800">{selectedRecord.milestone_type || "General Progress Entry"}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Recorded Date</span>
                  <span className="font-mono text-xs text-neutral-800">
                    {selectedRecord.created_at ? new Date(selectedRecord.created_at).toLocaleDateString("en-GB", { day: 'numeric', month: 'long', year: 'numeric' }) : "N/A"}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Full Account Notes</span>
                <div className="bg-neutral-50 border border-black/2 p-4 rounded-xl text-neutral-700 whitespace-pre-wrap leading-relaxed italic text-xs">
                  "{selectedRecord.notes || selectedRecord.support_worker_notes || "No descriptive notes recorded."}"
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}