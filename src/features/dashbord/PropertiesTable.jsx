"use client";

// // import { useRouter } from "next/navigation";
// import { useEffect, useState } from "react";
// import { supabase } from "@/lib/superbase/client";
// import { toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Card } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Progress } from "@/components/ui/progress";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import {
//   Plus,
//   Search,
//   Home,
//   Users,
//   BedDouble,
//   MapPin,
//   TrendingUp,
//   MoreVertical,
//   Trash2,
//   Edit,
//   Eye,
//   AlertTriangle,
//   Loader2,
//   Filter,
// } from "lucide-react";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import PageBanner from "@/components/dashboard/PageBanner";
import { usePermissions } from "@/context/PermissionsContext";

// // --- DELETE CONFIRMATION COMPONENT ---
// function DeleteConfirmationModal({ isOpen, onClose, onConfirm, itemName }) {
//   const [confirmationText, setConfirmationText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);

//   const handleConfirm = async () => {
//     setIsDeleting(true);
//     await onConfirm();
//     setIsDeleting(false);
//     setConfirmationText("");
//     onClose();
//   };

//   return (
//     <Dialog open={isOpen} onOpenChange={onClose}>
//       <DialogContent className="bg-card border-border">
//         <DialogHeader>
//           <div className="flex items-center gap-3 text-foreground mb-2">
//             <AlertTriangle className="w-6 h-6" />
//             <DialogTitle className="text-xl font-bold uppercase tracking-tight italic">
//               Extreme Caution Required
//             </DialogTitle>
//           </div>
//           <DialogDescription className="text-muted-foreground font-medium">
//             This will permanently remove <span className="font-bold text-foreground italic">"{itemName}"</span> and all associated legal documents, images, and certificates from the storage bucket. This action cannot be undone.
//           </DialogDescription>
//         </DialogHeader>

//         <div className="py-4 space-y-3">
//           <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">
//             Type <span className="text-foreground underline">DELETE</span> to confirm
//           </Label>
//           <Input
//             value={confirmationText}
//             onChange={(e) => setConfirmationText(e.target.value)}
//             placeholder="DELETE"
//             className="border-border focus:ring-ring h-12 text-center font-bold text-foreground"
//           />
//         </div>

//         <DialogFooter className="gap-2">
//           <Button variant="ghost" onClick={onClose} disabled={isDeleting} className="font-bold">
//             Cancel
//           </Button>
//           <Button
//             variant="destructive"
//             disabled={confirmationText !== "DELETE" || isDeleting}
//             onClick={handleConfirm}
//             className="bg-primary hover:bg-primary/90 px-8 font-bold uppercase tracking-widest"
//           >
//             {isDeleting ? <Loader2 className="animate-spin mr-2" /> : "Permanently Purge"}
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }

// export default function PropertiesTable() {
//   const router = useRouter();
//   const [properties, setProperties] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState("All");

//   // Delete State
//   const [deleteModalOpen, setDeleteModalOpen] = useState(false);
//   const [propertyToDelete, setPropertyToDelete] = useState(null);

//   useEffect(() => {
//     fetchProperties();
//   }, []);

//   async function fetchProperties() {
//     try {
//       const { data, error } = await supabase
//         .from("properties")
//         .select("*")
//         .order("created_at", { ascending: false });

//       if (error) throw error;
//       setProperties(data || []);
//     } catch (error) {
//       toast.error("Error fetching properties");
//     } finally {
//       setLoading(false);
//     }
//   }

//   // --- CORE DELETE LOGIC ---
//   const handleDelete = async () => {
//     if (!propertyToDelete) return;
//     const toastId = toast.loading(`Purging ${propertyToDelete.property_name}...`);

//     try {
//       // 1. Fetch all certificates to get their storage paths
//       const { data: certs } = await supabase
//         .from("property_certificates")
//         .select("document_url")
//         .eq("property_id", propertyToDelete.id);

//       // 2. Identify all paths in the bucket
//       const pathsToDelete = [];
//       if (propertyToDelete.image_url) pathsToDelete.push(propertyToDelete.image_url);
//       if (propertyToDelete.lease_url) pathsToDelete.push(propertyToDelete.lease_url);
//       if (propertyToDelete.insurance_url) pathsToDelete.push(propertyToDelete.insurance_url);

