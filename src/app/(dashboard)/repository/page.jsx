// "use client";

// import React, { useState, useEffect, useCallback, useRef } from "react";
// import {
//   Plus,
//   FileText,
//   Edit3,
//   Trash2,
//   Loader2,
//   CheckCircle2,
//   Film,
//   Folder,
//   LayoutGrid,
//   List,
//   ChevronLeft
// } from "lucide-react";
// import { CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
// } from "@/components/ui/dialog";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { toast } from "sonner";

// const ITEMS_PER_PAGE = 10;

// // --- SUB-COMPONENT: BUFFERED VIDEO ---
// function BufferedVideo({ src }) {
//   const [videoBlob, setVideoBlob] = useState(null);
//   const [downloadProgress, setDownloadProgress] = useState(0);

//   useEffect(() => {
//     if (!src) return;
//     setVideoBlob(null);
//     setDownloadProgress(0);

//     const controller = new AbortController();

//     fetch(src, { signal: controller.signal })
//       .then(async (response) => {
//         if (!response.body) throw new Error("ReadableStream not supported");

//         const reader = response.body.getReader();
//         const contentLength = +response.headers.get('Content-Length') || 0;
//         let receivedLength = 0;
//         let chunks = [];

//         while(true) {
//           const {done, value} = await reader.read();
//           if (done) break;
//           chunks.push(value);
//           receivedLength += value.length;
//           if (contentLength) {
//             setDownloadProgress(Math.round((receivedLength / contentLength) * 100));
//           }
//         }

//         const blob = new Blob(chunks, { type: 'video/mp4' });
//         setVideoBlob(URL.createObjectURL(blob));
//       })
//       .catch((err) => {
//         if (err.name !== 'AbortError') console.error("Video load error:", err);
//       });

//     return () => {
//       controller.abort();
//       if (videoBlob) URL.revokeObjectURL(videoBlob);
//     };
//   }, [src]);

//   if (!videoBlob) {
//     return (
//       <div className="flex flex-col items-center justify-center h-64 w-full bg-black text-[#FFFDD0]">
//         <Loader2 className="animate-spin mb-2" />
//         <p className="text-xs font-mono">BUFFERING: {downloadProgress}%</p>
//       </div>
//     );
//   }

//   return (
//     <video
//       src={videoBlob}
//       controls
//       autoPlay
//       className="w-full max-h-[85vh] outline-none"
//     />
//   );
// }

// export default function RepositoryPage() {
//   const supabase = useRef(createClient()).current;
//   const observerTarget = useRef(null);

//   // --- DATA STATES ---
//   const [kwsDocs, setKwsDocs] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [page, setPage] = useState(0);
//   const [hasMore, setHasMore] = useState(true);

//   // --- UI VIEW STATES ---
//   const [viewMode, setViewMode] = useState("folder"); // Default to folder
//   const [selectedFolder, setSelectedFolder] = useState(null);

//   // --- FORM/UI STATES ---
//   const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
//   const [kwsName, setKwsName] = useState("");
//   const [docUrl, setDocUrl] = useState(null);
//   const [mediaUrl, setMediaUrl] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [viewingMedia, setViewingMedia] = useState(null);
//   const [docToDelete, setDocToDelete] = useState(null);
//   const [deleteConfirmText, setDeleteConfirmText] = useState("");

//   // --- PROGRESS STATES ---
//   const [isUploadingDoc, setIsUploadingDoc] = useState(false);
//   const [isUploadingMedia, setIsUploadingMedia] = useState(false);
//   const [docUploadProgress, setDocUploadProgress] = useState(0);
//   const [mediaUploadProgress, setMediaUploadProgress] = useState(0);

//   // --- FETCH LOGIC ---
//   const fetchKWSDocuments = useCallback(async (pageNum = 0, isRefresh = false) => {
//     setLoading(true);
//     try {
//       const from = pageNum * ITEMS_PER_PAGE;
//       const to = from + ITEMS_PER_PAGE - 1;

//       const { data, error } = await supabase
//         .from("kws_documents")
//         .select("*")
//         .order("created_at", { ascending: false })
//         .range(from, to);

//       if (error) throw error;

//       if (isRefresh) {
//         setKwsDocs(data || []);
//       } else {
//         setKwsDocs((prev) => {
//           const existingIds = new Set(prev.map(d => d.id));
//           const uniqueNew = (data || []).filter(d => !existingIds.has(d.id));
//           return [...prev, ...uniqueNew];
//         });
//       }
//       setHasMore(data?.length === ITEMS_PER_PAGE);
//     } catch (err) {
//       console.error("Fetch Error:", err);
//       toast.error("Failed to load sessions");
//     } finally {
//       setLoading(false);
//     }
//   }, [supabase]);

//   useEffect(() => {
//     fetchKWSDocuments(page, page === 0);
//   }, [page, fetchKWSDocuments]);

//   // --- INFINITE SCROLL ---
//   useEffect(() => {
//     const observer = new IntersectionObserver(
//       (entries) => {
//         // Updated condition to trigger in Folder View (when no folder is selected) OR List View
//         const isAtBottom = entries[0].isIntersecting;
//         const isInFolderGrid = viewMode === "folder" && !selectedFolder;
//         const isInListView = viewMode === "list";

//         if (isAtBottom && hasMore && !loading && (isInListView || isInFolderGrid)) {
//           setPage((prev) => prev + 1);
//         }
//       },
//       { threshold: 0.1 }
//     );

//     const currentTarget = observerTarget.current;
//     if (currentTarget) observer.observe(currentTarget);

//     return () => {
//       if (currentTarget) observer.unobserve(currentTarget);
//     };
//   }, [hasMore, loading, viewMode, selectedFolder]); // Added selectedFolder to deps

//   const closeModal = () => {
//     setIsUploadModalOpen(false);
//     setEditingId(null);
//     setKwsName("");
//     setDocUrl(null);
//     setMediaUrl(null);
//     setIsUploadingDoc(false);
//     setIsUploadingMedia(false);
//     setDocUploadProgress(0);
//     setMediaUploadProgress(0);
//   };

