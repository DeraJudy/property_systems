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
    <Card className="shadow-card">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-foreground">All Audits</h3>
          <p className="text-xs text-muted-foreground">
            {isLoadingAudits
              ? "Loading records..."
              : `${dynamicFilteredAudits.length} database audits`}
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36 h-9">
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Audit</TableHead>
            <TableHead>Client / Dept</TableHead>
            <TableHead>Auditor</TableHead>
            <TableHead>Due</TableHead>
            <TableHead>Frequency</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Score</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoadingAudits ? (
            <TableRow>
              <TableCell
                colSpan={8}
                className="text-center py-8 text-muted-foreground"
              >
                <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                Syncing live data lists...
              </TableCell>
            </TableRow>
          ) : dynamicFilteredAudits.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={8}
                className="text-center py-8 text-muted-foreground"
              >
                No scheduled audits found inside table matching search criteria.
              </TableCell>
            </TableRow>
          ) : (
            dynamicFilteredAudits.map((a) => (
              <TableRow
                key={a.id}
                className="cursor-pointer hover:bg-muted/40 transition-colors"
              >
                <TableCell className="text-sm">
                  {a.created_at
                    ? new Date(a.created_at).toLocaleDateString()
                    : "—"}
                </TableCell>
                <TableCell className="font-medium">{a.name}</TableCell>
                <TableCell className="text-sm">
                  <div>{a.client || "—"}</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {a.department || "—"}
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  {a.auditor_name || "Unassigned"}
                </TableCell>
                <TableCell className="text-sm">
                  {a.due_date ? new Date(a.due_date).toLocaleDateString() : "—"}
                </TableCell>
                <TableCell className="text-xs">
                  <Badge variant="secondary" className="font-normal">
                    {a.frequency}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full ${
                      auditStatusColor[a.status] || "bg-muted"
                    }`}
                  >
                    {a.status}
                  </span>
                </TableCell>
                <TableCell className="text-right font-semibold">
                  {a.score && a.score > 0 ? `${a.score}%` : "—"}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Card>
  );
}
