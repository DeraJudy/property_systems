"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { 
  Edit, Trash2, FileText, Copy, Check, Plus, Mic, AlertTriangle, Loader2, ClipboardList
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const MyVoiceTab = () => {
  const router = useRouter();
  const { id } = useParams(); // Resident / Service User ID

  const [voice, setVoice] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState("desc");
  const [selectedVoice, setSelectedVoice] = useState(null);
  
  const [copiedId, setCopiedId] = useState(null);

  // Modal Deletion States
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [voiceToDestroy, setVoiceToDestroy] = useState(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchMyVoiceLogs();
    }
  }, [id]);

  const fetchMyVoiceLogs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("my_voice")
        .select("*")
        .eq("service_user_id", id);

      if (error) throw error;
      setVoice(data || []);
    } catch (err) {
      console.error("Error fetching My Voice logs:", err);
      toast.error("Could not fetch My Voice logs.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const sortedVoices = [...voice].sort((a, b) => {
    const dateA = new Date(a.my_voice_date || 0);
    const dateB = new Date(b.my_voice_date || 0);
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  const handleCopy = async (voice) => {
    try {
      await navigator.clipboard.writeText(`${voice.you_said} ${voice.we_did} ${voice.other_notes || ""}`);
      setCopiedId(voice.id);
      toast.success("Notes copied to clipboard");
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      toast.error("Failed to copy text");
    }
  };

  const openDeleteModal = (voice) => {
    setVoiceToDestroy(voice);
    setDeleteConfirmation("");
    setIsDeleteOpen(true);
  };

  const handleExecuteDelete = async () => {
    if (deleteConfirmation !== "DELETE") {
      toast.error("Confirmation text must match 'DELETE' exactly.");
      return;
    }

    setDeleting(true);
    try {
      // 1. Storage bucket document purging
      if (voiceToDestroy.attachments && voiceToDestroy.attachments.length > 0) {
        const pathsToDelete = voiceToDestroy.attachments
          .filter((file) => file.path)
          .map((file) => file.path);

        if (pathsToDelete.length > 0) {
          const { error: storageError } = await supabase.storage
            .from("my_voice_documents")
            .remove(pathsToDelete);

          if (storageError) console.error("Storage cleanup warning:", storageError);
        }
      }

      // 2. Clear row payload
      const { error } = await supabase
        .from("my_voice")
        .delete()
        .eq("id", voiceToDestroy.id);

      if (error) throw error;

      toast.success("My Voice record deleted successfully");
      setVoice((prev) => prev.filter((item) => item.id !== voiceToDestroy.id));
      setIsDeleteOpen(false);
      setVoiceToDestroy(null);
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Could not complete record deletion");
    } finally {
      setDeleting(false);
    }
  };

  const openDocument = (url) => {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  if (loading) {
    return (
      <Card className="w-full bg-white border border-[#e1dbd2] rounded-xl shadow-sm">
        <CardContent className="text-center py-12 text-muted-foreground italic text-sm">
          Loading My Voice logs...
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="w-full bg-white border border-[#e1dbd2] rounded-xl shadow-sm mt-20 sm:mt-16">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg font-bold text-black flex items-center gap-2">
            <Mic className="w-5 h-5 text-emerald-600" />
            <span>My Voice</span>
          </CardTitle>
          <Button
            onClick={() => router.push(`/service-users/${id}/my-voice/addMyVoice`)}
            className="bg-black hover:bg-gray-800 text-white font-black text-xs uppercase tracking-wider px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Plus className="h-4 w-4 stroke-[3]" />
            <span>Add My Voice Entry</span>
          </Button>
        </CardHeader>
        <CardContent className="pt-2 px-2 sm:px-6">
          {sortedVoices?.length > 0 ? (
            <div className="flex flex-col w-full">
              
              {/* Desktop Data Grid */}
              <div className="w-full overflow-x-auto border border-[#e1dbd2] rounded-xl bg-white shadow-sm hidden min-[701px]:block">
                <table className="w-full text-left text-sm border-collapse table-fixed min-w-[800px]">
                  <thead>
                    <tr className="bg-[#f9f7f4] border-b border-[#e1dbd2] text-black uppercase text-[10px] font-black tracking-widest">
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-16">Edit</th>
                      <th className="py-4 px-4 cursor-pointer hover:bg-[#ece6de] border-r border-[#e1dbd2] w-36" onClick={toggleSortOrder}>
                        Date {sortOrder === "asc" ? "↑" : "↓"}
                      </th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] min-w-[250px]">You Said</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] min-w-[250px]">We Did</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] min-w-[250px]">How You Were Told</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-38">Status</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-38">Attachments</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-24">Copy</th>
                      <th className="py-4 px-4 border-r border-[#e1dbd2] w-36">Logged By</th>
                      <th className="py-4 px-4 text-right w-20">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e1dbd2]">
                    {sortedVoices.map((voice) => (
                      <tr key={voice.id} className="hover:bg-[#fdfbf9] transition-colors cursor-pointer" onClick={() => setSelectedVoice && setSelectedVoice(voice)}>
                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="ghost" size="icon" className="h-8 w-8 text-black hover:bg-[#ece6de]"
                            onClick={() => router.push(`/service-users/${id}/my-voice/editMyVoice/${voice.id}`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </td>
                        <td className="py-4 px-4 font-bold text-black border-r border-[#e1dbd2]">
                          {voice.my_voice_date 
                            ? new Date(voice.my_voice_date).toLocaleDateString("en-GB") 
                            : "N/A"}
                        </td>
                        <td className="py-4 px-4 text-xs text-gray-600 border-r border-[#e1dbd2]">
                          <div className="line-clamp-3 whitespace-pre-wrap">{voice.you_said}</div>
                        </td>
                        <td className="py-4 px-4 text-xs text-gray-600 border-r border-[#e1dbd2]">
                          <div className="line-clamp-3 whitespace-pre-wrap">{voice.we_did}</div>
                        </td>
                        <td className="py-4 px-4 text-xs text-gray-600 border-r border-[#e1dbd2]">
                          <div className="line-clamp-3 whitespace-pre-wrap">{voice.how_you_were_told}</div>
                        </td>
                        <td className="py-4 px-4 text-xs text-gray-600 border-r border-[#e1dbd2]">
                          <div className="line-clamp-3 whitespace-pre-wrap">
                            <Badge className="bg-black text-white text-[10px] uppercase">
                              {voice.status}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          {voice.attachments?.length > 0 ? (
                            <div className="flex flex-col gap-1">
                              {voice.attachments.map((f, i) => (
                                <div key={i} onClick={() => openDocument(f.url)} className="flex items-center gap-1 text-[10px] font-black uppercase bg-[#ece6de] px-2 py-1 rounded w-fit hover:bg-black hover:text-white transition-colors max-w-full truncate">
                                  <FileText className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate max-w-[90px]">{f.name}</span>
                                </div>
                              ))}
                            </div>
                          ) : <span className="text-[10px] text-gray-400 italic">None</span>}
                        </td>
                        <td className="py-4 px-4 border-r border-[#e1dbd2]" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="sm" className="h-8 px-2" onClick={() => handleCopy(voice)}>
                            {copiedId === voice.id ? <><Check className="h-3 w-3 mr-1" />Done</> : <><Copy className="h-3 w-3 mr-1" />Copy</>}
                          </Button>
                        </td>
                        <td className="py-4 px-4 text-black font-bold border-r border-[#e1dbd2] whitespace-nowrap">
                          {voice.support_worker_name || "System"}
                        </td>
                        <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:bg-red-50" onClick={() => openDeleteModal(voice)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Responsive Mobile Layout Cards */}
              <div className="grid grid-cols-1 gap-4 min-[701px]:hidden">
                {sortedVoices.map((voice) => (
                  <div key={voice.id} className="bg-white border border-[#e1dbd2] rounded-xl p-4 shadow-sm space-y-3" onClick={() => setSelectedVoice && setSelectedVoice(voice)}>
                    <div className="flex justify-between items-start border-b pb-2" onClick={(e) => e.stopPropagation()}>
                      <div>
                        <span className="text-xs font-black block">
                          {voice.my_voice_date ? new Date(voice.my_voice_date).toLocaleDateString("en-GB") : "N/A"}
                        </span>
                        <span className="text-[11px] text-gray-500">By: {voice.support_worker_name || "N/A"}</span>
                      </div>
                      <div className="flex gap-1.5">
                        <Button variant="outline" size="icon" className="h-8 w-8 text-black" onClick={() => router.push(`/service-users/${id}/quality/editQualityAssurance/${voice.id}`)}><Edit className="h-3.5 w-3.5" /></Button>
                        <Button variant="outline" size="icon" className="h-8 w-8 text-red-600" onClick={() => openDeleteModal(voice)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                    <div className="text-xs text-gray-700 line-clamp-3 whitespace-pre-wrap">{voice.notes}</div>
                  </div>
                ))}
              </div>

            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground italic text-sm">
              No voice records registered.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Styled Security Affirmation Delete Modal Overlay */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-[#e1dbd2] rounded-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive font-bold text-xl">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              Destructive Action Protocol
            </DialogTitle>
            <DialogDescription className="text-sm text-gray-600 pt-2">
              Warning: This completely deletes this Quality Assurance row ledger entry and clears all linked document/image storage objects permanently.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-3">
            <label className="text-xs font-black text-black uppercase tracking-wider block">
              Type <span className="underline select-none">DELETE</span> to authorize:
            </label>
            <Input
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="Type uppercase DELETE here..."
              className="border-[#e1dbd2] focus:ring-black rounded-lg text-sm font-semibold tracking-wide"
              disabled={deleting}
            />
          </div>
          <DialogFooter className="flex sm:justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsDeleteOpen(false)}
              disabled={deleting}
              className="rounded-lg text-sm font-bold"
            >
              Cancel
            </Button>
            <Button
              onClick={handleExecuteDelete}
              disabled={deleteConfirmation !== "DELETE" || deleting}
              className="bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold shadow-sm"
            >
              {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
              Confirm Purge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedVoice} onOpenChange={() => setSelectedVoice(null)}>
        <DialogContent className="sm:max-w-125 border-[#e1dbd2] rounded-xl flex flex-col max-h-[90vh]">
          <DialogHeader className="border-b border-[#f7f2e9] pb-4 shrink-0">
            <DialogTitle className="text-black flex items-center gap-2">
              <ClipboardList className="h-5 w-5" /> Voice Record Details
            </DialogTitle>
          </DialogHeader>

          {/* SCROLLABLE AREA START */}
          <div className="py-6 space-y-6 overflow-y-auto flex-1 pr-2 custom-scrollbar">
            {selectedVoice && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[10px] font-black uppercase text-gray-400">
                      Date & Time
                    </Label>
                    <p className="text-sm font-bold text-black">
                      {new Date(
                        selectedVoice.my_voice_date,
                      ).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div>
                    <Label className="text-[10px] font-black uppercase text-gray-400">
                      Support Worker
                    </Label>
                    <p className="text-sm font-bold text-black">
                      {selectedVoice.support_worker_name}
                    </p>
                  </div>
                  
                  <div>
                    <Label className="text-[10px] font-black uppercase text-gray-400">
                      Status
                    </Label>
                    <div>
                      <Badge className="bg-black text-white text-[10px] uppercase">
                        {selectedVoice.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="bg-[#fcfcfc] border border-[#e1dbd2] p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <Label className="text-[10px] font-black uppercase text-gray-400 block">
                      You Said
                    </Label>
                    <button
                        onClick={() => {
                          if (selectedVoice?.you_said) {
                          navigator.clipboard.writeText(`\n${selectedVoice.you_said}\n`);
                          toast.success("Notes copied to clipboard");
                        }
                      }}
                      className="flex items-center gap-1 text-[10px] font-black text-black 
                      transition-colors uppercase"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                  {/* Notes will wrap and expand this container, which is now scrollable */}
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {selectedVoice.you_said ||
                      "No notes provided for this session."}
                  </p>
                </div>

                <div className="bg-[#fcfcfc] border border-[#e1dbd2] p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <Label className="text-[10px] font-black uppercase text-gray-400 block">
                      We Did
                    </Label>
                    <button
                      onClick={() => {
                        if (selectedVoice?.we_did) {
                          navigator.clipboard.writeText(`\n${selectedVoice.we_did}\n`);
                          toast.success("Notes copied to clipboard");
                        }
                      }}
                      className="flex items-center gap-1 text-[10px] font-black text-black 
                      transition-colors uppercase"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                  {/* Notes will wrap and expand this container, which is now scrollable */}
                
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {selectedVoice.we_did ||
                      "No notes provided for this session."}
                  </p>
                </div>

                <div className="bg-[#fcfcfc] border border-[#e1dbd2] p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <Label className="text-[10px] font-black uppercase text-gray-400 block">
                      How You Were Told
                    </Label>
                    <button
                      onClick={() => {
                        if (selectedVoice?.how_you_were_told) {
                          navigator.clipboard.writeText(`\n${selectedVoice.how_you_were_told}\n`);
                          toast.success("Notes copied to clipboard");
                        }
                      }}
                      className="flex items-center gap-1 text-[10px] font-black text-black 
                      transition-colors uppercase"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                  {/* Notes will wrap and expand this container, which is now scrollable */}
                
                  <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {selectedVoice.how_you_were_told ||
                      "No notes provided for this session."}
                  </p>
                </div>

                {selectedVoice.file_url && (
                  <div className="flex items-center justify-between p-3 border border-black/20 bg-[#f1f8f5] rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-black" />
                      <span className="text-xs font-bold text-black">
                        Attached Record
                      </span>
                    </div>
                    <Button
                      size="sm"
                      className="bg-black hover:bg-[#fffdf6] text-white hover:text-black h-8 text-[10px] font-black"
                      onClick={() => openDocument(selectedVoice.file_url)}
                    >
                      VIEW ATTACHMENT
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
          {/* SCROLLABLE AREA END */}

          <DialogFooter className="border-t border-[#f7f2e9] pt-4 shrink-0">
            <Button
              variant="outline"
              onClick={() => setSelectedVoice(null)}
              className="w-full"
            >
              Close Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MyVoiceTab;