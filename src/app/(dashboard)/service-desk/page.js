"use client";

import React, { useMemo, useState, useEffect } from "react";
import PageBanner from "@/components/dashboard/PageBanner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { motion } from "framer-motion";
import {
  Headphones, Plus, Search, Filter, Clock, AlertTriangle, CheckCircle2, User2,
  Flame, CalendarClock, Paperclip, MessageSquarePlus, History, Building2, UserCircle, Send, X, Loader2
} from "lucide-react";
import { toast } from "sonner";
import {
  initialTasks, staffOptions, propertyOptions, serviceUserOptions, currentUser, priorityRank,
} from "@/components/ServiceDeskData";

// Assuming supabase client is exported from your utils/libs directory
import { supabase } from "@/lib/supabase"; 

const container = { hidden: {}, show: { transition: { staggerChildren: 0.04 } } };
const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

const priorityStyle = {
  Low: "bg-muted text-muted-foreground border-border",
  Medium: "bg-info/10 text-info border-info/20",
  High: "bg-warning/10 text-warning border-warning/20",
  Urgent: "bg-destructive/15 text-destructive border-destructive/30",
};

const statusStyle = {
  New: "bg-info/10 text-info border-info/20",
  "In Progress": "bg-warning/10 text-warning border-warning/20",
  "Waiting for Information": "bg-accent text-accent-foreground border-accent",
  Completed: "bg-primary/10 text-primary border-primary/20",
  Cancelled: "bg-muted text-muted-foreground border-border",
};

const isOverdue = (t) =>
  t.status !== "Completed" && t.status !== "Cancelled" && new Date(t.dueDate) < new Date(new Date().toDateString());

const KpiCard = ({ icon: Icon, label, value, hint, accent }) => (
  <motion.div variants={item}>
    <Card className="tilt-card relative overflow-hidden p-5 shadow-card">
      <div className="absolute -top-8 -right-8 h-24 w-24 rounded-full opacity-20 blur-2xl" style={{ background: accent }} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-bold text-foreground">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className="rounded-xl bg-foreground/5 p-2.5">
          <Icon className="h-5 w-5 text-foreground" />
        </div>
      </div>
    </Card>
  </motion.div>
);

