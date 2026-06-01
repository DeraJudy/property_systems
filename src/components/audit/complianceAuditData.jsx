// Mock data store for the Compliance Audit module.
// Client-agnostic — supports any organisation, department, framework.

export const templates = [
  { id: "T-001", name: "Governance & Leadership Audit", framework: "ISO 9001", sections: ["Governance", "Documentation", "Risk Management"], questionCount: 42, updatedAt: "2026-05-14" },
  { id: "T-002", name: "Health & Safety Inspection", framework: "HSE", sections: ["Premises", "Fire Safety", "Manual Handling", "Reporting"], questionCount: 58, updatedAt: "2026-05-22" },
  { id: "T-003", name: "Safeguarding & Service Delivery", framework: "CQC", sections: ["Safeguarding", "Service Delivery", "HR", "Records"], questionCount: 64, updatedAt: "2026-05-28" },
  { id: "T-004", name: "Data Protection Audit", framework: "GDPR / DPA 2018", sections: ["DSAR", "Processing", "Retention", "Breach"], questionCount: 38, updatedAt: "2026-05-30" },
  { id: "T-005", name: "Property Compliance Walkthrough", framework: "Internal", sections: ["Premises", "Documentation", "Maintenance", "Tenant Welfare"], questionCount: 47, updatedAt: "2026-05-09" },
];

export const audits = [
  { id: "A-2026-014", name: "Q2 Governance Audit — Kenley Group", type: "Internal", client: "Kenley Housing Group", department: "Executive", auditor: "Maria Garcia", dueDate: "2026-06-12", status: "In Progress", template: "T-001", score: 86, frequency: "Quarterly" },
  { id: "A-2026-013", name: "Safeguarding — South London Care", type: "Compliance", client: "South London Care Ltd", department: "Operations", auditor: "James Okonkwo", dueDate: "2026-06-04", status: "Review", template: "T-003", score: 91, frequency: "Quarterly" },
  { id: "A-2026-012", name: "GDPR Annual Audit", type: "Regulatory", client: "Kenley Housing Group", department: "Data Protection", auditor: "Priya Sharma", dueDate: "2026-06-18", status: "Draft", template: "T-004", score: 0, frequency: "Annually" },
  { id: "A-2026-011", name: "Property Walkthrough — 7 Elm Road", type: "Internal", client: "Kenley Housing Group", department: "Estates", auditor: "Daniel Chen", dueDate: "2026-05-28", status: "Completed", template: "T-005", score: 78, frequency: "Monthly" },
  { id: "A-2026-010", name: "H&S Inspection — Croydon Office", type: "Internal", client: "Croydon Support Services", department: "Operations", auditor: "Maria Garcia", dueDate: "2026-05-30", status: "Completed", template: "T-002", score: 94, frequency: "Monthly" },
  { id: "A-2026-009", name: "Service Delivery — March", type: "Internal", client: "Kenley Housing Group", department: "Support", auditor: "James Okonkwo", dueDate: "2026-04-15", status: "Archived", template: "T-003", score: 88, frequency: "Monthly" },
];

export const findings = [
  { id: "F-001", number: "F-2026-021", title: "Fire risk assessment overdue", audit: "A-2026-011", department: "Estates", owner: "Daniel Chen", risk: "High", status: "In Progress", dueDate: "2026-06-10", raised: "2026-05-28" },
  { id: "F-002", number: "F-2026-020", title: "DBS records incomplete for 3 staff", audit: "A-2026-013", department: "HR", owner: "Priya Sharma", risk: "Critical", status: "Assigned", dueDate: "2026-06-08", raised: "2026-05-30" },
  { id: "F-003", number: "F-2026-019", title: "Safeguarding training not refreshed", audit: "A-2026-013", department: "Operations", owner: "James Okonkwo", risk: "Medium", status: "Open", dueDate: "2026-06-22", raised: "2026-05-26" },
  { id: "F-004", number: "F-2026-018", title: "GDPR retention schedule outdated", audit: "A-2026-012", department: "Data Protection", owner: "Priya Sharma", risk: "Medium", status: "Awaiting Review", dueDate: "2026-06-05", raised: "2026-05-20" },
  { id: "F-005", number: "F-2026-017", title: "Emergency lighting test missing record", audit: "A-2026-010", department: "Estates", owner: "Maria Garcia", risk: "Low", status: "Closed", dueDate: "2026-05-25", raised: "2026-05-12" },
  { id: "F-006", number: "F-2026-016", title: "Incident reporting log gaps", audit: "A-2026-014", department: "Operations", owner: "James Okonkwo", risk: "High", status: "In Progress", dueDate: "2026-06-15", raised: "2026-05-24" },
];

