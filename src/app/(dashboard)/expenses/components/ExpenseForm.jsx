"use client";

import { Input } from "@/components/ui/input";
import { EditorContent } from "@tiptap/react";
import { Trash2, Loader2, Save, X } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function ExpenseForm({
  mode = "create",
  form,
  setForm,
  categories,
  properties,
  editor,
  capturedImage,
  setCapturedImage,
  loading,
  onSubmit,
  onCancel,
  hasChanges,
  removeAttachment,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-6 py-8 px-6 md:px-8 bg-zinc-950 rounded-xl border border-zinc-900/80 shadow-[0_0_40px_rgba(255,253,208,0.06)]"
    >
      <div className="flex justify-between items-center border-b border-zinc-800 pb-5">
        <h2 className="text-xl font-semibold text-amber-100 tracking-wide">
          {mode === "create" ? "Create New Expense" : "Edit Expense"}
        </h2>

        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-zinc-400 hover:text-amber-100"
        >
          ← Back
        </button>
      </div>

      {capturedImage && (
        <div className="p-4 bg-zinc-500 rounded-lg border border-zinc-800 flex flex-col md:flex-row gap-4">
          <div className="w-20 h-20 overflow-hidden rounded">
            <img
              src={capturedImage}
              alt="Receipt"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <h4 className="text-sm font-medium text-amber-200">
              Receipt Attached
            </h4>

            <p className="text-xs mt-1">
              This image will be uploaded with the expense.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCapturedImage(null)}
            className="ml-auto"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="text-amber-200">Supplier</label>

          <Input
            value={form.supplier}
            className="bg-zinc-500 text-amber-200"
            onChange={(e) =>
              setForm({
                ...form,
                supplier: e.target.value,
              })
            }
          />
        </div>

        <div>
          <label className="text-amber-200">Amount (£)</label>

          <Input
            type="number"
            step="0.01"
            value={form.amount}
            className="bg-zinc-500 text-amber-200"
            onChange={(e) =>
              setForm({
                ...form,
                amount: e.target.value,
              })
            }
          />
        </div>

        <div>
          <label className="text-amber-200">Category</label>

          {/* <select
            value={form.category}
            className="bg-zinc-500 text-amber-200"
            onChange={(e) =>
              setForm({
                ...form,
                category: e.target.value,
              })
            }
          >
            <option value="">Select Category</option>

            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select> */}
          <Select
            value={form.category}
            onValueChange={(value) =>
              setForm({
                ...form,
                category: value,
              })
            }
          >
            <SelectTrigger className="w-full bg-zinc-500 border-zinc-400 text-amber-200">
              <SelectValue placeholder="Select Category" />
            </SelectTrigger>

            <SelectContent className="bg-zinc-500 border-zinc-400">
              {categories.map((category) => (
                <SelectItem
                  key={category}
                  value={category}
                  className="text-amber-200 focus:bg-zinc-600 focus:text-white"
                >
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-amber-200">Property</label>
          <Select
            value={form.property_id ?? ""}
            onValueChange={(value) =>
              setForm({
                ...form,
                property_id: value || null,
              })
            }
          >
            <SelectTrigger className="w-full bg-zinc-500 border-zinc-400 text-amber-200">
              <SelectValue placeholder="Select Property" />
            </SelectTrigger>

            <SelectContent className="bg-zinc-500 border-zinc-400">
              {properties.map((property) => (
                <SelectItem
                  key={property.id}
                  value={property.id}
                  className="text-amber-200 focus:bg-zinc-600 focus:text-white"
                >
                  {property.property_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-amber-200">Date</label>

          <Input
            type="date"
            value={form.expense_date}
            className="bg-zinc-500 text-amber-200"
            onChange={(e) =>
              setForm({
                ...form,
                expense_date: e.target.value,
              })
            }
          />
        </div>
      </div>

      <div>
        <label className="text-amber-200">Expense Details</label>

        <EditorContent editor={editor} />
      </div>

      <div className="flex justify-end gap-3 border-t pt-6">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          <X className="mr-2 h-4 w-4" />
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={loading || (mode === "edit" && !hasChanges)}
          className="bg-amber-500 hover:bg-amber-600 text-black"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              {mode === "create" ? "Record Expense" : "Update Expense"}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
