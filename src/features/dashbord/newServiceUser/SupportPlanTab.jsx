"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { usePermissions } from "@/context/PermissionsContext";

const localISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const formatDate = (value) => value ? new Intl.DateTimeFormat("en-GB", {day:"numeric",month:"long",year:"numeric"}).format(new Date(value + (value.length === 10 ? "T12:00:00" : ""))) : "Not scheduled";
const nextMonth = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  const lastDay = new Date(year, month + 1, 0).getDate();
  return localISO(new Date(year, month, Math.min(day, lastDay)));
};

export default function SupportPlanTab({ youngPersonId }) {
  const { userId, loading: sessionLoading } = usePermissions();
  const [effectivePermissions, setEffectivePermissions] = useState(null);
  const [permissionError, setPermissionError] = useState(null);
  useEffect(() => {
    if (sessionLoading) return;
    let active = true;
    if (!userId) {
      setEffectivePermissions(new Set());
      return;
    }
    setEffectivePermissions(null);
    setPermissionError(null);
    supabase.rpc("get_my_permissions").then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setPermissionError(error.message);
        setEffectivePermissions(new Set());
        return;
      }
      setEffectivePermissions(new Set((data || []).map(row => typeof row === "string" ? row : row.permission_key).filter(Boolean)));
    });
    return () => { active = false; };
  }, [userId, sessionLoading]);
  const roleLoading = sessionLoading || effectivePermissions === null;
  const canView = effectivePermissions?.has("support_plans.view") === true;
  const canCreate = effectivePermissions?.has("support_plans.create") === true;
  const canEdit = effectivePermissions?.has("support_plans.edit") === true;
  const canDelete = effectivePermissions?.has("support_plans.delete") === true;
  const fileRef = useRef(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [pdfPreview, setPdfPreview] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [reviewDate, setReviewDate] = useState("");
  const [changes, setChanges] = useState("");

  const [saving, setSaving] = useState(false);
  const today = localISO();
  const load = useCallback(async () => {
    if (!youngPersonId || !canView) { setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase.from("support_plan_versions")
      .select("id,review_date,next_review_date,what_changed,uploaded_at,uploaded_by,file_url")
      .eq("young_person_id", youngPersonId)
      .order("uploaded_at", { ascending: false });
    if (error) toast.error(error.message);
    else setVersions(data || []);
    setLoading(false);
  }, [youngPersonId, canView]);
  useEffect(() => { void load(); }, [load]);
  const current = versions[0];

  const valid = file && file.type === "application/pdf" && reviewDate && reviewDate <= today && changes.trim().length > 0 && changes.trim().length <= 500;

  async function upload(event) {
    event.preventDefault();
    if (!valid || !canCreate || saving) return;
    setSaving(true);
    let path;
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Please sign in again.");
      path = `${youngPersonId}/${crypto.randomUUID()}.pdf`;
      const { error: storageError } = await supabase.storage.from("support-plans").upload(path, file, { contentType: "application/pdf", upsert: false });
      if (storageError) throw storageError;
      const { error } = await supabase.from("support_plan_versions").insert({
        young_person_id: youngPersonId, file_url: path, review_date: reviewDate, what_changed: changes.trim()
      });
      if (error) throw error;
      toast.success("Support plan version uploaded.");
      setOpen(false); setFile(null); setReviewDate(""); setChanges("");
      await load();
    } catch (error) {
      toast.error(error.message || "Could not upload support plan.");
    } finally { setSaving(false); }
  }

  async function view(version) {
    if (!canView || pdfLoading) return;
    setPdfLoading(true);
    try {
      const { data, error } = await supabase.storage.from("support-plans").createSignedUrl(version.file_url, 300);
      if (error) throw error;
      setPdfPreview({ url: data.signedUrl, reviewDate: version.review_date });
    } catch (error) {
      toast.error(error.message || "Unable to open PDF.");
    } finally {
      setPdfLoading(false);
    }
  }

  if (roleLoading) return <p className="p-6">Checking Support Plan access…</p>;
  if (permissionError) return <p className="p-6 text-[#7A2E2A]">Unable to verify Support Plan permissions. Please refresh or contact an administrator.</p>;
  if (!canView) return <p className="p-6 text-[#7A2E2A]">You do not have permission to view this support plan. Please check your Support Plans — View assignment.</p>;
  return (
    <section className="border border-[#CFC9BC] bg-white p-6 md:p-8" style={{fontFamily:"'IBM Plex Sans', sans-serif"}}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4DFD3] pb-5">
        <div>
          <h2 className="text-[28px] font-medium text-[#1A1917]" style={{fontFamily:"Newsreader, Georgia, serif"}}>Support plan</h2>
          <p className="text-sm text-[#4A4741]">Reviewed every month. Each review is kept as a new version.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">

          {canCreate && <button type="button" onClick={() => setOpen(true)} className="bg-[#2F5A4B] px-5 py-3 text-sm font-semibold text-white">Upload new version</button>}
        </div>
      </div>
      {loading ? <p className="py-8">Loading support plan…</p> : versions.length === 0 ? <div className="py-10 text-[#7A2E2A]">No support plan attached</div> :
        <div className="mt-5 space-y-3">{versions.map((version, index) => (
          <article key={version.id} className="flex flex-wrap items-center gap-5 border border-[#CFC9BC] border-l-4 border-l-[#2F5A4B] bg-[#F3EFE6] p-5">
            <div className="flex h-14 w-11 shrink-0 items-end justify-center border border-[#1A1917] pb-1 text-xs font-semibold">PDF</div>
            <div className="min-w-[200px] flex-1">
              <h3 className="font-semibold">Reviewed: {formatDate(version.review_date)} {index === 0 && <span className="ml-2 bg-[#2F5A4B] px-2 py-1 text-xs text-white">Current</span>}</h3>
              <p className="mt-1 text-sm text-[#4A4741]">Uploaded {new Intl.DateTimeFormat("en-GB", {dateStyle:"medium",timeStyle:"short"}).format(new Date(version.uploaded_at))}</p>
              <p className="mt-2 border-t border-[#CFC9BC] pt-2 text-sm">{version.what_changed}</p>
            </div>
            <div className="flex flex-wrap gap-2"><button type="button" onClick={() => view(version)} disabled={pdfLoading} className="bg-[#1A1917] px-5 py-3 text-sm font-semibold text-white">View PDF</button>{canEdit && <button type="button" onClick={() => setEditing({ ...version })} className="border border-[#2F5A4B] px-4 py-3 text-sm font-semibold">Edit</button>}{canDelete && <button type="button" onClick={() => setDeleting(version)} className="border border-red-700 px-4 py-3 text-sm font-semibold text-red-700">Delete</button>}</div>
          </article>
        ))}</div>}
      {pdfPreview && <div role="dialog" aria-modal="true" aria-label="Support plan PDF preview" className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 md:p-6" onKeyDown={e => { if (e.key === "Escape") setPdfPreview(null); }}>
        <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-md bg-white shadow-xl">
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#CFC9BC] px-4 py-3 md:px-6">
            <div><h3 className="text-lg font-semibold text-[#1A1917]">Support plan PDF</h3><p className="text-xs text-[#4A4741]">Reviewed: {formatDate(pdfPreview.reviewDate)}</p></div>
            <button type="button" onClick={() => setPdfPreview(null)} autoFocus aria-label="Close PDF preview" className="rounded border border-[#CFC9BC] px-4 py-2 text-sm font-semibold text-[#1A1917] hover:bg-[#F3EFE6]">✕ Close</button>
          </div>
          <iframe title="Support plan PDF document" src={pdfPreview.url} className="min-h-0 w-full flex-1 bg-[#F3EFE6]" />
        </div>
      </div>}
      {editing && <div role="dialog" aria-modal="true" aria-label="Edit support plan" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"><form onSubmit={async e=>{e.preventDefault();if(!canEdit)return;const {error}=await supabase.from("support_plan_versions").update({review_date:editing.review_date,what_changed:editing.what_changed}).eq("id",editing.id);if(error)toast.error(error.message);else{toast.success("Version details updated");setEditing(null);await load();}}} className="w-full max-w-lg space-y-4 bg-white p-7"><h3 className="text-xl font-semibold">Edit version details</h3><p className="text-sm">The PDF remains unchanged to preserve document history.</p><label className="block">Review date<input type="date" max={today} required value={editing.review_date} onChange={e=>setEditing({...editing,review_date:e.target.value})} className="mt-1 block w-full border p-3" /></label><label className="block">What changed<textarea required maxLength={500} value={editing.what_changed} onChange={e=>setEditing({...editing,what_changed:e.target.value})} className="mt-1 block w-full border p-3" /></label><div className="flex justify-end gap-3"><button type="button" onClick={()=>setEditing(null)}>Cancel</button><button className="bg-[#2F5A4B] px-4 py-2 text-white">Save changes</button></div></form></div>}
      {deleting && <div role="dialog" aria-modal="true" aria-label="Delete support plan" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"><div className="w-full max-w-md space-y-4 bg-white p-7"><h3 className="text-xl font-semibold">Delete this version?</h3><p>This removes the version record and its PDF. This cannot be undone.</p><div className="flex justify-end gap-3"><button onClick={()=>setDeleting(null)}>Cancel</button><button className="bg-red-700 px-4 py-2 text-white" onClick={async()=>{if(!canDelete)return;const target=deleting;const {error}=await supabase.from("support_plan_versions").delete().eq("id",target.id);if(error){toast.error(error.message);return;}const removed=await supabase.storage.from("support-plans").remove([target.file_url]);if(removed.error)toast.error("Version deleted, but PDF cleanup failed: "+removed.error.message);else toast.success("Version deleted");setDeleting(null);await load();}}>Delete version</button></div></div></div>}
      {open && <div role="dialog" aria-modal="true" aria-label="Upload support plan version" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <form onSubmit={upload} className="w-full max-w-lg space-y-5 bg-white p-7 text-[#1A1917]">
          <h3 className="text-2xl" style={{fontFamily:"Newsreader, Georgia, serif"}}>Upload new version</h3>
          <div><p className="mb-2 text-sm font-medium">Support plan PDF (required)</p><input ref={fileRef} id="support-plan-pdf" type="file" accept="application/pdf,.pdf" required onChange={e => setFile(e.target.files?.[0] || null)} className="sr-only" /><label htmlFor="support-plan-pdf" tabIndex={0} onKeyDown={e => { if(e.key==="Enter" || e.key===" ") {e.preventDefault();fileRef.current?.click();} }} className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-[#2F5A4B] bg-[#F3EFE6] p-5 text-center hover:bg-[#E7EDE8] focus:outline focus:outline-2 focus:outline-[#2F5A4B]"><span className="font-semibold text-[#2F5A4B]">{file ? file.name : "Choose a PDF to enable Save version."}</span><span className="text-xs text-[#4A4741]">Click this box or press Enter to select a PDF</span></label></div>
          <label className="block text-sm font-medium">Review date (required)<input type="date" required max={today} value={reviewDate} onChange={e => setReviewDate(e.target.value)} className="mt-2 block w-full border border-[#CFC9BC] p-3" /></label>
          <label className="block text-sm font-medium">What changed (required)<textarea required maxLength={500} value={changes} onChange={e => setChanges(e.target.value)} rows={4} placeholder="Describe the changes in 2–3 sentences." className="mt-2 block w-full border border-[#CFC9BC] p-3" /><span className="text-xs text-[#4A4741]">{changes.length}/500 characters</span></label>
          <div className="flex justify-end gap-3"><button type="button" onClick={() => setOpen(false)} disabled={saving} className="border border-[#CFC9BC] px-5 py-3">Cancel</button><button disabled={!valid || saving} className="bg-[#2F5A4B] px-5 py-3 font-semibold text-white disabled:opacity-40">{saving ? "Uploading…" : "Save version"}</button></div>
        </form>
      </div>}
    </section>
  );
}
