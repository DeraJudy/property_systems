"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { 
  Edit, Trash2, FileText, Copy, Check, Plus 
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const CorrespondenceTab = ({ setSelectedLog }) => {
  const router = useRouter();
  const { id } = useParams(); // Resident / Service User ID

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("desc");
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (id) {
      fetchCorrespondence();
    }
  }, [id]);

  const fetchCorrespondence = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("correspondence")
        .select("*")
        .eq("service_user_id", id);

      if (error) throw error;
      setLogs(data || []);
    } catch (err) {
      console.error("Error fetching correspondence:", err);
      toast.error("Could not fetch correspondence logs.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const sortedLogs = [...logs].sort((a, b) => {
    const dateA = new Date(a.correspondence_date || 0);
    const dateB = new Date(b.correspondence_date || 0);
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  const handleCopy = async (log) => {
    try {
      await navigator.clipboard.writeText(log.notes || "");
      setCopiedId(log.id);
      toast.success("Notes copied to clipboard");
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      toast.error("Failed to copy text");
    }
  };

  const handleDeleteLog = async (log) => {
    const confirmationInput = window.prompt(
      "Warning: This will permanently remove this correspondence record and all attachments.\n\nType 'DELETE' below to confirm:"
    );

    if (confirmationInput !== "DELETE") {
      if (confirmationInput !== null) {
        toast.error("Deletion canceled. Confirmation text must match 'DELETE'.");
      }
      return;
    }

    try {
      if (log.attachments && log.attachments.length > 0) {
        const pathsToDelete = log.attachments
          .filter((file) => file.path)
          .map((file) => file.path);

        if (pathsToDelete.length > 0) {
          const { error: storageError } = await supabase.storage
            .from("correspondence_documents")
            .remove(pathsToDelete);

          if (storageError) console.error("Storage warning:", storageError);
        }
      }

      const { error } = await supabase
        .from("correspondence")
        .delete()
        .eq("id", log.id);

      if (error) throw error;

      toast.success("Correspondence record deleted successfully");
      setLogs((prev) => prev.filter((item) => item.id !== log.id));
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Could not delete correspondence record");
    }
  };

  const openDocument = (url) => {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  if (loading) {
    return (
      <Card className="w-full bg-white border border-[#e1dbd2] rounded-xl shadow-sm">
        <CardContent className="text-center py-12 text-muted-foreground italic text-sm">
          Loading correspondence records...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-white border border-[#e1dbd2] rounded-xl shadow-sm mt-20 sm:mt-16">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-bold text-black">Correspondence Logs</CardTitle>
        <Button
          onClick={() => router?.push(`/service-users/${id}/addCorrespondence`)}
          className="bg-black hover:bg-gray-800 text-white font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
        >
          <Plus className="h-4 w-4 stroke-[3]" />
          <span>Add Correspondence</span>
        </Button>
      </CardHeader>
      <CardContent className="pt-2 px-2 sm:px-6">
        {sortedLogs?.length > 0 ? (
          <div className="flex flex-col w-full">
            
            {/* Desktop Table */}
            <div className="w-full overflow-x-auto border border-[#e1dbd2] rounded-xl bg-white shadow-sm hidden min-[701px]:block">
              <table className="w-full text-left text-sm border-collapse table-fixed min-w-[800px]">
                <thead>
                  <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
                    <th className="py-4 px-4 border-r border-[#e1dbd2] w-16">Edit</th>
                    <th className="py-4 px-4 cursor-pointer hover:bg-[#ece6de] border-r border-[#e1dbd2] w-36" onClick={toggleSortOrder}>
                      Date {sortOrder === "asc" ? "↑" : "↓"}
                    </th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2] min-w-[250px]">Correspondence Summary</th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2] w-36">Attachments</th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2] w-24">Copy</th>
                    <th className="py-4 px-4 border-r border-[#e1dbd2] w-36">Logged By</th>
                    <th className="py-4 px-4 text-right w-20">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1dbd2]">
                  {sortedLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#fdfbf9] transition-colors cursor-pointer" onClick={() => setSelectedLog && setSelectedLog(log)}>
                      <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="ghost" size="icon" className="h-8 w-8 text-black hover:bg-[#ece6de]"
                          onClick={() => router?.push(`/service-users/${id}/editCorrespondence/${log.id}`)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </td>
                      <td className="py-4 px-4 font-bold text-black border-r border-[#e1dbd2]">
                        {log.correspondence_date ? new Date(log.correspondence_date).toLocaleDateString("en-GB") : "N/A"}
                      </td>
                      <td className="py-4 px-4 text-xs text-gray-600 border-r border-[#e1dbd2] truncate">
                        <div className="line-clamp-3">{log.notes}</div>
                      </td>
                      <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                        {log.attachments?.length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {log.attachments.map((f, i) => (
                              <div key={i} onClick={() => openDocument(f.url)} className="flex items-center gap-1 text-[10px] font-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit hover:bg-black hover:text-white transition-colors max-w-full truncate">
                                <FileText className="w-3 h-3 flex-shrink-0" />
                                <span className="truncate max-w-[80px]">{f.name}</span>
                              </div>
                            ))}
                          </div>
                        ) : <span className="text-[10px] text-gray-400 italic">None</span>}
                      </td>
                      <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleCopy(log)}>
                          {copiedId === log.id ? <><Check className="h-3 w-3 mr-1" />Done</> : <><Copy className="h-3 w-3 mr-1" />Copy</>}
                        </Button>
                      </td>
                      <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2] whitespace-nowrap">
                        {log.support_worker_name || "System"}
                      </td>
                      <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={() => handleDeleteLog(log)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-4 min-[701px]:hidden">
              {sortedLogs.map((log) => (
                <div key={log.id} className="bg-white border border-[#e1dbd2] rounded-xl p-4 shadow-sm space-y-3" onClick={() => setSelectedLog && setSelectedLog(log)}>
                  <div className="flex justify-between items-start border-b pb-2" onClick={(e) => e.stopPropagation()}>
                    <div>
                      <span className="text-xs font-black block">{log.correspondence_date ? new Date(log.correspondence_date).toLocaleDateString() : "N/A"}</span>
                      <span className="text-[11px] text-gray-500">By: {log.support_worker_name || "N/A"}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <Button variant="outline" size="icon" className="h-8 w-8 text-black" onClick={() => router?.push(`/service-users/${id}/editCorrespondence/${log.id}`)}><Edit className="h-3.5 w-3.5" /></Button>
                      <Button variant="outline" size="icon" className="h-8 w-8 text-red-600" onClick={() => handleDeleteLog(log)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                  <div className="text-xs text-gray-700 line-clamp-3">{log.notes}</div>
                </div>
              ))}
            </div>

          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground italic text-sm">
            No correspondence logs found.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CorrespondenceTab;