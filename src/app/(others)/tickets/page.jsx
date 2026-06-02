// "use client";
// import { useState, useEffect, useRef } from "react";
// import { createClient } from "@/lib/superbase/clientUtils";
// import { useEditor, EditorContent } from "@tiptap/react";
// import StarterKit from "@tiptap/starter-kit";
// import Navbar from "@/components/Navbar";

// export default function Ticket() {
//   const supabase = createClient();

//   // Navigation Routing States: 'selection' | 'camera_stream' | 'camera_preview' | 'form'
//   const [view, setView] = useState("selection");
//   const [loading, setLoading] = useState(false);
//   const [currentUser, setCurrentUser] = useState("");
//   const [users, setUsers] = useState([]); // Holds fetched user lists

//   // Camera & Image Stream Capturing References
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);
//   const streamRef = useRef(null);
//   const [capturedImage, setCapturedImage] = useState(null);

//   const [formData, setFormData] = useState({
//     fromUser: "",
//     assignedTo: "", // Track selected assignee
//     subject: "",
//     type: "Bug",
//     status: "Open",
//     priority: "Medium",
//   });

//   // Initialize Tiptap WYSIWYG Engine (Empty by default)
//   const editor = useEditor({
//     extensions: [StarterKit],
//     content: "",
//     editorProps: {
//       attributes: {
//         class: "prose prose-sm prose-stone max-w-none focus:outline-none min-h-[180px] p-4 text-zinc-100 bg-zinc-950 outline-none rounded-md border border-zinc-800 focus:border-amber-500/50 transition",
//       },
//     },
//   });

//   // Fetch logged-in user details with metadata and profile fallback parsing
//   useEffect(() => {
//     const getActiveUser = async () => {
//       const {
//         data: { user },
//         error: authError,
//       } = await supabase.auth.getUser();

//       if (authError || !user) {
//         setCurrentUser("Guest User");
//         return;
//       }

//       const metadataName =
//         user.user_metadata?.full_name || user.user_metadata?.name;

//       if (metadataName) {
//         setCurrentUser(metadataName);
//       } else {
//         const { data: profile } = await supabase
//           .from("profiles")
//           .select("full_name")
//           .eq("id", user.id)
//           .single();

//         if (profile?.full_name) {
//           setCurrentUser(profile.full_name);
//         } else {
//           setCurrentUser(user.email || "Active User");
//         }
//       }
//     };

//     getActiveUser();
//   }, []);

//   // Fetch everyone in the profiles database layer for the "To" selection list
//   useEffect(() => {
//     async function fetchUsers() {
//       const { data, error } = await supabase
//         .from("profiles")
//         .select("id, full_name, email");

//       if (!error && data) {
//         setUsers(data);
//       }
//     }
//     fetchUsers();
//   }, []);

//   // Activating Device Camera Hardware Layer
//   const startCamera = async () => {
//     setView("camera_stream");
//     setCapturedImage(null);
//     try {
//       const mediaStream = await navigator.mediaDevices.getUserMedia({
//         video: { facingMode: "environment" },
//         audio: false,
//       });
//       streamRef.current = mediaStream;
//       if (videoRef.current) {
//         videoRef.current.srcObject = mediaStream;
//       }
//     } catch (err) {
//       alert("Hardware Interface Failure: Unable to access camera system.");
//       setView("selection");
//     }
//   };

//   // Stop active hardware video frame capture loops
//   const stopCamera = () => {
//     if (streamRef.current) {
//       streamRef.current.getTracks().forEach((track) => track.stop());
//       streamRef.current = null;
//     }
//   };

//   // Capturing the Video Frame into a Canvas Asset Matrix
//   const captureSnapshot = () => {
//     if (videoRef.current && canvasRef.current) {
//       const video = videoRef.current;
//       const canvas = canvasRef.current;
//       const context = canvas.getContext("2d");

//       canvas.width = video.videoWidth;
//       canvas.height = video.videoHeight;
//       context.drawImage(video, 0, 0, canvas.width, canvas.height);

//       const dataUrl = canvas.toDataURL("image/jpeg");
//       setCapturedImage(dataUrl);
//       stopCamera();
//       setView("camera_preview");
//     }
//   };

//   // Inject content payloads directly into active text area structures
//   const handleAcceptScanPayload = () => {
//     setView("form");
//     setFormData((prev) => ({
//       ...prev,
//       subject: `Automated Document Scan - ${new Date().toLocaleDateString()}`,
//     }));

