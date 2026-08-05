"use client";

import React, { useState, useEffect } from "react";
import {
  Trash2,
  Plus,
  FileText,
  Pencil,
  LifeBuoy,
  BookOpen,
  Layers,
  Loader2,
  Video,
  Users,
  Layers3,
  Image,
  Search,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { supabase } from "@/lib/superbase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

import DataTablePagination from "@/components/DataTablePagination";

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
  const [activeTab, setActiveTab] = useState("KeyWorkingSessions");
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [kwsName, setKwsName] = useState("");
  const [selectedKWSId, setSelectedKWSId] = useState("new");
  const [existingKWSList, setExistingKWSList] = useState([]);

  const [docUrl, setDocUrl] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");

  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [sessions, setSessions] = useState([]);

  const [isSaving, setIsSaving] = useState(false);
  const [pageSize, setPageSize] = useState(4);

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [sessionToDelete, setSessionToDelete] = useState(null);
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isDeleteAllOpen, setIsDeleteAllOpen] = useState(false);
  const [residents, setResidents] = useState([]);
  const [residentToDelete, setResidentToDelete] = useState("");
  const [deleteAllConfirmText, setDeleteAllConfirmText] = useState("");
  const [isIframeLoading, setIsIframeLoading] = useState(false);
  const [previewCtx, setPreviewCtx] = useState({
    url: "",
    type: "",
    title: "",
  });

  const [dashboardStats, setDashboardStats] = useState({
    totalSessions: 0,
    totalResidents: 0,
    totalDocuments: 0,
    totalMedia: 0,
  });

  const closePreview = () => {
    setPreviewCtx({
      url: "",
      type: "",
      title: "",
    });

    setIsIframeLoading(false);
  };

  const openDocument = (url, title = "Document Preview") => {
    if (!url) return;

    setIsIframeLoading(true);

    const extension = url.split(".").pop().toLowerCase();

    const nativeBrowsers = ["pdf"];

    let processedUrl = url;

    if (
      !nativeBrowsers.includes(extension) &&
      ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
    ) {
      processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(
        url,
      )}`;
    }

    setPreviewCtx({
      url: processedUrl,
      type: "document",
      title,
    });
  };

  const openMedia = (url, title = "Media Preview") => {
    if (!url) return;

    const extension = url.split(".").pop().toLowerCase();

    const imageTypes = ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"];

    const videoTypes = ["mp4", "mov", "avi", "mkv", "webm", "mpeg"];

    if (imageTypes.includes(extension)) {
      setPreviewCtx({
        url,
        type: "image",
        title,
      });
    } else if (videoTypes.includes(extension)) {
      setPreviewCtx({
        url,
        type: "video",
        title,
      });
    }
  };

  const loadResidents = async () => {
    const { data, error } = await supabase
      .from("service_user_intake")
      .select("id, service_user_name")
      .order("service_user_name");

    if (error) {
      toast.error(error.message);
      return;
    }

    setResidents(data || []);
  };

  const loadDashboardStats = async () => {
    try {
      const [sessionsResult, residentsResult, documentsResult, mediaResult] =
        await Promise.all([
          supabase
            .from("kws_finalized_records")
            .select("*", { count: "exact", head: true }),

          supabase
            .from("service_user_intake")
            .select("*", { count: "exact", head: true }),

          supabase
            .from("kws_finalized_records")
            .select("*", { count: "exact", head: true })
            .not("doc_url", "is", null),

          supabase
            .from("kws_finalized_records")
            .select("*", { count: "exact", head: true })
            .not("media_url", "is", null),
        ]);

      setDashboardStats({
        totalSessions: sessionsResult.count || 0,
        totalResidents: residentsResult.count || 0,
        totalDocuments: documentsResult.count || 0,
        totalMedia: mediaResult.count || 0,
      });
    } catch (err) {
      console.error(err);
    }
  };

  const loadSessions = async (pageNumber = 1, search = debouncedSearch) => {
    setLoadingSessions(true);

    const from = (pageNumber - 1) * pageSize;
    const to = from + pageSize - 1;

    // Find matching residents first
    let residentIds = [];

    if (search.trim()) {
      const { data: residents } = await supabase
        .from("service_user_intake")
        .select("id")
        .ilike("service_user_name", `%${search}%`);

      residentIds = residents?.map((r) => r.id) || [];
    }

    let query = supabase.from("kws_finalized_records").select(
      `
      *,
      service_user:service_user_intake!kws_finalized_records_service_user_id_fkey(
        service_user_name
      )
      `,
      { count: "exact" },
    );

    if (search.trim()) {
      if (residentIds.length > 0) {
        query = query.or(
          `kws_name.ilike.%${search}%,service_user_id.in.(${residentIds.join(",")})`,
        );
      } else {
        query = query.ilike("kws_name", `%${search}%`);
      }
    }

    const { data, error, count } = await query
      .order("session_date", { ascending: false })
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
    loadDashboardStats();
  }, []);

  useEffect(() => {
    loadSessions(page);
  }, [page, pageSize, debouncedSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  const openDeleteAllDialog = async () => {
    await loadResidents();
    setIsDeleteAllOpen(true);
  };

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
    setSessionToDelete(log);
    setDeleteConfirmText("");
  };

  const handleDeleteSingleSession = async () => {
    if (deleteConfirmText !== "DELETE")
      return toast.error("Type DELETE to confirm");

    try {
      // 1. Identify files to remove from Storage
      // We use the storage paths saved during finalizeKWS
      const filesToRemove = [];
      if (sessionToDelete.doc_storage_path)
        filesToRemove.push(sessionToDelete.doc_storage_path);
      if (sessionToDelete.media_storage_path)
        filesToRemove.push(sessionToDelete.media_storage_path);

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
      const { error } = await supabase
        .from("kws_finalized_records")
        .delete()
        .eq("id", sessionToDelete.id);

      if (error) throw error;

      // Cleanup UI State

      const newTotal = totalCount - 1;
      const newTotalPages = Math.ceil(newTotal / pageSize);

      if (page > newTotalPages && page > 1) {
        setPage(page - 1);
      } else {
        await loadSessions(page);
      }

      await loadDashboardStats();
      await loadExistingSessions();

      setSessionToDelete(null);
      setDeleteConfirmText("");

      toast.success("Session deleted successfully.");
    } catch (error) {
      console.error("Deletion Error:", error);
      toast.error("Failed to delete record: " + error.message);
    }
  };

  const handleDeleteAllSessionsForResident = async () => {
    if (!residentToDelete) {
      return toast.error("Please select a resident.");
    }

    if (deleteAllConfirmText !== "DELETE") {
      return toast.error("Please type DELETE to confirm.");
    }

    try {
      // Fetch all KWS records for the selected resident
      const { data: sessions, error: fetchError } = await supabase
        .from("kws_finalized_records")
        .select("doc_storage_path, media_storage_path")
        .eq("service_user_id", residentToDelete);

      if (fetchError) throw fetchError;

      // Collect storage files
      const filesToRemove = [];

      // Add paths to delete
      sessions.forEach((session) => {
        if (session.doc_storage_path) {
          filesToRemove.push(session.doc_storage_path);
        }

        if (session.media_storage_path) {
          filesToRemove.push(session.media_storage_path);
        }
      });

      // Delete storage files (if any)
      if (filesToRemove.length > 0) {
        const { error: storageError } = await supabase.storage
          .from("kws-attachments")
          .remove(filesToRemove);

        if (storageError) {
          console.error(storageError);
        }
      }

      // Delete all KWS records for the resident
      const { error: deleteError } = await supabase
        .from("kws_finalized_records")
        .delete()
        .eq("service_user_id", residentToDelete);

      if (deleteError) throw deleteError;

      toast.success("All key working sessions deleted successfully.");

      // Reset dialog
      setResidentToDelete("");
      setDeleteAllConfirmText("");
      setIsDeleteAllOpen(false);

      // Refresh table
      await loadSessions(page);
      await loadDashboardStats();
      await loadExistingSessions();
    } catch (error) {
      console.error(error);
      toast.error(error.message);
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
    setEditingSession(null);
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

  const handleEditSession = (session) => {
    setEditingSession(session);

    setKwsName(session.kws_name);
    setDocUrl(session.doc_url || "");
    setMediaUrl(session.media_url || "");

    setIsUploadModalOpen(true);
  };

  const finalizeKWS = async () => {
    if (!kwsName) {
      return toast.error("Please provide a session title");
    }

    setIsSaving(true);

    const extractPath = (url) => {
      if (!url) return null;

      const parts = url.split("/kws-attachments/");
      return parts.length > 1 ? parts[1] : null;
    };

    try {
      // ===========================
      // EDIT EXISTING SESSION
      // ===========================
      if (editingSession) {
        const { error } = await supabase
          .from("kws_finalized_records")
          .update({
            kws_name: kwsName,
            doc_url: docUrl,
            media_url: mediaUrl,
            doc_storage_path: extractPath(docUrl),
            media_storage_path: extractPath(mediaUrl),
          })
          .eq("id", editingSession.id);

        if (error) throw error;

        toast.success("Session updated successfully.");

        handleCloseModal();
        await loadSessions(page);
        await loadDashboardStats();

        return;
      }

      // ===========================
      // CREATE NEW SESSION
      // ===========================

      const { data: serviceUsers, error: usersError } = await supabase
        .from("service_user_intake")
        .select("id");

      if (usersError) throw usersError;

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
        `Session assigned to ${serviceUsers.length} service users.`,
      );

      handleCloseModal();

      await loadExistingSessions();
      await loadSessions(page);
      await loadDashboardStats();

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
            <span className="font-serif text-xl font-black tracking-tight text-[#1A1A1A]">
              YP Central
            </span>
          </div>

          {/* Tabs Navigation */}
          <nav className="flex gap-1 bg-slate-200/50 p-1 rounded-xl w-fit">
            <button
              onClick={() => setActiveTab("KeyWorkingSessions")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "KeyWorkingSessions"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Key Working Sessions
            </button>
            <button
              onClick={() => setActiveTab("Supports")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "Supports"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              Supports
            </button>
            <button
              onClick={() => setActiveTab("YpGuide")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "YpGuide"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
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
        {activeTab === "KeyWorkingSessions" && (
          <div className="space-y-6">
            {/* Tab Header & Action Controls */}
            <div className="rounded-2xl border bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                {/* Search */}

                <div className="relative flex-1 max-w-xl">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search resident or session..."
                    className="pl-10 pr-10 h-11"
                  />

                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Actions */}

                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={handleNewRecord} className="gap-2">
                    <Plus className="h-4 w-4" />
                    New Session
                  </Button>

                  <Button
                    variant="destructive"
                    onClick={() => openDeleteAllDialog()}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete Sessions
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Total Sessions
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                      {dashboardStats.totalSessions.toLocaleString()}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-blue-100 p-3">
                    <Layers3 className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Residents
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                      {dashboardStats.totalResidents.toLocaleString()}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-green-100 p-3">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Documents
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                      {dashboardStats.totalDocuments.toLocaleString()}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-amber-100 p-3">
                    <FileText className="h-6 w-6 text-amber-600" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Media
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                      {dashboardStats.totalMedia.toLocaleString()}
                    </h2>
                  </div>

                  <div className="rounded-xl bg-purple-100 p-3">
                    <Image className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table className="w-full min-w-[700px] text-left border-collapse">
                  <TableHeader>
                    <TableRow className="border-b border-gray-100 bg-slate-50/40 hover:bg-transparent">
                      {/* Service User */}
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase">
                        Service User
                      </TableHead>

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
                        <TableCell colSpan={5} className="py-10 text-center">
                          <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                        </TableCell>
                      </TableRow>
                    ) : sessions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-10">
                          No sessions found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      sessions.map((session) => (
                        <TableRow
                          key={session.id}
                          className="hover:bg-slate-50/50 transition-colors"
                        >
                          {/* Service User */}
                          <TableCell className="py-5 px-6">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700">
                                {session.service_user?.service_user_name?.charAt(
                                  0,
                                )}
                              </div>

                              <div>
                                <p className="font-semibold text-slate-900">
                                  {session.service_user?.service_user_name}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          {/* Title */}
                          <TableCell className="py-5 px-6 font-bold text-slate-900 text-sm md:text-base">
                            {session.kws_name}
                          </TableCell>

                          {/* Attachment Button */}
                          <TableCell className="py-5 px-6 text-center">
                            {session.doc_url ? (
                              <button
                                onClick={() =>
                                  openDocument(
                                    session.doc_url,
                                    session.kws_name,
                                  )
                                }
                                className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-slate-100 transition"
                              >
                                <FileText className="w-4 h-4" />
                                View Doc
                              </button>
                            ) : (
                              <span className="text-gray-400 text-sm">
                                No Document
                              </span>
                            )}
                          </TableCell>

                          {/* Media Thumbnail */}
                          <TableCell className="py-5 px-6">
                            <div className="flex justify-center">
                              {session.media_url ? (
                                <button
                                  onClick={() =>
                                    openMedia(
                                      session.media_url,
                                      session.kws_name,
                                    )
                                  }
                                  className="rounded-lg overflow-hidden border hover:opacity-90 transition"
                                >
                                  {session.media_url.match(
                                    /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i,
                                  ) ? (
                                    <img
                                      src={session.media_url}
                                      alt={session.kws_name}
                                      className="w-24 h-14 object-cover"
                                    />
                                  ) : (
                                    <video
                                      src={session.media_url}
                                      className="w-24 h-14 object-cover"
                                      muted
                                    />
                                  )}
                                </button>
                              ) : (
                                <span className="text-gray-400 text-sm">
                                  No Media
                                </span>
                              )}
                            </div>
                          </TableCell>

                          {/* Action Buttons */}
                          <TableCell className="py-5 px-6">
                            <div className="flex items-center justify-center gap-4">
                              <button
                                onClick={() => handleEditSession(session)}
                                className="text-slate-700 hover:text-black transition-colors"
                                aria-label="Edit session"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteLog(session)}
                                className="text-red-500 hover:text-red-600 transition-colors"
                                aria-label="Delete log"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
                <DataTablePagination
                  page={page}
                  pageSize={pageSize}
                  totalCount={totalCount}
                  onPageChange={setPage}
                  onPageSizeChange={(size) => {
                    setPageSize(size);
                    setPage(1);
                  }}
                  itemName="sessions"
                  pageSizeOptions={[4, 10, 20, 30, 50, 100]}
                  showRowsPerPage
                  showRecordCount
                  isLoading={loadingSessions}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Supports */}
        {activeTab === "Supports" && (
          <div className="bg-white rounded-2xl border border-gray-200/80 p-8 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-[#EBF7F5] text-[#0F5A4E] flex items-center justify-center mx-auto mb-4">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              Supports Resource Center
            </h2>
            <p className="text-slate-500 mt-1 max-w-md mx-auto">
              Access emergency assistance hotlines, mental health frameworks,
              and guide networks here.
            </p>
          </div>
        )}

        {/* TAB 3: YP Guide */}
        {activeTab === "YpGuide" && (
          <div className="bg-white rounded-2xl border border-gray-200/80 p-8 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">
              YP Guide & Handbook
            </h2>
            <p className="text-slate-500 mt-1 max-w-md mx-auto">
              Reference standard compliance procedures, portal rules, and
              tutorial materials.
            </p>
          </div>
        )}
      </main>

      {/* DOCUMENT PREVIEW MODAL */}
      {previewCtx.url && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center"
          onClick={closePreview}
        >
          <div
            className="relative w-[96vw] h-[96vh] bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}

            <div className="h-14 px-5 border-b flex items-center justify-between bg-slate-900 text-white">
              <div>
                <h3 className="font-semibold">{previewCtx.title}</h3>

                <p className="text-xs opacity-70 capitalize">
                  {previewCtx.type}
                </p>
              </div>

              <button
                onClick={closePreview}
                className="h-10 w-10 rounded-full hover:bg-white/10 flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Body */}

            <div className="relative h-[calc(96vh-56px)] bg-black">
              {previewCtx.type === "document" && (
                <>
                  {isIframeLoading && (
                    <div className="absolute inset-0 bg-white flex flex-col items-center justify-center gap-4 z-10">
                      <Loader2 className="w-10 h-10 animate-spin" />

                      <p className="text-xs uppercase tracking-widest">
                        Loading Document...
                      </p>
                    </div>
                  )}

                  <iframe
                    src={previewCtx.url}
                    title={previewCtx.title}
                    className="w-full h-full border-0"
                    onLoad={() => setIsIframeLoading(false)}
                  />
                </>
              )}

              {previewCtx.type === "image" && (
                <img
                  src={previewCtx.url}
                  alt={previewCtx.title}
                  className="w-full h-full object-contain"
                />
              )}

              {previewCtx.type === "video" && (
                <video
                  src={previewCtx.url}
                  controls
                  autoPlay
                  className="w-full h-full"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* <Dialog open={isUploadModalOpen} onOpenChange={(open) => !open && handleCloseModal()}> */}
      <Dialog
        open={isUploadModalOpen}
        onOpenChange={(open) => {
          if (!open) handleCloseModal(); // This catches the 'X' and clicking outside
        }}
      >
        <DialogContent className="sm:max-w-lg bg-[#fbf8f2]">
          <DialogHeader>
            <DialogTitle>
              {editingSession ? "Edit Session" : "Finalize Session Record"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              {!editingSession && (
                <label className="text-[10px] font-black uppercase text-gray-400 mb-1 block">
                  Link to Existing Session (Optional)
                </label>
              )}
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
              <Button onClick={finalizeKWS} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : editingSession ? (
                  "Update Session"
                ) : (
                  "Save Final Record"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!sessionToDelete}
        onOpenChange={(open) => {
          if (!open) {
            setSessionToDelete(null);
            setDeleteConfirmText("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Session</DialogTitle>

            <DialogDescription>
              This action is permanent and cannot be undone. All associated
              documents, media, and the session record will be permanently
              deleted.
            </DialogDescription>
          </DialogHeader>

          {sessionToDelete && (
            <>
              <div className="space-y-2 rounded-lg bg-red-50 border border-red-200 p-4">
                <p>
                  <strong>Resident:</strong>{" "}
                  {sessionToDelete.service_user?.service_user_name}
                </p>

                <p>
                  <strong>Session:</strong> {sessionToDelete.kws_name}
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-red-700">
                  Type <strong>DELETE</strong> to permanently remove this
                  session.
                </label>

                <Input
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                />
              </div>
            </>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSessionToDelete(null)}>
              Cancel
            </Button>

            <Button
              variant="destructive"
              onClick={handleDeleteSingleSession}
              disabled={deleteConfirmText !== "DELETE"}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isDeleteAllOpen}
        onOpenChange={(open) => {
          if (!open) {
            setIsDeleteAllOpen(false);
            setResidentToDelete("");
            setDeleteAllConfirmText("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete All Sessions</DialogTitle>

            <DialogDescription>
              Every Key Working Session, document and media file for this
              resident will be permanently deleted. This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>

          <label>Resident</label>

          <select
            value={residentToDelete}
            onChange={(e) => setResidentToDelete(e.target.value)}
            className="w-full border rounded-lg p-2"
          >
            <option value="">Select Resident</option>

            {residents.map((resident) => (
              <option key={resident.id} value={resident.id}>
                {resident.service_user_name}
              </option>
            ))}
          </select>

          {residentToDelete && (
            <div className="rounded-lg bg-red-50 p-3">
              <p className="font-semibold">Selected Resident</p>

              <p>
                {
                  residents.find((r) => r.id == residentToDelete)
                    ?.service_user_name
                }
              </p>
            </div>
          )}

          <Input
            placeholder="Type DELETE"
            value={deleteAllConfirmText}
            onChange={(e) => setDeleteAllConfirmText(e.target.value)}
          />

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeleteAllOpen(false);
                setResidentToDelete("");
                setDeleteAllConfirmText("");
              }}
            >
              Cancel
            </Button>

            <Button
              variant="destructive"
              disabled={
                residentToDelete === "" || deleteAllConfirmText !== "DELETE"
              }
              onClick={handleDeleteAllSessionsForResident}
            >
              Delete All
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
