// 'use client';
// import { useEffect, useState } from 'react';
// import { useRouter } from "next/navigation";
// import { Button } from "@/components/ui/button";
// import { 
//   Edit, Trash2, Plus, Loader2, FileText, AlertTriangle, Eye, EyeOff, Download,
// } from "lucide-react";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";

// export default function ViewQAPage() {
//   const router = useRouter();
//   const [issues, setIssues] = useState([]);
//   const [loading, setLoading] = useState(true);

//   // --- Document Preview States ---
//   const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: "" });
//   const [isIframeLoading, setIsIframeLoading] = useState(false);

//   // --- Secure Delete Modal States ---
//   const [deleteModal, setDeleteModal] = useState({ isOpen: false, targetId: null, targetFilePaths: [] });
//   const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
//   const [isDeleting, setIsDeleting] = useState(false);

//   const fetchIssues = async () => {
//     const { data, error } = await supabase
//       .from('qa_issues')
//       .select('*')
//       .order('target_date', { ascending: true });
//     if (!error) setIssues(data);
//     setLoading(false);
//   };

//   useEffect(() => {
//     fetchIssues();
//   }, []);

//   const openDeleteModal = (id, filePaths) => {
//     setDeleteModal({ isOpen: true, targetId: id, targetFilePaths: filePaths || [] });
//     setDeleteConfirmationText("");
//   };

//   const closeDeleteModal = () => {
//     setDeleteModal({ isOpen: false, targetId: null, targetFilePaths: [] });
//     setDeleteConfirmationText("");
//   };

//   const handleSecureDelete = async () => {
//     if (deleteConfirmationText !== "DELETE") return;
//     setIsDeleting(true);

//     try {
//       if (deleteModal.targetFilePaths && deleteModal.targetFilePaths.length > 0) {
//         await supabase.storage.from('qaEvidence-attachments').remove(deleteModal.targetFilePaths);
//       }

//       const { error } = await supabase.from('qa_issues').delete().eq('id', deleteModal.targetId);
//       if (error) throw error;

//       toast.success("Audit entry permanently purged.");
//       await fetchIssues();
//       closeDeleteModal();
//     } catch (error) {
//       toast.error('Error purging item: ' + error.message);
//     } finally {
//       setIsDeleting(false);
//     }
//   };

//   const openDocument = (url) => {
//     if (!url) return;
//     setIsIframeLoading(true);
//     const extension = url.split(".").pop().toLowerCase();
//     const nativeBrowsers = ["pdf", "jpg", "jpeg", "png", "webp"];
//     let processedUrl = url;

//     if (
//       !nativeBrowsers.includes(extension) &&
//       ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
//     ) {
//       processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
//     }
//     setPreviewCtx({ isOpen: true, url: processedUrl });
//   };

//   const closePreview = () => {
//     setPreviewCtx({ isOpen: false, url: "" });
//     setIsIframeLoading(false);
//   };

//   const exportToPDF = () => {
//     try {
//       const doc = new jsPDF({ orientation: "landscape" });

//       // Title & Context Banner
//       doc.setFont("helvetica", "bold");
//       doc.setFontSize(18);
//       doc.setTextColor(15, 23, 42); // slate-900
//       doc.text("Audit-Grade QA Framework Matrix", 14, 20);

//       doc.setFont("helvetica", "normal");
//       doc.setFontSize(10);
//       doc.setTextColor(100, 116, 139); // slate-500
//       doc.text(`Generated on: ${new Date().toLocaleDateString()} | Total Continuous Metrics: ${issues.length}`, 14, 26);

//       // Table mapping configuration
//       const tableHeaders = [["RAG", "Issue Description", "Action Plan / Mitigation Strategy", "Owner", "Target Date", "Proofs attached"]];
//       const tableRows = issues.map((item) => [
//         item.rag_status ? item.rag_status.toUpperCase() : "N/A",
//         item.issue || "",
//         item.action_plan || "",
//         item.owner || "",
//         item.target_date || "",
//         item.evidence_urls?.length ? `${item.evidence_urls.length} files attached` : "No proof"
//       ]);

