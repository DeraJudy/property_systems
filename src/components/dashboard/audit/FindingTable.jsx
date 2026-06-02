"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Loader2 } from "lucide-react";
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
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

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

export default function FindingsTable({ query = "" }) {
  const supabase = createClient();
  const [newFindingOpen, setNewFindingOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Real-time fetched layout states
  const [dbFindings, setDbFindings] = useState([]);
  const [isLoadingFindings, setIsLoadingFindings] = useState(false);
  const [availableAudits, setAvailableAudits] = useState([]);
  const [profilesList, setProfilesList] = useState([]);

  // Form states tracking values locally
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    rootCause: "",
    riskRating: "Medium",
    dueDate: "",
    department: "",
    ownerId: "",
    ownerName: "",
    auditId: "",
    auditName: "",
  });

  // 1. Fetch live findings directly from the database table
  const fetchFindingsFromDb = async () => {
    setIsLoadingFindings(true);
    try {
      const { data, error } = await supabase
        .from("audit_findings")
        .select(`
          id, number, title, risk_rating, due_date, status, department, owner_name,
          scheduled_audits ( name )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      // Map table outputs uniformly
      const normalized = (data || []).map(f => ({
        id: f.id,
        number: f.number,
        title: f.title,
        audit: f.scheduled_audits ? f.scheduled_audits.name : "Unlinked Audit",
        owner: f.owner_name || "Unassigned",
        risk: f.risk_rating,
        dueDate: f.due_date || "N/A",
        status: f.status
      }));
      setDbFindings(normalized);
    } catch (err) {
      console.error("Error retrieving findings list:", err.message);
    } finally {
      setIsLoadingFindings(false);
    }
  };

  // 2. Fetch dependencies to populate the selectors
  const fetchFormDependencies = async () => {
    try {
      // Get parent audits
      const { data: auditsData } = await supabase
        .from("scheduled_audits")
        .select("id, name")
        .order("created_at", { ascending: false });
      
      // Get system profiles for assignment tracks
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .order("full_name", { ascending: true });

      setAvailableAudits(auditsData || []);
      setProfilesList(profilesData || []);
    } catch (err) {
      console.error("Error setting form dropdown states:", err.message);
    }
  };

  useEffect(() => {
    fetchFindingsFromDb();
    fetchFormDependencies();

    // Listen for custom dispatch hooks if parent tabs request silent refresh routines
    const handleRefresh = () => fetchFindingsFromDb();
    window.addEventListener("refresh-findings-list", handleRefresh);
    return () => window.removeEventListener("refresh-findings-list", handleRefresh);
  }, []);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAuditChange = (auditId) => {
    const selected = availableAudits.find((a) => a.id === auditId);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        auditId: selected.id,
        auditName: selected.name,
      }));
    }
  };

  const handleOwnerChange = (profileId) => {
    const selected = profilesList.find((p) => p.id === profileId);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        ownerId: selected.id,
        ownerName: selected.full_name,
        // Auto-derive department mapping values directly from assigned RBAC roles safely
        department: selected.role ? selected.role.toUpperCase().replace("_", " ") : prev.department,
      }));
    }
  };

  // Filter findings based on text queries matching database rows
  const filteredFindings = dbFindings.filter((f) => {
    const term = query.toLowerCase();
    return (
      f.title?.toLowerCase().includes(term) ||
      f.number?.toLowerCase().includes(term) ||
      f.audit?.toLowerCase().includes(term) ||
      f.owner?.toLowerCase().includes(term)
    );
  });

  // 3. Write data to Supabase
  const handleCreateFinding = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.auditId) {
      toast.error("Please specify a finding title and select a parent audit timeline.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from("audit_findings")
        .insert([
          {
            title: formData.title,
            description: formData.description || null,
            root_cause: formData.rootCause || null,
            risk_rating: formData.riskRating,
            due_date: formData.dueDate || null,
            department: formData.department || null,
            owner_id: formData.ownerId || null,
            owner_name: formData.ownerName || null,
            audit_id: formData.auditId,
            status: formData.ownerId ? "Assigned" : "Open",
          }
        ]);

      if (error) throw error;

      toast.success(`Finding successfully committed to audit trail!`);
      setNewFindingOpen(false);
      
      // Clear values safely
      setFormData({
        title: "",
        description: "",
        rootCause: "",
        riskRating: "Medium",
        dueDate: "",
        department: "",
        ownerId: "",
        ownerName: "",
        auditId: "",
        auditName: "",
      });

      // Update layout values immediately
      fetchFindingsFromDb();
    } catch (err) {
      console.error("Database Save Execution Error:", err.message);
      toast.error(`Write operation failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={newFindingOpen} onOpenChange={setNewFindingOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> Raise Finding
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Raise New Finding</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateFinding} className="space-y-4">
              {/* Linked Audit Element block */}
              <div className="space-y-1.5">
                <Label htmlFor="finding-audit">
                  Link Parent Audit <span className="text-destructive">*</span>
                </Label>
                <Select onValueChange={handleAuditChange} value={formData.auditId}>
                  <SelectTrigger id="finding-audit">
                    <SelectValue placeholder="Select specific operational audit block" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableAudits.length === 0 ? (
                      <SelectItem value="none" disabled>No active audits found</SelectItem>
                    ) : (
                      availableAudits.map((audit) => (
                        <SelectItem key={audit.id} value={audit.id}>
                          {audit.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Title Section */}
              <div className="space-y-1.5">
                <Label htmlFor="finding-title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="finding-title"
                  placeholder="Short descriptive finding title"
                  value={formData.title}
                  onChange={(e) => handleInputChange("title", e.target.value)}
                  required
                />
              </div>

              {/* Description Wrapper */}
              <div className="space-y-1.5">
                <Label htmlFor="finding-desc">Description</Label>
                <Textarea
                  id="finding-desc"
                  rows={2}
                  placeholder="Provide context or evidence observed..."
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                />
              </div>

              {/* Root Cause Layout block */}
              <div className="space-y-1.5">
                <Label htmlFor="finding-cause">Root Cause</Label>
                <Textarea
                  id="finding-cause"
                  rows={1.5}
                  placeholder="Identified process failure reason..."
                  value={formData.rootCause}
                  onChange={(e) => handleInputChange("rootCause", e.target.value)}
                />
              </div>

              {/* Risk Rating and Due Date Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="finding-risk">Risk Rating</Label>
                  <Select
                    value={formData.riskRating}
                    onValueChange={(val) => handleInputChange("riskRating", val)}
                  >
                    <SelectTrigger id="finding-risk">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {["Low", "Medium", "High", "Critical"].map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="finding-due">Due Date</Label>
                  <Input
                    id="finding-due"
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => handleInputChange("dueDate", e.target.value)}
                  />
                </div>
              </div>

              {/* Owner Assignment and Department Mapping Rows */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="finding-owner">Owner Assignment</Label>
                  <Select onValueChange={handleOwnerChange} value={formData.ownerId}>
                    <SelectTrigger id="finding-owner">
                      <SelectValue placeholder="Assign profile accountability" />
                    </SelectTrigger>
                    <SelectContent>
                      {profilesList.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.full_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="finding-dept">Department</Label>
                  <Input
                    id="finding-dept"
                    placeholder="Auto-derived via account metadata"
                    value={formData.department}
                    onChange={(e) => handleInputChange("department", e.target.value)}
                  />
                </div>
              </div>

              <DialogFooter className="pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setNewFindingOpen(false)}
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
                    "Raise"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="shadow-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Number</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Audit</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Risk</TableHead>
              <TableHead>Due</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingFindings ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-foreground" />
                    Loading synchronized tracking streams...
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredFindings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                  No findings found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              filteredFindings.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-mono text-xs">{f.number}</TableCell>
                  <TableCell className="font-medium">{f.title}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {f.audit}
                  </TableCell>
                  <TableCell className="text-sm">{f.owner}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${riskColor[f.risk]}`}>
                      {f.risk}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">{f.dueDate}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${findingStatusColor[f.status]}`}>
                      {f.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}