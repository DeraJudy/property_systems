"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/superbase/client";
import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Check, ChevronsUpDown, Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";


export default function RiskAssessmentEdit() {
    const router = useRouter();
    const { id } = useParams();

  const [loading, setLoading] = useState(false);
  const [loadingProperties, setLoadingProperties] = useState(true);

  const [properties, setProperties] = useState([]);
  const [propertyOpen, setPropertyOpen] = useState(false);

  const [propertyId, setPropertyId] = useState("");
  const [riskAssessmentName, setRiskAssessmentName] = useState("");
  const [status, setStatus] = useState("Active");
  const [notes, setNotes] = useState("");

  const [uploadedAttachments, setUploadedAttachments] = useState([]);
  const [uploadingAttachments, setUploadingAttachments] = useState(false);

  const [assessment, setAssessment] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadProperties();

        if (id) {
            loadAssessment();
        }
    }, [id]);

    async function loadAssessment() {
        const { data, error } = await supabase
            .from("risk_assessments")
            .select("*")
            .eq("id", id)
            .single();

        if (error) {
            toast.error(error.message);
            router.push("/risk-assessment");
            return;
        }

        setAssessment(data);

        setPropertyId(data.property_id);
        setRiskAssessmentName(data.risk_assessment_name);
        setStatus(data.status);
        setNotes(data.notes ?? "");

        setUploadedAttachments(data.attachments || []);
    }

  async function loadProperties() {
    setLoadingProperties(true);

    const { data, error } = await supabase
      .from("properties")
      .select("id, property_name")
      .order("property_name");

    if (error) {
      toast.error("Unable to load properties.");
    } else {
      setProperties(data ?? []);
    }

    setLoadingProperties(false);
  }

  useEffect(() => {
    loadRiskAssessment();
  }, []);

  async function loadRiskAssessment() {
    setLoading(true);

    const { data, error } = await supabase
      .from("risk_assessments")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      toast.error("Unable to load risk assessment.");
    } else {
      setAssessment(data);
      setPropertyId(data.property_id);
      setRiskAssessmentName(data.risk_assessment_name);
      setStatus(data.status);
      setNotes(data.notes);
      setAttachments(data.attachments ?? []);
    }

    setLoading(false);
  }

  const selectedProperty = useMemo(() => {
    return properties.find((p) => p.id === propertyId);
  }, [properties, propertyId]);

  const sanitizeFileName = (file) => {
    if (!file || !file.name) {
      throw new Error("Invalid file.");
    }

    const parts = file.name.split(".");
    const extension = parts.pop();
    const baseName = parts
      .join(".")
      .replace(/[^a-z0-9]/gi, "_")
      .toLowerCase();

    return `${Date.now()}_${crypto.randomUUID()}_${baseName}.${extension}`;
  };

  async function handleSubmit() {
    if (!propertyId) {
      toast.error("Please select a property.");
      return;
    }

    if (!riskAssessmentName.trim()) {
      toast.error("Risk assessment name is required.");
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase
      .from("risk_assessments")
      .update({
        property_id: propertyId,
        risk_assessment_name: riskAssessmentName,
        status,
        notes,
        attachments: uploadedAttachments
      })
      .eq("id", id);

      if (error) throw error;

      toast.success("Risk assessment updated successfully.");   

      router.push("/risk-assessment");
      router.refresh();
    } catch (err) {
      toast.error(err.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function getFileUrl(path) {
    if (!path) return null;

    const { data } = supabase.storage
      .from("property-documents")
      .getPublicUrl(path);

    return `${data.publicUrl}?t=${Date.now()}`;
  }

  async function handleAttachmentUpload(e) {
    try {
      const allowedExtensions = [
        "pdf",
        "doc",
        "docx",
        "jpg",
        "jpeg",
        "png",
        "gif",
        "webp",
        "mp4",
        "mov",
        "avi",
        "mkv",
        "webm",
        "xls",
        "xlsx",
        "csv",
        "zip",
        "rar",
        "7z",
        "txt",
      ];


      
      const files = Array.from(e.target.files || []);

      if (!files.length) return;

      setUploadingAttachments(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in again.");
      }

      const uploads = [];

      for (const file of files) {

        const extension = file.name.split(".").pop()?.toLowerCase();

        if (!allowedExtensions.includes(extension)) {
          toast.error(`${file.name} is not a supported file type.`);
          continue;
        }

        const MAX_SIZE = 100 * 1024 * 1024;

        if (file.size > MAX_SIZE) {
          toast.error(`${file.name} exceeds 100MB.`);
          continue;
        }

        const filePath = `${user.id}/risk-assessment/${sanitizeFileName(file)}`;

        const { data, error } = await supabase.storage
          .from("property-documents")
          .upload(filePath, file);

        if (error) {
          toast.error(error.message);
          continue;
        }

        uploads.push({
          name: file.name,
          path: data.path,
          url: getFileUrl(data.path),
        });
      }

      e.target.value = "";

      setUploadedAttachments((prev) => [...prev, ...uploads]);

      toast.success(`${uploads.length} attachment(s) uploaded.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingAttachments(false);
    }
  }

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">

      <Card className="border-black/10 shadow-sm">

        <CardHeader>
          <CardTitle className="text-2xl">
            Edit Risk Assessment
          </CardTitle>

          <CardDescription>
            Update the risk assessment for a property.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-8">

          {/* Property */}

          <div className="space-y-2">
            <Label>
              Property <span className="text-red-500">*</span>
            </Label>

            <Popover
              open={propertyOpen}
              onOpenChange={setPropertyOpen}
            >
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  className="justify-between w-full"
                >
                  {selectedProperty?.property_name ??
                    (loadingProperties
                      ? "Loading properties..."
                      : "Select property")}

                  <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>

              <PopoverContent className="w-full p-0">

                <Command>

                  <CommandInput placeholder="Search property..." />

                  <CommandEmpty>
                    No property found.
                  </CommandEmpty>

                  <CommandGroup>

                    {properties.map((property) => (
                      <CommandItem
                        key={property.id}
                        value={property.property_name}
                        onSelect={() => {
                          setPropertyId(property.id);
                          setPropertyOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            propertyId === property.id
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />

                        {property.property_name}
                      </CommandItem>
                    ))}

                  </CommandGroup>

                </Command>

              </PopoverContent>

            </Popover>
          </div>

          {/* Name */}

          <div className="space-y-2">
            <Label>
              Risk Assessment Name{" "}
              <span className="text-red-500">*</span>
            </Label>

            <Input
              placeholder="Enter risk assessment name"
              value={riskAssessmentName}
              onChange={(e) =>
                setRiskAssessmentName(e.target.value)
              }
            />
          </div>

          {/* Status */}

          <div className="space-y-2">
            <Label>Status</Label>

            <Select
              value={status}
              onValueChange={setStatus}
            >
              <SelectTrigger>

                <SelectValue />

              </SelectTrigger>

              <SelectContent>

                <SelectItem value="Active">
                  Active
                </SelectItem>

                <SelectItem value="Inactive">
                  Inactive
                </SelectItem>

                <SelectItem value="Maintenance">
                  Maintenance
                </SelectItem>

              </SelectContent>

            </Select>
          </div>

          {/* Notes */}

          <div className="space-y-2">
            <Label>Notes</Label>

            <Textarea
              rows={5}
              placeholder="Optional notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Upload */}

          <div className="space-y-2">

            <Label>Upload Document</Label>

            <Input
              type="file"
              multiple
              onChange={handleAttachmentUpload}
            />

            {uploadingAttachments && (
              <p className="text-sm text-muted-foreground">
                Uploading attachment(s)...
              </p>
            )}

            {uploadedAttachments.length > 0 && (

              <div className="space-y-2">

                  {uploadedAttachments.map(attachment => (

                    <div
                      key={attachment.path}
                      className="flex items-center justify-between border rounded-lg p-3"
                    >
                        <span className="text-sm">{attachment.name}</span>

                        <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            onClick={async () => {
                                try {
                                    await supabase.storage
                                    .from("property-documents")
                                    .remove([attachment.path]);

                                    setUploadedAttachments((prev) =>
                                    prev.filter((item) => item.path !== attachment.path)
                                    );

                                    toast.success("Attachment removed.");
                                } catch (err) {
                                    toast.error(err.message);
                                }
                            }}
                        >
                            ✕
                        </Button>
                    </div>

                  ))}

              </div>

            )}

          </div>

          {/* Buttons */}

          <div className="flex justify-end gap-3">

            <Button
              variant="outline"
              onClick={() => router.back()}
              disabled={loading || uploadingAttachments}
            >
              Cancel
            </Button>

            <Button
              onClick={handleSubmit}
              disabled={loading || uploadingAttachments}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>

          </div>

        </CardContent>

      </Card>

    </div>
  );
}