//       autoTable(doc, {
//         head: tableHeaders,
//         body: tableRows,
//         startY: 32,
//         theme: "striped",
//         headStyles: {
//           fillColor: [24, 24, 27], // zinc-900
//           textColor: [244, 244, 245], // zinc-100
//           fontSize: 9,
//           fontStyle: "bold",
//         },
//         bodyStyles: {
//           fontSize: 9,
//           textColor: [63, 63, 70], // zinc-700
//         },
//         columnStyles: {
//           0: { fontStyle: "bold", width: 20 },
//           1: { cellWidth: 70 },
//           2: { cellWidth: 90 },
//           3: { fontStyle: "bold", cellWidth: 35 },
//           4: { cellWidth: 30 },
//         },
//         didParseCell: (data) => {
//           // Dynamic style injections for RAG column mapping
//           if (data.column.index === 0 && data.cell.section === "body") {
//             const val = data.cell.text[0];
//             if (val === "RED") data.cell.styles.textColor = [185, 28, 28];
//             if (val === "AMBER") data.cell.styles.textColor = [217, 119, 6];
//             if (val === "GREEN") data.cell.styles.textColor = [4, 120, 87];
//           }
//         }
//       });

//       doc.save(`QA-Framework-Audit-Export-${new Date().toISOString().split('T')[0]}.pdf`);
//       toast.success("Audit ledger downloaded successfully.");
//     } catch (err) {
//       toast.error("Failed to generate PDF snapshot: " + err.message);
//     }
//   };

//   const getRagBadge = (status) => {
//     const styles = {
//       Red: 'bg-red-950/40 text-red-400 border border-red-900/50',
//       Amber: 'bg-amber-950/40 text-amber-400 border border-amber-900/50',
//       Green: 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50',
//     };
//     return <span className={`px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide uppercase ${styles[status]}`}>{status}</span>;
//   };

//   if (loading) {
//     return (
//       <div className="text-center mt-20 text-zinc-400 flex items-center justify-center gap-2">
//         <Loader2 className="animate-spin w-5 h-5 text-white" /> Reading Audit Framework...
//       </div>
//     );
//   }

//   return (
//     <div className="p-8 max-w-7xl mx-auto min-h-screen">
//       <div className="flex justify-between items-center mb-6">
//         <div>
//           <h1 className="text-3xl font-extrabold text-black tracking-tight">
//               Audit-Grade QA Framework
//           </h1>
//           <p className="text-sm text-zinc-400 mt-1">Manage continuous quality metrics and verification evidence assets.</p>
//         </div>

//         <div className="flex items-center gap-3">
//           <Button
//             onClick={exportToPDF}
//             disabled={issues.length === 0}
//             variant="outline"
//             className="border-stone-300 bg-[#f4efe6] text-stone-800 hover:bg-stone-200 font-bold 
//             text-xs uppercase tracking-wider px-4 h-10 rounded-lg flex items-center 
//             gap-1.5 transition-all shadow-sm"
//           >
//             <Download className="h-4 w-4" />
//             <span>Export PDF</span>
//           </Button>

//           <Button
//             onClick={() => router.push(`/quality-assurance/addQA`)}
//             className="bg-stone-900 hover:bg-stone-800 text-white font-bold 
//             text-xs uppercase tracking-wider px-4 h-10 rounded-lg flex items-center 
//             gap-1.5 transition-all shadow-sm"
//           >
//             <Plus className="h-4 w-4 stroke-3" />
//             <span>Add QA Entry</span>
//           </Button>
//         </div>
//       </div>

