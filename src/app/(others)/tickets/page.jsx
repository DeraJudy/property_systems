"use client";
import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import Navbar from "@/components/Navbar";

// Initialize Supabase Client (Replace with your actual env variables)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function Ticket() {
  // Navigation States: 'selection' | 'scanning' | 'form'
  const [view, setView] = useState("selection");

  // Loading & Session States
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState("loading_user@kenley.com"); // Mocking active auth user

  // Form Field States
  const [formData, setFormData] = useState({
    fromUser: "",
    writtenBy: "",
    subject: "",
    type: "Bug",
    status: "Open",
    priority: "Medium",
    description: "",
  });

  // Mock fetching active logged-in user on mount
  useEffect(() => {
    async function getAuthUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.email) {
        setCurrentUser(user.email);
        setFormData((prev) => ({ ...prev, writtenBy: user.email }));
      } else {
        // Fallback fallback text for demo if no active session
        setFormData((prev) => ({
          ...prev,
          writtenBy: "active_staff@kenley.com",
        }));
      }
    }
    getAuthUser();
  }, []);

  // Simulating the Document Scan & Automated Cleanup
  const handleMockScan = () => {
    setView("scanning");
    setLoading(true);

    // Simulating background OCR, image de-skewing, and text extraction
    setTimeout(() => {
      const extractedText = `[CRITICAL SYSTEM SCAN ERROR LOG]\nTimestamp: 2026-05-28\nError: Database timeout exception during batch payroll update.\nResolution Steps Attempted: Cold server reboot failed to clear deadlock. Data sanitization routine performed successfully.`;

      setFormData((prev) => ({
        ...prev,
        subject: "Automated System Scan - Error Logs",
        description: `<div><strong>Scanned Document Output (Cleaned & Sanitized):</strong><br/><pre>${extractedText}</pre></div>`,
      }));
      setLoading(false);
    }, 2000);
  };

  // Submit Data to Supabase
  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.from("tickets").insert([
      {
        from_user: formData.fromUser,
        written_by: formData.writtenBy,
        subject: formData.subject,
        type: formData.type,
        status: formData.status,
        priority: formData.priority,
        description: formData.description,
      },
    ]);

    setLoading(false);

    if (error) {
      alert(`Error creating ticket: ${error.message}`);
    } else {
      alert("Ticket successfully created inside Kenley Core!");
      // Reset view
      setView("selection");
      setFormData({
        fromUser: "",
        writtenBy: currentUser,
        subject: "",
        type: "Bug",
        status: "Open",
        priority: "Medium",
        description: "",
      });
    }
  };

  return (
    <main>
      <Navbar />

      <div className="max-w-4xl mx-auto p-6 bg-slate-900 text-slate-100 rounded-lg shadow-xl border border-slate-800 my-10">
        {/* PHASE 1: INITIAL CHOOSE NAVIGATION */}
        {view === "selection" && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2 text-white">
              Kenley Ticket Management
            </h2>
            <p className="text-slate-400 mb-8">
              Choose an action method to populate your ticket pipeline.
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setView("form")}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 transition text-white rounded font-medium shadow"
              >
                Standard Ticket Form
              </button>
              <button
                onClick={handleMockScan}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 transition text-white rounded font-medium shadow flex items-center gap-2"
              >
                ⚡ Scan Document / File
              </button>
            </div>
          </div>
        )}

        {/* PHASE 2: SCANNING INTERMEDIATE CONFIRMATION STEP */}
        {view === "scanning" && (
          <div className="py-6">
            <h3 className="text-xl font-semibold mb-4 text-emerald-400">
              Document Scan Engine Processing...
            </h3>
            {loading ? (
              <div className="flex items-center justify-center p-12 bg-slate-950 rounded border border-dashed border-slate-700">
                <span className="animate-pulse text-slate-400">
                  OCR running: Enhancing contrast & cleaning background noise...
                </span>
              </div>
            ) : (
              <div className="bg-slate-950 p-6 rounded border border-slate-800">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Cleaned Data Preview:
                </h4>
                <div
                  className="p-4 bg-slate-900 rounded border border-slate-700 font-mono text-sm mb-6"
                  dangerouslySetInnerHTML={{ __html: formData.description }}
                />

                <p className="text-sm text-slate-300 mb-4 font-medium">
                  Do you want to proceed with this scanned document/file?
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={() => setView("form")}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 transition text-white rounded font-medium text-sm"
                  >
                    Yes, Proceed to Ticket Form
                  </button>
                  <button
                    onClick={() => setView("selection")}
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 transition text-slate-300 rounded font-medium text-sm"
                  >
                    Cancel / Reject Scan
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PHASE 3: MAIN TICKETING FORM */}
        {view === "form" && (
          <form onSubmit={handleSubmitTicket} className="space-y-6">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-white">
                Create New Kenley Ticket
              </h2>
              <button
                type="button"
                onClick={() => setView("selection")}
                className="text-sm text-slate-400 hover:text-white transition"
              >
                ← Back to Main Options
              </button>
            </div>

            {/* Form Meta Fields Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  From (Requester)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Name or email of individual requesting assistance"
                  value={formData.fromUser}
                  onChange={(e) =>
                    setFormData({ ...formData, fromUser: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded px-3 py-2 text-sm text-slate-100 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Written-By (Logged In Active Agent)
                </label>
                <input
                  type="text"
                  disabled
                  value={formData.writtenBy}
                  className="w-full bg-slate-800/50 border border-slate-800 rounded px-3 py-2 text-sm text-slate-400 outline-none cursor-not-allowed"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  placeholder="Summarize the core problem..."
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded px-3 py-2 text-sm text-slate-100 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded px-3 py-2 text-sm text-slate-100 outline-none transition"
                >
                  <option>Bug</option>
                  <option>Feature Request</option>
                  <option>IT Support</option>
                  <option>Billing</option>
                  <option>Finance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Priority
                </label>
                <select
                  value={formData.priority}
                  onChange={(e) =>
                    setFormData({ ...formData, priority: e.target.value })
                  }
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded px-3 py-2 text-sm text-slate-100 outline-none transition"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Urgent</option>
                </select>
              </div>
            </div>

            {/* Description Container Matching the Image Toolbar Layout */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <div className="w-full border border-slate-800 rounded bg-slate-950 flex flex-col overflow-hidden focus-within:border-indigo-500 transition">
                {/* WYSIWYG Editable Area Box */}
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Enter details here or use the automated document scanner tool..."
                  rows={6}
                  className="w-full bg-slate-950 text-slate-100 p-4 text-sm outline-none resize-y border-b border-slate-800"
                />

                {/* Toolbar Tier 1 (Formatting Options) */}
                <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-400">
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded font-bold"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded italic"
                  >
                    I
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded underline"
                  >
                    U
                  </button>
                  <div className="h-4 w-px bg-slate-700 mx-1"></div>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    H₁
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    H₂
                  </button>
                  <div className="h-4 w-px bg-slate-700 mx-1"></div>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded flex items-center"
                  >
                    A<span className="text-[9px] align-bottom ml-0.5">▼</span>
                  </button>
                  <button
                    type="button"
                    className="p-0.5 px-1 bg-slate-800 hover:bg-slate-700 hover:text-white rounded text-[10px] font-mono"
                  >
                    A
                  </button>
                  <div className="h-4 w-px bg-slate-700 mx-1"></div>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    ☰
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    ⦗⦘
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    🔗
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    🖼️
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    📅
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    {"{ }"}
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded text-red-400"
                  >
                    Tx
                  </button>
                  <button
                    type="button"
                    className="p-1 hover:bg-slate-800 hover:text-white rounded"
                  >
                    ↺
                  </button>
                </div>

                {/* Toolbar Tier 2 (System Utilities Pane) */}
                <div className="flex items-center gap-3 px-3 py-2 bg-slate-900 text-slate-400 text-sm">
                  <button
                    type="button"
                    title="AI Assist"
                    className="p-1 hover:text-indigo-400 rounded transition font-bold text-xs border border-slate-700 px-2 bg-slate-950"
                  >
                    A
                  </button>
                  <button
                    type="button"
                    title="Add File Attachment"
                    className="hover:text-white transition"
                  >
                    📎
                  </button>
                  <button
                    type="button"
                    title="Canned Templates"
                    className="hover:text-white transition"
                  >
                    ⭐
                  </button>
                  <button
                    type="button"
                    title="Knowledge Base Help"
                    className="hover:text-white transition"
                  >
                    📖
                  </button>
                </div>
              </div>
            </div>

            {/* Form Processing Submission Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setView("selection")}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 transition text-slate-300 rounded text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition text-white rounded text-sm font-medium shadow"
              >
                {loading ? "Saving to Database..." : "Submit Kenley Ticket"}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
