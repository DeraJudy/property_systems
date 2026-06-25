"use client";
import React, { useRef, useState } from "react";
import {
  FileText,
  Plus,
  Trash2,
  ClipboardList,
  Edit,
  Download,
  Upload,
  Check,
  Loader2,
  Mail,
  FileCheck,
  Send,
  ListTodo,
  CornerDownRight,
  Pen,
  SendIcon,
} from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { autoTable } from "jspdf-autotable";
import { jsPDF } from "jspdf";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

// EmailJS Browser SDK
import emailjs from "@emailjs/browser";

const supabase = createClient();

// Helper to extract clean initials from a staff member's name
const getInitials = (name) => {
  if (!name) return "??";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
};

export default function DailyLogs({
  logs = [],
  id, // Resident / Service User ID
  sortOrder,
  router,
  sortedLogs = [],
  setSelectedLog,
  handleDeleteLog,
  handleCopy,
  copiedId,
  setIsExportModalOpen,
  setDeleteAllTarget,
  setIsDeleteAllModalOpen,
  toggleSortOrder,
  sortConfig = { key: "session_date", direction: "desc" },
  setSortConfig,
  openDocument,
}) {
  const fileInputRef = useRef(null);
  const csvInputRef = useRef(null);
  const [isImporting, setIsImporting] = useState(false);

  // Email Flow States
  const [userData, setUserData] = useState(null);
  const [logToSend, setLogToSend] = useState(null);
  const [inputEmail, setInputEmail] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Pipeline Step Management
  const [currentEmailPhase, setCurrentEmailPhase] = useState(null); // 'MISSING_EMAIL' | 'PREVIEW_PDF' | 'WRITE_MESSAGE' | 'WRITE_MESSAGE_TEXT_ONLY' | null
  const [customMessage, setCustomMessage] = useState("");
  const [previewPdfBlob, setPreviewPdfBlob] = useState(null);
  const [previewPdfUrl, setPreviewPdfUrl] = useState(null);

  // Flag tracking if the current process stream requires an attachment or not
  const [skipAttachment, setSkipAttachment] = useState(false);

  const handleCSVImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const textContent = event.target?.result;
        if (!textContent)
          throw new Error("Could not read spreadsheet file data.");

        // Split rows cleanly, taking care of multi-line text notes safely wrapped in double quotes
        const rows = textContent
          .split(/\r?\n(?=(?:(?:[^"]*"){2})*[^"]*$)/)
          .filter((row) => row.trim() !== "");

        if (rows.length <= 1) {
          throw new Error(
            "The selected CSV document has no valid data matrix rows.",
          );
        }

        const formattedRecords = rows.slice(1).map((row, index) => {
          // --- IMMUTABLE NATIVE CHAR PARSER MATRIX ---
          // Guarantees empty structural columns (,,,) preserve precise alignment positions
          const values = [];
          let insideQuote = false;
          let currentField = "";

          for (let i = 0; i < row.length; i++) {
            const char = row[i];
            if (char === '"') {
              insideQuote = !insideQuote;
            } else if (char === "," && !insideQuote) {
              values.push(currentField.trim());
              currentField = "";
            } else {
              currentField += char;
            }
          }
          values.push(currentField.trim()); // Append final column block element
          // ------------------------------------------

          // Isolate the precise 'Support Date' text item coming directly from the CSV column [0]
          const rawDocumentDate = values[0];
          let parsedDateString = null;

          if (rawDocumentDate) {
            // Extract date block discarding timestamps (e.g., "06-APR-2026 10:00" -> "06-APR-2026")
            const datePart = rawDocumentDate.split(" ")[0];
            const timestamp = Date.parse(datePart);

            if (!isNaN(timestamp)) {
              parsedDateString = new Date(timestamp)
                .toISOString()
                .split("T")[0];
            } else {
              // Robust multi-platform fallback for specific DD-MMM-YYYY date strings
              const parts = datePart.split("-");
              if (parts.length === 3) {
                const months = {
                  jan: 0,
                  feb: 1,
                  mar: 2,
                  apr: 3,
                  may: 4,
                  jun: 5,
                  jul: 6,
                  aug: 7,
                  sep: 8,
                  oct: 9,
                  nov: 10,
                  dec: 11,
                };
                const day = parseInt(parts[0], 10);
                const monthStr = parts[1].toLowerCase();
                const year = parseInt(parts[2], 10);

                if (
                  months[monthStr] !== undefined &&
                  !isNaN(day) &&
                  !isNaN(year)
                ) {
                  const fallbackDate = new Date(year, months[monthStr], day);
                  if (!isNaN(fallbackDate.getTime())) {
                    parsedDateString = fallbackDate.toISOString().split("T")[0];
                  }
                }
              }
            }
          }

          // If the record has no date value in column 0, inform the user explicitly
          if (!parsedDateString) {
            throw new Error(
              `Row ${index + 2} has an missing or invalid date value: "${rawDocumentDate}"`,
            );
          }

          // Return perfectly mapped data structural properties
          return {
            service_user_id: id,
            session_date: parsedDateString, // Parsed directly from file data
            session_type: values[1],
            session_mode: values[2],
            duration: values[3],
            support_worker_name: values[6],
            notes: values[9] || "",
            created_at: new Date().toISOString(),
          };
        });

        // Transmit rows payload directly to your route handler API
        const { data: sessionData } = await supabase.auth.getSession();
        const accessToken = sessionData?.session?.access_token;

        if (!accessToken) {
          toast.error(
            "Your authorization log session expired. Please log in again.",
          );
          return;
        }

        const response = await fetch("/api/import-csv-logs", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            service_user_id: id,
            records: formattedRecords,
          }),
        });

        const result = await response.json();
        if (!response.ok)
          throw new Error(
            result.error || "Failed to process database row injection.",
          );

        toast.success(
          `Success! Safely imported ${result.count} history items.`,
        );

        // --- FORCE IMMEDIATE LAYOUT REFRESH & STATE RENDER SYNC ---
        if (router) {
          router.refresh();
        }

        // Fallback for immediate non-destructive hard sync if router caching is aggressive
        setTimeout(() => {
          window.location.reload();
        }, 800);
      } catch (error) {
        console.error("CSV Parser Error:", error);
        toast.error(`Import error: ${error.message}`);
      } finally {
        setIsImporting(false);
        if (csvInputRef.current) csvInputRef.current.value = "";
      }
    };

    reader.readAsText(file);
  };

  const handleFileImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("residentId", id);

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;

      if (!accessToken) {
        alert(
          "Your login session has expired. Please log out and sign back in.",
        );
        setIsImporting(false);
        return;
      }

      const response = await fetch("/api/import-pdf-logs", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to process database import.");
      }

      alert(`Success! Imported ${result.count} logs into table.`);

      if (router) {
        router.refresh();
      }
    } catch (error) {
      console.error("Frontend Import Error:", error);
      alert(`Import error encountered: ${error.message}`);
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // --- COMPREHENSIVE 3-PHASE EMAIL PIPELINE MANAGEMENT ROUTINES ---

  const getSupabaseClient = () => {
    if (typeof window !== "undefined" && window.supabase)
      return window.supabase;
    try {
      const { supabase } = require("@/lib/supabase");
      return supabase;
    } catch (e) {
      console.warn("Supabase integration resolving strategy exception.");
    }
    return null;
  };

  const generateLogPDFBlob = (logItem, serviceUserData) => {
    const doc = new jsPDF("landscape");

    doc.setFontSize(14);
    const residentName =
      serviceUserData?.service_user_name ||
      logItem.service_user_name ||
      "Resident";
    doc.text(`Official Support Record Transcripts: ${residentName}`, 14, 20);

    const tableData = [
      ["service_user_name", residentName],
      ["support_worker_id", logItem.support_worker_id || ""],
      ["support_worker_name", logItem.support_worker_name || ""],
      ["session_type", logItem.session_type || ""],
      ["session_mode", logItem.session_mode || ""],
      [
        "session_date",
        logItem.session_date
          ? new Date(logItem.session_date).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
      ],
      ["duration", logItem.duration || ""],
      ["notes", logItem.notes || ""],
      [
        "follow_up_date",
        logItem.follow_up_date
          ? new Date(logItem.follow_up_date).toISOString().split("T")[0]
          : "null",
      ],
      ["file_path", logItem.file_path || "null"],
      ["file_url", logItem.file_url || "null"],
    ];

    autoTable(doc, {
      startY: 28,
      head: [["METRIC DATA PROPERTY KEY", "SYSTEM REGISTERED VALUE"]],
      body: tableData,
      theme: "striped",
      styles: {
        font: "helvetica",
        fontSize: 9,
        cellPadding: 4,
        valign: "middle",
      },
      headStyles: {
        fillColor: [0, 0, 0],
        textColor: [255, 255, 255],
        fontStyle: "bold",
      },
      columnStyles: {
        0: { cellWidth: 55, fontStyle: "bold" },
        1: { cellWidth: "auto" },
      },
    });

    return doc.output("blob");
  };

  // PHASE 1: Initial Database Validation Check
  const handleEmailActionClick = async (logItem, textOnly = false) => {
    setLogToSend(logItem);
    setCustomMessage("");
    setSkipAttachment(textOnly);

    try {
      const client = getSupabaseClient();
      if (!client) {
        toast.error("Database initialization context is missing.");
        return;
      }

      const { data: userProfile, error } = await client
        .from("service_user_intake")
        .select("pa_email, service_user_name")
        .eq("id", id)
        .single();

      if (error) throw error;
      setUserData(userProfile);

      if (userProfile?.pa_email?.trim()) {
        setInputEmail(userProfile.pa_email.trim());
        if (textOnly) {
          // Push processing frame straight to text compiler modal view context
          setCurrentEmailPhase("WRITE_MESSAGE_TEXT_ONLY");
        } else {
          initiatePdfPreviewPhase(
            logItem,
            userProfile,
            userProfile.pa_email.trim(),
          );
        }
      } else {
        setCurrentEmailPhase("MISSING_EMAIL");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to query profile account metrics.");
    }
  };

  // Phase 1 Alternative: Manual field entry processor patching db values
  const handleSaveEmailAndAdvance = async () => {
    const targetedEmail = inputEmail?.trim();

    if (!targetedEmail || !targetedEmail.includes("@")) {
      return toast.error("Please supply a valid email destination layout.");
    }

    try {
      const client = getSupabaseClient();
      if (!client) throw new Error("Supabase instance resolution crash");

      const { error: patchError } = await client
        .from("service_user_intake")
        .update({ pa_email: targetedEmail })
        .eq("id", id);

      if (patchError) throw patchError;

      const updatedProfile = {
        ...userData,
        pa_email: targetedEmail,
        service_user_name: userData?.service_user_name || "Resident",
      };
      setUserData(updatedProfile);

      if (skipAttachment) {
        setCurrentEmailPhase("WRITE_MESSAGE_TEXT_ONLY");
      } else {
        initiatePdfPreviewPhase(logToSend, updatedProfile, targetedEmail);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to append profile metadata patch options.");
    }
  };

  // PHASE 2: Generate system blob link pointers explicitly binding explicit target address
  const initiatePdfPreviewPhase = (targetLog, profileInfo, explicitEmail) => {
    const pdfBlob = generateLogPDFBlob(targetLog, profileInfo);
    const objectUrl = URL.createObjectURL(pdfBlob);

    setPreviewPdfBlob(pdfBlob);
    setPreviewPdfUrl(objectUrl);

    setInputEmail(explicitEmail);
    setCurrentEmailPhase("PREVIEW_PDF");
  };

  // Internal routine resetting modal flow parameters completely
  const closeEmailPipelineWorkflow = () => {
    if (previewPdfUrl) {
      URL.revokeObjectURL(previewPdfUrl);
    }
    setPreviewPdfBlob(null);
    setPreviewPdfUrl(null);
    setLogToSend(null);
    setCustomMessage("");
    setCurrentEmailPhase(null);
    setIsSendingEmail(false);
    setSkipAttachment(false);
  };

  // PHASE 3: Dispatch final message parameter array maps to EmailJS
  const executeFinalEmailTransmission = async () => {
    const finalRecipient = inputEmail?.trim() || userData?.pa_email?.trim();

    if (!finalRecipient) {
      setIsSendingEmail(false);
      return toast.error(
        "Transmission blocked: Recipient email address is missing.",
      );
    }

    setIsSendingEmail(true);
    try {
      let emailParams = {};

      const residentName =
        userData?.service_user_name ||
        logToSend?.service_user_name ||
        "Resident";
      const supportWorkerName = logToSend?.support_worker_name || "N/A";

      // Format Session Date gracefully
      const sessionDate = logToSend?.session_date
        ? new Date(logToSend.session_date).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })
        : new Date().toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          });

      const notes = logToSend?.notes || "No notes recorded for this session.";

      // 1. Build the primary narrative block requested
      // let detailsBody = `\n"${notes}"\n\n\nThis session was taken by ${supportWorkerName} on ${sessionDate}.`;

      let detailsBody = `
--------------------------------------------------
"${notes}"
--------------------------------------------------

This session was taken by ${supportWorkerName} on ${sessionDate}.`;

      // 2. Conditionally append attachments if present
      if (logToSend?.file_url && logToSend.file_url !== "null") {
        detailsBody += `\n\nSession Attachment Link:\n${logToSend.file_url}`;
      }

      // 3. Conditionally append follow up dates if present
      if (logToSend?.follow_up_date && logToSend.follow_up_date !== "null") {
        const formattedFollowUp = new Date(
          logToSend.follow_up_date,
        ).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        detailsBody += `\n\nScheduled Follow-up Date is set on:\n${formattedFollowUp}`;
      }

      if (skipAttachment) {
        emailParams = {
          pa_email: finalRecipient,
          service_user_name: residentName, // Binds with your updated EmailJS Subject Line slot
          custom_message_body:
            customMessage ||
            "Hello, please find the requested session updates below.",
          service_user_details: detailsBody,
          pdf_attachment: "",
        };
      } else {
        const convertBlobToBase64 = (blob) => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64String = reader.result.split(",")[1];
              resolve(base64String);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        };

        const base64PdfAttachment = await convertBlobToBase64(previewPdfBlob);

        emailParams = {
          pa_email: finalRecipient,
          service_user_name: residentName, // Binds with your updated EmailJS Subject Line slot
          custom_message_body:
            customMessage ||
            "Hello, please find the attached official record log package below.",
          service_user_details: detailsBody,
          pdf_attachment: {
            name: `Support_Log_${logToSend?.id || "Record"}.pdf`,
            data: base64PdfAttachment,
          },
        };
      }

      const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE;
      const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

      if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
        throw new Error(
          "One or more Next.js EmailJS environment configuration variables are missing.",
        );
      }

      const mailResponse = await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        emailParams,
        PUBLIC_KEY,
      );

      if (mailResponse.status !== 200) {
        throw new Error(
          `EmailJS API rejected with status code: ${mailResponse.status}`,
        );
      }

      toast.success(`Message sent successfully to ${finalRecipient}`);
      closeEmailPipelineWorkflow();
    } catch (err) {
      console.error(
        "EmailJS transmission channel exception error:",
        JSON.stringify(err, Object.getOwnPropertyNames(err), 2),
      );
      const detailedError =
        err?.text ||
        err?.message ||
        "Unknown client execution mismatch context.";
      toast.error(`Transmission Failed: ${detailedError}`);
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="space-y-6 w-full px-1 mx-auto">
      {/* Structural Card Container */}
      <Card className="w-full border-0 shadow-none bg-transparent overflow-hidden">
        {/* Header Action Controls */}
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-0 pb-6 bg-transparent">
          <CardTitle className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-widest">
            <ClipboardList className="w-4 h-4" /> Daily Logs History
          </CardTitle>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 bg-[#F4F1EA] border border-[#E1DBD2] rounded-lg px-3 py-1">
              <Label className="text-[10px] font-black text-gray-500 uppercase whitespace-nowrap">
                Sort By
              </Label>
              <select
                className="bg-transparent text-xs font-bold text-black outline-none cursor-pointer py-1"
                value={
                  sortConfig
                    ? `${sortConfig.key}-${sortConfig.direction}`
                    : "session_date-desc"
                }
                onChange={(e) => {
                  if (setSortConfig) {
                    const [key, direction] = e.target.value.split("-");
                    setSortConfig({ key, direction });
                  }
                }}
              >
                <option value="session_date-desc">
                  Date: Newest to Oldest
                </option>
                <option value="session_date-asc">Date: Oldest to Newest</option>
                <option value="support_worker_name-asc">Staff: A to Z</option>
                <option value="support_worker_name-desc">Staff: Z to A</option>
                <option value="session_type-asc">Type: A to Z</option>
                <option value="session_type-desc">Type: Z to A</option>
              </select>
            </div>

            {/* <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {logs?.length > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  className="h-9 text-xs"
                  onClick={() => {
                    setDeleteAllTarget("logs");
                    setIsDeleteAllModalOpen(true);
                  }}
                >
                  <Trash2 className="mr-2 h-4 w-4" /> Delete All Logs
                </Button>
              )}
            </div> */}

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileImport}
              accept=".pdf"
              className="hidden"
              disabled={isImporting}
            />
            <input
              type="file"
              ref={csvInputRef}
              onChange={handleCSVImport}
              accept=".csv"
              className="hidden"
              disabled={isImporting}
            />

            <Button
              variant="outline"
              onClick={() => csvInputRef.current?.click()}
              className="border-black bg-black text-white hover:bg-black/90 h-9 text-xs font-bold shadow-sm"
              disabled={isImporting}
            >
              {isImporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" /> Import CSV
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={() => setIsExportModalOpen && setIsExportModalOpen(true)}
              className="border-[#E1DBD2] bg-[#F4F1EA] text-black hover:bg-[#EAE5DA] h-9 text-xs font-bold"
            >
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>

            <Link href={`/service-users/${id}/add`}>
              <Button
                variant="outline"
                className="border-black text-black bg-white hover:bg-[#FFFDF6] h-9 text-xs font-black uppercase tracking-wider"
              >
                <Plus className="mr-2 h-4 w-4" /> Add Support Log
              </Button>
            </Link>
          </div>
        </CardHeader>

        {/* Dynamic Timeline Stream Context */}
        <CardContent className="p-0 space-y-4">
          {sortedLogs?.length > 0 ? (
            <div className="space-y-4">
              {sortedLogs.map((log) => {
                // Formatting date blocks to mirror example layout ("20 Jun 2026") precisely
                const cleanDate = log.session_date
                  ? new Date(log.session_date).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "N/A";

                // Assuming standard fallback if a precise timestamp field string is missing
                const mockTime = "09:15";

                return (
                  <div
                    key={log.id}
                    onClick={() => setSelectedLog && setSelectedLog(log)}
                    className="w-full bg-[#FAF7F0] border border-[#E1DBD2] rounded-2xl p-5 md:p-6 transition-all duration-200 hover:border-black/40 hover:shadow-sm cursor-pointer flex flex-col justify-between space-y-4"
                  >
                    {/* Top Row: DateTime block and User Badge metadata row */}
                    <div className="flex items-start justify-between w-full gap-4">
                      <div className="flex items-center gap-1.5 text-sm md:text-base font-bold text-black">
                        <span>{cleanDate}</span>
                        {/* <span className="text-gray-400 font-normal">•</span>
                        <span className="text-gray-400 font-normal text-xs md:text-sm">
                          {mockTime}
                        </span> */}
                      </div>

                      {/* Worker Details Avatar Badge block */}
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="w-6 h-6 rounded-full bg-[#D5CFC4] text-black font-bold text-[10px] flex items-center justify-center tracking-tight">
                          {getInitials(log.support_worker_name)}
                        </div>
                        <span className="text-xs md:text-sm text-[#736E64] font-medium hidden sm:inline">
                          {log.support_worker_name || "Unknown"}
                        </span>
                      </div>
                    </div>

                    {/* Mid Section: Core Support Narrative Notes Log block */}
                    <p
                      className="text-sm md:text-base text-[#3A3834] leading-relaxed 
					font-normal antialiased line-clamp-4"
                    >
                      {log.notes}
                    </p>

                    {/* Sub Line Segment Row: Dynamic session type metadata tags block */}
                    {log.session_type && (
                      <div className="flex items-center gap-1.5 text-xs text-[#736E64]">
                        <CornerDownRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                        <span className="font-medium capitalize">
                          {log.session_type}
                        </span>
                      </div>
                    )}

                    {/* Divider Rule separating Content from Attachment Actions footer wrapper */}
                    <div className="w-full h-px bg-[#EFECE6]" />

                    {/* Card Actions Segment Footer Bar */}
                    <div
                      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 w-full"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Left: View File/Document Buttons block */}
                      <div className="flex flex-wrap items-center gap-2">
                        {log.file_url ? (
                          <button
                            onClick={() =>
                              openDocument && openDocument(log.file_url)
                            }
                            className="inline-flex items-center gap-2 text-[11px] font-bold text-black bg-[#EAE5DA] border border-[#DCD6C9] px-3 py-1.5 rounded-lg transition-colors hover:bg-black hover:text-white"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>view_document.pdf</span>
                          </button>
                        ) : (
                          <span className="text-xs text-gray-400 italic">
                            No attachments
                          </span>
                        )}
                      </div>

                      {/* Right: Functional Core Interaction Action Buttons block */}
                      <div className="flex items-center gap-1.5 self-end sm:self-auto">
                        {/* Edit Button item */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-black border border-[#E1DBD2] bg-white rounded-lg hover:bg-[#F4F1EA]"
                          onClick={() =>
                            router?.push(`/service-users/${log.id}/editSupport`)
                          }
                          title="Edit Log"
                        >
                          <Pen className="h-4 w-4" />
                        </Button>

                        {/* Text Dispatch Button item */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-black border border-[#E1DBD2] bg-white rounded-lg hover:bg-[#F4F1EA]"
                          onClick={() => handleEmailActionClick(log, true)}
                          title="Send Text Copy"
                        >
                          <SendIcon className="h-4 w-4" />
                        </Button>

                        {/* Copy/Clipboard confirmation item */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className={`h-9 px-2 min-w-9 border rounded-lg transition-all ${copiedId === log.id ? "bg-black text-white border-black" : "bg-white text-black border-[#E1DBD2] hover:bg-[#F4F1EA]"}`}
                          onClick={() => handleCopy && handleCopy(log)}
                          title="Copy Row Content"
                        >
                          {copiedId === log.id ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Loader2 className="hidden" />
                          )}
                          {copiedId !== log.id && (
                            <ClipboardList className="h-4 w-4" />
                          )}{" "}
                        </Button>

                        {/* Delete Action Item */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-9 w-9 text-red-600 border border-[#E1DBD2] bg-white rounded-lg hover:bg-red-50 hover:border-red-200"
                          onClick={() =>
                            handleDeleteLog && handleDeleteLog(log)
                          }
                          title="Delete Log entry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 border border-dashed border-[#E1DBD2] rounded-2xl bg-[#FAF7F0] text-gray-400 italic text-sm">
              No support logs found for this resident.
            </div>
          )}
        </CardContent>
      </Card>

      {/* ========================================================= */}
      {/* MODAL INTERFACE PHASES FOR EMAIL PIPELINE                 */}
      {/* ========================================================= */}

      {/* PHASE 1: EMAIL CAPTURE DIALOG IF BLANK IN DB */}
      <Dialog
        open={currentEmailPhase === "MISSING_EMAIL"}
        onOpenChange={(open) => !open && closeEmailPipelineWorkflow()}
      >
        <DialogContent className="sm:max-w-md bg-[#FFFDD0] border border-black">
          <DialogHeader>
            <DialogTitle className="text-black flex items-center gap-2 uppercase font-black text-xs">
              <Mail className="w-4 h-4" /> Missing Profile Email Field
            </DialogTitle>
            <DialogDescription className="text-black/70 text-xs">
              No active Power of Attorney (PA) email is registered on this user
              profile card. Please enter one now to update the profile system
              card index.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-black">
                PA Destination Email Address
              </Label>
              <Input
                type="email"
                placeholder="representative@domain.com"
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
                className="bg-white border-black/40 text-black"
              />
            </div>
            <DialogFooter className="pt-2 flex gap-2">
              <Button
                variant="outline"
                onClick={closeEmailPipelineWorkflow}
                className="border-black text-black bg-transparent"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveEmailAndAdvance}
                className="bg-black text-white hover:bg-black/90"
              >
                Save Address & Proceed
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* PHASE 2: VERIFICATION PREVIEW LAYER (SHOW GENERATED TABULAR PDF IN-APP) */}
      <Dialog
        open={currentEmailPhase === "PREVIEW_PDF"}
        onOpenChange={(open) => !open && closeEmailPipelineWorkflow()}
      >
        <DialogContent className="sm:max-w-3xl bg-white border border-black max-h-[90vh] flex flex-col">
          <DialogHeader className="border-b border-gray-100 pb-3">
            <DialogTitle className="text-black flex items-center gap-2 uppercase font-black text-xs tracking-wider">
              <FileCheck className="w-4 h-4 text-green-600" /> Phase 2: Verify
              Formatted PDF Transcript
            </DialogTitle>
            <DialogDescription className="text-xs">
              Please review the structural parameters mapped below before
              proceeding. You can also download a copy immediately if required.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 min-h-[50vh] bg-gray-100 rounded-lg overflow-hidden border my-2 relative">
            {previewPdfUrl && (
              <iframe
                src={`${previewPdfUrl}#toolbar=0`}
                className="w-full h-full border-0 bg-white"
                title="Pipeline Document Preview Snapshot"
              />
            )}
          </div>

          <DialogFooter className="border-t border-gray-100 pt-3 flex justify-between items-center w-full">
            <Button
              variant="outline"
              onClick={() => {
                if (previewPdfBlob) {
                  const downloadLink = document.createElement("a");
                  downloadLink.href = previewPdfUrl;
                  downloadLink.download = `Draft_Verification_Transcript_${id}.pdf`;
                  downloadLink.click();
                }
              }}
              className="border-gray-400 text-black font-semibold text-xs h-9"
            >
              <Download className="w-3.5 h-3.5 mr-1" /> Download Copy
            </Button>

            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={closeEmailPipelineWorkflow}
                className="text-gray-500 text-xs"
              >
                Cancel
              </Button>
              <Button
                onClick={() => setCurrentEmailPhase("WRITE_MESSAGE")}
                className="bg-black text-white hover:bg-black/90 text-xs font-bold px-4 h-9"
              >
                Looks Good, Write Message →
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PHASE 3: CUSTOM EMAIL MESSAGE COMPOSER & METADATA PREVIEW MODAL */}
      <Dialog
        open={
          currentEmailPhase === "WRITE_MESSAGE" ||
          currentEmailPhase === "WRITE_MESSAGE_TEXT_ONLY"
        }
        onOpenChange={(open) => !open && closeEmailPipelineWorkflow()}
      >
        <DialogContent className="sm:max-w-xl bg-[#FFFDD0] border border-black max-h-[92vh] flex flex-col overflow-hidden">
          <DialogHeader className="px-1">
            <DialogTitle className="text-black flex items-center gap-2 uppercase font-black text-xs tracking-widest">
              <Send className="w-4 h-4 text-black" />{" "}
              {skipAttachment
                ? "Compose Direct Text Message"
                : "Phase 3: Compose Email Text Body"}
            </DialogTitle>
            <DialogDescription className="text-black/70 text-xs">
              {skipAttachment
                ? "Verify the live row metrics mapping sheet data before writing your custom text message framework body down below."
                : "Provide a customized notification message below. This text will accompany the attached system generated PDF transcript payload."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4 py-2 px-1 custom-scrollbar">
            {/* NEW: Live Interactive Metadata Verification Card Panel Grid */}
            <div className="border border-black/20 bg-amber-50/60 rounded-xl p-3 space-y-2.5 shadow-inner">
              <div className="flex items-center gap-1.5 text-black font-black text-[10px] uppercase tracking-wider border-b border-black/10 pb-1.5">
                <ListTodo className="w-3.5 h-3.5 text-black" />
                Live Form Metric Data Matrix Verification Block
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                <div>
                  <span className="font-bold text-gray-500">
                    service_user_name:
                  </span>{" "}
                  <span className="font-mono text-black">
                    {userData?.service_user_name ||
                      logToSend?.service_user_name ||
                      "Resident"}
                  </span>
                </div>
                {/* <div><span className="font-bold text-gray-500">support_worker_id:</span> <span className="font-mono text-black">{logToSend?.support_worker_id || "N/A"}</span></div> */}
                <div>
                  <span className="font-bold text-gray-500">
                    support_worker_name:
                  </span>{" "}
                  <span className="font-mono text-black">
                    {logToSend?.support_worker_name || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-gray-500">session_type:</span>{" "}
                  <span className="font-mono text-black">
                    {logToSend?.session_type || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-gray-500">session_mode:</span>{" "}
                  <span className="font-mono text-black">
                    {logToSend?.session_mode || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-gray-500">session_date:</span>{" "}
                  <span className="font-mono text-black">
                    {logToSend?.session_date
                      ? new Date(logToSend.session_date)
                          .toISOString()
                          .split("T")[0]
                      : new Date().toISOString().split("T")[0]}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-gray-500">duration:</span>{" "}
                  <span className="font-mono text-black">
                    {logToSend?.duration || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="font-bold text-gray-500">
                    follow_up_date:
                  </span>{" "}
                  <span className="font-mono text-black">
                    {logToSend?.follow_up_date
                      ? new Date(logToSend.follow_up_date)
                          .toISOString()
                          .split("T")[0]
                      : "null"}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-bold text-gray-500">file_path:</span>{" "}
                  <span className="font-mono text-black break-all">
                    {logToSend?.file_path || "null"}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="font-bold text-gray-500">file_url:</span>{" "}
                  <span className="font-mono text-black break-all underline">
                    {logToSend?.file_url || "null"}
                  </span>
                </div>
                <div className="sm:col-span-2 border-t border-black/5 pt-1.5 mt-0.5">
                  <span className="font-bold text-gray-500 block mb-0.5">
                    notes column log payload:
                  </span>
                  <p className="bg-white/80 p-2 rounded border border-black/10 font-sans text-xs text-gray-700 max-h-24 overflow-y-auto custom-scrollbar whitespace-pre-wrap">
                    {logToSend?.notes || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[10px] font-black uppercase text-gray-500">
                Recipient Target Target Address (pa_email)
              </Label>
              <p className="text-xs font-bold text-black border border-black/10 bg-white/60 p-2 rounded">
                {inputEmail || userData?.pa_email}
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-black">
                Email Message Body Context (custom_message_body)
              </Label>
              <Textarea
                placeholder="Type your optional custom message details context frame here..."
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="bg-white border-black/40 min-h-28 text-black text-xs placeholder:text-gray-400 focus-visible:ring-black"
                disabled={isSendingEmail}
              />
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-black/10 flex flex-row items-center justify-end gap-2 px-1">
            {!skipAttachment && (
              <Button
                variant="outline"
                onClick={() => setCurrentEmailPhase("PREVIEW_PDF")}
                className="border-black text-black bg-transparent text-xs h-9"
                disabled={isSendingEmail}
              >
                ← Back to PDF Preview
              </Button>
            )}
            <Button
              onClick={executeFinalEmailTransmission}
              className="bg-black text-white hover:bg-black/90 font-bold text-xs px-4 h-9 shadow-sm"
              disabled={isSendingEmail}
            >
              {isSendingEmail ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin mr-2" />
                  Sending...
                </>
              ) : (
                "Send Email "
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