//     if (editor) {
//       editor.commands.setContent(`
//         <h3>Automated Document Scan Content Block</h3>
//         <p>Please type summary details here...</p>
//       `);
//     }
//   };

//   const uploadScanToStorage = async (base64Data) => {
//   if (!base64Data) return null;

//   try {
//     // 1. Convert base64 DataURL into a Blob object
//     const response = await fetch(base64Data);
//     const blob = await response.blob();

//     // 2. Generate a unique filename using timestamps
//     const fileName = `scan_${Date.now()}.jpg`;

//     // 3. Upload raw file to your Supabase storage bucket
//     const { data, error } = await supabase.storage
//       .from("ticket-scans")
//       .upload(fileName, blob, {
//         contentType: "image/jpeg",
//         cacheControl: "3600",
//         upsert: false
//       });

//     if (error) throw error;

//     // 4. Retrieve and return the public distribution URL
//     const { data: publicUrlData } = supabase.storage
//       .from("ticket-scans")
//       .getPublicUrl(fileName);

//     return publicUrlData.publicUrl;
//   } catch (err) {
//     console.error("Storage upload failure:", err);
//     return null;
//   }
// };

//   // SUBMIT HANDLER: Saves the payload safely into your tickets database table
//   const handleSubmitTicket = async (e) => {
//   e.preventDefault();
//   if (!editor) return;

//   setLoading(true);
//   const rawHtmlDescription = editor.getHTML();

//   // 1. Upload snapshot first if one exists, otherwise fallback to null
//   let finalStorageUrl = null;
//   if (capturedImage) {
//     finalStorageUrl = await uploadScanToStorage(capturedImage);
//     if (!finalStorageUrl) {
//       alert("Warning: Image asset failed to save. Progressing with text only.");
//     }
//   }

//   // 2. Write the metadata record directly to the collection engine
//   const { error } = await supabase.from("tickets").insert([
//     {
//       from_user: formData.fromUser,
//       written_by: currentUser,
//       assigned_to: formData.assignedTo,
//       subject: formData.subject,
//       type: formData.type,
//       status: formData.status,
//       priority: formData.priority,
//       description: rawHtmlDescription,
//       scan_attachment_url: finalStorageUrl, // <-- Now perfectly saves a clean URL link like "https://yourproject.supabase.co/storage/v1/object/public/..."
//     },
//   ]);

//   if (error) {
//     alert(`Error creating ticket: ${error.message}`);
//     setLoading(false);
//   } else {
//     alert("Ticket successfully created inside Kenley Core!");
//     setView("selection");
//     setCapturedImage(null);
//     editor.commands.setContent("");
//     setFormData({
//       fromUser: "",
//       assignedTo: "",
//       subject: "",
//       type: "Bug",
//       status: "Open",
//       priority: "Medium",
//     });
//     setLoading(false);
//   }
// };

//   return (
//     <main className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-amber-200 selection:text-zinc-900">
//       <Navbar />

//       <canvas ref={canvasRef} className="hidden" />

//       <div className="max-w-4xl mx-auto p-8 bg-zinc-900 text-zinc-100 rounded-xl shadow-2xl border border-zinc-800/80 my-10">

//         {/* PHASE 1: ROUTE ENTRY SELECTION BLOCK */}
//         {view === "selection" && (
//           <div className="text-center py-16">
//             <h2 className="text-3xl font-bold mb-3 text-amber-100 tracking-tight">Kenley Ticket Management</h2>
//             <p className="text-zinc-400 mb-10 max-w-md mx-auto text-sm tracking-wide">
//               Deploy structural issue logs or ingest physical documentation assets directly into the core engine pipeline.
//             </p>
//             <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-sm mx-auto">
//               <button
//                 type="button"
//                 onClick={() => setView("form")}
//                 className="w-full px-6 py-3.5 bg-zinc-800 hover:bg-zinc-700 hover:text-amber-100 border border-zinc-700 transition rounded-md font-medium text-sm shadow-md"
//               >
//                 Create Ticket
//               </button>
//               <button
//                 type="button"
//                 onClick={startCamera}
//                 className="w-full px-6 py-3.5 bg-amber-50 hover:bg-amber-100 text-zinc-900 transition rounded-md font-semibold text-sm shadow-md flex items-center justify-center gap-2"
//               >
//                 Scan Document
//               </button>
//             </div>
//           </div>
//         )}

