"use client";

import React from "react";
import { Loader2, Pencil, Save, Trash2 } from "lucide-react";
import { Field } from "./Field";

export function PermissionForm({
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
          <Field label="Permission Key">
            <div className="font-mono text-sm bg-[#F5F2EB] rounded px-3 py-2">
              {selected.key}
            </div>
          </Field>
          <Field label="Action">
            <div className="text-sm">{selected.action}</div>
          </Field>
          <Field label="Resource">
            <div className="text-sm">{selected.resource}</div>
          </Field>
          <Field label="Category">
            <div className="text-sm">{selected.category}</div>
          </Field>
          <Field label="Route">
            <div className="font-mono text-sm">{selected.route || "—"}</div>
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
          {canEdit && (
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field label="Resource">
          <input
            value={form.resource}
            onChange={(e) => setForm({ ...form, resource: e.target.value })}
            disabled={!!selected?.is_system}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
            placeholder="service_users"
          />
        </Field>
        <Field label="Action">
          <select
            value={form.action}
            onChange={(e) => setForm({ ...form, action: e.target.value })}
            disabled={!!selected?.is_system}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white disabled:bg-[#F5F2EB]"
          >
            <option value="view">View</option>
            <option value="create">Create</option>
            <option value="edit">Edit</option>
            <option value="delete">Delete</option>
            <option value="export">Export</option>
            <option value="approve">Approve</option>
            <option value="assign">Assign</option>
            <option value="manage">Manage</option>
          </select>
        </Field>
      </div>
      <Field label="Permission Name">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
          placeholder="Service Users — View"
        />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Field label="Category">
          <input
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
            placeholder="Operations"
          />
        </Field>
        <Field
          label="Route"
          hint="Optional. Used by route authorization where applicable."
        >
          <input
            value={form.route}
            onChange={(e) => setForm({ ...form, route: e.target.value })}
            className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm font-mono bg-white"
            placeholder="/service-users"
          />
        </Field>
      </div>
      <Field label="Description">
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={4}
          className="w-full border border-[#121212]/10 rounded px-3 py-2 text-sm bg-white"
          placeholder="What this permission allows"
        />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.is_active}
          onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
        />
        <span>Permission is active</span>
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
          Save Permission
        </button>
      </div>
    </div>
  );
}
