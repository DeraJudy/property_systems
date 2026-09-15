"use client";

import React, { useState, useMemo } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  UserX,
  UserCheck,
  ChevronDown,
  Calendar as CalendarIcon,
  Filter,
  FileText,
  RotateCcw,
  ListOrdered,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Helper: Convert "HH:MM" duration string into total minutes
const parseDurationToMinutes = (durationStr) => {
  if (!durationStr) return 0;
  if (typeof durationStr === "string" && durationStr.includes(":")) {
    const [hrs, mins] = durationStr.split(":").map(Number);
    return (hrs || 0) * 60 + (mins || 0);
  }
  const parsed = parseInt(durationStr, 10);
  return isNaN(parsed) ? 0 : parsed;
};

// Helper: Convert total minutes into readable "X hrs Y mins"
const formatMinutesToHours = (totalMinutes) => {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins} mins`;
  if (mins === 0) return `${hrs} hrs`;
  return `${hrs} hrs ${mins} mins`;
};

// Helper: Format Date object to YYYY-MM-DD string for HTML <input type="date">
const formatDateForInput = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function AuditTab({ logs = [], userData = {} }) {
  const [rangePreset, setRangePreset] = useState("");
  const [startDateStr, setStartDateStr] = useState("");
  const [endDateStr, setEndDateStr] = useState("");
  const [selectedMode, setSelectedMode] = useState("all");
  const PAGE_SIZE = 20;
  const [auditPage, setAuditPage] = useState(1);

  const userName = userData?.service_user_name || "Service User";

  // Dynamic extract of unique support modes for filter menu
  const uniqueModes = useMemo(() => {
    const modes = new Set();
    logs.forEach((log) => {
      if (log.session_mode) modes.add(log.session_mode);
    });
    return Array.from(modes);
  }, [logs]);

  // Handle Preset Switching
  const handlePresetChange = (preset) => {
    setRangePreset(preset);
    const today = new Date();
    let start = new Date();

    if (preset === "1week") {
      start.setDate(today.getDate() - 6);
      setStartDateStr(formatDateForInput(start));
      setEndDateStr(formatDateForInput(today));
    } else if (preset === "2weeks") {
      start.setDate(today.getDate() - 13);
      setStartDateStr(formatDateForInput(start));
      setEndDateStr(formatDateForInput(today));
    } else if (preset === "1month") {
      start.setDate(today.getDate() - 29);
      setStartDateStr(formatDateForInput(start));
      setEndDateStr(formatDateForInput(today));
    } else if (preset === "all") {
      setStartDateStr("");
      setEndDateStr("");
    } else if (preset === "custom") {
      if (!startDateStr || !endDateStr) {
        start.setDate(today.getDate() - 6);
        setStartDateStr(formatDateForInput(start));
        setEndDateStr(formatDateForInput(today));
      }
    }
  };

  const handleReset = () => {
    setRangePreset("");
    setStartDateStr("");
    setEndDateStr("");
    setSelectedMode("all");
  };

  // Compute Active Dates
  const activeStart = useMemo(() => {
    if (!rangePreset || rangePreset === "all") return null;
    return startDateStr ? new Date(`${startDateStr}T00:00:00`) : null;
  }, [startDateStr, rangePreset]);

  const activeEnd = useMemo(() => {
    if (!rangePreset || rangePreset === "all") return null;
    return endDateStr ? new Date(`${endDateStr}T23:59:59`) : null;
  }, [endDateStr, rangePreset]);

  // Calculate Weeks multiplier based on period
  const weeksCount = useMemo(() => {
    if (rangePreset === "1week") return 1;
    if (rangePreset === "2weeks") return 2;
    if (rangePreset === "1month") return 4;
    if (rangePreset === "all") return 1;

    if (activeStart && activeEnd) {
      const diffMs = Math.max(0, activeEnd - activeStart);
      const diffDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
      return Math.max(1, Math.ceil(diffDays / 7));
    }
    return 1;
  }, [rangePreset, activeStart, activeEnd]);

  // Targets based on business rules:
  // - 2 Recorded Support Logs per week
  // - 1 Face-to-Face session per week
  // - 2 Hours (120 mins) total duration per week
  const targetLogCount = weeksCount * 2;
  const targetF2FCount = weeksCount * 1;
  const targetMinutes = weeksCount * 120;

  // Filter logs within selected range and selected mode
  const filteredLogs = useMemo(() => {
    if (!rangePreset) return [];

    return logs.filter((log) => {
      if (!log.session_date) return false;
      const logDate = new Date(log.session_date);

      if (rangePreset !== "all") {
        if (activeStart && logDate < activeStart) return false;
        if (activeEnd && logDate > activeEnd) return false;
      }

      if (selectedMode !== "all" && log.session_mode !== selectedMode) {
        return false;
      }

      return true;
    });
  }, [logs, rangePreset, activeStart, activeEnd, selectedMode]);

  // Aggregates
  const auditTotalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const paginatedAuditLogs = filteredLogs.slice((auditPage - 1) * PAGE_SIZE, auditPage * PAGE_SIZE);

  const totalMinutes = useMemo(() => {
    return filteredLogs.reduce(
      (acc, log) => acc + parseDurationToMinutes(log.duration),
      0
    );
  }, [filteredLogs]);

  const faceToFaceLogs = useMemo(() => {
    return filteredLogs.filter(
      (log) =>
        log.session_mode === "in-person" || log.session_mode === "face-to-face"
    );
  }, [filteredLogs]);

  // Audit Conditions
  const hasNoSupportAtAll = filteredLogs.length === 0;
  const isBelowLogTarget = filteredLogs.length < targetLogCount;
  const isBelowF2FTarget = faceToFaceLogs.length < targetF2FCount;
  const isBelowTargetDuration = totalMinutes < targetMinutes;

  return (
    <div className="space-y-6 w-full sm:mt-10">
      {/* FILTER & AUDIT TIMEFRAME CONTROLS */}
      <Card className="border border-black bg-[#FFFDD0] shadow-sm overflow-hidden">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            {/* Audit Period Selector */}
            <div className="space-y-1 w-full lg:w-72 shrink-0">
              <label
                htmlFor="audit-range-select"
                className="text-xs font-black uppercase tracking-wider text-black flex items-center gap-1.5"
              >
                <Filter className="w-3.5 h-3.5 text-black" /> Select Audit Timeframe
              </label>
              <div className="relative">
                <select
                  id="audit-range-select"
                  value={rangePreset}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  className="w-full appearance-none bg-white border border-black rounded-lg px-3 py-2 pr-9 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black cursor-pointer shadow-xs"
                >
                  <option value="" disabled>
                    -- Choose Audit Period --
                  </option>
                  <option value="1week">1 Week (Last 7 Days)</option>
                  <option value="2weeks">2 Weeks (Last 14 Days)</option>
                  <option value="1month">1 Month (Last 30 Days / 4 Weeks)</option>
                  <option value="all">All Time</option>
                  <option value="custom">Custom Date Range...</option>
                </select>
                <ChevronDown className="w-4 h-4 text-black absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* AUDIT TARGET SUMMARY BAR & RESET BUTTON INLINE */}
            {rangePreset && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-white px-3 py-1.5 rounded-lg border border-black/20 flex items-center gap-2 shadow-xs">
                  <ListOrdered className="w-3.5 h-3.5 text-black shrink-0" />
                  <span className="text-[11px] font-bold text-black">
                    Target Logs: <strong className="font-black underline">{targetLogCount}</strong> ({weeksCount} wk{weeksCount > 1 ? "s" : ""})
                  </span>
                </div>

                <div className="bg-white px-3 py-1.5 rounded-lg border border-black/20 flex items-center gap-2 shadow-xs">
                  <UserCheck className="w-3.5 h-3.5 text-black shrink-0" />
                  <span className="text-[11px] font-bold text-black">
                    Target F2F: <strong className="font-black underline">{targetF2FCount}</strong>
                  </span>
                </div>

                <div className="bg-white px-3 py-1.5 rounded-lg border border-black/20 flex items-center gap-2 shadow-xs">
                  <FileText className="w-3.5 h-3.5 text-black shrink-0" />
                  <span className="text-[11px] font-bold text-black">
                    Target Time: <strong className="font-black underline">{formatMinutesToHours(targetMinutes)}</strong>
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="text-xs font-bold text-gray-700 hover:text-black hover:bg-white/80 border border-black/10 h-8"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" /> Reset Filters
                </Button>
              </div>
            )}
          </div>

          {/* DATE RANGE INPUTS */}
          {rangePreset && rangePreset !== "all" && (
            <div className="pt-3 border-t border-black/10 bg-white/60 p-3 rounded-lg border border-black/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700 flex items-center gap-1">
                  <CalendarIcon className="w-3.5 h-3.5 text-black" /> From Date
                </label>
                <input
                  type="date"
                  value={startDateStr}
                  onChange={(e) => {
                    setStartDateStr(e.target.value);
                    setRangePreset("custom");
                  }}
                  className="w-full bg-white border border-black rounded-lg px-3 py-1.5 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black shadow-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-gray-700 flex items-center gap-1">
                  <CalendarIcon className="w-3.5 h-3.5 text-black" /> To Date
                </label>
                <input
                  type="date"
                  value={endDateStr}
                  onChange={(e) => {
                    setEndDateStr(e.target.value);
                    setRangePreset("custom");
                  }}
                  className="w-full bg-white border border-black rounded-lg px-3 py-1.5 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black shadow-xs"
                />
              </div>
            </div>
          )}
        </CardContent>

        {/* REVEAL AUDIT RESULTS WHEN A TIMEFRAME IS SELECTED */}
        {rangePreset ? (
          <div className="space-y-6 px-7 pb-6">
            {/* METRIC CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Log Entries Metric */}
              <Card className="bg-[#FAF7F0] border border-black shadow-sm">
                <CardContent className="p-4">
                  <div className="text-[11px] font-black uppercase text-gray-500 tracking-wider">
                    Recorded Support Logs
                  </div>
                  <div className="text-2xl font-black text-black mt-1">
                    {filteredLogs.length} <span className="text-xs font-semibold text-gray-500">/ {targetLogCount} req.</span>
                  </div>
                  <div className="text-[11px] font-semibold mt-1">
                    {isBelowLogTarget ? (
                      <span className="text-amber-700 font-bold">
                        ⚠️ Target: {targetLogCount} (2 logs per week)
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-bold">
                        ✓ Log frequency met
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Face-to-Face Sessions Metric */}
              <Card className="bg-[#FAF7F0] border border-black shadow-sm">
                <CardContent className="p-4">
                  <div className="text-[11px] font-black uppercase text-gray-500 tracking-wider">
                    Face-to-Face Sessions
                  </div>
                  <div className="text-2xl font-black text-black mt-1">
                    {faceToFaceLogs.length} <span className="text-xs font-semibold text-gray-500">/ {targetF2FCount} req.</span>
                  </div>
                  <div className="text-[11px] font-semibold mt-1">
                    {isBelowF2FTarget ? (
                      <span className="text-orange-700 font-bold">
                        ⚠️ Target: {targetF2FCount} (1 F2F per week)
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-bold">
                        ✓ In-person target met
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Support Duration Metric */}
              <Card className="bg-[#FAF7F0] border border-black shadow-sm">
                <CardContent className="p-4">
                  <div className="text-[11px] font-black uppercase text-gray-500 tracking-wider">
                    Total Support Time {selectedMode !== "all" && `(${selectedMode})`}
                  </div>
                  <div className="text-2xl font-black text-black mt-1">
                    {formatMinutesToHours(totalMinutes)}
                  </div>
                  <div className="text-[11px] font-semibold mt-1">
                    {isBelowTargetDuration ? (
                      <span className="text-amber-700 font-bold">
                        ⚠️ Target: {formatMinutesToHours(targetMinutes)} (2hrs per week)
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-bold">
                        ✓ Time requirement met
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* FILTERED LOG LIST TABLE */}
            <Card className="border border-black shadow-sm bg-[#FAF7F0]">
              <CardHeader className="border-b border-black/10 py-3 px-5 bg-white rounded-t-xl">
                <CardTitle className="text-xs font-black uppercase tracking-wider text-black flex items-center justify-between">
                  <span>
                    Support Logs ({selectedMode === "all" ? "All Modes" : selectedMode})
                  </span>
                  <Badge variant="outline" className="border-black text-black font-bold">
                    {filteredLogs.length} Entries • Total: {formatMinutesToHours(totalMinutes)}
                  </Badge>
                </CardTitle>
              </CardHeader>

              <CardContent className="p-0 divide-y divide-black/10">
                {filteredLogs.length > 0 ? (
                  paginatedAuditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 hover:bg-[#FFFDD0] transition-colors"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-black text-black bg-white px-2 py-0.5 border border-black/20 rounded">
                            {new Date(log.session_date).toLocaleDateString("en-GB", {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                          <Badge
                            className={`text-[10px] font-bold uppercase ${
                              log.session_mode === "in-person" || log.session_mode === "face-to-face"
                                ? "bg-black text-white"
                                : "bg-[#EAE5DA] text-black"
                            }`}
                          >
                            {log.session_mode || "General"}
                          </Badge>
                          <span className="text-xs font-semibold text-gray-700">
                            Worker: {log.support_worker_name || "Staff Member"}
                          </span>
                        </div>

                        <p className="text-xs text-gray-800 font-medium whitespace-pre-wrap leading-relaxed">
                          {log.notes || "No log details provided."}
                        </p>
                      </div>

                      <div className="shrink-0 text-right self-start">
                        <span className="text-xs font-black text-black bg-white px-2.5 py-1 rounded border border-black">
                          Duration: {log.duration || "N/A"}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center text-xs italic text-gray-500">
                    No support logs match the selected date range and support mode filter.
                  </div>
                )}
              
                {auditTotalPages > 1 && (
                  <div className="p-4 flex items-center justify-between border-t border-black/10">
                    <Button variant="outline" size="sm" disabled={auditPage === 1} onClick={() => setAuditPage((p) => Math.max(1, p - 1))}>Previous</Button>
                    <span className="text-xs font-bold">Page {auditPage} of {auditTotalPages}</span>
                    <Button variant="outline" size="sm" disabled={auditPage === auditTotalPages} onClick={() => setAuditPage((p) => Math.min(auditTotalPages, p + 1))}>Next</Button>
                  </div>
                )}
</CardContent>
            </Card>
          </div>
        ) : (
          /* PROMPT PLACEHOLDER UNTIL USER SELECTS A TIMEFRAME */
          <div className="p-10 m-6 text-center bg-[#FAF7F0] border border-black/20 rounded-xl space-y-2">
            <CalendarIcon className="w-8 h-8 text-black/40 mx-auto" />
            <p className="text-xs font-black text-black uppercase tracking-wider">
              No Audit Timeframe Selected
            </p>
            <p className="text-xs text-gray-600 max-w-sm mx-auto">
              Please choose an audit period from the dropdown above to view support log metrics, compliance reports, and session history.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}