//   const handleImmediateUpload = async (file, type) => {
//     if (!file) return;

//     const isDoc = type === "doc";
//     if (isDoc) {
//       setIsUploadingDoc(true);
//       setDocUploadProgress(0);
//     } else {
//       setIsUploadingMedia(true);
//       setMediaUploadProgress(0);
//     }

//     try {
//       const fileExt = file.name.split(".").pop();
//       const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

//       const { data, error: uploadError } = await supabase.storage
//         .from("kws_documents")
//         .upload(fileName, file, {
//           cacheControl: "3600",
//           upsert: false,
//           onUploadProgress: (progress) => {
//             const percent = Math.round((progress.loaded / progress.total) * 100);
//             if (isDoc) setDocUploadProgress(percent);
//             else setMediaUploadProgress(percent);
//           },
//         });

//       if (uploadError) throw uploadError;

//       const { data: { publicUrl } } = supabase.storage
//         .from("kws_documents")
//         .getPublicUrl(fileName);

//       if (isDoc) setDocUrl(publicUrl);
//       else setMediaUrl(publicUrl);

//       toast.success("File uploaded successfully");
//     } catch (error) {
//       console.error("Upload error:", error);
//       toast.error("Failed to upload file");
//     } finally {
//       if (isDoc) setIsUploadingDoc(false);
//       else setIsUploadingMedia(false);
//     }
//   };

//   const finalizeAuditEntry = async () => {
//     if (!kwsName.trim()) return toast.error("Enter KWS name");
//     if (!docUrl && !mediaUrl) return toast.error("Upload at least one file");

//     try {
//       const payload = {
//         kws_name: kwsName,
//         file_url: docUrl || mediaUrl,
//         doc_url: docUrl,
//         media_url: mediaUrl,
//         file_name: kwsName,
//         original_name: kwsName,
//       };

//       const { error } = editingId
//         ? await supabase.from("kws_documents").update(payload).eq("id", editingId)
//         : await supabase.from("kws_documents").insert(payload);

//       if (error) throw error;

//       toast.success(editingId ? "Changes saved" : "Audit log saved");
//       closeModal();
//       fetchKWSDocuments(0, true);
//     } catch (err) {
//       console.error("Critical Error:", err);
//       toast.error("Something went wrong");
//     }
//   };

//   const confirmDelete = async () => {
//     if (deleteConfirmText !== "DELETE") return toast.error("Type DELETE to confirm");
//     try {
//       const files = [];
//       if (docToDelete.doc_url) files.push(docToDelete.doc_url.split("/").pop());
//       if (docToDelete.media_url) files.push(docToDelete.media_url.split("/").pop());

//       if (files.length > 0) await supabase.storage.from("kws_documents").remove(files);
//       await supabase.from("kws_documents").delete().eq("id", docToDelete.id);

//       toast.success("Deleted successfully");
//       setDocToDelete(null);
//       fetchKWSDocuments(0, true);
//     } catch (error) {
//       toast.error("Deletion failed");
//     }
//   };

//   // --- FOLDER VIEW LOGIC ---
//   const folders = Array.from(new Set(kwsDocs.map(d => d.kws_name)));
//   const folderFiles = kwsDocs.filter(d => d.kws_name === selectedFolder);

//   return (
//     <div className="p-6 max-w-7xl mx-auto min-h-screen">
//       <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-0 mb-8">
//   {/* Title & Subtitle */}
//   <div>
//     <CardTitle className="text-2xl sm:text-3xl font-black tracking-tight uppercase">
//       Repository
//     </CardTitle>
//     <p className="text-sm text-slate-500 font-medium">
//       Key Working Session Records
//     </p>
//   </div>

//   {/* Controls Container */}
//   <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
//     {/* View Toggle Wrapper */}
//     <div className="bg-slate-100 p-1 rounded-full flex gap-1 border border-black/5">
//       <Button
//         variant={viewMode === 'folder' ? 'default' : 'ghost'}
//         size="icon"
//         className={`rounded-full h-8 w-8 transition-all ${
//           viewMode === 'folder' ? 'bg-black text-[#FFFDD0]' : ''
//         }`}
//         onClick={() => {
//           setViewMode('folder');
//           setSelectedFolder(null);
//         }}
//       >
//         <LayoutGrid className="w-4 h-4" />
//       </Button>
//       <Button
//         variant={viewMode === 'list' ? 'default' : 'ghost'}
//         size="icon"
//         className={`rounded-full h-8 w-8 transition-all ${
//           viewMode === 'list' ? 'bg-black text-[#FFFDD0]' : ''
//         }`}
//         onClick={() => setViewMode('list')}
//       >
//         <List className="w-4 h-4" />
//       </Button>
//     </div>

//     {/* New Entry Action Button */}
//     <Button
//       onClick={() => setIsUploadModalOpen(true)}
//       className="bg-black text-[#FFFDD0] gap-2 rounded-full px-4 sm:px-6 flex-1 sm:flex-none justify-center h-9 text-sm sm:text-base"
//     >
//       <Plus className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
//       <span>New Entry</span>
//     </Button>
//   </div>
// </CardHeader>

//       {/* --- FOLDER VIEW (WINDOWS EXPLORER STYLE) --- */}
//       {viewMode === "folder" && !selectedFolder && (
//         <div className="space-y-8">
//           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
//             {folders.map((folderName) => (
//               <div
//                 key={folderName}
//                 onClick={() => setSelectedFolder(folderName)}
//                 className="group cursor-pointer flex flex-col items-center p-2  transition-all"
//               >
//                 <div className="relative mb-2">
//                   <Folder className="w-16 h-16 text-black fill-black stroke-[1.5px]" />
//                   {/* <div className="absolute inset-0 flex items-center justify-center pt-2">
//                      <span className="text-[9px] font-black text-yellow-700/30 select-none uppercase">KWS</span>
//                   </div> */}
//                 </div>
//                 <span className="text-[11px] font-semibold text-slate-700 text-center line-clamp-2 break-all px-1 leading-tight select-none">
//                   {folderName}
//                 </span>
//               </div>
//             ))}
//           </div>