//         {/* PHASE 2: CAMERA CAPTURE HUB */}
//         {view === "camera_stream" && (
//           <div className="py-4 text-center">
//             <h3 className="text-lg font-medium mb-4 text-amber-200/90 tracking-wide">Target Scanning Window</h3>
//             <div className="relative max-w-xl mx-auto rounded-lg overflow-hidden border border-zinc-800 bg-black shadow-inner">
//               <video ref={videoRef} autoPlay playsInline className="w-full h-auto object-cover" />
//               <div className="absolute inset-0 border-[24px] border-zinc-950/60 pointer-events-none flex items-center justify-center">
//                 <div className="w-full h-full border border-amber-400/30 rounded-sm" />
//               </div>
//             </div>
//             <div className="flex justify-center gap-3 mt-8">
//               <button
//                 type="button"
//                 onClick={captureSnapshot}
//                 className="px-6 py-3 bg-amber-50 hover:bg-amber-100 text-zinc-900 font-semibold text-sm rounded-md shadow transition"
//               >
//                 📸 Capture Snapshot Frame
//               </button>
//               <button
//                 type="button"
//                 onClick={() => { stopCamera(); setView("selection"); }}
//                 className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium text-sm rounded-md transition"
//               >
//                 Cancel Ingestion
//               </button>
//             </div>
//           </div>
//         )}

//         {/* PHASE 3: INTERMEDIATE SNAPSHOT PREVIEW STRUCT */}
//         {view === "camera_preview" && (
//           <div className="py-4 text-center">
//             <h3 className="text-xl font-medium mb-2 text-amber-100">Review Image Asset Data</h3>
//             <p className="text-xs text-zinc-400 mb-8">Verify text legibility before parsing asset to processing fields.</p>

//             <div className="max-w-md mx-auto bg-zinc-950 p-3 rounded-lg border border-zinc-800 shadow-xl">
//               {capturedImage && (
//                 <img src={capturedImage} alt="Captured Document Preview Log" className="w-full h-auto rounded border border-zinc-800 object-contain max-h-72" />
//               )}
//             </div>

//             <div className="flex justify-center gap-3 mt-8">
//               <button
//                 type="button"
//                 onClick={handleAcceptScanPayload}
//                 className="px-6 py-3 bg-amber-50 hover:bg-amber-100 text-zinc-900 font-semibold text-sm rounded-md shadow transition"
//               >
//                 Yes, Proceed with Document
//               </button>
//               <button
//                 type="button"
//                 onClick={startCamera}
//                 className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium text-sm rounded-md transition border border-zinc-700"
//               >
//                 🔄 Redo Snapshot Frame
//               </button>
//             </div>
//           </div>
//         )}

//         {/* PHASE 4: TICKETING VIEW FORM */}
//         {view === "form" && (
//           <form onSubmit={handleSubmitTicket} className="space-y-6 py-9">
//             <div className="flex justify-between items-center border-b border-zinc-800 pb-5">
//               <h2 className="text-xl font-semibold text-amber-100 tracking-wide">Create New Kenley Ticket</h2>
//               <button
//                 type="button"
//                 onClick={() => { stopCamera(); setView("selection"); }}
//                 className="text-xs text-zinc-400 hover:text-amber-100 border border-zinc-800 bg-zinc-950 px-3 py-2 rounded-md transition"
//               >
//                 ← Back to Core Menu
//               </button>
//             </div>

//             {/* Injected Hardware Asset Thumbnail Preview Layer */}
//             {capturedImage && (
//               <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800/80 flex flex-col md:flex-row items-center gap-4">
//                 <div className="w-20 h-20 rounded border border-zinc-800 bg-zinc-900 overflow-hidden flex-shrink-0">
//                   <img src={capturedImage} alt="Ingested Preview attachment" className="w-full h-full object-cover" />
//                 </div>
//                 <div className="text-center md:text-left">
//                   <h4 className="text-sm font-medium text-amber-200/90">Hardware Scan Connected</h4>
//                   <p className="text-xs text-zinc-400 mt-1 max-w-md leading-relaxed">
//                     Captured frame data is locked to the ticket pipeline and will upload seamlessly upon log creation.
//                   </p>
//                 </div>
//                 <button
//                   type="button"
//                   onClick={() => setCapturedImage(null)}
//                   className="ml-auto text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 px-3 py-2 rounded transition"
//                 >
//                   Detach Scan
//                 </button>
//               </div>
//             )}

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//               <div>
//                 <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">From (Requester)</label>
//                 <input type="text" required placeholder="Name or email address" value={formData.fromUser} onChange={(e) => setFormData({ ...formData, fromUser: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition" />
//               </div>

