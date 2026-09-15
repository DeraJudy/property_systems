"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Plus,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Trash2,
  User,
  Briefcase,
  FileCheck,
  BookOpen,
  AlertCircle,
  GraduationCap,
  History,
  FileText,
  ClipboardCheck,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const AddEmployeeForm = () => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [uploadingFields, setUploadingFields] = useState({});

  const [itemToDelete, setItemToDelete] = useState(null); // { field: '', index: null, name: '' }
  const [isDeleting, setIsDeleting] = useState(false);

  // 1. INITIAL STATE: Keys match DB and initialized as arrays to prevent .map() crashes
  const [formData, setFormData] = useState({
    id: crypto.randomUUID(),
    full_name: "",

    personal_records: [], // Personal Documents
    staff_documents: [], // Staff Records
    references_attachments: [], // Reference Document
    training_induction_records: [], // Training & Induction
    qualifications: [],
    supervisions: [],
    other_documents: [],
  });

  // Helper to calculate completion for the UI
  const getCompletionStatus = () => {
    const sections = [
      { name: "Full Name", filled: !!formData.full_name.trim() },
      { name: "Personal Docs", filled: formData.personal_records.length > 0 },
      { name: "Staff Records", filled: formData.staff_documents.length > 0 },
      {
        name: "References",
        filled: formData.references_attachments.length > 0,
      },
      {
        name: "Training",
        filled: formData.training_induction_records.length > 0,
      },
      { name: "Qualifications", filled: formData.qualifications.length > 0 },
      { name: "Supervisions", filled: formData.supervisions.length > 0 },
    ];
    const completedCount = sections.filter((s) => s.filled).length;
    return { sections, completedCount, total: sections.length };
  };

  const handleFileUpload = async (
    e,
    fieldName,
    index = null,
    listName = null,
  ) => {
    const file = e.target.files[0];
    if (!file) return;

    const trackKey = listName ? `${listName}-${index}` : fieldName;
    setUploadingFields((prev) => ({ ...prev, [trackKey]: true }));

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      // UPDATED PATH LOGIC: ${employeeId}/${fieldName}/${fileName}
      const folderName = listName || fieldName;
      const filePath = `${formData.id}/${folderName}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("employee-docs") // Ensure your bucket is named 'documents'
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("employee-docs").getPublicUrl(filePath);

      if (listName) {
        updateListField(listName, index, "url", publicUrl);
      } else {
        setFormData((prev) => ({ ...prev, [fieldName]: publicUrl }));
      }
      toast.success("File uploaded successfully");
    } catch (error) {
      toast.error("Upload failed: " + error.message);
    } finally {
      setUploadingFields((prev) => ({ ...prev, [trackKey]: false }));
    }
  };

  const addListEntry = (field, initialValue) => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), initialValue],
    }));
  };

  const updateListField = (field, index, key, value) => {
    setFormData((prev) => {
      const newList = [...prev[field]];
      newList[index] = { ...newList[index], [key]: value };
      return { ...prev, [field]: newList };
    });
  };

  const removeListEntry = async (field, index) => {
    const itemToRemove = formData[field][index];

    // Add a confirmation check
    if (itemToRemove.url || itemToRemove.name) {
      if (
        !confirm(
          `Are you sure you want to delete "${itemToRemove.name || "this document"}"?`,
        )
      ) {
        return;
      }
    }

    // If the item has a URL, delete it from Supabase Storage first
    if (itemToRemove.url) {
      try {
        // Extract the path from the URL
        // Example URL: .../storage/v1/object/public/employee-docs/folder/file.jpg
        // We need: folder/file.jpg
        const pathParts = itemToRemove.url.split("employee-docs/");
        const filePath = pathParts[1];

        if (filePath) {
          const { error } = await supabase.storage
            .from("employee-docs")
            .remove([filePath]);

          if (error) {
            console.error("Storage deletion error:", error);
            // We continue anyway to remove it from the form,
            // but we alert the user if it's a critical failure
          }
        }
      } catch (err) {
        console.error("Error parsing URL for deletion:", err);
      }
    }

    // Update the UI state to remove the entry
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));

    toast.success("Document removed");
  };

  const triggerDeleteConfirm = (field, index) => {
    const item = formData[field][index];
    setItemToDelete({
      field,
      index,
      name: item.name || "this document",
      url: item.url,
    });
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    const { field, index, url } = itemToDelete;

    setIsDeleting(true);
    try {
      if (url) {
        const pathParts = url.split("employee-docs/");
        const filePath = pathParts[1];
        if (filePath) {
          await supabase.storage.from("employee-docs").remove([filePath]);
        }
      }

      setFormData((prev) => ({
        ...prev,
        [field]: prev[field].filter((_, i) => i !== index),
      }));
      toast.success("Document removed successfully");
    } catch (error) {
      toast.error("Failed to delete file from storage");
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
    }
  };

  const handleSubmit = async () => {
    // COMPULSORY: Hard block if name is missing
    if (!formData.full_name || formData.full_name.trim() === "") {
      return toast.error("Full Name is required.");
    }

    // ALERT LOGIC: Check if other categories are empty
    const status = getCompletionStatus();
    if (status.completedCount < status.total) {
      setIsConfirmOpen(true);
    } else {
      processSave();
    }
  };

  const processSave = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("employees").insert([formData]);
      if (error) throw error;
      toast.success("Employee saved successfully");
      router.push(`/hrList/${formData.id}`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
      setIsConfirmOpen(false);
    }
  };

  const FileStatus = ({ isUploading, isUploaded }) => (
    <span className="ml-2">
      {isUploading ? (
        <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
      ) : isUploaded ? (
        <CheckCircle2 className="h-4 w-4 text-green-500" />
      ) : null}
    </span>
  );

  const stats = getCompletionStatus();

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 min-h-screen">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="text-black"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <h1 className="text-2xl font-bold text-black">
          New Employee Enrollment
        </h1>
      </div>

      {/* Real-time Field Visibility/Completion Tracker */}
      <Card className="border-[#e1dbd2] bg-white shadow-sm">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-gray-600">
              Form Completion
            </h3>
            <span className="text-xs font-bold text-black">
              {stats.completedCount} / {stats.total} complete
            </span>
          </div>
          <div className="flex gap-2">
            {stats.sections.map((s, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full transition-colors ${s.filled ? "bg-black" : "bg-gray-200"}`}
                title={s.name}
              />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 md:grid-cols-5 gap-2">
            {stats.sections.map((s, i) => (
              <span
                key={i}
                className={`text-[10px] flex items-center gap-1 ${s.filled ? "text-black font-medium" : "text-gray-400"}`}
              >
                {s.filled ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : (
                  <AlertCircle className="w-3 h-3" />
                )}{" "}
                {s.name}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Full Name Section */}
      <Card className="bg-[#fbf8f2] border-[#e1dbd2]">
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label className="text-[#123d2b] font-bold">
              Full Name <span className="text-red-500">*</span>
            </Label>
            <Input
              value={formData.full_name}
              onChange={(e) =>
                setFormData({ ...formData, full_name: e.target.value })
              }
              placeholder="Compulsory Field"
              className="bg-white border-[#e1dbd2]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Dynamic Sections */}
      {[
        { id: "personal_records", title: "Personal Documents", icon: User },
        { id: "staff_documents", title: "Staff Records", icon: Briefcase },
        {
          id: "references_attachments",
          title: "Reference Document",
          icon: FileCheck,
        },
        {
          id: "training_induction_records",
          title: "Training & Induction",
          icon: BookOpen,
        },
        { id: "qualifications", title: "Qualifications", icon: GraduationCap },
        { id: "supervisions", title: "Supervisions", icon: History },
        {
          id: "other_documents",
          title: "Other Relevant Documents",
          icon: FileText,
        },
      ].map((section) => (
        <Card key={section.id} className="bg-[#fbf8f2] border-[#e1dbd2]">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#e1dbd2]">
            <CardTitle className="text-[#123d2b] text-lg flex items-center gap-2">
              <section.icon className="h-5 w-5" /> {section.title}
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addListEntry(section.id, { name: "", url: "" })}
              className="border-[#1f6b4a] text-black bg-white"
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {formData[section.id]?.map((item, index) => (
              <div
                key={index}
                className="flex gap-4 items-end bg-white p-3 border border-[#e1dbd2] rounded-md shadow-sm"
              >
                <div className="flex-1 space-y-2">
                  <Label>Document Name</Label>
                  <Input
                    value={item.name}
                    onChange={(e) =>
                      updateListField(section.id, index, "name", e.target.value)
                    }
                    placeholder="e.g. Passport, Level 1 Cert"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <Label className="flex">
                    File{" "}
                    <FileStatus
                      isUploading={uploadingFields[`${section.id}-${index}`]}
                      isUploaded={!!item.url}
                    />
                  </Label>
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.xlsx,image/*"
                    onChange={(e) =>
                      handleFileUpload(e, null, index, section.id)
                    }
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => triggerDeleteConfirm(section.id, index)} // UPDATED CALL
                  className="text-red-500 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-end gap-4 pb-20 pt-6">
        <Button
          variant="outline"
          onClick={() => router.back()}
          className="border-[#123d2b] text-[#123d2b]"
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="bg-black hover:bg-[#123d2b] px-10 text-white"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin" />
          ) : (
            "Complete Enrollment"
          )}
        </Button>
      </div>

      {/* Warning Dialog for Missing Fields */}
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="bg-[#f7f2e9] border-[#e1dbd2]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#123d2b]">
              Missing Information
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              You haven't uploaded files for all sections or filled all details.
              Only the Full Name is required, but incomplete records may affect
              Safer Recruitment. Save anyway?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-[#123d2b]">
              Go Back
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={processSave}
              className="bg-black text-white"
            >
              Save Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Pop-up */}
      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={() => !isDeleting && setItemToDelete(null)}
      >
        <AlertDialogContent className="bg-[#f7f2e9] border-[#e1dbd2]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[#123d2b] flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-500" /> Confirm Deletion
            </AlertDialogTitle>
            <AlertDialogDescription className="text-gray-600">
              Are you sure you want to delete{" "}
              <strong>{itemToDelete?.name}</strong>? This will permanently
              remove the file from the server.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={isDeleting}
              className="border-[#123d2b]"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault(); // Prevent auto-close to handle async deletion
                handleConfirmDelete();
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete Permanently"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AddEmployeeForm;