//           {/* Observer Target for Folder Grid - Loads more folders as you scroll */}
//           <div ref={observerTarget} className="p-10 flex justify-center">
//             {loading ? (
//               <Loader2 className="animate-spin w-5 h-5 text-slate-400" />
//             ) : (
//               hasMore && <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Scroll to load more folders</span>
//             )}
//           </div>

//           {folders.length === 0 && !loading && (
//             <div className="col-span-full py-20 text-center text-slate-400 font-bold uppercase text-xs tracking-widest">No Folders Found</div>
//           )}
//         </div>
//       )}

//       {/* --- FOLDER CONTENT --- */}
//       {viewMode === "folder" && selectedFolder && (
//         <div className="flex flex-col border border-slate-200 rounded-xl bg-white
//         overflow-hidden shadow-sm min-h-100">
//           <div className="flex items-center gap-3 p-3 bg-slate-50 border-b border-slate-200 text-[11px] select-none">
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={() => setSelectedFolder(null)}
//               className="h-7 w-7 hover:bg-slate-200 rounded-md shrink-0"
//             >
//               <ChevronLeft className="w-4 h-4" />
//             </Button>
//             <div className="flex items-center gap-2 text-slate-400 min-w-0">
//               <Folder className="w-3.5 h-3.5 fill-slate-300 shrink-0" />
//               <span className="hidden xs:inline">Repository</span>
//               <span className="text-slate-300 hidden xs:inline">/</span>
//               <span className="text-slate-800 font-bold truncate">{selectedFolder}</span>
//             </div>
//           </div>

//           <div className="p-4 sm:p-6">
//             {/* FIX: Optimized columns for ultra-small screens & added adaptive grid behavior */}
//             <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-x-3 gap-y-6 sm:gap-6 justify-items-center">
//               {folderFiles.flatMap((doc) => {
//                 const items = [];
//                 if (doc.doc_url) {
//                   items.push({ id: `${doc.id}-doc`, type: 'DOC', url: doc.doc_url, date: doc.created_at, original: doc });
//                 }
//                 if (doc.media_url) {
//                   const isVideo = doc.media_url.match(/\.(mp4|webm|mov|ogg)/i);
//                   items.push({ id: `${doc.id}-media`, type: isVideo ? 'VIDEO' : 'IMG', url: doc.media_url, date: doc.created_at, original: doc });
//                 }
//                 return items;
//               }).map((file) => (
//                 /* FIX: Centered text alignment wrappers with isolated hit boxes */
//                 <div key={file.id} className="group flex flex-col items-center gap-2 w-full
//                 max-w-20 sm:max-w-25">
//                   <div
//                     className="relative w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg border border-slate-100 bg-slate-50/50 group-hover:bg-slate-100/50 group-hover:border-slate-200 transition-all cursor-pointer"
//                     onClick={() => {
//                       if (file.type === 'VIDEO' || file.type === 'IMG') setViewingMedia(file.url);
//                       else window.open(file.url, "_blank");
//                     }}
//                   >
//                     {file.type === 'VIDEO' ? (
//                       <Film className="w-6 h-6 sm:w-12 sm:h-12 text-slate-600 fill-slate-100" />
//                     ) : file.type === 'IMG' ? (
//                       <div className="w-8 h-8 sm:w-12 sm:h-12 rounded overflow-hidden border border-slate-200">
//                         <img src={file.url} alt="thumb" className="w-full h-full object-cover" />
//                       </div>
//                     ) : (
//                       <FileText className="w-6 h-6 sm:w-12 sm:h-12 text-foreground fill-muted" />
//                     )}

//                     {/* FIX: Made responsive. On mobile, actions stay beautifully contained and scaled down inside bounds without clipping */}
//                     <div className="absolute -top-1.5 -right-1.5 md:-top-2 md:-right-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 flex gap-0.5 md:gap-1 transition-opacity z-10">
//                       <Button variant="secondary" size="icon" className="h-5 w-5 md:h-6 md:w-6 rounded-full bg-white shadow-md border border-slate-200 text-slate-600"
//                         onClick={(e) => { e.stopPropagation(); setEditingId(file.original.id); setKwsName(file.original.kws_name); setDocUrl(file.original.doc_url); setMediaUrl(file.original.media_url); setIsUploadModalOpen(true); }}>
//                         <Edit3 className="w-2.5 h-2.5 md:w-3 md:h-3" />
//                       </Button>
//                       <Button variant="secondary" size="icon" className="h-5 w-5 md:h-6 md:w-6 rounded-full bg-white shadow-md border border-slate-200 text-destructive hover:text-destructive"
//                         onClick={(e) => { e.stopPropagation(); setDocToDelete(file.original); }}>
//                         <Trash2 className="w-2.5 h-2.5 md:w-3 md:h-3" />
//                       </Button>
//                     </div>
//                   </div>