export const correctiveActions = [
  { id: "AC-001", description: "Commission updated fire risk assessment", findingId: "F-001", assignedTo: "Daniel Chen", dueDate: "2026-06-10", priority: "High", progress: 60, status: "In Progress" },
  { id: "AC-002", description: "Run DBS checks for staff IDs #114, #208, #311", findingId: "F-002", assignedTo: "Priya Sharma", dueDate: "2026-06-08", priority: "Critical", progress: 25, status: "In Progress" },
  { id: "AC-003", description: "Schedule safeguarding refresher training", findingId: "F-003", assignedTo: "James Okonkwo", dueDate: "2026-06-22", priority: "Medium", progress: 10, status: "Open" },
  { id: "AC-004", description: "Update retention schedule and republish", findingId: "F-004", assignedTo: "Priya Sharma", dueDate: "2026-06-05", priority: "Medium", progress: 80, status: "Completed" },
  { id: "AC-005", description: "Backfill emergency lighting logs", findingId: "F-005", assignedTo: "Maria Garcia", dueDate: "2026-05-25", priority: "Low", progress: 100, status: "Verified" },
  { id: "AC-006", description: "Audit incident log gaps and remediate", findingId: "F-006", assignedTo: "James Okonkwo", dueDate: "2026-06-15", priority: "High", progress: 40, status: "In Progress" },
  { id: "AC-007", description: "Re-train staff on safeguarding escalation", findingId: "F-003", assignedTo: "Maria Garcia", dueDate: "2026-06-28", priority: "Medium", progress: 0, status: "Open" },
];

export const evidence = [
  { id: "E-001", filename: "FRA_7ElmRoad_May26.pdf", type: "PDF", audit: "A-2026-011", uploadedBy: "Daniel Chen", uploadedAt: "2026-05-28", sizeKb: 1842 },
  { id: "E-002", filename: "DBS_Tracker.xlsx", type: "Excel", audit: "A-2026-013", uploadedBy: "Priya Sharma", uploadedAt: "2026-05-30", sizeKb: 220 },
  { id: "E-003", filename: "Training_Matrix.xlsx", type: "Excel", audit: "A-2026-013", uploadedBy: "James Okonkwo", uploadedAt: "2026-05-26", sizeKb: 318 },
  { id: "E-004", filename: "Retention_Schedule_v3.docx", type: "Word", audit: "A-2026-012", uploadedBy: "Priya Sharma", uploadedAt: "2026-05-22", sizeKb: 142 },
  { id: "E-005", filename: "Emergency_Lighting_Photo.jpg", type: "Image", audit: "A-2026-010", uploadedBy: "Maria Garcia", uploadedAt: "2026-05-20", sizeKb: 980 },
  { id: "E-006", filename: "Incident_Log_Q2.pdf", type: "PDF", audit: "A-2026-014", uploadedBy: "James Okonkwo", uploadedAt: "2026-05-24", sizeKb: 612 },
];

export const activity = [
  { id: "AC-A1", type: "finding_raised", description: "Finding F-2026-021 raised against A-2026-011", user: "Daniel Chen", timestamp: "2h ago" },
  { id: "AC-A2", type: "evidence_uploaded", description: "FRA_7ElmRoad_May26.pdf uploaded", user: "Daniel Chen", timestamp: "2h ago" },
  { id: "AC-A3", type: "action_assigned", description: "AC-002 assigned to Priya Sharma", user: "Maria Garcia", timestamp: "5h ago" },
  { id: "AC-A4", type: "audit_completed", description: "A-2026-010 completed (94%)", user: "Maria Garcia", timestamp: "1d ago" },
  { id: "AC-A5", type: "audit_created", description: "A-2026-014 Q2 Governance Audit created", user: "Maria Garcia", timestamp: "2d ago" },
  { id: "AC-A6", type: "action_closed", description: "AC-005 verified and closed", user: "Maria Garcia", timestamp: "3d ago" },
];

export const complianceTrend = [
  { month: "Dec", score: 78 },
  { month: "Jan", score: 81 },
  { month: "Feb", score: 83 },
  { month: "Mar", score: 80 },
  { month: "Apr", score: 86 },
  { month: "May", score: 89 },
];

export const findingsTrend = [
  { month: "Dec", open: 18, closed: 12 },
  { month: "Jan", open: 22, closed: 16 },
  { month: "Feb", open: 19, closed: 21 },
  { month: "Mar", open: 25, closed: 18 },
  { month: "Apr", open: 21, closed: 24 },
  { month: "May", open: 17, closed: 23 },
];

export const riskDistribution = [
  { name: "Low", value: 14 },
  { name: "Medium", value: 22 },
  { name: "High", value: 9 },
  { name: "Critical", value: 3 },
];

export const escalationRules = [
  { day: 0, action: "Reminder sent to action owner" },
  { day: 7, action: "Line Manager notified" },
  { day: 14, action: "Department Head notified" },
  { day: 30, action: "Executive Team notified" },
];