"use client";

import React from "react";
import { Loader2, Pencil, Save, Trash2 } from "lucide-react";
import { Field } from "./Field";

export function RoleForm({
  form,
  setForm,
  editing,
  setEditing,
  selected,
  onSave,
  onDelete,
  isSaving,
  canEdit,
  canDelete,
}) {
  if (!editing && selected)
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Role Key">
            <div className="font-mono text-sm bg-[#F5F2EB] rounded px-3 py-2">
              {selected.key}
            </div>
          </Field>
          <Field label="Status">
            <div className="text-sm">
              {selected.is_active ? "Active" : "Inactive"}
            </div>
          </Field>
        </div>
        <Field label="Description">
          <div className="text-sm text-[#121212]/70">
            {selected.description || "No description"}
          </div>
        </Field>
        <div className="flex justify-end gap-2">
          {canEdit && !selected.is_system && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded"
            >
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          )}
          {canDelete && !selected.is_system && (
            <button
              onClick={onDelete}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-red-200 text-red-700 rounded"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
        </div>
      </div>
    );
  return (
    <div className="space-y-5">
      <Field
        label="Role Key"
        hint="Lowercase letters, numbers and underscores only."
      >
        <input
          value={form.key}
          onChange={(e) => setForm({ ...form, key: e.target.value })}
          disabled={!!selected?.is_system}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
          placeholder="support_worker"
        />
      </Field>
      <Field label="Name">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          disabled={!!selected?.is_system}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
          placeholder="Support Worker"
        />
      </Field>
      <Field label="Description">
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          disabled={!!selected?.is_system}
          rows={4}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
          placeholder="What this role is for"
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.is_active}
          disabled={!!selected?.is_system}
          onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
        />
        <span>Role is active</span>
      </label>
      <div className="flex justify-end gap-2">
        <button
          onClick={() => setEditing(false)}
          className="px-4 py-2 text-xs uppercase tracking-wider font-semibold border border-[#121212]/10 rounded"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-wider font-semibold bg-[#121212] text-[#FAF9F6] rounded disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}{" "}
          Save Role
        </button>
      </div>
    </div>
  );
}