//                   <div className="text-center space-y-0.5 overflow-hidden w-full">
//                     <p className="text-[10px] font-bold text-slate-800 truncate">
//                       {new Date(file.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
//                     </p>
//                     <p className="text-[9px] text-slate-400 font-medium uppercase tracking-tighter">
//                       {file.type}
//                     </p>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             {folderFiles.length === 0 && (
//                <div className="flex flex-col items-center justify-center py-20 text-slate-300">
//                   <Folder className="w-12 h-12 opacity-20 mb-2" />
//                   <p className="text-[10px] font-bold uppercase tracking-widest">Folder is empty</p>
//                </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* --- LIST VIEW --- */}
//       {viewMode === "list" && (
//         <div className="border border-black/10 rounded-2xl bg-white overflow-hidden shadow-sm">
//             <table className="w-full text-left">
//             <thead className="bg-[#FFFDD0] border-b-2 border-black">
//                 <tr>
//                 <th className="p-5 text-[10px] font-black uppercase text-black">Title</th>
//                 <th className="p-5 text-[10px] font-black uppercase text-center text-black">Doc</th>
//                 <th className="p-5 text-[10px] font-black uppercase text-center text-black">Media</th>
//                 <th className="p-5 text-right font-black text-[10px] uppercase">Actions</th>
//                 </tr>
//             </thead>
//             <tbody className="divide-y divide-black/5">
//                 {kwsDocs.map((doc) => (
//                 <tr key={doc.id} className="hover:bg-slate-50 transition-colors group">
//                     <td className="p-5 font-bold text-black">{doc.kws_name}</td>
//                     <td className="p-5 text-center">
//                     {doc.doc_url && (
//                         <Button variant="outline" size="sm" onClick={() => window.open(doc.doc_url, "_blank")} className="h-8 border-black text-black font-bold text-[10px]">
//                         <FileText className="w-3.5 h-3.5 mr-2" /> VIEW
//                         </Button>
//                     )}
//                     </td>
//                     <td className="p-5 flex justify-center">
//                     {doc.media_url && (
//                         <div onClick={() => setViewingMedia(doc.media_url)} className="h-10 w-16 bg-black rounded flex items-center justify-center cursor-pointer overflow-hidden border border-black/10">
//                         {doc.media_url.match(/\.(mp4|webm|mov|ogg)/i) ? <Film className="text-[#FFFDD0] w-5 h-5" /> : <img src={doc.media_url} className="w-full h-full object-cover" alt="thumb" />}
//                         </div>
//                     )}
//                     </td>
//                     <td className="p-5 text-right">
//                     <div className="flex gap-1 justify-end">
//                         <Button variant="ghost" size="icon" onClick={() => { setEditingId(doc.id); setKwsName(doc.kws_name); setDocUrl(doc.doc_url); setMediaUrl(doc.media_url); setIsUploadModalOpen(true); }}><Edit3 className="w-4 h-4" /></Button>
//                         <Button variant="ghost" size="icon" className="text-foreground" onClick={() => setDocToDelete(doc)}><Trash2 className="w-4 h-4" /></Button>
//                     </div>
//                     </td>
//                 </tr>
//                 ))}
//             </tbody>
//             </table>
//             <div ref={observerTarget} className="p-10 flex justify-center bg-slate-50 border-t border-black/5">
//             {loading ? <Loader2 className="animate-spin w-5 h-5 text-slate-400" /> : <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">{hasMore ? "Scroll for more" : "End of Records"}</span>}
//             </div>
//         </div>
//       )}

//       {/* --- UPLOAD MODAL --- */}
//       <Dialog open={isUploadModalOpen} onOpenChange={(o) => { if(!o) closeModal(); }}>
//         <DialogContent className="sm:max-w-md">
//           <DialogHeader>
//             <DialogTitle className="uppercase font-black text-xl">{editingId ? "Edit" : "New"} Session</DialogTitle>
//             <DialogDescription className="text-xs text-slate-500 font-medium">Title and upload supporting documents or media.</DialogDescription>
//           </DialogHeader>
//           <div className="space-y-6 pt-2">
//             <div className="space-y-2">
//                 <label className="text-[10px] font-black uppercase ml-1">Session Name</label>
//                 <Input value={kwsName} onChange={(e) => setKwsName(e.target.value)} placeholder="Enter title..." className="border-black/20 focus:border-black" />
//             </div>

//             <div className="grid grid-cols-2 gap-4">
//               <div className="border-2 border-dashed border-black/10 p-4 rounded-xl text-center relative
//               flex flex-col items-center justify-center min-h-27.5 bg-slate-50/50">
//                 <input type="file" id="d-up" className="hidden" accept=".pdf,.doc,.docx" onChange={(e) => handleImmediateUpload(e.target.files[0], "doc")} disabled={isUploadingDoc} />
//                 <label htmlFor="d-up" className={`cursor-pointer text-[10px] font-black uppercase ${isUploadingDoc ? 'text-muted-foreground' : 'text-foreground'}`}>
//                   {isUploadingDoc ? "Uploading..." : "Upload Doc"}
//                 </label>

//                 {isUploadingDoc && (
//                   <div className="w-full mt-3 px-2">
//                     <div className="text-[10px] font-mono font-bold mb-1">{docUploadProgress}%</div>
//                     <div className="w-full bg-black/5 h-1.5 rounded-full overflow-hidden">
//                       <div className="bg-foreground h-full transition-all duration-300" style={{ width: `${docUploadProgress}%` }} />
//                     </div>
//                   </div>
//                 )}
//                 {docUrl && !isUploadingDoc && <CheckCircle2 className="text-foreground mt-2 h-5 w-5" />}
//               </div>

//               <div className="border-2 border-dashed border-black/10 p-4 rounded-xl text-center relative
//               flex flex-col items-center justify-center min-h-27.5 bg-slate-50/50">
//                 <input type="file" id="m-up" className="hidden" accept="image/*,video/*" onChange={(e) => handleImmediateUpload(e.target.files[0], "media")} disabled={isUploadingMedia} />
//                 <label htmlFor="m-up" className={`cursor-pointer text-[10px] font-black uppercase ${isUploadingMedia ? 'text-muted-foreground' : 'text-foreground'}`}>
//                   {isUploadingMedia ? "Uploading..." : "Upload Media"}
//                 </label>

//                 {isUploadingMedia && (
//                   <div className="w-full mt-3 px-2">
//                     <div className="text-[10px] font-mono font-bold mb-1">{mediaUploadProgress}%</div>
//                     <div className="w-full bg-black/5 h-1.5 rounded-full overflow-hidden">
//                       <div className="bg-foreground h-full transition-all duration-300" style={{ width: `${mediaUploadProgress}%` }} />
//                     </div>
//                   </div>
//                 )}
//                 {mediaUrl && !isUploadingMedia && <CheckCircle2 className="text-foreground mt-2 h-5 w-5" />}
//               </div>
//             </div>

//             <Button onClick={finalizeAuditEntry} className="w-full bg-black text-[#FFFDD0] font-black uppercase text-xs h-12 rounded-xl" disabled={isUploadingDoc || isUploadingMedia}>
//               Save Session Entry
//             </Button>
//           </div>
//         </DialogContent>
//       </Dialog>