//       {/* --- Premium Charcoal/Black Embedded Matrix Container --- */}
//       <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl">
//         <table className="w-full text-sm text-left text-zinc-300">
//           <thead className="text-xs text-zinc-400 uppercase bg-zinc-900/80 border-b border-zinc-800 tracking-wider">
//             <tr>
//               <th className="px-5 py-3">RAG</th>
//                <th className="px-5 py-3">Issue</th>
//                <th className="px-5 py-3">What are we doing about it</th>
//                <th className="px-5 py-3">Owner</th>
//                <th className="px-5 py-3">Target Date</th>
//                <th className="px-5 py-3">Evidence</th>
//                <th className="px-5 py-3 text-center">Actions</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-zinc-900">
//             {issues.length === 0 ? (
//               <tr>
//                 <td colSpan="7" className="text-center py-12 text-zinc-500 italic bg-zinc-950/50">
//                   No quality assurance entries logged yet.
//                 </td>
//               </tr>
//             ) : (
//               issues.map((item) => (
//                 <tr key={item.id} className="hover:bg-zinc-900/40 transition-colors duration-150">
//                   <td className="px-5 py-5 align-top whitespace-nowrap">{getRagBadge(item.rag_status)}</td>
//                   <td className="px-5 py-5 align-top font-medium text-white whitespace-pre-wrap max-w-xs leading-relaxed">{item.issue}</td>
//                   <td className="px-5 py-5 align-top text-zinc-400 whitespace-pre-wrap max-w-sm leading-relaxed">{item.action_plan}</td>
//                   <td className="px-5 py-5 align-top font-medium text-zinc-300">{item.owner}</td>
//                   <td className="px-5 py-5 align-top text-rose-400 font-semibold whitespace-nowrap tracking-wide">{item.target_date}</td>
                  
//                   {/* --- Styled Fine Evidence Micro-Badges --- */}
//                   <td className="px-5 py-5 align-top">
//                     {item.evidence_urls?.length > 0 ? (
//                       <div className="flex flex-wrap gap-1.5 max-w-[200px]">
//                         {item.evidence_urls.map((path, index) => {
//                           const { data } = supabase.storage.from('qaEvidence-attachments').getPublicUrl(path);
//                           return (
//                             <button
//                               key={index}
//                               onClick={() => openDocument(data.publicUrl)}
//                               className="inline-flex items-center gap-1 text-[11px] font-medium bg-zinc-900 text-zinc-300 border border-zinc-800 rounded px-2 py-1 hover:bg-zinc-800 hover:text-white transition group shrink-0"
//                             >
//                               <FileText className="w-3 h-3 text-zinc-500 group-hover:text-zinc-400" />
//                               <span>Proof {index + 1}</span>
//                               <Eye className="w-2.5 h-2.5 ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
//                             </button>
//                           );
//                         })}
//                       </div>
//                     ) : (
//                       <span className="text-xs text-zinc-600 italic whitespace-nowrap flex items-center gap-1">
//                         <EyeOff className="w-3 h-3" /> No Proof Attached
//                       </span>
//                     )}
//                   </td>

//                   <td className="px-5 py-5 align-top">
//                     <div className="flex items-center justify-center gap-2">
//                       <Button
//                         variant="outline"
//                         size="icon"
//                         title="Edit entry"
//                         onClick={() => router.push(`/quality-assurance/${item.id}/editQA`)}
//                         className="h-8 w-8 text-zinc-400 border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:text-white transition"
//                       >
//                         <Edit className="h-3.5 w-3.5" />
//                       </Button>

//                       <Button
//                         variant="outline"
//                         size="icon"
//                         title="Delete entry"
//                         onClick={() => openDeleteModal(item.id, item.evidence_urls)}
//                         className="h-8 w-8 text-stone-600 border-stone-300 bg-[#f4efe6] hover:bg-red-600 hover:text-white hover:border-red-600 transition shadow-xs"
//                       >
//                         <Trash2 className="h-3.5 w-3.5" />
//                       </Button>
//                     </div>
//                   </td>
//                 </tr>
//               ))
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* ======================= CRITICAL DELETE MODAL ======================= */}
//       {deleteModal.isOpen && (
//         <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
//           <div className="bg-[#fbfaf7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-stone-300/80 animate-in fade-in zoom-in-95 duration-150">
//             <div className="p-6">
//               <div className="flex items-center gap-3 text-red-700 mb-3">
//                 <div className="p-2 bg-red-50 rounded-lg border border-red-200">
//                   <AlertTriangle className="w-5 h-5" />
//                 </div>
//                 <h3 className="text-lg font-bold text-stone-950">Critical Action Required</h3>
//               </div>
              
