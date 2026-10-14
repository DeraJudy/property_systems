"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SupportPlanTab from "./SupportPlanTab";
import SupportPlanningSummary from "./SupportPlanningSummary";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  Scale,
  PhoneCall,
  Video,
  UserCheck,
  Send,
  FileCheck,
  Users,
  FolderCheck,
  ShieldCheck,
  UserX,
  Heart,
  MapPin,
  Compass,
  Award,
  GraduationCap,
  PoundSterling,
  CreditCard,
  Stethoscope,
  MessageCircle,
  FolderOpen,
  HeartPulse,
  Home,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  UserRound,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { usePermissions } from "@/context/PermissionsContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const TABS = [
  ["overview", "Overview"],
  ["onboarding", "Onboarding"],
  ["case", "Case record"],
  ["pathway", "Pathway"],
  ["support", "Support log"],
  ["support-plan", "Support plan"],
  ["plans", "Plans"],
  ["documents", "Documents"],
];
const ITEMS = [
  [
    "young-person-guide",
    "Young person guide",
    "Rights & consent",
    BookOpen,
    true,
  ],
  [
    "licence-agreement",
    "Licence agreement",
    "Placement documents",
    FileText,
    true,
  ],
  [
    "house-induction",
    "Room and house induction",
    "Placement documents",
    Home,
    true,
  ],
  [
    "behaviour-expectations",
    "Behaviour expectations explained",
    "Rights & consent",
    Scale,
    false,
  ],
  [
    "out-of-hours",
    "Out-of-hours number given",
    "Safety & safeguarding",
    PhoneCall,
    true,
  ],
  ["cctv-notice", "CCTV notice", "Rights & consent", Video, false],
  [
    "key-worker",
    "Key worker allocated",
    "Relationships & support",
    UserCheck,
    true,
  ],
  [
    "la-notified",
    "Local authority notified",
    "Placement documents",
    Send,
    true,
  ],
  [
    "placement-plan",
    "Placement or pathway plan",
    "Placement documents",
    FileCheck,
    true,
  ],
  [
    "planning-meeting",
    "Placement planning meeting",
    "Placement documents",
    Users,
    false,
  ],
  ["case-record", "Case record", "Placement documents", FolderCheck, true],
  [
    "identity-documents",
    "Identity documents and NI number",
    "Rights & consent",
    ShieldCheck,
    false,
  ],
  [
    "privacy-consent",
    "Privacy notice and consents",
    "Rights & consent",
    FileText,
    true,
  ],
  [
    "risk-plan",
    "Risk assessment and keeping-safe plan",
    "Safety & safeguarding",
    ShieldCheck,
    true,
  ],
  [
    "missing-profile",
    "Missing-person profile",
    "Safety & safeguarding",
    UserX,
    true,
  ],
  [
    "important-people",
    "Family and important people",
    "Relationships & support",
    Heart,
    false,
  ],
  ["support-plan", "Support plan", "Relationships & support", MapPin, true],
  [
    "pathway-started",
    "Pathway programme started",
    "Education & finances",
    Compass,
    false,
  ],
  ["entitlements", "Entitlements explained", "Rights & consent", Award, false],
  [
    "education",
    "Education, training or employment",
    "Education & finances",
    GraduationCap,
    false,
  ],
  ["income", "Income set up", "Education & finances", PoundSterling, false],
  ["bank-account", "Bank account", "Education & finances", CreditCard, false],
  ["gp-dentist", "GP and dentist", "Health", Stethoscope, true],
  [
    "moving-feedback",
    "Feedback on moving in",
    "Relationships & support",
    MessageCircle,
    false,
  ],
].map(([key, title, group, icon, urgent]) => ({
  key,
  title,
  group,
  icon,
  urgent,
}));
const DOCS = [
  ["onboarding_documents", "Onboarding"],
  ["support_planning_documents", "Support planning"],
  ["outcomes_documents", "Outcomes"],
  ["identitystatus_documents", "Identity and status"],
  ["healthwellbeing", "Health and wellbeing"],
  ["education_documents", "Education and work"],
  ["independence_money_documents", "Independence and money"],
  ["safeguarding_documents", "Safeguarding"],
  ["professional_feedback_documents", "Professional feedback"],
  ["accommodation_section_documents", "Accommodation and rights"],
  ["additional_documents", "Additional documents"],
];
const arr = (v) => (Array.isArray(v) ? v : []);
const PAGE_SIZE = 8;
const date = (v, time = false) => {
  if (!v) return "Not recorded";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return String(v);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(time ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(d);
};
const initials = (n = "Service User") =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase();
const whatsappNumber = (value = "") => {
  const digits = String(value).replace(/\D/g, "");
  if (digits.startsWith("00")) return digits.slice(2);
  // Service users are UK-based; convert a locally formatted UK mobile number.
  if (digits.startsWith("0")) return `44${digits.slice(1)}`;
  return digits;
};

export default function ServiceUserWorkspace() {
  const { id } = useParams(),
    router = useRouter(),
    searchParams = useSearchParams();
  const {
    hasPermission,
    loading: permissionsLoading,
    userId,
  } = usePermissions();
  const requested = searchParams.get("tab");
  const [tab, setTab] = useState(
    TABS.some(([k]) => k === requested) ? requested : "overview",
  );
  const [profile, setProfile] = useState(null),
    [logs, setLogs] = useState([]),
    [incidents, setIncidents] = useState([]),
    [evidence, setEvidence] = useState([]),
    [detailEntries, setDetailEntries] = useState([]),
    [missing, setMissing] = useState([]);
  const [loading, setLoading] = useState(true),
    [missingOpen, setMissingOpen] = useState(false),
    [saving, setSaving] = useState(false),
    [detailItem, setDetailItem] = useState(null),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("all"),
    [supportPage, setSupportPage] = useState(1),
    [supportPageSize, setSupportPageSize] = useState(PAGE_SIZE),
    [supportCount, setSupportCount] = useState(0),
    [logsLoading, setLogsLoading] = useState(true),
    [evidencePage, setEvidencePage] = useState(1),
    [evidenceCount, setEvidenceCount] = useState(0),
    [evidenceLoading, setEvidenceLoading] = useState(false),
    [openEntryForm, setOpenEntryForm] = useState(false);
  // The existing permissions remain valid until the granular migration is deployed.
  // This prevents Super Admin and existing service-user managers from losing access.
  const p = {
    view: hasPermission("service_users.view"),
    edit: hasPermission("service_users.edit"),
    onboardView:
      hasPermission("service_user_onboarding.view") ||
      hasPermission("service_users.view"),
    onboardCreate:
      hasPermission("service_user_onboarding.create") ||
      hasPermission("service_users.edit"),
    onboardExport:
      hasPermission("service_user_onboarding.export") ||
      hasPermission("service_users.export"),
    logsView: hasPermission("support_logs.view"),
    logsCreate: hasPermission("support_logs.create"),
    docsView: hasPermission("service_user_documents.view"),
    docsCreate: hasPermission("service_user_documents.create"),
    missingView:
      hasPermission("missing_episodes.view") ||
      hasPermission("incidents.view") ||
      hasPermission("serious_incidents.view"),
    missingCreate:
      hasPermission("missing_episodes.create") ||
      hasPermission("incidents.create"),
    missingClose:
      hasPermission("missing_episodes.close") ||
      hasPermission("incidents.edit"),
  };

  const load = useCallback(
    async (quiet = false) => {
      if (!id || !p.view) return;
      if (!quiet) setLoading(true);
      try {
        const [a, c, d, e] = await Promise.all([
          supabase
            .from("service_user_intake")
            .select(
              "*, assigned_property:properties!service_user_intake_property_id_fkey(id, property_name, address, city, postcode, organisation_id)",
            )
            .eq("id", id)
            .single(),
          hasPermission("incidents.view") ||
          hasPermission("serious_incidents.view")
            ? supabase
                .from("serious_incidents")
                .select("id,incident_date,notes,actions_taken")
                .eq("service_user_id", id)
                .order("incident_date", { ascending: false })
                .limit(10)
            : Promise.resolve({ data: [] }),
          p.onboardView
            ? supabase
                .from("service_user_onboarding_latest")
                .select("*")
                .eq("service_user_id", id)
                .order("occurred_at", { ascending: false })
            : Promise.resolve({ data: [] }),
          p.missingView
            ? supabase
                .from("missing_episodes")
                .select("*")
                .eq("service_user_id", id)
                .order("created_at", { ascending: false })
                .limit(10)
            : Promise.resolve({ data: [] }),
        ]);
        const requiredError = [a, c].find((x) => x.error);
        if (requiredError) throw requiredError.error;
        setProfile(a.data);
        setIncidents(c.data || []);
        setEvidence(d.error ? [] : d.data || []);
        setMissing(e.error ? [] : e.data || []);
      } catch (err) {
        console.error(err);
        toast.error(err?.message || "Unable to load this service user.");
      } finally {
        setLoading(false);
      }
    },
    [
      id,
      p.view,
      p.onboardView,
      p.missingView,
      hasPermission,
    ],
  );
  useEffect(() => {
    if (permissionsLoading) return;
    if (!p.view) {
      router.replace("/403");
      return;
    }
    void load();
  }, [permissionsLoading, p.view, load, router]);

  const loadSupportLogs = useCallback(async () => {
    if (!id || !p.logsView) {
      setLogsLoading(false);
      return;
    }
    setLogsLoading(true);
    const from = (supportPage - 1) * supportPageSize;
    const request = supabase
      .from("support_logs")
      .select(
        "id,session_date,session_time,session_type,notes,support_worker_name,is_completed",
        { count: "exact" },
      )
      .eq("service_user_id", id)
      .order("session_date", { ascending: false })
      .range(from, from + supportPageSize - 1);
    const timeout = new Promise((resolve) =>
      setTimeout(() => resolve({ timedOut: true }), 3000),
    );
    const result = await Promise.race([request, timeout]);
    if (result.timedOut) {
      toast.error("Support logs are taking longer than expected. Please try again.");
    } else if (result.error) {
      toast.error(result.error.message || "Could not load support logs.");
    } else {
      setLogs(result.data || []);
      setSupportCount(result.count || 0);
    }
    setLogsLoading(false);
  }, [id, p.logsView, supportPage, supportPageSize]);

  useEffect(() => {
    if (!permissionsLoading) void loadSupportLogs();
  }, [permissionsLoading, loadSupportLogs]);

  const latest = useMemo(() => {
    const m = new Map();
    evidence.forEach((x) => {
      if (!m.has(x.checklist_key)) m.set(x.checklist_key, x);
    });
    return m;
  }, [evidence]);
  const checklist = useMemo(
    () =>
      ITEMS.map((x) => ({
        ...x,
        evidence: latest.get(x.key),
        status: latest.has(x.key) ? "completed" : "missing",
      })),
    [latest],
  );
  const shown = checklist.filter((item) => {
    const matchesText = item.title.toLowerCase().includes(query.toLowerCase());
    const matchesStatus =
      filter === "all" ||
      item.status === filter ||
      (filter === "urgent" && item.urgent && item.status === "missing");
    return matchesText && matchesStatus;
  });
  const completed = checklist.filter((x) => x.status === "completed").length,
    urgent = checklist.filter((x) => x.status === "missing" && x.urgent).length,
    openEpisode = missing.find((x) => x.status === "open");
  const documents = DOCS.flatMap(([field, section]) =>
    arr(profile?.[field]).map((doc, i) => ({
      ...doc,
      section,
      _key: `${field}-${doc?.path || doc?.url || i}`,
    })),
  );
  const changeTab = (next) => {
    setTab(next);
    setDetailItem(null);
    const qs = new URLSearchParams(searchParams.toString());
    qs.set("tab", next);
    router.replace(`/service-users/${id}?${qs}`, { scroll: false });
  };
  const openEvidence = (item, add = false) => {
    setDetailItem(item);
    setEvidencePage(1);
    setOpenEntryForm(add);
  };
  const loadEvidencePage = useCallback(async () => {
    if (!detailItem || !p.onboardView) return;
    setEvidenceLoading(true);
    const from = (evidencePage - 1) * PAGE_SIZE;
    const { data, count, error } = await supabase
      .from("service_user_onboarding_evidence")
      .select("*", { count: "exact" })
      .eq("service_user_id", id)
      .eq("checklist_key", detailItem.key)
      .order("occurred_at", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
    if (error) toast.error(error.message || "Could not load evidence.");
    else {
      setDetailEntries(data || []);
      setEvidenceCount(count || 0);
    }
    setEvidenceLoading(false);
  }, [detailItem, evidencePage, id, p.onboardView]);
  useEffect(() => {
    void loadEvidencePage();
  }, [loadEvidencePage]);

  async function saveEvidence(event) {
    event.preventDefault();
    if (!p.onboardCreate || !detailItem) return;
    const f = new FormData(event.currentTarget),
      notes = String(f.get("notes") || "").trim();
    if (!notes)
      return toast.error("Please record what was discussed or completed.");
    setSaving(true);
    try {
      const { error } = await supabase
        .from("service_user_onboarding_evidence")
        .insert({
          service_user_id: id,
          organisation_id: profile.organisation_id,
          checklist_key: detailItem.key,
          event_type: f.get("event_type"),
          occurred_at: new Date(f.get("occurred_at")).toISOString(),
          delivery_method: f.get("delivery_method"),
          covered_points: f.getAll("covered_points"),
          notes,
          young_person_declined_reason: f.get("declined_reason") || null,
          created_by: userId,
        });
      if (error) throw error;
      toast.success("Onboarding evidence saved.");
      await load(true);
      setEvidencePage(1);
      await loadEvidencePage();
    } catch (err) {
      toast.error(err.message || "Could not save evidence.");
    } finally {
      setSaving(false);
    }
  }
  async function reportMissing(event) {
    event.preventDefault();
    if (!p.missingCreate) return;
    const f = new FormData(event.currentTarget);
    if (!f.get("protocol_checked"))
      return toast.error(
        "Confirm that you checked the missing-person protocol.",
      );
    setSaving(true);
    try {
      const notified = f.get("police_notified") === "yes";
      const { error } = await supabase.from("missing_episodes").insert({
        service_user_id: id,
        organisation_id: profile.organisation_id,
        last_seen_at: new Date(f.get("last_seen_at")).toISOString(),
        last_seen_location: f.get("last_seen_location"),
        circumstances: f.get("circumstances"),
        clothing_description: f.get("clothing_description") || null,
        immediate_risk: f.get("immediate_risk"),
        police_notified: notified,
        police_contact_method: notified ? f.get("police_contact_method") : null,
        police_reference: notified ? f.get("police_reference") || null : null,
        protocol_checked: true,
        reported_by: userId,
      });
      if (error) throw error;
      toast.success("Missing episode created and audited.");
      setMissingOpen(false);
      await load(true);
    } catch (err) {
      toast.error(
        err.code === "23505"
          ? "An open missing episode already exists."
          : err.message || "Could not create report.",
      );
    } finally {
      setSaving(false);
    }
  }
  async function recordReturn() {
    if (!openEpisode || !p.missingClose) return;
    const notes = window.prompt(
      "Record the circumstances of the young person's return:",
    );
    if (!notes?.trim()) return;
    const { error } = await supabase
      .from("missing_episodes")
      .update({
        status: "returned",
        returned_at: new Date().toISOString(),
        return_notes: notes.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", openEpisode.id);
    if (error) return toast.error(error.message);
    toast.success("Return recorded.");
    await load(true);
  }
  async function exportAudit() {
    if (!p.onboardExport) return;
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const pdf = new jsPDF();
    pdf.setFontSize(17);
    pdf.text(`${profile.service_user_name} - onboarding audit`, 14, 18);
    pdf.setFontSize(9);
    pdf.text(
      `Generated ${date(new Date(), true)} | ${completed}/${ITEMS.length} complete`,
      14,
      25,
    );
    autoTable(pdf, {
      startY: 31,
      head: [["Requirement", "Group", "Status", "Latest evidence"]],
      body: checklist.map((x) => [
        x.title,
        x.group,
        x.status === "completed" ? "Complete" : "Missing",
        x.evidence ? date(x.evidence.occurred_at, true) : "-",
      ]),
      headStyles: { fillColor: [49, 95, 80] },
      styles: { fontSize: 8 },
    });
    pdf.save(
      `${profile.service_user_name.replace(/\s+/g, "-").toLowerCase()}-onboarding-audit.pdf`,
    );
  }

  // Keep initial data loading visually silent; controls use local disabled states
  // for subsequent user-triggered work.
  if (permissionsLoading || loading) return <WorkspaceSkeleton />;
  if (!profile)
    return (
      <Empty
        title="Service user not found"
        text="The record may not exist, or it may belong to an organisation you cannot access."
      />
    );
  const property = profile.assigned_property,
    address = property
      ? [property.address, property.city, property.postcode]
          .filter(Boolean)
          .join(", ")
      : profile.property_name || "No property assigned";
  return (
    <div className="min-h-screen bg-black text-[#1A1917] font-sans-custom antialiased selection:bg-[#2F5A4B] selection:text-[#F3EFE6]">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap");
        .font-serif-custom {
          font-family: "Newsreader", Georgia, serif;
        }
        .font-sans-custom {
          font-family: "Inter", system-ui, sans-serif;
        }
        .font-mono-custom {
          font-family: "IBM Plex Mono", ui-monospace, monospace;
        }
      `}</style>
      <header className="sticky top-0 z-10 bg-white pt-[30px] text-[#F3EFE6]">
        <div className="mx-auto max-w-[1180px] px-8 pb-[30px]">
          <div className="flex items-center gap-6">
            <div className="relative flex h-[96px] w-[96px] shrink-0 items-end justify-center overflow-hidden rounded-[8px] bg-black text-[#F3EFE6]">
              {profile.profile_image_url ? (
                <img
                  src={profile.profile_image_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="pb-2 font-serif-custom text-4xl font-medium text-[#1A1917]">
                  {initials(profile.service_user_name)}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-serif-custom text-[34px] font-normal leading-[1.05] tracking-tight text-black">
                {profile.service_user_name}
              </h1>
              <p className="mt-[6px] truncate font-serif-custom text-[18px] leading-[1.3] text-black opacity-90">
                {address}
              </p>
              {openEpisode && (
                <p className="mt-2 inline-flex items-center gap-1 rounded bg-[#f8dfdc] px-2 py-1 text-xs font-semibold text-[#8a2f2b]">
                  <AlertCircle className="h-3 w-3" />
                  Open missing episode since{" "}
                  {date(openEpisode.last_seen_at, true)}
                </p>
              )}
              <div className="mt-[10px] flex flex-wrap items-center gap-1.5">
                {profile.contact_number && (
                  <>
                    <Button
                      asChild
                      size="sm"
                      className="h-[31px] rounded-[3px] border-0 bg-[#2F5A4B] px-[11px] text-[12.5px] text-[#F3EFE6] hover:bg-[#376857]"
                    >
                      <a href={`tel:${profile.contact_number}`}>
                        <Phone className="mr-1 h-[13px] w-[13px]" />
                        Call
                      </a>
                    </Button>
                    <Button
                      asChild
                      size="sm"
                      className="h-[31px] rounded-[3px] border-0 bg-[#2F5A4B] px-[11px] text-[12.5px] text-[#F3EFE6] hover:bg-[#376857]"
                    >
                      <a
                        href={`https://wa.me/${whatsappNumber(profile.contact_number)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageSquare className="mr-1 h-[13px] w-[13px]" />
                        Message
                      </a>
                    </Button>
                  </>
                )}
                {profile.email && (
                  <Button
                    asChild
                    size="sm"
                    className="h-[31px] rounded-[3px] border-0 bg-[#2F5A4B] px-[11px] text-[12.5px] text-[#F3EFE6] hover:bg-[#376857]"
                  >
                    <a href={`mailto:${profile.email}`}>
                      <Mail className="mr-1 h-[13px] w-[13px]" />
                      Email
                    </a>
                  </Button>
                )}
                {openEpisode && p.missingClose ? (
                  <Button
                    size="sm"
                    onClick={recordReturn}
                    className="ml-[6px] h-[31px] rounded-[3px] border-0 bg-[#2F5A4B] px-[11px] text-[12.5px] text-[#F3EFE6] hover:bg-[#376857]"
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Record return
                  </Button>
                ) : (
                  p.missingCreate && (
                    <Button
                      size="sm"
                      onClick={() => setMissingOpen(true)}
                      className="ml-[6px] h-[31px] rounded-[3px] border-0 bg-[#7A2E2A] px-[11px] text-[12.5px] text-[#F3EFE6] hover:bg-[#8F3934]"
                    >
                      <AlertCircle className="mr-2 h-4 w-4" />
                      Report missing
                    </Button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
        <nav aria-label="Service user sections" className="bg-[#2F5A4B]">
          <div className="mx-auto flex max-w-[1180px] overflow-x-auto px-8">
            <Link
              href="/service-users"
              className="flex shrink-0 items-center gap-2 whitespace-nowrap border-x border-[#F3EFE6]/25 px-[22px] py-[13px] text-[14px] font-medium text-[#F3EFE6] transition-colors hover:bg-[#F3EFE6] hover:text-black focus-visible:outline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
            {TABS.map(([k, label]) => (
              <button
                key={k}
                onClick={() => changeTab(k)}
                aria-current={tab === k ? "page" : undefined}
                className={`shrink-0 whitespace-nowrap border-r border-[#F3EFE6]/25 px-[22px] py-[13px] text-[14px] font-medium transition-colors first:border-l focus-visible:outline ${tab === k ? "bg-[#F3EFE6] !text-black hover:!text-black" : "text-[#F3EFE6] hover:bg-[#F3EFE6]/10 hover:text-black"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-[1180px] px-8 pb-[100px] pt-[22px]">
        {tab === "overview" && (
          <>
            <Heading
              title="Overview"
              text={`The latest priorities and activity for ${profile.service_user_name}.`}
            />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <OverviewCard
                icon={CheckCircle2}
                title="Onboarding"
                value={`${completed}/${ITEMS.length} complete`}
                note={urgent ? `${urgent} urgent item(s)` : "No urgent gaps"}
                onClick={() => changeTab("onboarding")}
                danger={!!urgent}
              />
              <OverviewCard
                icon={Clock3}
                title="Support activity"
                value={
                  p.logsView ? `${logs.length} recent log(s)` : "Restricted"
                }
                note={
                  logs[0]
                    ? `Latest ${date(logs[0].session_date)}`
                    : "No recent activity"
                }
                onClick={() => changeTab("support")}
              />
              <OverviewCard
                icon={FolderOpen}
                title="Documents"
                value={`${documents.length} available`}
                note="Grouped by care area"
                onClick={() => changeTab("documents")}
              />
              <OverviewCard
                icon={ShieldAlert}
                title="Safeguarding"
                value={
                  openEpisode
                    ? "Open missing episode"
                    : `${incidents.length} recent incident(s)`
                }
                note={
                  openEpisode
                    ? `Last seen ${date(openEpisode.last_seen_at, true)}`
                    : "No active missing episode"
                }
                onClick={() => changeTab("case")}
                danger={!!openEpisode}
              />
            </div>
            {logs[0] && p.logsView && (
              <article className="mt-6 rounded-xl border bg-white p-5">
                <h3 className="font-serif text-xl">Latest support note</h3>
                <p className="text-xs text-[#777168]">
                  {date(logs[0].session_date)} ·{" "}
                  {logs[0].support_worker_name || "Staff member"}
                </p>
                <p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm">
                  {logs[0].notes || "No notes recorded."}
                </p>
              </article>
            )}
          </>
        )}
        {tab === "onboarding" &&
          (p.onboardView ? (
            <>
              {detailItem ? (
                <EvidenceLogView
                  key={detailItem.key}
                  item={detailItem}
                  entries={detailEntries}
                  total={evidenceCount}
                  page={evidencePage}
                  loading={evidenceLoading}
                  onPageChange={setEvidencePage}
                  initiallyOpen={openEntryForm}
                  canAdd={p.onboardCreate}
                  onBack={() => {
                    setDetailItem(null);
                    setOpenEntryForm(false);
                  }}
                  onSubmit={saveEvidence}
                  saving={saving}
                />
              ) : (
                <>
                  <Heading
                    title="Onboarding"
                    text={`How ${profile.service_user_name} was welcomed, told their rights and kept safe from day one — each item evidenced against the Supported Accommodation (England) Regulations 2023.`}
                  />
                  <div className="mb-5 grid gap-3 sm:grid-cols-3">
                    <SummaryCard
                      label="Completed"
                      value={completed}
                      tone="green"
                    />
                    <SummaryCard
                      label="Outstanding"
                      value={ITEMS.length - completed}
                    />
                    <SummaryCard
                      label="Urgent gaps"
                      value={urgent}
                      tone="red"
                    />
                  </div>
                  <div className="mb-5 flex flex-col gap-3 rounded-lg border border-white/20 bg-white/5 p-3 sm:flex-row">
                    <label className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
                      <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search onboarding items"
                        className="border-white/25 bg-black pl-9 text-white placeholder:text-white/50"
                      />
                    </label>
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      className="h-10 rounded-md border border-white/25 bg-black px-3 text-sm text-white"
                    >
                      <option value="all">All statuses</option>
                      <option value="completed">Completed</option>
                      <option value="missing">Outstanding</option>
                      <option value="urgent">Urgent gaps</option>
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => load()}
                      className="border-white/25 bg-transparent text-white hover:bg-white hover:text-black"
                    >
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Refresh
                    </Button>
                  </div>
                  {shown.length ? (
                    <>
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-[12px] p-[2px]">
                        {shown.map((item) => (
                          <Checklist
                            key={item.key}
                            item={item}
                            canAdd={p.onboardCreate}
                            onOpen={() => openEvidence(item)}
                            onAdd={() => openEvidence(item, true)}
                          />
                        ))}
                      </div>
                      {p.onboardExport && (
                        <button
                          onClick={exportAudit}
                          className="mx-auto mt-[88px] flex w-full max-w-[896px] cursor-pointer items-center justify-between gap-8 rounded-[8px] border-0 bg-[#2F5A4B] p-[26px_28px] text-left text-[#F3EFE6] transition-all hover:bg-[#376857] hover:ring-3 hover:ring-[#B8862B]"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block font-serif-custom text-[26px] leading-[1.1]">
                              Run onboarding audit
                            </span>
                          </span>
                          <span className="shrink-0 rounded-[4px] bg-[#F3EFE6] px-5 py-3 font-mono-custom text-[14px] font-medium tracking-wider text-[#1A1917]">
                            PDF
                          </span>
                        </button>
                      )}
                    </>
                  ) : (
                    <Empty
                      title="Nothing matches"
                      text="Try another filter or clear the search."
                    />
                  )}
                </>
              )}
            </>
          ) : (
            <Empty
              title="Onboarding access restricted"
              text="Your permissions do not allow access to onboarding evidence."
            />
          ))}
        {tab === "case" && (
          <>
            <Heading
              title="Case record"
              text="Core identity, contact, health and placement information."
              action={
                p.edit && (
                  <Button asChild>
                    <Link href={`/service-users/${id}/edit`}>
                      Edit case record
                    </Link>
                  </Button>
                )
              }
            />
            <div className="grid gap-4 lg:grid-cols-2">
              <Data
                title="Personal details"
                rows={[
                  ["Full name", profile.service_user_name],
                  ["Date of birth", date(profile.dob)],
                  ["Gender", profile.gender],
                  ["NI number", profile.ni_number],
                  ["Ethnic group", profile.ethnic_group],
                  ["Ethnic origin", profile.ethnic_origin],
                ]}
              />
              <Data
                title="Contacts"
                rows={[
                  ["Phone", profile.contact_number],
                  ["Email", profile.email],
                  ["Next of kin", profile.nok_name],
                  ["Relationship", profile.nok_relationship],
                  ["Next-of-kin phone", profile.nok_phone],
                  ["Social worker", profile.social_worker_details],
                ]}
              />
              <Data
                title="Health"
                rows={[
                  ["NHS number", profile.nhs_number],
                  ["GP", profile.gp],
                  ["Dentist", profile.dentist],
                  ["Optician", profile.optician],
                  ["Allergies", profile.allergies || "None recorded"],
                  [
                    "Medication/treatment",
                    profile.medication_treatment_details,
                  ],
                ]}
              />
              <Data
                title="Placement"
                rows={[
                  [
                    "Property",
                    property?.property_name || profile.property_name,
                  ],
                  ["Address", address],
                  ["Status", profile.status],
                  ["Personal assistant", profile.pa_name],
                  ["PA email", profile.pa_email],
                ]}
              />
            </div>
          </>
        )}
        {tab === "pathway" && (
          <>
            <Heading
              title="Pathway"
              text="Independence, education and move-on information."
            />
            <div className="grid gap-4 lg:grid-cols-2">
              <Data
                title="Education and work"
                rows={[
                  [
                    "Currently in college",
                    profile.is_in_college ? "Yes" : "No",
                  ],
                  ["College", profile.college_name],
                  [
                    "Pathway evidence",
                    `${arr(profile.education_documents).length} document(s)`,
                  ],
                ]}
              />
              <Data
                title="Independence"
                rows={[
                  [
                    "Independence passport",
                    `${arr(profile.Independence_passport).length} record(s)`,
                  ],
                  [
                    "Independence and money",
                    `${arr(profile.independence_money_documents).length} document(s)`,
                  ],
                  [
                    "Outcome evidence",
                    `${arr(profile.outcomes_documents).length} document(s)`,
                  ],
                ]}
              />
            </div>
          </>
        )}
        {tab === "support" && (
          <>
            <Heading
              title="Support log"
              text="Latest support sessions for this service user."
              action={
                p.logsCreate && (
                  <Button asChild>
                    <Link href={`/service-users/${id}/add`}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add support log
                    </Link>
                  </Button>
                )
              }
            />
            {!p.logsView ? (
              <Empty
                title="Support log access restricted"
                text="Your permissions do not allow access to support logs."
              />
            ) : logsLoading ? (
              <SupportLogSkeleton count={Math.min(supportPageSize, 5)} />
            ) : logs.length ? (
              <div className="space-y-3">
                {logs.map((log) => (
                  <article
                    key={log.id}
                    className="rounded-xl border bg-white p-4"
                  >
                    <div className="flex justify-between gap-2">
                      <div>
                        <h3 className="font-medium">
                          {log.session_type || "Support session"}
                        </h3>
                        <p className="text-xs text-[#777168]">
                          {date(log.session_date)} ·{" "}
                          {log.support_worker_name || "Staff member"}
                        </p>
                      </div>
                      {log.is_completed && (
                        <Badge className="bg-[#e7f2ed] text-[#285646]">
                          Completed
                        </Badge>
                      )}
                    </div>
                    <p className="mt-3 whitespace-pre-wrap text-sm">
                      {log.notes || "No notes recorded."}
                    </p>
                  </article>
                ))}
                <Pagination
                  page={supportPage}
                  total={supportCount}
                  pageSize={supportPageSize}
                  onChange={setSupportPage}
                  pageSizeOptions={[5, 8, 10, 20, 50]}
                  onPageSizeChange={(size) => {
                    setSupportPageSize(size);
                    setSupportPage(1);
                  }}
                />
              </div>
            ) : (
              <Empty
                title="No support logs yet"
                text="Support activity will appear here once recorded."
              />
            )}
          </>
        )}
        {tab === "support-plan" && (
          <SupportPlanTab
            youngPersonId={id}
          />
        )}
        {tab === "plans" && (
          <>
            <Heading
              title="Plans"
              text="Current support, health, safeguarding and outcome planning documents."
            />
            <div className="grid gap-4 md:grid-cols-2">
              <SupportPlanningSummary youngPersonId={id} onViewSupportPlan={() => changeTab("support-plan")} />
              {[
                ["outcomes_documents", "Outcomes"],
                ["healthwellbeing", "Health and wellbeing"],
                ["safeguarding_documents", "Safeguarding"],
              ].map(([f, l]) => (
                <DocumentGroup
                  key={f}
                  title={l}
                  docs={arr(profile[f])}
                  allowed={p.docsView}
                />
              ))}
            </div>
          </>
        )}
        {tab === "documents" && (
          <>
            <Heading
              title="Documents"
              text="Documents grouped by care area for quicker retrieval."
              action={
                p.docsCreate &&
                p.edit && (
                  <Button asChild>
                    <Link href={`/service-users/${id}/edit`}>
                      Manage documents
                    </Link>
                  </Button>
                )
              }
            />
            {!p.docsView ? (
              <Empty
                title="Document access restricted"
                text="Your permissions do not allow access to service-user documents."
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {DOCS.map(([f, l]) => (
                  <DocumentGroup
                    key={f}
                    title={l}
                    docs={arr(profile[f])}
                    allowed
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
      <MissingDialog
        open={missingOpen}
        setOpen={setMissingOpen}
        name={profile.service_user_name}
        submit={reportMissing}
        saving={saving}
      />
    </div>
  );
}

function Heading({ title, text, action }) {
  return (
    <div className="mb-[18px] flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <h2 className="font-serif-custom text-[22px] font-medium">{title}</h2>
        <p className="mt-[2px] max-w-3xl text-[13.5px] text-[#6F6C66]">
          {text}
        </p>
      </div>
      {action}
    </div>
  );
}
function Empty({ title, text }) {
  return (
    <div className="rounded-xl border border-dashed bg-white p-8 text-center">
      <FolderOpen className="mx-auto mb-2 text-[#777168]" />
      <h3 className="font-serif text-lg">{title}</h3>
      <p className="text-sm text-[#6f6b63]">{text}</p>
    </div>
  );
}
function OverviewCard({ icon: Icon, title, value, note, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className="rounded-xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#315f50] focus-visible:outline"
    >
      <Icon className={danger ? "text-[#8a2f2b]" : "text-[#315f50]"} />
      <h3 className="mt-4 text-sm text-[#777168]">{title}</h3>
      <p className="font-serif text-xl">{value}</p>
      <p
        className={`text-xs ${danger ? "font-semibold text-[#8a2f2b]" : "text-[#777168]"}`}
      >
        {note}
      </p>
    </button>
  );
}
function Data({ title, rows }) {
  return (
    <section className="rounded-xl border bg-white p-5">
      <h3 className="border-b pb-3 font-serif text-xl">{title}</h3>
      <dl>
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="grid border-b py-3 last:border-0 sm:grid-cols-[42%_1fr]"
          >
            <dt className="text-xs uppercase text-[#777168]">{k}</dt>
            <dd
              className={`text-sm ${v ? "" : "font-semibold text-[#8a2f2b]"}`}
            >
              {v || "Not recorded"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
function SummaryCard({ label, value, tone }) {
  const colour =
    tone === "red"
      ? "text-[#F2A7A2]"
      : tone === "green"
        ? "text-[#A8D5C2]"
        : "text-white";
  return (
    <div className="rounded-lg border border-white/20 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-wide text-white/65">{label}</p>
      <p className={`mt-1 font-serif-custom text-3xl ${colour}`}>{value}</p>
    </div>
  );
}
function WorkspaceSkeleton() {
  return (
    <div className="min-h-screen animate-pulse bg-black" aria-label="Loading service user">
      <div className="bg-white px-8 py-8">
        <div className="mx-auto flex max-w-[1180px] gap-6">
          <div className="h-24 w-24 rounded-lg bg-[#E7E1D5]" />
          <div className="flex-1 space-y-3 pt-2">
            <div className="h-8 w-64 rounded bg-[#E7E1D5]" />
            <div className="h-5 w-96 max-w-full rounded bg-[#EEE9DF]" />
            <div className="h-8 w-72 rounded bg-[#E7E1D5]" />
          </div>
        </div>
      </div>
      <div className="h-14 bg-[#2F5A4B]/70" />
      <div className="mx-auto grid max-w-[1180px] gap-4 px-8 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => <div key={item} className="h-36 rounded-xl bg-white/15" />)}
      </div>
    </div>
  );
}
function SupportLogSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3" aria-label="Loading support logs">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="animate-pulse rounded-xl border bg-white p-4">
          <div className="h-5 w-44 rounded bg-[#DDD8CC]" />
          <div className="mt-2 h-3 w-64 max-w-full rounded bg-[#EAE5DB]" />
          <div className="mt-5 h-4 w-full rounded bg-[#EAE5DB]" />
          <div className="mt-2 h-4 w-3/4 rounded bg-[#EAE5DB]" />
        </div>
      ))}
    </div>
  );
}
function Pagination({
  page,
  total,
  pageSize,
  onChange,
  loading = false,
  dark = false,
  pageSizeOptions,
  onPageSizeChange,
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (!total) return null;
  return (
    <nav
      aria-label="Log pagination"
      className={`mt-5 flex items-center justify-between gap-3 text-sm ${dark ? "text-white" : "text-[#1A1917]"}`}
    >
      <Button
        type="button"
        variant="outline"
        disabled={loading || page <= 1}
        onClick={() => onChange(page - 1)}
        className={
          dark
            ? "border-white/40 bg-transparent text-white hover:bg-white hover:text-black"
            : ""
        }
      >
        Previous
      </Button>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <span>Page {page} of {pages} · {total} entries</span>
        {pageSizeOptions && onPageSizeChange && (
          <label className="flex items-center gap-2">
            <span>Per page</span>
            <select
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              disabled={loading}
              className={`h-9 rounded-md border px-2 ${dark ? "border-white/40 bg-black text-white" : "border-[#DDD8CC] bg-white text-black"}`}
            >
              {pageSizeOptions.map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        )}
      </div>
      <Button
        type="button"
        variant="outline"
        disabled={loading || page >= pages}
        onClick={() => onChange(page + 1)}
        className={
          dark
            ? "border-white/40 bg-transparent text-white hover:bg-white hover:text-black"
            : ""
        }
      >
        Next
      </Button>
    </nav>
  );
}
function Checklist({ item, onOpen, onAdd, canAdd }) {
  const Icon = item.icon,
    done = item.status === "completed";
  return (
    <article
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onOpen();
      }}
      role="button"
      tabIndex={0}
      className="flex cursor-pointer flex-col overflow-hidden rounded-[8px] border border-[#DDD8CC] bg-[#FBF9F4] p-0 text-left transition-transform duration-150 hover:-translate-y-[2px] hover:border-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2F5A4B]"
    >
      <div
        className={`relative flex aspect-[3/2] w-full items-center justify-center ${done ? "bg-black text-[#F3EFE6]" : "bg-[#D08A85] text-[#F3EFE6]"}`}
      >
        <Icon className="h-1/2 w-1/2 stroke-[1.8]" />
      </div>
      <div className="flex flex-1 flex-col p-[10px_12px_12px]">
        <h4 className="font-serif-custom text-[15.5px] leading-[1.2] text-[#1A1917]">
          {item.title}
        </h4>
        <p
          className={`mt-[6px] flex items-center gap-[7px] text-[12px] ${done ? "text-[#6F6C66]" : "font-medium text-[#7A2E2A]"}`}
        >
          <i
            className={`inline-block h-[9px] w-[9px] rounded-full not-italic ${done ? "bg-black" : "bg-[#7A2E2A]"}`}
          />
          {item.evidence
            ? `Latest evidence ${date(item.evidence.occurred_at)}`
            : "No evidence recorded"}
        </p>
        {canAdd && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onAdd();
            }}
            className="mt-3 rounded border border-black px-2 py-1 text-xs font-medium text-black hover:bg-black hover:text-white"
          >
            Add evidence
          </button>
        )}
      </div>
    </article>
  );
}
function EvidenceLogView({
  item,
  entries,
  total,
  page,
  loading,
  onPageChange,
  initiallyOpen,
  canAdd,
  onBack,
  onSubmit,
  saving,
}) {
  const latest = entries[0];
  const [isFormOpen, setIsFormOpen] = useState(initiallyOpen);
  const [now] = useState(() => {
    const current = new Date();
    return new Date(current.getTime() - current.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });
  return (
    <section className="text-white">
      <button
        onClick={onBack}
        className="mb-[18px] inline-flex items-center gap-2 border-0 bg-transparent p-0 text-[13px] text-white/70 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to onboarding
      </button>
      <div className="grid grid-cols-1 items-start gap-[34px] md:grid-cols-[230px_1fr]">
        <aside className="border-l-2 border-white pl-[14px] text-white md:sticky md:top-[222px]">
          <h3 className="font-serif-custom text-[15px] font-medium">
            {item.title}
          </h3>
          <p className="mb-3 text-[12.5px] text-white/70">
            Built from the evidence log
          </p>
          <ul className="m-0 list-none p-0">
            {[
              ["Evidence recorded", entries.length > 0],
              ["Dated entry", Boolean(latest?.occurred_at)],
              ["Delivery method", Boolean(latest?.delivery_method)],
              ["Young person response", Boolean(latest?.notes)],
              ["Follow-up captured", Boolean(latest?.covered_points?.length)],
            ].map(([label, done], index) => (
              <li
                key={label}
                className={`flex items-start gap-[9px] py-2 ${index ? "border-t border-white/35" : ""} ${done ? "" : "text-[#F2A7A2]"}`}
              >
                <span
                  className={`mt-[3px] h-[14px] w-[14px] shrink-0 rounded-full border-[1.5px] ${done ? "border-white bg-white" : "border-[#F2A7A2] bg-[#F2A7A2]"}`}
                />
                <span className="text-[13px]">
                  {label}
                  <small className="block font-mono-custom text-[11.5px] text-white/65">
                    {done ? "evidenced" : "not yet evidenced"}
                  </small>
                </span>
              </li>
            ))}
          </ul>
        </aside>
        <div className="min-w-0">
          <div className="mb-[22px] flex flex-wrap items-center justify-between gap-4 rounded-[6px] border border-[#DDD8CC] bg-[#FBF9F4] p-[14px_18px] text-[#1A1917]">
            <div className="flex flex-wrap gap-[22px]">
              <div>
                <div className="text-[12px] text-[#6F6C66]">Status</div>
                <div className="text-[14px] font-medium">
                  {total ? "Evidenced" : "Missing"}
                </div>
              </div>
              <div>
                <div className="text-[12px] text-[#6F6C66]">Entries</div>
                <div className="text-[14px] font-medium">{total}</div>
              </div>
              <div>
                <div className="text-[12px] text-[#6F6C66]">Latest</div>
                <div className="text-[14px] font-medium">
                  {latest ? date(latest.occurred_at, true) : "Not recorded"}
                </div>
              </div>
            </div>
            {canAdd && (
              <Button
                onClick={() => setIsFormOpen((open) => !open)}
                className="rounded-[3px] border border-black bg-black px-[16px] py-[9px] text-[13.5px] font-medium text-[#F3EFE6] hover:bg-black/80"
              >
                Add entry
              </Button>
            )}
          </div>
          {isFormOpen && (
            <form
              onSubmit={onSubmit}
              className="mb-[26px] rounded-[6px] border border-[#DDD8CC] bg-[#FBF9F4] p-[20px_22px] text-[#1A1917]"
            >
              <h3 className="mb-[14px] font-serif-custom text-[17px] font-medium">
                New entry
              </h3>
              <div className="mb-[14px] grid grid-cols-1 gap-[14px] md:grid-cols-2">
                <Field label="Date">
                  <Input
                    name="occurred_at"
                    type="datetime-local"
                    defaultValue={now}
                    required
                    className="rounded-[3px] border-[#DDD8CC] bg-[#F3EFE6] text-[#1A1917]"
                  />
                </Field>
                <Field label="What happened">
                  <select
                    name="event_type"
                    className="h-[38px] w-full rounded-[3px] border border-[#DDD8CC] bg-[#F3EFE6] p-[8px_10px] text-[14px] text-[#1A1917]"
                  >
                    <option value="completed">Completed</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="reissued">Re-issued</option>
                    <option value="declined">Young person declined</option>
                  </select>
                </Field>
              </div>
              <fieldset className="mb-[14px]">
                <legend className="mb-[8px] text-[12.5px] text-[#1A1917]">
                  Which points did you cover?
                </legend>
                <div className="grid gap-[8px]">
                  {[
                    "Rights explained",
                    "Questions answered",
                    "Accessible format",
                    "Copy provided",
                    "Feedback recorded",
                    "Follow-up agreed",
                  ].map((point) => (
                    <label
                      key={point}
                      className="flex items-center gap-[9px] text-[13.5px] text-[#1A1917]"
                    >
                      <Checkbox name="covered_points" value={point} />
                      {point}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="mb-[14px] grid grid-cols-1 gap-[14px] md:grid-cols-2">
                <Field label="How was it delivered?">
                  <select
                    name="delivery_method"
                    className="h-[38px] w-full rounded-[3px] border border-[#DDD8CC] bg-[#F3EFE6] p-[8px_10px] text-[14px] text-[#1A1917]"
                  >
                    <option>Discussed together</option>
                    <option>Read independently</option>
                    <option>Read aloud</option>
                    <option>Interpreter</option>
                    <option>Easy-read format</option>
                  </select>
                </Field>
                <Field label="Reason if participation was declined">
                  <Input
                    name="declined_reason"
                    className="rounded-[3px] border-[#DDD8CC] bg-[#F3EFE6] text-[#1A1917]"
                  />
                </Field>
              </div>
              <Field label="Notes — what was discussed and what the young person said">
                <Textarea
                  name="notes"
                  required
                  className="min-h-[80px] rounded-[3px] border-[#DDD8CC] bg-[#F3EFE6] text-[#1A1917] placeholder:text-[#777168]"
                  placeholder="Keep it factual. What did you explain, what did they ask, what did they say?"
                />
              </Field>
              <div className="mt-[14px] flex justify-end gap-[10px]">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsFormOpen(false)}
                  className="text-black hover:bg-black/5 hover:text-black"
                >
                  Cancel
                </Button>
                <Button
                  disabled={saving}
                  className="rounded-[3px] border border-black bg-black text-[#F3EFE6] hover:bg-black/80"
                >
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save entry
                </Button>
              </div>
            </form>
          )}
          <h2 className="mb-[4px] font-serif-custom text-[19px] font-medium">
            Evidence log
          </h2>
          <p className="mb-[16px] text-[13px] text-white/70">
            Every completion, review, re-issue or declined interaction. Newest
            first.
          </p>
          {loading ? (
            <Loader2 className="my-8 h-6 w-6 animate-spin" />
          ) : !entries.length ? (
            <div className="rounded-[4px] bg-[#F3E4E2] p-[16px_14px]">
              <div className="font-serif-custom text-[17px] font-medium text-[#7A2E2A]">
                No evidence has been recorded
              </div>
              <p className="mt-1 text-[14px] text-[#1A1917]">
                Add a factual entry when this requirement is completed or
                reviewed.
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <article
                key={entry.id}
                className="grid grid-cols-1 gap-[8px] border-t border-white/40 py-[16px] text-white sm:grid-cols-[118px_1fr] sm:gap-[18px]"
              >
                <div className="font-mono-custom text-[12px] leading-[1.6] text-white/70">
                  <b className="block font-medium text-white">
                    {date(entry.occurred_at)}
                  </b>
                  {entry.event_type}
                </div>
                <div>
                  <div className="font-serif-custom text-[17px]">
                    {entry.delivery_method || "Evidence entry"}
                  </div>
                  <p className="my-[4px] whitespace-pre-wrap text-[14px]">
                    {entry.notes}
                  </p>
                  <div className="my-[6px] flex flex-wrap gap-[6px]">
                    {arr(entry.covered_points).map((point) => (
                      <span
                        key={point}
                        className="rounded-[3px] border border-white/60 px-[7px] py-[1px] text-[11.5px] text-white"
                      >
                        {point}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))
          )}
          <Pagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            onChange={onPageChange}
            loading={loading}
            dark
          />
        </div>
      </div>
    </section>
  );
}
function DocumentGroup({ title, docs, allowed }) {
  return (
    <section className="rounded-xl border bg-white p-5">
      <h3 className="font-serif text-xl">{title}</h3>
      {!allowed ? (
        <p className="mt-2 text-sm text-[#777168]">Access restricted.</p>
      ) : docs.length ? (
        <ul className="mt-3 space-y-2">
          {docs.map((doc, i) => {
            const url = doc?.url || doc?.file_url || doc?.publicUrl;
            return (
              <li
                key={doc?.path || url || i}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <span className="truncate text-sm">
                  <FileText className="mr-2 inline h-4 w-4" />
                  {doc?.name || doc?.file_name || `Document ${i + 1}`}
                </span>
                {url && (
                  <Button asChild size="sm" variant="ghost">
                    <a href={url} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-[#777168]">No documents uploaded.</p>
      )}
    </section>
  );
}
function Field({ label, children }) {
  return (
    <div>
      <Label className="mb-1 block text-[#1A1917]">{label}</Label>
      {children}
    </div>
  );
}
function EvidenceDialog({ open, setOpen, item, submit, saving }) {
  const [now] = useState(() => {
    const current = new Date();
    return new Date(current.getTime() - current.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl border border-[#DDD8CC] bg-black p-[24px_26px] text-[#F3EFE6] sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle>Add onboarding evidence</DialogTitle>
          <DialogDescription>
            {item?.title}. Record what happened and the young person’s response.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date and time">
              <Input
                name="occurred_at"
                type="datetime-local"
                defaultValue={now}
                required
              />
            </Field>
            <Field label="Event">
              <select
                name="event_type"
                className="h-10 w-full rounded-md border px-3 text-sm"
              >
                <option value="completed">Completed</option>
                <option value="reviewed">Reviewed</option>
                <option value="reissued">Re-issued</option>
                <option value="declined">Declined</option>
              </select>
            </Field>
          </div>
          <Field label="Delivery method">
            <select
              name="delivery_method"
              className="h-10 w-full rounded-md border px-3 text-sm"
            >
              <option>Discussed together</option>
              <option>Read independently</option>
              <option>Read aloud</option>
              <option>Interpreter</option>
              <option>Easy-read format</option>
            </select>
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              Evidence covered
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                "Rights explained",
                "Questions answered",
                "Accessible format",
                "Copy provided",
                "Feedback recorded",
                "Follow-up agreed",
              ].map((x) => (
                <label key={x} className="flex gap-2 text-sm">
                  <Checkbox name="covered_points" value={x} />
                  {x}
                </label>
              ))}
            </div>
          </fieldset>
          <Field label="Notes">
            <Textarea
              name="notes"
              required
              className="min-h-28"
              placeholder="What was explained, asked and said?"
            />
          </Field>
          <Field label="Reason if participation was declined">
            <Input name="declined_reason" />
          </Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button disabled={saving} className="bg-[#315f50]">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save
              evidence
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
function MissingDialog({ open, setOpen, name, submit, saving }) {
  const [now] = useState(() => {
    const current = new Date();
    return new Date(current.getTime() - current.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl border border-[#DDD8CC] bg-black p-[24px_26px] text-[#F3EFE6] sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="m-0 font-serif-custom text-[22px] font-medium text-[#7A2E2A]">
            Report {name} missing
          </DialogTitle>
          <DialogDescription className="mt-1 text-[13.5px] text-[#6F6C66]">
            This creates an auditable record. It does not contact the police or
            replace emergency procedure. If there is immediate danger, call 999
            first.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="rounded border border-[#7A2E2A] bg-[#1A1917] p-3 text-sm text-[#F3EFE6]">
            <strong>Before continuing:</strong> follow the missing-person
            protocol and current risk assessment.
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Last seen">
              <Input
                name="last_seen_at"
                type="datetime-local"
                defaultValue={now}
                required
              />
            </Field>
            <Field label="Location">
              <Input name="last_seen_location" required />
            </Field>
          </div>
          <Field label="Circumstances">
            <Textarea name="circumstances" required />
          </Field>
          <Field label="Clothing description">
            <Input name="clothing_description" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Immediate risk">
              <select
                name="immediate_risk"
                required
                className="h-10 w-full rounded-md border px-3"
              >
                <option value="">Select</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </Field>
            <Field label="Police notified?">
              <select
                name="police_notified"
                className="h-10 w-full rounded-md border px-3"
              >
                <option value="no">Not yet</option>
                <option value="yes">Yes</option>
              </select>
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Contact method">
              <select
                name="police_contact_method"
                className="h-10 w-full rounded-md border px-3"
              >
                <option value="">N/A</option>
                <option value="999">999</option>
                <option value="101">101</option>
                <option value="other">Other</option>
              </select>
            </Field>
            <Field label="CAD/log reference">
              <Input name="police_reference" />
            </Field>
          </div>
          <label className="flex gap-2 rounded border p-3 text-sm">
            <Checkbox name="protocol_checked" value="yes" />I followed the
            current missing-person protocol and risk assessment.
          </label>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button disabled={saving} className="bg-[#8a2f2b]">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create report
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
