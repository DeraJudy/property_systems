"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import { createClient } from "@/lib/superbase/clientUtils";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { toast } from "sonner"; // Imported both the utility and toaster wrapper
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";

import { Loader2 } from "lucide-react";

import EmptyExpenses from "./components/EmptyExpenses";

import PageBanner from "@/components/dashboard/PageBanner";
import ExpenseCard from "./components/ExpenseCard";
import CreateExpense from "./components/CreateExpense";
import ListExpenses from "./components/ListExpenses";
import FolderView from "./components/FolderView";
import Toolbar from "./components/Toolbar";
import DeleteExpenseDialog from "./components/DeleteExpenseDialog";

export default function Expenses() {
  const router = useRouter();
  const supabase = createClient();

  const [expenses, setExpenses] = useState([]);

  const [search, setSearch] = useState("");

  const [properties, setProperties] = useState([]);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const [selectedExpense, setSelectedExpense] = useState(null);

  const [uploading, setUploading] = useState(false);

  const [cameraOpen, setCameraOpen] = useState(false);

  const [stream, setStream] = useState(null);

  const [expandedProperty, setExpandedProperty] = useState(null);

  const [expenseToDelete, setExpenseToDelete] = useState(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [deleting, setDeleting] = useState(false);

  // Navigation Routing States: 'selection' | 'camera_stream' | 'camera_preview' | 'form'
  const [view, setView] = useState("selection");
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState("");
  const [user, setUser] = useState(null);

  // Camera & Image Stream Capturing References
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [newAttachments, setNewAttachments] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingExpenses, setLoadingExpenses] = useState(true);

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

  const handleUploadFiles = (e) => {
    const files = Array.from(e.target.files);

    const uploaded = files.map((file) => ({
      id: crypto.randomUUID(),
      type: "upload",
      preview: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : null,
      file,
      name: file.name,
    }));

    setNewAttachments((prev) => [...prev, ...uploaded]);
  };

  const handleDeleteExpense = async () => {
    if (!expenseToDelete) return;

    setDeleting(true);

    try {
      // Remove uploaded files
      if (expenseToDelete.attachments?.length) {
        try {
          const paths = expenseToDelete.attachments
            .map((file) => file.path)
            .filter(Boolean);

          if (paths.length) {
            await supabase.storage.from("expense-files").remove(paths);
          }
        } catch (storageError) {
          console.error("Storage cleanup failed:", storageError);
        }
      }

      // Delete database record
      const { error } = await supabase
        .from("expenses")
        .delete()
        .eq("id", expenseToDelete.id);

      if (error) throw error;

      toast.success("Expense deleted successfully.");

      setDeleteDialogOpen(false);
      setExpenseToDelete(null);
      setExpandedProperty(null);

      await loadExpenses();
    } catch (err) {
      console.error(err);

      toast.error(err?.message || "Unable to delete expense.");
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteClick = (expense) => {
    setExpenseToDelete(expense);
    setDeleteDialogOpen(true);
  };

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
          "prose prose-sm prose-invert max-w-none min-h-[180px] p-4 rounded-md border border-zinc-400 bg-zinc-500 text-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition",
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
    setLoadingExpenses(true);

    try {
      const { data, error } = await supabase
        .from("expenses")
        .select(
          `*,
          properties (
            id,
            property_name
          )
        `,
        )
        .order("expense_date", { ascending: false });

      if (error) throw error;

      setExpenses(data ?? []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingExpenses(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  // Activating Device Camera Hardware Layer
  const startCamera = async () => {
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

  const removeNewAttachment = (id) => {
    setNewAttachments((prev) => prev.filter((a) => a.id !== id));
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

    setNewAttachments((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "camera",
        preview: image,
        file: image,
      },
    ]);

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
        <p></p>
      `);
    }
  };

  const uploadFileToStorage = async (file) => {
    try {
      let blob;
      let fileName;
      let contentType;

      if (typeof file === "string") {
        const response = await fetch(file);
        blob = await response.blob();

        fileName = `scan_${Date.now()}.jpg`;
        contentType = "image/jpeg";
      } else {
        blob = file;

        const extension = file.name.split(".").pop();

        fileName = `upload_${Date.now()}.${extension}`;

        contentType = file.type;
      }

      const { data, error } = await supabase.storage
        .from("expense-files")
        .upload(fileName, blob, {
          contentType,
          cacheControl: "3600",
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from("expense-files")
        .getPublicUrl(data.path);

      return {
        id: crypto.randomUUID(),
        name: file.name || fileName,
        path: data.path,
        url: publicUrlData.publicUrl,
        type: contentType,
        size: blob.size,
        uploaded_at: new Date().toISOString(),
      };
    } catch (err) {
      console.error(err);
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

      if (newAttachments) {
        setUploading(true);

        for (const attachment of newAttachments) {
          const uploaded = await uploadFileToStorage(attachment.file);

          if (uploaded) {
            attachments.push(uploaded);
          }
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
      setNewAttachments([]);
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
        <Toolbar
          search={search}
          setSearch={setSearch}
          viewMode={viewMode}
          setViewMode={setViewMode}
          setView={setView}
          startCamera={startCamera}
          hasExpenses={expenses.length > 0}
        />
      )}

      {view === "selection" && viewMode === "folder" && (
        <FolderView
          groupedExpenses={groupedExpenses}
          expandedProperty={expandedProperty}
          setExpandedProperty={setExpandedProperty}
          setSelectedExpense={setSelectedExpense}
          setDrawerOpen={setDrawerOpen}
          setExpenseToDelete={setExpenseToDelete}
          setDeleteDialogOpen={setDeleteDialogOpen}
          router={router}
          onDelete={handleDeleteClick}
          setView={setView}
          startCamera={startCamera}
          loading={loadingExpenses}
        />
      )}

      {view === "selection" && viewMode === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredExpenses.length === 0 ? (
            <Card className="col-span-full w-full border-dashed shadow-none">
              <CardContent className="p-0">
                <EmptyExpenses setView={setView} startCamera={startCamera} />
              </CardContent>
            </Card>
          ) : (
            filteredExpenses.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                onView={() => {
                  const params = new URLSearchParams();
                  router.push(`/expenses/${expense.id}?${params.toString()}`);
                }}
                onEdit={() => router.push(`/expenses/${expense.id}/edit`)}
                onDelete={() => handleDeleteClick(expense)}
              />
            ))
          )}
        </div>
      )}

      {view === "selection" && viewMode === "list" && (
        <ListExpenses
          filteredExpenses={filteredExpenses}
          paginatedExpenses={paginatedExpenses}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          itemsPerPage={itemsPerPage}
          totalCount={totalCount}
          setSelectedExpense={setSelectedExpense}
          setDrawerOpen={setDrawerOpen}
          setExpenseToDelete={setExpenseToDelete}
          onDelete={handleDeleteClick}
          router={router}
          setView={setView}
          startCamera={startCamera}
          loading={loadingExpenses}
        />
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
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {newAttachments.map((attachment) => (
                    <img
                      key={attachment.id}
                      src={attachment.preview}
                      className="rounded-lg border"
                    />
                  ))}
                </div>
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
              newAttachments={newAttachments}
              setNewAttachments={setNewAttachments}
              loading={loading}
              handleSubmitExpense={handleSubmitExpense}
              onAddScan={startCamera}
              stopCamera={stopCamera}
              setView={setView}
              onUploadFiles={handleUploadFiles}
              removeNewAttachment={removeNewAttachment}
            />
          )}
          {/* End of EXPENSE FORM */}
        </div>
      </div>

      <DeleteExpenseDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        expense={expenseToDelete}
        deleting={deleting}
        onDelete={handleDeleteExpense}
      />
    </main>
  );
}
