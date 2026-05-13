// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { useRouter, useParams } from "next/navigation";
// import { 
//   ArrowLeft, Save, Upload, Trash2, FileText, 
//   Video, Image as ImageIcon, Loader2, CheckCircle2 
// } from "lucide-react";
// import SignatureCanvas from "react-signature-canvas";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { toast } from "sonner";

// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// const supabase = createClient();

// export default function IndependenceEditPage() {
//   const router = useRouter();
//   const { id, sessionId } = useParams(); // 'id' for service user, 'sessionId' for the specific KWS record

//   // --- State ---
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [sessionTitle, setSessionTitle] = useState("");
//   const [kwsMedia, setKwsMedia] = useState({ doc: null, video: null });
//   const [extraFiles, setExtraFiles] = useState([]); // For many images/docs/videos
//   const [notes, setNotes] = useState({ serviceUser: "", supportWorker: "" });
  
//   // Signature Refs
//   const userSigRef = useRef(null);
//   const workerSigRef = useRef(null);

//   useEffect(() => {
//     fetchSessionData();
//   }, [sessionId]);

//   const fetchSessionData = async () => {
//     try {
//       const { data, error } = await supabase
//         .from("kws_finalized_records")
//         .select("*")
//         .eq("id", sessionId)
//         .single();

//       if (error) throw error;

//       setSessionTitle(data.kws_name || "");
//       setKwsMedia({ doc: data.doc_url, video: data.media_url });
//       setNotes({
//         serviceUser: data.service_user_notes || "",
//         supportWorker: data.support_worker_notes || ""
//       });
//       // Existing extra files if stored in an array column
//       setExtraFiles(data.additional_evidence || []);
//     } catch (err) {
//       toast.error("Failed to load session");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFileUpload = async (e) => {
//     const files = Array.from(e.target.files);
//     const uploadedFiles = [...extraFiles];

//     for (const file of files) {
//       const path = `evidence/${id}/${Date.now()}_${file.name}`;
//       const { data, error } = await supabase.storage
//         .from("kws-attachments")
//         .upload(path, file);

//       if (data) {
//         const { data: urlData } = supabase.storage
//           .from("kws-attachments")
//           .getPublicUrl(path);
//         uploadedFiles.push({ 
//           name: file.name, 
//           url: urlData.publicUrl, 
//           type: file.type 
//         });
//       }
//     }
//     setExtraFiles(uploadedFiles);
//     toast.success("Files uploaded");
//   };

//   const handleSave = async () => {
//     setSaving(true);
//     try {
//       const userSig = userSigRef.current.isEmpty() ? null : userSigRef.current.toDataURL();
//       const workerSig = workerSigRef.current.isEmpty() ? null : workerSigRef.current.toDataURL();

//       const { error } = await supabase
//         .from("kws_finalized_records")
//         .update({
//           kws_name: sessionTitle,
//           service_user_notes: notes.serviceUser,
//           support_worker_notes: notes.supportWorker,
//           service_user_signature: userSig,
//           support_worker_signature: workerSig,
//           additional_evidence: extraFiles,
//         })
//         .eq("id", sessionId);

//       if (error) throw error;
//       toast.success("Independence session updated!");
//       router.back();
//     } catch (err) {
//       toast.error("Save failed");
//     } finally {
//       setSaving(false);
//     }
//   };

//   if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

//   return (
//     <div className="min-h-screen bg-[#fdfbf7] p-6">
//       <div className="max-w-4xl mx-auto space-y-8">
//         {/* Header */}
//         <div className="flex justify-between items-center">
//           <Button variant="ghost" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4" /> Back</Button>
//           <Button onClick={handleSave} disabled={saving} className="bg-black text-white">
//             {saving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-4" />} Save Milestone
//           </Button>
//         </div>

//         {/* Title Input */}
//         <div className="space-y-2">
//           <Label className="text-xs font-black uppercase tracking-widest">Milestone Title</Label>
//           <Input 
//             value={sessionTitle} 
//             onChange={(e) => setSessionTitle(e.target.value)}
//             className="text-2xl font-bold h-14 border-2 border-black/10 focus:border-black"
//           />
//         </div>

