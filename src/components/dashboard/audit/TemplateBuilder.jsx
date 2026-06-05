"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  BookOpen, 
  Layers, 
  Plus, 
  ArrowLeft, 
  FileText, 
  CheckCircle2,
  Trash2,
  Loader2
} from "lucide-react";
import { toast } from "sonner";

// Import your configured client instantiation
import { supabase } from "@/lib/supabase"; 

const GCH_FRAMEWORKS = [
  "RSH Consumer Standards 2024",
  "Supported Housing Act 2023",
  "Housing Benefit Regulations 2006",
  "Care Act 2014",
  "CQC Regulations 2014",
];

const GCH_AVAILABLE_SECTIONS = [
  {
    id: "core_housing",
    label: "Core Personal & Housing Documentation",
    desc: "Validates signed licenses, ASTs, Proof of ID, Right to Rent checks, and active Housing Benefit claims proof.",
  },
  {
    id: "support_risk",
    label: "Support & Risk Documentation",
    desc: "Enforces 3-month cycle reviews for Risk Assessments, Support Plans, and checking 2-3 hours of weekly support notes.",
  },
  {
    id: "care_doc",
    label: "Care Documentation (where applicable)",
    desc: "Monitors personal care plans, holistic needs maps, Mental Capacity Act (MCA) 2005 consent, and daily living routine metrics.",
  },
  {
    id: "suitability",
    label: "Suitability & Eligibility Assessment",
    desc: "Validates whether an analytical, non-generic Needs Assessment was fully completed prior to resident sign-up.",
  },
  {
    id: "housing_management",
    label: "Housing Management & Behaviour Recording",
    desc: "Requires formal 24-hour file logs for Anti-Social Behavior (ASB), license breaches, or property damage.",
  },
];

