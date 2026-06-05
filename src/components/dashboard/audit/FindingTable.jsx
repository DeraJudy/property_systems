"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Loader2, Edit2, Trash2, MoreVertical } from "lucide-react";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

  // Modals Visibility State
  const [newFindingOpen, setNewFindingOpen] = useState(false);
  const [editFindingOpen, setEditFindingOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Progress/Loading Indicators
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dbFindings, setDbFindings] = useState([]);
  const [isLoadingFindings, setIsLoadingFindings] = useState(false);
  const [availableAudits, setAvailableAudits] = useState([]);
  const [profilesList, setProfilesList] = useState([]);

  // Active targeted row for Edit/Delete actions
  const [selectedFinding, setSelectedFinding] = useState(null);

  // Form State Architecture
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
    status: "Open",
  });

  // Fetch live findings directly from the database table
  const fetchFindingsFromDb = async () => {
    setIsLoadingFindings(true);
    try {
      const { data, error } = await supabase
        .from("audit_findings")
        .select(
          `
          id, number, title, description, root_cause, risk_rating, due_date, status, department, owner_id, owner_name, audit_id,
          scheduled_audits ( name )
        `,
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      const normalized = (data || []).map((f) => ({
        id: f.id,
        number: f.number,
        title: f.title,
        description: f.description || "",
        rootCause: f.root_cause || "",
        audit: f.scheduled_audits ? f.scheduled_audits.name : "Unlinked Audit",
        auditId: f.audit_id,
        owner: f.owner_name || "Unassigned",
        ownerId: f.owner_id || "",
        risk: f.risk_rating,
        dueDate: f.due_date || "",
        status: f.status,
        department: f.department || "",
      }));
      setDbFindings(normalized);
    } catch (err) {
      console.error("Error retrieving findings list:", err.message);
    } finally {
      setIsLoadingFindings(false);
    }
  };

  const fetchFormDependencies = async () => {
    try {
      const { data: auditsData } = await supabase
        .from("scheduled_audits")
        .select("id, name")
        .order("created_at", { ascending: false });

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
        department: selected.role
          ? selected.role.toUpperCase().replace("_", " ")
          : prev.department,
      }));
    } else {
      setFormData((prev) => ({ ...prev, ownerId: "", ownerName: "" }));
    }
  };

  // Open Edit Dialog and seed the selected finding values into local fields
  const openEditModal = (finding) => {
    setSelectedFinding(finding);
    setFormData({
      title: finding.title,
      description: finding.description,
      rootCause: finding.rootCause,
      riskRating: finding.risk,
      dueDate: finding.dueDate,
      department: finding.department,
      ownerId: finding.ownerId,
      ownerName: finding.owner,
      auditId: finding.auditId,
      auditName: finding.audit,
      status: finding.status,
    });
    setEditFindingOpen(true);
  };

  // Open Delete Confirmation Dialog
  const openDeleteModal = (finding) => {
    setSelectedFinding(finding);
    setDeleteConfirmOpen(true);
  };

  // CREATE Action
  const handleCreateFinding = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.auditId) {
      toast.error(
        "Please specify a finding title and select a parent audit timeline.",
      );
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("audit_findings").insert([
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
        },
      ]);

      if (error) throw error;
      toast.success("Finding successfully committed to audit trail!");
      setNewFindingOpen(false);
      resetForm();
      fetchFindingsFromDb();
    } catch (err) {
      toast.error(`Write operation failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // UPDATE Action inside FindingTable.jsx
  const handleUpdateFinding = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.auditId) {
      toast.error("Title and Linked Audit fields cannot be empty.");
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from("audit_findings")
        .update({
          title: formData.title,
          description: formData.description || null,
          root_cause: formData.rootCause || null,
          risk_rating: formData.riskRating,
          due_date: formData.dueDate || null,
          department: formData.department || null,
          owner_id:
            formData.ownerId === "unassigned" ? null : formData.ownerId || null,
          owner_name:
            formData.ownerId === "unassigned"
              ? "Unassigned"
              : formData.ownerName || null,
          audit_id: formData.auditId,
          status: formData.status,
        })
        .eq("id", selectedFinding.id); // Securely targets the primary key ID

      if (error) throw error;
      toast.success("Finding details modified successfully!");
      setEditFindingOpen(false);
      resetForm();
      fetchFindingsFromDb();
    } catch (err) {
      toast.error(`Update failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // DELETE Action
  const handleDeleteFinding = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from("audit_findings")
        .delete()
        .eq("id", selectedFinding.id);

      if (error) throw error;
      toast.success(`Finding ${selectedFinding.number} deleted successfully.`);
      setDeleteConfirmOpen(false);
      setSelectedFinding(null);
      fetchFindingsFromDb();
    } catch (err) {
      toast.error(`Deletion failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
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
      status: "Open",
    });
    setSelectedFinding(null);
  };

  const filteredFindings = dbFindings.filter((f) => {
    const term = query.toLowerCase();
    return (
      f.title?.toLowerCase().includes(term) ||
      f.number?.toLowerCase().includes(term) ||
      f.audit?.toLowerCase().includes(term) ||
      f.owner?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        {/* RAISE FINDING MODAL */}
        <Dialog
          open={newFindingOpen}
          onOpenChange={(open) => {
            setNewFindingOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <Plus className="h-4 w-4" /> Raise Finding
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto pr-6">
  <DialogHeader>
    <DialogTitle>Raise New Finding</DialogTitle>
  </DialogHeader>
  <form onSubmit={handleCreateFinding} className="space-y-4">
    <div className="space-y-1.5">
      <Label htmlFor="finding-audit">
        Link Parent Audit <span className="text-destructive">*</span>
      </Label>
      <Select
        onValueChange={handleAuditChange}
        value={formData.auditId}
      >
        <SelectTrigger id="finding-audit">
          <SelectValue placeholder="Select parent audit block" />
        </SelectTrigger>
        <SelectContent>
          {availableAudits.map((audit) => (
            <SelectItem key={audit.id} value={audit.id}>
              {audit.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>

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

    <div className="space-y-1.5">
      <Label htmlFor="finding-desc">Description</Label>
      <Textarea
        id="finding-desc"
        rows={2}
        placeholder="Context or evidence observed..."
        value={formData.description}
        onChange={(e) =>
          handleInputChange("description", e.target.value)
        }
      />
    </div>

    <div className="space-y-1.5">
      <Label htmlFor="finding-cause">Root Cause</Label>
      <Textarea
        id="finding-cause"
        rows={1.5}
        placeholder="Identified failure reason..."
        value={formData.rootCause}
        onChange={(e) =>
          handleInputChange("rootCause", e.target.value)
        }
      />
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <Label htmlFor="finding-risk">Risk Rating</Label>
        <Select
          value={formData.riskRating}
          onValueChange={(val) =>
            handleInputChange("riskRating", val)
          }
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
          onChange={(e) =>
            handleInputChange("dueDate", e.target.value)
          }
        />
      </div>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <Label htmlFor="finding-owner">Owner Assignment</Label>
        <Select
          onValueChange={handleOwnerChange}
          value={formData.ownerId}
        >
          <SelectTrigger id="finding-owner">
            <SelectValue placeholder="Assign accountability" />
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
          placeholder="Auto-derived or manually enter"
          value={formData.department}
          onChange={(e) =>
            handleInputChange("department", e.target.value)
          }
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
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          "Raise"
        )}
      </Button>
    </DialogFooter>
  </form>
</DialogContent>
        </Dialog>
      </div>

      {/* EDIT FINDING MODAL */}
      <Dialog
        open={editFindingOpen}
        onOpenChange={(open) => {
          setEditFindingOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto pr-6">
          <DialogHeader>
            <DialogTitle>Edit Finding: {selectedFinding?.number}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateFinding} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edit-finding-audit">
                Link Parent Audit <span className="text-destructive">*</span>
              </Label>
              <Select
                onValueChange={handleAuditChange}
                value={formData.auditId}
              >
                <SelectTrigger id="edit-finding-audit">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableAudits.map((audit) => (
                    <SelectItem key={audit.id} value={audit.id}>
                      {audit.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-finding-title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="edit-finding-title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-finding-desc">Description</Label>
              <Textarea
                id="edit-finding-desc"
                rows={2}
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-finding-cause">Root Cause</Label>
              <Textarea
                id="edit-finding-cause"
                rows={1.5}
                value={formData.rootCause}
                onChange={(e) => handleInputChange("rootCause", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-finding-risk">Risk Rating</Label>
                <Select
                  value={formData.riskRating}
                  onValueChange={(val) => handleInputChange("riskRating", val)}
                >
                  <SelectTrigger id="edit-finding-risk">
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
              <div className="space-y-1.5 col-span-2">
                <Label htmlFor="edit-finding-status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(val) => handleInputChange("status", val)}
                >
                  <SelectTrigger id="edit-finding-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Open",
                      "Assigned",
                      "In Progress",
                      "Awaiting Review",
                      "Closed",
                    ].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="edit-finding-due">Due Date</Label>
                <Input
                  id="edit-finding-due"
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => handleInputChange("dueDate", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-finding-dept">Department</Label>
                <Input
                  id="edit-finding-dept"
                  value={formData.department}
                  onChange={(e) =>
                    handleInputChange("department", e.target.value)
                  }
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-finding-owner">Owner Assignment</Label>
              <Select
                onValueChange={handleOwnerChange}
                value={formData.ownerId}
              >
                <SelectTrigger id="edit-finding-owner">
                  <SelectValue placeholder="Assign accountability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">
                    Unassigned / Clear Owner
                  </SelectItem>
                  {profilesList.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditFindingOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Save Changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Finding</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              <strong>{selectedFinding?.number}</strong>? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDeleteFinding}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
              <TableHead className="w-12 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingFindings ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center py-6 text-muted-foreground"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-foreground" />
                    Loading synchronized tracking streams...
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredFindings.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center py-6 text-muted-foreground"
                >
                  No findings found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              filteredFindings.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-mono text-xs">
                    {f.number}
                  </TableCell>
                  <TableCell className="font-medium">{f.title}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {f.audit}
                  </TableCell>
                  <TableCell className="text-sm">{f.owner}</TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${riskColor[f.risk]}`}
                    >
                      {f.risk}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {f.dueDate || "N/A"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-0.5 text-xs rounded-full ${findingStatusColor[f.status]}`}
                    >
                      {f.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => openEditModal(f)}
                          className="gap-2 cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" /> Edit Details
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => openDeleteModal(f)}
                          className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete Finding
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
