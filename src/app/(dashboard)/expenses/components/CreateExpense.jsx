"use client";

import ExpenseForm from "./ExpenseForm";

export default function CreateExpense({
  form,
  setForm,
  categories,
  properties,
  editor,
  capturedImage,
  setCapturedImage,
  loading,
  handleSubmitExpense,
  stopCamera,
  setView,
}) {
  return (
    <ExpenseForm
      mode="create"
      form={form}
      setForm={setForm}
      categories={categories}
      properties={properties}
      editor={editor}
      capturedImage={capturedImage}
      setCapturedImage={setCapturedImage}
      loading={loading}
      onSubmit={handleSubmitExpense}
      onCancel={() => {
        stopCamera();
        setView("selection");
      }}
    />
  );
}
