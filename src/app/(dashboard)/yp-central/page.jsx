'use client';

import React, { useState, useEffect } from 'react';
import { Trash2, Plus, FileText, Pencil, Play, LifeBuoy, BookOpen, Layers, Loader2, Video } from 'lucide-react';
import { toast } from 'sonner';

import { supabase } from "@/lib/superbase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";


// Shadcn UI Table Imports
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";


export default function YcCentral() {
  const [activeTab, setActiveTab] = useState('KeyWorkingSessions');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [kwsName, setKwsName] = useState("");
  const [selectedKWSId, setSelectedKWSId] = useState("new");
  const [existingKWSList, setExistingKWSList] = useState([]);

  const [docUrl, setDocUrl] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");

  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [sessions, setSessions] = useState([]);

  const [isSaving, setIsSaving] = useState(false);
  const PAGE_SIZE = 10;

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [sessionToDelete, setSessionToDelete] = useState(null);
  

  const loadSessions = async (pageNumber = 1) => {
    setLoadingSessions(true);

    const from = (pageNumber - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    const { data, error, count } = await supabase
      .from("kws_session_templates")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to);

    setLoadingSessions(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setSessions(data);
    setTotalCount(count);
  };

  useEffect(() => {
    loadExistingSessions();
  }, []);

  useEffect(() => {
    loadSessions(page);
  }, [page]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const loadExistingSessions = async () => {
    
    const { data, error } = await supabase
      .from("kws_documents")
      .select("*")
      .order("kws_name");

    if (!error) {
        setExistingKWSList(data);
    }
  };

  const handleDeleteLog = (log) => {
    setLogToDelete(log);
    setDeleteConfirmText(""); // Reset text when opening modal
  };
  const handleDeleteAll = async () => {
    if (deleteConfirmText !== "DELETE")
      return toast.error("Type DELETE to confirm");

    try {
      // 1. Identify files to remove from Storage
      // We use the storage paths saved during finalizeKWS
      const filesToRemove = [];
      if (docToDelete.doc_storage_path)
        filesToRemove.push(docToDelete.doc_storage_path);
      if (docToDelete.media_storage_path)
        filesToRemove.push(docToDelete.media_storage_path);

      // This will successfully find "john_doe/file.pdf" and delete it
      await supabase.storage.from("kws-attachments").remove(filesToRemove);

      // 2. DELETE FROM STORAGE FIRST
      if (filesToRemove.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("kws-attachments")
          .remove(filesToRemove);

        if (storageError) {
          console.error("Storage cleanup failed:", storageError);
          // We continue to DB deletion so the UI stays in sync,
          // but we log the error for the admin.
        }
      }

      // 3. DELETE FROM DATABASE SECOND
      const { error: dbError } = await supabase
        .from("kws_session_templates")
        .delete()
        .eq("id", sessionToDelete.id);

      if (dbError) throw dbError;

      toast.success("Record and files permanently removed");

      // Cleanup UI State
      setSessionToDelete(null);
      setDeleteConfirmText("");
      fetchAllData();
    } catch (error) {
      console.error("Deletion Error:", error);
      toast.error("Failed to delete record: " + error.message);
    }
  };

  const handleNewRecord = () => {
    setIsUploadModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsUploadModalOpen(false);

    setKwsName("");
    setSelectedKWSId("new");
    setDocUrl("");
    setMediaUrl("");
  };

  const handleKWSSelect = (e) => {
    const kwsId = e.target.value;
    setSelectedKWSId(kwsId);
    if (kwsId === "new") {
      setKwsName("");
      setDocUrl(null);
      setMediaUrl(null);
      return;
    }
    const selected = existingKWSList.find((k) => k.id.toString() === kwsId);
    if (selected) {
      setKwsName(selected.kws_name);
      setDocUrl(selected.doc_url);
      setMediaUrl(selected.media_url);
    }
  };

  const handleKWSFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    // Determine if this is a KWS upload or a Profile upload
    const isKWS = type === "doc" || type === "media";

    // 1. Set Loading States
    if (type === "doc") setIsUploadingDoc(true);
    if (type === "media") setIsUploadingMedia(true);

    try {
      // 2. Select the correct bucket and path
      // KWS files go to 'kws-attachments', others go to 'service-user-intake-docs'
      const bucket = isKWS ? "kws-attachments" : "service-user-intake-docs";
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${type}.${fileExt}`;
      const filePath = `kws/${Date.now()}_${file.name}`;

      // 3. Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // 4. Get Public URL
      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      // 5. Route the result based on the type
      if (isKWS) {
        // For KWS, we just update the local URL state
        // This URL is saved to the DB later when finalizeKWS() is called
        if (type === "doc") setDocUrl(urlData.publicUrl);
        if (type === "media") setMediaUrl(urlData.publicUrl);
        toast.success(`${type === "doc" ? "Document" : "Media"} uploaded!`);
      } 
    } catch (error) {
      console.error("Upload Error:", error);
      toast.error("Upload failed: " + error.message);
    } finally {
      setIsUploadingDoc(false);
      setIsUploadingMedia(false);
    }
  };

  const handleEditSession = (title) => {
    toast(`Editing session: "${title}"`);
  };

  const handleDeleteSession = (title) => {
    toast.warning(`Deleted session: "${title}"`);
  };

  const finalizeKWS = async () => {
    if (!kwsName) {
      return toast.error("Please provide a session title");
    }

    setIsSaving(true);

    try {
      const { data: serviceUsers, error: usersError } = await supabase
        .from("service_user_intake")
        .select("id");

      if (usersError) throw usersError;

      const extractPath = (url) => {
        if (!url) return null;

        const parts = url.split("/kws-attachments/");
        return parts.length > 1 ? parts[1] : null;
      };

      const sessionDate = new Date().toISOString();

      const payload = serviceUsers.map((user) => ({
        service_user_id: user.id,
        kws_name: kwsName,
        session_date: sessionDate,
        doc_url: docUrl,
        media_url: mediaUrl,
        doc_storage_path: extractPath(docUrl),
        media_storage_path: extractPath(mediaUrl),
        is_manual_entry: selectedKWSId === "new",
      }));

      const { error } = await supabase
        .from("kws_finalized_records")
        .insert(payload);

      if (error) throw error;

      toast.success(
        `Session assigned to ${serviceUsers.length} service users.`
      );

      handleCloseModal();
      await loadExistingSessions();
      setPage(1);
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 font-sans">
      {/* Top Navigation Bar for YP Central */}
      <header className=" mt-10 px-4 py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#1A1A1A] animate-pulse"></span>
            <span className="font-serif text-xl font-black tracking-tight text-[#1A1A1A]">YP Central</span>
          </div>
          
          {/* Tabs Navigation */}
          <nav className="flex gap-1 bg-slate-200/50 p-1 rounded-xl w-fit">
            <button
              onClick={() => setActiveTab('KeyWorkingSessions')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'KeyWorkingSessions'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Key Working Sessions
            </button>
            <button
              onClick={() => setActiveTab('Supports')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'Supports'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              Supports
            </button>
            <button
              onClick={() => setActiveTab('YpGuide')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'YpGuide'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              YP Guide
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto p-4 md:p-8">
        
        {/* TAB 1: Key Working Sessions */}
        {activeTab === 'KeyWorkingSessions' && (
          <div className="space-y-6">
            
            {/* Tab Header & Action Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-serif font-black text-[#1A1A1A] tracking-tight">
                  Key Working Sessions
                </h1>
                <p className="text-sm md:text-base text-[#7B7B76] mt-1 font-medium">
                  Audit trail of session evidence and documents
                </p>
              </div>
              
              {/* Actions */}
              <div className="flex items-center gap-3">
                <button 
                  disabled={deleteConfirmText !== "DELETE"}
                  onClick={handleDeleteAll}
                  className="flex items-center gap-2 bg-[#1A1A1A] text-[#FFE89C] hover:bg-black transition-colors px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete All Sessions
                </button>
                <button 
                  onClick={handleNewRecord}
                  className="flex items-center gap-2 bg-[#1A1A1A] text-white hover:bg-black transition-colors px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  New Session Record
                </button>
              </div>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table className="w-full min-w-[700px] text-left border-collapse">
                  <TableHeader>
                    <TableRow className="border-b border-gray-100 bg-slate-50/40 hover:bg-transparent">
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase">
                        Title
                      </TableHead>
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase text-center w-[200px]">
                        Attachment
                      </TableHead>
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase text-center w-[180px]">
                        Media
                      </TableHead>
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase text-center w-[120px]">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loadingSessions ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10">
                          <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                        </TableCell>
                      </TableRow>
                    ) : sessions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-10">
                          No sessions found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      sessions.map((session) => (
                        
                      <TableRow key={session.id} className="hover:bg-slate-50/50 transition-colors">
                        {/* Title */}
                        <TableCell className="py-5 px-6 font-bold text-slate-900 text-sm md:text-base">
                          {session.kws_name}
                        </TableCell>

                        {/* Attachment Button */}
                        <TableCell className="py-5 px-6 text-center">
                          <div className="inline-flex justify-center">
                            <a
                              href={session.doc_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <FileText className="w-4 h-4" />
                              View Doc
                            </a>
                          </div>
                        </TableCell>

                        {/* Media Thumbnail */}
                        <TableCell className="py-5 px-6">
                          <div className="flex justify-center">
                            {session.media_url ? (
                              <video
                                src={session.media_url}
                                className="w-24 h-14 rounded-lg object-cover"
                                controls
                              />
                            ) : (
                              <span>No Media</span>
                            )}
                          </div>
                        </TableCell>

                        {/* Action Buttons */}
                        <TableCell className="py-5 px-6">
                          <div className="flex items-center justify-center gap-4">
                            <button 
                              onClick={() => handleEditSession(session.id)}
                              className="text-slate-700 hover:text-black transition-colors"
                              aria-label="Edit session"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteSession(session.id)}
                              className="text-red-500 hover:text-red-600 transition-colors"
                              aria-label="Delete session"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                      )
                    ))}
                  </TableBody>
                </Table>
                <div className="flex items-center justify-between mt-6">
                  <p className="text-sm text-gray-500">
                    Showing {(page - 1) * PAGE_SIZE + 1} -
                    {Math.min(page * PAGE_SIZE, totalCount)} of {totalCount}
                  </p>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      disabled={page === 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      Previous
                    </Button>

                    <span className="px-4 flex items-center text-sm font-semibold">
                      {page} / {totalPages || 1}
                    </span>

                    <Button
                      variant="outline"
                      disabled={page === totalPages || totalPages === 0}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: Supports */}
        {activeTab === 'Supports' && (
          <div className="bg-white rounded-2xl border border-gray-200/80 p-8 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-[#EBF7F5] text-[#0F5A4E] flex items-center justify-center mx-auto mb-4">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Supports Resource Center</h2>
            <p className="text-slate-500 mt-1 max-w-md mx-auto">
              Access emergency assistance hotlines, mental health frameworks, and guide networks here.
            </p>
          </div>
        )}

        {/* TAB 3: YP Guide */}
        {activeTab === 'YpGuide' && (
          <div className="bg-white rounded-2xl border border-gray-200/80 p-8 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">YP Guide & Handbook</h2>
            <p className="text-slate-500 mt-1 max-w-md mx-auto">
              Reference standard compliance procedures, portal rules, and tutorial materials.
            </p>
          </div>
        )}
      </main>

      {/* <Dialog open={isUploadModalOpen} onOpenChange={(open) => !open && handleCloseModal()}> */}
      <Dialog
        open={isUploadModalOpen}
        onOpenChange={(open) => {
          if (!open) handleCloseModal(); // This catches the 'X' and clicking outside
        }}
      >
        <DialogContent className="sm:max-w-lg bg-[#fbf8f2]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-blCK">
              Finalize Session Record
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
                Link to Existing Session (Optional)
              </label>
              <select
                value={selectedKWSId}
                onChange={handleKWSSelect}
                className="w-full p-2 border rounded-lg bg-white"
              >
                <option value="new">-- Manual Entry --</option>
                {existingKWSList.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.kws_name}
                  </option>
                ))}
              </select>
            </div>
            <Separator />
            <div>
              <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
                Session Title
              </label>
              <Input
                value={kwsName}
                onChange={(e) => setKwsName(e.target.value)}
                placeholder="Title"
              />
            </div>
            {/* <div>
              <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
                Date & Time
              </label>
              <Input
                type="datetime-local"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
              />
            </div> */}
            <div className="grid grid-cols-1 gap-4">
              <div
                onClick={() => document.getElementById("doc-up").click()}
                className="border-2 border-dashed p-4 text-center cursor-pointer rounded-xl"
              >
                <input
                  id="doc-up"
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => handleKWSFileUpload(e, "doc")}
                />
                {isUploadingDoc ? (
                  <Loader2 className="animate-spin mx-auto" />
                ) : (
                  <FileText
                    className={`mx-auto ${docUrl ? "text-green-500" : ""}`}
                  />
                )}
                <span className="text-[10px] font-bold block mt-1 uppercase">
                  {docUrl ? "Document Linked ✓" : "Click to Upload Doc"}
                </span>
              </div>
              <div
                onClick={() => document.getElementById("med-up").click()}
                className="border-2 border-dashed p-4 text-center cursor-pointer rounded-xl"
              >
                <input
                  id="med-up"
                  type="file"
                  className="hidden"
                  accept="video/*,image/*"
                  onChange={(e) => handleKWSFileUpload(e, "media")}
                />
                {isUploadingMedia ? (
                  <Loader2 className="animate-spin mx-auto" />
                ) : (
                  <Video
                    className={`mx-auto ${mediaUrl ? "text-green-500" : ""}`}
                  />
                )}
                <span className="text-[10px] font-bold block mt-1 uppercase">
                  {mediaUrl ? "Media Linked ✓" : "Click to Upload Media"}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>
              <Button
                  onClick={finalizeKWS}
                  disabled={isSaving}
              >
                  {isSaving ? (
                      <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                      </>
                  ) : (
                      "Save Final Record"
                  )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

