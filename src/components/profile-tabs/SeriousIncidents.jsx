"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { 
  Edit, Trash2, FileText, MessageSquare, Copy, Check, Plus 
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const SeriousIncidentsList = ({ setSelectedLog }) => {
  const router = useRouter();
  const { id } = useParams(); // Resident / Service User ID

  const [incidentLogs, setIncidentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("desc");
  const [copiedId, setCopiedId] = useState(null);
  
  // States for handling custom confirmation modal
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [logToDelete, setLogToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchSeriousIncidents();
    }
  }, [id]);

  const fetchSeriousIncidents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("serious_incidents")
        .select("*")
        .eq("service_user_id", id);

      if (error) throw error;
      setIncidentLogs(data || []);
    } catch (err) {
      console.error("Error fetching serious incidents:", err);
      toast.error("Could not fetch incident logs.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const sortedLogs = [...incidentLogs].sort((a, b) => {
    const dateA = new Date(a.incident_date || 0);
    const dateB = new Date(b.incident_date || 0);
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  const handleCopy = async (log) => {
    try {
      await navigator.clipboard.writeText(log.notes || "");
      setCopiedId(log.id);
      toast.success("Incident notes copied to clipboard");
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      toast.error("Failed to copy text");
    }
  };

  // Trigger modal display instead of immediate window execution
  const openDeleteConfirmation = (log) => {
    setLogToDelete(log);
    setIsAlertOpen(true);
  };

  const handleDeleteLog = async () => {
    if (!logToDelete) return;
    
    setIsDeleting(true);
    try {
      // 1. Delete associated files from the storage bucket first if they exist
      if (logToDelete.attachments && logToDelete.attachments.length > 0) {
        const pathsToDelete = logToDelete.attachments
          .filter((file) => file.path)
          .map((file) => file.path);

        if (pathsToDelete.length > 0) {
          const { error: storageError } = await supabase.storage
            .from("incident_documents")
            .remove(pathsToDelete);

          if (storageError) {
            console.error("Storage cleanup warning:", storageError);
          }
        }
      }

      // 2. Delete the record row from the database table
      const { error } = await supabase
        .from("serious_incidents")
        .delete()
        .eq("id", logToDelete.id);

      if (error) throw error;

      toast.success("Incident log and attachments deleted");
      setIncidentLogs((prev) => prev.filter((item) => item.id !== logToDelete.id));
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Could not delete incident log");
    } finally {
      setIsDeleting(false);
      setIsAlertOpen(false);
      setLogToDelete(null);
    }
  };

  const openDocument = (url) => {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  if (loading) {
    return (
      <Card className="w-full bg-white border border-[#e1dbd2] rounded-xl shadow-sm">
        <CardContent className="text-center py-12 text-muted-foreground italic text-sm">
          Loading serious incident records...
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="w-full bg-white border border-[#e1dbd2] rounded-xl shadow-sm mt-20 sm:mt-16">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-bold text-black">Serious Incident Logs</CardTitle>
          <Button
            onClick={() => router?.push(`/service-users/${id}/addIncident`)}
            className="bg-black hover:bg-gray-800 text-white font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Add Incident</span>
          </Button>
        </CardHeader>
        <CardContent className="pt-2 px-2 sm:px-6">
          {sortedLogs?.length > 0 ? (
            <div className="flex flex-col w-full">
              
              {/* Desktop view scrollbar synchronizer wrapper */}
              <div className="w-full overflow-x-auto hidden min-[701px]:block mb-1 custom-scrollbar">
                <div className="min-[701px]:w-337.5 h-px" />
              </div>

              {/* Desktop Table View (Hidden below 701px screen width) */}
              <div className="w-full overflow-x-auto border border-[#e1dbd2] rounded-xl bg-white shadow-sm custom-scrollbar hidden min-[701px]:block">
                <table className="w-full min-w-full text-left text-sm border-collapse table-fixed min-[701px]:min-w-337.5">
                  <thead>
                    <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-16">Edit</th>
                      <th
                        className="py-4 px-4 cursor-pointer hover:bg-[#ece6de] transition-colors border-r border-[#e1dbd2] w-36"
                        onClick={toggleSortOrder}
                      >
                        <div className="flex flex-col items-start leading-tight">
                          <span className="flex items-center gap-1 font-semibold">
                            Incident Date {sortOrder === "asc" ? "↑" : "↓"}
                          </span>
                          <span className="text-[8px] opacity-50">
                            ({sortOrder === "asc" ? "Oldest" : "Newest"})
                          </span>
                        </div>
                      </th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] min-w-75">Incident Details</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-36">Attachments</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-24">Copy</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-36">Logged By</th>
                      <th className="py-4 px-4 text-right w-20">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e1dbd2]">
                    {sortedLogs.map((log) => (
                      <tr
                        key={log.id}
                        className="hover:bg-[#fdfbf9] transition-colors group cursor-pointer"
                        onClick={() => setSelectedLog && setSelectedLog(log)}
                      >
                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-black hover:bg-[#ece6de]"
                            onClick={() => router?.push(`/service-users/${log.service_user_id}/editIncident/${log.id}`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </td>

                        <td className="py-4 px-4 whitespace-nowrap font-bold text-black border-r border-[#e1dbd2]">
                          {log.incident_date ? new Date(log.incident_date).toLocaleDateString("en-GB") : "N/A"}
                        </td>

                        <td className="py-4 px-4 text-xs text-gray-600 border-r border-[#e1dbd2] wrap-break-word" title={log.notes}>
                          <div className="line-clamp-3 overflow-hidden text-ellipsis">{log.notes}</div>
                        </td>

                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          {log.attachments && log.attachments.length > 0 ? (
                            <div className="flex flex-col gap-1 max-w-full">
                              {log.attachments.map((file, fileIdx) => (
                                <div
                                  key={fileIdx}
                                  onClick={() => openDocument(file.url)}
                                  className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit cursor-pointer hover:bg-black hover:text-white transition-colors truncate max-w-full"
                                  title={file.name}
                                >
                                  <FileText className="w-3 h-3 flex-shrink-0" /> 
                                  <span className="truncate max-w-[80px]">{file.name || "View"}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">None</span>
                          )}
                        </td>

                        <td className="py-4 px-4 border-r border-[#e1dbd2] relative whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`h-8 px-2 transition-all ${copiedId === log.id ? "text-black bg-green-50" : "text-black hover:bg-[#ece6de]"}`}
                            onClick={() => handleCopy(log)}
                          >
                            {copiedId === log.id ? (
                              <>
                                <Check className="h-3 w-3 mr-1" />
                                <span className="text-[10px]">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3 mr-1" />
                                <span className="text-[10px]">Copy</span>
                              </>
                            )}
                          </Button>
                        </td>

                        <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2] whitespace-nowrap">
                          {log.support_worker_name || "System"}
                        </td>

                        <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:bg-red-50"
                            onClick={() => openDeleteConfirmation(log)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Grid View (Visible below 701px screen width) */}
              <div className="grid grid-cols-1 gap-4 min-[701px]:hidden">
                {sortedLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-white border border-[#e1dbd2] rounded-xl p-4 shadow-sm space-y-3 hover:border-black transition-colors cursor-pointer"
                    onClick={() => setSelectedLog && setSelectedLog(log)}
                  >
                    <div className="flex justify-between items-start border-b border-gray-100 pb-2">
                      <div>
                        <span className="text-xs font-black text-black block">
                          {log.incident_date ? new Date(log.incident_date).toLocaleDateString("en-GB") : "N/A"}
                        </span>
                        <span className="text-[11px] text-gray-500 font-medium mt-0.5 block">
                          By: {log.support_worker_name || "N/A"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 text-black border-[#e1dbd2]"
                          onClick={() => router?.push(`/service-users/${log.service_user_id}/editIncident/${log.id}`)}
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 text-red-600 border-[#e1dbd2] hover:bg-red-50"
                          onClick={() => openDeleteConfirmation(log)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="text-xs text-gray-700 line-clamp-3 leading-relaxed wrap-break-word">
                      {log.notes}
                    </div>

                    <div className="flex items-center justify-between border-t border-gray-100 pt-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex flex-wrap items-center gap-2 max-w-[65%]">
                        {log.attachments && log.attachments.length > 0 ? (
                          log.attachments.map((file, fileIdx) => (
                            <button
                              key={fileIdx}
                              onClick={() => openDocument(file.url)}
                              className="flex items-center gap-1 text-[10px] font-black text-black uppercase bg-[#ece6de] px-2 py-1 rounded hover:bg-black hover:text-white transition-colors truncate max-w-full"
                            >
                              <FileText className="w-3 h-3 shrink-0" />
                              <span className="truncate max-w-17.5">{file.name || "Doc"}</span>
                            </button>
                          ))
                        ) : (
                          <span className="text-[10px] text-gray-400 italic">No Attachments</span>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-7 px-2 border border-[#e1dbd2] rounded ${copiedId === log.id ? "text-green-700 bg-green-50 border-green-200" : "text-black bg-white"}`}
                          onClick={() => handleCopy(log)}
                        >
                          {copiedId === log.id ? (
                            <><Check className="h-3 w-3 mr-1" /><span className="text-[10px]">Copied</span></>
                          ) : (
                            <><Copy className="h-3 w-3 mr-1" /><span className="text-[10px]">Copy</span></>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground italic text-sm">
              No serious incident logs found for this resident.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Render Alert Dialog Modal safely outside the structural tables */}
      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent className="bg-white rounded-xl border border-[#e1dbd2]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-black font-bold">Delete Serious Incident Log?</AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-gray-600 leading-relaxed">
              This action is permanent. This log and all files uploaded to its 
              attachments bucket will be destroyed instantly.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel 
              disabled={isDeleting} 
              className="rounded-lg border-[#e1dbd2] hover:bg-gray-50 text-black text-xs font-semibold"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault(); // Control closure sequence manually while executing async actions
                handleDeleteLog();
              }}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg"
            >
              {isDeleting ? "Deleting..." : "Delete Permanently"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default SeriousIncidentsList;