"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Eye,
  Edit2,
  Trash2,
  AlertTriangle,
  FileText,
  Plus,
  Loader2,
  ExternalLink,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const AllIncidentsPage = () => {
  const router = useRouter();
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [confirmText, setConfirmText] = useState("");

  const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: null });
  const [isIframeLoading, setIsIframeLoading] = useState(false);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    const { data } = await supabase
      .from("serious_incidents")
      .select("*")
      .order("created_at", { ascending: false });
    setIncidents(data || []);
    setLoading(false);
  };

  const handleDelete = async () => {
    if (confirmText !== "DELETE") {
      return toast.error("Please type DELETE to confirm");
    }

    try {
      // 1. Get the incident data to find the attachments
      const { data: incident, error: fetchError } = await supabase
        .from("serious_incidents")
        .select("attachments")
        .eq("id", deleteId)
        .single();

      if (fetchError) throw fetchError;

      // 2. If there are attachments, delete them from storage
      if (incident?.attachments && incident.attachments.length > 0) {
        const paths = incident.attachments.map((f) => f.path);
        const { error: storageError } = await supabase.storage
          .from("incident_documents")
          .remove(paths);

        if (storageError) console.error("Error deleting files:", storageError);
      }

      // 3. Delete the database record
      const { error: deleteError } = await supabase
        .from("serious_incidents")
        .delete()
        .eq("id", deleteId);

      if (deleteError) throw deleteError;

      toast.success("Incident and associated files deleted");
      fetchIncidents();
      setDeleteId(null);
      setConfirmText("");
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Failed to delete record");
    }
  };

  const openDocument = (url) => {
    if (!url) return;
    setIsIframeLoading(true);
    const extension = url.split(".").pop().toLowerCase();
    const nativeBrowsers = ["pdf", "jpg", "jpeg", "png", "webp"];
    let processedUrl = url;

    if (
      !nativeBrowsers.includes(extension) &&
      ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
    ) {
      processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
    }
    setPreviewCtx({ isOpen: true, url: processedUrl });
  };

  const closePreview = () => setPreviewCtx({ isOpen: false, url: null });

  return (
    <div className="min-h-screen  text-zinc-300 p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-black tracking-tight">
              Serious Incidents Log
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Review and manage reported serious incident records.
            </p>
          </div>

          <Button
            onClick={() => router.push("/serious-incidents/add")}
            className="bg-black text-white hover:bg-zinc-800"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Incident
          </Button>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-black shadow-2xl overflow-hidden">
          <Table>
            <TableHeader className="">
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400 uppercase text-xs tracking-wider">
                  Service User
                </TableHead>
                <TableHead className="text-zinc-400 uppercase text-xs tracking-wider">
                  Notes
                </TableHead>
                <TableHead className="text-zinc-400 uppercase text-xs tracking-wider">
                  Actions Taken
                </TableHead>
                <TableHead className="text-zinc-400 uppercase text-xs tracking-wider">
                  Attachments
                </TableHead>
                <TableHead className="text-zinc-400 uppercase text-xs tracking-wider">
                  Notify Ofsted
                </TableHead>
                <TableHead className="text-zinc-400 uppercase text-xs tracking-wider text-center">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {incidents.map((inc) => (
                <TableRow
                  key={inc.id}
                  className="border-zinc-800 hover:bg-zinc-800/30 transition-colors"
                >
                  <TableCell className="font-medium text-white">
                    {inc.service_user_name}
                  </TableCell>
                  <TableCell className="max-w-50 truncate text-zinc-400">
                    {inc.notes}
                  </TableCell>
                  <TableCell className="max-w-50 truncate text-zinc-400">
                    {inc.actions_taken}
                  </TableCell>

                  <TableCell className="text-xs">
                    <div className="flex flex-wrap gap-2">
                      {(inc.attachments || []).map((file, i) => (
                        <button
                          key={i}
                          onClick={() => openDocument(file.url)}
                          className="flex items-center gap-1 bg-zinc-800 px-2 py-1 rounded text-zinc-300 border border-zinc-700 hover:bg-zinc-700 transition-colors"
                        >
                          <FileText className="h-3 w-3" />
                          <span className="truncate max-w-20">{file.name}</span>
                        </button>
                      ))}
                      {(!inc.attachments || inc.attachments.length === 0) && (
                        <span className="text-zinc-600 italic">No files</span>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="text-zinc-400">
                    <Button
                      asChild
                      size="sm"
                      className="gap-2 bg-zinc-800 text-zinc-100 hover:bg-zinc-700 hover:text-white"
                    >
                      <a
                        href="https://forms.ofsted.gov.uk/submissions/form/anonymous-report-a-serious-incident/What-type-of-childrens-social-care-service-do-you-want-to-tell-us-about?n=0&se=t"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>Report to Ofsted</span>
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </TableCell>
                  <TableCell className="text-right flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-zinc-400 hover:text-white"
                      onClick={() =>
                        router.push(`/serious-incidents/${inc.id}`)
                      }
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-zinc-400 hover:text-white"
                      onClick={() =>
                        router.push(`/serious-incidents/${inc.id}/edit`)
                      }
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-400 hover:text-red-300 hover:bg-red-950/30"
                      onClick={() => setDeleteId(inc.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Document Preview Modal */}
        {previewCtx.isOpen && previewCtx.url && (
          <div
            className="fixed inset-0 z-9999 bg-black/90 flex flex-col w-screen h-screen"
            onClick={closePreview}
          >
            <div
              className="h-14 w-full px-6 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-white shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-semibold text-sm uppercase tracking-wider text-zinc-300">
                Evidence Viewer Matrix
              </h3>
              <button
                type="button"
                onClick={closePreview}
                className="h-9 px-4 rounded-md bg-zinc-800 hover:bg-red-600 text-white text-xs font-bold transition-colors uppercase tracking-wider"
              >
                Close Window
              </button>
            </div>

            <div
              className="flex-1 w-full bg-zinc-900 relative"
              onClick={(e) => e.stopPropagation()}
            >
              {isIframeLoading && (
                <div className="absolute inset-0 z-20 bg-zinc-950/90 flex flex-col items-center justify-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-white" />
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                    Rendering Document Source...
                  </p>
                </div>
              )}
              <iframe
                src={previewCtx.url}
                title="Document Preview Content Canvas"
                className="w-full h-full border-0 bg-white"
                onLoad={() => setIsIframeLoading(false)}
              />
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <DialogContent className="bg-zinc-950 border border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-500">
                <AlertTriangle /> Permanent Delete
              </DialogTitle>
              <DialogDescription className="text-zinc-400">
                Type <b>DELETE</b> to confirm the removal of this incident
                record. This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <Input
              placeholder="Type DELETE"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="bg-zinc-900 border-zinc-700 text-white uppercase tracking-widest"
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteId(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                Confirm Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
};

export default AllIncidentsPage;
