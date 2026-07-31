"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { createClient } from "@/lib/superbase/clientUtils";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { toast, Toaster } from "sonner"; // Imported both the utility and toaster wrapper
import { Button } from "@/components/ui/button";
import {
  Edit,
  Trash2,
  Eye,
  Search,
  Loader2,
  Plus,
  UserCircle,
  UserPlus,
  LayoutGrid,
  List,
  Folder,
  MoreVertical,
  FileText,
  ArrowLeft,
  Filter,
  ReceiptText,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import PageBanner from "@/components/dashboard/PageBanner";
import ExpenseCard from "@/components/expenses/ExpenseCard";
import CreateExpense from "./components/CreateExpense";

export default function Expenses() {
  const supabase = createClient();

  const [expenses, setExpenses] = useState([]);

  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);

  const [properties, setProperties] = useState([]);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selectedExpense, setSelectedExpense] = useState(null);

  const [uploading, setUploading] = useState(false);

  const [cameraOpen, setCameraOpen] = useState(false);

  const [stream, setStream] = useState(null);

  const [expandedProperty, setExpandedProperty] = useState(null);

  // Navigation Routing States: 'selection' | 'camera_stream' | 'camera_preview' | 'form'
  const [view, setView] = useState("selection");
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState("");
  const [user, setUser] = useState(null);

  // Camera & Image Stream Capturing References
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 20;

  const filteredExpenses = expenses.filter((expense) => {
    const searchTerm = search.toLowerCase();

    return (
      expense.supplier?.toLowerCase().includes(searchTerm) ||
      expense.category?.toLowerCase().includes(searchTerm) ||
      expense.properties?.property_name?.toLowerCase().includes(searchTerm)
    );
  });

  const totalCount = filteredExpenses.length;

  const paginatedExpenses = filteredExpenses.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // Change your initial states at the top of ServiceUserList to check search params:
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window !== "undefined") {
      return (
        new URLSearchParams(window.location.search).get("fromMode") || "folder"
      );
    }
    return "folder";
  });

  const groupedExpenses = useMemo(() => {
    const groups = {};

    filteredExpenses.forEach((expense) => {
      const property = expense.properties?.property_name || "Unassigned";

      if (!groups[property]) {
        groups[property] = [];
      }

      groups[property].push(expense);
    });

    return groups;
  }, [filteredExpenses]);

  const [form, setForm] = useState({
    supplier: "",
    amount: "",
    category: "",
    property_id: null,
    expense_date: new Date().toISOString().split("T")[0],
    notes: "",
    attachments: [],
  });

  const categories = [
    "Food",
    "Fuel",
    "Repairs",
    "Maintenance",
    "Utilities",
    "Cleaning",
    "Office",
    "Travel",
    "Insurance",
    "Billing",
    "Other",
  ];

  // Initialize Tiptap WYSIWYG Engine (Empty by default)
  const editor = useEditor({
    extensions: [StarterKit],
    content: "",
    editorProps: {
      attributes: {
        class:
          "prose prose-sm prose-stone max-w-none focus:outline-none min-h-[180px] p-4 text-zinc-100 bg-zinc-950 outline-none rounded-md border border-zinc-800 focus:border-amber-500/50 transition",
      },
    },
  });

  // Fetch logged-in user details with metadata and profile fallback parsing
  useEffect(() => {
    const getActiveUser = async () => {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setCurrentUser("Guest User");
        return;
      }

      setUser(user);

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

        if (profile?.full_name) {
          setCurrentUser(profile.full_name);
        } else {
          setCurrentUser(user.email || "Active User");
        }
      }
    };

    getActiveUser();
  }, []);

  useEffect(() => {
    const loadProperties = async () => {
      const { data, error } = await supabase
        .from("properties")
        .select("id, property_name")
        .order("property_name");

      if (!error) {
        setProperties(data ?? []);
      }
    };

    loadProperties();
  }, []);

  const loadExpenses = async () => {
    const { data, error } = await supabase
      .from("expenses")
      .select(
        `
            *,
            properties(property_name)
        `,
      )
      .order("expense_date", { ascending: false });

    if (error) {
      toast.error(error.message);
    }
    setExpenses(data ?? []);
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  // Activating Device Camera Hardware Layer
  const startCamera = async () => {
    setCapturedImage(null);
    setView("camera_stream");

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
        audio: false,
      });

      streamRef.current = mediaStream;

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
      });
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Unable to access camera.");
      setView("selection");
    }
  };

  // Stop active hardware video frame capture loops
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  // Capturing the Video Frame into a Canvas Asset Matrix
  const captureSnapshot = () => {
    console.log("1. Function called");

    const video = videoRef.current;
    const canvas = canvasRef.current;

    console.log("2. Video:", video);
    console.log("3. Canvas:", canvas);

    if (!video) {
      console.log("❌ Video is null");
      return;
    }

    if (!canvas) {
      console.log("❌ Canvas is null");
      return;
    }

    console.log("4. Size:", video.videoWidth, video.videoHeight);

    if (video.videoWidth === 0 || video.videoHeight === 0) {
      console.log("❌ Video not ready");
      toast.error("Camera is still initializing.");
      return;
    }

    const ctx = canvas.getContext("2d");

    console.log("5. Context:", ctx);

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    ctx.drawImage(video, 0, 0);

    console.log("6. Image drawn");

    const image = canvas.toDataURL("image/jpeg");

    console.log("7. Image generated");

    setCapturedImage(image);

    stopCamera();

    setView("camera_preview");
  };

  // Inject content payloads directly into active text area structures
  const handleAcceptScanPayload = () => {
    setView("form");
    setForm((prev) => ({
      ...prev,
    }));

    if (editor) {
      editor.commands.setContent(`
        <h3>Automated Expense Scan Content Block</h3>
        <p>Please type summary details here...</p>
      `);
    }
  };

  const uploadScanToStorage = async (base64Data) => {
    if (!base64Data) return null;

    try {
      const response = await fetch(base64Data);
      const blob = await response.blob();
      const fileName = `scan_${Date.now()}.jpg`;

      const { data, error } = await supabase.storage
        .from("expense-files")
        .upload(fileName, blob, {
          contentType: "image/jpeg",
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from("expense-files")
        .getPublicUrl(fileName);

      return {
        name: fileName,
        path: data.path,
        url: publicUrlData.publicUrl,
        type: "image/jpeg",
        size: blob.size,
      };
    } catch (err) {
      console.error("Storage upload failure:", err);
      return null;
    }
  };

  // SUBMIT HANDLER: Saves the payload safely into your expenses database table
  const handleSubmitExpense = async (e) => {
    e.preventDefault();

    if (!editor) return;

    setLoading(true);

    try {
      const rawHtmlDescription = editor.getHTML();

      let attachments = [...form.attachments];

      if (capturedImage) {
        setUploading(true);

        const uploadedFile = await uploadScanToStorage(capturedImage);

        if (!uploadedFile) {
          toast.warning(
            "Image asset failed to save. Progressing with text description only.",
          );
        } else {
          attachments.push({
            id: crypto.randomUUID(),
            uploaded_at: new Date().toISOString(),
            ...uploadedFile,
          });
        }
      }

      const { error } = await supabase.from("expenses").insert({
        supplier: form.supplier,
        amount: Number(form.amount),
        category: form.category,
        property_id: form.property_id,
        expense_date: form.expense_date,
        notes: rawHtmlDescription,
        attachments,
        created_by: user.id,
      });

      if (error) throw error;

      toast.success("Expense successfully scanned!");

      setView("selection");
      setCapturedImage(null);
      editor.commands.setContent("");

      setForm({
        supplier: "",
        amount: "",
        category: "",
        property_id: null,
        expense_date: new Date().toISOString().split("T")[0],
        notes: "",
        attachments: [],
      });

      await loadExpenses();
    } catch (err) {
      console.error(err);
      toast.error(
        err.message || "Something went wrong while saving the expense.",
      );
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  return (
    <main className="space-y-6 mx-auto py-10 px-7 min-h-screen">
      <PageBanner
        title="Expenses"
        subtitle="Manage expenses, invoices and receipts"
        category="expense"
      />

      {/* --- TOOLBAR --- */}
      {view === "selection" && (
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 min-w-[200px] md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />
              <Input
                placeholder="Search expenses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 border-black/10 bg-white focus:ring-black"
              />
            </div>

            <div className="flex border border border-black/10 rounded-lg overflow-hidden bg-white shrink-0">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("folder")}
                className={`rounded-none h-10 w-10 ${viewMode === "folder" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
              >
                <Folder size={18} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("grid")}
                className={`rounded-none h-10 w-10 border-x border-black/5 ${viewMode === "grid" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
              >
                <LayoutGrid size={18} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setViewMode("list")}
                className={`rounded-none h-10 w-10 ${viewMode === "list" ? "bg-black text-[#FFFDD0]" : "text-black hover:bg-black/5"}`}
              >
                <List size={18} />
              </Button>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New Expense
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setView("form")}>
                Manual Entry
              </DropdownMenuItem>

              <DropdownMenuItem onClick={startCamera}>
                Scan Receipt
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      {view === "selection" && viewMode === "folder" && (
        <div className="space-y-8">
          {expandedProperty && (
            <Button
              variant="ghost"
              onClick={() => setExpandedProperty(null)}
              className="flex items-center gap-2 font-semibold"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Properties
            </Button>
          )}

          {!expandedProperty ? (
            /* ===========================
              LEVEL 1 - PROPERTY FOLDERS
            ============================ */

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
              {Object.entries(groupedExpenses).map(([property, expenses]) => {
                const total = expenses.reduce(
                  (sum, item) => sum + Number(item.amount || 0),
                  0,
                );

                return (
                  <div
                    key={property}
                    onClick={() => setExpandedProperty(property)}
                    className="group cursor-pointer flex flex-col items-center gap-3 transition-transform hover:scale-105"
                  >
                    <div className="relative">
                      <Folder
                        size={90}
                        className="text-amber-400 fill-amber-400 group-hover:text-amber-500 group-hover:fill-amber-500 transition-colors"
                      />

                      <div className="absolute inset-0 flex items-center justify-center pt-2">
                        <span className="text-[10px] font-black text-amber-900 bg-white/80 px-2 py-0.5 rounded-full">
                          {expenses.length}
                        </span>
                      </div>
                    </div>

                    <div className="text-center space-y-1">
                      <p className="text-xs font-bold uppercase line-clamp-2">
                        {property}
                      </p>

                      <p className="text-[10px] text-gray-500">
                        £{total.toFixed(2)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ===========================
              LEVEL 2 - EXPENSES
            ============================ */

            <div>
              <div className="mb-8">
                <h2 className="text-2xl font-bold">{expandedProperty}</h2>

                <p className="text-sm text-muted-foreground">
                  {groupedExpenses[expandedProperty]?.length || 0} Expenses
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {groupedExpenses[expandedProperty]?.map((expense) => (
                  <div
                    key={expense.id}
                    className="group rounded-xl border bg-white p-5 shadow-sm hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {expense.supplier || "Unknown Supplier"}
                        </h3>

                        <p className="text-sm text-gray-500 mt-1">
                          {expense.category}
                        </p>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedExpense(expense);
                              setDrawerOpen(true);
                            }}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </DropdownMenuItem>

                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>

                          <DropdownMenuItem className="text-red-600">
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="mt-6">
                      <div className="text-3xl font-bold">
                        £{Number(expense.amount || 0).toFixed(2)}
                      </div>

                      <div className="mt-4 flex justify-between text-sm text-gray-500">
                        <span>
                          {expense.expense_date
                            ? new Date(
                                expense.expense_date,
                              ).toLocaleDateString()
                            : "-"}
                        </span>

                        <span>
                          {expense.attachments?.length || 0} Receipt
                          {(expense.attachments?.length || 0) !== 1 ? "s" : ""}
                        </span>
                      </div>

                      {expense.notes && (
                        <div
                          className="mt-4 text-sm text-gray-600 line-clamp-3"
                          dangerouslySetInnerHTML={{
                            __html: expense.notes,
                          }}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {view === "selection" && viewMode === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredExpenses.length === 0 ? (
            <Card className="col-span-full border-dashed py-20 text-center">
              No expenses found.
            </Card>
          ) : (
            filteredExpenses.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                onView={() => {
                  setSelectedExpense(expense);
                  setDrawerOpen(true);
                }}
                onEdit={() => router.push(`/expenses/${expense.id}/edit`)}
                onDelete={() => setExpenseToDelete(expense)}
              />
            ))
          )}
        </div>
      )}

      {view === "selection" && viewMode === "list" && (
        <Card className="border-black/10 bg-white shadow-sm overflow-hidden">
          <CardHeader className="border-b border-black/10">
            <CardTitle className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-2">
              <ReceiptText className="h-5 w-5" />
              Expense Directory
            </CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-black/5">
                  <TableHead className="font-black">Supplier</TableHead>
                  <TableHead className="font-black">Property</TableHead>
                  <TableHead className="font-black">Category</TableHead>
                  <TableHead className="font-black">Amount</TableHead>
                  <TableHead className="font-black">Date</TableHead>
                  <TableHead className="font-black">Receipts</TableHead>
                  <TableHead className="text-right font-black">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredExpenses.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-16 text-muted-foreground"
                    >
                      No expenses found.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedExpenses.map((expense) => (
                    <TableRow
                      key={expense.id}
                      className="hover:bg-muted/40 transition-colors"
                    >
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold">
                            {expense.supplier || "Unknown Supplier"}
                          </span>

                          <span className="text-xs text-muted-foreground">
                            {expense.reference || expense.invoice_number || ""}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <Badge variant="outline">
                          {expense.properties?.property_name || "Unassigned"}
                        </Badge>
                      </TableCell>

                      <TableCell>{expense.category || "-"}</TableCell>

                      <TableCell>
                        <span className="font-bold">
                          £{Number(expense.amount || 0).toFixed(2)}
                        </span>
                      </TableCell>

                      <TableCell>
                        {expense.expense_date
                          ? new Date(expense.expense_date).toLocaleDateString()
                          : "-"}
                      </TableCell>

                      <TableCell>
                        <Badge variant="secondary">
                          {expense.attachments?.length || 0}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedExpense(expense);
                                setDrawerOpen(true);
                              }}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                router.push(`/expenses/${expense.id}/edit`)
                              }
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => setExpenseToDelete(expense)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t bg-white">
              <div className="text-xs text-muted-foreground">
                Showing{" "}
                <strong>
                  {filteredExpenses.length === 0
                    ? 0
                    : (currentPage - 1) * itemsPerPage + 1}
                </strong>{" "}
                to{" "}
                <strong>
                  {Math.min(currentPage * itemsPerPage, totalCount)}
                </strong>{" "}
                of <strong>{totalCount}</strong> expenses
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                >
                  Previous
                </Button>

                <span className="text-sm font-medium">
                  Page {currentPage} of{" "}
                  {Math.max(1, Math.ceil(totalCount / itemsPerPage))}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= Math.ceil(totalCount / itemsPerPage)}
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex-1 w-full px-4 py-8 md:px-8">
        <div className="max-w-6xl mx-auto w-full">
          {/* PHASE 2: CAMERA CAPTURE HUB */}
          {view === "camera_stream" && (
            <div className="py-12 text-center bg-zinc-500 rounded-xl border border-zinc-900 shadow-[0_10px_30px_rgba(255,253,208,0.15)] px-6">
              <h3 className="text-lg font-medium mb-4 text-amber-200/90 tracking-wide">
                Target Scanning Window
              </h3>
              <div className="relative max-w-xl mx-auto rounded-lg overflow-hidden border border-zinc-800 bg-black shadow-inner">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-auto object-cover"
                />
                <canvas ref={canvasRef} className="hidden" />
                <div className="absolute inset-0 border-24 border-zinc-950/60 pointer-events-none flex items-center justify-center">
                  <div className="w-full h-full border border-amber-400/30 rounded-sm" />
                </div>
              </div>
              <div className="flex justify-center gap-3 mt-8">
                <Button
                  type="button"
                  onClick={captureSnapshot}
                  className="px-6 py-3 bg-amber-50 hover:bg-amber-100 text-zinc-900 font-semibold text-sm rounded-md shadow transition"
                >
                  📸 Capture Snapshot Frame
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setView("selection");
                  }}
                  className="px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-medium text-sm rounded-md transition border border-zinc-800"
                >
                  Cancel Ingestion
                </Button>
              </div>
            </div>
          )}

          {/* PHASE 3: INTERMEDIATE SNAPSHOT PREVIEW STRUCT */}
          {view === "camera_preview" && (
            <div className="py-12 text-center bg-[#0a0a0a] rounded-xl border border-zinc-900 shadow-[0_10px_30px_rgba(255,253,208,0.15)] px-6">
              <h3 className="text-xl font-medium mb-2 text-amber-100">
                Review Image Asset Data
              </h3>
              <p className="text-xs text-zinc-400 mb-8">
                Verify text legibility before parsing asset to processing
                fields.
              </p>

              <div className="max-w-md mx-auto bg-zinc-950 p-3 rounded-lg border border-zinc-800 shadow-xl">
                {capturedImage && (
                  <img
                    src={capturedImage}
                    alt="Captured Expense Preview Log"
                    className="w-full h-auto rounded border border-zinc-800 object-contain max-h-72"
                  />
                )}
              </div>

              <div className="flex justify-center gap-3 mt-8">
                <button
                  type="button"
                  onClick={handleAcceptScanPayload}
                  className="px-6 py-3 bg-amber-50 hover:bg-amber-100 text-zinc-900 font-semibold text-sm rounded-md shadow transition"
                >
                  Yes, Proceed with Expense
                </button>
                <button
                  type="button"
                  onClick={startCamera}
                  className="px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-medium text-sm rounded-md transition border border-zinc-800"
                >
                  <Loader2 className="inline-block mr-2 w-4 h-4 animate-spin" />
                  Redo Snapshot Frame
                </button>
              </div>
            </div>
          )}

          {/* PHASE 4: EXPENSE FORM */}
          {view === "form" && (
            <CreateExpense
              form={form}
              setForm={setForm}
              properties={properties}
              categories={categories}
              editor={editor}
              capturedImage={capturedImage}
              setCapturedImage={setCapturedImage}
              loading={loading}
              handleSubmitExpense={handleSubmitExpense}
              stopCamera={stopCamera}
              setView={setView}
            />
          )}
          {/* End of EXPENSE FORM */}
        </div>
      </div>
    </main>
  );
}
