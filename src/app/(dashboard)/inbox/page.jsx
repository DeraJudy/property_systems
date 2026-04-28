// "use client"

// import React from 'react'
// import PageBanner from "@/components/dashboard/PageBanner";

// const page = () => {
//   return (
//     <div>
        
//         <PageBanner title="Inbox" subtitle="Manage and stage legacy assets" category="inbox" />

//         Inbox Page on its way
//     </div>
//   )
// }

// export default page

// "use client";

// import { useMemo, useRef, useState, useEffect } from "react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import PageBanner from "@/components/dashboard/PageBanner";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { motion, AnimatePresence } from "framer-motion";
// import { toast } from "sonner";
// import {
//   Inbox,
//   Search,
//   Mail,
//   Archive,
//   Trash2,
//   MoreVertical,
//   Star,
//   Paperclip,
//   Clock,
//   ChevronRight,
//   Filter,
//   Loader2,
// } from "lucide-react";

// const InboxPage = () => {
//   const supabase = useRef(createClient()).current;
//   const [messages, setMessages] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [search, setSearch] = useState("");
//   const [selectedId, setSelectedId] = useState(null);
//   const [hoveredId, setHoveredId] = useState(null);

//   // Constants for 3D depth
//   const depthStyle = "shadow-[0_20px_50px_rgba(18,_61,_43,_0.15)] border-b-4 border-r-4 border-black/10";
//   const recessedStyle = "shadow-[inset_0_2px_10px_rgba(0,0,0,0.1)] bg-cream/30";

//   const fetchMessages = async () => {
//     setLoading(true);
//     // Mimicking your existing Supabase logic for a "messages" table
//     const { data, error } = await supabase
//       .from("messages")
//       .select("*")
//       .order("created_at", { ascending: false });

//     if (error) toast.error("Failed to sync inbox");
//     else setMessages(data || []);
//     setLoading(false);
//   };

//   useEffect(() => {
//     fetchMessages();
//   }, []);

//   const filteredMessages = useMemo(() => {
//     return messages.filter((m) => 
//       m.subject?.toLowerCase().includes(search.toLowerCase()) || 
//       m.sender?.toLowerCase().includes(search.toLowerCase())
//     );
//   }, [messages, search]);

//   return (
//     <div className="perspective-1000 min-h-screen pb-20 bg-[#f5f0e6]">
//       <PageBanner title="Inbox" subtitle="Secure communication hub" category="administration" />

//       <motion.div 
//         initial={{ opacity: 0, rotateX: 10 }} 
//         animate={{ opacity: 1, rotateX: 0 }} 
//         transition={{ duration: 0.6 }}
//         className="space-y-8 mt-6"
//       >
//         {/* 3D Floating Header Action Bar */}
//         <div className="flex flex-col gap-4 md:flex-row md:items-center justify-between px-2">
//           <div className="relative group">
//             <h1 className="text-4xl font-black text-[#123d2b] tracking-tight drop-shadow-md">
//               MESSAGES
//             </h1>
//             <div className="h-1 w-20 bg-[#123d2b] rounded-full mt-1 shadow-sm" />
//           </div>
          
//           <div className="flex items-center gap-3">
//              <Button 
//                 variant="outline" 
//                 className={`bg-white hover:translate-y-[-2px] transition-transform ${depthStyle}`}
//               >
//                 <Archive className="mr-2 h-4 w-4" /> Archive All
//              </Button>
//              <Button 
//                 className={`bg-[#123d2b] hover:bg-[#123d2b]/90 text-white hover:translate-y-[-4px] active:translate-y-[0px] transition-all duration-200 ${depthStyle}`}
//               >
//                 <Mail className="mr-2 h-4 w-4" /> Compose
//              </Button>
//           </div>
//         </div>

//         {/* Tactile Control Panel */}
//         <Card className={`p-4 border-none ${recessedStyle} rounded-2xl`}>
//           <div className="flex flex-col md:flex-row gap-4 items-center">
//             <div className="relative flex-1 w-full">
//               <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#123d2b]/50" />
//               <Input 
//                 placeholder="Search legacy records..." 
//                 className="pl-12 bg-white/80 border-none h-12 shadow-inner rounded-xl focus-visible:ring-2 focus-visible:ring-[#123d2b]"
//                 value={search}
//                 onChange={(e) => setSearch(e.target.value)}
//               />
//             </div>
//             <div className="flex gap-2">
//               <Button variant="ghost" className="rounded-xl hover:bg-white/50"><Filter className="h-5 w-5" /></Button>
//               <Button variant="ghost" className="rounded-xl hover:bg-white/50"><Clock className="h-5 w-5" /></Button>
//             </div>
//           </div>
//         </Card>