export default function TemplateBuilderPage() {
  const [view, setView] = useState("grid"); // "grid" | "create"
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [templates, setTemplates] = useState([]);

  const [formState, setFormState] = useState({
    name: "",
    framework: "",
    sections: [],
    questionCount: 0,
  });

  // --- READ: Fetch dynamic configuration frameworks from Supabase database array ---
  const fetchTemplates = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("compliance_templates")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTemplates(data || []);
    } catch (err) {
      toast.error(`Database synchronization failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleSectionToggle = (sectionLabel) => {
    setFormState((prev) => {
      const sections = prev.sections.includes(sectionLabel)
        ? prev.sections.filter((s) => s !== sectionLabel)
        : [...prev.sections, sectionLabel];

      return { 
        ...prev, 
        sections, 
        questionCount: sections.length * 4 
      };
    });
  };

  // --- CREATE: Write configured blueprint row object down into cloud registry ---
  const handleSaveTemplate = async (e) => {
    e.preventDefault();
    if (!formState.name || !formState.framework || formState.sections.length === 0) {
      toast.error("Please fill all required values and select at least one module module.");
      return;
    }

    setIsSubmitting(true);
    try {
      const uniqueId = `GCH-TMP-${Math.floor(1000 + Math.random() * 9000)}`;
      
      const { error } = await supabase
        .from("compliance_templates")
        .insert([{
          id: uniqueId,
          name: formState.name,
          framework: formState.framework,
          sections: formState.sections,
          question_count: formState.questionCount
        }]);

      if (error) throw error;

      toast.success(`Template blueprint "${formState.name}" committed securely.`);
      setFormState({ name: "", framework: "", sections: [], questionCount: 0 });
      setView("grid");
      fetchTemplates(); // Refresh view state array
    } catch (err) {
      toast.error(`Storage commit failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- DELETE: Purge specific blueprint layout matrix out from persistence ---
  const handleDeleteTemplate = async (id, name) => {
    try {
      const { error } = await supabase
        .from("compliance_templates")
        .delete()
        .eq("id", id);

      if (error) throw error;
      
      toast.info(`Purged template configuration for "${name}"`);
      fetchTemplates();
    } catch (err) {
      toast.error(`Failed to drop entry row: ${err.message}`);
    }
  };

  return (
    <div className="w-full space-y-6">
      
      {/* VIEW 1: PRE-BUILT COMPLIANCE GRID VIEW */}
      {view === "grid" && (
        <div className="space-y-4 animate-in fade-in-50 duration-200">
          <div className="flex items-center justify-between border-b pb-3">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-foreground">GCH Framework Blueprints</h3>
              <p className="text-xs text-muted-foreground">Select, modify, or create configuration grids matching the master policy guide.</p>
            </div>
            <Badge variant="secondary" className="font-mono text-xs gap-1 hidden sm:flex">
              <FileText className="h-3 w-3" /> GCH Audit Procedure.pdf
            </Badge>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground font-medium">Synchronizing engine metadata...</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((t) => (
                <Card key={t.id} className="p-5 shadow-card tilt-card flex flex-col justify-between group relative">
                  <div>
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-foreground" />
                        <span className="font-mono text-xs text-muted-foreground">{t.id}</span>
                      </div>
                      <Badge variant="outline" className="text-xs max-w-[140px] truncate">{t.framework}</Badge>
                    </div>
                    
                    <h4 className="font-semibold text-foreground mb-2 line-clamp-1">{t.name}</h4>
                    
                    <div className="flex flex-wrap gap-1 mb-3">
                      {t.sections?.slice(0, 2).map((s) => (
                        <span key={s} className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-foreground/5 border border-border block max-w-[180px] truncate">
                          {s}
                        </span>
                      ))}
                      {t.sections?.length > 2 && (
                        <span className="text-[10px] text-muted-foreground self-center ml-1">+{t.sections.length - 2} more</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3 mt-4 border-dashed">
                      <span className="flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" />
                        {t.question_count || t.questionCount} checkpoints
                      </span>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7 text-destructive hover:bg-destructive/10"
                        onClick={() => handleDeleteTemplate(t.id, t.name)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}

              {/* CREATE TRIGGER LINK CARD */}
              <Card 
                className="p-5 shadow-card border-dashed flex flex-col items-center justify-center text-center min-h-[180px] cursor-pointer hover:bg-muted/30 transition-all border-2"
                onClick={() => setView("create")}
              >
                <Plus className="h-7 w-7 text-muted-foreground mb-2" />
                <h4 className="font-semibold text-foreground text-sm">New Template</h4>
                <p className="text-xs text-muted-foreground mb-3">Provision structures from policy docs</p>
                <Button size="sm" type="button" variant="secondary">Create Blueprint</Button>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: FORM CONFIGURATOR WORKSPACE */}
      {view === "create" && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-3 border-b pb-3">
            <Button variant="ghost" size="icon" onClick={() => setView("grid")} className="h-8 w-8 border">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h3 className="text-lg font-bold tracking-tight text-foreground">Configure Audit Track</h3>
              <p className="text-xs text-muted-foreground">Map data validation arrays directly onto regulatory requirements.</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Control Layout Form Panel */}
            <div className="md:col-span-2">
              <Card className="p-5 shadow-card">
                <form onSubmit={handleSaveTemplate} className="space-y-5">
                  <div className="space-y-1.5">
                    <Label htmlFor="template-name">Template Name <span className="text-destructive">*</span></Label>
                    <Input
                      id="template-name"
                      placeholder="e.g., Monthly Service User Compliance Audit"
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="template-framework">Target Framework Blueprint <span className="text-destructive">*</span></Label>
                    <Select
                      value={formState.framework}
                      onValueChange={(val) => setFormState({ ...formState, framework: val })}
                      required
                    >
                      <SelectTrigger id="template-framework">
                        <SelectValue placeholder="Select reference standard" />
                      </SelectTrigger>
                      <SelectContent>
                        {GCH_FRAMEWORKS.map((f) => (
                          <SelectItem key={f} value={f}>{f}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold">Include Compliance Modules <span className="text-destructive">*</span></Label>
                    <div className="space-y-2.5 rounded-lg border p-3.5 bg-muted/5">
                      {GCH_AVAILABLE_SECTIONS.map((section) => {
                        const isChecked = formState.sections.includes(section.label);
                        return (
                          <div 
                            key={section.id} 
                            className={`flex items-start gap-3 p-2.5 rounded-md border transition-all ${
                              isChecked ? "bg-primary/5 border-primary/30" : "bg-background hover:bg-muted/20"
                            }`}
                          >
                            <input
                              type="checkbox"
                              id={`sec-${section.id}`}
                              checked={isChecked}
                              onChange={() => handleSectionToggle(section.label)}
                              className="h-4 w-4 rounded border-input text-primary focus:ring-ring mt-0.5 cursor-pointer"
                            />
                            <div className="space-y-0.5 flex-1 cursor-pointer" onClick={() => handleSectionToggle(section.label)}>
                              <Label htmlFor={`sec-${section.id}`} className="text-xs font-semibold text-foreground cursor-pointer block">
                                {section.label}
                              </Label>
                              <p className="text-[11px] text-muted-foreground leading-normal">{section.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2 border-t">
                    <Button type="button" variant="outline" onClick={() => setView("grid")}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting || !formState.name || !formState.framework || formState.sections.length === 0}>
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />}
                      Generate Blueprint
                    </Button>
                  </div>
                </form>
              </Card>
            </div>

            {/* Dynamic Live Side-Card Preview Panel */}
            <div className="space-y-3">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-1">Blueprint Registry Preview</h4>
              <Card className="p-5 shadow-card border-primary/20 bg-primary/[0.01] flex flex-col justify-between min-h-[280px]">
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <BookOpen className="h-4 w-4" />
                      <span className="font-mono text-xs">GCH-TMP-LIVE</span>
                    </div>
                    <Badge variant="outline" className="text-[10px] max-w-[140px] truncate">
                      {formState.framework || "No Target Defined"}
                    </Badge>
                  </div>

                  <h4 className="font-semibold text-foreground mb-3 text-sm break-words">
                    {formState.name || "Untitled Reference Record"}
                  </h4>

                  <div className="space-y-1.5">
                    {formState.sections.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic p-3 border border-dashed rounded text-center bg-background">
                        No active metrics checked.
                      </p>
                    ) : (
                      formState.sections.map((sec) => (
                        <div key={sec} className="flex items-center gap-2 text-[11px] text-foreground bg-background p-1.5 border rounded-md shadow-sm">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600 shrink-0" />
                          <span className="truncate">{sec}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="border-t pt-3 border-dashed mt-4">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Layers className="h-3.5 w-3.5" />{formState.questionCount} Criteria KPIs</span>
                    <span>v2026.1</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}