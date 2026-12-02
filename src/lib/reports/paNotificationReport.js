import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

// Daily "PA Notification Report" PDF.
//
// Workers are identified by support_logs.support_worker_name — the worker named
// on the log — never by the logged-in user who created it or sent it to the PA.

const SESSION_TYPE_LABELS = {
  appointment: "Appointment",
  "1to1": "1:1 Session",
  welfare: "Welfare Check",
  support: "Support",
  general: "General",
  "room-check": "Room Check",
  hb: "HB",
};

const C = {
  ink: [24, 24, 27],
  muted: [113, 113, 122],
  line: [228, 228, 231],
  head: [24, 24, 27],
  green: [5, 150, 105],
  greenBg: [236, 253, 245],
  amber: [180, 83, 9],
  amberBg: [255, 251, 235],
  red: [185, 28, 28],
  redBg: [254, 242, 242],
  redBorder: [252, 165, 165],
  tile: [244, 244, 245],
};

const DAY_MS = 86_400_000;
const parseDay = (s) => new Date(`${s}T00:00:00Z`);
const fmtShort = (s) =>
  parseDay(s).toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "UTC" });
const fmtLong = (s) =>
  parseDay(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const fmtWeekday = (s) =>
  parseDay(s).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", timeZone: "UTC" });

/**
 * @param {object} p
 * @param {Array}  p.logs           support_logs rows (id, session_date, support_worker_name, service_user_id, service_user_name, session_type)
 * @param {Set}    p.notifiedLogIds ids of logs with at least one pa_notifications row
 * @param {Set}    p.noPaEmailServiceUserIds service users with no pa_email on file
 * @param {string[]} p.days         7 YYYY-MM-DD strings, oldest first
 * @param {string} p.today          YYYY-MM-DD (London)
 */
export function buildPaReportData({ logs, notifiedLogIds, noPaEmailServiceUserIds, days, today }) {
  const rows = logs.map((l) => {
    const name = (l.support_worker_name || "").trim() || "Unassigned";
    return {
      id: l.id,
      date: String(l.session_date).slice(0, 10),
      worker: name,
      workerKey: name.toLowerCase(),
      serviceUser: l.service_user_name || "Unknown",
      type: SESSION_TYPE_LABELS[l.session_type] || l.session_type || "—",
      sent: notifiedLogIds.has(l.id),
      noPaEmail: noPaEmailServiceUserIds.has(l.service_user_id),
    };
  });

  const workerMap = new Map();
  for (const r of rows) {
    if (!workerMap.has(r.workerKey)) {
      workerMap.set(r.workerKey, { name: r.worker, total: 0, sent: 0, lastSent: null });
    }
    const w = workerMap.get(r.workerKey);
    w.total += 1;
    if (r.sent) {
      w.sent += 1;
      if (!w.lastSent || r.date > w.lastSent) w.lastSent = r.date;
    }
  }
  const workers = [...workerMap.values()]
    .map((w) => ({
      ...w,
      notSent: w.total - w.sent,
      rate: w.total ? w.sent / w.total : 0,
      status: w.sent === 0 ? "Not notified" : w.sent === w.total ? "All notified" : "Partial",
    }))
    .sort((a, b) => a.rate - b.rate || b.total - a.total || a.name.localeCompare(b.name));

  const daily = days.map((d) => {
    const dayRows = rows.filter((r) => r.date === d);
    const sent = dayRows.filter((r) => r.sent).length;
    return { day: d, total: dayRows.length, sent, notSent: dayRows.length - sent };
  });

  const unsent = rows
    .filter((r) => !r.sent)
    .sort((a, b) => a.date.localeCompare(b.date) || a.worker.localeCompare(b.worker))
    .map((r) => ({ ...r, daysOutstanding: Math.round((parseDay(today) - parseDay(r.date)) / DAY_MS) }));

  const total = rows.length;
  const sent = rows.filter((r) => r.sent).length;
  return {
    days,
    today,
    total,
    sent,
    notSent: total - sent,
    workers,
    neverNotified: workers.filter((w) => w.status === "Not notified"),
    partial: workers.filter((w) => w.status === "Partial"),
    daily,
    unsent,
  };
}

/** Renders the report and returns the PDF as a Node Buffer. */
export function renderPaReportPdf(data, { generatedAt = "17:00" } = {}) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 40;
  const tableBase = {
    margin: { left: M, right: M, bottom: 40 },
    styles: { fontSize: 9, cellPadding: 5, textColor: C.ink, lineColor: C.line, lineWidth: 0.5 },
    headStyles: { fillColor: C.head, textColor: 255, fontStyle: "bold" },
  };

  // Header band
  doc.setFillColor(...C.head);
  doc.rect(0, 0, W, 78, "F");
  doc.setTextColor(255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Support Logs — PA Notification Report", M, 36);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(212, 212, 216);
  const periodNote =
    data.days.length >= 7
      ? "(last 7 days)"
      : `(day ${data.days.length} of 7 — tracking started ${fmtShort(data.days[0])})`;
  const periodRange =
    data.days.length === 1
      ? fmtLong(data.days[0])
      : `${fmtLong(data.days[0])} – ${fmtLong(data.days.at(-1))}`;
  doc.text(`Period: ${periodRange}  ${periodNote}`, M, 56);
  doc.text(`Generated ${fmtLong(data.today)}, ${generatedAt}`, W - M, 56, { align: "right" });

  // KPI tiles
  const pct = data.total ? Math.round((data.sent / data.total) * 100) : 0;
  const tiles = [
    ["Logs written", String(data.total), C.ink, C.tile],
    ["Sent to PA", `${data.sent}  (${pct}%)`, C.green, C.greenBg],
    ["Not sent to PA", String(data.notSent), C.amber, C.amberBg],
    ["Workers never notified PA", `${data.neverNotified.length} of ${data.workers.length}`, C.red, C.redBg],
  ];
  const tw = (W - 2 * M - 30) / 4;
  tiles.forEach(([label, val, fg, bg], i) => {
    const x = M + i * (tw + 10);
    const y = 96;
    doc.setFillColor(...bg);
    doc.roundedRect(x, y, tw, 56, 6, 6, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(...C.muted);
    doc.text(label.toUpperCase(), x + 10, y + 18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(17);
    doc.setTextColor(...fg);
    doc.text(val, x + 10, y + 42);
  });

  // Alert box: who has / hasn't notified the PA
  let y = 172;
  const innerW = W - 2 * M - 24;
  doc.setFontSize(10);
  const neverText = data.neverNotified.length
    ? data.neverNotified.map((w) => `${w.name} (${w.total} log${w.total === 1 ? "" : "s"})`).join(",  ")
    : "None — every support worker notified the PA at least once.";
  const partialText = data.partial.length
    ? data.partial.map((w) => `${w.name} (${w.notSent} unsent)`).join(",  ")
    : "None";
  doc.setFont("helvetica", "normal");
  const neverLines = doc.splitTextToSize(neverText, innerW);
  const partialLines = doc.splitTextToSize(partialText, innerW);
  const lh = 13;
  const boxH = 14 + lh + neverLines.length * lh + 6 + lh + partialLines.length * lh + 4;
  doc.setFillColor(...C.redBg);
  doc.setDrawColor(...C.redBorder);
  doc.roundedRect(M, y, W - 2 * M, boxH, 6, 6, "FD");
  let ty = y + 18;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.red);
  doc.text("Not notified the PA at any point in this period:", M + 12, ty);
  ty += lh;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...C.ink);
  doc.text(neverLines, M + 12, ty);
  ty += neverLines.length * lh + 6;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...C.amber);
  doc.text("Partially notified (some logs not sent):", M + 12, ty);
  ty += lh;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...C.ink);
  doc.text(partialLines, M + 12, ty);

  const section = (title, sy, sub) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12.5);
    doc.setTextColor(...C.ink);
    doc.text(title, M, sy);
    if (sub) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(...C.muted);
      doc.text(sub, M, sy + 13);
    }
  };

  // Worker table
  y = y + boxH + 28;
  section("Support workers — PA notification status", y, "Grouped by the support worker named on each log");
  autoTable(doc, {
    ...tableBase,
    startY: y + 22,
    head: [["Support worker", "Logs written", "Sent to PA", "Not sent", "Rate", "Last sent to PA", "Status"]],
    body: data.workers.length
      ? data.workers.map((w) => [
          w.name,
          w.total,
          w.sent,
          w.notSent,
          `${Math.round(w.rate * 100)}%`,
          w.lastSent ? fmtShort(w.lastSent) : "Never",
          w.status,
        ])
      : [[{ content: "No support logs were written in this period.", colSpan: 7, styles: { halign: "center", textColor: C.muted } }]],
    columnStyles: { 1: { halign: "center" }, 2: { halign: "center" }, 3: { halign: "center" }, 4: { halign: "center" } },
    didParseCell: (d) => {
      if (d.section !== "body" || d.column.index !== 6) return;
      const v = d.cell.raw;
      d.cell.styles.fontStyle = "bold";
      d.cell.styles.textColor = v === "Not notified" ? C.red : v === "Partial" ? C.amber : C.green;
      d.cell.styles.fillColor = v === "Not notified" ? C.redBg : v === "Partial" ? C.amberBg : C.greenBg;
    },
  });

  // Daily breakdown
  y = doc.lastAutoTable.finalY + 26;
  if (y > H - 140) {
    doc.addPage();
    y = 50;
  }
  section("Daily breakdown", y);
  autoTable(doc, {
    ...tableBase,
    startY: y + 10,
    head: [["", ...data.daily.map((d) => fmtWeekday(d.day)), "Total"]],
    body: [
      ["Logs written", ...data.daily.map((d) => d.total), data.total],
      ["Sent to PA", ...data.daily.map((d) => d.sent), data.sent],
      ["Not sent", ...data.daily.map((d) => d.notSent), data.notSent],
    ],
    styles: { ...tableBase.styles, halign: "center" },
    columnStyles: { 0: { halign: "left", fontStyle: "bold" }, [data.days.length + 1]: { fontStyle: "bold" } },
  });

  // Unsent detail
  doc.addPage();
  section("Logs not sent to PA", 50, "Every support log in the period with no PA notification recorded");
  autoTable(doc, {
    ...tableBase,
    startY: 72,
    head: [["Session date", "Service user", "Support worker", "Session type", "Days outstanding", "Note"]],
    body: data.unsent.length
      ? data.unsent.map((r) => [
          fmtShort(r.date),
          r.serviceUser,
          r.worker,
          r.type,
          r.daysOutstanding,
          r.noPaEmail ? "No PA email on file" : "",
        ])
      : [[{ content: "Every support log in this period was sent to the PA.", colSpan: 6, styles: { halign: "center", textColor: C.green } }]],
    styles: { ...tableBase.styles, fontSize: 8.5, cellPadding: 4 },
    alternateRowStyles: { fillColor: [250, 250, 250] },
    columnStyles: { 4: { halign: "center" } },
    didParseCell: (d) => {
      if (d.section === "body" && d.column.index === 5 && d.cell.raw) d.cell.styles.textColor = C.red;
    },
  });

  // Footer
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...C.muted);
    doc.text("Automated daily report · Regwell", M, H - 20);
    doc.text(`Page ${i} of ${pages}`, W - M, H - 20, { align: "right" });
  }

  return Buffer.from(doc.output("arraybuffer"));
}