//         {/* KWS Media Display */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//           <Card className="border-black/5 shadow-sm">
//             <CardHeader><CardTitle className="text-sm font-bold uppercase">Original KWS Video</CardTitle></CardHeader>
//             <CardContent>
//               {kwsMedia.video ? (
//                 <video controls className="w-full rounded-lg bg-black aspect-video">
//                   <source src={kwsMedia.video} type="video/mp4" />
//                 </video>
//               ) : <div className="h-32 flex items-center justify-center bg-gray-50 text-gray-400 italic">No video found</div>}
//             </CardContent>
//           </Card>

//           <Card className="border-black/5 shadow-sm">
//             <CardHeader><CardTitle className="text-sm font-bold uppercase">Original Document</CardTitle></CardHeader>
//             <CardContent>
//               {kwsMedia.doc ? (
//                 <Button variant="outline" className="w-full h-24 border-dashed border-2" onClick={() => window.open(kwsMedia.doc, "_blank")}>
//                   <FileText className="mr-2" /> View KWS Document
//                 </Button>
//               ) : <div className="h-24 flex items-center justify-center bg-gray-50 text-gray-400 italic">No document found</div>}
//             </CardContent>
//           </Card>
//         </div>

//         {/* Multi-File Upload Section */}
//         <div className="space-y-4">
//           <div className="flex justify-between items-center">
//             <Label className="text-xs font-black uppercase tracking-widest">Additional Evidence (Photos, Videos, Docs)</Label>
//             <Button variant="outline" className="relative cursor-pointer">
//               <Upload className="mr-2 h-4" /> Upload Files
//               <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
//             </Button>
//           </div>
//           <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
//             {extraFiles.map((file, i) => (
//               <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden shadow-sm">
//                 {file.type?.includes("image") ? (
//                   <img src={file.url} className="w-full h-full object-cover" alt="evidence" />
//                 ) : (
//                   <div className="flex flex-col items-center justify-center h-full text-black/40 p-2 text-center">
//                     {file.type?.includes("video") ? <Video size={24} /> : <FileText size={24} />}
//                     <span className="text-[10px] mt-2 truncate w-full">{file.name}</span>
//                   </div>
//                 )}
//                 <button 
//                   onClick={() => setExtraFiles(extraFiles.filter((_, idx) => idx !== i))}
//                   className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
//                 >
//                   <Trash2 size={12} />
//                 </button>
//               </div>
//             ))}
//           </div>
//         </div>

//         {/* Notes and Signatures Section */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-black/5">
//           {/* Service User Section */}
//           <div className="space-y-4">
//             <Label className="text-xs font-black uppercase tracking-widest text-[#123d2b]">Service User Reflection</Label>
//             <Textarea 
//               placeholder="How do you feel about this milestone?" 
//               value={notes.serviceUser}
//               onChange={(e) => setNotes({ ...notes, serviceUser: e.target.value })}
//               className="min-h-[120px] bg-white"
//             />
//             <div className="bg-white border-2 border-black/10 rounded-xl p-2">
//               <SignatureCanvas 
//                 ref={userSigRef}
//                 penColor="black"
//                 canvasProps={{ className: "w-full h-32 rounded-lg" }}
//               />
//               <div className="flex justify-between items-center mt-2 px-2">
//                 <span className="text-[10px] font-bold uppercase text-black/40">Resident Signature</span>
//                 <Button variant="ghost" size="sm" onClick={() => userSigRef.current.clear()} className="text-[10px] h-6 uppercase">Clear</Button>
//               </div>
//             </div>
//           </div>