//               <div>
//                 <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">Written-By (Logged In)</label>
//                 <div className="w-full bg-zinc-800/30 border border-zinc-800/50 rounded px-3 py-2.5 min-h-[42px] flex items-center">
//                   <p className="text-sm font-semibold text-[#123d2b]"> {currentUser || "Loading identity..."} </p>
//                 </div>
//               </div>

//               {/* To (Assignee) Dropdown Configuration */}
//               <div className="md:col-span-2">
//                 <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">To (Assignee)</label>
//                 <select required value={formData.assignedTo} onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition bg-zinc-950">
//                   <option value="" disabled>Select internal staff recipient...</option>
//                   {users.map((profile) => (
//                     <option key={profile.id} value={profile.full_name || profile.email}>
//                       {profile.full_name || profile.email}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="md:col-span-2">
//                 <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">Subject Heading</label>
//                 <input type="text" required placeholder="Brief title of the incident" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition" />
//               </div>
//               <div>
//                 <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">Issue Logging Type</label>
//                 <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition bg-zinc-950">
//                   <option>Bug</option>
//                   <option>Feature Request</option>
//                   <option>IT Support</option>
//                   <option>Billing</option>
//                 </select>
//               </div>
//               <div>
//                 <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">Priority Scale</label>
//                 <select value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition bg-zinc-950">
//                   <option>Low</option>
//                   <option>Medium</option>
//                   <option>High</option>
//                   <option>Urgent</option>
//                 </select>
//               </div>
//             </div>

//             {/* TIPTAP RICH EDITOR MODULE */}
//             <div>
//               <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
//                 Pipeline Issue Description <span className="text-amber-400/80">*</span>
//               </label>
//               <div className="w-full flex flex-col">
//                 <EditorContent editor={editor} />
//               </div>
//             </div>

//             <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800/60">
//               <button
//                 type="button"
//                 onClick={() => { stopCamera(); setView("selection"); }}
//                 className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-sm font-medium transition"
//               >
//                 Cancel Process
//               </button>
//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="px-5 py-2.5 bg-amber-50 hover:bg-amber-100 disabled:opacity-40 text-zinc-900 rounded text-sm font-semibold shadow-md transition"
//               >
//                 {loading ? "Syncing..." : "Submit Ticket Engine"}
//               </button>
//             </div>
//           </form>
//         )}
//       </div>
//     </main>
//   );
// }

"use client";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/superbase/clientUtils";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Navbar from "@/components/Navbar";
import { toast, Toaster } from "sonner"; // Imported both the utility and toaster wrapper