//               <p className="text-sm text-stone-600 mb-4 leading-relaxed">
//                 This action permanently purges this audit record along with all hosted file evidence from storage buckets. This cannot be undone.
//               </p>
              
//               <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
//                 Type <span className="text-red-700 font-black px-1.5 py-0.5 bg-red-50 border border-red-200 rounded">DELETE</span> to authorize:
//               </label>
              
//               <input
//                 type="text"
//                 autoFocus
//                 placeholder="DELETE"
//                 value={deleteConfirmationText}
//                 onChange={(e) => setDeleteConfirmationText(e.target.value)}
//                 className="w-full p-2.5 bg-[#f4efe6] border border-stone-300 rounded-lg text-sm tracking-widest uppercase font-mono font-bold text-stone-900 focus:ring-1 focus:ring-stone-900 focus:outline-none mb-6"
//               />

//               <div className="flex items-center gap-3">
//                 <Button
//                   type="button"
//                   variant="outline"
//                   onClick={closeDeleteModal}
//                   disabled={isDeleting}
//                   className="flex-1 text-stone-700 border-stone-300 bg-[#f4efe6] hover:bg-stone-200 h-10 text-sm font-medium"
//                 >
//                   Cancel
//                 </Button>
//                 <Button
//                   type="button"
//                   onClick={handleSecureDelete}
//                   disabled={deleteConfirmationText !== "DELETE" || isDeleting}
//                   className="flex-1 bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 h-10 text-sm font-medium flex items-center justify-center gap-2 shadow-sm"
//                 >
//                   {isDeleting ? (
//                     <>
//                       <Loader2 className="w-4 h-4 animate-spin" />
//                       Purging...
//                     </>
//                   ) : (
//                     "Confirm Purge"
//                   )}
//                 </Button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}


//     {/* ======================= DOCUMENT PREVIEW MODAL FRAME ======================= */}
//     {previewCtx.url && (
//         <div 
//           className="fixed inset-0 z-40 bg-[#111b21] backdrop-blur-sm flex items-center justify-center" 
//           onClick={closePreview}
//         >
//           <div 
//             className="relative w-full h-full bg-[#202c33] rounded-xl overflow-hidden shadow-2xl" 
//             onClick={(e) => e.stopPropagation()}
//           >
//             {/* Header */}
//             <div className="h-14 px-5 border-b flex items-center justify-between bg-dark-50 text-white">
//               <h3 className="font-semibold text-sm text-white/80 uppercase tracking-wide">
//                 Evidence Context Preview
//               </h3>
//               <div className="flex items-center gap-2">
//                 <button 
//                   onClick={closePreview} 
//                   className="h-10 w-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white text-lg font-bold transition-colors"
//                 >
//                   ✕
//                 </button>
//               </div>
//             </div>

//             {/* Body Container */}
//             <div className="relative h-[calc(100vh-56px)] bg-zinc-100">
//               {isIframeLoading && (
//                 <div className="absolute inset-0 z-20 bg-white/80 flex flex-col items-center justify-center gap-4">
//                   <Loader2 className="w-10 h-10 animate-spin text-black" />
//                   <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
//                     Fetching Document Source...
//                   </p>
//                 </div>
//               )}
//               <iframe 
//                 src={previewCtx.url} 
//                 title="Document Preview" 
//                 className="w-full h-full border-0" 
//                 onLoad={() => setIsIframeLoading(false)}
//               />
//             </div>
//           </div>
//         </div>
//       )}
//     </div>

//   );
// }



