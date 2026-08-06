"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { createClient } from "@/lib/superbase/clientUtils";

import { toast } from "sonner";

import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import ExpenseForm from "../../components/ExpenseForm";
import ReceiptScanner from "../../components/ReceiptScanner";

const CATEGORIES = [
  "Food",
  "Fuel",
  "Repairs",
  "Maintenance",
  "Utilities",
  "Cleaning",
  "Office",
  "Travel",
  "Insurance",
  "Billing",
  "Other",
];

const DEFAULT_FORM = {
  supplier: "",
  amount: "",
  category: "",
  property_id: "",
  expense_date: new Date().toISOString().split("T")[0],
  notes: "",
  attachments: [],
};

export default function EditExpense() {
  const { id } = useParams();
  const router = useRouter();

  const supabase = useMemo(() => createClient(), []);

  const [form, setForm] = useState(DEFAULT_FORM);

  const [originalForm, setOriginalForm] = useState(DEFAULT_FORM);

  const [properties, setProperties] = useState([]);

  const [newAttachments, setNewAttachments] = useState([]);

  const [loadingExpense, setLoadingExpense] = useState(true);

  const [scannerOpen, setScannerOpen] = useState(false);

  const [view, setView] = useState("selection");

  const [saving, setSaving] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const editor = useEditor({
    extensions: [StarterKit],

    content: "",

    editorProps: {
      attributes: {
        class:
          "prose prose-sm prose-invert max-w-none min-h-[180px] p-4 rounded-md border border-zinc-400 bg-zinc-500 text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition",
      },
    },
  });

  const loadProperties = async () => {
    const { data, error } = await supabase
      .from("properties")
      .select("id,property_name")
      .order("property_name");

    if (error) {
      toast.error(error.message);
      return;
    }

    setProperties(data || []);
  };

  const loadExpense = async () => {
    setLoadingExpense(true);

    const { data, error } = await supabase
      .from("expenses")
      .select(
        `
          *,
          properties(property_name)
        `,
      )
      .eq("id", id)
      .single();

    if (error) {
      toast.error(error.message);
      router.back();
      return;
    }

    const expense = {
      supplier: data.supplier || "",
      amount: data.amount || "",
      category: data.category || "",
      property_id: data.property_id || "",
      expense_date: data.expense_date || "",
      notes: data.notes || "",
      attachments: data.attachments || [],
    };

    setForm(expense);

    setOriginalForm(expense);

    if (editor) {
      editor.commands.setContent(expense.notes || "<p></p>");
    }

    setLoadingExpense(false);
  };

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    if (editor && id) {
      loadExpense();
    }
  }, [editor, id]);

  const hasChanges = useMemo(() => {
    if (!editor) return false;

    return (
      form.supplier !== originalForm.supplier ||
      String(form.amount) !== String(originalForm.amount) ||
      form.category !== originalForm.category ||
      form.property_id !== originalForm.property_id ||
      form.expense_date !== originalForm.expense_date ||
      editor.getHTML() !== originalForm.notes ||
      JSON.stringify(form.attachments) !==
        JSON.stringify(originalForm.attachments) ||
      newAttachments.length > 0
    );
  }, [form, originalForm, editor, newAttachments]);

  const removeAttachment = async (attachmentId) => {
    const attachment = form.attachments.find(
      (file) => file.id === attachmentId,
    );

    if (!attachment) return;

    // Delete the actual file from Storage
    if (attachment.path) {
      const { error } = await supabase.storage
        .from("expense-files")
        .remove([attachment.path]);

      if (error) {
        toast.error("Unable to delete attachment.");
        return;
      }
    }

    // Remove from the UI
    setForm((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((file) => file.id !== attachmentId),
    }));

    toast.success("Attachment removed.");
  };

  const uploadScanToStorage = async (file) => {
    try {
      let blob;

      if (typeof file === "string") {
        const response = await fetch(file);
        blob = await response.blob();
      } else {
        blob = file;
      }

      const extension =
        file instanceof File
          ? file.name.split(".").pop()?.toLowerCase()
          : "jpg";

      const fileName = `expense_${Date.now()}.${extension}`;

      const { data, error } = await supabase.storage
        .from("expense-files")
        .upload(fileName, blob, {
          contentType: file instanceof File ? file.type : "image/jpeg",
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from("expense-files")
        .getPublicUrl(fileName);

      return {
        id: crypto.randomUUID(),
        uploaded_at: new Date().toISOString(),
        name: fileName,
        path: data.path,
        url: publicUrlData.publicUrl,
        type: file instanceof File ? file.type : "image/jpeg",
        size: blob.size,
      };
    } catch (err) {
      console.error(err);

      toast.error("Failed to upload receipt.");

      return null;
    }
  };

  const removeNewAttachment = (id) => {
    setNewAttachments((prev) =>
      prev.filter((attachment) => attachment.id !== id),
    );
  };

  const handleUploadFiles = (e) => {
    const files = Array.from(e.target.files);

    const uploaded = files.map((file) => ({
      id: crypto.randomUUID(),
      type: "upload",
      preview: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
      file,
      name: file.name,
    }));

    setNewAttachments((prev) => [...prev, ...uploaded]);
  };

  // Activating Device Camera Hardware Layer
  const startCamera = async () => {
    setView("camera_stream");

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
        audio: false,
      });

      streamRef.current = mediaStream;

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
      });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Unable to access camera.");
      setView("selection");
    }
  };

  const handleUpdateExpense = async (e) => {
    e.preventDefault();

    if (!editor) return;

    if (!hasChanges) {
      toast.info("No changes detected.");

      return;
    }

    setSaving(true);

    try {
      const notes = editor.getHTML();

      let attachments = [...form.attachments];

      for (const attachment of newAttachments) {
        const uploaded = await uploadScanToStorage(attachment.file);

        if (uploaded) {
          attachments.push(uploaded);
        }
      }

      const updates = {
        supplier: form.supplier.trim(),
        amount: Number(form.amount),
        category: form.category,
        property_id: form.property_id || null,
        expense_date: form.expense_date,
        notes,
        attachments,
      };

      const { error } = await supabase
        .from("expenses")
        .update(updates)
        .eq("id", id);

      if (error) throw error;

      toast.success("Expense updated successfully.");
      router.push("/expenses");
    } catch (err) {
      console.error(err);

      toast.error(err.message || "Unable to update expense.");
    } finally {
      setSaving(false);
    }
  };

  if (!editor || loadingExpense) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="w-full max-w-3xl rounded-2xl border bg-white p-10 shadow-sm animate-pulse">
          <div className="h-8 w-56 rounded bg-zinc-200 mb-8" />

          <div className="grid grid-cols-2 gap-6">
            <div className="h-12 rounded bg-zinc-200" />
            <div className="h-12 rounded bg-zinc-200" />
            <div className="h-12 rounded bg-zinc-200" />
            <div className="h-12 rounded bg-zinc-200" />
          </div>

          <div className="h-56 rounded bg-zinc-200 mt-8" />

          <div className="flex justify-end gap-4 mt-8">
            <div className="h-10 w-24 rounded bg-zinc-200" />
            <div className="h-10 w-40 rounded bg-zinc-300" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl py-8">
      <ExpenseForm
        mode="edit"
        form={form}
        setForm={setForm}
        categories={CATEGORIES}
        properties={properties}
        editor={editor}
        newAttachments={newAttachments}
        loading={saving}
        hasChanges={hasChanges}
        removeAttachment={removeAttachment}
        onSubmit={handleUpdateExpense}
        onCancel={() => {
          if (hasChanges) {
            const discard = window.confirm(
              "You have unsaved changes. Discard them?",
            );

            if (!discard) return;
          }

          router.back();
        }}
        onAddScan={() => setScannerOpen(true)}
        onUploadFiles={handleUploadFiles}
        onRemoveNewAttachment={removeNewAttachment}
      />

      <ReceiptScanner
        open={scannerOpen}
        onCancel={() => setScannerOpen(false)}
        onDone={(photos) => {
          setNewAttachments((prev) => [...prev, ...photos]);
          setScannerOpen(false);
        }}
      />
    </div>
  );
}