//       {/* --- PREVIEW MODAL --- */}
//       <Dialog open={!!viewingMedia} onOpenChange={() => setViewingMedia(null)}>
//         <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black border-none">
//           <DialogHeader className="sr-only"><DialogTitle>Preview</DialogTitle></DialogHeader>
//           {viewingMedia && viewingMedia.match(/\.(mp4|webm|mov|ogg)/i) ? <BufferedVideo src={viewingMedia} /> : <img src={viewingMedia} className="w-full h-auto max-h-[85vh] object-contain" alt="Preview" />}
//         </DialogContent>
//       </Dialog>

//       {/* --- DELETE MODAL --- */}
//       <Dialog open={!!docToDelete} onOpenChange={() => { setDocToDelete(null); setDeleteConfirmText(""); }}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle className="font-serif text-foreground tracking-tight">Confirm deletion</DialogTitle>
//             <DialogDescription className="font-medium">This will permanently remove the record and its files.</DialogDescription>
//           </DialogHeader>
//           <div className="space-y-4 pt-2">
//             <p className="text-xs font-medium uppercase tracking-wider">Type <span className="text-foreground font-medium">DELETE</span> to confirm</p>
//             <Input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} placeholder="DELETE" className="border-border focus:ring-ring" />
//             <Button variant="destructive" onClick={confirmDelete} disabled={deleteConfirmText !== "DELETE"} className="w-full font-black uppercase text-xs h-12">Permanently Delete</Button>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }

