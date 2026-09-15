"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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

const EditEmployee = () => {
  const router = useRouter();
  const { id } = useParams(); // Get ID from URL
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [uploadingFields, setUploadingFields] = useState({});
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    personal_records: [],
    staff_documents: [],
    references_attachments: [],
    training_induction_records: [],
    qualifications: [],
    supervisions: [],
    other_documents: [],
  });

  // 1. FETCH DATA ON MOUNT
  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const { data, error } = await supabase
          .from("employees")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;
        if (data) {
          // Ensure all arrays are initialized to prevent .map crashes
          setFormData({
            ...data,
            personal_records: data.personal_records || [],
            staff_documents: data.staff_documents || [],
            references_attachments: data.references_attachments || [],
            training_induction_records: data.training_induction_records || [],
            qualifications: data.qualifications || [],
            supervisions: data.supervisions || [],
            other_documents: data.other_documents || [],
          });
        }
      } catch (error) {
        toast.error("Error loading employee data");
        router.push("/hrList");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id, router]);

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
      const originalName = file.name;
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const folderName = listName || fieldName;
      const filePath = `${id}/${folderName}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("employee-docs")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("employee-docs").getPublicUrl(filePath);

      // if (listName) {
      //   updateListField(listName, index, "url", publicUrl);
      // } else {
      //   setFormData((prev) => ({ ...prev, [fieldName]: publicUrl }));
      // }

      if (listName) {
        // Logic to update both URL and Name
        setFormData((prev) => {
          const newList = [...prev[listName]];
          newList[index] = {
            ...newList[index],
            url: publicUrl,
            // Only update name if it is currently empty
            name: newList[index].name || originalName,
          };
          return { ...prev, [listName]: newList };
        });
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
      toast.success("Document removed");
    } catch (error) {
      toast.error("Delete failed");
    } finally {
      setIsDeleting(false);
      setItemToDelete(null);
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

  const handleSubmit = async () => {
    if (!formData.full_name?.trim())
      return toast.error("Full Name is required.");
    const status = getCompletionStatus();
    status.completedCount < status.total
      ? setIsConfirmOpen(true)
      : processUpdate();
  };

  const processUpdate = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from("employees")
        .update(formData)
        .eq("id", id);

      if (error) throw error;
      toast.success("Employee updated successfully");
      router.push(`/hrList/${id}`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
      setIsConfirmOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f7f2e9]">
        <Loader2 className="h-8 w-8 animate-spin text-black" />
      </div>
    );
  }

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
        <h1 className="text-2xl font-bold text-[#123d2b]">Edit Employee</h1>
      </div>

      {/* Stats and Completion */}
      <Card className="border-[#e1dbd2] bg-white shadow-sm">
        <CardContent className="pt-6">
          <div className="flex gap-2 mb-4">
            {stats.sections.map((s, i) => (
              <div
                key={i}
                className={`h-2 flex-1 rounded-full ${s.filled ? "bg-black" : "bg-gray-200"}`}
              />
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {stats.sections.map((s, i) => (
              <span
                key={i}
                className={`text-[10px] flex items-center gap-1 ${s.filled ? "text-black" : "text-gray-400"}`}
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

      {/* Full Name */}
      <Card className="bg-[#FFFDD0] border-[#e1dbd2]">
        <CardContent className="pt-6">
          <Label className="text-black font-bold">Full Name *</Label>
          <Input
            value={formData.full_name}
            onChange={(e) =>
              setFormData({ ...formData, full_name: e.target.value })
            }
            className="bg-white"
          />
        </CardContent>
      </Card>

      {/* Document Sections */}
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
        <Card key={section.id} className="bg-[#FFFDD0] border-[#e1dbd2]">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-black text-lg flex items-center gap-2">
              <section.icon className="h-5 w-5" /> {section.title}
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => addListEntry(section.id, { name: "", url: "" })}
              className="border-[#1f6b4a] text-black  bg-text"
            >
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            {formData[section.id]?.map((item, index) => (
              <div
                key={index}
                className="flex gap-4 items-end bg-white p-3 border rounded-md shadow-sm"
              >
                {/* 1. DOCUMENT NAME (Editable) */}
                <div className="flex-1 space-y-2">
                  <Label>Name</Label>
                  <Input
                    value={item.name}
                    placeholder="e.g., Passport Copy"
                    onChange={(e) =>
                      updateListField(section.id, index, "name", e.target.value)
                    }
                  />
                </div>

                {/* 2. FILE UPLOAD & STATUS */}
                <div className="flex-1 space-y-2">
                  <Label className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2">
                      File
                      {uploadingFields[`${section.id}-${index}`] && (
                        <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
                      )}
                      {item.url && (
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                      )}
                    </span>

                    {/* Show 'View' link if the file exists */}
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-blue-600 hover:underline flex items-center"
                      >
                        View Document
                      </a>
                    )}
                  </Label>

                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.xlsx,image/*"
                    onChange={(e) =>
                      handleFileUpload(e, null, index, section.id)
                    }
                    className="cursor-pointer"
                  />

                  {/* 3. UPLOADED FILENAME INDICATOR */}
                  {item.url && (
                    <p className="text-[11px] text-green-700 font-medium truncate italic">
                      ✓ File uploaded: {item.name || "Document attached"}
                    </p>
                  )}
                </div>

                {/* DELETE BUTTON */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => triggerDeleteConfirm(section.id, index)}
                  className="text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      {/* Buttons */}
      <div className="flex justify-end gap-4 pb-20">
        <Button variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="bg-black text-white px-10"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin" />
          ) : (
            "Update Employee"
          )}
        </Button>
      </div>

      {/* Deletion Dialog */}
      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={() => !isDeleting && setItemToDelete(null)}
      >
        <AlertDialogContent className="bg-[#f7f2e9]">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Document?</AlertDialogTitle>
            <AlertDialogDescription>
              Permanent deletion of <strong>{itemToDelete?.name}</strong>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleConfirmDelete();
              }}
              className="bg-red-600 text-white"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Save Confirmation Dialog */}
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="bg-[#f7f2e9]">
          <AlertDialogHeader>
            <AlertDialogTitle>Save Incomplete Profile?</AlertDialogTitle>
            <AlertDialogDescription>
              Some sections are empty. Continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Go Back</AlertDialogCancel>
            <AlertDialogAction
              onClick={processUpdate}
              className="bg-black text-white"
            >
              Update Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default EditEmployee;
