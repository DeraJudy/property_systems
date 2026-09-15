"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Edit,
  Trash2,
  Plus,
  Loader2,
  FileText,
  AlertTriangle,
  Eye,
  EyeOff,
  Download,
  X,
  ClipboardList,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function ViewQAPage() {
  const router = useRouter();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  // Scroll Synchronization Refs
  const topScrollRef = useRef(null);
  const bottomScrollRef = useRef(null);

  // Document Preview States
  const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: "" });
  const [isIframeLoading, setIsIframeLoading] = useState(false);

  // Secure Delete Modal States
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    targetId: null,
    targetFilePaths: [],
  });
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // RAG Details View Modal State
  const [selectedIssue, setSelectedIssue] = useState(null);

  // Sync state for inline updates
  const [localSyncKey, setLocalSyncKey] = useState(0);

  const fetchIssues = async () => {
    try {
      const { data, error } = await supabase
        .from("qa_issues")
        .select("*")
        .order("target_date", { ascending: true });

      if (error) throw error;

      const issuesWithUrls = (data || []).map((item) => {
        const resolvedEvidence = (item.evidence_urls || []).map((path) => {
          const { data: urlData } = supabase.storage
            .from("qaEvidence-attachments")
            .getPublicUrl(path);
          return {
            path,
            publicUrl: urlData?.publicUrl || "",
          };
        });
        return { ...item, resolved_evidence: resolvedEvidence };
      });

      setIssues(issuesWithUrls);
    } catch (err) {
      toast.error("Failed to fetch audit records: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  const handleTopScroll = () => {
    if (topScrollRef.current && bottomScrollRef.current) {
      bottomScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
    }
  };

  const handleBottomScroll = () => {
    if (topScrollRef.current && bottomScrollRef.current) {
      topScrollRef.current.scrollLeft = bottomScrollRef.current.scrollLeft;
    }
  };

  const handleInlineUpdate = async (id, fieldName, updatedValue) => {
    try {
      const { error } = await supabase
        .from("qa_issues")
        .update({ [fieldName]: updatedValue })
        .eq("id", id);

      if (error) throw error;

      setIssues((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, [fieldName]: updatedValue } : item,
        ),
      );

      setLocalSyncKey((prev) => prev + 1);
      toast.success("Record updated");
    } catch (error) {
      toast.error("Failed to update field: " + error.message);
    }
  };

  const openDeleteModal = (id, filePaths) => {
    setDeleteModal({
      isOpen: true,
      targetId: id,
      targetFilePaths: filePaths || [],
    });
    setDeleteConfirmationText("");
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, targetId: null, targetFilePaths: [] });
    setDeleteConfirmationText("");
  };

  const handleSecureDelete = async () => {
    if (deleteConfirmationText.trim().toUpperCase() !== "DELETE") return;
    setIsDeleting(true);

    try {
      if (
        deleteModal.targetFilePaths &&
        deleteModal.targetFilePaths.length > 0
      ) {
        await supabase.storage
          .from("qaEvidence-attachments")
          .remove(deleteModal.targetFilePaths);
      }

      const { error } = await supabase
        .from("qa_issues")
        .delete()
        .eq("id", deleteModal.targetId);
      if (error) throw error;

      toast.success("Audit entry permanently purged.");
      await fetchIssues();
      closeDeleteModal();
    } catch (error) {
      toast.error("Error purging item: " + error.message);
    } finally {
      setIsDeleting(false);
    }
  };

  const openDocument = (url) => {
    if (!url) return;
    setIsIframeLoading(true);
    const extension = url.split(".").pop().toLowerCase();
    const nativeBrowsers = ["pdf", "jpg", "jpeg", "png", "webp"];
    let processedUrl = url;

    if (
      !nativeBrowsers.includes(extension) &&
      ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
    ) {
      processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
    }
    setPreviewCtx({ isOpen: true, url: processedUrl });
  };

  const closePreview = () => {
    setPreviewCtx({ isOpen: false, url: "" });
    setIsIframeLoading(false);
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF({ orientation: "landscape" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(24, 24, 27);
      doc.text("Kenley Group QA Matrix", 14, 18);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(115, 115, 115);
      doc.text(
        `Generated: ${new Date().toLocaleDateString()} | Total Audit Records: ${issues.length}`,
        14,
        25,
      );

      const tableHeaders = [
        ["RAG", "Issue Description", "Action Plan", "Owner", "Target Date"],
      ];
      const tableRows = issues.map((item) => [
        item.rag_status ? item.rag_status.toUpperCase() : "N/A",
        item.issue || "",
        item.action_plan || "",
        item.owner || "",
        item.target_date || "",
      ]);

      autoTable(doc, {
        head: tableHeaders,
        body: tableRows,
        startY: 30,
        theme: "striped",
        headStyles: {
          fillColor: [39, 39, 42],
          textColor: [250, 250, 250],
          fontSize: 8,
          fontStyle: "bold",
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [63, 63, 70],
        },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 20 },
          1: { cellWidth: 80 },
          2: { cellWidth: 100 },
          3: { fontStyle: "bold", cellWidth: 35 },
          4: { cellWidth: 30 },
        },
        didParseCell: (data) => {
          if (data.column.index === 0 && data.cell.section === "body") {
            const val = data.cell.text[0];
            if (val === "RED") data.cell.styles.textColor = [185, 28, 28];
            if (val === "AMBER") data.cell.styles.textColor = [217, 119, 6];
            if (val === "GREEN") data.cell.styles.textColor = [4, 120, 87];
          }
        },
      });

      doc.save(`QA-Audit-Report-${new Date().toISOString().split("T")[0]}.pdf`);
      toast.success("Audit PDF downloaded.");
    } catch (err) {
      toast.error("Failed to generate PDF: " + err.message);
    }
  };

  const getRagBadge = (item) => {
    const status = item?.rag_status;
    const styles = {
      Red: "bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200",
      Amber: "bg-amber-100 text-amber-900 border-amber-200 hover:bg-amber-200",
      Green:
        "bg-emerald-100 text-emerald-900 border-emerald-200 hover:bg-emerald-200",
    };
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setSelectedIssue(item);
        }}
        className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer shadow-xs ${styles[status] || "bg-stone-200 text-stone-700 border-stone-300"}`}
      >
        {status || "N/A"}
      </button>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBF9F5] text-stone-700 flex items-center justify-center gap-2">
        <Loader2 className="animate-spin w-5 h-5 text-stone-900" /> Loading
        Quality Assurance Matrix...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-stone-900 p-4 sm:p-8">
      <div className="w-full mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Quality Assurance Audit Framework
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Review, action, and monitor compliance metrics with verified
              evidence attachments.
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <Button
              onClick={exportToPDF}
              disabled={issues.length === 0}
              className="flex-1 sm:flex-none bg-stone-900 hover:bg-stone-800 text-white font-medium text-xs px-4 h-9 rounded-md flex items-center justify-center gap-1.5 transition-all shadow-xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PDF</span>
            </Button>

            <Button
              onClick={() => router.push(`/quality-assurance/addQA`)}
              className="flex-1 sm:flex-none bg-emerald-800 hover:bg-emerald-900 text-white font-medium text-xs px-4 h-9 rounded-md flex items-center justify-center gap-1.5 transition-all shadow-xs"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add QA Entry</span>
            </Button>
          </div>
        </div>

        {/* --- Desktop Edge-to-Edge High-Density Matrix --- */}
        <div className="hidden md:block w-full">
          {/* Synchronized Scroll Track */}
          {issues.length > 0 && (
            <div
              ref={topScrollRef}
              onScroll={handleTopScroll}
              className="overflow-x-auto overflow-y-hidden h-2.5 mb-1 scrollbar-thin scrollbar-thumb-stone-300 w-full"
            >
              <div className="w-full min-w-[1200px] h-[1px]"></div>
            </div>
          )}

          {/* Full Width Table Container */}
          <div
            ref={bottomScrollRef}
            onScroll={handleBottomScroll}
            className="w-full overflow-x-auto rounded-lg border border-[#E2DDD3] bg-[#FAF8F5] shadow-xs"
          >
            <table className="w-full min-w-[1200px] table-fixed text-xs text-stone-800 border-collapse">
              <thead className="text-[11px] font-bold text-stone-600 bg-[#ECE7DE] border-b border-[#E2DDD3] uppercase tracking-wider">
                <tr>
                  <th className="px-3.5 py-3 w-[7%] text-left">RAG</th>
                  <th className="px-3.5 py-3 w-[28%] text-left">
                    Issue Description
                  </th>
                  <th className="px-3.5 py-3 w-[33%] text-left">Action Plan</th>
                  <th className="px-3.5 py-3 w-[11%] text-left">Owner</th>
                  <th className="px-3.5 py-3 w-[9%] text-left">Target Date</th>
                  <th className="px-3.5 py-3 w-[12%] text-left">
                    Evidence Assets
                  </th>
                  <th className="px-3.5 py-3 w-[10%] text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE8DF]">
                {issues.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="text-center py-12 text-stone-500 italic"
                    >
                      No quality assurance entries recorded. Click "Add QA
                      Entry" to create one.
                    </td>
                  </tr>
                ) : (
                  issues.map((item) => {
                    const evidenceList = item.resolved_evidence || [];
                    const maxVisible = 2;
                    const hasMore = evidenceList.length > maxVisible;
                    const displayedEvidence = evidenceList.slice(0, maxVisible);

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-[#F3EFE6] transition-colors duration-150 group"
                      >
                        {/* RAG Status */}
                        <td className="px-3.5 py-2.5 align-top">
                          {getRagBadge(item)}
                        </td>

                        {/* Issue Description Input (Scrollable) */}
                        <td className="px-2.5 py-2 align-top">
                          <textarea
                            key={`issue-${item.id}-${localSyncKey}`}
                            defaultValue={item.issue}
                            onBlur={(e) =>
                              handleInlineUpdate(
                                item.id,
                                "issue",
                                e.target.value,
                              )
                            }
                            className="w-full bg-transparent hover:bg-white/80 focus:bg-white text-stone-900 
                            focus:ring-1 focus:ring-stone-400 focus:outline-none p-1.5 border border-transparent 
                            hover:border-[#DCD5C9] focus:border-[#DCD5C9] rounded transition text-xs leading-relaxed 
                            font-normal resize-none overflow-y-auto h-16 scrollbar-thin"
                          />
                        </td>

                        {/* Action Plan Input (Scrollable) */}
                        <td className="px-2.5 py-2 align-top">
                          <textarea
                            key={`action-${item.id}-${localSyncKey}`}
                            defaultValue={item.action_plan}
                            onBlur={(e) =>
                              handleInlineUpdate(
                                item.id,
                                "action_plan",
                                e.target.value,
                              )
                            }
                            className="w-full bg-transparent hover:bg-white/80 focus:bg-white text-stone-700 
                            focus:ring-1 focus:ring-stone-400 focus:outline-none p-1.5 border border-transparent 
                            hover:border-[#DCD5C9] focus:border-[#DCD5C9] rounded transition text-xs leading-relaxed 
                            resize-none overflow-y-auto h-16 scrollbar-thin"
                          />
                        </td>

                        {/* Owner */}
                        <td className="px-3.5 py-2.5 align-top font-medium text-stone-900 whitespace-nowrap">
                          {item.owner || (
                            <span className="text-stone-400 italic">
                              Unassigned
                            </span>
                          )}
                        </td>

                        {/* Target Date */}
                        <td className="px-2.5 py-2 align-top whitespace-nowrap">
                          <div className="flex items-center gap-1 bg-transparent hover:bg-white/80 px-2 py-1 rounded border border-transparent hover:border-[#DCD5C9] focus-within:border-[#DCD5C9] focus-within:bg-white transition">
                            <input
                              type="date"
                              defaultValue={item.target_date}
                              onBlur={(e) =>
                                handleInlineUpdate(
                                  item.id,
                                  "target_date",
                                  e.target.value,
                                )
                              }
                              className="bg-transparent text-stone-800 font-medium focus:outline-none text-xs w-full cursor-pointer"
                            />
                          </div>
                        </td>

                        {/* Evidence Assets */}
                        <td className="px-3.5 py-2.5 align-top">
                          {evidenceList.length > 0 ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {displayedEvidence.map((evidence, index) => (
                                <button
                                  key={index}
                                  type="button"
                                  onClick={() =>
                                    openDocument(evidence.publicUrl)
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-medium bg-[#EAE5DB] text-stone-800 border border-[#D5CFC3] rounded px-2 py-0.5 hover:bg-stone-300 transition shrink-0 shadow-2xs"
                                >
                                  <FileText className="w-3 h-3 text-stone-600" />
                                  <span>Proof {index + 1}</span>
                                </button>
                              ))}

                              {hasMore && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedIssue(item)}
                                  className="inline-flex items-center gap-0.5 text-[10px] font-bold bg-stone-200 text-stone-700 border border-stone-300 rounded px-1.5 py-0.5 hover:bg-stone-300 transition"
                                >
                                  +{evidenceList.length - maxVisible} more
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-stone-400 italic flex items-center gap-1 py-0.5">
                              <EyeOff className="w-3 h-3" /> None
                            </span>
                          )}
                        </td>

                        {/* Action Buttons */}
                        <td className="px-3.5 py-2.5 align-top text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1 bg-[#EAE5DB]/60 p-1 rounded-md border border-[#DCD5C9]/80 shadow-2xs">
                            <button
                              type="button"
                              onClick={() => setSelectedIssue(item)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-stone-800 hover:text-black hover:bg-white px-2 py-1 rounded transition"
                              title="Full Details"
                            >
                              <Eye className="w-3.5 h-3.5 text-stone-700" />
                              <span>View</span>
                            </button>

                            <button
                              type="button"
                              title="Edit Record"
                              onClick={() =>
                                router.push(
                                  `/quality-assurance/${item.id}/editQA`,
                                )
                              }
                              className="text-stone-600 hover:text-stone-900 p-1 rounded hover:bg-white transition"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              title="Delete Record"
                              onClick={() =>
                                openDeleteModal(item.id, item.evidence_urls)
                              }
                              className="text-stone-400 hover:text-rose-700 p-1 rounded hover:bg-rose-100 transition"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* --- Mobile View Cards --- */}
        <div className="grid grid-cols-1 gap-3.5 md:hidden w-full">
          {issues.length === 0 ? (
            <div className="text-center py-10 text-stone-500 italic bg-[#FAF8F5] rounded-lg border border-[#E2DDD3]">
              No quality assurance entries logged.
            </div>
          ) : (
            issues.map((item) => (
              <div
                key={item.id}
                className="bg-[#FAF8F5] border border-[#E2DDD3] rounded-lg p-4 flex flex-col gap-3 shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-[#EDE8DF] pb-2.5">
                  {getRagBadge(item)}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedIssue(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-stone-800 hover:underline px-2 py-1 bg-[#ECE7DE] rounded"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        router.push(`/quality-assurance/${item.id}/editQA`)
                      }
                      className="text-stone-600 hover:text-stone-900 p-1 bg-[#ECE7DE] rounded"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openDeleteModal(item.id, item.evidence_urls)
                      }
                      className="text-stone-400 hover:text-rose-700 p-1 bg-rose-50 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-stone-500 uppercase">
                      Issue Description
                    </span>
                    <p className="text-stone-900 font-medium leading-relaxed mt-0.5 max-h-24 overflow-y-auto">
                      {item.issue || "No description provided."}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-stone-500 uppercase">
                      Action Plan
                    </span>
                    <p className="text-stone-700 leading-relaxed mt-0.5 max-h-24 overflow-y-auto">
                      {item.action_plan || "No action strategy established."}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[#EDE8DF] text-xs text-stone-600">
                  <span className="font-semibold text-stone-800">
                    {item.owner || "Unassigned"}
                  </span>
                  <span className="text-stone-700 font-medium">
                    {item.target_date || "No Target Date"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* ======================= RAG DETAILS MODAL ======================= */}
        {selectedIssue && (
          <div
            className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setSelectedIssue(null)}
          >
            <div
              className="bg-[#FAF8F5] rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-[#E2DDD3] flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-[#E2DDD3] flex items-center justify-between bg-[#ECE7DE]">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-stone-800" />
                  <h3 className="text-sm font-bold text-stone-900">
                    Audit Record Summary
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedIssue(null)}
                  className="p-1 rounded-md text-stone-500 hover:bg-[#DDD7CB] transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4 text-xs text-stone-800">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-[#ECE7DE]/60 p-3 rounded-lg border border-[#E2DDD3]">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                      RAG Status
                    </span>
                    <div>{getRagBadge(selectedIssue)}</div>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                      Target Date
                    </span>
                    <p className="font-semibold text-stone-900">
                      {selectedIssue.target_date || "N/A"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                      Owner
                    </span>
                    <p className="font-semibold text-stone-900">
                      {selectedIssue.owner || "Unassigned"}
                    </p>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                    Issue Description
                  </span>
                  <div className="bg-white border border-[#E2DDD3] rounded-md p-3 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {selectedIssue.issue || "No issue description logged."}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                    Action Plan
                  </span>
                  <div className="bg-white border border-[#E2DDD3] rounded-md p-3 leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {selectedIssue.action_plan ||
                      "No action strategy set for this item."}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-bold uppercase text-stone-500 block mb-1">
                    Evidence Assets (
                    {selectedIssue.resolved_evidence?.length || 0})
                  </span>
                  {selectedIssue.resolved_evidence?.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedIssue.resolved_evidence.map(
                        (evidence, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => {
                              setSelectedIssue(null);
                              openDocument(evidence.publicUrl);
                            }}
                            className="flex items-center gap-2 p-2 bg-white border border-[#E2DDD3] rounded-md text-stone-800 hover:bg-[#F3EFE6] transition text-left text-xs"
                          >
                            <FileText className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                            <span className="truncate flex-1 font-medium">
                              Proof Asset #{index + 1}
                            </span>
                            <Eye className="w-3 h-3 text-stone-400" />
                          </button>
                        ),
                      )}
                    </div>
                  ) : (
                    <div className="text-stone-400 italic bg-white border border-dashed border-[#E2DDD3] rounded-md p-3 text-center">
                      No proof assets attached to this item.
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3 border-t border-[#E2DDD3] bg-[#ECE7DE] flex justify-end">
                <Button
                  onClick={() => setSelectedIssue(null)}
                  className="bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium h-8 px-4 rounded-md"
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ======================= DELETE CONFIRMATION MODAL ======================= */}
        {deleteModal.isOpen && (
          <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[#FAF8F5] rounded-xl shadow-2xl max-w-md w-full border border-[#E2DDD3] p-5">
              <div className="flex items-center gap-2.5 text-rose-700 mb-3">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-base font-bold text-stone-900">
                  Authorize Record Purge
                </h3>
              </div>

              <p className="text-xs text-stone-600 mb-4 leading-relaxed">
                This action permanently purges this audit record along with all
                stored evidence files from cloud storage. This operation cannot
                be undone.
              </p>

              <label className="block text-[11px] font-bold uppercase text-stone-500 mb-1.5">
                Type <span className="text-rose-700 font-bold">DELETE</span> to
                confirm:
              </label>

              <input
                type="text"
                autoFocus
                placeholder="DELETE"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                className="w-full p-2 bg-white border border-[#E2DDD3] rounded-md text-xs tracking-widest uppercase font-mono font-bold text-stone-900 focus:ring-1 focus:ring-rose-600 focus:outline-none mb-5"
              />

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                  className="flex-1 text-stone-700 border-[#E2DDD3] bg-white hover:bg-[#ECE7DE] h-9 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSecureDelete}
                  disabled={
                    deleteConfirmationText.trim().toUpperCase() !== "DELETE" ||
                    isDeleting
                  }
                  className="flex-1 bg-rose-700 text-white hover:bg-rose-800 disabled:opacity-40 h-9 text-xs font-semibold"
                >
                  {isDeleting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    "Confirm Purge"
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* ======================= DOCUMENT PREVIEW MODAL ======================= */}
        {previewCtx.url && (
          <div
            className="fixed inset-0 z-[9999] bg-stone-900/80 flex flex-col w-screen h-screen"
            onClick={closePreview}
          >
            <div
              className="h-12 w-full px-5 bg-stone-900 border-b border-stone-800 flex items-center justify-between text-white shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="font-semibold text-xs uppercase tracking-wider text-stone-300">
                Evidence Document Previewer
              </h3>
              <button
                type="button"
                onClick={closePreview}
                className="h-8 px-3 rounded bg-stone-800 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
              >
                Close Viewer
              </button>
            </div>

            <div
              className="flex-1 w-full bg-stone-950 relative"
              onClick={(e) => e.stopPropagation()}
            >
              {isIframeLoading && (
                <div className="absolute inset-0 z-20 bg-stone-950/90 flex flex-col items-center justify-center gap-2 text-white">
                  <Loader2 className="w-6 h-6 animate-spin text-stone-300" />
                  <p className="text-xs uppercase tracking-widest text-stone-400">
                    Rendering Asset Preview...
                  </p>
                </div>
              )}
              <iframe
                src={previewCtx.url}
                title="Document Preview Canvas"
                className="w-full h-full border-0 bg-white"
                onLoad={() => setIsIframeLoading(false)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