'use client';
import { useEffect, useState } from 'react';
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Edit, Trash2, Plus, Loader2, FileText, AlertTriangle, Eye, EyeOff, Download
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function ViewQAPage() {
  const router = useRouter();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- Document Preview States ---
  const [previewCtx, setPreviewCtx] = useState({ isOpen: false, url: "" });
  const [isIframeLoading, setIsIframeLoading] = useState(false);

  // --- Secure Delete Modal States ---
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, targetId: null, targetFilePaths: [] });
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchIssues = async () => {
    const { data, error } = await supabase
      .from('qa_issues')
      .select('*')
      .order('target_date', { ascending: true });
    if (!error) setIssues(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  // --- Inline Edit Change Handler ---
  const handleInlineUpdate = async (id, fieldName, updatedValue) => {
    try {
      const { error } = await supabase
        .from('qa_issues')
        .update({ [fieldName]: updatedValue })
        .eq('id', id);

      if (error) throw error;

      // Update local state matrix dynamically without triggering a heavy layout re-fetch
      setIssues(prev => 
        prev.map(item => item.id === id ? { ...item, [fieldName]: updatedValue } : item)
      );
      toast.success("Audit property updated successfully.");
    } catch (error) {
      toast.error("Failed to update field entry: " + error.message);
    }
  };

  const openDeleteModal = (id, filePaths) => {
    setDeleteModal({ isOpen: true, targetId: id, targetFilePaths: filePaths || [] });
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
      if (deleteModal.targetFilePaths && deleteModal.targetFilePaths.length > 0) {
        await supabase.storage.from('qaEvidence-attachments').remove(deleteModal.targetFilePaths);
      }

      const { error } = await supabase.from('qa_issues').delete().eq('id', deleteModal.targetId);
      if (error) throw error;

      toast.success("Audit entry permanently purged.");
      await fetchIssues();
      closeDeleteModal();
    } catch (error) {
      toast.error('Error purging item: ' + error.message);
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

      // Core Corporate Brand Headers
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(24, 24, 27);
      doc.text("Kenley Group", 14, 18);

      doc.setFont("helvetica", "italic");
      doc.setFontSize(11);
      doc.setTextColor(115, 115, 115);
      doc.text("HOMES WITH A HEARTBEAT", 14, 24);

      // Section Context Lines
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(63, 63, 70);
      doc.text("Audit-Grade QA Framework Matrix", 14, 34);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(163, 163, 163);
      doc.text(`Generated: ${new Date().toLocaleDateString()} | Metrics Tracked: ${issues.length}`, 14, 39);

      // Table mapping configuration
    //   const tableHeaders = [["RAG", "Issue Description", "Action Plan / Mitigation Strategy", "Owner", "Target Date", "Proofs attached"]];
      const tableHeaders = [["RAG", "Issue Description", "Action Plan / Mitigation Strategy", "Owner", "Target Date"]];
      const tableRows = issues.map((item) => [
        item.rag_status ? item.rag_status.toUpperCase() : "N/A",
        item.issue || "",
        item.action_plan || "",
        item.owner || "",
        item.target_date || "",
        // item.evidence_urls?.length ? `${item.evidence_urls.length} files attached` : "No proof"
      ]);

      autoTable(doc, {
        head: tableHeaders,
        body: tableRows,
        startY: 44,
        theme: "striped",
        headStyles: {
          fillColor: [24, 24, 27],
          textColor: [244, 244, 245],
          fontSize: 9,
          fontStyle: "bold",
        },
        bodyStyles: {
          fontSize: 9,
          textColor: [63, 63, 70],
        },
        columnStyles: {
          0: { fontStyle: "bold", width: 20 },
          1: { cellWidth: 70 },
          2: { cellWidth: 90 },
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
        }
      });

      doc.save(`KenleyGroup-QA-Audit-Export-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success("Audit ledger downloaded successfully.");
    } catch (err) {
      toast.error("Failed to generate PDF snapshot: " + err.message);
    }
  };

  const getRagBadge = (status) => {
    const styles = {
      Red: 'bg-red-950/40 text-red-400 border border-red-900/50',
      Amber: 'bg-amber-950/40 text-amber-400 border border-amber-900/50',
      Green: 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50',
    };
    return <span className={`px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide uppercase ${styles[status]}`}>{status}</span>;
  };

  if (loading) {
    return (
      <div className="text-center mt-20 text-zinc-400 flex items-center justify-center gap-2">
        <Loader2 className="animate-spin w-5 h-5 text-white" /> Reading Audit Framework...
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-black tracking-tight">
            Audit-Grade QA Framework
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Manage continuous quality metrics and verification evidence assets.</p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={exportToPDF}
            disabled={issues.length === 0}
            className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold 
            text-xs uppercase tracking-wider px-4 h-10 rounded-lg flex items-center 
            gap-1.5 transition-all shadow-md"
          >
            <Download className="h-4 w-4" />
            <span>Export PDF</span>
          </Button>

          <Button
            onClick={() => router.push(`/quality-assurance/addQA`)}
            className="bg-white hover:bg-zinc-200 text-black font-bold 
            text-xs uppercase tracking-wider px-4 h-10 rounded-lg flex items-center 
            gap-1.5 transition-all shadow-md"
          >
            <Plus className="h-4 w-4 stroke-3" />
            <span>Add QA Entry</span>
          </Button>
        </div>
      </div>

      {/* --- Premium Charcoal/Black Embedded Matrix Container --- */}
      <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 shadow-2xl">
        <table className="w-full text-sm text-left text-zinc-300">
          <thead className="text-xs text-zinc-400 uppercase bg-zinc-900/80 border-b border-zinc-800 tracking-wider">
            <tr>
              <th className="px-5 py-3">RAG</th>
              <th className="px-5 py-3">Issue</th>
              <th className="px-5 py-3">What are we doing about it</th>
              <th className="px-5 py-3">Owner</th>
              <th className="px-5 py-3">Target Date</th>
              <th className="px-5 py-3">Evidence</th>
              <th className="px-5 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {issues.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-12 text-zinc-500 italic bg-zinc-950/50">
                  No quality assurance entries logged yet.
                </td>
              </tr>
            ) : (
              issues.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-900/40 transition-colors duration-150">
                  <td className="px-5 py-5 align-top whitespace-nowrap">{getRagBadge(item.rag_status)}</td>
                  
                  {/* Inline Editable Fields */}
                  <td className="px-5 py-4 align-top max-w-xs">
                    <textarea
                      defaultValue={item.issue}
                      onBlur={(e) => handleInlineUpdate(item.id, 'issue', e.target.value)}
                      className="w-full bg-transparent text-white font-medium focus:bg-zinc-900/80 focus:ring-1 focus:ring-zinc-700 focus:outline-none p-1.5 rounded transition text-sm resize-y leading-relaxed"
                      rows={2}
                    />
                  </td>
                  <td className="px-5 py-4 align-top max-w-sm">
                    <textarea
                      defaultValue={item.action_plan}
                      onBlur={(e) => handleInlineUpdate(item.id, 'action_plan', e.target.value)}
                      className="w-full bg-transparent text-zinc-400 focus:bg-zinc-900/80 focus:ring-1 focus:ring-zinc-700 focus:outline-none p-1.5 rounded transition text-sm resize-y leading-relaxed"
                      rows={2}
                    />
                  </td>
                  {/* <td className="px-5 py-4 align-top">
                    <input
                      type="text"
                      defaultValue={item.owner}
                      onBlur={(e) => handleInlineUpdate(item.id, 'owner', e.target.value)}
                      className="w-full bg-transparent text-zinc-300 font-medium focus:bg-zinc-900/80 focus:ring-1 focus:ring-zinc-700 focus:outline-none p-1.5 rounded transition text-sm"
                    />
                  </td> */}

                  <td className="px-5 py-5 align-top font-medium text-zinc-300">{item.owner}</td>
                  <td className="px-5 py-4 align-top whitespace-nowrap">
                    <input
                      type="date"
                      defaultValue={item.target_date}
                      onBlur={(e) => handleInlineUpdate(item.id, 'target_date', e.target.value)}
                      className="bg-transparent text-rose-400 font-semibold focus:bg-zinc-900/80 focus:ring-1 focus:ring-zinc-700 focus:outline-none p-1.5 rounded transition text-sm uppercase tracking-wide cursor-pointer"
                    />
                  </td>
                  
                  {/* --- Styled Fine Evidence Micro-Badges --- */}
                  <td className="px-5 py-5 align-top">
                    {item.evidence_urls?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                        {item.evidence_urls.map((path, index) => {
                          const { data } = supabase.storage.from('qaEvidence-attachments').getPublicUrl(path);
                          return (
                            <button
                              key={index}
                              onClick={() => openDocument(data.publicUrl)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium bg-zinc-900 text-zinc-300 border border-zinc-800 rounded px-2 py-1 hover:bg-zinc-800 hover:text-white transition group shrink-0"
                            >
                              <FileText className="w-3 h-3 text-zinc-500 group-hover:text-zinc-400" />
                              <span>Proof {index + 1}</span>
                              <Eye className="w-2.5 h-2.5 ml-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-600 italic whitespace-nowrap flex items-center gap-1">
                        <EyeOff className="w-3 h-3" /> No Proof Attached
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-5 align-top">
                    <div className="flex items-center justify-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        title="Edit entry"
                        onClick={() => router.push(`/quality-assurance/${item.id}/editQA`)}
                        className="h-8 w-8 text-zinc-400 border-zinc-800 bg-zinc-900 hover:bg-zinc-800 hover:text-white transition"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        variant="outline"
                        size="icon"
                        title="Delete entry"
                        onClick={() => openDeleteModal(item.id, item.evidence_urls)}
                        className="h-8 w-8 text-zinc-400 border-zinc-800 bg-zinc-900 hover:bg-red-950/60 hover:text-red-400 hover:border-red-900/50 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ======================= CRITICAL DELETE MODAL ======================= */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-zinc-800 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6">
              <div className="flex items-center gap-3 text-red-400 mb-3">
                <div className="p-2 bg-red-950/50 rounded-lg border border-red-900/50">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">Critical Action Required</h3>
              </div>
              
              <p className="text-sm text-zinc-400 mb-4 leading-relaxed">
                This action permanently purges this audit record along with all hosted file evidence from storage buckets. This cannot be undone.
              </p>
              
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
                Type <span className="text-red-400 font-black px-1.5 py-0.5 bg-red-950/60 border border-red-900/40 rounded">DELETE</span> to authorize:
              </label>
              
              <input
                type="text"
                autoFocus
                placeholder="DELETE"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                className="w-full p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-sm tracking-widest uppercase font-mono font-bold text-white focus:ring-1 focus:ring-red-500 focus:outline-none mb-6"
              />

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                  className="flex-1 text-zinc-300 border-zinc-800 bg-zinc-900 hover:bg-zinc-800 h-10 text-sm font-medium"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={handleSecureDelete}
                  disabled={deleteConfirmationText.trim().toUpperCase() !== "DELETE" || isDeleting}
                  className="flex-1 bg-red-600 text-white hover:bg-red-700 disabled:opacity-40 h-10 text-sm font-medium flex items-center justify-center gap-2 shadow-sm"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Purging...
                    </>
                  ) : (
                    "Confirm Purge"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================= DOCUMENT PREVIEW MODAL FRAME ======================= */}
      {previewCtx.url && (
        <div 
          className="fixed inset-0 z-40 bg-[#111b21] backdrop-blur-sm flex items-center justify-center" 
          onClick={closePreview}
        >
          <div 
            className="relative w-full h-full bg-[#202c33] rounded-xl overflow-hidden shadow-2xl" 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="h-14 px-5 border-b flex items-center justify-between bg-dark-50 text-white">
              <h3 className="font-semibold text-sm text-white/80 uppercase tracking-wide">
                Evidence Context Preview
              </h3>
              <div className="flex items-center gap-2">
                <button 
                  onClick={closePreview} 
                  className="h-10 w-10 rounded-full hover:bg-white/10 flex items-center justify-center text-white text-lg font-bold transition-colors"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Body Container */}
            <div className="relative h-[calc(100vh-56px)] bg-zinc-100">
              {isIframeLoading && (
                <div className="absolute inset-0 z-20 bg-white/80 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-10 h-10 animate-spin text-black" />
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
                    Fetching Document Source...
                  </p>
                </div>
              )}
              <iframe 
                src={previewCtx.url} 
                title="Document Preview" 
                className="w-full h-full border-0" 
                onLoad={() => setIsIframeLoading(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}