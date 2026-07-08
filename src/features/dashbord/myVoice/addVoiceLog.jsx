"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { 
  ArrowLeft, ShieldCheck, UserCircle, Paperclip, Loader2, X, FileText, CheckCircle2, 
  AlertCircle, Trash2,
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

const MyVoiceNewPage = () => {
  const router = useRouter();
  const { id } = useParams(); 

  const [loading, setLoading] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(true);
  const [serviceUserName, setServiceUserName] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const isSaved = useRef(false);

  const supportWorkers = [
    "Amna", "Omar", "Megan", "Adnan", "Abdul", "Jamie", 
    "Jermaine", "Zivile", "Lukhmann Ali", "Mikee", "Marie McGill", "Annar", "Fiona",
  ];

  const [formData, setFormData] = useState({
    service_user_id: id,
    service_user_name: "",
    support_worker_id: "",
    support_worker_name: "",
    my_voice_date: new Date().toISOString().split("T")[0],
    you_said: "",
    we_did: "",
    how_you_were_told: "",
    status: "",
    // notes: "",
  });

  useEffect(() => {
    getInitialData();
  }, [id]);

  const getInitialData = async () => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        toast.error("Session expired. Please login again.");
        return;
      }

      const rawName = user.user_metadata?.full_name || user.email.split('@')[0];
      
      const { data: serviceUser, error: sError } = await supabase
        .from("service_user_intake")
        .select("service_user_name")
        .eq("id", id)
        .single();

      if (sError) throw sError;

      if (serviceUser) {
        setServiceUserName(serviceUser.service_user_name);
        setFormData(prev => ({
          ...prev,
          service_user_name: serviceUser.service_user_name,
          support_worker_name: rawName,
          support_worker_id: user.id
        }));
      }
    } catch (err) {
      console.error("Initialization error:", err);
      toast.error("Could not load user data");
    } finally {
      setFetchingUser(false);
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
      const prefix = isImage ? "image" : "my_voice_doc";

      const sequentialName = `${prefix}${currentFileCount}.${fileExt}`;
      const filePath = `${id}/${sequentialName}`;
      
      const clientRefKey = `${file.name}-${Date.now()}-${currentFileCount}`;
      const placeholderItem = {
        clientKey: clientRefKey,
        name: sequentialName, 
        originalName: file.name, 
        size: file.size,
        status: "uploading",
        path: filePath,
        url: ""
      };

      setUploadedFiles(prev => [...prev, placeholderItem]);

      try {
        const { error: uploadError } = await supabase.storage
          .from("my_voice_documents")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("my_voice_documents")
          .getPublicUrl(filePath);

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
    if (targetItem.status === "success" && targetItem.path) {
      try {
        await supabase.storage
          .from("my_voice_documents")
          .remove([targetItem.path]);
      } catch (err) {
        console.error("Failed to delete asset from storage bucket:", err);
      }
    }
    setUploadedFiles(prev => prev.filter(item => item.clientKey !== targetItem.clientKey));
  };

  const handleAbandonFormCleanup = async () => {
    if (isSaved.current) return; 
    
    const pathsToDelete = uploadedFiles
      .filter(file => file.status === "success" && file.path)
      .map(file => file.path);

    if (pathsToDelete.length > 0) {
      try {
        await supabase.storage
          .from("my_voice_documents")
          .remove(pathsToDelete);
      } catch (err) {
        console.error("Error running cleanup on form abandonment:", err);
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

      const { error: insertError } = await supabase
        .from("my_voice")
        .insert([{
          ...formData,
          attachments: finalAttachments, 
        }]);

      if (insertError) throw insertError;

      isSaved.current = true; 
      toast.success("My Voice Report saved successfully");
      router.back();
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.message || "Failed to save My Voice row entry");
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-2xl font-bold text-foreground">Log My Voice</h1>
          <p className="text-sm text-muted-foreground">Log your voice and provide feedback about your experience</p>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Card className="p-6 space-y-6 border-[#e1dbd2] shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Service User</Label>
              <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-muted rounded-md border border-input text-sm font-semibold text-black">
                <UserCircle className="w-4 h-4 text-gray-500" /> {fetchingUser ? "Loading..." : serviceUserName}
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
              <Label>Date</Label>
              <Input 
                className="mt-1" 
                type="date" 
                value={formData.my_voice_date} 
                onChange={(e) => setFormData({...formData, my_voice_date: e.target.value})} 
              />
            </div>
          </div>

          <div>
            <Label>You Said</Label>
            <Textarea 
              className="mt-1" 
              rows={4} 
              placeholder="Describe your experience and provide feedback..." 
              value={formData.you_said}
              onChange={(e) => setFormData({...formData, you_said: e.target.value})} 
            />
          </div>

          <div>
            <Label>We Did</Label>
            <Textarea 
              className="mt-1" 
              rows={4} 
              placeholder="Describe your experience and provide feedback..." 
              value={formData.we_did}
              onChange={(e) => setFormData({...formData, we_did: e.target.value})} 
            />
          </div>

          <div>
            <Label>How You Were Told</Label>
            <Textarea 
              className="mt-1" 
              rows={4} 
              placeholder="Describe your experience and provide feedback..." 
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
            <Label>My Voice Evidence Attachments (Documents or Images)</Label>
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
                className="flex items-center gap-2 rounded-lg border border-dashed border-[#e1dbd2] p-6 text-sm text-muted-foreground cursor-pointer hover:bg-accent/30 transition-colors"
              >
                <Paperclip className="h-4 w-4" />
                Click to attach evidence (Images or Documents upload instantly)
              </label>
            </div>

            <AnimatePresence>
              {uploadedFiles.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-2 pt-2">
                  {uploadedFiles.map((file) => (
                    <motion.div key={file.clientKey} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="flex items-center justify-between p-2 rounded-md bg-muted border text-sm">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        <span className="truncate text-foreground font-medium">{file.name}</span>
                        <span className="text-xs text-muted-foreground">({(file.size / 1024).toFixed(1)} KB)</span>
                        
                        {file.status === "uploading" && <span className="text-xs text-amber-600 flex items-center gap-1 font-medium ml-2 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200"><Loader2 className="w-3 h-3 animate-spin" /> Uploading...</span>}
                        {file.status === "success" && <span className="text-xs text-green-600 flex items-center gap-1 font-medium ml-2 bg-green-50 px-1.5 py-0.5 rounded border border-green-200"><CheckCircle2 className="w-3 h-3" /> Ready</span>}
                        {file.status === "error" && <span className="text-xs text-destructive flex items-center gap-1 font-medium ml-2 bg-red-50 px-1.5 py-0.5 rounded border border-red-200"><AlertCircle className="w-3 h-3" /> Failed</span>}
                      </div>
                      <Button 
                        type="button" variant="ghost" size="icon" 
                        className="h-7 w-7 text-muted-foreground hover:text-destructive" 
                        onClick={() => removeFile(file)}>
                          <Trash2  className="w-4 h-4" />
                        </Button>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex gap-3 pt-2">
            <Button onClick={handleSave} disabled={loading} className="bg-black hover:bg-gray-800 text-white transition-colors">
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              Save My Voice Report
            </Button>
            <Button variant="outline" onClick={handleAbandonFormCleanup}>Cancel</Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default MyVoiceNewPage;