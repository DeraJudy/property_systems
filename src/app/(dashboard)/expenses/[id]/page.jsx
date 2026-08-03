"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import { Button } from "@/components/ui/button";

import {
  ArrowLeft,
  Building2,
  Calendar,
  FileText,
  PoundSterling,
  Tag,
  User,
  Loader2,
} from "lucide-react";

import InfoRow from "@/app/(dashboard)/expenses/components/InfoRow";
import AttachmentCard from "@/app/(dashboard)/expenses/components/AttachmentCard";

export default function ExpenseDetail() {
  const { id } = useParams();
  const router = useRouter();

  const supabase = useMemo(() => createClient(), []);

  const [expense, setExpense] = useState(null);

  const [loading, setLoading] = useState(true);

  const [previewCtx, setPreviewCtx] = useState({
    url: "",
  });

  const [isIframeLoading, setIsIframeLoading] = useState(false);

  const openDocument = (url) => {
    if (!url) return;

    setIsIframeLoading(true);

    const extension = url.split(".").pop().toLowerCase();

    const nativeBrowsers = ["pdf", "jpg", "jpeg", "png", "webp"];

    let processedUrl = url;

    if (
      !nativeBrowsers.includes(extension) &&
      ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
    ) {
      processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(
        url,
      )}`;
    }

    setPreviewCtx({
      url: processedUrl,
    });
  };

  const closePreview = () => {
    setPreviewCtx({ url: "" });
    setIsIframeLoading(false);
  };

  const loadExpense = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("expenses")
      .select(
        `
                    *,
                    properties(property_name)
                `,
      )
      .eq("id", id)
      .single();

    if (error) {
      toast.error(error.message);
      router.back();
      return;
    }

    setExpense(data);

    setLoading(false);
  };
  useEffect(() => {
    if (id) {
      loadExpense();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[70vh]">
        Loading expense...
      </div>
    );
  }

  if (!expense) return null;

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Expense Details</h1>

          <p className="text-muted-foreground">View recorded expense</p>
        </div>

        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT SIDEBAR */}
        <div className="xl:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Expense Overview</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <InfoRow
                icon={<User size={18} />}
                label="Supplier"
                value={expense.supplier || "-"}
              />

              <InfoRow
                icon={<PoundSterling size={18} />}
                label="Amount"
                value={`£${Number(expense.amount).toFixed(2)}`}
              />

              <InfoRow
                icon={<Tag size={18} />}
                label="Category"
                value={expense.category}
              />

              <InfoRow
                icon={<Building2 size={18} />}
                label="Property"
                value={expense.properties?.property_name || "Unassigned"}
              />

              <InfoRow
                icon={<Calendar size={18} />}
                label="Expense Date"
                value={new Date(expense.expense_date).toLocaleDateString()}
              />

              <InfoRow
                icon={<FileText size={18} />}
                label="Attachments"
                value={`${expense.attachments?.length || 0} File(s)`}
              />
            </CardContent>
          </Card>
        </div>

        {/* RIGHT CONTENT */}
        <div className="xl:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Expense Description</CardTitle>
            </CardHeader>

            <CardContent>
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{
                  __html: expense.notes,
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Attachments</CardTitle>
            </CardHeader>

            <CardContent className="space-y-3">
              {expense.attachments?.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-8">
                  No attachments uploaded.
                </div>
              ) : (
                expense.attachments.map((file) => (
                  <AttachmentCard
                    key={file.id}
                    file={file}
                    onView={openDocument}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      {/* =======================
            DOCUMENT PREVIEW
        ======================= */}

      {previewCtx.url && (
        // <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center">

        //   <div className="relative w-[95vw] h-[95vh] bg-white rounded-xl overflow-hidden shadow-2xl">
        <div
          className="fixed inset-0 z-50 bg-[#111b21] backdrop-blur-sm flex items-center justify-center"
          onClick={closePreview}
        >
          <div
            className="relative w-full h-full bg-[#202c33] rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="h-14 px-5 border-b flex items-center justify-between bg-dark-50 text-white">
              <div>
                {/* <h3 className="font-semibold text-sm text-white/80">
                          Document Preview
                        </h3> */}

                {/* <p className="text-xs text-white/80">
                          Secure document viewer
                        </p> */}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={closePreview}
                  className="h-10 w-10 rounded-full hover:bg-dark-100 flex items-center justify-center text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="relative h-[calc(95vh-56px)] bg-zinc-100">
              {isIframeLoading && (
                <div className="absolute inset-0 z-20 bg-white/80 flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-10 h-10 animate-spin" />

                  <p className="text-xs uppercase tracking-wider text-gray-600">
                    Loading document...
                  </p>
                </div>
              )}

              <iframe
                src={previewCtx.url}
                title="Document Preview"
                className="w-full h-full border-0"
                onLoad={() => setIsIframeLoading(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
