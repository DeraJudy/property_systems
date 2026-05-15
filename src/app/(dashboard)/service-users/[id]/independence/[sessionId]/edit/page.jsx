
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ArrowLeft, Save, Upload, Trash2, FileText, 
  Video, Image as ImageIcon, Loader2 
} from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const supabase = createClient();

export default function IndependenceEditPage() {
  const router = useRouter();
  const { id, sessionId } = useParams(); // sessionId refers to the record ID in Independence Journey

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sessionTitle, setSessionTitle] = useState("");
  const [kwsMedia, setKwsMedia] = useState({ doc: null, video: null });
  const [extraFiles, setExtraFiles] = useState([]);
  const [notes, setNotes] = useState({ serviceUser: "", supportWorker: "" });
  const [isDragging, setIsDragging] = useState(false);
  
  const userSigRef = useRef(null);
  const workerSigRef = useRef(null);

  useEffect(() => {
    if (sessionId) fetchSessionData();
  }, [sessionId]);

  const fetchSessionData = async () => {
    try {
      setLoading(true);

      // 1. Fetch from Independence Journey
      const { data: journeyData, error: journeyError } = await supabase
        .from("Independence Journey")
        .select("*")
        .eq("id", sessionId)
        .single();

      let record = journeyData;

      // 2. Fallback to KWS Records if not found
      if (journeyError || !journeyData) {
        const { data: kwsData, error: kwsError } = await supabase
          .from("kws_finalized_records")
          .select("*")
          .eq("id", sessionId)
          .single();

        if (kwsError) throw new Error("Session not found");
        record = kwsData;
      }

      // 3. Map basic data to state
      setSessionTitle(record.kws_name || "");
      setKwsMedia({ 
        doc: record.doc_url || null, 
        video: record.media_url || null 
      });
      setNotes({
        serviceUser: record.service_user_notes || "",
        supportWorker: record.support_worker_notes || ""
      });
      setExtraFiles(record.additional_evidence || []);

      // 4. Load Signatures into Canvas Refs
      // We use a small timeout to ensure the DOM nodes for the canvases exist
      setTimeout(() => {
        if (record.service_user_signature && userSigRef.current) {
          userSigRef.current.fromDataURL(record.service_user_signature);
        }
        if (record.support_worker_signature && workerSigRef.current) {
          workerSigRef.current.fromDataURL(record.support_worker_signature);
        }
      }, 100);

    } catch (err) {
      console.error(err);
      toast.error("Failed to load session details");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (filesToUpload) => {
    const files = Array.from(filesToUpload);
    const uploadedFiles = [...extraFiles];

    for (const file of files) {
      const path = `evidence/${id}/${Date.now()}_${file.name}`;
      const { data } = await supabase.storage
        .from("Independence Journey")
        .upload(path, file);

      if (data) {
        const { data: urlData } = supabase.storage
          .from("Independence Journey")
          .getPublicUrl(path);
          
        uploadedFiles.push({ 
          name: file.name, 
          url: urlData.publicUrl, 
          type: file.type 
        });
      }
    }
    setExtraFiles(uploadedFiles);
    toast.success("Files uploaded");
  };

  const handleSave = async () => {
  setSaving(true);
  try {
    const userSig = userSigRef.current?.isEmpty() ? null : userSigRef.current?.toDataURL();
    const workerSig = workerSigRef.current?.isEmpty() ? null : workerSigRef.current?.toDataURL();

    // Prepare the payload WITHOUT 'updated_at' 
    // unless you manually add it to your DB table
    const payload = {
      kws_name: sessionTitle,
      service_user_notes: notes.serviceUser,
      support_worker_notes: notes.supportWorker,
      service_user_signature: userSig,
      support_worker_signature: workerSig,
      additional_evidence: extraFiles,
      service_user_id: id,
      media_url: kwsMedia.video, 
      doc_url: kwsMedia.doc
      // REMOVED updated_at here
    };

    const { data: checkExisting } = await supabase
      .from("Independence Journey")
      .select("id")
      .eq("id", sessionId)
      .maybeSingle();

    let finalError;

    if (checkExisting) {
      const { error } = await supabase
        .from("Independence Journey")
        .update(payload)
        .eq("id", sessionId);
      finalError = error;
    } else {
      // For KWS records being saved for the first time
      const { error } = await supabase
        .from("Independence Journey")
        .insert([{ ...payload, id: sessionId }]);
      finalError = error;
    }

    if (finalError) throw finalError;

    toast.success("Milestone saved successfully!");
    router.back();
  } catch (err) {
    console.error("Full Save Error Object:", err);
    toast.error(`Save failed: ${err.message}`);
  } finally {
    setSaving(false);
  }
};

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen p-6 text-black">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <Button variant="ghost" onClick={() => router.back()} className="text-black">
            <ArrowLeft className="mr-2 h-4" /> Back
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-black text-white hover:bg-black/90">
            {saving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-4" />} Save Changes
          </Button>
        </div>

        {/* Form Content */}
        <div className="space-y-2">
          <Label className="text-[10px] font-black uppercase tracking-widest">Milestone Title</Label>
          <Input 
            value={sessionTitle} 
            onChange={(e) => setSessionTitle(e.target.value)}
            className="text-2xl font-bold h-14 border-2 border-black/10 focus:border-black bg-white text-black"
          />
        </div>

        {/* Linked Media (Read Only from original KWS) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-black/5 shadow-sm bg-white">
            <CardHeader><CardTitle className="text-[10px] font-black uppercase">Linked Video</CardTitle></CardHeader>
            <CardContent>
              {kwsMedia.video ? (
                <video controls className="w-full rounded-lg bg-black aspect-video">
                  <source src={kwsMedia.video} type="video/mp4" />
                </video>
              ) : <div className="h-32 flex items-center justify-center bg-gray-50 text-gray-400 italic text-xs">No video linked</div>}
            </CardContent>
          </Card>

          <Card className="border-black/5 shadow-sm bg-white">
            <CardHeader><CardTitle className="text-[10px] font-black uppercase">Linked Document</CardTitle></CardHeader>
            <CardContent>
              {kwsMedia.doc ? (
                <Button variant="outline" className="w-full h-24 border-dashed border-2 text-black" onClick={() => window.open(kwsMedia.doc, "_blank")}>
                  <FileText className="mr-2" /> View KWS Document
                </Button>
              ) : <div className="h-24 flex items-center justify-center bg-gray-50 text-gray-400 italic text-xs">No document linked</div>}
            </CardContent>
          </Card>
        </div>

        {/* Evidence Upload */}
        <div className="space-y-4">
          <Label className="text-[10px] font-black uppercase tracking-widest">Additional Evidence</Label>
          <div 
            className="relative border-2 border-dashed border-black/10 rounded-2xl p-10 flex flex-col items-center justify-center gap-3 bg-white"
          >
            <Upload className="h-6 w-6 text-black" />
            <p className="text-sm font-bold text-black">Upload or drop new files</p>
            <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e.target.files)} />
          </div>

          <div className="grid grid-cols-4 gap-4">
            {extraFiles.map((file, i) => (
              <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden">
                {file.type?.includes("image") ? (
                  <img src={file.url} className="w-full h-full object-cover" alt="evidence" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-black p-2">
                    {file.type?.includes("video") ? <Video size={20} /> : <FileText size={20} />}
                    <span className="text-[8px] mt-1 truncate w-full font-bold">{file.name}</span>
                  </div>
                )}
                <button 
                  onClick={() => setExtraFiles(extraFiles.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 p-1 bg-black text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={10} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Reflections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-black/10">
          <div className="space-y-4">
            <Label className="text-[10px] font-black uppercase tracking-widest">Service User Reflection</Label>
            <Textarea 
              value={notes.serviceUser}
              onChange={(e) => setNotes({ ...notes, serviceUser: e.target.value })}
              className="min-h-30 bg-white border-black/10 text-black"
            />
            <div className="bg-white border-2 border-black/10 rounded-xl p-2">
              <SignatureCanvas ref={userSigRef} penColor="black" canvasProps={{ className: "w-full h-32" }} />
              <Button variant="ghost" size="sm" onClick={() => userSigRef.current.clear()} className="w-full text-[10px] uppercase text-black">Clear Signature</Button>
            </div>
          </div>

          <div className="space-y-4">
            <Label className="text-[10px] font-black uppercase tracking-widest">Support Worker Comments</Label>
            <Textarea 
              value={notes.supportWorker}
              onChange={(e) => setNotes({ ...notes, supportWorker: e.target.value })}
              className="min-h-30 bg-white border-black/10 text-black"
            />
            <div className="bg-white border-2 border-black/10 rounded-xl p-2">
              <SignatureCanvas ref={workerSigRef} penColor="black" canvasProps={{ className: "w-full h-32" }} />
              <Button variant="ghost" size="sm" onClick={() => workerSigRef.current.clear()} className="w-full text-[10px] uppercase text-black">Clear Signature</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}