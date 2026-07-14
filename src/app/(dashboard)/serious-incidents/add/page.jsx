"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  AlertTriangle,
  UserCircle,
  Trash2,
  Paperclip,
  Loader2,
  X,
  FileText,
  CheckCircle2,
  AlertCircle,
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
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

const SeriousIncidentsNewPage = () => {
  const router = useRouter();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [allServiceUsers, setAllServiceUsers] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const isSaved = useRef(false);

  const supportWorkers = [
    "Amna",
    "Omar",
    "Megan",
    "Adnan",
    "Abdul",
    "Jamie",
    "Jermaine",
    "Zivile",
    "Lukhmann Ali",
    "Mikee",
    "Marie McGill",
    "Annar",
    "Fiona",
  ];

  const [formData, setFormData] = useState({
    service_user_id: id || "",
    service_user_name: "",
    support_worker_name: "",
    support_worker_id: "",
    incident_date: new Date().toISOString().split("T")[0],
    notes: "",
    actions_taken: "",
  });

  useEffect(() => {
    getInitialData();
  }, [id]);

  const getInitialData = async () => {
    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) return;

      const { data: serviceUserData, error: sError } = await supabase
        .from("service_user_intake")
        .select("*");

      if (!sError && serviceUserData) {
        setAllServiceUsers(serviceUserData);
        const currentUser = serviceUserData.find((u) => u.id === id);
        if (currentUser) {
          setFormData((prev) => ({
            ...prev,
            service_user_name: currentUser.service_user_name,
          }));
        }
      }
      setFormData((prev) => ({
        ...prev,
        support_worker_name:
          user.user_metadata?.full_name || user.email.split("@")[0],
        support_worker_id: user.id,
      }));
    } catch (err) {
      console.error("Initialization error:", err);
    } finally {
      setFetchingData(false);
    }
  };

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    const folder = formData.service_user_id || "unassigned";

    // Removed the allowed array check to permit all file types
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
      setUploadedFiles((prev) => [...prev, placeholderItem]);

      try {
        const { error: uploadError } = await supabase.storage
          .from("incident_documents")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("incident_documents")
          .getPublicUrl(filePath);
        setUploadedFiles((prev) =>
          prev.map((item) =>
            item.clientKey === clientRefKey
              ? { ...item, status: "success", url: urlData.publicUrl }
              : item,
          ),
        );
      } catch (err) {
        setUploadedFiles((prev) =>
          prev.map((item) =>
            item.clientKey === clientRefKey
              ? { ...item, status: "error" }
              : item,
          ),
        );
        toast.error(`Failed to upload ${file.name}`);
      }
    }
  };

  const removeFile = async (targetItem) => {
    if (targetItem.status === "success" && targetItem.path) {
      await supabase.storage
        .from("incident_documents")
        .remove([targetItem.path]);
    }
    setUploadedFiles((prev) =>
      prev.filter((item) => item.clientKey !== targetItem.clientKey),
    );
  };

  const handleAbandonFormCleanup = async () => {
    if (isSaved.current) return;
    const pathsToDelete = uploadedFiles
      .filter((f) => f.status === "success")
      .map((f) => f.path);
    if (pathsToDelete.length > 0) {
      await supabase.storage.from("incident_documents").remove(pathsToDelete);
    }
    router.back();
  };

  const handleSave = async () => {
    const stillUploading = uploadedFiles.some((f) => f.status === "uploading");
    if (stillUploading) {
      toast.error("Please wait for attachments to finish uploading.");
      return;
    }

    setLoading(true);
    try {
      const finalAttachments = uploadedFiles
        .filter((f) => f.status === "success")
        .map((f) => ({ name: f.name, path: f.path, url: f.url }));
      const { error } = await supabase
        .from("serious_incidents")
        .insert([{ ...formData, attachments: finalAttachments }]);
      if (error) throw error;

      isSaved.current = true;
      toast.success("Incident logged successfully");
      router.back();
    } catch (error) {
      toast.error("Failed to save. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 max-w-3xl py-10 mx-auto"
    >
      <motion.div variants={item} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={handleAbandonFormCleanup}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
          <AlertTriangle className="h-5 w-5 text-destructive" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Serious Incident</h1>
          <p className="text-sm text-muted-foreground">Log incident details</p>
        </div>
      </motion.div>

      <Card className="p-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Service User</Label>
            <Select
              value={formData.service_user_id}
              onValueChange={(val) => {
                const user = allServiceUsers.find((u) => u.id === val);
                setFormData({
                  ...formData,
                  service_user_id: val,
                  service_user_name: user?.service_user_name || "",
                });
              }}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select Service User" />
              </SelectTrigger>
              <SelectContent>
                {allServiceUsers.map((su) => (
                  <SelectItem key={su.id} value={su.id}>
                    {su.service_user_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Support Worker</Label>
            <Select
              value={formData.support_worker_name}
              onValueChange={(val) =>
                setFormData({ ...formData, support_worker_name: val })
              }
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select worker" />
              </SelectTrigger>
              <SelectContent>
                {supportWorkers.map((w) => (
                  <SelectItem key={w} value={w}>
                    {w}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label>Incident Date</Label>
            <Input
              type="date"
              value={formData.incident_date}
              onChange={(e) =>
                setFormData({ ...formData, incident_date: e.target.value })
              }
            />
          </div>
        </div>

        <div>
          <Label>Incident Notes</Label>
          <Textarea
            rows={6}
            value={formData.notes}
            placeholder="Describe the incident details thoroughly..."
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
            placeholder="Detail the actions taken in response to the incident..."
            onChange={(e) =>
              setFormData({ ...formData, actions_taken: e.target.value })
            }
          />
        </div>

        <div className="space-y-2">
          <Label>Attachments</Label>
          <div className="relative">
            <input
              type="file"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="flex items-center gap-2 rounded-lg border 
            border-dashed border-border p-6 text-sm text-muted-foreground 
            cursor-pointer hover:bg-accent/30 transition-colors"
            >
              <Paperclip className="h-4 w-4" /> Click to upload Attachmeents
            </label>
          </div>
          <AnimatePresence>
            {uploadedFiles.map((file) => (
              <motion.div
                key={file.clientKey}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center justify-between p-3 mt-2 rounded-lg bg-muted border text-sm"
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-muted-foreground" />
                  <span className="truncate max-w-50">{file.name}</span>
                  {file.status === "uploading" && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  {file.status === "success" && (
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive/80"
                  onClick={() => removeFile(file)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleSave}
            disabled={loading}
            className="bg-black hover:bg-destructive text-white transition-colors"
          >
            Save Incident Log
          </Button>
          <Button variant="outline" onClick={handleAbandonFormCleanup}>
            Cancel
          </Button>
        </div>
      </Card>
    </motion.div>
  );
};

export default SeriousIncidentsNewPage;
