"use client";

import React, { useEffect, useState } from "react";
import PageBanner from "@/components/dashboard/PageBanner";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

import {
  Search,
  CheckCircle2,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Calendar,
  AlertCircle,
  ExternalLink,
  Check,
  Paperclip,
  ClipboardList,
  Copy,
  FileText,
  Filter,
  Send,
  CornerDownRight,
  Eye,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const supportWorkers = [
  "Amna",
  "Omar",
  "Megan",
  "Adnan",
  "Abdul",
  "Jamie",
  "Jermaine",
  "Zivile",
  "Lukhmann Ali",
  "Mikee",
  "Marie McGill",
  "Annar",
  "Fiona",
];

export default function DashboardPage() {
  const router = useRouter();
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(false);
  const [serviceUserName, setServiceUserName] = useState("");

  // Table State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("pending");
  const [selectedRows, setSelectedRows] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Dialog & Form State
  const [openModal, setOpenModal] = useState(false);
  const [selectedLogRow, setSelectedLogRow] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);
  const [showFollowUpDate, setShowFollowUpDate] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const [formData, setFormData] = useState({
    service_user_id: "",
    service_user_name: "",
    support_worker_id: "",
    support_worker_name: "",
    session_type: "",
    session_mode: "",
    session_date: new Date().toISOString().split("T")[0],
    duration: "",
    notes: "",
    follow_up_date: null,
    file_path: null,
    file_url: null,
  });

  useEffect(() => {
    fetchRecentFollowUps();
  }, []);

  const triggerManualEmail = async () => {
    const toastId = toast.loading("Sending test report email...");
    try {
      const res = await fetch("/api/cron/send-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_CRON_SECRET || ""}`
        }
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const rawText = await res.text();
        console.error("Server Response:", rawText);
        throw new Error(`Server status ${res.status} (Non-JSON response).`);
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");

      toast.success("Email sent successfully!", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error(`Email error: ${err.message}`, { id: toastId });
    }
  };

  const getInitialData = async (serviceUserId) => {
    try {
      setFetchingUser(true);
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !user) {
        toast.error("Session expired. Please login again.");
        return;
      }

      const rawName = user.user_metadata?.full_name || user.email.split("@")[0];

      if (serviceUserId) {
        const { data: serviceUser, error: sError } = await supabase
          .from("service_user_intake")
          .select("service_user_name")
          .eq("id", serviceUserId)
          .single();

        if (sError) throw sError;

        if (serviceUser) {
          setServiceUserName(serviceUser.service_user_name);
          setFormData((prev) => ({
            ...prev,
            service_user_name: serviceUser.service_user_name,
            support_worker_name: rawName,
            support_worker_id: user.id,
          }));
        }
      } else {
        setFormData((prev) => ({
          ...prev,
          support_worker_name: rawName,
          support_worker_id: user.id,
        }));
      }
    } catch (err) {
      console.error("Initialization error:", err);
      toast.error("Could not load user data");
    } finally {
      setFetchingUser(false);
    }
  };

  const fetchRecentFollowUps = async () => {
    try {
      setLoading(true);
      const today = new Date().toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("support_logs")
        .select("*")
        .gte("follow_up_date", today)
        .order("follow_up_date", { ascending: true });

      if (error) throw error;
      setFollowUps(data || []);
    } catch (err) {
      console.error("Error fetching follow-ups:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateDurations = () => {
    const times = [];
    for (let i = 15; i <= 240; i += 15) {
      const hrs = Math.floor(i / 60);
      const mins = i % 60;
      times.push(
        `${hrs.toString().padStart(2, "0")}:${mins
          .toString()
          .padStart(2, "0")}`,
      );
    }
    return times;
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const fileExt = file.name.split(".").pop();
      const allowed = ["pdf", "doc", "docx"];
      if (!allowed.includes(fileExt.toLowerCase())) {
        toast.error("Invalid file type. Please upload PDF or Word docs.");
        return;
      }
      setSelectedFile(file);
    }
  };

  const openDocument = (url) => {
    if (url) window.open(url, "_blank");
  };

  const handleOpenDoneModal = (row) => {
    setSelectedLogRow(row);
    setSelectedFile(null);
    setShowFollowUpDate(false);

    setFormData({
      service_user_id: row.service_user_id || "",
      service_user_name: row.service_user_name || "",
      support_worker_id: row.support_worker_id || "",
      support_worker_name: row.support_worker_name || "",
      session_type: "",
      session_mode: "",
      session_date: new Date().toISOString().split("T")[0],
      duration: "",
      notes: "",
      follow_up_date: null,
      file_path: null,
      file_url: null,
    });

    getInitialData(row.service_user_id);
    setOpenModal(true);
  };

  const handleSaveAndMarkDone = async (e) => {
    e.preventDefault();
    if (!selectedLogRow) return;

    setIsSubmitting(true);
    try {
      let uploadedFilePath = null;
      let publicUrl = null;

      if (selectedFile) {
        const fileExt = selectedFile.name.split(".").pop();
        const fileName = `${selectedLogRow.service_user_id || "general"}/${Math.random()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("support_documents")
          .upload(filePath, selectedFile);

        if (uploadError) throw uploadError;

        uploadedFilePath = filePath;
        const { data: urlData } = supabase.storage
          .from("support_documents")
          .getPublicUrl(filePath);
        publicUrl = urlData.publicUrl;
      }

      const completedAt = new Date().toISOString();

      const { error: updateError } = await supabase
        .from("support_logs")
        .update({ is_completed: true, completed_at: completedAt })
        .eq("id", selectedLogRow.id);

      if (updateError) throw updateError;

      const newLogPayload = {
        ...formData,
        follow_up_date: showFollowUpDate ? formData.follow_up_date : null,
        file_path: uploadedFilePath,
        file_url: publicUrl,
        created_at: new Date(),
      };

      const { error: insertError } = await supabase
        .from("support_logs")
        .insert([newLogPayload]);

      if (insertError) throw insertError;

      toast.success("Support log saved successfully");

      setFollowUps((prev) =>
        prev.map((item) =>
          item.id === selectedLogRow.id
            ? { ...item, is_completed: true, completed_at: completedAt }
            : item,
        ),
      );

      setOpenModal(false);
    } catch (error) {
      console.error("Save error:", error);
      toast.error(error.message || "Failed to save log");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedRows(paginatedData.map((item) => item.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (id, checked) => {
    if (checked) {
      setSelectedRows((prev) => [...prev, id]);
    } else {
      setSelectedRows((prev) => prev.filter((rowId) => rowId !== id));
    }
  };

  const filteredData = followUps.filter((item) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      item.service_user_name?.toLowerCase().includes(term) ||
      item.support_worker_name?.toLowerCase().includes(term) ||
      item.session_type?.toLowerCase().includes(term) ||
      item.notes?.toLowerCase().includes(term);

    if (!matchesSearch) return false;

    const completedAtTime = item.completed_at
      ? new Date(item.completed_at).getTime()
      : item.updated_at
        ? new Date(item.updated_at).getTime()
        : null;
    const now = new Date().getTime();
    const isWithin24Hours = completedAtTime
      ? now - completedAtTime <= 24 * 60 * 60 * 1000
      : false;

    if (statusFilter === "pending") {
      return !item.is_completed || (item.is_completed && isWithin24Hours);
    }

    if (statusFilter === "completed") {
      return item.is_completed;
    }

    return true;
  });

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const paginatedData = filteredData.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 md:p-10 max-w-7xl mx-auto dark text-foreground">
      <PageBanner
        title="Dashboard Overview"
        subtitle="Manage upcoming follow-up tasks and support logs"
        category="System Overview"
      />

      <Card className="p-4 sm:p-6 bg-sidebar border border-zinc-800 rounded-xl space-y-4 shadow-2xl text-zinc-100">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="Filter follow-ups..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-9 bg-zinc-950 border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-zinc-700 placeholder:text-zinc-500"
              />
            </div>

            {/* Status Dropdown Filter */}
            <div className="w-full sm:w-44">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="bg-zinc-950 border-zinc-800 text-sm text-zinc-300">
                  <div className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 text-emerald-500" />
                    <SelectValue placeholder="Status Filter" />
                  </div>
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
                  <SelectItem value="pending">Pending (Recent)</SelectItem>
                  <SelectItem value="completed">Completed Only</SelectItem>
                  <SelectItem value="all">All Logs</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full lg:w-auto">
            {/* <Button
              onClick={triggerManualEmail}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-2 shrink-0 h-9"
            >
              <Send className="w-3.5 h-3.5" />
              Send Test Email Now
            </Button> */}

            <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
              <Calendar className="w-4 h-4 text-emerald-500" />
              <span>{filteredData.length} Actions Scheduled</span>
            </div>
          </div>
        </div>

        {/* DESKTOP & TABLET TABLE VIEW (Hidden on Mobile Screens) */}
        <div className="hidden md:block rounded-lg border border-zinc-800 overflow-hidden bg-sidebar">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-175">
              <thead className="border-b border-zinc-800 bg-zinc-900/50 text-xs text-zinc-400 uppercase tracking-wider">
                <tr>
                  <th className="p-4 w-10">
                    <Checkbox
                      checked={
                        paginatedData.length > 0 &&
                        paginatedData.every((item) =>
                          selectedRows.includes(item.id),
                        )
                      }
                      onCheckedChange={handleSelectAll}
                      className="border-zinc-700 data-[state=checked]:bg-zinc-100 data-[state=checked]:text-zinc-900"
                    />
                  </th>
                  <th className="p-4 font-semibold text-zinc-300">
                    Service User
                  </th>
                  <th className="p-4 font-semibold text-zinc-300">Worker</th>
                  <th className="p-4 font-semibold text-zinc-300">Session</th>
                  <th className="p-4 font-semibold text-zinc-300">
                    Follow-up Date
                  </th>
                  <th className="p-4 font-semibold text-zinc-300">Notes</th>
                  <th className="p-4 font-semibold text-right text-zinc-300">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-zinc-500">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-emerald-500" />
                      Loading follow-ups...
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-zinc-500">
                      <AlertCircle className="w-6 h-6 mx-auto mb-2 text-zinc-600" />
                      No matching follow-ups found.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((row) => {
                    const isDone = row.is_completed;

                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors group ${
                          isDone
                            ? "bg-zinc-950/40 text-zinc-500 opacity-60"
                            : "hover:bg-zinc-900/40"
                        }`}
                      >
                        <td className="p-4">
                          <Checkbox
                            checked={selectedRows.includes(row.id)}
                            onCheckedChange={(checked) =>
                              handleSelectRow(row.id, checked)
                            }
                            className="border-zinc-700 data-[state=checked]:bg-zinc-100 data-[state=checked]:text-zinc-900"
                          />
                        </td>

                        <td
                          className={`p-4 font-medium whitespace-nowrap cursor-pointer hover:underline ${
                            isDone
                              ? "line-through text-zinc-500"
                              : "text-zinc-100"
                          }`}
                          onClick={() => setSelectedLog(row)}
                        >
                          {row.service_user_name || "Unknown User"}
                        </td>

                        <td
                          className={`p-4 whitespace-nowrap cursor-pointer hover:underline ${
                            isDone
                              ? "line-through text-zinc-600"
                              : "text-zinc-400"
                          }`}
                          onClick={() => setSelectedLog(row)}
                        >
                          {row.support_worker_name || "Unassigned"}
                        </td>

                        <td
                          className="p-4 cursor-pointer"
                          onClick={() => setSelectedLog(row)}
                        >
                          <span
                            className={`inline-block px-2 py-0.5 text-xs font-semibold rounded border ${
                              isDone
                                ? "bg-zinc-900 text-zinc-600 border-zinc-800 line-through"
                                : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:border-zinc-500"
                            }`}
                          >
                            {row.session_type || "General"}
                          </span>
                        </td>

                        <td
                          className={`p-4 font-mono text-xs whitespace-nowrap cursor-pointer hover:underline ${
                            isDone
                              ? "line-through text-zinc-600"
                              : "text-zinc-300"
                          }`}
                          onClick={() => setSelectedLog(row)}
                        >
                          {row.follow_up_date || "—"}
                        </td>

                        <td
                          className={`p-4 max-w-xs truncate text-xs italic cursor-pointer hover:underline ${
                            isDone
                              ? "line-through text-zinc-600"
                              : "text-zinc-400"
                          }`}
                          onClick={() => setSelectedLog(row)}
                        >
                          {row.notes || "—"}
                        </td>

                        <td className="p-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 bg-emerald-950/40 border border-emerald-800/40 px-2.5 py-1 rounded-md">
                                <Check className="w-3.5 h-3.5" /> Completed
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenDoneModal(row)}
                                className="h-8 px-2.5 bg-emerald-950/40 text-emerald-400 border-emerald-800/60 hover:bg-emerald-600 hover:text-white transition-all text-xs font-medium"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                Done
                              </Button>
                            )}

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-40 bg-zinc-900 border-zinc-800 text-zinc-200"
                              >
                                <DropdownMenuLabel className="text-xs text-zinc-400">
                                  Actions
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-zinc-800" />
                                <DropdownMenuItem
                                  onClick={() => setSelectedLog(row)}
                                  className="focus:bg-zinc-800 focus:text-white cursor-pointer"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 mr-2" />{" "}
                                  View Details
                                </DropdownMenuItem>
                                {!isDone && (
                                  <DropdownMenuItem
                                    onClick={() => handleOpenDoneModal(row)}
                                    className="focus:bg-emerald-950 focus:text-emerald-400 cursor-pointer text-emerald-400"
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5 mr-2" />{" "}
                                    Mark as Done
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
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

        {/* MOBILE RESPONSIVE CARD VIEW (Displayed on Small Screens) */}
        <div className="block md:hidden space-y-3">
          {loading ? (
            <div className="p-8 text-center text-zinc-500 border border-zinc-800 rounded-lg">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-emerald-500" />
              Loading follow-ups...
            </div>
          ) : paginatedData.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 border border-zinc-800 rounded-lg">
              <AlertCircle className="w-6 h-6 mx-auto mb-2 text-zinc-600" />
              No matching follow-ups found.
            </div>
          ) : (
            paginatedData.map((row) => {
              const isDone = row.is_completed;
              const workerInitial = (row.support_worker_name || "U")
                .charAt(0)
                .toUpperCase();

              return (
                <div
                  key={row.id}
                  style={{ backgroundColor: "#FBF9F5" }}
                  className="p-4 sm:p-5 rounded-2xl border border-amber-200/60 shadow-xs text-zinc-900 space-y-3"
                >
                  {/* Top Bar: Date & Support Worker */}
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="font-bold text-sm tracking-tight text-zinc-950">
                      {formatDisplayDate(row.follow_up_date || row.session_date)}
                    </span>

                    <div className="flex items-center gap-2 bg-stone-200/60 px-2.5 py-1 rounded-full">
                      <div className="w-5 h-5 rounded-full bg-zinc-800 text-white text-[10px] font-bold flex items-center justify-center">
                        {workerInitial}
                      </div>
                      <span className="text-xs font-semibold text-zinc-700">
                        {row.support_worker_name || "Unassigned"}
                      </span>
                    </div>
                  </div>

                  {/* Service User Name */}
                  <div className="font-semibold text-sm text-zinc-900">
                    {row.service_user_name || "Unknown User"}
                  </div>

                  {/* Notes Section */}
                  <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed font-normal wrap-break-word">
                    {row.notes || "No notes available for this support entry."}
                  </p>

                  {/* Session Type */}
                  {row.session_type && (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                      <CornerDownRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="capitalize font-medium">{row.session_type}</span>
                    </div>
                  )}

                  {/* Mobile Actions Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-300/50">
                    {row.file_url ? (
                      <button
                        onClick={() => openDocument(row.file_url)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-200/80 hover:bg-zinc-300/80 text-zinc-800 text-xs font-medium transition-colors"
                      >
                        <Paperclip className="w-3.5 h-3.5 text-zinc-700" />
                        <span className="truncate max-w-32.5">view_document.pdf</span>
                      </button>
                    ) : (
                      <div />
                    )}

                    <div className="flex items-center gap-2 flex-wrap ml-auto">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedLog(row)}
                        className="h-8 px-3 rounded-xl border-zinc-300 bg-white text-zinc-800 text-xs font-semibold shadow-xs hover:bg-zinc-100 flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-zinc-600" />
                        View Details
                      </Button>

                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-100/80 border border-emerald-300 px-3 py-1.5 rounded-xl">
                          <Check className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleOpenDoneModal(row)}
                          className="h-8 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark as Done
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Pagination Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-zinc-400">
          <div>
            {selectedRows.length} of {filteredData.length} row(s) selected.
          </div>

          <div className="flex items-center gap-2">
            <span className="mr-2">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="h-8 px-3 border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4 mr-1" /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="h-8 px-3 border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </Card>

      {/* SUPPORT LOG DETAIL POPUP */}
      <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
        <DialogContent className="sm:max-w-125 bg-zinc-950 border-zinc-800 text-zinc-100 rounded-xl flex flex-col max-h-[85vh]">
          <DialogHeader className="border-b border-zinc-800 pb-4 shrink-0">
            <DialogTitle className="text-zinc-100 flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-emerald-400" /> Support Log Details
            </DialogTitle>
          </DialogHeader>

          <div className="py-4 space-y-4 overflow-y-auto flex-1 pr-2">
            {selectedLog && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[10px] font-black uppercase text-zinc-400">Date & Time</Label>
                    <p className="text-sm font-bold text-zinc-100">
                      {selectedLog.session_date ? new Date(selectedLog.session_date).toLocaleDateString() : "—"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-[10px] font-black uppercase text-zinc-400">Duration</Label>
                    <p className="text-sm font-bold text-zinc-100">{selectedLog.duration || "—"}</p>
                  </div>
                  <div>
                    <Label className="text-[10px] font-black uppercase text-zinc-400">Support Worker</Label>
                    <p className="text-sm font-bold text-zinc-100">{selectedLog.support_worker_name || "—"}</p>
                  </div>
                  <div>
                    <Label className="text-[10px] font-black uppercase text-zinc-400">Session Type</Label>
                    <div>
                      <Badge className="bg-zinc-800 text-zinc-200 border-zinc-700 text-[10px] uppercase">
                        {selectedLog.session_type || "General"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-[10px] font-black uppercase text-zinc-400">Follow Up Date</Label>
                    <p className="text-sm font-bold text-zinc-100">{selectedLog.follow_up_date || "—"}</p>
                  </div>
                  <div>
                    <Label className="text-[10px] font-black uppercase text-zinc-400">Session Mode</Label>
                    <p className="text-sm font-bold capitalize text-zinc-100">{selectedLog.session_mode || "—"}</p>
                  </div>
                </div>

                <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <Label className="text-[10px] font-black uppercase text-zinc-400 block">Detailed Notes</Label>
                    <button
                      onClick={() => {
                        if (selectedLog?.notes) {
                          navigator.clipboard.writeText(selectedLog.notes);
                          toast.success("Notes copied to clipboard");
                        }
                      }}
                      className="flex items-center gap-1 text-[10px] font-black text-zinc-300 hover:text-white transition-colors uppercase"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                    {selectedLog.notes || "No notes provided for this session."}
                  </p>
                </div>

                {selectedLog.file_url && (
                  <div className="flex items-center justify-between p-3 border border-emerald-800/40 bg-emerald-950/20 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-emerald-400" />
                      <span className="text-xs font-bold text-zinc-100">Attached Record</span>
                    </div>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-500 text-white h-8 text-[10px] font-black"
                      onClick={() => openDocument(selectedLog.file_url)}
                    >
                      VIEW ATTACHMENT
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>

          <DialogFooter className="border-t border-zinc-800 pt-4 shrink-0">
            <Button
              variant="outline"
              onClick={() => setSelectedLog(null)}
              className="w-full bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              Close Record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* "MARK AS DONE" FORM MODAL */}
      <Dialog open={openModal} onOpenChange={setOpenModal}>
        <DialogContent className="sm:max-w-lg bg-zinc-950 border-zinc-800 text-zinc-100 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" /> Complete Support Session
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-400">
              Fill out new session details to complete this log.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveAndMarkDone} className="space-y-4 py-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-zinc-300">Service User</Label>
              <Input
                value={formData.service_user_name}
                onChange={(e) => setFormData((prev) => ({ ...prev, service_user_name: e.target.value }))}
                placeholder="Enter service user name"
                className="bg-zinc-900 border-zinc-800 text-sm focus:border-zinc-700"
                required
                disabled={fetchingUser}
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-zinc-300">Support Worker</Label>
              <Select
                value={formData.support_worker_name}
                onValueChange={(value) => setFormData((prev) => ({ ...prev, support_worker_name: value }))}
              >
                <SelectTrigger className="bg-zinc-900 border-zinc-800 text-sm">
                  <SelectValue placeholder="Select worker" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                  {supportWorkers.map((worker) => (
                    <SelectItem key={worker} value={worker}>
                      {worker}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label className="text-xs font-semibold text-zinc-300">Session Type</Label>
                <Select
                  value={formData.session_type}
                  onValueChange={(val) => setFormData({ ...formData, session_type: val })}
                >
                  <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-800 text-sm">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                    <SelectItem value="appointment">Appointment</SelectItem>
                    <SelectItem value="1to1">1:1 Session</SelectItem>
                    <SelectItem value="welfare">Welfare Check</SelectItem>
                    <SelectItem value="support">Support</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="room-check">Room Check</SelectItem>
                    <SelectItem value="hb">HB</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs font-semibold text-zinc-300">Mode of Support</Label>
                <Select
                  value={formData.session_mode}
                  onValueChange={(val) => setFormData({ ...formData, session_mode: val })}
                >
                  <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-800 text-sm">
                    <SelectValue placeholder="Select mode" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
                    <SelectItem value="in-person">In-Person</SelectItem>
                    <SelectItem value="phone">By Phone</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="text">Text Message</SelectItem>
                    <SelectItem value="post">By Post</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-zinc-300">Session Date</Label>
                <Input
                  type="date"
                  value={formData.session_date}
                  onChange={(e) => setFormData((prev) => ({ ...prev, session_date: e.target.value }))}
                  className="bg-zinc-900 border-zinc-800 text-sm"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-zinc-300">Duration (HH:MM)</Label>
                <Select
                  value={formData.duration}
                  onValueChange={(val) => setFormData({ ...formData, duration: val })}
                >
                  <SelectTrigger className="bg-zinc-900 border-zinc-800 text-sm">
                    <SelectValue placeholder="Select duration" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100 max-h-48">
                    {generateDurations().map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-zinc-300">Session Notes</Label>
              <Textarea
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                placeholder="Write summary notes here..."
                className="bg-zinc-900 border-zinc-800 text-sm resize-none"
              />
            </div>

            <div className="flex flex-col justify-end pb-1">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="followup"
                  checked={showFollowUpDate}
                  onCheckedChange={(checked) => setShowFollowUpDate(!!checked)}
                  className="border-zinc-700 data-[state=checked]:bg-emerald-600"
                />
                <Label htmlFor="followup" className="text-sm cursor-pointer font-medium text-zinc-300">
                  Follow-up required
                </Label>
              </div>
            </div>

            <AnimatePresence>
              {showFollowUpDate && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="sm:col-span-2"
                >
                  <div className="pt-2">
                    <Label className="text-zinc-300 font-medium text-xs">Follow-up date</Label>
                    <Input
                      className="mt-1 bg-zinc-900 border-zinc-800 text-sm"
                      type="date"
                      value={formData.follow_up_date || ""}
                      onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <Label className="text-xs font-semibold text-zinc-300">Attachments (PDF, DOC, DOCX only)</Label>
              <div className="mt-1 relative">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="flex items-center gap-2 rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-400 cursor-pointer hover:bg-zinc-900/50 transition-colors"
                >
                  <Paperclip className="h-4 w-4 shrink-0" />
                  <span className="truncate">{selectedFile ? selectedFile.name : "Click to upload document"}</span>
                </label>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpenModal(false)}
                className="text-zinc-400 hover:text-zinc-100"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save & Complete Log"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}










// "use client";

// import React, { useEffect, useState } from "react";
// import PageBanner from "@/components/dashboard/PageBanner";
// import { supabase } from "@/lib/supabase";
// import { motion, AnimatePresence } from "framer-motion";
// import { toast } from "sonner";
// import { useRouter } from "next/navigation";

// import {
//   Search,
//   CheckCircle2,
//   MoreHorizontal,
//   ChevronLeft,
//   ChevronRight,
//   Loader2,
//   Calendar,
//   AlertCircle,
//   ExternalLink,
//   Check,
//   Paperclip,
//   ClipboardList,
//   Copy,
//   FileText,
//   Filter,
//   Send,
//   CornerDownRight,
//   Eye,
// } from "lucide-react";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Label } from "@/components/ui/label";
// import { Badge } from "@/components/ui/badge";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogFooter,
//   DialogDescription,
// } from "@/components/ui/dialog";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";

// const supportWorkers = [
//   "Amna",
//   "Omar",
//   "Megan",
//   "Adnan",
//   "Abdul",
//   "Jamie",
//   "Jermaine",
//   "Zivile",
//   "Lukhmann Ali",
//   "Mikee",
//   "Marie McGill",
//   "Annar",
//   "Fiona",
// ];

// export default function DashboardPage() {
//   const router = useRouter();
//   const [followUps, setFollowUps] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [fetchingUser, setFetchingUser] = useState(false);
//   const [serviceUserName, setServiceUserName] = useState("");

//   // Table State
//   const [searchTerm, setSearchTerm] = useState("");
//   const [statusFilter, setStatusFilter] = useState("pending");
//   const [selectedRows, setSelectedRows] = useState([]);
//   const [currentPage, setCurrentPage] = useState(1);
//   const pageSize = 5;

//   // Dialog & Form State
//   const [openModal, setOpenModal] = useState(false);
//   const [selectedLogRow, setSelectedLogRow] = useState(null);
//   const [selectedLog, setSelectedLog] = useState(null);
//   const [showFollowUpDate, setShowFollowUpDate] = useState(false);
//   const [selectedFile, setSelectedFile] = useState(null);

//   const [formData, setFormData] = useState({
//     service_user_id: "",
//     service_user_name: "",
//     support_worker_id: "",
//     support_worker_name: "",
//     session_type: "",
//     session_mode: "",
//     session_date: new Date().toISOString().split("T")[0],
//     duration: "",
//     notes: "",
//     follow_up_date: null,
//     file_path: null,
//     file_url: null,
//   });

//   useEffect(() => {
//     fetchRecentFollowUps();
//   }, []);

//   const triggerManualEmail = async () => {
//     const toastId = toast.loading("Sending test report email...");
//     try {
//       const res = await fetch("/api/cron/send-report", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${process.env.NEXT_PUBLIC_CRON_SECRET || ""}`
//         }
//       });

//       const contentType = res.headers.get("content-type");
//       if (!contentType || !contentType.includes("application/json")) {
//         const rawText = await res.text();
//         console.error("Server Response:", rawText);
//         throw new Error(`Server status ${res.status} (Non-JSON response).`);
//       }

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.error || "Failed to send");

//       toast.success("Email sent successfully!", { id: toastId });
//     } catch (err) {
//       console.error(err);
//       toast.error(`Email error: ${err.message}`, { id: toastId });
//     }
//   };

//   const getInitialData = async (serviceUserId) => {
//     try {
//       setFetchingUser(true);
//       const {
//         data: { user },
//         error: authError,
//       } = await supabase.auth.getUser();
//       if (authError || !user) {
//         toast.error("Session expired. Please login again.");
//         return;
//       }

//       const rawName = user.user_metadata?.full_name || user.email.split("@")[0];

//       if (serviceUserId) {
//         const { data: serviceUser, error: sError } = await supabase
//           .from("service_user_intake")
//           .select("service_user_name")
//           .eq("id", serviceUserId)
//           .single();

//         if (sError) throw sError;

//         if (serviceUser) {
//           setServiceUserName(serviceUser.service_user_name);
//           setFormData((prev) => ({
//             ...prev,
//             service_user_name: serviceUser.service_user_name,
//             support_worker_name: rawName,
//             support_worker_id: user.id,
//           }));
//         }
//       } else {
//         setFormData((prev) => ({
//           ...prev,
//           support_worker_name: rawName,
//           support_worker_id: user.id,
//         }));
//       }
//     } catch (err) {
//       console.error("Initialization error:", err);
//       toast.error("Could not load user data");
//     } finally {
//       setFetchingUser(false);
//     }
//   };

//   const fetchRecentFollowUps = async () => {
//     try {
//       setLoading(true);
//       const today = new Date().toISOString().split("T")[0];

//       const { data, error } = await supabase
//         .from("support_logs")
//         .select("*")
//         .gte("follow_up_date", today)
//         .order("follow_up_date", { ascending: true });

//       if (error) throw error;
//       setFollowUps(data || []);
//     } catch (err) {
//       console.error("Error fetching follow-ups:", err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const generateDurations = () => {
//     const times = [];
//     for (let i = 15; i <= 240; i += 15) {
//       const hrs = Math.floor(i / 60);
//       const mins = i % 60;
//       times.push(
//         `${hrs.toString().padStart(2, "0")}:${mins
//           .toString()
//           .padStart(2, "0")}`,
//       );
//     }
//     return times;
//   };

//   const handleFileChange = (e) => {
//     const file = e.target.files?.[0];
//     if (file) {
//       const fileExt = file.name.split(".").pop();
//       const allowed = ["pdf", "doc", "docx"];
//       if (!allowed.includes(fileExt.toLowerCase())) {
//         toast.error("Invalid file type. Please upload PDF or Word docs.");
//         return;
//       }
//       setSelectedFile(file);
//     }
//   };

//   const openDocument = (url) => {
//     if (url) window.open(url, "_blank");
//   };

//   const handleOpenDoneModal = (row) => {
//     setSelectedLogRow(row);
//     setSelectedFile(null);
//     setShowFollowUpDate(false);

//     setFormData({
//       service_user_id: row.service_user_id || "",
//       service_user_name: row.service_user_name || "",
//       support_worker_id: row.support_worker_id || "",
//       support_worker_name: row.support_worker_name || "",
//       session_type: "",
//       session_mode: "",
//       session_date: new Date().toISOString().split("T")[0],
//       duration: "",
//       notes: "",
//       follow_up_date: null,
//       file_path: null,
//       file_url: null,
//     });

//     getInitialData(row.service_user_id);
//     setOpenModal(true);
//   };

//   const handleSaveAndMarkDone = async (e) => {
//     e.preventDefault();
//     if (!selectedLogRow) return;

//     setIsSubmitting(true);
//     try {
//       let uploadedFilePath = null;
//       let publicUrl = null;

//       if (selectedFile) {
//         const fileExt = selectedFile.name.split(".").pop();
//         const fileName = `${selectedLogRow.service_user_id || "general"}/${Math.random()}.${fileExt}`;
//         const filePath = `${fileName}`;

//         const { error: uploadError } = await supabase.storage
//           .from("support_documents")
//           .upload(filePath, selectedFile);

//         if (uploadError) throw uploadError;

//         uploadedFilePath = filePath;
//         const { data: urlData } = supabase.storage
//           .from("support_documents")
//           .getPublicUrl(filePath);
//         publicUrl = urlData.publicUrl;
//       }

//       const completedAt = new Date().toISOString();

//       const { error: updateError } = await supabase
//         .from("support_logs")
//         .update({ is_completed: true, completed_at: completedAt })
//         .eq("id", selectedLogRow.id);

//       if (updateError) throw updateError;

//       const newLogPayload = {
//         ...formData,
//         follow_up_date: showFollowUpDate ? formData.follow_up_date : null,
//         file_path: uploadedFilePath,
//         file_url: publicUrl,
//         created_at: new Date(),
//       };

//       const { error: insertError } = await supabase
//         .from("support_logs")
//         .insert([newLogPayload]);

//       if (insertError) throw insertError;

//       toast.success("Support log saved successfully");

//       setFollowUps((prev) =>
//         prev.map((item) =>
//           item.id === selectedLogRow.id
//             ? { ...item, is_completed: true, completed_at: completedAt }
//             : item,
//         ),
//       );

//       setOpenModal(false);
//     } catch (error) {
//       console.error("Save error:", error);
//       toast.error(error.message || "Failed to save log");
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleSelectAll = (checked) => {
//     if (checked) {
//       setSelectedRows(paginatedData.map((item) => item.id));
//     } else {
//       setSelectedRows([]);
//     }
//   };

//   const handleSelectRow = (id, checked) => {
//     if (checked) {
//       setSelectedRows((prev) => [...prev, id]);
//     } else {
//       setSelectedRows((prev) => prev.filter((rowId) => rowId !== id));
//     }
//   };

//   const filteredData = followUps.filter((item) => {
//     const term = searchTerm.toLowerCase();
//     const matchesSearch =
//       item.service_user_name?.toLowerCase().includes(term) ||
//       item.support_worker_name?.toLowerCase().includes(term) ||
//       item.session_type?.toLowerCase().includes(term) ||
//       item.notes?.toLowerCase().includes(term);

//     if (!matchesSearch) return false;

//     const completedAtTime = item.completed_at
//       ? new Date(item.completed_at).getTime()
//       : item.updated_at
//         ? new Date(item.updated_at).getTime()
//         : null;
//     const now = new Date().getTime();
//     const isWithin24Hours = completedAtTime
//       ? now - completedAtTime <= 24 * 60 * 60 * 1000
//       : false;

//     if (statusFilter === "pending") {
//       return !item.is_completed || (item.is_completed && isWithin24Hours);
//     }

//     if (statusFilter === "completed") {
//       return item.is_completed;
//     }

//     return true;
//   });

//   const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
//   const paginatedData = filteredData.slice(
//     (currentPage - 1) * pageSize,
//     currentPage * pageSize,
//   );

//   const formatDisplayDate = (dateStr) => {
//     if (!dateStr) return "—";
//     try {
//       const d = new Date(dateStr);
//       return d.toLocaleDateString("en-GB", {
//         day: "2-digit",
//         month: "short",
//         year: "numeric",
//       });
//     } catch {
//       return dateStr;
//     }
//   };

//   // Helper variable for "present date" to enforce the disabling of "Done"
//   const todayDateString = new Date().toISOString().split("T")[0];

//   return (
//     <div className="space-y-6 p-4 sm:p-6 md:p-10 max-w-7xl mx-auto dark text-foreground">
//       <PageBanner
//         title="Dashboard Overview"
//         subtitle="Manage upcoming follow-up tasks and support logs"
//         category="System Overview"
//       />

//       <Card className="p-4 sm:p-6 bg-sidebar border border-zinc-800 rounded-xl space-y-4 shadow-2xl text-zinc-100">
//         <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
//           <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
//             {/* Search Input */}
//             <div className="relative w-full sm:w-64">
//               <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
//               <Input
//                 placeholder="Filter follow-ups..."
//                 value={searchTerm}
//                 onChange={(e) => {
//                   setSearchTerm(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="pl-9 bg-zinc-950 border-zinc-800 text-sm focus-visible:ring-1 focus-visible:ring-zinc-700 placeholder:text-zinc-500"
//               />
//             </div>

//             {/* Status Dropdown Filter */}
//             <div className="w-full sm:w-44">
//               <Select
//                 value={statusFilter}
//                 onValueChange={(val) => {
//                   setStatusFilter(val);
//                   setCurrentPage(1);
//                 }}
//               >
//                 <SelectTrigger className="bg-zinc-950 border-zinc-800 text-sm text-zinc-300">
//                   <div className="flex items-center gap-2">
//                     <Filter className="w-3.5 h-3.5 text-emerald-500" />
//                     <SelectValue placeholder="Status Filter" />
//                   </div>
//                 </SelectTrigger>
//                 <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-200">
//                   <SelectItem value="pending">Pending (Recent)</SelectItem>
//                   <SelectItem value="completed">Completed Only</SelectItem>
//                   <SelectItem value="all">All Logs</SelectItem>
//                 </SelectContent>
//               </Select>
//             </div>
//           </div>

//           <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full lg:w-auto">
//             <Button
//               onClick={triggerManualEmail}
//               className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs flex items-center gap-2 shrink-0 h-9"
//             >
//               <Send className="w-3.5 h-3.5" />
//               Send Test Email Now
//             </Button>

//             <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
//               <Calendar className="w-4 h-4 text-emerald-500" />
//               <span>{filteredData.length} Actions Scheduled</span>
//             </div>
//           </div>
//         </div>

//         {/* DESKTOP & TABLET TABLE VIEW (Hidden on Mobile Screens) */}
//         <div className="hidden md:block rounded-lg border border-zinc-800 overflow-hidden bg-sidebar">
//           <div className="overflow-x-auto">
//             <table className="w-full text-left text-sm min-w-175">
//               <thead className="border-b border-zinc-800 bg-zinc-900/50 text-xs text-zinc-400 uppercase tracking-wider">
//                 <tr>
//                   <th className="p-4 w-10">
//                     <Checkbox
//                       checked={
//                         paginatedData.length > 0 &&
//                         paginatedData.every((item) =>
//                           selectedRows.includes(item.id),
//                         )
//                       }
//                       onCheckedChange={handleSelectAll}
//                       className="border-zinc-700 data-[state=checked]:bg-zinc-100 data-[state=checked]:text-zinc-900"
//                     />
//                   </th>
//                   <th className="p-4 font-semibold text-zinc-300">
//                     Service User
//                   </th>
//                   <th className="p-4 font-semibold text-zinc-300">Worker</th>
//                   <th className="p-4 font-semibold text-zinc-300">Session</th>
//                   <th className="p-4 font-semibold text-zinc-300">
//                     Follow-up Date
//                   </th>
//                   <th className="p-4 font-semibold text-zinc-300">Notes</th>
//                   <th className="p-4 font-semibold text-right text-zinc-300">
//                     Action
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-zinc-800/60">
//                 {loading ? (
//                   <tr>
//                     <td colSpan={7} className="p-8 text-center text-zinc-500">
//                       <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-emerald-500" />
//                       Loading follow-ups...
//                     </td>
//                   </tr>
//                 ) : paginatedData.length === 0 ? (
//                   <tr>
//                     <td colSpan={7} className="p-8 text-center text-zinc-500">
//                       <AlertCircle className="w-6 h-6 mx-auto mb-2 text-zinc-600" />
//                       No matching follow-ups found.
//                     </td>
//                   </tr>
//                 ) : (
//                   paginatedData.map((row) => {
//                     const isDone = row.is_completed;
//                     const isFollowUpToday = row.follow_up_date === todayDateString;

//                     return (
//                       <tr
//                         key={row.id}
//                         className={`transition-colors group ${
//                           isDone
//                             ? "bg-zinc-950/40 text-zinc-500 opacity-60"
//                             : "hover:bg-zinc-900/40"
//                         }`}
//                       >
//                         <td className="p-4">
//                           <Checkbox
//                             checked={selectedRows.includes(row.id)}
//                             onCheckedChange={(checked) =>
//                               handleSelectRow(row.id, checked)
//                             }
//                             className="border-zinc-700 data-[state=checked]:bg-zinc-100 data-[state=checked]:text-zinc-900"
//                           />
//                         </td>

//                         <td
//                           className={`p-4 font-medium whitespace-nowrap cursor-pointer hover:underline ${
//                             isDone
//                               ? "line-through text-zinc-500"
//                               : "text-zinc-100"
//                           }`}
//                           onClick={() => setSelectedLog(row)}
//                         >
//                           {row.service_user_name || "Unknown User"}
//                         </td>

//                         <td
//                           className={`p-4 whitespace-nowrap cursor-pointer hover:underline ${
//                             isDone
//                               ? "line-through text-zinc-600"
//                               : "text-zinc-400"
//                           }`}
//                           onClick={() => setSelectedLog(row)}
//                         >
//                           {row.support_worker_name || "Unassigned"}
//                         </td>

//                         <td
//                           className="p-4 cursor-pointer"
//                           onClick={() => setSelectedLog(row)}
//                         >
//                           <span
//                             className={`inline-block px-2 py-0.5 text-xs font-semibold rounded border ${
//                               isDone
//                                 ? "bg-zinc-900 text-zinc-600 border-zinc-800 line-through"
//                                 : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:border-zinc-500"
//                             }`}
//                           >
//                             {row.session_type || "General"}
//                           </span>
//                         </td>

//                         <td
//                           className={`p-4 font-mono text-xs whitespace-nowrap cursor-pointer hover:underline ${
//                             isDone
//                               ? "line-through text-zinc-600"
//                               : "text-zinc-300"
//                           }`}
//                           onClick={() => setSelectedLog(row)}
//                         >
//                           {row.follow_up_date || "—"}
//                         </td>

//                         <td
//                           className={`p-4 max-w-xs truncate text-xs italic cursor-pointer hover:underline ${
//                             isDone
//                               ? "line-through text-zinc-600"
//                               : "text-zinc-400"
//                           }`}
//                           onClick={() => setSelectedLog(row)}
//                         >
//                           {row.notes || "—"}
//                         </td>

//                         <td className="p-4 text-right whitespace-nowrap">
//                           <div className="flex items-center justify-end gap-2">
//                             {isDone ? (
//                               <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 bg-emerald-950/40 border border-emerald-800/40 px-2.5 py-1 rounded-md">
//                                 <Check className="w-3.5 h-3.5" /> Completed
//                               </span>
//                             ) : (
//                               <Button
//                                 size="sm"
//                                 variant="outline"
//                                 onClick={() => handleOpenDoneModal(row)}
//                                 disabled={!isFollowUpToday}
//                                 className="h-8 px-2.5 bg-emerald-950/40 text-emerald-400 border-emerald-800/60 hover:bg-emerald-600 hover:text-white transition-all text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed"
//                               >
//                                 <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
//                                 Done
//                               </Button>
//                             )}

//                             <DropdownMenu>
//                               <DropdownMenuTrigger asChild>
//                                 <Button
//                                   variant="ghost"
//                                   size="sm"
//                                   className="h-8 w-8 p-0 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800"
//                                 >
//                                   <MoreHorizontal className="h-4 w-4" />
//                                 </Button>
//                               </DropdownMenuTrigger>
//                               <DropdownMenuContent
//                                 align="end"
//                                 className="w-40 bg-zinc-900 border-zinc-800 text-zinc-200"
//                               >
//                                 <DropdownMenuLabel className="text-xs text-zinc-400">
//                                   Actions
//                                 </DropdownMenuLabel>
//                                 <DropdownMenuSeparator className="bg-zinc-800" />
//                                 <DropdownMenuItem
//                                   onClick={() => setSelectedLog(row)}
//                                   className="focus:bg-zinc-800 focus:text-white cursor-pointer"
//                                 >
//                                   <ExternalLink className="w-3.5 h-3.5 mr-2" />{" "}
//                                   View Details
//                                 </DropdownMenuItem>
//                                 {!isDone && (
//                                   <DropdownMenuItem
//                                     onClick={() => handleOpenDoneModal(row)}
//                                     disabled={!isFollowUpToday}
//                                     className="focus:bg-emerald-950 focus:text-emerald-400 cursor-pointer 
//                                     text-emerald-400 data-disabled:opacity-50 
//                                     data-disabled:cursor-not-allowed"
//                                   >
//                                     <CheckCircle2 className="w-3.5 h-3.5 mr-2" />{" "}
//                                     Mark as Done
//                                   </DropdownMenuItem>
//                                 )}
//                               </DropdownMenuContent>
//                             </DropdownMenu>
//                           </div>
//                         </td>
//                       </tr>
//                     );
//                   })
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* MOBILE RESPONSIVE CARD VIEW (Displayed on Small Screens) */}
//         <div className="block md:hidden space-y-3">
//           {loading ? (
//             <div className="p-8 text-center text-zinc-500 border border-zinc-800 rounded-lg">
//               <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-emerald-500" />
//               Loading follow-ups...
//             </div>
//           ) : paginatedData.length === 0 ? (
//             <div className="p-8 text-center text-zinc-500 border border-zinc-800 rounded-lg">
//               <AlertCircle className="w-6 h-6 mx-auto mb-2 text-zinc-600" />
//               No matching follow-ups found.
//             </div>
//           ) : (
//             paginatedData.map((row) => {
//               const isDone = row.is_completed;
//               const isFollowUpToday = row.follow_up_date === todayDateString;
//               const workerInitial = (row.support_worker_name || "U")
//                 .charAt(0)
//                 .toUpperCase();

//               return (
//                 <div
//                   key={row.id}
//                   style={{ backgroundColor: "#FBF9F5" }}
//                   className="p-4 sm:p-5 rounded-2xl border border-amber-200/60 shadow-xs text-zinc-900 space-y-3"
//                 >
//                   {/* Top Bar: Date & Support Worker */}
//                   <div className="flex items-center justify-between flex-wrap gap-2">
//                     <span className="font-bold text-sm tracking-tight text-zinc-950">
//                       {formatDisplayDate(row.follow_up_date || row.session_date)}
//                     </span>

//                     <div className="flex items-center gap-2 bg-stone-200/60 px-2.5 py-1 rounded-full">
//                       <div className="w-5 h-5 rounded-full bg-zinc-800 text-white text-[10px] font-bold flex items-center justify-center">
//                         {workerInitial}
//                       </div>
//                       <span className="text-xs font-semibold text-zinc-700">
//                         {row.support_worker_name || "Unassigned"}
//                       </span>
//                     </div>
//                   </div>

//                   {/* Service User Name */}
//                   <div className="font-semibold text-sm text-zinc-900">
//                     {row.service_user_name || "Unknown User"}
//                   </div>

//                   {/* Notes Section */}
//                   <p className="text-xs sm:text-sm text-zinc-800 leading-relaxed font-normal wrap-break-word">
//                     {row.notes || "No notes available for this support entry."}
//                   </p>

//                   {/* Session Type */}
//                   {row.session_type && (
//                     <div className="flex items-center gap-1.5 text-xs text-zinc-500">
//                       <CornerDownRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
//                       <span className="capitalize font-medium">{row.session_type}</span>
//                     </div>
//                   )}

//                   {/* Mobile Actions Toolbar */}
//                   <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-zinc-300/50">
//                     {row.file_url ? (
//                       <button
//                         onClick={() => openDocument(row.file_url)}
//                         className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-200/80 hover:bg-zinc-300/80 text-zinc-800 text-xs font-medium transition-colors"
//                       >
//                         <Paperclip className="w-3.5 h-3.5 text-zinc-700" />
//                         <span className="truncate max-w-32.5">view_document.pdf</span>
//                       </button>
//                     ) : (
//                       <div />
//                     )}

//                     <div className="flex items-center gap-2 flex-wrap ml-auto">
//                       <Button
//                         size="sm"
//                         variant="outline"
//                         onClick={() => setSelectedLog(row)}
//                         className="h-8 px-3 rounded-xl border-zinc-300 bg-white text-zinc-800 text-xs font-semibold shadow-xs hover:bg-zinc-100 flex items-center gap-1.5"
//                       >
//                         <Eye className="w-3.5 h-3.5 text-zinc-600" />
//                         View Details
//                       </Button>

//                       {isDone ? (
//                         <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-100/80 border border-emerald-300 px-3 py-1.5 rounded-xl">
//                           <Check className="w-3.5 h-3.5" /> Done
//                         </span>
//                       ) : (
//                         <Button
//                           size="sm"
//                           onClick={() => handleOpenDoneModal(row)}
//                           disabled={!isFollowUpToday}
//                           className="h-8 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
//                         >
//                           <CheckCircle2 className="w-3.5 h-3.5" />
//                           Mark as Done
//                         </Button>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               );
//             })
//           )}
//         </div>

//         {/* Footer Pagination Controls */}
//         <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-zinc-400">
//           <div>
//             {selectedRows.length} of {filteredData.length} row(s) selected.
//           </div>

//           <div className="flex items-center gap-2">
//             <span className="mr-2">
//               Page {currentPage} of {totalPages}
//             </span>
//             <Button
//               variant="outline"
//               size="sm"
//               disabled={currentPage === 1}
//               onClick={() => setCurrentPage((p) => p - 1)}
//               className="h-8 px-3 border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-40"
//             >
//               <ChevronLeft className="h-4 w-4 mr-1" /> Previous
//             </Button>
//             <Button
//               variant="outline"
//               size="sm"
//               disabled={currentPage >= totalPages}
//               onClick={() => setCurrentPage((p) => p + 1)}
//               className="h-8 px-3 border-zinc-800 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 hover:text-white disabled:opacity-40"
//             >
//               Next <ChevronRight className="h-4 w-4 ml-1" />
//             </Button>
//           </div>
//         </div>
//       </Card>

//       {/* SUPPORT LOG DETAIL POPUP */}
//       <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
//         <DialogContent className="sm:max-w-125 bg-zinc-950 border-zinc-800 text-zinc-100 rounded-xl flex flex-col max-h-[85vh]">
//           <DialogHeader className="border-b border-zinc-800 pb-4 shrink-0">
//             <DialogTitle className="text-zinc-100 flex items-center gap-2">
//               <ClipboardList className="h-5 w-5 text-emerald-400" /> Support Log Details
//             </DialogTitle>
//           </DialogHeader>

//           <div className="py-4 space-y-4 overflow-y-auto flex-1 pr-2">
//             {selectedLog && (
//               <>
//                 <div className="grid grid-cols-2 gap-4">
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-zinc-400">Date & Time</Label>
//                     <p className="text-sm font-bold text-zinc-100">
//                       {selectedLog.session_date ? new Date(selectedLog.session_date).toLocaleDateString() : "—"}
//                     </p>
//                   </div>
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-zinc-400">Duration</Label>
//                     <p className="text-sm font-bold text-zinc-100">{selectedLog.duration || "—"}</p>
//                   </div>
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-zinc-400">Support Worker</Label>
//                     <p className="text-sm font-bold text-zinc-100">{selectedLog.support_worker_name || "—"}</p>
//                   </div>
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-zinc-400">Session Type</Label>
//                     <div>
//                       <Badge className="bg-zinc-800 text-zinc-200 border-zinc-700 text-[10px] uppercase">
//                         {selectedLog.session_type || "General"}
//                       </Badge>
//                     </div>
//                   </div>
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-zinc-400">Follow Up Date</Label>
//                     <p className="text-sm font-bold text-zinc-100">{selectedLog.follow_up_date || "—"}</p>
//                   </div>
//                   <div>
//                     <Label className="text-[10px] font-black uppercase text-zinc-400">Session Mode</Label>
//                     <p className="text-sm font-bold capitalize text-zinc-100">{selectedLog.session_mode || "—"}</p>
//                   </div>
//                 </div>

//                 <div className="bg-zinc-900/60 border border-zinc-800 p-4 rounded-lg">
//                   <div className="flex justify-between items-center mb-2">
//                     <Label className="text-[10px] font-black uppercase text-zinc-400 block">Detailed Notes</Label>
//                     <button
//                       onClick={() => {
//                         if (selectedLog?.notes) {
//                           navigator.clipboard.writeText(selectedLog.notes);
//                           toast.success("Notes copied to clipboard");
//                         }
//                       }}
//                       className="flex items-center gap-1 text-[10px] font-black text-zinc-300 hover:text-white transition-colors uppercase"
//                     >
//                       <Copy className="h-3 w-3" /> Copy
//                     </button>
//                   </div>
//                   <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
//                     {selectedLog.notes || "No notes provided for this session."}
//                   </p>
//                 </div>

//                 {selectedLog.file_url && (
//                   <div className="flex items-center justify-between p-3 border border-emerald-800/40 bg-emerald-950/20 rounded-lg">
//                     <div className="flex items-center gap-2">
//                       <FileText className="h-5 w-5 text-emerald-400" />
//                       <span className="text-xs font-bold text-zinc-100">Attached Record</span>
//                     </div>
//                     <Button
//                       size="sm"
//                       className="bg-emerald-600 hover:bg-emerald-500 text-white h-8 text-[10px] font-black"
//                       onClick={() => openDocument(selectedLog.file_url)}
//                     >
//                       VIEW ATTACHMENT
//                     </Button>
//                   </div>
//                 )}
//               </>
//             )}
//           </div>

//           <DialogFooter className="border-t border-zinc-800 pt-4 shrink-0">
//             <Button
//               variant="outline"
//               onClick={() => setSelectedLog(null)}
//               className="w-full bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white"
//             >
//               Close Record
//             </Button>
//           </DialogFooter>
//         </DialogContent>
//       </Dialog>

//       {/* "MARK AS DONE" FORM MODAL */}
//       <Dialog open={openModal} onOpenChange={setOpenModal}>
//         <DialogContent className="sm:max-w-lg bg-zinc-950 border-zinc-800 text-zinc-100 max-h-[85vh] overflow-y-auto">
//           <DialogHeader>
//             <DialogTitle className="text-lg font-bold flex items-center gap-2 text-emerald-400">
//               <CheckCircle2 className="w-5 h-5" /> Complete Support Session
//             </DialogTitle>
//             <DialogDescription className="text-xs text-zinc-400">
//               Fill out new session details to complete this log.
//             </DialogDescription>
//           </DialogHeader>

//           <form onSubmit={handleSaveAndMarkDone} className="space-y-4 py-2">
//             <div className="space-y-1">
//               <Label className="text-xs font-semibold text-zinc-300">Service User</Label>
//               <Input
//                 value={formData.service_user_name}
//                 onChange={(e) => setFormData((prev) => ({ ...prev, service_user_name: e.target.value }))}
//                 placeholder="Enter service user name"
//                 className="bg-zinc-900 border-zinc-800 text-sm focus:border-zinc-700"
//                 required
//                 disabled={fetchingUser}
//               />
//             </div>

//             <div className="space-y-1">
//               <Label className="text-xs font-semibold text-zinc-300">Support Worker</Label>
//               <Select
//                 value={formData.support_worker_name}
//                 onValueChange={(value) => setFormData((prev) => ({ ...prev, support_worker_name: value }))}
//               >
//                 <SelectTrigger className="bg-zinc-900 border-zinc-800 text-sm">
//                   <SelectValue placeholder="Select worker" />
//                 </SelectTrigger>
//                 <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
//                   {supportWorkers.map((worker) => (
//                     <SelectItem key={worker} value={worker}>
//                       {worker}
//                     </SelectItem>
//                   ))}
//                 </SelectContent>
//               </Select>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div>
//                 <Label className="text-xs font-semibold text-zinc-300">Session Type</Label>
//                 <Select
//                   value={formData.session_type}
//                   onValueChange={(val) => setFormData({ ...formData, session_type: val })}
//                 >
//                   <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-800 text-sm">
//                     <SelectValue placeholder="Select type" />
//                   </SelectTrigger>
//                   <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
//                     <SelectItem value="appointment">Appointment</SelectItem>
//                     <SelectItem value="1to1">1:1 Session</SelectItem>
//                     <SelectItem value="welfare">Welfare Check</SelectItem>
//                     <SelectItem value="support">Support</SelectItem>
//                     <SelectItem value="general">General</SelectItem>
//                     <SelectItem value="room-check">Room Check</SelectItem>
//                     <SelectItem value="hb">HB</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div>
//                 <Label className="text-xs font-semibold text-zinc-300">Mode of Support</Label>
//                 <Select
//                   value={formData.session_mode}
//                   onValueChange={(val) => setFormData({ ...formData, session_mode: val })}
//                 >
//                   <SelectTrigger className="mt-1 bg-zinc-900 border-zinc-800 text-sm">
//                     <SelectValue placeholder="Select mode" />
//                   </SelectTrigger>
//                   <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100">
//                     <SelectItem value="in-person">In-Person</SelectItem>
//                     <SelectItem value="phone">By Phone</SelectItem>
//                     <SelectItem value="email">Email</SelectItem>
//                     <SelectItem value="text">Text Message</SelectItem>
//                     <SelectItem value="post">By Post</SelectItem>
//                   </SelectContent>
//                 </Select>
//               </div>
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//               <div className="space-y-1">
//                 <Label className="text-xs font-semibold text-zinc-300">Session Date</Label>
//                 <Input
//                   type="date"
//                   value={formData.session_date}
//                   onChange={(e) => setFormData((prev) => ({ ...prev, session_date: e.target.value }))}
//                   className="bg-zinc-900 border-zinc-800 text-sm"
//                 />
//               </div>

//               <div className="space-y-1">
//                 <Label className="text-xs font-semibold text-zinc-300">Duration (HH:MM)</Label>
//                 <Select
//                   value={formData.duration}
//                   onValueChange={(val) => setFormData({ ...formData, duration: val })}
//                 >
//                   <SelectTrigger className="bg-zinc-900 border-zinc-800 text-sm">
//                     <SelectValue placeholder="Select duration" />
//                   </SelectTrigger>
//                   <SelectContent className="bg-zinc-900 border-zinc-800 text-zinc-100 max-h-48">
//                     {generateDurations().map((time) => (
//                       <SelectItem key={time} value={time}>
//                         {time}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>
//             </div>

//             <div className="space-y-1">
//               <Label className="text-xs font-semibold text-zinc-300">Session Notes</Label>
//               <Textarea
//                 rows={3}
//                 value={formData.notes}
//                 onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
//                 placeholder="Write summary notes here..."
//                 className="bg-zinc-900 border-zinc-800 text-sm resize-none"
//               />
//             </div>

//             <div className="flex flex-col justify-end pb-1">
//               <div className="flex items-center gap-2">
//                 <Checkbox
//                   id="followup"
//                   checked={showFollowUpDate}
//                   onCheckedChange={(checked) => setShowFollowUpDate(!!checked)}
//                   className="border-zinc-700 data-[state=checked]:bg-emerald-600"
//                 />
//                 <Label htmlFor="followup" className="text-sm cursor-pointer font-medium text-zinc-300">
//                   Follow-up required
//                 </Label>
//               </div>
//             </div>

//             <AnimatePresence>
//               {showFollowUpDate && (
//                 <motion.div
//                   initial={{ opacity: 0, height: 0 }}
//                   animate={{ opacity: 1, height: "auto" }}
//                   exit={{ opacity: 0, height: 0 }}
//                   className="sm:col-span-2"
//                 >
//                   <div className="pt-2">
//                     <Label className="text-zinc-300 font-medium text-xs">Follow-up date</Label>
//                     <Input
//                       className="mt-1 bg-zinc-900 border-zinc-800 text-sm"
//                       type="date"
//                       value={formData.follow_up_date || ""}
//                       onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
//                     />
//                   </div>
//                 </motion.div>
//               )}
//             </AnimatePresence>

//             <div>
//               <Label className="text-xs font-semibold text-zinc-300">Attachments (PDF, DOC, DOCX only)</Label>
//               <div className="mt-1 relative">
//                 <input
//                   type="file"
//                   accept=".pdf,.doc,.docx"
//                   onChange={handleFileChange}
//                   className="hidden"
//                   id="file-upload"
//                 />
//                 <label
//                   htmlFor="file-upload"
//                   className="flex items-center gap-2 rounded-lg border border-dashed border-zinc-800 p-4 text-sm text-zinc-400 cursor-pointer hover:bg-zinc-900/50 transition-colors"
//                 >
//                   <Paperclip className="h-4 w-4 shrink-0" />
//                   <span className="truncate">{selectedFile ? selectedFile.name : "Click to upload document"}</span>
//                 </label>
//               </div>
//             </div>

//             <DialogFooter className="pt-2">
//               <Button
//                 type="button"
//                 variant="ghost"
//                 onClick={() => setOpenModal(false)}
//                 className="text-zinc-400 hover:text-zinc-100"
//               >
//                 Cancel
//               </Button>
//               <Button
//                 type="submit"
//                 disabled={isSubmitting}
//                 className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
//               >
//                 {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save & Complete Log"}
//               </Button>
//             </DialogFooter>
//           </form>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// }