"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { usePermissions } from "@/context/PermissionsContext";

const reviewedOn = (date) => {
  if (!date) return "Not recorded";
  const parsed = new Date(date.length === 10 ? `${date}T12:00:00` : date);
  return Number.isNaN(parsed.getTime())
    ? "Not recorded"
    : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(parsed);
};

export default function SupportPlanningSummary({ youngPersonId, onViewSupportPlan }) {
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const canView = hasPermission("support_plans.view");
  const canCreate = hasPermission("support_plans.create");
  const [summary, setSummary] = useState({ loading: true, count: 0, current: null, error: null });

  useEffect(() => {
    if (permissionsLoading) return;
    if (!youngPersonId || !canView) {
      setSummary({ loading: false, count: 0, current: null, error: null });
      return;
    }
    let active = true;
    setSummary((previous) => ({ ...previous, loading: true, error: null }));
    (async () => {
      const { data, count, error } = await supabase
        .from("support_plan_versions")
        .select("id,review_date,uploaded_at", { count: "exact" })
        .eq("young_person_id", youngPersonId)
        .order("uploaded_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(1);
      if (active) setSummary({ loading: false, count: count || 0, current: data?.[0] || null, error: error?.message || null });
    })();
    return () => { active = false; };
  }, [youngPersonId, canView, permissionsLoading]);

  return (
    <section className="rounded-xl border bg-white p-5">
      <div className="flex items-center gap-2">
        <FileText className="h-5 w-5 text-[#2F5A4B]" />
        <h3 className="font-serif text-xl">Support planning</h3>
      </div>
      {permissionsLoading || summary.loading ? (
        <p className="mt-3 text-sm text-[#777168]">Loading support plan summary…</p>
      ) : !canView ? (
        <p className="mt-3 text-sm text-[#777168]">Access restricted.</p>
      ) : summary.error ? (
        <p className="mt-3 text-sm text-red-700">Unable to load support plan summary.</p>
      ) : summary.current ? (
        <>
          <div className="mt-4 flex items-center gap-2">
            <span className="rounded bg-[#2F5A4B] px-2 py-1 text-xs font-semibold text-white">Current</span>
            <span className="text-sm text-[#777168]">Latest uploaded version</span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div><p className="text-xs text-[#777168]">Last reviewed</p><p className="mt-1 text-sm font-semibold">{reviewedOn(summary.current.review_date)}</p></div>
            <div><p className="text-xs text-[#777168]">Total versions</p><p className="mt-1 text-sm font-semibold">{summary.count} {summary.count === 1 ? "document" : "documents"}</p></div>
          </div>
          <button type="button" onClick={onViewSupportPlan} className="mt-5 rounded bg-[#2F5A4B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#244739]">
            View Support Plan
          </button>
        </>
      ) : (
        <>
          <p className="mt-3 text-sm text-[#777168]">No support plan uploaded yet.</p>
          {canCreate && <button type="button" onClick={onViewSupportPlan} className="mt-4 rounded bg-[#2F5A4B] px-4 py-2 text-sm font-semibold text-white">Go to Support Plan to upload</button>}
        </>
      )}
    </section>
  );
}
