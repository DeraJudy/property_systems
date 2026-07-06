"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { 
  ArrowLeft, AlertTriangle, UserCircle, Paperclip, Loader2, X, FileText, CheckCircle2, AlertCircle
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const SeriousIncidentsEditPage = () => {
  const router = useRouter();
  const { id, incidentId } = useParams(); // Expecting /service-users/[id]/editIncident/[incidentId]

  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [serviceUserName, setServiceUserName] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  
  // Tracks files uploaded purely during this edit session for rolling back if cancelled
  const sessionUploadedPaths = useRef([]);
  const isSaved = useRef(false);

  const supportWorkers = [
    "Amna", "Omar", "Megan", "Adnan", "Abdul", "Jamie", 
    "Jermaine", "Zivile", "Lukhmann Ali", "Mikee", "Marie McGill", "Annar", "Fiona"
  ];

  const [formData, setFormData] = useState({
    service_user_id: id,
    service_user_name: "",
    support_worker_id: "",
    support_worker_name: "",
    incident_date: "",
    notes: "",
  });

  useEffect(() => {
    if (id && incidentId) {
      fetchIncidentRecord();
    }
  }, [id, incidentId]);

  const fetchIncidentRecord = async () => {
    try {
      setFetchingData(true);
      
      // 1. Grab primary incident detail
      const { data: incident, error: iError } = await supabase
        .from("serious_incidents")
        .select("*")
        .eq("id", incidentId)
        .single();

      if (iError) throw iError;

      if (incident) {
        setServiceUserName(incident.service_user_name || "");
        setFormData({
          service_user_id: incident.service_user_id,
          service_user_name: incident.service_user_name || "",
          support_worker_id: incident.support_worker_id || "",
          support_worker_name: incident.support_worker_name || "",
          incident_date: incident.incident_date || "",
          notes: incident.notes || "",
        });

        // Map existing database jsonb attachments to UI state architecture
        if (incident.attachments && Array.isArray(incident.attachments)) {
          const mappedFiles = incident.attachments.map((file, index) => ({
            clientKey: `db-${index}-${Date.now()}`,
            name: file.name,
            size: null, // Size historical reading not needed for displays
            status: "success",
            path: file.path,
            url: file.url,
            isExisting: true // Flag indicating asset is stored on the table row
          }));
          setUploadedFiles(mappedFiles);
        }
      }
    } catch (err) {
      console.error("Error loading incident record:", err);
      toast.error("Could not load current incident record data");
    } finally {
      setFetchingData(false);
    }
  };

  // Immediate Auto-Upload Logic with Sequential Naming 
  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    const allowed = ['pdf', 'doc', 'docx'];
    
    e.target.value = ""; 

    let currentFileCount = uploadedFiles.length;

    for (const file of files) {
      const fileExt = file.name.split('.').pop().toLowerCase();
      if (!allowed.includes(fileExt)) {
        toast.error(`"${file.name}" is an invalid file type. PDF or Word docs only.`);
        continue;
      }

      currentFileCount += 1;
      const sequentialName = `incident${currentFileCount}.${fileExt}`;
      const filePath = `${id}/${sequentialName}`;
      
      const clientRefKey = `${file.name}-${Date.now()}-${currentFileCount}`;
      const placeholderItem = {
        clientKey: clientRefKey,
        name: sequentialName, 
        size: file.size,
        status: "uploading",
        path: filePath,
        url: "",
        isExisting: false
      };

      setUploadedFiles(prev => [...prev, placeholderItem]);

      try {
        const { error: uploadError } = await supabase.storage
          .from("incident_documents")
          .upload(filePath, file, { upsert: true }); // Upsert replaces conflicting files seamlessly

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("incident_documents")
          .getPublicUrl(filePath);

        // Keep path logged for abandonment cleanups
        sessionUploadedPaths.current.push(filePath);

        setUploadedFiles(prev => prev.map(item => 
          item.clientKey === clientRefKey 
            ? { ...item, status: "success", url: urlData.publicUrl }
            : item
        ));
      } catch (err) {
        console.error("Upload error:", err);
        toast.error(`Failed to upload ${file.name}`);
        setUploadedFiles(prev => prev.map(item => 
          item.clientKey === clientRefKey 
            ? { ...item, status: "error" }
            : item
        ));
      }
    }
  };

  // Immediate Delete Handler
  const removeFile = async (targetItem) => {
    // 1. Remove from local display array right away
    const updatedFilesList = uploadedFiles.filter(item => item.clientKey !== targetItem.clientKey);
    setUploadedFiles(updatedFilesList);

    // 2. Clear out from Supabase bucket storage
    if (targetItem.status === "success" && targetItem.path) {
      try {
        await supabase.storage
          .from("incident_documents")
          .remove([targetItem.path]);
        
        // Remove from session tracking array if it was added this turn
        sessionUploadedPaths.current = sessionUploadedPaths.current.filter(p => p !== targetItem.path);
        
        // 3. If file was already saved in DB, update DB immediately to keep layers in sync
        if (targetItem.isExisting) {
          const baseAttachmentsPayload = updatedFilesList
            .filter(f => f.status === "success")
            .map(f => ({
              name: f.name,
              path: f.path,
              url: f.url
            }));

          const { error: patchError } = await supabase
            .from("serious_incidents")
            .update({ attachments: baseAttachmentsPayload })
            .eq("id", incidentId);

          if (patchError) throw patchError;
          toast.success("Attachment permanently deleted");
        }
      } catch (err) {
        console.error("Error managing asset deletion sequence:", err);
        toast.error("Asset removed locally but failed to execute bucket synchronization.");
      }
    }
  };

  // Abandonment Cleanup Hook
  const handleAbandonFormCleanup = async () => {
    if (isSaved.current) return;

    if (sessionUploadedPaths.current.length > 0) {
      try {
        await supabase.storage
          .from("incident_documents")
          .remove(sessionUploadedPaths.current);
      } catch (err) {
        console.error("Error cleaning up session assets:", err);
      }
    }
    router.back();
  };

  const handleSave = async () => {
    if (!formData.notes.trim()) {
      toast.error("Please provide incident notes.");
      return;
    }

    const stillUploading = uploadedFiles.some(f => f.status === "uploading");
    if (stillUploading) {
      toast.error("Please wait for your document attachments to finish uploading.");
      return;
    }

    setLoading(true);
    try {
      const finalAttachments = uploadedFiles
        .filter(f => f.status === "success")
        .map(f => ({
          name: f.name,
          path: f.path,
          url: f.url
        }));

      const { error: updateError } = await supabase
        .from("serious_incidents")
        .update({
          ...formData,
          attachments: finalAttachments,
        })
        .eq("id", incidentId);

      if (updateError) throw updateError;

      isSaved.current = true; 
      toast.success("Incident log updated successfully");
      router.back();
    } catch (error) {
      console.error("Update operation exception:", error);
      toast.error(error.message || "Failed to update incident log");
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-2">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        <p className="text-sm italic text-muted-foreground">Loading log entries...</p>
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" 
    className="space-y-6 max-w-3xl py-10 mx-auto">
      <motion.div variants={item} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleAbandonFormCleanup}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
          <AlertTriangle className="h-5 w-5 text-destructive" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Serious Incident</h1>
          <p className="text-sm text-muted-foreground">Modify recorded context information configurations</p>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Card className="shadow-card p-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Service User</Label>
              <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-muted rounded-md border border-input text-sm font-semibold text-black">
                <UserCircle className="w-4 h-4" /> {serviceUserName}
              </div>
            </div>

            <div>
              <Label>Support Worker</Label>
              <Select 
                value={formData.support_worker_name}
                onValueChange={(val) => setFormData({...formData, support_worker_name: val})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select worker" />
                </SelectTrigger>
                <SelectContent>
                  {supportWorkers.map((worker) => (
                    <SelectItem key={worker} value={worker}>
                      {worker}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <Label>Incident Date</Label>
              <Input 
                className="mt-1" 
                type="date" 
                value={formData.incident_date} 
                onChange={(e) => setFormData({...formData, incident_date: e.target.value})} 
              />
            </div>
          </div>

          <div>
            <Label>Incident Notes</Label>
            <Textarea 
              className="mt-1" 
              rows={6} 
              placeholder="Describe the incident details thoroughly..." 
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})} 
            />
          </div>

          {/* Multiple Attachments Section */}
          <div className="space-y-2">
            <Label>Attachments (PDF, DOC, DOCX only)</Label>
            <div className="relative">
              <input 
                type="file" 
                multiple
                accept=".pdf,.doc,.docx" 
                onChange={handleFileChange} 
                className="hidden" 
                id="file-upload" 
              />
              <label 
                htmlFor="file-upload" 
                className="flex items-center gap-2 rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground cursor-pointer hover:bg-accent/30 transition-colors"
              >
                <Paperclip className="h-4 w-4" />
                Click to append documents (Files upload instantly)
              </label>
            </div>

            {/* List of uploaded items container */}
            <AnimatePresence>
              {uploadedFiles.length > 0 && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2 pt-2"
                >
                  {uploadedFiles.map((file) => (
                    <motion.div 
                      key={file.clientKey}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      className="flex items-center justify-between p-2 rounded-md bg-muted border text-sm"
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate text-foreground font-medium">{file.name}</span>
                        {file.size && <span className="text-xs text-muted-foreground">({(file.size / 1024).toFixed(1)} KB)</span>}
                        
                        {/* Interactive upload indicator statuses */}
                        {file.status === "uploading" && (
                          <span className="text-xs text-amber-600 flex items-center gap-1 font-medium ml-2 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                            <Loader2 className="w-3 h-3 animate-spin" /> Uploading...
                          </span>
                        )}
                        {file.status === "success" && (
                          <span className="text-xs text-green-600 flex items-center gap-1 font-medium ml-2 bg-green-50 px-1.5 py-0.5 rounded border border-green-200">
                            <CheckCircle2 className="w-3 h-3" /> Ready {file.isExisting && "(Saved)"}
                          </span>
                        )}
                        {file.status === "error" && (
                          <span className="text-xs text-destructive flex items-center gap-1 font-medium ml-2 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">
                            <AlertCircle className="w-3 h-3" /> Failed
                          </span>
                        )}
                      </div>
                      <Button 
                        type="button"
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 text-muted-foreground hover:text-destructive"
                        onClick={() => removeFile(file)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex gap-3 pt-2">
            <Button 
              onClick={handleSave} 
              disabled={loading} 
              className="bg-black hover:bg-destructive text-white transition-colors"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Update Changes
            </Button>
            <Button variant="outline" onClick={handleAbandonFormCleanup}>Cancel</Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default SeriousIncidentsEditPage;