//       certs?.forEach(cert => {
//         if (cert.document_url) pathsToDelete.push(cert.document_url);
//       });

//       // 3. Delete from Supabase Storage Bucket
//       if (pathsToDelete.length > 0) {
//         const { error: storageError } = await supabase.storage
//           .from("property-documents")
//           .remove(pathsToDelete);

//         if (storageError) console.error("Bucket cleanup failed:", storageError);
//       }

//       // 4. Delete Database Record (Certificates will cascade delete if set in DB)
//       const { error: dbError } = await supabase
//         .from("properties")
//         .delete()
//         .eq("id", propertyToDelete.id);

//       if (dbError) throw dbError;

//       setProperties(properties.filter(p => p.id !== propertyToDelete.id));
//       toast.success("Property and all assets deleted successfully", { id: toastId });
//     } catch (error) {
//       toast.error("Deletion failed: " + error.message, { id: toastId });
//     } finally {
//       setPropertyToDelete(null);
//     }
//   };

//   const filteredProperties = properties.filter((p) => {
//     const matchesSearch = p.property_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//                          p.address?.toLowerCase().includes(searchQuery.toLowerCase());
//     const matchesStatus = statusFilter === "All" || p.status === statusFilter;
//     return matchesSearch && matchesStatus;
//   });

//   if (loading) {
//     return (
//       <div className="flex h-64 items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin text-foreground" />
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">

//       <PageBanner
//         title="Properties"
//         subtitle="Manage housing properties and performance"
//         category="properties"
//       />

//       <Card className="border-border bg-card backdrop-blur-sm shadow-xl overflow-hidden rounded-3xl">
//         <div className="p-6 border-b border-border bg-muted flex flex-col md:flex-row justify-between items-center gap-4">
//           <div className="relative w-full md:w-96">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             <Input
//               placeholder="Search properties..."
//               className="pl-10 bg-card border-border rounded-xl"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//             />
//           </div>
//           <div className="flex items-center gap-3 w-full md:w-auto">
//             <Select value={statusFilter} onValueChange={setStatusFilter}>
//               <SelectTrigger className="w-45 bg-card border-border rounded-xl">
//                 <Filter className="w-4 h-4 mr-2" />
//                 <SelectValue placeholder="Status" />
//               </SelectTrigger>
//               <SelectContent className="bg-card">
//                 <SelectItem value="All">All Status</SelectItem>
//                 <SelectItem value="Active">Active</SelectItem>
//                 <SelectItem value="Inactive">Inactive</SelectItem>
//                 <SelectItem value="Maintenance">Maintenance</SelectItem>
//               </SelectContent>
//             </Select>
//             <Button
//               onClick={() => router.push("/addProperties")}
//               className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-6 font-bold"
//             >
//               <Plus className="w-4 h-4 mr-2" /> Add Property
//             </Button>
//           </div>
//         </div>