//           {/* Support Worker Section */}
//           <div className="space-y-4">
//             <Label className="text-xs font-black uppercase tracking-widest text-[#123d2b]">Support Worker Comments</Label>
//             <Textarea 
//               placeholder="Observer notes on independence progress..." 
//               value={notes.supportWorker}
//               onChange={(e) => setNotes({ ...notes, supportWorker: e.target.value })}
//               className="min-h-[120px] bg-white"
//             />
//             <div className="bg-white border-2 border-black/10 rounded-xl p-2">
//               <SignatureCanvas 
//                 ref={workerSigRef}
//                 penColor="black"
//                 canvasProps={{ className: "w-full h-32 rounded-lg" }}
//               />
//               <div className="flex justify-between items-center mt-2 px-2">
//                 <span className="text-[10px] font-bold uppercase text-black/40">Staff Signature</span>
//                 <Button variant="ghost" size="sm" onClick={() => workerSigRef.current.clear()} className="text-[10px] h-6 uppercase">Clear</Button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { 
  ArrowLeft, Save, Upload, Trash2, FileText, 
  Video, Image as ImageIcon, Loader2, CheckCircle2 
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
  const { id, sessionId } = useParams(); // 'id' for service user, 'sessionId' for the specific KWS record

  // --- State ---
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sessionTitle, setSessionTitle] = useState("");
  const [kwsMedia, setKwsMedia] = useState({ doc: null, video: null });
  const [extraFiles, setExtraFiles] = useState([]); // For many images/docs/videos
  const [notes, setNotes] = useState({ serviceUser: "", supportWorker: "" });
  const [isDragging, setIsDragging] = useState(false);
  
  // Signature Refs
  const userSigRef = useRef(null);
  const workerSigRef = useRef(null);

  useEffect(() => {
    fetchSessionData();
  }, [sessionId]);

  const fetchSessionData = async () => {
    try {
      const { data, error } = await supabase
        .from("kws_finalized_records")
        .select("*")
        .eq("id", sessionId)
        .single();

      if (error) throw error;

      setSessionTitle(data.kws_name || "");
      setKwsMedia({ doc: data.doc_url, video: data.media_url });
      setNotes({
        serviceUser: data.service_user_notes || "",
        supportWorker: data.support_worker_notes || ""
      });
      // Existing extra files if stored in an array column
      setExtraFiles(data.additional_evidence || []);
    } catch (err) {
      toast.error("Failed to load session");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (filesToUpload) => {
    const files = Array.from(filesToUpload);
    const uploadedFiles = [...extraFiles];

    for (const file of files) {
      const path = `evidence/${id}/${Date.now()}_${file.name}`;
      const { data, error } = await supabase.storage
        .from("Independence Journey") // Updated Bucket Name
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

  // Drag and Drop Handlers
  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const userSig = userSigRef.current.isEmpty() ? null : userSigRef.current.toDataURL();
      const workerSig = workerSigRef.current.isEmpty() ? null : workerSigRef.current.toDataURL();

      const { error } = await supabase
        .from("Independence Journey") // Updated Table Name
        .update({
          kws_name: sessionTitle,
          service_user_notes: notes.serviceUser,
          support_worker_notes: notes.supportWorker,
          service_user_signature: userSig,
          support_worker_signature: workerSig,
          additional_evidence: extraFiles,
        })
        .eq("id", sessionId);

      if (error) throw error;
      toast.success("Independence session updated!");
      router.back();
    } catch (err) {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="min-h-screen bg-[#fdfbf7] p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <Button variant="ghost" onClick={() => router.back()}><ArrowLeft className="mr-2 h-4" /> Back</Button>
          <Button onClick={handleSave} disabled={saving} className="bg-black text-white">
            {saving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-4" />} Save Milestone
          </Button>
        </div>

        {/* Title Input */}
        <div className="space-y-2">
          <Label className="text-xs font-black uppercase tracking-widest">Milestone Title</Label>
          <Input 
            value={sessionTitle} 
            onChange={(e) => setSessionTitle(e.target.value)}
            className="text-2xl font-bold h-14 border-2 border-black/10 focus:border-black"
          />
        </div>

        {/* KWS Media Display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-black/5 shadow-sm">
            <CardHeader><CardTitle className="text-sm font-bold uppercase">Original KWS Video</CardTitle></CardHeader>
            <CardContent>
              {kwsMedia.video ? (
                <video controls className="w-full rounded-lg bg-black aspect-video">
                  <source src={kwsMedia.video} type="video/mp4" />
                </video>
              ) : <div className="h-32 flex items-center justify-center bg-gray-50 text-gray-400 italic">No video found</div>}
            </CardContent>
          </Card>

          <Card className="border-black/5 shadow-sm">
            <CardHeader><CardTitle className="text-sm font-bold uppercase">Original Document</CardTitle></CardHeader>
            <CardContent>
              {kwsMedia.doc ? (
                <Button variant="outline" className="w-full h-24 border-dashed border-2" onClick={() => window.open(kwsMedia.doc, "_blank")}>
                  <FileText className="mr-2" /> View KWS Document
                </Button>
              ) : <div className="h-24 flex items-center justify-center bg-gray-50 text-gray-400 italic">No document found</div>}
            </CardContent>
          </Card>
        </div>

        {/* Multi-File Upload Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <Label className="text-xs font-black uppercase tracking-widest">Additional Evidence (Photos, Videos, Docs)</Label>
            <Button variant="outline" className="relative cursor-pointer">
              <Upload className="mr-2 h-4" /> Upload Files
              <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} />
            </Button>
          </div>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
            {extraFiles.map((file, i) => (
              <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden shadow-sm">
                {file.type?.includes("image") ? (
                  <img src={file.url} className="w-full h-full object-cover" alt="evidence" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-black/40 p-2 text-center">
                    {file.type?.includes("video") ? <Video size={24} /> : <FileText size={24} />}
                    <span className="text-[10px] mt-2 truncate w-full">{file.name}</span>
                  </div>
                )}
                <button 
                  onClick={() => setExtraFiles(extraFiles.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Drag and Drop Upload Section */}
        <div className="space-y-4 text-black">
          <Label className="text-xs font-black uppercase tracking-widest text-black">Additional Evidence</Label>
          
          <div 
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            className={`
              relative border-2 border-dashed rounded-2xl p-10 transition-all duration-200 flex flex-col items-center justify-center gap-3
              ${isDragging ? "border-black bg-black/5" : "border-black/10 bg-white"}
            `}
          >
            <div className="p-3 bg-black/5 rounded-full">
              <Upload className="h-6 w-6 text-black" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-black">Drag and drop files here</p>
              <p className="text-[10px] uppercase font-black text-black/40">or click to browse from your device</p>
            </div>
            <input 
              type="file" 
              multiple 
              className="absolute inset-0 opacity-0 cursor-pointer" 
              onChange={(e) => handleFileUpload(e.target.files)} 
            />
          </div>

          <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
            {extraFiles.map((file, i) => (
              <div key={i} className="group relative aspect-square bg-white border border-black/10 rounded-xl overflow-hidden shadow-sm">
                {file.type?.includes("image") ? (
                  <img src={file.url} className="w-full h-full object-cover" alt="evidence" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-black p-2 text-center">
                    {file.type?.includes("video") ? <Video size={24} className="text-black" /> : <FileText size={24} className="text-black" />}
                    <span className="text-[10px] mt-2 truncate w-full font-bold text-black">{file.name}</span>
                  </div>
                )}
                <button 
                  onClick={() => setExtraFiles(extraFiles.filter((_, idx) => idx !== i))}
                  className="absolute top-1 right-1 p-1 bg-black text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Notes and Signatures Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-black/5">
          {/* Service User Section */}
          <div className="space-y-4">
            <Label className="text-xs font-black uppercase tracking-widest text-[#123d2b]">Service User Reflection</Label>
            <Textarea 
              placeholder="How do you feel about this milestone?" 
              value={notes.serviceUser}
              onChange={(e) => setNotes({ ...notes, serviceUser: e.target.value })}
              className="min-h-[120px] bg-white"
            />
            <div className="bg-white border-2 border-black/10 rounded-xl p-2">
              <SignatureCanvas 
                ref={userSigRef}
                penColor="black"
                canvasProps={{ className: "w-full h-32 rounded-lg" }}
              />
              <div className="flex justify-between items-center mt-2 px-2">
                <span className="text-[10px] font-bold uppercase text-black/40">Resident Signature</span>
                <Button variant="ghost" size="sm" onClick={() => userSigRef.current.clear()} className="text-[10px] h-6 uppercase">Clear</Button>
              </div>
            </div>
          </div>

          {/* Support Worker Section */}
          <div className="space-y-4">
            <Label className="text-xs font-black uppercase tracking-widest text-[#123d2b]">Support Worker Comments</Label>
            <Textarea 
              placeholder="Observer notes on independence progress..." 
              value={notes.supportWorker}
              onChange={(e) => setNotes({ ...notes, supportWorker: e.target.value })}
              className="min-h-[120px] bg-white"
            />
            <div className="bg-white border-2 border-black/10 rounded-xl p-2">
              <SignatureCanvas 
                ref={workerSigRef}
                penColor="black"
                canvasProps={{ className: "w-full h-32 rounded-lg" }}
              />
              <div className="flex justify-between items-center mt-2 px-2">
                <span className="text-[10px] font-bold uppercase text-black/40">Staff Signature</span>
                <Button variant="ghost" size="sm" onClick={() => workerSigRef.current.clear()} className="text-[10px] h-6 uppercase">Clear</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}