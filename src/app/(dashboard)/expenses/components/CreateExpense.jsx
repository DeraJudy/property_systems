"use client";

import { useState } from "react";

import ExpenseForm from "./ExpenseForm";
import ReceiptScanner from "./ReceiptScanner";

export default function CreateExpense({
  form,
  setForm,
  categories,
  properties,
  editor,
  newAttachments,
  setNewAttachments,
  loading,
  handleSubmitExpense,
  stopCamera,
  setView,
  removeNewAttachment,
  onUploadFiles,
  onAddScan,
  startCamera,
}) {
  const [scannerOpen, setScannerOpen] = useState(false);
  return (
    <>
      <ExpenseForm
        mode="create"
        form={form}
        setForm={setForm}
        categories={categories}
        properties={properties}
        editor={editor}
        newAttachments={newAttachments}
        setNewAttachments={setNewAttachments}
        loading={loading}
        onSubmit={handleSubmitExpense}
        onCancel={() => {
          stopCamera();
          setView("selection");
        }}
        onUploadFiles={onUploadFiles}
        onRemoveNewAttachment={removeNewAttachment}
        onAddScan={() => setScannerOpen(true)}
      />

      <ReceiptScanner
        open={scannerOpen}
        onCancel={() => setScannerOpen(false)}
        onDone={(photos) => {
          setNewAttachments((prev) => [...prev, ...photos]);
          setScannerOpen(false);
        }}
      />
    </>
  );
}
