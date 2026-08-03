"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { createClient } from "@/lib/superbase/clientUtils";

import { toast } from "sonner";

import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import ExpenseForm from "../../components/ExpenseForm";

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

  const [capturedImage, setCapturedImage] = useState(null);

  const [loadingExpense, setLoadingExpense] = useState(true);

  const [saving, setSaving] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit],

    content: "",

    editorProps: {
      attributes: {
        class:
          "prose prose-sm prose-stone max-w-none focus:outline-none min-h-[180px] p-4 text-zinc-100 bg-zinc-950 rounded-md border border-zinc-800",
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
      capturedImage !== null
    );
  }, [form, originalForm, editor, capturedImage]);

  const removeAttachment = (attachmentId) => {
    setForm((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((file) => file.id !== attachmentId),
    }));
  };

  const uploadScanToStorage = async (base64Data) => {
    if (!base64Data) return null;

    try {
      const response = await fetch(base64Data);

      const blob = await response.blob();

      const fileName = `scan_${Date.now()}.jpg`;

      const { data, error } = await supabase.storage
        .from("expense-files")
        .upload(fileName, blob, {
          contentType: "image/jpeg",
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
        type: "image/jpeg",
        size: blob.size,
      };
    } catch (err) {
      console.error(err);

      toast.error("Failed to upload receipt.");

      return null;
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

      if (capturedImage) {
        const uploaded = await uploadScanToStorage(capturedImage);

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

      const updatedExpense = {
        ...updates,
      };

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
        capturedImage={capturedImage}
        setCapturedImage={setCapturedImage}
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
      />
    </div>
  );
}
