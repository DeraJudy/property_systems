"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EditorContent } from "@tiptap/react";
import { Trash2 } from "lucide-react";

export default function CreateExpense({
  form,
  setForm,
  properties,
  categories,
  editor,
  capturedImage,
  setCapturedImage,
  loading,
  handleSubmitExpense,
  stopCamera,
  setView,
}) {
  return (
    <form
      onSubmit={handleSubmitExpense}
      className="space-y-6 py-8 px-6 md:px-8 bg-[#0a0a0a] rounded-xl border border-zinc-900/80 
            shadow-[0_0_40px_rgba(255,253,208,0.06)] relative overflow-hidden transition-all duration-500 
            after:absolute after:inset-0 after:rounded-xl after:pointer-events-none after:border 
            after:border-transparent after:bg-[linear-gradient(var(--glow-angle),transparent_30%,rgba(255,253,208,0.2)_50%,transparent_70%)] 
            after:animate-[spinGlow_6s_linear_infinite]"
      style={{ "--glow-angle": "0deg" }}
    >
      <div className="flex justify-between items-center border-b border-zinc-800 pb-5">
        <h2 className="text-xl font-semibold text-amber-100 tracking-wide">
          Create New Expense
        </h2>
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setView("selection");
          }}
          className="text-xs text-zinc-400 hover:text-amber-100 border border-zinc-800 bg-zinc-950 px-3 py-2 rounded-md transition"
        >
          ← Back to Core Menu
        </button>
      </div>
      {/* Injected Expense Asset Thumbnail Preview Layer */}
      {capturedImage && (
        <div className="p-4 bg-zinc-500 rounded-lg border border-zinc-800/80 flex flex-col md:flex-row items-center gap-4">
          <div className="w-20 h-20 rounded border border-zinc-400 bg-zinc-900 overflow-hidden shrink-0">
            <img
              src={capturedImage}
              alt="Ingested Preview attachment"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-center md:text-left">
            <h4 className="text-sm font-medium text-amber-200/90">
              Expense Scan Connected
            </h4>
            <p className="text-xs text-zinc-800 mt-1 max-w-md leading-relaxed">
              Captured frame data is locked to the ticket pipeline and will
              upload seamlessly upon log creation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCapturedImage(null)}
            className="ml-auto text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 px-3 py-2 rounded transition"
          >
            <Trash2 className="inline-block w-4 h-4 mr-1" />
            Detach Scan
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* EXPENSE FORM */}
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
            Supplier
          </label>

          <Input
            value={form.supplier}
            onChange={(e) =>
              setForm({
                ...form,
                supplier: e.target.value,
              })
            }
            placeholder="Tesco, Screwfix, Amazon..."
            className="bg-zinc-300 border-zinc-100 text-zinc-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
            Amount (£)
          </label>

          <Input
            type="number"
            step="0.01"
            value={form.amount}
            onChange={(e) =>
              setForm({
                ...form,
                amount: e.target.value,
              })
            }
            className="bg-zinc-300 border-zinc-100 text-zinc-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
            Expense Category
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full bg-zinc-300 border border-zinc-100 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-900 outline-none transition"
          >
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
            Property
          </label>

          <select
            value={form.property_id || ""}
            onChange={(e) =>
              setForm({
                ...form,
                property_id: e.target.value || null,
              })
            }
            className="w-full bg-zinc-300 border border-zinc-100 rounded px-3 py-2.5 text-zinc-900"
          >
            <option value="">Select Property</option>

            {properties.map((property) => (
              <option key={property.id} value={property.id}>
                {property.property_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
            Expense Date
          </label>

          <Input
            type="date"
            value={form.expense_date}
            onChange={(e) =>
              setForm({
                ...form,
                expense_date: e.target.value,
              })
            }
            className="bg-zinc-300 border-zinc-100 text-zinc-900"
          />
        </div>
      </div>

      {/* TIPTAP RICH EDITOR MODULE */}
      <div>
        <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
          Expense Details <span className="text-amber-400/80">*</span>
        </label>
        <div className="w-full flex flex-col">
          <EditorContent editor={editor} />
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100/60">
        <button
          type="button"
          onClick={() => {
            stopCamera();
            setView("selection");
          }}
          className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded text-sm font-medium transition border border-zinc-100 flex items-center gap-2"
        >
          Cancel Process
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-amber-50 hover:bg-amber-100 disabled:opacity-40 text-zinc-900 rounded text-sm font-semibold shadow-md transition"
        >
          {loading ? "Syncing..." : "Record Expense"}
        </button>
      </div>
    </form>
  );
}
