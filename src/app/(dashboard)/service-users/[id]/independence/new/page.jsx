"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ArrowLeft, Save, Upload, Trash2, FileText, 
  Video, Image as ImageIcon, Loader2, Plus 
} from "lucide-react";
import SignatureCanvas from "react-signature-canvas";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const supabase = createClient();

export default function NewIndependencePage() {
  const router = useRouter();
  const { id } = useParams();

  // --- State ---
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [availableKws, setAvailableKws] = useState([]);
  const [selectedKws, setSelectedKws] = useState(null);
  
  const [sessionTitle, setSessionTitle] = useState("");
  const [extraFiles, setExtraFiles] = useState([]);
  const [notes, setNotes] = useState({ serviceUser: "", supportWorker: "" });
  const [isDragging, setIsDragging] = useState(false);
  
  const userSigRef = useRef(null);
  const workerSigRef = useRef(null);

  useEffect(() => {
    fetchAvailableKws();
  }, [id]);

  const fetchAvailableKws = async () => {
    try {
      const { data, error } = await supabase
        .from("kws_finalized_records")
        .select("*")
        .eq("service_user_id", id)
        .order("session_date", { ascending: false });

      if (error) throw error;
      setAvailableKws(data || []);
    } catch (err) {
      toast.error("Failed to load sessions");
    } finally {
      setLoading(false);
    }
  };

  const handleKwsSelect = (value) => {
    const kws = availableKws.find(k => k.id === value);
    setSelectedKws(kws);
    setSessionTitle(kws.kws_name || "");
  };

  const handleFileUpload = async (filesToUpload) => {
    const files = Array.from(filesToUpload);
    const uploadedFiles = [...extraFiles];

    for (const file of files) {
      const path = `evidence/${id}/${Date.now()}_${file.name}`;
      const { data, error } = await supabase.storage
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

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = () => { setIsDragging(false); };
  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length > 0) handleFileUpload(e.dataTransfer.files);
  };

  const handleSave = async () => {
    if (!selectedKws && !sessionTitle) return toast.error("Please enter a title or select a session");
    
    setSaving(true);
    try {
      const userSig = userSigRef.current.isEmpty() ? null : userSigRef.current.toDataURL();
      const workerSig = workerSigRef.current.isEmpty() ? null : workerSigRef.current.toDataURL();

      const { error } = await supabase
        .from("Independence Journey")
        .insert([{
          service_user_id: id,
          kws_id: selectedKws?.id || null,
          kws_name: sessionTitle,
          session_date: new Date().toISOString(),
          service_user_notes: notes.serviceUser,
          support_worker_notes: notes.supportWorker,
          service_user_signature: userSig,
          support_worker_signature: workerSig,
          additional_evidence: extraFiles,
          media_url: selectedKws?.media_url || null,
          doc_url: selectedKws?.doc_url || null
        }]);

      if (error) throw error;
      toast.success("Milestone Added to Independence Journey!");
      router.back();
    } catch (err) {
      toast.error("Failed to create milestone");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center text-black"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen p-6 text-black">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex justify-between items-center text-black">
          <Button variant="ghost" onClick={() => router.back()} className="text-black">
            <ArrowLeft className="mr-2 h-4" /> Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving} className="bg-black text-white hover:bg-black/90">
            {saving ? <Loader2 className="animate-spin mr-2" /> : <Plus className="mr-2 h-4" />} Create Milestone
          </Button>
        </div>

        <div className="space-y-8">
          <h1 className="text-3xl font-black uppercase tracking-tighter">New Independence Milestone</h1>
          
          {/* Milestone Title - Moved to Top */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest">Milestone Title</Label>
            <Input 
              placeholder="e.g., Journey to Cooking Independently"
              value={sessionTitle} 
              onChange={(e) => setSessionTitle(e.target.value)}
              className="text-2xl font-bold h-14 border-2 border-black/10 focus:border-black bg-white text-black"
            />
          </div>

          {/* Step 1: Link Session (Optional/Secondary) */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest">Link to Existing Key Working Session (Optional)</Label>
            <Select onValueChange={handleKwsSelect}>
              <SelectTrigger className="w-full h-14 border-2 border-black/10 bg-white text-black">
                <SelectValue placeholder="Choose a session to pull data from..." />
              </SelectTrigger>
              <SelectContent>
                {availableKws.map((kws) => (
                  <SelectItem key={kws.id} value={kws.id}>
                    {kws.kws_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Media Indicators (Visible if KWS linked) */}
          {selectedKws && (
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white border border-black/5 rounded-xl flex items-center gap-4">
                <Video className="text-black" />
                <span className="text-xs font-bold">Session Video Linked</span>
              </div>
              <div className="p-4 bg-white border border-black/5 rounded-xl flex items-center gap-4">
                <FileText className="text-black" />
                <span className="text-xs font-bold">Session Document Linked</span>
              </div>
            </div>
          )}

          {/* Evidence Drag & Drop - Always Visible */}
          <div className="space-y-4">
            <Label className="text-[10px] font-black uppercase tracking-widest">Additional Evidence (Photos, Videos, Docs)</Label>
            <div 
              onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}
              className={`relative border-2 border-dashed rounded-2xl p-10 transition-all duration-200 flex flex-col items-center justify-center gap-3 ${isDragging ? "border-black bg-black/5" : "border-black/10 bg-white"}`}
            >
              <Upload className="h-6 w-6 text-black" />
              <p className="text-sm font-bold text-black">Drag and drop evidence here</p>
              <p className="text-[10px] uppercase font-black text-black/40">or click to browse</p>
              <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e.target.files)} />
            </div>

            <div className="grid grid-cols-4 gap-4">
              {extraFiles.map((file, i) => (
                <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden shadow-sm">
                  {file.type?.includes("image") ? (
                    <img src={file.url} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-black p-2 text-center">
                       {file.type?.includes("video") ? <Video size={20} /> : <FileText size={20} />}
                       <span className="text-[8px] mt-1 truncate w-full font-bold">{file.name}</span>
                    </div>
                  )}
                  <button onClick={() => setExtraFiles(extraFiles.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 p-1 bg-black text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Signatures & Notes - Always Visible */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-black/10">
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest">Service User Reflection</Label>
              <Textarea 
                placeholder="How do you feel about this milestone?"
                value={notes.serviceUser}
                onChange={(e) => setNotes({ ...notes, serviceUser: e.target.value })}
                className="min-h-[120px] bg-white border-black/10 text-black"
              />
              <div className="bg-white border-2 border-black/10 rounded-xl p-2">
                <SignatureCanvas ref={userSigRef} penColor="black" canvasProps={{ className: "w-full h-32" }} />
                <div className="flex justify-between items-center mt-2 px-2">
                  <span className="text-[10px] font-bold uppercase text-black">Resident Signature</span>
                  <Button variant="ghost" size="sm" onClick={() => userSigRef.current.clear()} className="text-[10px] h-6 uppercase text-black">Clear</Button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest">Support Worker Comments</Label>
              <Textarea 
                placeholder="Staff observations on progress..."
                value={notes.supportWorker}
                onChange={(e) => setNotes({ ...notes, supportWorker: e.target.value })}
                className="min-h-[120px] bg-white border-black/10 text-black"
              />
              <div className="bg-white border-2 border-black/10 rounded-xl p-2">
                <SignatureCanvas ref={workerSigRef} penColor="black" canvasProps={{ className: "w-full h-32" }} />
                <div className="flex justify-between items-center mt-2 px-2">
                  <span className="text-[10px] font-bold uppercase text-black">Staff Signature</span>
                  <Button variant="ghost" size="sm" onClick={() => workerSigRef.current.clear()} className="text-[10px] h-6 uppercase text-black">Clear</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}