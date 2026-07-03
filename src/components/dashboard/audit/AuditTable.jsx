"use client";

import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

const auditStatusColor = {
  Draft: "bg-muted text-muted-foreground",
  "In Progress": "bg-primary/15 text-primary border border-primary/30",
  Review: "bg-warning/15 text-warning-foreground border border-warning/30",
  Completed: "bg-success/15 text-success border border-success/30",
  Archived: "bg-muted text-muted-foreground",
};

export default function AuditTable({ query = "" }) {
  const supabase = createClient();
  const [dbAudits, setDbAudits] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [isLoadingAudits, setIsLoadingAudits] = useState(true);

  const [dbTemplates, setDbTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);

  // Fetch audits directly from the database table
  const fetchAudits = async () => {
    setIsLoadingAudits(true);
    try {
      const { data, error } = await supabase
        .from("scheduled_audits")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDbAudits(data || []);
    } catch (error) {
      console.error("Error fetching audits inside sub-table:", error.message);
      toast.error("Failed to load live audits list");
    } finally {
      setIsLoadingAudits(false);
    }
  };

  useEffect(() => {
    fetchAudits();

    // Listen for custom refresh events if an entry gets added externally
    const handleRefresh = () => fetchAudits();
    window.addEventListener("refresh-audits-list", handleRefresh);
    return () =>
      window.removeEventListener("refresh-audits-list", handleRefresh);
  }, []);

  // Compute filters seamlessly based on user selections
  const dynamicFilteredAudits = useMemo(() => {
    return dbAudits.filter((a) => {
      const matchesSearch =
        !query ||
        a.name?.toLowerCase().includes(query.toLowerCase()) ||
        a.client?.toLowerCase().includes(query.toLowerCase()) ||
        a.auditor_name?.toLowerCase().includes(query.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        a.status?.toLowerCase() === statusFilter.toLowerCase() ||
        (statusFilter === "progress" && a.status === "In Progress");

      return matchesSearch && matchesStatus;
    });
  }, [dbAudits, query, statusFilter]);

  return (
    <Card className="shadow-card overflow-hidden">
  {/* Responsive Header Wrapper */}
  <div className="p-4 border-b border-border flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h3 className="font-semibold text-foreground">All Audits</h3>
      <p className="text-xs text-muted-foreground">
        {isLoadingAudits
          ? "Loading records..."
          : `${dynamicFilteredAudits.length} database audits`}
      </p>
    </div>
    <div className="flex w-full sm:w-auto gap-2">
      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="w-full sm:w-36 h-9">
          <SelectValue placeholder="All Statuses" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="draft">Draft</SelectItem>
          <SelectItem value="progress">In Progress</SelectItem>
          <SelectItem value="review">Review</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>

  {/* LOADING STATE */}
  {isLoadingAudits && (
    <div className="text-center py-12 text-muted-foreground">
      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
      Syncing live data lists...
    </div>
  )}

  {/* EMPTY STATE */}
  {!isLoadingAudits && dynamicFilteredAudits.length === 0 && (
    <div className="text-center py-12 text-muted-foreground text-sm px-4">
      No scheduled audits found matching search criteria.
    </div>
  )}

  {!isLoadingAudits && dynamicFilteredAudits.length > 0 && (
    <>
      {/* 1. MOBILE RESPONSIVE CARD VIEW (Visible below 'md' breakpoint) */}
      <div className="grid grid-cols-1 divide-y divide-border md:hidden">
        {dynamicFilteredAudits.map((a) => (
          <div 
            key={a.id} 
            className="p-4 hover:bg-muted/30 transition-colors cursor-pointer space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="font-medium text-sm text-foreground">{a.name}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Client: <span className="text-foreground">{a.client || "—"}</span> 
                  {a.department && ` · ${a.department}`}
                </p>
              </div>
              <span className={`px-2 py-0.5 text-[11px] font-medium rounded-full shrink-0 ${auditStatusColor[a.status] || "bg-muted"}`}>
                {a.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs pt-1 border-t border-border/50 text-muted-foreground">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-muted-foreground/70">Auditor</span>
                <span className="text-foreground font-medium">{a.auditor_name || "Unassigned"}</span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] uppercase tracking-wider text-muted-foreground/70">Score</span>
                <span className="text-foreground font-semibold">{a.score && a.score > 0 ? `${a.score}%` : "—"}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-muted-foreground/70">Due Date</span>
                <span className="text-foreground">{a.due_date ? new Date(a.due_date).toLocaleDateString() : "—"}</span>
              </div>
              <div className="text-right self-end">
                <Badge variant="secondary" className="font-normal text-[10px] py-0 px-1.5">
                  {a.frequency}
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 2. DESKTOP TABLE VIEW (Hidden below 'md' breakpoint) */}
      <div className="hidden md:block w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-25">Date</TableHead>
              <TableHead className="min-w-45">Audit</TableHead>
              <TableHead className="min-w-37.5">Client / Dept</TableHead>
              <TableHead className="min-w-30">Auditor</TableHead>
              <TableHead className="w-25">Due</TableHead>
              <TableHead className="w-25">Frequency</TableHead>
              <TableHead className="w-25">Status</TableHead>
              <TableHead className="text-right w-20">Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dynamicFilteredAudits.map((a) => (
              <TableRow
                key={a.id}
                className="cursor-pointer hover:bg-muted/40 transition-colors"
              >
                <TableCell className="text-sm whitespace-nowrap">
                  {a.created_at ? new Date(a.created_at).toLocaleDateString() : "—"}
                </TableCell>
                <TableCell className="font-medium">
                  {a.name}
                </TableCell>
                <TableCell className="text-sm">
                  <div className="font-medium text-foreground">{a.client || "—"}</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {a.department || "—"}
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  {a.auditor_name || "Unassigned"}
                </TableCell>
                <TableCell className="text-sm whitespace-nowrap">
                  {a.due_date ? new Date(a.due_date).toLocaleDateString() : "—"}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="font-normal whitespace-nowrap">
                    {a.frequency}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className={`px-2 py-0.5 text-xs rounded-full whitespace-nowrap ${auditStatusColor[a.status] || "bg-muted"}`}>
                    {a.status}
                  </span>
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {a.score && a.score > 0 ? `${a.score}%` : "—"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  )}
</Card>
  );
}