//         {/* 3D Message Stack */}
//         <div className="relative space-y-4 px-2">
//           {loading ? (
//             <div className="flex flex-col items-center justify-center py-20">
//               <Loader2 className="h-12 w-12 animate-spin text-[#123d2b] mb-4" />
//               <p className="font-bold text-[#123d2b] animate-pulse">ESTABLISHING SECURE BRIDGE...</p>
//             </div>
//           ) : (
//             <AnimatePresence>
//               {filteredMessages.map((msg, index) => (
//                 <motion.div
//                   key={msg.id}
//                   initial={{ opacity: 0, y: 50, z: -100 }}
//                   animate={{ 
//                     opacity: 1, 
//                     y: 0, 
//                     z: 0,
//                     scale: hoveredId === msg.id ? 1.02 : 1,
//                   }}
//                   exit={{ opacity: 0, scale: 0.95 }}
//                   transition={{ type: "spring", stiffness: 300, damping: 20 }}
//                   onMouseEnter={() => setHoveredId(msg.id)}
//                   onMouseLeave={() => setHoveredId(null)}
//                   onClick={() => setSelectedId(msg.id)}
//                 >
//                   <Card 
//                     className={`
//                       relative overflow-hidden cursor-pointer border-none transition-all duration-300
//                       ${selectedId === msg.id ? 'translate-x-4 bg-white ring-2 ring-[#123d2b]' : 'bg-white/90'}
//                       ${depthStyle}
//                     `}
//                   >
//                     {/* Visual 3D Side Strip */}
//                     <div className={`absolute left-0 top-0 bottom-0 w-2 ${msg.unread ? 'bg-[#123d2b]' : 'bg-slate-300'}`} />
                    
//                     <div className="p-6 flex items-center gap-6">
//                       <div className="hidden sm:flex flex-col items-center gap-2">
//                         <Star className={`h-5 w-5 ${msg.starred ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} />
//                         {msg.hasAttachment && <Paperclip className="h-4 w-4 text-slate-400" />}
//                       </div>

//                       <div className="flex-1 min-w-0">
//                         <div className="flex justify-between items-start mb-1">
//                           <h3 className={`text-lg font-bold truncate ${msg.unread ? 'text-[#123d2b]' : 'text-slate-600'}`}>
//                             {msg.sender}
//                           </h3>
//                           <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-1 rounded">
//                             {new Date(msg.created_at).toLocaleDateString()}
//                           </span>
//                         </div>
//                         <p className={`text-sm font-semibold truncate ${msg.unread ? 'text-black' : 'text-slate-500'}`}>
//                           {msg.subject}
//                         </p>
//                         <p className="text-sm text-slate-400 truncate mt-1">
//                           {msg.preview}
//                         </p>
//                       </div>

//                       <div className="flex items-center gap-2">
//                         <Badge variant="outline" className="hidden lg:block border-[#123d2b]/20 text-[#123d2b]">
//                           {msg.category || "General"}
//                         </Badge>
//                         <Button variant="ghost" size="icon" className="rounded-full hover:bg-[#123d2b]/10">
//                           <MoreVertical className="h-5 w-5" />
//                         </Button>
//                         <ChevronRight className={`h-5 w-5 text-slate-300 transition-transform ${hoveredId === msg.id ? 'translate-x-1 text-[#123d2b]' : ''}`} />
//                       </div>
//                     </div>
//                   </Card>
//                 </motion.div>
//               ))}
//             </AnimatePresence>
//           )}
//         </div>
//       </motion.div>

//       {/* Background Decor for Depth */}
//       <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
//         <div className="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] bg-[#123d2b]/5 rounded-full blur-[120px]" />
//         <div className="absolute bottom-[-10%] left-[-5%] w-[30%] h-[30%] bg-[#123d2b]/5 rounded-full blur-[100px]" />
//       </div>
//     </div>
//   );
// };

