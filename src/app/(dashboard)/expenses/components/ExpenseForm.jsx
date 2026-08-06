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
  newAttachments,
  loading,
  onSubmit,
  onCancel,
  hasChanges,
  onAddScan,
  onUploadFiles,
  onRemoveNewAttachment,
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

      {mode === "edit" && form.attachments?.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-amber-200">
            Existing Attachments ({form.attachments.length})
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {form.attachments.map((attachment) => (
              <div
                key={attachment.id}
                className="relative rounded-lg overflow-hidden border border-zinc-700 bg-zinc-800"
              >
                {attachment.type?.startsWith("image/") ? (
                  <a
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={attachment.url}
                      alt={attachment.name}
                      className="h-32 w-full object-cover hover:opacity-90"
                    />
                  </a>
                ) : (
                  <div className="h-32 flex flex-col items-center justify-center text-xs text-zinc-300 p-3 text-center">
                    <a
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-32 flex flex-col items-center justify-center text-xs text-zinc-300 hover:bg-zinc-700 transition"
                    >
                      📄
                      <span className="mt-2 break-all">{attachment.name}</span>
                    </a>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => removeAttachment(attachment.id)}
                  className="absolute top-2 right-2 rounded-full bg-red-600 p-2 text-white hover:bg-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {newAttachments.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-amber-200">
            New Attachments ({newAttachments.length})
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {newAttachments.map((attachment, index) => (
              <div
                key={attachment.id}
                className="relative rounded-lg overflow-hidden border border-zinc-700 bg-zinc-800"
              >
                {attachment.preview ? (
                  <img
                    src={attachment.preview}
                    alt=""
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <div className="h-32 flex items-center justify-center text-xs text-zinc-300">
                    {attachment.name}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onRemoveNewAttachment(attachment.id)}
                  className="absolute top-2 right-2 rounded-full bg-red-600 p-2 text-white hover:bg-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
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

      <div className="border-t pt-6 space-y-4">
        <h3 className="text-sm font-semibold text-amber-200">
          Add Attachments
        </h3>

        <div className="flex flex-wrap gap-3">
          <Button type="button" variant="secondary" onClick={onAddScan}>
            📷 Scan Receipt
          </Button>

          <Button type="button" variant="outline" asChild>
            <label className="cursor-pointer">
              📎 Upload Files
              <input
                hidden
                multiple
                type="file"
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                onChange={onUploadFiles}
              />
            </label>
          </Button>
        </div>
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