"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Plus,
  FileText,
  Edit3,
  Trash2,
  Loader2,
  CheckCircle2,
  Film,
  Folder,
  LayoutGrid,
  List,
  ChevronLeft,
  Search,
} from "lucide-react";
import { CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";
import DataTablePagination from "@/components/DataTablePagination";

// --- SUB-COMPONENT: PROGRESSIVE BUFFERED VIDEO ---
function BufferedVideo({ src }) {
  const [error, setError] = useState(false);

  if (!src) return null;

  return (
    <div className="relative w-full max-h-[85vh] bg-black flex items-center justify-center">
      {error ? (
        <div className="flex flex-col items-center justify-center h-64 w-full text-[#FFFDD0]">
          <p className="text-xs font-mono">Failed to load video.</p>
        </div>
      ) : (
        <video
          src={src}
          controls
          autoPlay
          playsInline
          preload="metadata"
          onError={() => setError(true)}
          className="w-full max-h-[85vh] outline-none"
        />
      )}
    </div>
  );
}

export default function RepositoryPage() {
  const supabase = useRef(createClient()).current;

  // --- DATA STATES ---
  const [kwsDocs, setKwsDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // --- UI VIEW STATES ---
  const [viewMode, setViewMode] = useState("folder"); // Default to folder
  const [selectedFolder, setSelectedFolder] = useState(null);

  // --- FORM/UI STATES ---
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [kwsName, setKwsName] = useState("");
  const [docUrl, setDocUrl] = useState(null);
  const [mediaUrl, setMediaUrl] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [viewingMedia, setViewingMedia] = useState(null);
  const [docToDelete, setDocToDelete] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // --- PROGRESS STATES ---
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [docUploadProgress, setDocUploadProgress] = useState(0);
  const [mediaUploadProgress, setMediaUploadProgress] = useState(0);
  const [documentType, setDocumentType] = useState("KWS");
  const [activeCategory, setActiveCategory] = useState("KWS");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchInput, setSearchInput] = useState("");

  // --- FETCH LOGIC ---
  const fetchKWSDocuments = useCallback(
    async (pageNum = 1) => {
      setLoading(true);
      try {
        const from = (pageNum - 1) * pageSize;
        const to = from + pageSize - 1;

        let query = supabase
          .from("kws_documents")
          .select("*", { count: "exact" })
          .eq("type", activeCategory);

        const search = searchTerm.trim();

        if (search !== "") {
          const term = `%${search}%`;

          query = query.or(
            `kws_name.ilike.${term},file_name.ilike.${term},original_name.ilike.${term}`,
          );
        }

        const { data, count, error } = await query
          .order("created_at", { ascending: false })
          .range(from, to);

        if (error) throw error;

        setKwsDocs(data || []);
        setTotalCount(count || 0);
      } catch (err) {
        console.error("Fetch Error:", err);
        console.error("Message:", err?.message);
        console.error("Details:", err?.details);
        console.error("Hint:", err?.hint);
        console.error("Code:", err?.code);

        toast.error(err?.message || "Failed to load documents");
      } finally {
        setLoading(false);
      }
    },
    [supabase, activeCategory, pageSize, searchTerm],
  );

  useEffect(() => {
    fetchKWSDocuments(page);
  }, [page, pageSize, activeCategory, searchTerm]);

  useEffect(() => {
    setPage(1);
  }, [activeCategory, searchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchTerm(searchInput);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const closeModal = () => {
    setIsUploadModalOpen(false);
    setEditingId(null);
    setKwsName("");
    setDocUrl(null);
    setMediaUrl(null);
    setIsUploadingDoc(false);
    setIsUploadingMedia(false);
    setDocUploadProgress(0);
    setMediaUploadProgress(0);
    setDocumentType(activeCategory);
  };

  const handleImmediateUpload = async (file, type) => {
    if (!file) return;

    const isDoc = type === "doc";
    if (isDoc) {
      setIsUploadingDoc(true);
      setDocUploadProgress(0);
    } else {
      setIsUploadingMedia(true);
      setMediaUploadProgress(0);
    }

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { data, error: uploadError } = await supabase.storage
        .from("kws_documents")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
          onUploadProgress: (progress) => {
            const percent = Math.round(
              (progress.loaded / progress.total) * 100,
            );
            if (isDoc) setDocUploadProgress(percent);
            else setMediaUploadProgress(percent);
          },
        });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("kws_documents").getPublicUrl(fileName);

      if (isDoc) setDocUrl(publicUrl);
      else setMediaUrl(publicUrl);

      toast.success("File uploaded successfully");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload file");
    } finally {
      if (isDoc) setIsUploadingDoc(false);
      else setIsUploadingMedia(false);
    }
  };

  const finalizeAuditEntry = async () => {
    if (!kwsName.trim()) return toast.error("Enter document title");
    if (!docUrl && !mediaUrl) return toast.error("Upload at least one file");

    try {
      const payload = {
        kws_name: kwsName,
        file_url: docUrl || mediaUrl,
        doc_url: docUrl,
        media_url: mediaUrl,
        file_name: kwsName,
        original_name: kwsName,
        type: documentType,
      };

      const { error } = editingId
        ? await supabase
            .from("kws_documents")
            .update(payload)
            .eq("id", editingId)
        : await supabase.from("kws_documents").insert(payload);

      if (error) throw error;

      toast.success(
        editingId
          ? "Document updated successfully"
          : "Document created successfully",
      );
      closeModal();
      fetchKWSDocuments(page);
    } catch (err) {
      console.error("Critical Error:", err);
      toast.error("Something went wrong");
    }
  };

  const confirmDelete = async () => {
    if (deleteConfirmText !== "DELETE")
      return toast.error("Type DELETE to confirm");
    try {
      const files = [];
      if (docToDelete.doc_url) files.push(docToDelete.doc_url.split("/").pop());
      if (docToDelete.media_url)
        files.push(docToDelete.media_url.split("/").pop());

      if (files.length > 0)
        await supabase.storage.from("kws_documents").remove(files);
      await supabase.from("kws_documents").delete().eq("id", docToDelete.id);

      toast.success("Deleted successfully");
      setDocToDelete(null);
      setPage(1);
    } catch (error) {
      toast.error("Deletion failed");
    }
  };

  // --- FOLDER VIEW LOGIC ---
  const folders = Array.from(new Set(kwsDocs.map((d) => d.kws_name)));
  const folderFiles = kwsDocs.filter((doc) => doc.kws_name === selectedFolder);
  const folderCounts = kwsDocs.reduce((acc, doc) => {
    acc[doc.kws_name] = (acc[doc.kws_name] || 0) + 1;
    return acc;
  }, {});
  const categories = [
    {
      value: "KWS",
      label: "KWS",
    },
    {
      value: "Policy",
      label: "Policies",
    },
    {
      value: "YP-Guide",
      label: "YP Guides",
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen">
      <CardHeader className="px-0 mb-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-3xl font-black uppercase tracking-tight">
              Repository
            </CardTitle>

            <p className="text-sm text-slate-500 font-medium">
              {activeCategory === "KWS" && "Key Working Session Repository"}

              {activeCategory === "Policy" && "Policies Repository"}

              {activeCategory === "YP-Guide" &&
                "Young Person Guides Repository"}
            </p>
          </div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />

              <Input
                placeholder="Search documents..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setPage(1);
                    setSearchTerm(searchInput);
                  }
                }}
                className="pl-10"
              />
            </div>

            {searchTerm && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchInput("");
                  setSearchTerm("");
                  setPage(1);
                }}
              >
                Clear Search
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* VIEW SWITCHER */}

            <div className="bg-slate-100 rounded-full p-1 flex">
              <Button
                variant={viewMode === "folder" ? "default" : "ghost"}
                size="icon"
                className={`rounded-full ${
                  viewMode === "folder" ? "bg-black text-[#FFFDD0]" : ""
                }`}
                onClick={() => {
                  setViewMode("folder");
                  setSelectedFolder(null);
                }}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>

              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="icon"
                className={`rounded-full ${
                  viewMode === "list" ? "bg-black text-[#FFFDD0]" : ""
                }`}
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>

            <Button
              onClick={() => {
                setDocumentType(activeCategory);
                setIsUploadModalOpen(true);
              }}
              className="bg-black text-[#FFFDD0]"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Document
            </Button>
          </div>
        </div>

        {/* DOCUMENT TYPE NAVIGATION */}

        <div className="border-b border-slate-200">
          <div className="flex gap-2 overflow-x-auto">
            {categories.map((category) => {
              const active = activeCategory === category.value;

              return (
                <button
                  key={category.value}
                  onClick={() => {
                    setActiveCategory(category.value);
                    setSelectedFolder(null);
                  }}
                  className={`px-5 py-3 text-sm font-bold whitespace-nowrap transition-all border-b-2

                        ${
                          active
                            ? "border-black text-black"
                            : "border-transparent text-slate-500 hover:text-black"
                        }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>
      </CardHeader>

      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-xl font-black uppercase">
            {activeCategory === "KWS" && "Key Working Sessions"}

            {activeCategory === "Policy" && "Policies"}

            {activeCategory === "YP-Guide" && "Young Person Guides"}
          </h2>

          {/* <p className="text-sm text-slate-500">
            {kwsDocs.length} document{kwsDocs.length !== 1 && "s"}
          </p> */}

          <p className="text-sm text-slate-500">
            {searchTerm
              ? `${totalCount} result${totalCount !== 1 ? "s" : ""} for "${searchTerm}"`
              : `${totalCount} document${totalCount !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {/* --- FOLDER VIEW (WINDOWS EXPLORER STYLE) --- */}
      {viewMode === "folder" && !selectedFolder && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
            {folders.map((folderName) => (
              <div
                key={folderName}
                onClick={() => setSelectedFolder(folderName)}
                className="group cursor-pointer flex flex-col items-center p-2  transition-all"
              >
                <div className="relative mb-2">
                  <Folder className="w-16 h-16 text-black fill-black stroke-[1.5px]" />
                </div>
                <span className="text-[11px] font-semibold text-slate-700 text-center line-clamp-2 break-all px-1 leading-tight select-none">
                  <div className="text-center">
                    <p className="font-semibold">{folderName}</p>

                    <p className="text-[10px] text-slate-400">
                      {folderCounts[folderName]}{" "}
                      {folderCounts[folderName] === 1
                        ? "Document"
                        : "Documents"}
                    </p>
                  </div>
                </span>
              </div>
            ))}
          </div>

          {folders.length === 0 && !loading && (
            <div className="col-span-full py-20 text-center text-slate-400 font-bold uppercase text-xs tracking-widest">
              {activeCategory === "KWS" && "No Key Working Sessions Found"}

              {activeCategory === "Policy" && "No Policies Found"}

              {activeCategory === "YP-Guide" && "No Young Person Guides Found"}
            </div>
          )}

          <DataTablePagination
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPage(1);
              setPageSize(size);
            }}
            itemName="documents"
          />
        </div>
      )}

      {/* --- FOLDER CONTENT --- */}
      {viewMode === "folder" && selectedFolder && (
        <div className="flex flex-col border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm min-h-100">
          <div className="flex items-center gap-3 p-3 bg-slate-50 border-b border-slate-200 text-[11px] select-none">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSelectedFolder(null)}
              className="h-7 w-7 hover:bg-slate-200 rounded-md shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="flex items-center gap-2 text-slate-400 min-w-0">
              <Folder className="w-3.5 h-3.5 fill-slate-300 shrink-0" />

              <span className="hidden xs:inline">Repository</span>

              <span className="text-slate-300 hidden xs:inline">/</span>

              <span className="font-semibold">
                {activeCategory === "KWS" && "KWS"}
                {activeCategory === "Policy" && "Policies"}
                {activeCategory === "YP-Guide" && "YP Guides"}
              </span>

              <span className="text-slate-300 hidden xs:inline">/</span>

              <span className="text-slate-800 font-bold truncate">
                {selectedFolder}
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-x-3 gap-y-6 sm:gap-6 justify-items-center">
              {folderFiles
                .flatMap((doc) => {
                  const items = [];
                  if (doc.doc_url) {
                    items.push({
                      id: `${doc.id}-doc`,
                      type: "DOC",
                      url: doc.doc_url,
                      date: doc.created_at,
                      original: doc,
                    });
                  }
                  if (doc.media_url) {
                    const isVideo =
                      doc.media_url.match(/\.(mp4|webm|mov|ogg)/i);
                    items.push({
                      id: `${doc.id}-media`,
                      type: isVideo ? "VIDEO" : "IMG",
                      url: doc.media_url,
                      date: doc.created_at,
                      original: doc,
                    });
                  }
                  return items;
                })
                .map((file) => (
                  <div
                    key={file.id}
                    className="group flex flex-col items-center gap-2 w-full max-w-20 sm:max-w-25"
                  >
                    <div
                      className="relative w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg border border-slate-100 bg-slate-50/50 group-hover:bg-slate-100/50 group-hover:border-slate-200 transition-all cursor-pointer"
                      onClick={() => {
                        if (file.type === "VIDEO" || file.type === "IMG")
                          setViewingMedia(file.url);
                        else window.open(file.url, "_blank");
                      }}
                    >
                      {file.type === "VIDEO" ? (
                        <Film className="w-6 h-6 sm:w-12 sm:h-12 text-slate-600 fill-slate-100" />
                      ) : file.type === "IMG" ? (
                        <div className="w-8 h-8 sm:w-12 sm:h-12 rounded overflow-hidden border border-slate-200">
                          <img
                            src={file.url}
                            alt="thumb"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <FileText className="w-6 h-6 sm:w-12 sm:h-12 text-foreground fill-muted" />
                      )}

                      <div className="absolute -top-1.5 -right-1.5 md:-top-2 md:-right-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 flex gap-0.5 md:gap-1 transition-opacity z-10">
                        <Button
                          variant="secondary"
                          size="icon"
                          className="h-5 w-5 md:h-6 md:w-6 rounded-full bg-white shadow-md border border-slate-200 text-slate-600"
                          onClick={(e) => {
                            e.stopPropagation();

                            setEditingId(file.original.id);
                            setKwsName(file.original.kws_name);
                            setDocUrl(file.original.doc_url);
                            setMediaUrl(file.original.media_url);
                            setDocumentType(file.original.type || "KWS");

                            setIsUploadModalOpen(true);
                          }}
                        >
                          <Edit3 className="w-2.5 h-2.5 md:w-3 md:h-3" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="h-5 w-5 md:h-6 md:w-6 rounded-full bg-white shadow-md border border-slate-200 text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDocToDelete(file.original);
                          }}
                        >
                          <Trash2 className="w-2.5 h-2.5 md:w-3 md:h-3" />
                        </Button>
                      </div>
                    </div>

                    <div className="text-center space-y-0.5 overflow-hidden w-full">
                      <p className="text-[10px] font-bold text-slate-800 truncate">
                        {new Date(file.date).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </p>
                      <p className="text-[9px] text-slate-400 font-medium uppercase tracking-tighter">
                        {file.type}
                      </p>
                    </div>
                  </div>
                ))}
            </div>

            {folderFiles.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 text-slate-300">
                <Folder className="w-12 h-12 opacity-20 mb-2" />
                <p className="text-[10px] font-bold uppercase tracking-widest">
                  No documents in this folder
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- LIST VIEW --- */}
      {viewMode === "list" && (
        <div className="border border-black/10 rounded-2xl bg-white overflow-hidden shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-[#FFFDD0] border-b-2 border-black">
              <tr>
                <th className="p-5 text-[10px] font-black uppercase text-black">
                  Title
                </th>
                <th className="p-5 text-[10px] font-black uppercase text-center text-black">
                  Doc
                </th>
                <th className="p-5 text-[10px] font-black uppercase text-center text-black">
                  Media
                </th>
                <th className="p-5 text-right font-black text-[10px] uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {kwsDocs.map((doc) => (
                <tr
                  key={doc.id}
                  className="hover:bg-slate-50 transition-colors group"
                >
                  <td className="p-5 font-bold text-black">{doc.kws_name}</td>
                  <td className="p-5 text-center">
                    {doc.doc_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(doc.doc_url, "_blank")}
                        className="h-8 border-black text-black font-bold text-[10px]"
                      >
                        <FileText className="w-3.5 h-3.5 mr-2" /> VIEW
                      </Button>
                    )}
                  </td>
                  <td className="p-5 flex justify-center">
                    {doc.media_url && (
                      <div
                        onClick={() => setViewingMedia(doc.media_url)}
                        className="h-10 w-16 bg-black rounded flex items-center justify-center cursor-pointer overflow-hidden border border-black/10"
                      >
                        {doc.media_url.match(/\.(mp4|webm|mov|ogg)/i) ? (
                          <Film className="text-[#FFFDD0] w-5 h-5" />
                        ) : (
                          <img
                            src={doc.media_url}
                            className="w-full h-full object-cover"
                            alt="thumb"
                          />
                        )}
                      </div>
                    )}
                  </td>
                  <td className="p-5 text-right">
                    <div className="flex gap-1 justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setEditingId(doc.id);

                          setKwsName(doc.kws_name);
                          setDocUrl(doc.doc_url);
                          setMediaUrl(doc.media_url);
                          setDocumentType(doc.type || "KWS");

                          setIsUploadModalOpen(true);
                        }}
                      >
                        <Edit3 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-foreground"
                        onClick={() => setDocToDelete(doc)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <DataTablePagination
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            itemName="documents"
          />
        </div>
      )}

      {/* --- UPLOAD MODAL --- */}
      <Dialog
        open={isUploadModalOpen}
        onOpenChange={(o) => {
          if (!o) closeModal();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="uppercase font-black text-xl">
              {editingId ? "Edit" : "New"} Document
            </DialogTitle>

            <DialogDescription className="text-xs text-slate-500 font-medium">
              Upload a document and optional supporting media.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 pt-2">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase ml-1">
                Document Title
              </label>
              <Input
                value={kwsName}
                onChange={(e) => setKwsName(e.target.value)}
                placeholder="Enter title..."
                className="border-black/20 focus:border-black"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase ml-1">
                Document Type
              </label>

              <Select value={documentType} onValueChange={setDocumentType}>
                <SelectTrigger className="border-black/20">
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="KWS">Key Working Session</SelectItem>

                  <SelectItem value="Policy">Policy</SelectItem>

                  <SelectItem value="YP-Guide">Young Person Guide</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="border-2 border-dashed border-black/10 p-4 rounded-xl text-center relative flex flex-col items-center justify-center min-h-27.5 bg-slate-50/50">
                <input
                  type="file"
                  id="d-up"
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) =>
                    handleImmediateUpload(e.target.files[0], "doc")
                  }
                  disabled={isUploadingDoc}
                />
                <label
                  htmlFor="d-up"
                  className={`cursor-pointer text-[10px] font-black uppercase ${isUploadingDoc ? "text-muted-foreground" : "text-foreground"}`}
                >
                  {isUploadingDoc ? "Uploading..." : "Upload Document"}
                </label>

                {isUploadingDoc && (
                  <div className="w-full mt-3 px-2">
                    <div className="text-[10px] font-mono font-bold mb-1">
                      {docUploadProgress}%
                    </div>
                    <div className="w-full bg-black/5 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-foreground h-full transition-all duration-300"
                        style={{ width: `${docUploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
                {docUrl && !isUploadingDoc && (
                  <CheckCircle2 className="text-foreground mt-2 h-5 w-5" />
                )}
              </div>

              <div className="border-2 border-dashed border-black/10 p-4 rounded-xl text-center relative flex flex-col items-center justify-center min-h-27.5 bg-slate-50/50">
                <input
                  type="file"
                  id="m-up"
                  className="hidden"
                  accept="image/*,video/*"
                  onChange={(e) =>
                    handleImmediateUpload(e.target.files[0], "media")
                  }
                  disabled={isUploadingMedia}
                />
                <label
                  htmlFor="m-up"
                  className={`cursor-pointer text-[10px] font-black uppercase ${isUploadingMedia ? "text-muted-foreground" : "text-foreground"}`}
                >
                  {isUploadingMedia ? "Uploading..." : "Upload Image / Video"}
                </label>

                {isUploadingMedia && (
                  <div className="w-full mt-3 px-2">
                    <div className="text-[10px] font-mono font-bold mb-1">
                      {mediaUploadProgress}%
                    </div>
                    <div className="w-full bg-black/5 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-foreground h-full transition-all duration-300"
                        style={{ width: `${mediaUploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
                {mediaUrl && !isUploadingMedia && (
                  <CheckCircle2 className="text-foreground mt-2 h-5 w-5" />
                )}
              </div>
            </div>

            <Button
              onClick={finalizeAuditEntry}
              className="w-full bg-black text-[#FFFDD0] font-black uppercase text-xs h-12 rounded-xl"
              disabled={isUploadingDoc || isUploadingMedia}
            >
              Save Document
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* --- PREVIEW MODAL --- */}
      <Dialog open={!!viewingMedia} onOpenChange={() => setViewingMedia(null)}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black border-none">
          <DialogHeader className="sr-only">
            <DialogTitle>Preview</DialogTitle>
          </DialogHeader>
          {viewingMedia && viewingMedia.match(/\.(mp4|webm|mov|ogg)/i) ? (
            <BufferedVideo src={viewingMedia} />
          ) : (
            <img
              src={viewingMedia}
              className="w-full h-auto max-h-[85vh] object-contain"
              alt="Preview"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* --- DELETE MODAL --- */}
      <Dialog
        open={!!docToDelete}
        onOpenChange={() => {
          setDocToDelete(null);
          setDeleteConfirmText("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif text-foreground tracking-tight">
              Confirm deletion
            </DialogTitle>
            <DialogDescription className="font-medium">
              This will permanently remove the record and its files.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-xs font-medium uppercase tracking-wider">
              Type <span className="text-foreground font-medium">DELETE</span>{" "}
              to confirm
            </p>
            <Input
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              className="border-border focus:ring-ring"
            />
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteConfirmText !== "DELETE"}
              className="w-full font-black uppercase text-xs h-12"
            >
              Permanently Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