//         <div className="overflow-x-auto">
//           <Table>
//             <TableHeader className="bg-muted">
//               <TableRow className="hover:bg-transparent border-border">
//                 <TableHead className="font-black text-[10px] uppercase tracking-widest py-6">Property</TableHead>
//                 <TableHead className="font-black text-[10px] uppercase tracking-widest">Location</TableHead>
//                 <TableHead className="font-black text-[10px] uppercase tracking-widest">Org</TableHead>
//                 <TableHead className="font-black text-[10px] uppercase tracking-widest text-right">Actions</TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               <AnimatePresence>
//                 {filteredProperties.map((property) => (
//                   <motion.tr
//                     key={property.id}
//                     layout
//                     initial={{ opacity: 0 }}
//                     animate={{ opacity: 1 }}
//                     exit={{ opacity: 0 }}
//                     className="group hover:bg-accent border-border transition-colors"
//                   >
//                     <TableCell className="py-5">
//                       <div className="flex items-center gap-4">
//                         <div className="h-12 w-12 rounded-xl bg-muted overflow-hidden border border-border shadow-inner">
//                           {property.image_url ? (
//                             <img
//                               src={supabase.storage.from("property-documents").getPublicUrl(property.image_url).data.publicUrl}
//                               className="h-full w-full object-cover"
//                             />
//                           ) : (
//                             <Home className="h-full w-full p-3 text-muted-foreground" />
//                           )}
//                         </div>
//                         <div>
//                           <p className="font-bold text-foreground">{property.property_name}</p>
//                           <p className="text-xs text-muted-foreground font-medium">Rooms: {property.rooms}</p>
//                         </div>
//                       </div>
//                     </TableCell>
//                     <TableCell>
//                       <div className="flex items-center gap-2 text-muted-foreground font-medium">
//                         <MapPin className="h-3 w-3" />
//                         <span className="text-sm">{property.city}</span>
//                       </div>
//                     </TableCell>
//                     <TableCell>
//                       <span className="text-xs font-bold bg-muted px-3 py-1 rounded-full uppercase tracking-tighter italic">
//                         {property.organisation}
//                       </span>
//                     </TableCell>
//                     <TableCell className="text-right">
//                       <DropdownMenu>
//                         <DropdownMenuTrigger asChild>
//                           <Button variant="ghost" className="h-8 w-8 p-0">
//                             <MoreVertical className="h-4 w-4" />
//                           </Button>
//                         </DropdownMenuTrigger>
//                         <DropdownMenuContent align="end" className="bg-card rounded-xl shadow-2xl border-border">
//                           <DropdownMenuItem onClick={() => router.push(`/properties/${property.id}`)} className="font-bold gap-2 cursor-pointer">
//                             <Eye className="w-4 h-4" /> View
//                           </DropdownMenuItem>
//                           <DropdownMenuItem onClick={() => router.push(`/properties/${property.id}/edit`)} className="font-bold gap-2 cursor-pointer">
//                             {canEdit && <><Edit className="w-4 h-4" /> Edit</>}
//                           </DropdownMenuItem>
//                           <DropdownMenuItem
//                             onClick={() => {
//                               setPropertyToDelete(property);
//                               setDeleteModalOpen(true);
//                             }}
//                             className="font-bold gap-2 text-foreground cursor-pointer focus:bg-accent focus:text-foreground"
//                           >
//                             {canDelete && <><Trash2 className="w-4 h-4" /> Delete</>}
//                           </DropdownMenuItem>
//                         </DropdownMenuContent>
//                       </DropdownMenu>
//                     </TableCell>
//                   </motion.tr>
//                 ))}
//               </AnimatePresence>
//             </TableBody>
//           </Table>
//         </div>
//       </Card>

//       {/* --- MODAL PLACEMENT --- */}
//       <DeleteConfirmationModal
//         isOpen={deleteModalOpen}
//         onClose={() => {
//           setDeleteModalOpen(false);
//           setPropertyToDelete(null);
//         }}
//         itemName={propertyToDelete?.property_name}
//         onConfirm={handleDelete}
//       />
//     </div>
//   );
// }

// "use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/superbase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  Search,
  Home,
  MapPin,
  MoreVertical,
  Trash2,
  Edit,
  Eye,
  AlertTriangle,
  Loader2,
  Filter,
  LayoutGrid,
  List,
  ArrowLeft,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PageBanner from "@/components/dashboard/PageBanner";

// Inline Lightweight Minimal Folder Component
const InstantFolderIcon = ({ className = "w-24 h-24" }) => (
  <svg
    viewBox="0 0 24 24"
    className={`${className} fill-black stroke-black stroke-[0.5] transition-transform`}
    aria-hidden="true"
  >
    <path d="M20 6h-8l-2-2H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2z" />
  </svg>
);