export default function Ticket() {
  const supabase = createClient();

  // Navigation Routing States: 'selection' | 'camera_stream' | 'camera_preview' | 'form'
  const [view, setView] = useState("selection");
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState("");
  const [users, setUsers] = useState([]); // Holds fetched user lists

  // Camera & Image Stream Capturing References
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [capturedImage, setCapturedImage] = useState(null);

  const [formData, setFormData] = useState({
    fromUser: "",
    assignedTo: "", // Track selected assignee
    subject: "",
    type: "Bug",
    status: "Open",
    priority: "Medium",
  });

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

  // Fetch everyone in the profiles database layer for the "To" selection list
  useEffect(() => {
    async function fetchUsers() {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email");

      if (!error && data) {
        setUsers(data);
      }
    }
    fetchUsers();
  }, []);

  // Activating Device Camera Hardware Layer
  const startCamera = async () => {
    setView("camera_stream");
    setCapturedImage(null);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      toast.error(
        "Hardware Interface Failure: Unable to access camera system.",
      ); // Swapped alert for toast.error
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
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL("image/jpeg");
      setCapturedImage(dataUrl);
      stopCamera();
      setView("camera_preview");
    }
  };

  // Inject content payloads directly into active text area structures
  const handleAcceptScanPayload = () => {
    setView("form");
    setFormData((prev) => ({
      ...prev,
      subject: `Automated Document Scan - ${new Date().toLocaleDateString()}`,
    }));

    if (editor) {
      editor.commands.setContent(`
        <h3>Automated Document Scan Content Block</h3>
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
        .from("ticket-scans")
        .upload(fileName, blob, {
          contentType: "image/jpeg",
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage
        .from("ticket-scans")
        .getPublicUrl(fileName);

      return publicUrlData.publicUrl;
    } catch (err) {
      console.error("Storage upload failure:", err);
      return null;
    }
  };

  // SUBMIT HANDLER: Saves the payload safely into your tickets database table
  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    if (!editor) return;

    setLoading(true);
    const rawHtmlDescription = editor.getHTML();

    let finalStorageUrl = null;
    if (capturedImage) {
      finalStorageUrl = await uploadScanToStorage(capturedImage);
      if (!finalStorageUrl) {
        toast.warning(
          "Image asset failed to save. Progressing with text description only.",
        ); // Changed alert to toast.warning
      }
    }

    const { error } = await supabase.from("tickets").insert([
      {
        from_user: formData.fromUser,
        written_by: currentUser,
        assigned_to: formData.assignedTo,
        subject: formData.subject,
        type: formData.type,
        status: formData.status,
        priority: formData.priority,
        description: rawHtmlDescription,
        scan_attachment_url: finalStorageUrl,
      },
    ]);

    if (error) {
      toast.error(`Error creating ticket: ${error.message}`); // Changed alert to toast.error
      setLoading(false);
    } else {
      toast.success("Ticket successfully created inside Kenley Core!"); // Changed alert to toast.success
      setView("selection");
      setCapturedImage(null);
      editor.commands.setContent("");
      setFormData({
        fromUser: "",
        assignedTo: "",
        subject: "",
        type: "Bug",
        status: "Open",
        priority: "Medium",
      });
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 selection:bg-amber-200 selection:text-zinc-900 flex flex-col">
      {/* Sonner mounting configuration layer loaded inside dark theme presets */}
      <Toaster theme="dark" position="top-right" richColors />

      <Navbar />

      <canvas ref={canvasRef} className="hidden" />

      <div className="flex-1 w-full bg-zinc-950 text-zinc-100 px-4 py-10 md:px-8 flex flex-col justify-start">
        <div className="max-w-4xl mx-auto w-full">
          {/* PHASE 1: ROUTE ENTRY SELECTION BLOCK */}
          {view === "selection" && (
            <div className="text-center py-24 bg-[#0a0a0a] rounded-xl border border-zinc-900 shadow-[0_10px_30px_rgba(255,253,208,0.15)] px-6">
              <h2 className="text-3xl font-bold mb-3 text-amber-100 tracking-tight">
                Kenley Ticket Management
              </h2>
              <p className="text-zinc-400 mb-10 max-w-md mx-auto text-sm tracking-wide">
                Deploy structural issue logs or ingest physical documentation
                assets directly into the core engine pipeline.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 max-w-sm mx-auto">
                <button
                  type="button"
                  onClick={() => setView("form")}
                  className="w-full px-6 py-3.5 bg-zinc-900 hover:bg-zinc-800 hover:text-amber-100 border border-zinc-800 transition rounded-md font-medium text-sm shadow-md"
                >
                  Create Ticket
                </button>
                <button
                  type="button"
                  onClick={startCamera}
                  className="w-full px-6 py-3.5 bg-amber-50 hover:bg-amber-100 text-zinc-900 transition rounded-md font-semibold text-sm shadow-md flex items-center justify-center gap-2"
                >
                  Scan Document
                </button>
              </div>
            </div>
          )}

          {/* PHASE 2: CAMERA CAPTURE HUB */}
          {view === "camera_stream" && (
            <div className="py-12 text-center bg-[#0a0a0a] rounded-xl border border-zinc-900 shadow-[0_10px_30px_rgba(255,253,208,0.15)] px-6">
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
                <div className="absolute inset-0 border-[24px] border-zinc-950/60 pointer-events-none flex items-center justify-center">
                  <div className="w-full h-full border border-amber-400/30 rounded-sm" />
                </div>
              </div>
              <div className="flex justify-center gap-3 mt-8">
                <button
                  type="button"
                  onClick={captureSnapshot}
                  className="px-6 py-3 bg-amber-50 hover:bg-amber-100 text-zinc-900 font-semibold text-sm rounded-md shadow transition"
                >
                  📸 Capture Snapshot Frame
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setView("selection");
                  }}
                  className="px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-medium text-sm rounded-md transition border border-zinc-800"
                >
                  Cancel Ingestion
                </button>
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
                    alt="Captured Document Preview Log"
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
                  Yes, Proceed with Document
                </button>
                <button
                  type="button"
                  onClick={startCamera}
                  className="px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-medium text-sm rounded-md transition border border-zinc-800"
                >
                  🔄 Redo Snapshot Frame
                </button>
              </div>
            </div>
          )}

          {/* PHASE 4: TICKETING VIEW FORM */}
          {view === "form" && (
            <form
              onSubmit={handleSubmitTicket}
              className="space-y-6 py-8 px-6 md:px-8 bg-[#0a0a0a] rounded-xl border border-zinc-900/80 shadow-[0_0_40px_rgba(255,253,208,0.06)] relative overflow-hidden transition-all duration-500 after:absolute after:inset-0 after:rounded-xl after:pointer-events-none after:border after:border-transparent after:bg-[linear-gradient(var(--glow-angle),transparent_30%,rgba(255,253,208,0.2)_50%,transparent_70%)] after:[animation:spinGlow_6s_linear_infinite]"
              style={{ "--glow-angle": "0deg" }}
            >
              <div className="flex justify-between items-center border-b border-zinc-800 pb-5">
                <h2 className="text-xl font-semibold text-amber-100 tracking-wide">
                  Create New Kenley Ticket
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setView("selection");
                  }}
                  className="text-xs text-zinc-400 hover:text-amber-100 border border-zinc-800 bg-zinc-950 px-3 py-2 rounded-md transition"
                >
                  ← Back to Core Menu
                </button>
              </div>

              {/* Injected Hardware Asset Thumbnail Preview Layer */}
              {capturedImage && (
                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800/80 flex flex-col md:flex-row items-center gap-4">
                  <div className="w-20 h-20 rounded border border-zinc-800 bg-zinc-900 overflow-hidden flex-shrink-0">
                    <img
                      src={capturedImage}
                      alt="Ingested Preview attachment"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-center md:text-left">
                    <h4 className="text-sm font-medium text-amber-200/90">
                      Hardware Scan Connected
                    </h4>
                    <p className="text-xs text-zinc-400 mt-1 max-w-md leading-relaxed">
                      Captured frame data is locked to the ticket pipeline and
                      will upload seamlessly upon log creation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCapturedImage(null)}
                    className="ml-auto text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 px-3 py-2 rounded transition"
                  >
                    Detach Scan
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                    From (Requester)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Name or email address"
                    value={formData.fromUser}
                    onChange={(e) =>
                      setFormData({ ...formData, fromUser: e.target.value })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                    Written-By (Logged In)
                  </label>
                  <div className="w-full bg-zinc-900/30 border border-zinc-800/50 rounded px-3 py-2.5 min-h-[42px] flex items-center">
                    <p className="text-sm font-semibold text-zinc-400">
                      {" "}
                      {currentUser || "Loading identity..."}{" "}
                    </p>
                  </div>
                </div>

                {/* To (Assignee) Dropdown Configuration */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                    To (Assignee)
                  </label>
                  <select
                    required
                    value={formData.assignedTo}
                    onChange={(e) =>
                      setFormData({ ...formData, assignedTo: e.target.value })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition bg-zinc-950"
                  >
                    <option value="" disabled>
                      Select internal staff recipient...
                    </option>
                    {users.map((profile) => (
                      <option
                        key={profile.id}
                        value={profile.full_name || profile.email}
                      >
                        {profile.full_name || profile.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                    Subject Heading
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Brief title of the incident"
                    value={formData.subject}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                    Issue Logging Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition bg-zinc-950"
                  >
                    <option>Bug</option>
                    <option>Feature Request</option>
                    <option>IT Support</option>
                    <option>Billing</option>
                    <option>Finance</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                    Priority Scale
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value })
                    }
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-amber-500/50 rounded px-3 py-2.5 text-sm text-zinc-100 outline-none transition bg-zinc-950"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </div>
              </div>

              {/* TIPTAP RICH EDITOR MODULE */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1.5">
                  Pipeline Issue Description{" "}
                  <span className="text-amber-400/80">*</span>
                </label>
                <div className="w-full flex flex-col">
                  <EditorContent editor={editor} />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800/60">
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setView("selection");
                  }}
                  className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded text-sm font-medium transition border border-zinc-800"
                >
                  Cancel Process
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 bg-amber-50 hover:bg-amber-100 disabled:opacity-40 text-zinc-900 rounded text-sm font-semibold shadow-md transition"
                >
                  {loading ? "Syncing..." : "Submit Ticket Engine"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
