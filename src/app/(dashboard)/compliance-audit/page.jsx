"use client";

import { useMemo, useState, useEffect } from "react";
import PageBanner from "@/components/dashboard/PageBanner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogTrigger,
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  AlertTriangle,
  Clock,
  ShieldCheck,
  FileWarning,
  CalendarClock,
  Plus,
  Search,
  FileText,
  Bell,
  CheckCircle2,
  Loader2,
  Activity,
} from "lucide-react";
import {
  audits,
  findings,
  correctiveActions,
  templates,
  activity,
  riskDistribution,
  escalationRules,
} from "@/components/audit/complianceAuditData";
import AuditTable from "@/components/dashboard/audit/AuditTable";
import FindingTable from "@/components/dashboard/audit/FindingTable";
import AuditReportsPage from "@/components/dashboard/audit/AuditReportsPage";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { toast } from "sonner";
import { createClient } from "@/lib/superbase/clientUtils";
import TemplateBuilderPage from "@/components/dashboard/audit/TemplateBuilder";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const riskColor = {
  Low: "bg-muted text-foreground",
  Medium: "bg-warning/15 text-warning-foreground border border-warning/30",
  High: "bg-destructive/15 text-destructive border border-destructive/30",
  Critical: "bg-destructive text-destructive-foreground",
};

const findingStatusColor = {
  Open: "bg-destructive/15 text-destructive",
  Assigned: "bg-primary/15 text-primary",
  "In Progress": "bg-warning/15 text-warning-foreground",
  "Awaiting Review": "bg-accent text-accent-foreground",
  Closed: "bg-success/15 text-success",
};

const actionStatusColor = {
  Open: "bg-muted text-muted-foreground",
  "In Progress": "bg-primary/15 text-primary",
  Completed: "bg-warning/15 text-warning-foreground",
  Verified: "bg-success/15 text-success",
  Closed: "bg-success/15 text-success",
};

const RISK_COLORS = [
  "hsl(var(--muted-foreground))",
  "hsl(45 90% 55%)",
  "hsl(20 90% 55%)",
  "hsl(0 75% 50%)",
];

const KpiCard = ({ icon: Icon, label, value, hint, accent }) => (
  <motion.div variants={item}>
    <Card className="tilt-card p-5 shadow-card relative overflow-hidden">
      <div
        className="absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-20 blur-2xl"
        style={{ background: accent }}
      />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/5 border border-border">
          <Icon className="h-5 w-5 text-foreground" />
        </div>
      </div>
    </Card>
  </motion.div>
);