// --- DELETE CONFIRMATION COMPONENT ---
function DeleteConfirmationModal({ isOpen, onClose, onConfirm, itemName }) {
  const [confirmationText, setConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    await onConfirm();
    setIsDeleting(false);
    setConfirmationText("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-[#FFFDF9] border border-black/10">
        <DialogHeader>
          <div className="flex items-center gap-3 text-black mb-2">
            <AlertTriangle className="w-6 h-6" />
            <DialogTitle className="text-xl font-bold uppercase tracking-tight italic">
              Extreme Caution Required
            </DialogTitle>
          </div>
          <DialogDescription className="text-black/60 font-medium">
            This will permanently remove{" "}
            <span className="font-bold text-black italic">"{itemName}"</span>{" "}
            and all associated legal documents, images, and certificates from
            the storage bucket. This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-3">
          <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 text-black">
            Type <span className="text-black underline">DELETE</span> to confirm
          </Label>
          <Input
            value={confirmationText}
            onChange={(e) => setConfirmationText(e.target.value)}
            placeholder="DELETE"
            className="border-black/20 focus:ring-0 focus:border-black h-12 text-center font-bold text-black bg-transparent"
          />
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isDeleting}
            className="font-bold text-black/60 hover:text-black"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={confirmationText !== "DELETE" || isDeleting}
            onClick={handleConfirm}
            className="bg-black text-white hover:bg-black/90 px-8 font-bold uppercase tracking-widest"
          >
            {isDeleting ? (
              <Loader2 className="animate-spin mr-2" />
            ) : (
              "Permanently Purge"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function PropertiesTable() {
  const router = useRouter();
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const canView = hasPermission("properties.view");
  const canCreate = hasPermission("properties.create");
  const canEdit = hasPermission("properties.edit");
  const canDelete = hasPermission("properties.delete");
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Navigation & View States
  const [viewMode, setViewMode] = useState("folder"); // "folder" | "grid" | "table"
  const [currentFolder, setCurrentFolder] = useState(null); // null = root directory

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Delete State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState(null);

  useEffect(() => {
    if (!permissionsLoading && !canView) {
      toast.error("You do not have permission to view properties.");
      router.replace("/");
      return undefined;
    }
    let isMounted = true;

    async function fetchProperties() {
      try {
        const { data, error } = await supabase
          .from("properties")
          .select(
            "id, property_name, rooms, city, organisation, status, image_url",
          )
          .order("created_at", { ascending: false });

        if (error) throw error;
        if (isMounted) setProperties(data || []);
      } catch (error) {
        toast.error("Error fetching properties");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchProperties();
    return () => {
      isMounted = false;
    };
  }, [permissionsLoading, canView, router]);

  // --- CORE DELETE LOGIC ---
  const handleDelete = async () => {
    if (!propertyToDelete) return;
    const toastId = toast.loading(
      `Purging ${propertyToDelete.property_name}...`,
    );

    try {
      // 1. Fetch all certificates to get their storage paths
      const { data: certs } = await supabase
        .from("property_certificates")
        .select("document_url")
        .eq("property_id", propertyToDelete.id);

      // 2. Identify all paths in the bucket
      const pathsToDelete = [];
      if (propertyToDelete.image_url)
        pathsToDelete.push(propertyToDelete.image_url);
      if (propertyToDelete.lease_url)
        pathsToDelete.push(propertyToDelete.lease_url);
      if (propertyToDelete.insurance_url)
        pathsToDelete.push(propertyToDelete.insurance_url);

      certs?.forEach((cert) => {
        if (cert.document_url) pathsToDelete.push(cert.document_url);
      });

      // 3. Delete from Supabase Storage Bucket
      if (pathsToDelete.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("property-documents")
          .remove(pathsToDelete);

        if (storageError) console.error("Bucket cleanup failed:", storageError);
      }

      // 4. Delete Database Record (Certificates will cascade delete if set in DB)
      const { error: dbError } = await supabase
        .from("properties")
        .delete()
        .eq("id", propertyToDelete.id);

      if (dbError) throw dbError;

      setProperties(properties.filter((p) => p.id !== propertyToDelete.id));
      toast.success("Property and all assets deleted successfully", {
        id: toastId,
      });
    } catch (error) {
      toast.error("Deletion failed: " + error.message, { id: toastId });
    } finally {
      setPropertyToDelete(null);
    }
  };

  // High Speed Filtering Computation Cache
  const filteredProperties = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return properties.filter((p) => {
      const matchesSearch =
        !query ||
        p.property_name?.toLowerCase().includes(query) ||
        p.city?.toLowerCase().includes(query) ||
        p.organisation?.toLowerCase().includes(query);

      const matchesStatus = statusFilter === "All" || p.status === statusFilter;

      if (viewMode === "folder" && currentFolder) {
        const orgMatch =
          p.organisation === currentFolder ||
          (!p.organisation && currentFolder === "UNASSIGNED GOVERNING BODY");
        return orgMatch && matchesStatus && matchesSearch;
      }

      return matchesSearch && matchesStatus;
    });
  }, [properties, searchQuery, statusFilter, viewMode, currentFolder]);

  // Memoized directory parsing based dynamically on matching search items to respect folder mode searching rules
  const { organizations, orgCounts } = useMemo(() => {
    const orgMap = {};
    const uniqueOrgs = new Set();

    for (let i = 0; i < filteredProperties.length; i++) {
      const org =
        filteredProperties[i].organisation || "UNASSIGNED GOVERNING BODY";
      uniqueOrgs.add(org);
      orgMap[org] = (orgMap[org] || 0) + 1;
    }

    return {
      organizations: Array.from(uniqueOrgs),
      orgCounts: orgMap,
    };
  }, [filteredProperties]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center min-h-75">
        <Loader2 className="h-6 w-6 animate-spin text-black" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-350 mx-auto px-10 py-8 min-h-screen ">
      <PageBanner
        title="Properties"
        subtitle="Manage housing properties and performance"
        category="properties"
      />

      {/* --- CONTROLS BAR --- */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-4">
        {/* Search & Layout Switching Toggle */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
            <Input
              placeholder="Search properties..."
              className="pl-11 bg-white border border-black/10 rounded-xl h-11 focus:border-black text-black placeholder:text-black/30 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Layout Switcher */}
          <div className="flex border border-black/10 rounded-xl bg-white p-1 h-11 shrink-0">
            <button
              onClick={() => {
                setViewMode("folder");
                setCurrentFolder(null);
              }}
              className={`p-2 rounded-lg transition-all ${viewMode === "folder" ? "bg-black text-white" : "text-black/60 hover:text-black"}`}
              title="Folder View"
            >
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 fill-none stroke-current stroke-2"
              >
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${viewMode === "grid" ? "bg-black text-white" : "text-black/60 hover:text-black"}`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-2 rounded-lg transition-all ${viewMode === "table" ? "bg-black text-white" : "text-black/60 hover:text-black"}`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters & Add Actions */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40 bg-white border border-black/10 rounded-xl h-11 text-black">
              <Filter className="w-4 h-4 mr-2 opacity-60" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="bg-white border border-black/10 rounded-xl">
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
              <SelectItem value="Maintenance">Maintenance</SelectItem>
            </SelectContent>
          </Select>
          {canCreate && <Button
            onClick={() => router.push("/addProperties")}
            className="bg-black hover:bg-black/90 text-white rounded-xl px-6 h-11 font-bold uppercase text-xs tracking-wider"
          >
            <Plus className="w-4 h-4 mr-2" /> Add Property
          </Button>}
        </div>
      </div>

      {/* --- CONTENT AREA --- */}
      <div className="pt-2">
        {/* FOLDER VIEW MODE */}
        {viewMode === "folder" && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 min-h-9.5">
              {currentFolder && (
                <button
                  onClick={() => setCurrentFolder(null)}
                  className="flex items-center gap-2 border border-black/10 bg-[#FAF6EE] hover:bg-black/5 px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider text-black transition-all"
                >
                  <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" /> Back
                </button>
              )}
              <div className="text-xs font-black tracking-widest text-black/40 uppercase">
                ROOT{" "}
                {currentFolder && (
                  <span className="text-black font-black">
                    {" "}
                    / {currentFolder}
                  </span>
                )}
              </div>
            </div>

            {/* Level 1: Governing Bodies / Org Folders */}
            {!currentFolder ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-10 pt-2">
                {organizations.map((org) => {
                  const count = orgCounts[org] || 0;
                  return (
                    <div
                      key={org}
                      onClick={() => setCurrentFolder(org)}
                      className="flex flex-col items-center text-center cursor-pointer group select-none contain-layout"
                    >
                      <div className="w-28 h-20 relative flex items-center justify-center">
                        <InstantFolderIcon className="w-24 h-24 group-hover:scale-105" />
                        <div className="absolute bottom-5.5 bg-white text-black text-[9px] font-black px-2 py-0.5 rounded border border-black font-mono uppercase tracking-tighter">
                          {count} {count === 1 ? "Prop" : "Props"}
                        </div>
                      </div>
                      <span className="mt-4 text-xs font-black uppercase tracking-wider max-w-40 block wrap-break-word leading-tight text-black">
                        {org}
                      </span>
                    </div>
                  );
                })}
                {organizations.length === 0 && (
                  <div className="text-sm text-black/40 italic py-4 col-span-full text-center">
                    No structural folders match your search query.
                  </div>
                )}
              </div>
            ) : (
              /* Level 2: Subfolder Properties with Integrated Action Dropdowns */
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-10 pt-2">
                {filteredProperties.map((property) => (
                  <div
                    key={property.id}
                    onClick={() => router.push(`/properties/${property.id}`)}
                    className="flex flex-col items-center text-center cursor-pointer group select-none relative contain-layout"
                  >
                    <div className="w-28 h-20 relative flex items-center justify-center">
                      <InstantFolderIcon className="w-24 h-24 group-hover:scale-105" />

                      {/* Floating Indicator context tags */}
                      <div className="absolute bottom-5.5 bg-white text-black text-[9px] font-black px-2 py-0.5 rounded border border-black font-mono whitespace-nowrap">
                        {property.rooms || 0} Rooms
                      </div>

                      {/* Integrated Action System matching your reference sample designs */}
                      <div
                        className="absolute -top-3 -right-1 bg-white border border-black/10 rounded-full shadow-sm hover:bg-black/5 z-10 transition-all opacity-0 group-hover:opacity-100 focus-within:opacity-100"
                        onClick={(e) => e.stopPropagation()} // Halts accidental folder click routings
                      >
                        <PropertyActionsDropdown
                          property={property}
                          router={router}
                          setDeleteModalOpen={setDeleteModalOpen}
                          setPropertyToDelete={setPropertyToDelete}
                          canEdit={canEdit}
                          canDelete={canDelete}
                        />
                      </div>
                    </div>
                    <span className="mt-4 text-xs font-black uppercase tracking-wider max-w-40 
                    block wrap-break-word leading-tight text-black">
                      {property.property_name}
                    </span>
                  </div>
                ))}
                {filteredProperties.length === 0 && (
                  <div className="text-sm text-black/40 italic py-4 col-span-full text-center">
                    No properties found inside this directory matching your
                    search criteria.
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* GRID VIEW MODE */}
        {viewMode === "grid" && (
          <div className="space-y-4">
            <div className="text-xs font-black tracking-widest text-black uppercase opacity-40">
              All Matching Properties (Grid Layout)
            </div>
            <PropertyGridItems
              items={filteredProperties}
              router={router}
              setDeleteModalOpen={setDeleteModalOpen}
              setPropertyToDelete={setPropertyToDelete}
            />
          </div>
        )}

        {/* TABLE VIEW MODE */}
        {viewMode === "table" && (
          <Card className="border border-black/10 bg-white shadow-sm overflow-hidden rounded-2xl contain-inline-size">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-black/2">
                  <TableRow className="hover:bg-transparent border-black/5">
                    <TableHead className="font-black text-[10px] uppercase tracking-widest py-5 text-black">
                      Property
                    </TableHead>
                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-black">
                      Location
                    </TableHead>
                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-black">
                      Org
                    </TableHead>
                    <TableHead className="font-black text-[10px] uppercase tracking-widest text-black text-right">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence initial={false}>
                    {filteredProperties.map((property) => (
                      <motion.tr
                        key={property.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="group hover:bg-black/1 border-black/5 transition-colors"
                      >
                        <TableCell className="py-4">
                          <div className="flex items-center gap-4">
                            <div className="h-11 w-11 rounded-xl bg-black/3 overflow-hidden 
                            border border-black/5 flex items-center justify-center shrink-0">
                              {property.image_url ? (
                                <img
                                  src={
                                    supabase.storage
                                      .from("property-documents")
                                      .getPublicUrl(property.image_url).data
                                      .publicUrl
                                  }
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                  alt=""
                                />
                              ) : (
                                <Home className="h-5 w-5 text-black/40" />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-black">
                                {property.property_name}
                              </p>
                              <p className="text-xs text-black/50 font-medium">
                                Rooms: {property.rooms}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-black/60 font-medium">
                            <MapPin className="h-3.5 w-3.5 opacity-70" />
                            <span className="text-sm">{property.city}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-[10px] font-black bg-black/5 px-2.5 py-1 rounded-md uppercase tracking-tight italic text-black/80">
                            {property.organisation || "N/A"}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <PropertyActionsDropdown
                            property={property}
                            router={router}
                            setDeleteModalOpen={setDeleteModalOpen}
                            setPropertyToDelete={setPropertyToDelete}
                          />
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </div>

      {/* --- CONFIRMATION SYSTEM --- */}
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setPropertyToDelete(null);
        }}
        itemName={propertyToDelete?.property_name}
        onConfirm={handleDelete}
      />
    </div>
  );
}

// --- SUB-COMPONENTS REMAIN LIGHTWEIGHT ---

function PropertyGridItems({
  items,
  router,
  setDeleteModalOpen,
  setPropertyToDelete,
}) {
  if (items.length === 0) {
    return (
      <div className="text-sm text-black/40 italic py-8">
        No properties found matching criteria.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {items.map((property) => (
        <Card
          key={property.id}
          className="border border-black/10 bg-white rounded-2xl overflow-hidden shadow-sm group hover:border-black/30 transition-all flex flex-col justify-between context-layout"
        >
          <div className="p-4 space-y-3">
            <div className="w-full aspect-video rounded-xl bg-black/3 overflow-hidden border border-black/5 relative">
              {property.image_url ? (
                <img
                  src={
                    supabase.storage
                      .from("property-documents")
                      .getPublicUrl(property.image_url).data.publicUrl
                  }
                  className="h-full w-full object-cover"
                  loading="lazy"
                  alt=""
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Home className="w-8 h-8 text-black/20" />
                </div>
              )}
              <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm rounded-lg border border-black/5">
                <PropertyActionsDropdown
                  property={property}
                  router={router}
                  setDeleteModalOpen={setDeleteModalOpen}
                  setPropertyToDelete={setPropertyToDelete}
                />
              </div>
            </div>

            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-bold text-black tracking-tight leading-tight">
                  {property.property_name}
                </h4>
                <span className="text-[9px] font-black tracking-wide uppercase px-2 py-0.5 rounded bg-black/5 shrink-0">
                  {property.status}
                </span>
              </div>
              <div className="flex items-center gap-1 text-black/50 text-xs font-medium mt-1">
                <MapPin className="w-3 h-3" />
                <span>{property.city || "Unknown Address"}</span>
              </div>
            </div>
          </div>

          <div className="p-4 pt-0 border-t border-black/4 mt-2 flex items-center justify-between text-[11px] font-bold text-black/60">
            <span>Rooms: {property.rooms || 0}</span>
            <span className="italic uppercase text-[10px] opacity-40">
              {property.organisation}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}

function PropertyActionsDropdown({
  property,
  router,
  setDeleteModalOpen,
  setPropertyToDelete,
  canEdit,
  canDelete,
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-8 w-8 p-0 hover:bg-black/5 rounded-full flex items-center justify-center"
        >
          <MoreVertical className="h-4 w-4 text-black" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="bg-white rounded-xl shadow-xl border border-black/10 p-1 min-w-30"
      >
        <DropdownMenuItem
          onClick={() => router.push(`/properties/${property.id}`)}
          className="font-bold gap-2 cursor-pointer text-xs uppercase tracking-wider text-black py-2 rounded-lg"
        >
          <Eye className="w-4 h-4" /> View
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push(`/properties/${property.id}/edit`)}
          className="font-bold gap-2 cursor-pointer text-xs uppercase tracking-wider text-black py-2 rounded-lg"
        >
          {canEdit && <><Edit className="w-4 h-4" /> Edit</>}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            setPropertyToDelete(property);
            setDeleteModalOpen(true);
          }}
          className="font-bold gap-2 text-black cursor-pointer text-xs uppercase tracking-wider focus:bg-black/5 focus:text-black py-2 rounded-lg"
        >
          {canDelete && <><Trash2 className="w-4 h-4" /> Delete</>}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
