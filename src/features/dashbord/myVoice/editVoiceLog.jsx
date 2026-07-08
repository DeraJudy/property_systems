"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { 
  ArrowLeft, ShieldCheck, UserCircle, Paperclip, Loader2, X, FileText, CheckCircle2, AlertCircle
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

const MyVoiceEditPage = () => {
  const router = useRouter();
  const { id, voiceId } = useParams(); // Expects /service-users/[id]/editMyVoice/[voiceId]

  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [serviceUserName, setServiceUserName] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  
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
    my_voice_date: "",
    you_said: "",
    we_did: "",
    how_you_were_told: "",
    status: "",
  });

  useEffect(() => {
    if (id && voiceId) {
      fetchVoiceRecord();
    }
  }, [id, voiceId]);

  const fetchVoiceRecord = async () => {
    try {
      setFetchingData(true);
      
      const { data: record, error: qError } = await supabase
        .from("my_voice")
        .select("*")
        .eq("id", voiceId)
        .single();

      if (qError) throw qError;

      if (record) {
        setServiceUserName(record.service_user_name || "");
        setFormData({
          service_user_id: record.service_user_id,
          service_user_name: record.service_user_name || "",
          support_worker_id: record.support_worker_id || "",
          support_worker_name: record.support_worker_name || "",
          my_voice_date: record.my_voice_date || "",
          you_said: record.you_said || "",
          we_did: record.we_did || "",
          how_you_were_told: record.how_you_were_told || "",
          status: record.status || "",
        });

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
      console.error("Error loading Voice record:", err);
      toast.error("Could not load current Voice log data");
    } finally {
      setFetchingData(false);
    }
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    const allowedDocs = ['pdf', 'doc', 'docx'];
    const allowedImages = ['png', 'jpg', 'jpeg', 'gif', 'webp'];
    const allAllowed = [...allowedDocs, ...allowedImages];
    
    e.target.value = ""; 

    let currentFileCount = uploadedFiles.length;

    for (const file of files) {
      const fileExt = file.name.split('.').pop().toLowerCase();
      
      if (!allAllowed.includes(fileExt)) {
        toast.error("Please upload an image or a document.");
        continue;
      }

      currentFileCount += 1;
      
      const isImage = allowedImages.includes(fileExt);
      const prefix = isImage ? "image" : "qa_doc";
      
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
          .from("my_voice_documents")
          .upload(filePath, file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("my_voice_documents")
          .getPublicUrl(filePath);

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
          item.clientKey === clientRefKey ? { ...item, status: "error" } : item
        ));
      }
    }
  };

  const removeFile = async (targetItem) => {
    const updatedFilesList = uploadedFiles.filter(item => item.clientKey !== targetItem.clientKey);
    setUploadedFiles(updatedFilesList);

    if (targetItem.status === "success" && targetItem.path) {
      try {
        await supabase.storage
          .from("my_voice_documents")
          .remove([targetItem.path]);
        
        sessionUploadedPaths.current = sessionUploadedPaths.current.filter(p => p !== targetItem.path);
        
        if (targetItem.isExisting) {
          const baseAttachmentsPayload = updatedFilesList
            .filter(f => f.status === "success")
            .map(f => ({
              name: f.name,
              path: f.path,
              url: f.url
            }));

          const { error: patchError } = await supabase
            .from("my_voice")
            .update({ attachments: baseAttachmentsPayload })
            .eq("id", voiceId);

          if (patchError) throw patchError;
          toast.success("Attachment permanently deleted");
        }
      } catch (err) {
        console.error("Error managing asset deletion sequence:", err);
        toast.error("Asset removed locally but failed to execute bucket synchronization.");
      }
    }
  };

  const handleAbandonFormCleanup = async () => {
    if (isSaved.current) return;

    if (sessionUploadedPaths.current.length > 0) {
      try {
        await supabase.storage
          .from("my_voice_documents")
          .remove(sessionUploadedPaths.current);
      } catch (err) {
        console.error("Error cleaning up session assets:", err);
      }
    }
    router.back();
  };

  const handleSave = async () => {
    if (!formData.you_said.trim()) {
      toast.error("Please provide what you said.");
      return;
    }

    if (!formData.we_did.trim()) {
      toast.error("Please provide what we did.");
      return;
    }

    if (!formData.how_you_were_told.trim()) {
      toast.error("Please provide how you were told.");
      return;
    }

    if (uploadedFiles.some(f => f.status === "uploading")) {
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
        .from("my_voice")
        .update({
          ...formData,
          attachments: finalAttachments,
        })
        .eq("id", voiceId);

      if (updateError) throw updateError;

      isSaved.current = true; 
      toast.success("Voice record logs updated successfully");
      router.back();
    } catch (error) {
      console.error("Update operation exception:", error);
      toast.error(error.message || "Failed to update Voice record log");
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
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 max-w-3xl py-10 mx-auto px-4">
      <motion.div variants={item} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleAbandonFormCleanup}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200">
          <ShieldCheck className="h-5 w-5 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Edit Voice Entry</h1>
          <p className="text-sm text-muted-foreground">Modify voice log details</p>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Card className="p-6 space-y-6 border-[#e1dbd2] shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Service User</Label>
              <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-muted rounded-md border border-input text-sm font-semibold text-black">
                <UserCircle className="w-4 h-4 text-gray-500" /> {serviceUserName}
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
                    <SelectItem key={worker} value={worker}>{worker}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="sm:col-span-2">
              <Label>Voice Log Evaluation Date</Label>
              <Input 
                className="mt-1" 
                type="date" 
                value={formData.my_voice_date} 
                onChange={(e) => setFormData({...formData, my_voice_date: e.target.value})} 
              />
            </div>
          </div>

          <div>
            <Label>What did you say?</Label>
            <Textarea 
              className="mt-1" 
              rows={4} 
              placeholder="Describe metrics thoroughly..." 
              value={formData.you_said}
              onChange={(e) => setFormData({...formData, you_said: e.target.value})} 
            />
          </div>

          <div>
            <Label>What did we do?</Label>
            <Textarea 
              className="mt-1" 
              rows={4} 
              placeholder="Describe metrics thoroughly..." 
              value={formData.we_did}
              onChange={(e) => setFormData({...formData, we_did: e.target.value})} 
            />
          </div>

          <div>
            <Label>How were you told?</Label>
            <Textarea 
              className="mt-1" 
              rows={4} 
              placeholder="Describe metrics thoroughly..." 
              value={formData.how_you_were_told}
              onChange={(e) => setFormData({...formData, how_you_were_told: e.target.value})} 
            />
          </div>

          <div>
              <Label>Status</Label>
              <Select 
                value={formData.status}
                onValueChange={(val) => setFormData({...formData, status: val})}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {['Actioned', 'Not Actioned'].map((status) => (
                    <SelectItem key={status} value={status}>{status}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

          <div className="space-y-2">
            <Label>Voice Log Evidence Attachments (Documents or Images)</Label>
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

            <AnimatePresence>
              {uploadedFiles.length > 0 && (
                <div className="space-y-2 pt-2">
                  {uploadedFiles.map((file) => (
                    <motion.div key={file.clientKey} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="flex items-center justify-between p-2 rounded-md bg-muted border text-sm">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate text-foreground font-medium">{file.name}</span>
                        {file.size && <span className="text-xs text-muted-foreground">({(file.size / 1024).toFixed(1)} KB)</span>}
                        
                        {file.status === "uploading" && <span className="text-xs text-amber-600 flex items-center gap-1 font-medium ml-2 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200"><Loader2 className="w-3 h-3 animate-spin" /> Uploading...</span>}
                        {file.status === "success" && <span className="text-xs text-green-600 flex items-center gap-1 font-medium ml-2 bg-green-50 px-1.5 py-0.5 rounded border border-green-200"><CheckCircle2 className="w-3 h-3" /> Ready {file.isExisting && "(Saved)"}</span>}
                        {file.status === "error" && <span className="text-xs text-destructive flex items-center gap-1 font-medium ml-2 bg-red-50 px-1.5 py-0.5 rounded border border-red-200"><AlertCircle className="w-3 h-3" /> Failed</span>}
                      </div>
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => removeFile(file)}><X className="w-4 h-4" /></Button>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} disabled={loading} className="bg-black hover:bg-gray-800 text-white transition-colors">
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Update Voice Changes
            </Button>
            <Button variant="outline" onClick={handleAbandonFormCleanup}>Cancel</Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default MyVoiceEditPage;