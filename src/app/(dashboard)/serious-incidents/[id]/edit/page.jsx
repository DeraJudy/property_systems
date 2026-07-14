"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  AlertTriangle,
  Paperclip,
  Loader2,
  Trash2,
  FileText,
  CheckCircle2,
  Save,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const EditIncidentPage = () => {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [formData, setFormData] = useState({
    service_user_name: "",
    support_worker_name: "",
    incident_date: "",
    notes: "",
    actions_taken: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from("serious_incidents")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        toast.error("Failed to load incident");
        router.back();
      } else {
        setFormData(data);
        setUploadedFiles(data.attachments || []);
      }
      setFetching(false);
    };
    fetchData();
  }, [id, router]);

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    // Use the incident's existing service_user_id from state, or fallback to 'unassigned'
    const folder = formData.service_user_id || "unassigned";

    // Clear input to allow re-selecting the same file if needed
    e.target.value = "";

    for (const file of files) {
      const clientRefKey = `${file.name}-${Date.now()}`;
      const filePath = `${folder}/${Date.now()}_${file.name}`;

      const placeholderItem = {
        clientKey: clientRefKey,
        name: file.name,
        status: "uploading",
        path: filePath,
      };

      // Add to local state immediately
      setUploadedFiles((prev) => [...prev, placeholderItem]);

      try {
        const { error: uploadError } = await supabase.storage
          .from("incident_documents")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("incident_documents")
          .getPublicUrl(filePath);

        // Update status to success
        setUploadedFiles((prev) =>
          prev.map((item) =>
            item.clientKey === clientRefKey
              ? { ...item, status: "success", url: urlData.publicUrl }
              : item
          )
        );
      } catch (err) {
        console.error("Upload error:", err);
        // Mark as error
        setUploadedFiles((prev) =>
          prev.map((item) =>
            item.clientKey === clientRefKey
              ? { ...item, status: "error" }
              : item
          )
        );
        toast.error(`Failed to upload ${file.name}`);
      }
    }
  };

  const removeFile = async (file) => {
    if (file.path)
      await supabase.storage.from("incident_documents").remove([file.path]);
    setUploadedFiles((prev) =>
      prev.filter((f) => f.clientKey !== file.clientKey),
    );
  };

  const handleUpdate = async () => {
    setLoading(true);
    const { error } = await supabase
      .from("serious_incidents")
      .update({ ...formData, attachments: uploadedFiles })
      .eq("id", id);

    if (error) toast.error("Update failed");
    else {
      toast.success("Incident updated successfully");
      router.back();
    }
    setLoading(false);
  };

  if (fetching)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin h-8 w-8" />
      </div>
    );

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-3xl py-10 px-4 mx-auto"
    >
      <motion.div variants={item} className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="text-2xl font-bold">Edit Incident</h1>
      </motion.div>

      <Card className="p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Service User</Label>
            <Input value={formData.service_user_name} disabled />
          </div>
          <div>
            <Label>Support Worker</Label>
            <Input value={formData.support_worker_name} disabled />
          </div>
        </div>

        <div>
          <Label>Incident Date</Label>
          <Input
            type="date"
            value={formData.incident_date}
            onChange={(e) =>
              setFormData({ ...formData, incident_date: e.target.value })
            }
          />
        </div>
        <div>
          <Label>Notes</Label>
          <Textarea
            rows={4}
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
          />
        </div>
        <div>
          <Label>Actions Taken</Label>
          <Textarea
            rows={4}
            value={formData.actions_taken}
            onChange={(e) =>
              setFormData({ ...formData, actions_taken: e.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Attachments</Label>
          <input
            type="file"
            onChange={handleFileChange}
            className="hidden"
            id="file"
          />
          <label
            htmlFor="file"
            className="flex items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent"
          >
            <Paperclip className="mr-2" /> Add Files
          </label>
          <AnimatePresence>
            {uploadedFiles.map((file, index) => (
              <motion.div
                // Use clientKey if it exists, otherwise fallback to the array index
                key={file.clientKey || `file-${index}`}
                exit={{ opacity: 0 }}
                className="flex justify-between items-center p-2 bg-muted rounded"
              >
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {file.name}
                  {file.status === "success" && (
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(file)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <Button onClick={handleUpdate} disabled={loading} className="w-full">
          {loading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <>
              <Save className="mr-2" /> Save Changes
            </>
          )}
        </Button>
      </Card>
    </motion.div>
  );
};

export default EditIncidentPage;
