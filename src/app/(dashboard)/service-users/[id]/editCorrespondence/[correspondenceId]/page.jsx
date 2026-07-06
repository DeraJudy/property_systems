"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { 
  ArrowLeft, Mail, UserCircle, Paperclip, Loader2, X, FileText, CheckCircle2, AlertCircle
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

const CorrespondenceEditPage = () => {
  const router = useRouter();
  const { id, correspondenceId } = useParams(); // Expecting /service-users/[id]/editCorrespondence/[correspondenceId]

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
    correspondence_date: "",
    notes: "",
  });

  useEffect(() => {
    if (id && correspondenceId) {
      fetchCorrespondenceRecord();
    }
  }, [id, correspondenceId]);

  const fetchCorrespondenceRecord = async () => {
    try {
      setFetchingData(true);
      
      const { data: record, error: cError } = await supabase
        .from("correspondence")
        .select("*")
        .eq("id", correspondenceId)
        .single();

      if (cError) throw cError;

      if (record) {
        setServiceUserName(record.service_user_name || "");
        setFormData({
          service_user_id: record.service_user_id,
          service_user_name: record.service_user_name || "",
          support_worker_id: record.support_worker_id || "",
          support_worker_name: record.support_worker_name || "",
          correspondence_date: record.correspondence_date || "",
          notes: record.notes || "",
        });

        // Map existing database jsonb attachments to UI state architecture
        if (record.attachments && Array.isArray(record.attachments)) {
          const mappedFiles = record.attachments.map((file, index) => ({
            clientKey: `db-${index}-${Date.now()}`,
            name: file.name,
            size: null, 
            status: "success",
            path: file.path,
            url: file.url,
            isExisting: true 
          }));
          setUploadedFiles(mappedFiles);
        }
      }
    } catch (err) {
      console.error("Error loading correspondence record:", err);
      toast.error("Could not load current correspondence record data");
    } finally {
      setFetchingData(false);
    }
  };

  // Immediate Auto-Upload Logic with Sequential Naming & Image Support
  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    const allowedDocs = ['pdf', 'doc', 'docx'];
    const allowedImages = ['png', 'jpg', 'jpeg', 'gif', 'webp'];
    const allAllowed = [...allowedDocs, ...allowedImages];
    
    e.target.value = ""; 

    let currentFileCount = uploadedFiles.length;

    for (const file of files) {
      const fileExt = file.name.split('.').pop().toLowerCase();
      
      // Verification Validation Throw Check
      if (!allAllowed.includes(fileExt)) {
        toast.error("Please upload an image or a document.");
        continue;
      }

      currentFileCount += 1;
      
      // Establish naming prefix rule based on categorical type matches
      const isImage = allowedImages.includes(fileExt);
      const prefix = isImage ? "image" : "correspondence";
      
      const sequentialName = `${prefix}${currentFileCount}.${fileExt}`;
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
          .from("correspondence_documents")
          .upload(filePath, file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("correspondence_documents")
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
    const updatedFilesList = uploadedFiles.filter(item => item.clientKey !== targetItem.clientKey);
    setUploadedFiles(updatedFilesList);

    if (targetItem.status === "success" && targetItem.path) {
      try {
        await supabase.storage
          .from("correspondence_documents")
          .remove([targetItem.path]);
        
        sessionUploadedPaths.current = sessionUploadedPaths.current.filter(p => p !== targetItem.path);
        
        // Synchronize DB matrix array values instantly if it was an active record element
        if (targetItem.isExisting) {
          const baseAttachmentsPayload = updatedFilesList
            .filter(f => f.status === "success")
            .map(f => ({
              name: f.name,
              path: f.path,
              url: f.url
            }));

          const { error: patchError } = await supabase
            .from("correspondence")
            .update({ attachments: baseAttachmentsPayload })
            .eq("id", correspondenceId);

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
          .from("correspondence_documents")
          .remove(sessionUploadedPaths.current);
      } catch (err) {
        console.error("Error cleaning up session assets:", err);
      }
    }
    router.back();
  };

  const handleSave = async () => {
    if (!formData.notes.trim()) {
      toast.error("Please provide correspondence notes.");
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
        .from("correspondence")
        .update({
          ...formData,
          attachments: finalAttachments,
        })
        .eq("id", correspondenceId);

      if (updateError) throw updateError;

      isSaved.current = true; 
      toast.success("Correspondence log updated successfully");
      router.back();
    } catch (error) {
      console.error("Update operation exception:", error);
      toast.error(error.message || "Failed to update correspondence log");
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
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/5">
          <Mail className="h-5 w-5 text-black" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Correspondence Log</h1>
          <p className="text-sm text-muted-foreground">Modify recorded context communication configurations</p>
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
              <Label>Correspondence Date</Label>
              <Input 
                className="mt-1" 
                type="date" 
                value={formData.correspondence_date} 
                onChange={(e) => setFormData({...formData, correspondence_date: e.target.value})} 
              />
            </div>
          </div>

          <div>
            <Label>Details & Notes</Label>
            <Textarea 
              className="mt-1" 
              rows={6} 
              placeholder="Describe the context of the communication thoroughly..." 
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})} 
            />
          </div>

          {/* Multiple Attachments Section */}
          <div className="space-y-2">
            <Label>Attachments (Documents or Images)</Label>
            <div className="relative">
              <input 
                type="file" 
                multiple
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.webp" 
                onChange={handleFileChange} 
                className="hidden" 
                id="file-upload" 
              />
              <label 
                htmlFor="file-upload" 
                className="flex items-center gap-2 rounded-lg border border-dashed border-border p-6 text-sm text-muted-foreground cursor-pointer hover:bg-accent/30 transition-colors"
              >
                <Paperclip className="h-4 w-4" />
                Click to append attachments (Images or Documents upload instantly)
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
              className="bg-black hover:bg-gray-800 text-white transition-colors"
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

export default CorrespondenceEditPage;