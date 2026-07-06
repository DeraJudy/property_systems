"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowLeft,
  Mail,
  UserCircle,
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
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

const CorrespondenceNewPage = () => {
  const router = useRouter();
  const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(true);
  const [serviceUserName, setServiceUserName] = useState("");

  // Track files along with their upload state and storage info
  const [uploadedFiles, setUploadedFiles] = useState([]);
  // Ref tracking if the form was saved successfully to bypass exit cleanup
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
    service_user_id: id,
    service_user_name: "",
    support_worker_id: "",
    support_worker_name: "",
    correspondence_date: new Date().toISOString().split("T")[0],
    notes: "",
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
      if (authError || !user) {
        toast.error("Session expired. Please login again.");
        return;
      }

      const rawName = user.user_metadata?.full_name || user.email.split("@")[0];

      const { data: serviceUser, error: sError } = await supabase
        .from("service_user_intake")
        .select("service_user_name")
        .eq("id", id)
        .single();

      if (sError) throw sError;

      if (serviceUser) {
        setServiceUserName(serviceUser.service_user_name);
        setFormData((prev) => ({
          ...prev,
          service_user_name: serviceUser.service_user_name,
          support_worker_name: rawName,
          support_worker_id: user.id,
        }));
      }
    } catch (err) {
      console.error("Initialization error:", err);
      toast.error("Could not load user data");
    } finally {
      setFetchingUser(false);
    }
  };

  // Immediate Auto-Upload Logic with Sequential Naming & Image Support
  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files);
    // Allowed document and image extensions
    const allowedDocs = ["pdf", "doc", "docx"];
    const allowedImages = ["png", "jpg", "jpeg", "gif", "webp"];
    const allAllowed = [...allowedDocs, ...allowedImages];

    e.target.value = ""; // Reset right away

    // Create a local mutable copy of the current file array length
    // to calculate numbers accurately during this loop cycle
    let currentFileCount = uploadedFiles.length;

    for (const file of files) {
      const fileExt = file.name.split(".").pop().toLowerCase();

      // Validation Check: Throw exact warning string for unmapped file formats
      if (!allAllowed.includes(fileExt)) {
        toast.error("Please upload an image or a document.");
        continue;
      }

      // Increment count for this specific loop iteration
      currentFileCount += 1;

      // Determine naming prefix based on the type of asset
      const isImage = allowedImages.includes(fileExt);
      const prefix = isImage ? "image" : "correspondence";

      // Create sequential filename (e.g., correspondence1.pdf, image2.png)
      const sequentialName = `${prefix}${currentFileCount}.${fileExt}`;
      const filePath = `${id}/${sequentialName}`;

      // Seed initial placeholder row with a unique Client UI key
      const clientRefKey = `${file.name}-${Date.now()}-${currentFileCount}`;
      const placeholderItem = {
        clientKey: clientRefKey,
        name: sequentialName, // Displays the new saved name in the UI list
        originalName: file.name, // Kept just in case you need it
        size: file.size,
        status: "uploading",
        path: filePath,
        url: "",
      };

      // Use a functional state update to safely batch state insertions
      setUploadedFiles((prev) => [...prev, placeholderItem]);

      try {
        // Targets the target correspondence storage container namespace
        const { error: uploadError } = await supabase.storage
          .from("correspondence_documents")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("correspondence_documents")
          .getPublicUrl(filePath);

        // Update the file slot on successful completion
        setUploadedFiles((prev) =>
          prev.map((item) =>
            item.clientKey === clientRefKey
              ? { ...item, status: "success", url: urlData.publicUrl }
              : item,
          ),
        );
      } catch (err) {
        console.error("Upload error:", err);
        toast.error(`Failed to upload ${file.name}`);
        setUploadedFiles((prev) =>
          prev.map((item) =>
            item.clientKey === clientRefKey
              ? { ...item, status: "error" }
              : item,
          ),
        );
      }
    }
  };

  // Immediate Deletion from state and storage bucket
  const removeFile = async (targetItem) => {
    // If the item successfully uploaded, clear it out from Supabase bucket
    if (targetItem.status === "success" && targetItem.path) {
      try {
        await supabase.storage
          .from("correspondence_documents")
          .remove([targetItem.path]);
      } catch (err) {
        console.error("Failed to delete asset from storage bucket:", err);
      }
    }
    // Pull it out from our component view layer
    setUploadedFiles((prev) =>
      prev.filter((item) => item.clientKey !== targetItem.clientKey),
    );
  };

  // Clear pending items if user exits early
  const handleAbandonFormCleanup = async () => {
    if (isSaved.current) return; // Skip if database save succeeded

    const pathsToDelete = uploadedFiles
      .filter((file) => file.status === "success" && file.path)
      .map((file) => file.path);

    if (pathsToDelete.length > 0) {
      try {
        await supabase.storage
          .from("correspondence_documents")
          .remove(pathsToDelete);
      } catch (err) {
        console.error("Error running cleanup on form abandonment:", err);
      }
    }
    router.back();
  };

  const handleSave = async () => {
    if (!formData.notes.trim()) {
      toast.error("Please provide correspondence notes.");
      return;
    }

    // Check if any files are currently mid-upload
    const stillUploading = uploadedFiles.some((f) => f.status === "uploading");
    if (stillUploading) {
      toast.error(
        "Please wait for your document attachments to finish uploading.",
      );
      return;
    }

    setLoading(true);
    try {
      // Filter out only successfully uploaded files structure matching database mapping schema
      const finalAttachments = uploadedFiles
        .filter((f) => f.status === "success")
        .map((f) => ({
          name: f.name,
          path: f.path,
          url: f.url,
        }));

      const { error: insertError } = await supabase
        .from("correspondence")
        .insert([
          {
            ...formData,
            attachments: finalAttachments,
          },
        ]);

      if (insertError) throw insertError;

      isSaved.current = true; // Set flag to disable cleanup cycle running on exit
      toast.success("Correspondence logged successfully");
      router.back();
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.message || "Failed to save correspondence log");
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
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/5">
          <Mail className="h-5 w-5 text-black" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Correspondence</h1>
          <p className="text-sm text-muted-foreground">
            Log incoming or outgoing communication entries
          </p>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <Card className="shadow-card p-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Service User</Label>
              <div className="mt-1 flex items-center gap-2 px-3 py-2 bg-muted rounded-md border border-input text-sm font-semibold text-black">
                <UserCircle className="w-4 h-4" />{" "}
                {fetchingUser ? "Loading..." : serviceUserName}
              </div>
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
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    correspondence_date: e.target.value,
                  })
                }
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
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
            />
          </div>

          {/* Multiple Attachments Section */}
          <div className="space-y-2">
            <Label>
              Attachments (PDF, DOC, DOCX, PNG, JPG, JPEG, GIF, WEBP only)
            </Label>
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
                Click to upload items (Images or Documents)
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
                        <span className="truncate text-foreground font-medium">
                          {file.name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          ({(file.size / 1024).toFixed(1)} KB)
                        </span>

                        {/* Interactive upload indicator statuses */}
                        {file.status === "uploading" && (
                          <span className="text-xs text-amber-600 flex items-center gap-1 font-medium ml-2 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                            <Loader2 className="w-3 h-3 animate-spin" />{" "}
                            Uploading...
                          </span>
                        )}
                        {file.status === "success" && (
                          <span className="text-xs text-green-600 flex items-center gap-1 font-medium ml-2 bg-green-50 px-1.5 py-0.5 rounded border border-green-200">
                            <CheckCircle2 className="w-3 h-3" /> Ready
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
              Save Correspondence Log
            </Button>
            <Button variant="outline" onClick={handleAbandonFormCleanup}>
              Cancel
            </Button>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default CorrespondenceNewPage;