const NewTaskDialog = ({ onCreate, userRole }) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", assignedTo: "", priority: "Medium",
    dueDate: "", expectedOutcome: "", relatedProperty: "", relatedServiceUser: "",
  });

  // Strict role guard for displaying this dialog's entry trigger
  const canCreateTask = userRole === "admin" || userRole === "cys_admin";
  if (!canCreateTask) return null;

  const submit = () => {
    if (!form.title.trim()) { toast.error("Task title is required"); return; }
    if (!form.assignedTo) { toast.error("Please assign the task to a staff member"); return; }
    if (!form.dueDate) { toast.error("Please set a due date"); return; }
    const now = new Date();
    const stamp = now.toISOString().slice(0, 10) + " " + now.toTimeString().slice(0, 5);
    const ref = "SD-" + Math.floor(1100 + Math.random() * 800);
    const task = {
      id: "t-" + Date.now(),
      ref,
      title: form.title.trim(),
      description: form.description,
      assignedTo: form.assignedTo,
      createdBy: currentUser,
      priority: form.priority,
      status: "New",
      createdAt: now.toISOString().slice(0, 10),
      dueDate: form.dueDate,
      expectedOutcome: form.expectedOutcome,
      relatedProperty: form.relatedProperty || undefined,
      relatedServiceUser: form.relatedServiceUser || undefined,
      attachments: [],
      comments: [],
      activity: [
        { id: "v1", type: "created", by: currentUser, at: stamp, detail: "Task created" },
        { id: "v2", type: "assigned", by: currentUser, at: stamp, detail: `Assigned to ${form.assignedTo}` },
      ],
    };
    onCreate(task);
    toast.success(`${ref} created — ${form.assignedTo} notified by email & SMS`);
    setOpen(false);
    setForm({ title: "", description: "", assignedTo: "", priority: "Medium", dueDate: "", expectedOutcome: "", relatedProperty: "", relatedServiceUser: "" });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="mr-2 h-4 w-4" />New Task</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Service Desk Task</DialogTitle>
          <DialogDescription>Assign work to a colleague. They will be notified by email and SMS instantly.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div>
            <Label>Task title *</Label>
            <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Replace boiler thermostat — 12 Oak Avenue" />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="What needs to be done?" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Assigned to *</Label>
              <Select value={form.assignedTo} onValueChange={(v) => setForm({ ...form, assignedTo: v })}>
                <SelectTrigger><SelectValue placeholder="Select staff" /></SelectTrigger>
                <SelectContent>{staffOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["Low", "Medium", "High", "Urgent"].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Due date *</Label>
              <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div>
              <Label>Expected outcome</Label>
              <Input value={form.expectedOutcome} onChange={(e) => setForm({ ...form, expectedOutcome: e.target.value })} placeholder="How will we know it's done?" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Related property (optional)</Label>
              <Select value={form.relatedProperty} onValueChange={(v) => setForm({ ...form, relatedProperty: v })}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>{propertyOptions.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Related service user (optional)</Label>
              <Select value={form.relatedServiceUser} onValueChange={(v) => setForm({ ...form, relatedServiceUser: v })}>
                <SelectTrigger><SelectValue placeholder="None" /></SelectTrigger>
                <SelectContent>{serviceUserOptions.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Attachments (optional)</Label>
            <Input type="file" multiple />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit}>Create & Notify</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const TaskDetail = ({ task, open, onOpenChange, onUpdate }) => {
  const [note, setNote] = useState("");
  if (!task) return null;

  const stamp = () => {
    const d = new Date();
    return d.toISOString().slice(0, 10) + " " + d.toTimeString().slice(0, 5);
  };

  const setStatus = (s) => {
    const updated = {
      ...task,
      status: s,
      activity: [
        ...task.activity,
        { id: "v" + Date.now(), type: s === "Completed" ? "completed" : "status", by: currentUser, at: stamp(), detail: `Status changed to ${s}` },
      ],
    };
    onUpdate(updated);
    toast.success(`Status updated to ${s}`);
  };

  const setAssignee = (a) => {
    const updated = {
      ...task, assignedTo: a,
      activity: [...task.activity, { id: "v" + Date.now(), type: "reassigned", by: currentUser, at: stamp(), detail: `Reassigned to ${a}` }],
    };
    onUpdate(updated);
    toast.success(`Reassigned to ${a} — notification sent`);
  };

  const addNote = () => {
    if (!note.trim()) return;
    const updated = {
      ...task,
      comments: [...task.comments, { id: "c" + Date.now(), author: currentUser, body: note.trim(), at: stamp() }],
      activity: [...task.activity, { id: "v" + Date.now(), type: "note", by: currentUser, at: stamp(), detail: "Added a note" }],
    };
    onUpdate(updated);
    setNote("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">{task.ref}</span>
                <span>·</span>
                <span>Created {task.createdAt} by {task.createdBy}</span>
              </div>
              <DialogTitle className="mt-1 text-xl">{task.title}</DialogTitle>
            </div>
            <div className="flex gap-2">
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${priorityStyle[task.priority]}`}>{task.priority}</span>
              <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle[task.status]}`}>{task.status}</span>
            </div>
          </div>
        </DialogHeader>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4">
            <Card className="p-4 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Description</p>
              <p className="mt-2 text-sm text-foreground/90">{task.description || "—"}</p>
              {task.expectedOutcome && (
                <>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Expected outcome</p>
                  <p className="mt-2 text-sm text-foreground/90">{task.expectedOutcome}</p>
                </>
              )}
            </Card>

            <Card className="p-4 shadow-card">
              <div className="mb-2 flex items-center gap-2">
                <MessageSquarePlus className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notes & comments</p>
              </div>
              <div className="space-y-3">
                {task.comments.length === 0 && <p className="text-sm text-muted-foreground">No notes yet.</p>}
                {task.comments.map((c) => (
                  <div key={c.id} className="rounded-lg border border-border/60 bg-background/60 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">{c.author}</span>
                      <span className="text-muted-foreground">{c.at}</span>
                    </div>
                    <p className="mt-1 text-sm text-foreground/90">{c.body}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note..." />
                <Button onClick={addNote} className="self-end"><Send className="h-4 w-4" /></Button>
              </div>
            </Card>

            <Card className="p-4 shadow-card">
              <div className="mb-2 flex items-center gap-2">
                <Paperclip className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Attachments</p>
              </div>
              {task.attachments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No attachments.</p>
              ) : (
                <ul className="space-y-1.5">
                  {task.attachments.map((a) => (
                    <li key={a.id} className="flex items-center justify-between rounded-md border border-border/60 px-3 py-1.5 text-sm">
                      <span className="flex items-center gap-2"><Paperclip className="h-3.5 w-3.5 text-muted-foreground" />{a.name}</span>
                      <span className="text-xs text-muted-foreground">{a.size}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-4 shadow-card">
              <div className="mb-2 flex items-center gap-2">
                <History className="h-4 w-4 text-muted-foreground" />
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Activity timeline</p>
              </div>
              <ol className="relative border-l border-border/60 pl-4">
                {task.activity.map((a) => (
                  <li key={a.id} className="mb-3 last:mb-0">
                    <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-foreground/80" />
                    <p className="text-sm text-foreground">{a.detail}</p>
                    <p className="text-xs text-muted-foreground">{a.by} · {a.at}</p>
                  </li>
                ))}
              </ol>
            </Card>
          </div>

          <div className="space-y-4">
            <Card className="p-4 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</p>
              <Select value={task.status} onValueChange={(v) => setStatus(v)}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["New", "In Progress", "Waiting for Information", "Completed", "Cancelled"].map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Separator className="my-3" />
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Assigned to</p>
              <Select value={task.assignedTo} onValueChange={setAssignee}>
                <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                <SelectContent>{staffOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
              <Separator className="my-3" />
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between"><dt className="text-muted-foreground">Due</dt><dd className="font-medium">{task.dueDate}</dd></div>
                <div className="flex items-center justify-between"><dt className="text-muted-foreground">Created</dt><dd className="font-medium">{task.createdAt}</dd></div>
                {task.relatedProperty && (
                  <div className="flex items-center justify-between gap-2"><dt className="text-muted-foreground flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />Property</dt><dd className="text-right text-xs">{task.relatedProperty}</dd></div>
                )}
                {task.relatedServiceUser && (
                  <div className="flex items-center justify-between"><dt className="text-muted-foreground flex items-center gap-1"><UserCircle className="h-3.5 w-3.5" />Service user</dt><dd className="text-xs">{task.relatedServiceUser}</dd></div>
                )}
              </dl>
            </Card>

            <Card className="p-4 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick actions</p>
              <div className="mt-2 space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={() => setStatus("Completed")}>
                  <CheckCircle2 className="mr-2 h-4 w-4" />Mark as completed
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={() => setStatus("Cancelled")}>
                  <X className="mr-2 h-4 w-4" />Cancel task
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const TaskTable = ({ tasks, onOpen }) => (
  <Card className="overflow-hidden shadow-card">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Ref</TableHead>
          <TableHead>Task</TableHead>
          <TableHead className="hidden sm:table-cell">Assigned</TableHead>
          <TableHead>Priority</TableHead>
          <TableHead className="hidden md:table-cell">Due</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tasks.length === 0 && (
          <TableRow><TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">No tasks match your filters.</TableCell></TableRow>
        )}
        {tasks.map((t) => {
          const overdue = isOverdue(t);
          return (
            <TableRow key={t.id} className="cursor-pointer hover:bg-accent/30" onClick={() => onOpen(t)}>
              <TableCell className="font-mono text-xs text-muted-foreground">{t.ref}</TableCell>
              <TableCell className="max-w-[280px] font-medium text-foreground">
                <div className="flex items-center gap-2">
                  {overdue && <Flame className="h-3.5 w-3.5 text-destructive" />}
                  <span className="truncate">{t.title}</span>
                </div>
              </TableCell>
              <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{t.assignedTo}</TableCell>
              <TableCell>
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${priorityStyle[t.priority]}`}>{t.priority}</span>
              </TableCell>
              <TableCell className={`hidden md:table-cell text-sm ${overdue ? "text-destructive font-semibold" : "text-muted-foreground"}`}>{t.dueDate}</TableCell>
              <TableCell>
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle[t.status]}`}>{t.status}</span>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  </Card>
);

const ServiceDeskPage = () => {
  const [tasks, setTasks] = useState(initialTasks);
  const [tab, setTab] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [sortDue, setSortDue] = useState("asc");
  const [active, setActive] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  
  // State for user profiles and roles
  const [users, setUsers] = useState([]);
  const [currentUserRole, setCurrentUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check auth and user role permissions on mount
  useEffect(() => {
    async function checkUserPermissions() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();
          
          if (!error && profile) {
            setCurrentUserRole(profile.role);
          }
        }
      } catch (error) {
        console.error("Error confirming permissions:", error);
      } finally {
        setLoading(false);
      }
    }

    async function fetchUsers() {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching users:", error);
        return;
      }
      setUsers(data);
    }

    checkUserPermissions();
    fetchUsers();
  }, []);

  const openTask = (t) => { setActive(t); setDetailOpen(true); };
  const upsertTask = (t) => {
    setTasks((prev) => prev.map((x) => (x.id === t.id ? t : x)));
    setActive(t);
  };
  const createTask = (t) => setTasks((prev) => [t, ...prev]);

  const filtered = useMemo(() => {
    let list = tasks.filter((t) => {
      if (search && !(`${t.ref} ${t.title} ${t.assignedTo}`.toLowerCase().includes(search.toLowerCase()))) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== "all" && t.assignedTo !== assigneeFilter) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      const av = new Date(a.dueDate).getTime();
      const bv = new Date(b.dueDate).getTime();
      return sortDue === "asc" ? av - bv : bv - av;
    });
    return list;
  }, [tasks, search, statusFilter, priorityFilter, assigneeFilter, sortDue]);

  const open = tasks.filter((t) => t.status !== "Completed" && t.status !== "Cancelled");
  const completed = tasks.filter((t) => t.status === "Completed");
  const mine = tasks.filter((t) => t.assignedTo === currentUser);
  const overdue = tasks.filter(isOverdue);
  const highPriority = open.filter((t) => t.priority === "High" || t.priority === "Urgent");

  const completedThisWeek = completed.filter((t) => {
    const last = t.activity[t.activity.length - 1];
    if (!last) return false;
    const d = new Date(last.at.slice(0, 10));
    const week = new Date(); week.setDate(week.getDate() - 7);
    return d >= week;
  }).length;

  // Show a neat global spinner while verifying session/role metrics
  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div>
      <PageBanner title="Service Desk" subtitle="Assign tasks, track progress, hit deadlines" category="operations" />

      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        <motion.div variants={item} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-foreground"><Headphones className="h-6 w-6" />Service Desk</h1>
            <p className="text-sm text-muted-foreground">Internal task management for Kenley Group staff</p>
          </div>
          {/* Passed user role into dialog handler for safety guard extraction */}
          <NewTaskDialog onCreate={createTask} userRole={currentUserRole} />
        </motion.div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="glass">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="open">Open Tasks <Badge variant="outline" className="ml-2">{open.length}</Badge></TabsTrigger>
            <TabsTrigger value="mine">My Tasks <Badge variant="outline" className="ml-2">{mine.length}</Badge></TabsTrigger>
            <TabsTrigger value="completed">Completed <Badge variant="outline" className="ml-2">{completed.length}</Badge></TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <motion.div variants={container} initial="hidden" animate="show" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <KpiCard icon={Clock} label="Total open" value={open.length} hint="Across all staff" accent="hsl(210 90% 60%)" />
              <KpiCard icon={AlertTriangle} label="High priority" value={highPriority.length} hint="High & Urgent" accent="hsl(35 95% 55%)" />
              <KpiCard icon={Flame} label="Overdue" value={overdue.length} hint="Past due date" accent="hsl(0 85% 55%)" />
              <KpiCard icon={CheckCircle2} label="Completed this week" value={completedThisWeek} hint="Last 7 days" accent="hsl(140 60% 50%)" />
              <KpiCard icon={User2} label="Assigned to me" value={mine.length} hint={currentUser} accent="hsl(54 100% 65%)" />
            </motion.div>

            <motion.div variants={item}>
              <Card className="p-4 shadow-card">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">Upcoming & overdue</p>
                  <Button variant="ghost" size="sm" onClick={() => setTab("open")}>View all open</Button>
                </div>
                <TaskTable tasks={[...overdue, ...open.filter((t) => !overdue.includes(t))].slice(0, 6)} onOpen={openTask} />
              </Card>
            </motion.div>
          </TabsContent>

          <TabsContent value="open" className="space-y-4">
            <motion.div variants={item} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search tasks, ref, assignee..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[170px]"><Filter className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {["New", "In Progress", "Waiting for Information", "Completed", "Cancelled"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full sm:w-[150px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All priorities</SelectItem>
                  {["Low", "Medium", "High", "Urgent"].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                <SelectTrigger className="w-full sm:w-[180px]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All staff</SelectItem>
                  {staffOptions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={sortDue} onValueChange={(v) => setSortDue(v)}>
                <SelectTrigger className="w-full sm:w-[170px]"><CalendarClock className="mr-2 h-4 w-4" /><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="asc">Due date ↑</SelectItem>
                  <SelectItem value="desc">Due date ↓</SelectItem>
                </SelectContent>
              </Select>
            </motion.div>
            <motion.div variants={item}>
              <TaskTable tasks={filtered.filter((t) => t.status !== "Completed" && t.status !== "Cancelled")} onOpen={openTask} />
            </motion.div>
          </TabsContent>

          <TabsContent value="mine" className="space-y-4">
            <motion.div variants={item}>
              <TaskTable tasks={tasks.filter((t) => t.assignedTo === currentUser).sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority])} onOpen={openTask} />
            </motion.div>
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            <motion.div variants={item}>
              <TaskTable tasks={completed} onOpen={openTask} />
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>

      <TaskDetail task={active} open={detailOpen} onOpenChange={setDetailOpen} onUpdate={upsertTask} />
    </div>
  );
};

export default ServiceDeskPage;