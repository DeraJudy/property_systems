"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { 
  ArrowLeft, FileText, Download, Edit2, Loader2, Calendar, User, Eye,
  ClipboardList, ShieldAlert
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const ViewIncidentPage = () => {
  const router = useRouter();
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);

  // Preview State
  const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: null });
  const [isIframeLoading, setIsIframeLoading] = useState(false);

  useEffect(() => {
    const fetchIncident = async () => {
      const { data, error } = await supabase
        .from("serious_incidents")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        toast.error("Could not find this incident.");
        router.back();
      } else {
        setIncident(data);
      }
      setLoading(false);
    };
    fetchIncident();
  }, [id, router]);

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

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-8 w-8" /></div>;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="max-w-4xl py-10 px-4 mx-auto">
      <motion.div variants={item} className="flex justify-between items-center mb-8">
        <Button variant="ghost" onClick={() => router.back()}><ArrowLeft className="mr-2" /> Back</Button>
        <Button onClick={() => router.push(`/serious-incidents/${id}/edit`)}>
          <Edit2 className="mr-2 h-4 w-4" /> Edit Incident
        </Button>
      </motion.div>

      <motion.div variants={item}>
        <Card className="p-8 space-y-8">
          <div className="flex items-center gap-4 border-b pb-6">
            <div className="p-4 bg-destructive/10 rounded-2xl"><ShieldAlert className="text-destructive h-8 w-8" /></div>
            <div>
              <h1 className="text-3xl font-bold">Serious Incident Report</h1>
              <p className="text-muted-foreground">ID: {id}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-1"><p className="text-sm text-muted-foreground font-medium">Service User</p><p className="text-lg font-semibold flex items-center gap-2"><User className="h-4 w-4"/> {incident.service_user_name}</p></div>
            <div className="space-y-1"><p className="text-sm text-muted-foreground font-medium">Support Worker</p><p className="text-lg font-semibold">{incident.support_worker_name}</p></div>
            <div className="space-y-1"><p className="text-sm text-muted-foreground font-medium">Incident Date</p><p className="text-lg font-semibold flex items-center gap-2"><Calendar className="h-4 w-4"/> {incident.incident_date}</p></div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground font-medium">Incident Notes</p>
            <div className="p-4 bg-muted rounded-lg whitespace-pre-wrap">{incident.notes}</div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground font-medium">Actions Taken</p>
            <div className="p-4 bg-muted rounded-lg whitespace-pre-wrap">{incident.actions_taken}</div>
          </div>

          {incident.attachments?.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground font-medium">Attachments</p>
              {incident.attachments.map((file, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 border rounded-lg hover:border-primary transition-colors">
                  <div className="flex items-center gap-3"><FileText className="text-primary" /> {file.name}</div>
                  <Button variant="outline" size="sm" onClick={() => openDocument(file.url)}>
                    <Eye className="mr-2 h-4 w-4" /> View Document
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>

      {/* Document Viewer Modal */}
      {previewCtx.isOpen && previewCtx.url && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col w-screen h-screen" onClick={closePreview}>
          <div className="h-14 w-full px-6 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-white shrink-0" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-sm uppercase tracking-wider text-zinc-300">Evidence Viewer Matrix</h3>
            <button type="button" onClick={closePreview} className="h-9 px-4 rounded-md bg-zinc-800 hover:bg-red-600 text-white text-xs font-bold transition-colors uppercase tracking-wider">Close Window</button>
          </div>
          <div className="flex-1 w-full bg-zinc-900 relative" onClick={(e) => e.stopPropagation()}>
            {isIframeLoading && (
              <div className="absolute inset-0 z-20 bg-zinc-950/90 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-white" />
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">Rendering Document Source...</p>
              </div>
            )}
            <iframe src={previewCtx.url} title="Document Preview" className="w-full h-full border-0 bg-white" onLoad={() => setIsIframeLoading(false)} />
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ViewIncidentPage;