const ComplianceAuditPage = () => {
  const supabase = createClient();
  const [query, setQuery] = useState("");
  const [newAuditOpen, setNewAuditOpen] = useState(false);
  const [newFindingOpen, setNewFindingOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Database State Setup for Identity & Form Dropdowns
  const [currentUser, setCurrentUser] = useState("Guest User");
  const [usersList, setUsersList] = useState([]);
  const [adminsList, setAdminsList] = useState([]);

  // Form State Setup
  const [formData, setFormData] = useState({
    name: "",
    type: "internal",
    frequency: "One-Time",
    client: "",
    department: "",
    auditor: "",
    dueDate: "",
    templateId: "",
  });

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Core Profile Identity Resolver
  const getActiveUser = async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      setCurrentUser("Guest User");
      return;
    }
    const metadataName =
      user.user_metadata?.full_name || user.user_metadata?.name;
    if (metadataName) {
      setCurrentUser(metadataName);
    } else {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .single();
      if (profile) setCurrentUser(profile.full_name);
    }
  };

  // Dropdown Populator fueling client/auditor selections from structural RBAC profiles
  const fetchFormDropdownData = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("id, full_name, role_id, roles(key, name)")
        .order("full_name", { ascending: true });

      if (error) throw error;

      if (profiles) {
        setUsersList(profiles);

        // Filter for designated administrative and internal managers
        const filteredAuditors = profiles.filter(
          (p) =>
            ["super_admin", "admin", "hr"].includes(p.roles?.key?.toLowerCase()),
        );
        setAdminsList(filteredAuditors);
      }
    } catch (err) {
      console.error("Error getting form setup records:", err.message);
    }
  };

  useEffect(() => {
    getActiveUser();
    fetchFormDropdownData();
  }, []);

  // Sync client profile name selection and parse corresponding roles
  const handleClientChange = (profileId) => {
    const selectedProfile = usersList.find((u) => u.id === profileId);
    if (selectedProfile) {
      setFormData((prev) => ({
        ...prev,
        client: selectedProfile.full_name,
        department: selectedProfile.role
          ? selectedProfile.role.replace("_", " ")
          : "No Role Assigned",
      }));
    }
  };

  // Dashboard Summary Metrics Calculator
  const stats = useMemo(() => {
    const active = audits.filter(
      (a) =>
        a.status === "In Progress" ||
        a.status === "Draft" ||
        a.status === "Review",
    ).length;
    const openFindings = findings.filter((f) => f.status !== "Closed").length;
    const overdueActions = correctiveActions.filter(
      (a) =>
        new Date(a.dueDate) < new Date("2026-06-01") &&
        a.status !== "Verified" &&
        a.status !== "Closed",
    ).length;
    const completed = audits.filter((a) => a.status === "Completed");
    const compliance = completed.length
      ? Math.round(
          completed.reduce((s, a) => s + a.score, 0) / completed.length,
        )
      : 0;
    const highRisk = findings.filter(
      (f) => f.risk === "High" || f.risk === "Critical",
    ).length;
    const dueThisMonth = audits.filter((a) =>
      a.dueDate.startsWith("2026-06"),
    ).length;
    return {
      active,
      openFindings,
      overdueActions,
      compliance,
      highRisk,
      dueThisMonth,
    };
  }, []);

  const handleCreateAudit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.dueDate) {
      toast.error("Please specify a name and scheduled due date");
      return;
    }

    setIsSubmitting(true);

    try {
      const triggerDay = formData.frequency === "Weekly" ? 5 : null;

      const { error } = await supabase.from("scheduled_audits").insert([
        {
          name: formData.name,
          type: formData.type,
          frequency: formData.frequency,
          client: formData.client || null,
          department: formData.department || null,
          auditor_name: formData.auditor || null,
          due_date: formData.dueDate,
          template_id: formData.templateId || null,
          trigger_day_of_week: triggerDay,
          status: "Draft",
        },
      ]);

      if (error) throw error;

      toast.success("Audit entry generated and pushed to database!");
      setNewAuditOpen(false);

      setFormData({
        name: "",
        type: "internal",
        frequency: "One-Time",
        client: "",
        department: "",
        auditor: "",
        dueDate: "",
        templateId: "",
      });

      // Fire global dispatch notification so AuditTable refreshes layout smoothly
      window.dispatchEvent(new Event("refresh-audits-list"));
    } catch (error) {
      console.error("Database Save Execution Error:", error.message);
      toast.error(`Insertion Failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNotImplemented = (label) => toast.success(`${label} — saved`);

  return (
    <main className="p-10">
      <PageBanner
        title="Compliance Audit"
        subtitle="Conduct internal audits, manage findings, track remediation, and demonstrate continuous compliance readiness."
        category="compliance"
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        <Tabs defaultValue="dashboard" className="space-y-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* <TabsList className="flex flex-wrap h-auto">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="audits">Audits</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
              <TabsTrigger value="findings">Findings</TabsTrigger>
              <TabsTrigger value="actions">Corrective Actions</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList> */}

            <TabsList className="grid grid-cols-2 gap-2 h-auto w-full md:flex md:w-auto md:gap-0">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="audits">Audits</TabsTrigger>
              <TabsTrigger value="templates">Templates</TabsTrigger>
              <TabsTrigger value="findings">Findings</TabsTrigger>
              {/* <TabsTrigger value="actions">Corrective Actions</TabsTrigger> */}
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>

            <div
              className="flex flex-col gap-3 w-full sm:flex-row sm:items-center 
            sm:justify-between mt-20 md:mt-0"
            >
              {/* Search Input Container */}
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search audits, findings, evidence..."
                  className="pl-9 h-9 w-full"
                />
              </div>

              {/* Dialog Trigger Button */}
              <Dialog open={newAuditOpen} onOpenChange={setNewAuditOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    className="gap-2 w-full sm:w-auto justify-center"
                  >
                    <Plus className="h-4 w-4" /> New Audit
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Schedule New Audit</DialogTitle>
                    <DialogDescription>
                      Create a one-time or recurring audit from a template.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateAudit} className="space-y-3">
                    <div>
                      <Label htmlFor="audit-name">
                        Audit Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="audit-name"
                        value={formData.name}
                        onChange={(e) =>
                          handleInputChange("name", e.target.value)
                        }
                        placeholder="e.g. Weekly Care Compliance Audit"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="audit-type">Audit Type</Label>
                        <Select
                          value={formData.type}
                          onValueChange={(val) =>
                            handleInputChange("type", val)
                          }
                        >
                          <SelectTrigger id="audit-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="internal">Internal</SelectItem>
                            <SelectItem value="compliance">
                              Compliance
                            </SelectItem>
                            <SelectItem value="regulatory">
                              Regulatory
                            </SelectItem>
                            <SelectItem value="external">External</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="audit-frequency">Frequency</Label>
                        <Select
                          value={formData.frequency}
                          onValueChange={(val) =>
                            handleInputChange("frequency", val)
                          }
                        >
                          <SelectTrigger id="audit-frequency">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="One-Time">One-Time</SelectItem>
                            <SelectItem value="Weekly">
                              Weekly (Every Friday)
                            </SelectItem>
                            <SelectItem value="Monthly">Monthly</SelectItem>
                            <SelectItem value="Quarterly">Quarterly</SelectItem>
                            <SelectItem value="Annually">Annually</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="audit-client">Client</Label>
                        <Select onValueChange={handleClientChange}>
                          <SelectTrigger id="audit-client">
                            <SelectValue placeholder="Select Profile Account" />
                          </SelectTrigger>
                          <SelectContent>
                            {usersList.map((u) => (
                              <SelectItem key={u.id} value={u.id}>
                                {u.full_name || "Unnamed profile"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="audit-dept">Department / Role</Label>
                        <Input
                          id="audit-dept"
                          value={formData.department}
                          readOnly
                          placeholder="Auto-derived from role"
                          className="bg-muted text-muted-foreground font-medium cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="audit-auditor">Auditor</Label>
                        <Select
                          value={formData.auditor}
                          onValueChange={(val) =>
                            handleInputChange("auditor", val)
                          }
                        >
                          <SelectTrigger id="audit-auditor">
                            <SelectValue placeholder="Assign Admin / HR" />
                          </SelectTrigger>
                          <SelectContent>
                            {adminsList.length === 0 ? (
                              <SelectItem value="none" disabled>
                                No designated admins or HR found
                              </SelectItem>
                            ) : (
                              adminsList.map((admin) => (
                                <SelectItem
                                  key={admin.id}
                                  value={admin.full_name}
                                >
                                  {admin.full_name} ({admin.role?.toUpperCase()}
                                  )
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="audit-date">
                          Due Date <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          id="audit-date"
                          type="date"
                          value={formData.dueDate}
                          onChange={(e) =>
                            handleInputChange("dueDate", e.target.value)
                          }
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="audit-template">Template</Label>
                      <Select
                        value={formData.templateId}
                        onValueChange={(val) =>
                          handleInputChange("templateId", val)
                        }
                      >
                        <SelectTrigger id="audit-template">
                          <SelectValue placeholder="Select template blueprint" />
                        </SelectTrigger>
                        <SelectContent>
                          {templates.map((t) => (
                            <SelectItem key={t.id} value={t.id}>
                              {t.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <DialogFooter className="pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setNewAuditOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Saving...
                          </>
                        ) : (
                          "Create Audit"
                        )}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* DASHBOARD */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <KpiCard
                icon={ClipboardCheck}
                label="Active Audits"
                value={stats.active}
                hint="Draft, In Progress, Review"
                accent="hsl(54 100% 70%)"
              />
              <KpiCard
                icon={FileWarning}
                label="Open Findings"
                value={stats.openFindings}
                hint="Across all audits"
                accent="hsl(20 90% 60%)"
              />
              <KpiCard
                icon={Clock}
                label="Overdue Actions"
                value={stats.overdueActions}
                hint="Past due, not closed"
                accent="hsl(0 80% 60%)"
              />
              <KpiCard
                icon={ShieldCheck}
                label="Compliance Score"
                value={`${stats.compliance}%`}
                hint="Avg. completed audits"
                accent="hsl(140 60% 55%)"
              />
              <KpiCard
                icon={AlertTriangle}
                label="High-Risk"
                value={stats.highRisk}
                hint="High + Critical findings"
                accent="hsl(0 75% 55%)"
              />
              <KpiCard
                icon={CalendarClock}
                label="Due This Month"
                value={stats.dueThisMonth}
                hint="Audits scheduled"
                accent="hsl(210 80% 60%)"
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-5 shadow-card">
                <div className="mb-3">
                  <h3 className="font-semibold text-foreground">
                    Risk Distribution
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Across all open findings
                  </p>
                </div>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {riskDistribution.map((_, i) => (
                        <Cell key={i} fill={RISK_COLORS[i]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              <Card className="p-5 shadow-card">
                <div className="mb-3 flex items-center gap-2">
                  <Activity className="h-4 w-4 text-foreground" />
                  <h3 className="font-semibold text-foreground">
                    Recent Activity
                  </h3>
                </div>
                <div className="space-y-3 max-h-55 overflow-y-auto pr-1">
                  {activity.map((a) => (
                    <div key={a.id} className="flex gap-3 text-sm">
                      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-foreground" />
                      <div className="flex-1">
                        <p className="text-foreground leading-tight">
                          {a.description}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {a.user} · {a.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* AUDITS TAB - DELEGATED TO SUB-COMPONENT */}
          <TabsContent value="audits">
            <AuditTable query={query} />
          </TabsContent>

          <TabsContent value="templates">
            <TemplateBuilderPage />
          </TabsContent>

          {/* FINDINGS */}
          <TabsContent value="findings">
            <FindingTable query={query} />
          </TabsContent>

          {/* CORRECTIVE ACTIONS */}
          <TabsContent value="actions" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-4">
              {["Open", "In Progress", "Completed", "Verified"].map((s) => {
                const count = correctiveActions.filter(
                  (a) => a.status === s,
                ).length;
                return (
                  <Card key={s} className="p-4 shadow-card">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {s}
                    </p>
                    <p className="text-2xl font-bold mt-1">{count}</p>
                  </Card>
                );
              })}
            </div>
            <Card className="shadow-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Finding</TableHead>
                    <TableHead>Assigned</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead className="w-40">Progress</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {correctiveActions.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-mono text-xs">
                        {a.id}
                      </TableCell>
                      <TableCell className="font-medium">
                        {a.description}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {a.findingId}
                      </TableCell>
                      <TableCell className="text-sm">{a.assignedTo}</TableCell>
                      <TableCell className="text-sm">{a.dueDate}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            a.priority === "Critical" || a.priority === "High"
                              ? "destructive"
                              : "secondary"
                          }
                          className="text-xs"
                        >
                          {a.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={a.progress} className="h-1.5" />
                          <span className="text-xs text-muted-foreground w-8">
                            {a.progress}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 text-xs rounded-full ${actionStatusColor[a.status]}`}
                        >
                          {a.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* REPORTS */}
          {/* <TabsContent value="reports">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  name: "Audit Summary",
                  desc: "Detailed summary per audit including scores and sections.",
                },
                {
                  name: "Findings Report",
                  desc: "All findings filtered by status, risk, and owner.",
                },
                {
                  name: "Action Tracker",
                  desc: "Remediation progress across all corrective actions.",
                },
                {
                  name: "Compliance Scorecard",
                  desc: "Weighted compliance scoring across the org.",
                },
                {
                  name: "Department Compliance",
                  desc: "Comparative report across departments.",
                },
                {
                  name: "Client Compliance",
                  desc: "Per-client compliance posture and trends.",
                },
                {
                  name: "Executive Summary",
                  desc: "Board-level overview of compliance state.",
                },
              ].map((r) => (
                <Card key={r.name} className="p-5 shadow-card tilt-card">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-4 w-4 text-foreground" />
                    <h4 className="font-semibold text-foreground">{r.name}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{r.desc}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        handleNotImplemented(`${r.name} exported as PDF`)
                      }
                    >
                      PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        handleNotImplemented(`${r.name} exported as Excel`)
                      }
                    >
                      Excel
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() =>
                        handleNotImplemented(`${r.name} exported as CSV`)
                      }
                    >
                      CSV
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent> */}

          {/* REPORTS TAB CONTENT SECTION */}
          <TabsContent value="reports">
            {/* Injecting our newly constructed database sub-component cleanly here */}
            <AuditReportsPage />
          </TabsContent>

          {/* SETTINGS */}
          <TabsContent value="settings" className="space-y-4">
            {/* ESCALATION WORKFLOW */}
            <Card className="p-4 sm:p-5 shadow-card">
              <h3 className="font-semibold text-foreground mb-1">
                Escalation Workflow
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Automatic notifications for overdue corrective actions.
              </p>
              <div className="space-y-2">
                {escalationRules.map((r) => (
                  <div
                    key={r.day}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-foreground/5 border border-border">
                        <Bell className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">
                          Day {r.day}
                          {r.day > 0 ? " overdue" : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {r.action}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="w-fit sm:w-auto self-end sm:self-center"
                    >
                      Active
                    </Badge>
                  </div>
                ))}

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/15 text-destructive">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">
                        Critical findings
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Immediate notification to Executive Team and Compliance
                        Admin.
                      </p>
                    </div>
                  </div>
                  <Badge className="w-fit sm:w-auto self-end sm:self-center whitespace-nowrap">
                    Always on
                  </Badge>
                </div>
              </div>
            </Card>

            {/* ROLES & PERMISSIONS */}
            <Card className="p-4 sm:p-5 shadow-card">
              <h3 className="font-semibold text-foreground mb-1">
                Roles & Permissions
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Respects the existing Kenley RBAC architecture.
              </p>

              {/* 1. Mobile Perm Card Stack (Below 'md' breakpoint) */}
              <div className="divide-y divide-border border border-border rounded-lg md:hidden">
                {[
                  {
                    role: "Compliance Admin",
                    perm: "Full access — manage templates, audits, findings, actions, settings.",
                  },
                  {
                    role: "Auditor",
                    perm: "Create and conduct audits, raise findings, upload evidence.",
                  },
                  {
                    role: "Manager",
                    perm: "View findings and actions for their department.",
                  },
                  {
                    role: "Staff",
                    perm: "View and update actions assigned to them.",
                  },
                  {
                    role: "Executive",
                    perm: "Read-only access to dashboards and reports.",
                  },
                ].map((r) => (
                  <div
                    key={r.role}
                    className="p-3 space-y-1 bg-card hover:bg-muted/10 transition-colors"
                  >
                    <div className="font-semibold text-sm text-foreground">
                      {r.role}
                    </div>
                    <div className="text-xs text-muted-foreground leading-relaxed">
                      {r.perm}
                    </div>
                  </div>
                ))}
              </div>

              {/* 2. Desktop Table Display ('md' screens and above) */}
              <div className="hidden md:block w-full overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-50">Role</TableHead>
                      <TableHead>Permissions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      {
                        role: "Compliance Admin",
                        perm: "Full access — manage templates, audits, findings, actions, settings.",
                      },
                      {
                        role: "Auditor",
                        perm: "Create and conduct audits, raise findings, upload evidence.",
                      },
                      {
                        role: "Manager",
                        perm: "View findings and actions for their department.",
                      },
                      {
                        role: "Staff",
                        perm: "View and update actions assigned to them.",
                      },
                      {
                        role: "Executive",
                        perm: "Read-only access to dashboards and reports.",
                      },
                    ].map((r) => (
                      <TableRow key={r.role}>
                        <TableCell className="font-medium whitespace-nowrap">
                          {r.role}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {r.perm}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            {/* NOTIFICATIONS */}
            <Card className="p-4 sm:p-5 shadow-card">
              <h3 className="font-semibold text-foreground mb-1">
                Notifications
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                Uses the existing notification framework.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 text-sm">
                {[
                  "Audit Assigned",
                  "Audit Due",
                  "Audit Overdue",
                  "Finding Assigned",
                  "Action Assigned",
                  "Action Overdue",
                  "Finding Closed",
                  "Audit Completed",
                ].map((n) => (
                  <div
                    key={n}
                    className="flex items-center gap-2 rounded-lg border border-border p-2.5 bg-card"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" />
                    <span className="text-xs font-medium text-foreground tracking-tight wrap-break-word">
                      {n}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </main>
  );
};

export default ComplianceAuditPage;
