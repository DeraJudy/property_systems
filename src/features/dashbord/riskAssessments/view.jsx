"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/superbase/client";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  ArrowLeft,
  Loader2,
  AlertCircle,
  FileText,
  ExternalLink,
  Download,
  Pencil,
} from "lucide-react";

function getFileUrl(path) {
  if (!path) return null;

  const { data } = supabase.storage
    .from("property-documents")
    .getPublicUrl(path);

  return data.publicUrl;
}

export default function RiskAssessmentView() {
  const { id } = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [assessment, setAssessment] = useState(null);
  const [previewCtx, setPreviewCtx] = useState({
    isOpen: false,
    url: "",
  });
  const [isIframeLoading, setIsIframeLoading] = useState(false);

  useEffect(() => {
    if (id) fetchAssessment();
  }, [id]);

  async function fetchAssessment() {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from("risk_assessments")
        .select(`
          *,
          properties (
            property_name
          )
        `)
        .eq("id", id)
        .single();

      if (error) throw error;

      setAssessment(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

   // Handle Document Preview Canvas Triggering
  const openDocument = (url) => {
    if (!url) return;

    setIsIframeLoading(true);

    const extension = new URL(url)
      .pathname
      .split(".")
      .pop()
      .toLowerCase();

    const nativeBrowsers = ["pdf", "jpg", "jpeg", "png", "webp"];

    let processedUrl = url;

    if (
      !nativeBrowsers.includes(extension) &&
      ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension)
    ) {
      processedUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(
        url
      )}`;
    }

    setPreviewCtx({
      isOpen: true,
      url: processedUrl,
    });
  };

  const closePreview = () => {
    setPreviewCtx({ isOpen: false, url: "" });
    setIsIframeLoading(false);
  };

  async function downloadDocument(path, fileName) {
    if (!path) return;

    try {
        const { data, error } = await supabase.storage
        .from("property-documents")
        .download(path);

        if (error) throw error;

        const url = URL.createObjectURL(data);

        const link = document.createElement("a");
        link.href = url;
        link.download = fileName || "attachment";
        link.click();

        URL.revokeObjectURL(url);
    } catch (err) {
        toast.error(err.message);
    }
}

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="p-10 text-center">
        <AlertCircle className="mx-auto h-12 w-12 mb-4 text-muted-foreground" />

        <h2 className="text-xl font-bold">
          Risk Assessment not found
        </h2>

        <Button
          className="mt-4"
          onClick={() => router.push("/risk-assessment")}
        >
          Back
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">

      <div className="flex items-center justify-between">

        <Button
          variant="ghost"
          onClick={() => router.push("/risk-assessment")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Button
          onClick={() =>
            router.push(`/risk-assessment/${assessment.id}/edit`)
          }
        >
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </Button>

      </div>

      <Card className="p-6 space-y-8">

        <div className="flex items-start justify-between">

          <div>

            <h1 className="text-3xl font-bold">
              {assessment.risk_assessment_name}
            </h1>

          </div>

          <Badge>
            {assessment.status}
          </Badge>

        </div>

        <div className="grid md:grid-cols-2 gap-6">

          <DetailItem
            label="Property"
            value={assessment.properties?.property_name}
          />

          <DetailItem
            label="Status"
            value={assessment.status}
          />

          <DetailItem
            label="Created"
            value={new Date(
              assessment.created_at
            ).toLocaleString()}
          />

          <DetailItem
            label="Last Updated"
            value={new Date(
              assessment.updated_at
            ).toLocaleString()}
          />

        </div>

        <div>

          <h3 className="text-sm font-semibold uppercase tracking-wide mb-2">
            Notes
          </h3>

          <Card className="p-4 bg-muted/30">

            {assessment.notes ? (
              <p className="whitespace-pre-wrap">
                {assessment.notes}
              </p>
            ) : (
              <p className="text-muted-foreground">
                No notes available.
              </p>
            )}

          </Card>

        </div>

        <div>
        <h3 className="text-sm font-semibold uppercase tracking-wide mb-4">
            Attachments
        </h3>

        {assessment.attachments?.length ? (

            <div className="space-y-3">

            {assessment.attachments.map((attachment) => (

                <Card
                    key={attachment.path}
                    className="p-4"
                >

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="font-medium">
                                {attachment.name}
                            </p>
                        </div>

                        <div className="flex gap-2">

                            <Button
                                variant="outline"
                                onClick={() =>
                                openDocument(getFileUrl(attachment.path))
                                }
                            >
                                <ExternalLink className="mr-2 h-4 w-4" />
                                View
                            </Button>

                            <Button
                                variant="outline"
                                onClick={() =>
                                    downloadDocument(
                                        attachment.path,
                                        attachment.name
                                    )
                                }
                            >
                                <Download className="mr-2 h-4 w-4" />
                                Download
                            </Button>

                        </div>
                    </div>
                </Card>

            ))}

            </div>

        ) : (

            <div className="flex items-center gap-2 text-muted-foreground">

            <FileText className="h-4 w-4" />

            No attachments uploaded.

            </div>

        )}
        </div>
      </Card>

      {/* ======================= FULL VIEW DOCUMENT WINDOW ======================= */}
        {previewCtx.url && (
            <div 
            className="fixed inset-0 z-9999 bg-black/90 flex flex-col w-screen h-screen" 
            onClick={closePreview}
            >
            <div 
                className="h-14 w-full px-4 sm:px-6 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between text-white shrink-0"
                onClick={(e) => e.stopPropagation()}
            >
                <h3 className="font-semibold text-xs sm:text-sm uppercase tracking-wider text-zinc-300 truncate mr-2">
                Evidence Viewer Matrix
                </h3>
                <button 
                onClick={closePreview} 
                className="h-9 px-3 sm:px-4 rounded-md bg-zinc-800 hover:bg-red-600 text-white text-xs font-bold transition-colors uppercase tracking-wider whitespace-nowrap"
                >
                Close Window
                </button>
            </div>
    
            <div 
                className="flex-1 w-full bg-zinc-900 relative"
                onClick={(e) => e.stopPropagation()}
            >
                {isIframeLoading && (
                <div className="absolute inset-0 z-20 bg-zinc-950/90 flex flex-col items-center justify-center gap-3">
                    <Loader2 className="w-8 h-8 animate-spin text-white" />
                    <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                    Rendering Document Source...
                    </p>
                </div>
                )}
                <iframe 
                src={previewCtx.url} 
                title="Document Preview Content Canvas" 
                className="w-full h-full border-0 bg-white" 
                onLoad={() => setIsIframeLoading(false)}
                />
            </div>
            </div>
        )}

    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="space-y-1 border-b pb-3">

      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="font-semibold">
        {value || "—"}
      </p>

    </div>
  );
}