// export default InboxPage;

"use client";

import { useMemo, useRef, useState, useEffect } from "react";
import { createClient } from "@/lib/superbase/clientUtils";
import PageBanner from "@/components/dashboard/PageBanner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Folder,
  FolderPlus,
  Upload,
  MoreVertical,
  Pencil,
  Trash2,
  Move,
  Download,
  FileText,
  FileImage,
  FileSpreadsheet,
  File as FileIcon,
  LayoutGrid,
  List as ListIcon,
  Search,
  UploadCloud,
  Home as HomeIcon,
  ArrowLeft,
  Eye,
  Loader2,
} from "lucide-react";

const ROOT_ID = null;

const kindFromName = (name) => {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["pdf"].includes(ext)) return "pdf";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) return "image";
  if (["xls", "xlsx", "csv"].includes(ext)) return "sheet";
  if (["doc", "docx", "txt", "md"].includes(ext)) return "doc";
  return "other";
};

const FileTypeIcon = ({ kind, className }) => {
  const cls = className ?? "h-5 w-5";
  switch (kind) {
    case "pdf": return <FileText className={cls} />;
    case "image": return <FileImage className={cls} />;
    case "sheet": return <FileSpreadsheet className={cls} />;
    case "doc": return <FileText className={cls} />;
    default: return <FileIcon className={cls} />;
  }
};

