"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, FileText, AlertCircle, RefreshCw, Download, User } from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";
import PageBanner from "@/components/dashboard/PageBanner";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function AuditReportsPage() {
  const supabase = createClient();
  const [auditsList, setAuditsList] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [exportingId, setExportingId] = useState(null);

  // Helper utility to safely convert text to uppercase
  const capitalizeWord = (str) => {
    if (!str) return "N/A";
    return String(str).toUpperCase();
  };

  // Fetch all completed or scheduled audits from the live database
  const fetchReportAudits = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("scheduled_audits")
        .select("id, name, department, status, due_date, client, auditor_name")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAuditsList(data || []);
    } catch (err) {
      console.error("Error loading report metrics:", err.message);
      toast.error(`Could not populate reports: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReportAudits();
  }, []);

  // Fetch contextual findings data and generate the stylized Cream/Black PDF report layout
  const handleExportPDF = async (audit) => {
    setExportingId(audit.id);
    const toastId = toast.loading(`Compiling custom layout report for ${audit.name}...`);

    try {
      // Fetch deep finding detail records mapped specifically to this audit block
      const { data: findings, error } = await supabase
        .from("audit_findings")
        .select("number, title, description, root_cause, risk_rating, status, due_date, owner_name, department")
        .eq("audit_id", audit.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Initialize jsPDF A4 layout engine
      const doc = new jsPDF({
        orientation: "p",
        unit: "mm",
        format: "a4"
      });

      // Cream and Black Palette Setup Rules
      const creamColor = [255, 253, 208]; // #FFFDD0
      const blackColor = [0, 0, 0];       // #000000
      const darkGray = [40, 40, 40];      // Secondary text tracking lines

      // Helper properties to track dynamic page length coordinates comfortably
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 15;
      const contentWidth = pageWidth - (margin * 2);

      // Utility function to apply full background theme color to all newly spawned pages
      const applyPageBackgroundAndTheme = (pdfInstance) => {
        pdfInstance.setFillColor(...creamColor);
        pdfInstance.rect(0, 0, pageWidth, pageHeight, "F");
      };

      // Apply initial layer canvas properties
      applyPageBackgroundAndTheme(doc);

      // --- DOCUMENT HEADER SECTION ---
      doc.setTextColor(...blackColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      
      const reportHeaderTitle = `${audit.name || "Audit"} Report`;
      
      // Handle multi-line wrapping for long custom audit names safely inside the title container
      const wrappedHeaderLines = doc.splitTextToSize(reportHeaderTitle.toUpperCase(), contentWidth);
      let currentY = 22;
      
      wrappedHeaderLines.forEach((line) => {
        doc.text(line, margin, currentY);
        currentY += 8;
      });

      // Thin separation timeline boundary vector accent link rules
      doc.setDrawColor(...blackColor);
      doc.setLineWidth(0.5);
      doc.line(margin, currentY, pageWidth - margin, currentY);
      currentY += 7;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(...darkGray);
      doc.text(`Generated Stream Target: ${new Date().toLocaleDateString()}`, margin, currentY);
      currentY += 12;

      // --- 1. AUDIT METADATA BLOCK PANEL ---
      doc.setTextColor(...blackColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text("1. Audit Overview Parameters", margin, currentY);
      currentY += 5;

      // Thin structured overview framing border layout
      doc.setDrawColor(...blackColor);
      doc.setLineWidth(0.3);
      doc.rect(margin, currentY, contentWidth, 36);

      doc.setFontSize(9.5);
      doc.setTextColor(...blackColor);
      
      // Form text cell lines alignment
      doc.setFont("helvetica", "bold"); doc.text("Audit Title:", margin + 5, currentY + 7);
      doc.setFont("helvetica", "normal"); doc.text(audit.name || "N/A", margin + 30, currentY + 7);

      doc.setFont("helvetica", "bold"); doc.text("Department:", margin + 5, currentY + 15);
      doc.setFont("helvetica", "normal"); doc.text(capitalizeWord(audit.department || "General Operations"), margin + 30, currentY + 15);

      doc.setFont("helvetica", "bold"); doc.text("Account / Client:", margin + 5, currentY + 23);
      doc.setFont("helvetica", "normal"); doc.text(audit.client || "Unspecified", margin + 35, currentY + 23);

      doc.setFont("helvetica", "bold"); doc.text("Lead Auditor:", margin + 5, currentY + 31);
      doc.setFont("helvetica", "normal"); doc.text(audit.auditor_name || "Unassigned Staff Officer", margin + 35, currentY + 31);

      doc.setFont("helvetica", "bold"); doc.text("Status Track:", margin + 115, currentY + 7);
      doc.setFont("helvetica", "normal"); doc.text(String(audit.status || "Pending").toUpperCase(), margin + 140, currentY + 7);

      doc.setFont("helvetica", "bold"); doc.text("Due Horizon:", margin + 115, currentY + 15);
      doc.setFont("helvetica", "normal"); doc.text(audit.due_date || "N/A", margin + 140, currentY + 15);
      currentY += 46;

      // --- 2. SUMMARY GRID FINDINGS TABLE ---
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text("2. Findings Overview Summary Table", margin, currentY);
      currentY += 5;

      if (!findings || findings.length === 0) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(10);
        doc.text("No active operational exceptions or findings have been cataloged against this timeline parameter.", margin, currentY);
        currentY += 15;
      } else {
        // ID sequence transformed to standard sequence integers (1, 2, 3...) via idx index parameter
        const tableBody = findings.map((f, idx) => [
          String(idx + 1),
          f.title || "N/A",
          f.risk_rating || "Medium",
          f.owner_name || "Unassigned",
          f.due_date || "N/A",
          f.status || "Open"
        ]);

        autoTable(doc, {
          startY: currentY,
          margin: { left: margin, right: margin },
          head: [["ID", "Finding Summary Title", "Risk", "Assigned Owner", "Due Date", "Status"]],
          body: tableBody,
          theme: "grid",
          styles: {
            font: "helvetica",
            fontSize: 8.5,
            textColor: blackColor,
            fillColor: creamColor
          },
          headStyles: {
            fillColor: blackColor,
            textColor: creamColor,
            fontStyle: "bold",
            lineWidth: 0.2,
            lineColor: blackColor
          },
          bodyStyles: {
            lineWidth: 0.2,
            lineColor: blackColor
          },
          columnStyles: {
            0: { fontStyle: "bold", cellWidth: 15 },
            1: { cellWidth: 60 },
            2: { cellWidth: 20 },
            3: { cellWidth: 35 },
            4: { cellWidth: 25 },
            5: { cellWidth: 25 }
          },
          didDrawPage: (data) => {
            currentY = data.cursor.y + 12;
          }
        });
      }

      // --- 3. DYNAMIC DEEP FINDINGS METADATA BREAKDOWN PANEL ---
      if (currentY > pageHeight - 40) {
        doc.addPage();
        applyPageBackgroundAndTheme(doc);
        currentY = 20;
      }

      doc.setTextColor(...blackColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text("3. Itemized Detailed Findings Specification Breakdown", margin, currentY);
      currentY += 7;

      if (findings && findings.length > 0) {
        findings.forEach((f, idx) => {
          const requiredBlockHeight = 52; 
          
          if (currentY + requiredBlockHeight > pageHeight - margin) {
            doc.addPage();
            applyPageBackgroundAndTheme(doc);
            currentY = 20;
          }

          // Row header tag identifier container block mapped to standard sequential list index
          doc.setFillColor(...blackColor);
          doc.rect(margin, currentY, contentWidth, 6, "F");
          
          doc.setTextColor(...creamColor);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          doc.text(`EXCEPTION RECORD ITEM ${idx + 1}`, margin + 3, currentY + 4.5);
          currentY += 6;

          // Main parameters box panel matrix outline layout frame rules
          doc.setDrawColor(...blackColor);
          doc.setLineWidth(0.25);
          doc.rect(margin, currentY, contentWidth, 42);

          doc.setTextColor(...blackColor);
          doc.setFontSize(9);

          // Row 1: Title Line Entry field
          doc.setFont("helvetica", "bold"); doc.text("Finding Title:", margin + 4, currentY + 6);
          doc.setFont("helvetica", "normal");
          const wrappedTitle = doc.splitTextToSize(f.title || "N/A", contentWidth - 32);
          doc.text(wrappedTitle, margin + 28, currentY + 6);

          // Row 2: Deep Context Description field 
          doc.setFont("helvetica", "bold"); doc.text("Description:", margin + 4, currentY + 14);
          doc.setFont("helvetica", "normal");
          const wrappedDesc = doc.splitTextToSize(f.description || "No supplemental descriptions logged.", contentWidth - 32);
          doc.text(wrappedDesc, margin + 28, currentY + 14);

          // Row 3: Root Cause field
          doc.setFont("helvetica", "bold"); doc.text("Root Cause:", margin + 4, currentY + 24);
          doc.setFont("helvetica", "normal");
          const wrappedCause = doc.splitTextToSize(f.root_cause || "Pending core operational root cause evaluation analysis text parameters.", contentWidth - 32);
          doc.text(wrappedCause, margin + 28, currentY + 24);

          // Row 4: Grid row properties metadata details line block links
          doc.setFont("helvetica", "bold"); doc.text("Risk Level:", margin + 4, currentY + 34);
          doc.setFont("helvetica", "normal"); doc.text(f.risk_rating || "Medium", margin + 28, currentY + 34);

          doc.setFont("helvetica", "bold"); doc.text("Target Due:", margin + 62, currentY + 34);
          doc.setFont("helvetica", "normal"); doc.text(f.due_date || "N/A", margin + 85, currentY + 34);

          doc.setFont("helvetica", "bold"); doc.text("Status:", margin + 124, currentY + 34);
          doc.setFont("helvetica", "normal"); doc.text(f.status || "Open", margin + 138, currentY + 34);

          // Row 5: Structural Accountability Owner Assignment mappings and Capitalized Department line
          doc.setFont("helvetica", "bold"); doc.text("Assigned Owner:", margin + 4, currentY + 39);
          doc.setFont("helvetica", "normal"); doc.text(f.owner_name || "Unassigned Operational Pool", margin + 34, currentY + 39);

          doc.setFont("helvetica", "bold"); doc.text("Target Org Department:", margin + 94, currentY + 39);
          doc.setFont("helvetica", "normal"); doc.text(capitalizeWord(f.department || "General Division"), margin + 134, currentY + 39);

          currentY += 48; 
        });
      } else {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9.5);
        doc.text("No structured sub-record items available to parse for itemized dynamic data mapping details.", margin, currentY);
      }

      const safeAuditName = (audit.name || "Audit").replace(/[/\\?%*:|"<>]/g, " ");
      doc.save(`${safeAuditName} Report.pdf`);
      toast.success("PDF report generated successfully!", { id: toastId });
    } catch (err) {
      console.error("PDF Export Processing Failure:", err);
      toast.error(`Export pipeline failed: ${err.message}`, { id: toastId });
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-foreground">Available Audit Logs</h3>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={fetchReportAudits} 
          disabled={isLoading}
          className="gap-2"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          Refresh Registry
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm">Querying active operational records database...</p>
        </div>
      ) : auditsList.length === 0 ? (
        <Card className="p-12 text-center border-dashed">
          <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <h4 className="font-medium text-foreground">No Audits Discovered</h4>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
            Before reporting documents can be compiled, ensure you schedule or register operational audit parameters.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {auditsList.map((audit) => {
            const calculatedDescription = audit.department 
              ? `Operational report assessing parameters targeted inside the ${audit.department} division pipeline.` 
              : `Compliance overview evaluation logs configured for client account track details.`;

            const isExportingThis = exportingId === audit.id;

            return (
              <Card key={audit.id} className="p-5 shadow-card tilt-card flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText className="h-4 w-4 shrink-0 text-foreground" />
                      <h4 className="font-semibold text-foreground truncate">{audit.name}</h4>
                    </div>
                    <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded border border-border bg-muted shrink-0">
                      {audit.status}
                    </span>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {calculatedDescription}
                  </p>

                  <div className="flex items-center gap-1.5 text-xs text-foreground/80 bg-muted/60 rounded px-2 py-1 mb-4 w-fit border border-border/40">
                    <User className="h-3 w-3 text-muted-foreground" />
                    <span className="font-medium">Auditor:</span>
                    <span className="truncate max-w-[140px]">{audit.auditor_name || "Unassigned"}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-[11px] font-mono text-muted-foreground flex justify-between border-t border-border/60 pt-2.5">
                    <span>Due: {audit.due_date || "N/A"}</span>
                    <span className="truncate max-w-[130px]">Acc: {audit.client || "Unspecified"}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 gap-2"
                      onClick={() => handleExportPDF(audit)}
                      disabled={exportingId !== null}
                    >
                      {isExportingThis ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Compiling...
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}