const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const Inbox = () => {
  const supabase = useRef(createClient()).current;

  // UI States
  const [nodes, setNodes] = useState([]);
  const [pathStack, setPathStack] = useState([{ id: ROOT_ID, name: "Root" }]);
  const [view, setView] = useState("grid");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // Loading States
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Dialog States
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState("");
  const [moveOpen, setMoveOpen] = useState(false);
  const [moveTarget, setMoveTarget] = useState(null);
  const [moveDestination, setMoveDestination] = useState(ROOT_ID);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const currentFolderId = pathStack[pathStack.length - 1].id;

  const fetchNodes = async () => {
    setLoading(true);
    let query = supabase
      .from("inbox")
      .select("*")
      .order("type", { ascending: false })
      .order("name", { ascending: true });

    if (currentFolderId === ROOT_ID) {
      query = query.is("parent_id", null);
    } else {
      query = query.eq("parent_id", currentFolderId);
    }

    const { data, error } = await query;
    if (error) toast.error("Failed to load files");
    else setNodes(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchNodes();
  }, [currentFolderId]);

  const visibleNodes = useMemo(() => {
    const s = search.trim().toLowerCase();
    return nodes.filter((n) => (s ? n.name.toLowerCase().includes(s) : true));
  }, [nodes, search]);

  const allFolders = useMemo(() => [
    { id: ROOT_ID, name: "Root" },
    ...nodes.filter((n) => n.type === "folder"),
  ], [nodes]);

  const enterFolder = (node) => {
    setPathStack((p) => [...p, { id: node.id, name: node.name }]);
    setSelectedId(null);
  };

  const goToCrumb = (idx) => {
    setPathStack((p) => p.slice(0, idx + 1));
    setSelectedId(null);
  };

  const goBack = () => {
    if (pathStack.length > 1) setPathStack((p) => p.slice(0, -1));
    setSelectedId(null);
  };

  const createFolder = async () => {
    const name = newFolderName.trim();
    if (!name) return;
    setActionLoading(true);

    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("inbox")
      .insert([{
        name,
        type: "folder",
        parent_id: currentFolderId,
        owner_id: userData?.user?.id,
      }]);

    if (error) toast.error("Could not create folder");
    else {
      toast.success(`Folder "${name}" created`);
      setNewFolderName("");
      setNewFolderOpen(false);
      fetchNodes();
    }
    setActionLoading(false);
  };

  const handleFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    setActionLoading(true);
    const filesArray = Array.from(fileList);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;

    try {
      for (const file of filesArray) {
        const relativePath = file.webkitRelativePath;
        let targetParentId = currentFolderId;

        if (relativePath && relativePath.includes("/")) {
          const pathParts = relativePath.split("/");
          pathParts.pop();
          for (const folderName of pathParts) {
            const { data: existingFolder } = await supabase
              .from("inbox")
              .select("id")
              .eq("name", folderName)
              .eq("type", "folder")
              .is("parent_id", targetParentId)
              .single();

            if (existingFolder) targetParentId = existingFolder.id;
            else {
              const { data: newFolder } = await supabase
                .from("inbox")
                .insert([{ name: folderName, type: "folder", parent_id: targetParentId, owner_id: userId }])
                .select().single();
              targetParentId = newFolder.id;
            }
          }
        }

        const cleanFileName = file.name.replace(/[^a-z0-9.]/gi, "_").toLowerCase();
        const storagePath = `${targetParentId || "root"}/${Date.now()}-${cleanFileName}`;
        
        await supabase.storage.from("inbox-assets").upload(storagePath, file);
        await supabase.from("inbox").insert([{
          name: file.name,
          type: "file",
          kind: kindFromName(file.name),
          parent_id: targetParentId,
          size: formatBytes(file.size),
          storage_path: storagePath,
          owner_id: userId,
        }]);
      }
      toast.success("Sync complete");
      fetchNodes();
    } catch (err) {
      toast.error(`Sync error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const onDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const items = e.dataTransfer.items;
    if (!items) return;

    const filesToUpload = [];
    const traverseEntry = async (entry, path = "") => {
      if (entry.isFile) {
        const file = await new Promise((res) => entry.file(res));
        Object.defineProperty(file, 'webkitRelativePath', { value: path + file.name });
        filesToUpload.push(file);
      } else if (entry.isDirectory) {
        const dirReader = entry.createReader();
        const entries = await new Promise((res) => dirReader.readEntries(res));
        for (const child of entries) await traverseEntry(child, path + entry.name + "/");
      }
    };

    for (let i = 0; i < items.length; i++) {
      const entry = items[i].webkitGetAsEntry();
      if (entry) await traverseEntry(entry);
    }
    if (filesToUpload.length > 0) handleFiles(filesToUpload);
  };

  const confirmRename = async () => {
    if (!renameTarget) return;
    setActionLoading(true);
    const { error } = await supabase.from("inbox").update({ name: renameValue }).eq("id", renameTarget.id);
    if (error) toast.error("Rename failed");
    else {
      toast.success("Renamed");
      setRenameOpen(false);
      fetchNodes();
    }
    setActionLoading(false);
  };

  const confirmMove = async () => {
    if (!moveTarget) return;
    setActionLoading(true);
    const { error } = await supabase
      .from("inbox")
      .update({ parent_id: moveDestination === "root" ? null : moveDestination })
      .eq("id", moveTarget.id);

    if (error) toast.error("Move failed");
    else {
      toast.success("Relocated");
      setMoveOpen(false);
      fetchNodes();
    }
    setActionLoading(false);
  };

  const confirmDelete = async () => {
    if (!deleteTarget || deleteConfirmText !== "DELETE") return;
    setActionLoading(true);
    try {
      let filesToDelete = [];
      let recordIdsToDelete = [deleteTarget.id];

      if (deleteTarget.type === "folder") {
        
        const { data: descendants, error: rpcError } = await supabase.rpc('get_inbox_descendants', { 
        root_id: deleteTarget.id 
      });
      
      if (rpcError) throw rpcError;
        
        if (descendants) {
          filesToDelete = descendants.filter(d => d.type === 'file' && d.storage_path).map(d => d.storage_path);
          recordIdsToDelete = [...recordIdsToDelete, ...descendants.map(d => d.id)];
        }
      } else if (deleteTarget.storage_path) {
        filesToDelete = [deleteTarget.storage_path];
      }

      if (filesToDelete.length > 0) await supabase.storage.from("inbox-assets").remove(filesToDelete);
      await supabase.from("inbox").delete().in("id", recordIdsToDelete);

      toast.success("Permanent deletion complete");
      setDeleteOpen(false);
      setDeleteConfirmText("");
      fetchNodes();
    } catch (err) {
      toast.error(`Delete failed: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownload = async (node) => {
    if (!node.storage_path) return;
    try {
      const { data, error } = await supabase.storage.from("inbox-assets").download(node.storage_path);
      if (error) throw error;
      const url = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = url;
      link.download = node.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      toast.error("Download failed");
    }
  };

  const handleView = async (node) => {
    if (!node.storage_path) return;
    setActionLoading(true);
    try {
      const { data, error } = await supabase.storage
        .from("inbox-assets")
        .createSignedUrl(node.storage_path, 3600);
      if (error) throw error;
      if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      toast.error("Preview failed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleNodeClick = (node) => {
    setSelectedId(node.id);
    if (node.type === "folder") enterFolder(node);
    else handleView(node);
  };

  const itemMenu = (node) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-70 hover:opacity-100" onClick={(e) => e.stopPropagation()}>
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()} className="shadow-xl border-muted/50">
        {node.type === "file" && (
          <>
            <DropdownMenuItem onClick={() => handleView(node)}>
              <Eye className="mr-2 h-4 w-4" /> View
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleDownload(node)}>
              <Download className="mr-2 h-4 w-4" /> Download
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem onClick={() => { setRenameTarget(node); setRenameValue(node.name); setRenameOpen(true); }}>
          <Pencil className="mr-2 h-4 w-4" /> Rename
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => { setMoveTarget(node); setMoveOpen(true); }}>
          <Move className="mr-2 h-4 w-4" /> Move
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => { setDeleteTarget(node); setDeleteOpen(true); }}>
          <Trash2 className="mr-2 h-4 w-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="min-h-screen bg-[#fcfcfc]">
       <PageBanner title="Inbox" subtitle="Secure communication hub" category="inbox" />

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 max-w-[1600px] mx-auto px-4 lg:px-8">
        
        {/* Header Section */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between pt-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Inbox</h1>
            <p className="text-slate-500 font-medium">Manage and organize your messages and communications.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => setNewFolderOpen(true)} className="shadow-sm bg-white border-slate-200">
              <FolderPlus className="mr-2 h-4 w-4 text-emerald-600" /> New Folder
            </Button>
            <Button variant="outline" onClick={() => folderInputRef.current?.click()} className="shadow-sm bg-white border-slate-200">
              <Folder className="mr-2 h-4 w-4 text-amber-500" /> Upload Folder
            </Button>
            <Button onClick={() => fileInputRef.current?.click()} className="shadow-[0_4px_14px_0_rgba(0,118,255,0.39)] bg-[#0070f3] hover:bg-[#0061d1] transition-all">
              {actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
              {actionLoading ? "Processing" : "Upload Assets"}
            </Button>
            <input ref={fileInputRef} type="file" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
            <input ref={folderInputRef} type="file" webkitdirectory="true" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
          </div>
        </div>

        {/* 3D Navigation Bar */}
        <Card className="p-1.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-slate-100 rounded-2xl bg-white/80 backdrop-blur-md sticky top-4 z-30">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between px-2 py-1">
            <div className="flex items-center gap-3 min-w-0">
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-slate-100" onClick={goBack} disabled={pathStack.length <= 1}>
                <ArrowLeft className="h-4 w-4 text-slate-600" />
              </Button>
              <div className="h-6 w-[1px] bg-slate-200 mx-1 hidden lg:block" />
              <Breadcrumb className="min-w-0">
                <BreadcrumbList className="text-slate-600 font-medium">
                  {pathStack.map((p, i) => (
                    <span key={p.id || "root"} className="flex items-center gap-2">
                      <BreadcrumbItem>
                        {i === pathStack.length - 1 ? (
                          <BreadcrumbPage className="flex items-center gap-2 text-slate-900 font-bold">
                            {i === 0 && <HomeIcon className="h-4 w-4" />}{p.name}
                          </BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink onClick={() => goToCrumb(i)} className="flex items-center gap-2 hover:text-slate-900 transition-colors cursor-pointer opacity-70">
                            {i === 0 && <HomeIcon className="h-4 w-4" />}{p.name}
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>
                      {i !== pathStack.length - 1 && <BreadcrumbSeparator className="opacity-40" />}
                    </span>
                  ))}
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative flex-1 lg:w-80">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input placeholder="Filter files..." className="pl-10 h-10 bg-slate-50/50 border-slate-200 rounded-xl focus-visible:ring-emerald-500/30" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="flex items-center bg-slate-100/80 p-1 rounded-xl">
                <Button variant={view === "grid" ? "default" : "ghost"} size="icon" className={`h-8 w-10 rounded-lg transition-all ${view === "grid" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`} onClick={() => setView("grid")}><LayoutGrid className="h-4 w-4" /></Button>
                <Button variant={view === "list" ? "default" : "ghost"} size="icon" className={`h-8 w-10 rounded-lg transition-all ${view === "list" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`} onClick={() => setView("list")}><ListIcon className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Workspace Area */}
        <div onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={onDrop} className="relative min-h-[500px] pb-20">
          <AnimatePresence>
            {isDragging && (
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="absolute inset-0 z-40 flex items-center justify-center rounded-[2rem] border-4 border-dashed border-emerald-500/40 bg-emerald-50/30 backdrop-blur-sm pointer-events-none transition-all">
                <div className="text-center bg-white p-10 rounded-3xl shadow-2xl border border-emerald-100">
                  <div className="h-20 w-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <UploadCloud className="h-10 w-10" />
                  </div>
                  <p className="text-xl font-bold text-slate-800">Drop into Cloud Storage</p>
                  <p className="text-slate-500 mt-1">Files will be staged in this folder.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 space-y-6">
              <div className="relative">
                 <div className="h-16 w-16 border-4 border-slate-100 border-t-emerald-500 rounded-full animate-spin" />
                 <Loader2 className="h-6 w-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-400" />
              </div>
              <p className="text-slate-500 font-medium animate-pulse">Synchronizing with Peterborough DB...</p>
            </div>
          ) : visibleNodes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center opacity-60">
              <div className="h-24 w-24 bg-slate-100 rounded-3xl flex items-center justify-center mb-6">
                 <Folder className="h-12 w-12 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Empty Staging Area</h3>
              <p className="text-slate-500 max-w-xs mt-2">No assets found in this directory. Start by uploading legacy files.</p>
            </div>
          ) : view === "grid" ? (
            <div className="grid gap-6 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {visibleNodes.map((node) => (
                <motion.div key={node.id} whileHover={{ y: -5, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Card 
                    onClick={() => handleNodeClick(node)} 
                    className={`group relative p-5 cursor-pointer transition-all border-none shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] rounded-[1.5rem] bg-white ${selectedId === node.id ? "ring-2 ring-emerald-500 ring-offset-4" : ""}`}
                  >
                    <div className="absolute top-2 right-2 z-10">{itemMenu(node)}</div>
                    <div className="flex flex-col items-center text-center">
                      <div className={`flex h-20 w-20 items-center justify-center rounded-2xl mb-4 transition-colors ${node.type === "folder" ? "bg-amber-50 text-amber-500 shadow-inner" : "bg-slate-50 text-slate-400 shadow-inner"}`}>
                        {node.type === "folder" ? 
                          <Folder className="h-10 w-10 fill-current opacity-80" /> : 
                          <FileTypeIcon kind={node.kind} className="h-10 w-10" />
                        }
                      </div>
                      <p className="text-sm font-bold text-slate-800 truncate w-full px-1 mb-1 leading-tight">{node.name}</p>
                      <div className="flex items-center gap-1.5">
                         <Badge variant="secondary" className="bg-slate-100 text-[9px] px-1.5 py-0 rounded-md text-slate-500 font-mono border-none">{node.type === "folder" ? "DIR" : node.kind}</Badge>
                         {node.type !== "folder" && <span className="text-[10px] text-slate-400 font-medium">{node.size}</span>}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
            <Card className="shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-slate-100 overflow-hidden rounded-2xl bg-white">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="hover:bg-transparent border-slate-100">
                    <TableHead className="font-bold text-slate-900">Resource Name</TableHead>
                    <TableHead className="w-28 font-bold text-slate-900">Type</TableHead>
                    <TableHead className="w-28 font-bold text-slate-900">Size</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleNodes.map((node) => (
                    <TableRow key={node.id} onClick={() => handleNodeClick(node)} className={`cursor-pointer transition-colors border-slate-50 group ${selectedId === node.id ? "bg-emerald-50/50" : "hover:bg-slate-50/80"}`}>
                      <TableCell>
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${node.type === "folder" ? "bg-amber-100 text-amber-600" : "bg-slate-100 text-slate-500"}`}>
                            {node.type === "folder" ? <Folder className="h-4 w-4" /> : <FileTypeIcon kind={node.kind} className="h-4 w-4" />}
                          </div>
                          <span className="text-sm font-bold text-slate-800">{node.name}</span>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="text-[10px] uppercase font-mono bg-white border-slate-200">{node.type}</Badge></TableCell>
                      <TableCell className="text-xs text-slate-500 font-medium">{node.type === "folder" ? "—" : node.size}</TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>{itemMenu(node)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      </motion.div>

      {/* High-Elevation Dialogs */}
      <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
        <DialogContent className="rounded-3xl border-none shadow-2xl">
          <DialogHeader><DialogTitle className="text-xl font-bold">New Staging Folder</DialogTitle></DialogHeader>
          <div className="space-y-2 py-6"><Label className="text-slate-500 px-1">Directory Name</Label><Input className="h-12 rounded-xl bg-slate-50 border-slate-200 focus-visible:ring-emerald-500/20" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="e.g. Compliance Documents" autoFocus /></div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" className="rounded-xl" onClick={() => setNewFolderOpen(false)} disabled={actionLoading}>Cancel</Button>
            <Button className="rounded-xl px-8 bg-emerald-600 hover:bg-emerald-700" onClick={createFolder} disabled={actionLoading}>{actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Initialize"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="rounded-3xl border-none shadow-2xl">
          <DialogHeader><DialogTitle className="text-xl font-bold">Rename Asset</DialogTitle></DialogHeader>
          <div className="space-y-2 py-6"><Label className="text-slate-500 px-1">New Descriptor</Label><Input className="h-12 rounded-xl bg-slate-50 border-slate-200" value={renameValue} onChange={(e) => setRenameValue(e.target.value)} autoFocus /></div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" className="rounded-xl" onClick={() => setRenameOpen(false)} disabled={actionLoading}>Cancel</Button>
            <Button className="rounded-xl px-8 bg-slate-900" onClick={confirmRename} disabled={actionLoading}>{actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Update Name"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={moveOpen} onOpenChange={setMoveOpen}>
        <DialogContent className="rounded-3xl border-none shadow-2xl">
          <DialogHeader><DialogTitle className="text-xl font-bold">Relocate Resource</DialogTitle></DialogHeader>
          <div className="space-y-2 py-6">
            <Label className="text-slate-500 px-1">Target Directory</Label>
            <Select value={moveDestination} onValueChange={setMoveDestination}>
              <SelectTrigger className="h-12 rounded-xl bg-slate-50 border-slate-200"><SelectValue /></SelectTrigger>
              <SelectContent className="rounded-xl">{allFolders.filter(f => f.id !== moveTarget?.id).map(f => <SelectItem key={f.id || "root"} value={f.id || "root"}>{f.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" className="rounded-xl" onClick={() => setMoveOpen(false)} disabled={actionLoading}>Cancel</Button>
            <Button className="rounded-xl px-8 bg-slate-900" onClick={confirmMove} disabled={actionLoading}>{actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Move Asset"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={(open) => { setDeleteOpen(open); if (!open) setDeleteConfirmText(""); }}>
        <DialogContent className="rounded-3xl border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-red-600 flex items-center gap-2"><Trash2 className="h-5 w-5" /> Permanent Deletion</DialogTitle>
            <DialogDescription className="text-slate-500 pt-2 font-medium">This action will scrub "{deleteTarget?.name}" and all sub-assets from the Peterborough production cloud storage.</DialogDescription>
          </DialogHeader>
          <div className="py-6 space-y-3">
            <Label className="text-red-600 font-bold px-1">Confirm with "DELETE"</Label>
            <Input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} placeholder="Type DELETE to confirm" className="h-12 rounded-xl border-red-200 bg-red-50/30 focus-visible:ring-red-500/20" />
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" className="rounded-xl" onClick={() => setDeleteOpen(false)} disabled={actionLoading}>Cancel</Button>
            <Button variant="destructive" className="rounded-xl px-8 shadow-lg shadow-red-200" onClick={confirmDelete} disabled={actionLoading || deleteConfirmText !== "DELETE"}>
              {actionLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              {actionLoading ? "Scrubbing Data" : "Wipe Data"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Inbox;