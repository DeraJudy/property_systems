"use client";

import React, { useState, useEffect, use } from "react"; // 1. Import 'use'
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileText, Calendar, Clock, User, Download, ExternalLink } from "lucide-react";
import { createClient } from "@/lib/superbase/clientUtils";
import { Button } from "@/components/ui/button";

export default function SessionDetailPage({ params: paramsPromise }) {
  // 2. Unwrap the params promise
  const params = use(paramsPromise); 
  const { id, sessionId } = params;

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchSessionDetails = async () => {
  try {
    setLoading(true);
    const { data, error } = await supabase
      .from("kws_documents")
      .select("*")
      .eq("id", sessionId)
      .maybeSingle(); // Change .single() to .maybeSingle()

    if (error) {
      console.error("Supabase Error:", error.message);
      return;
    }

    if (!data) {
      console.warn("No session found with this ID");
      setSession(null);
    } else {
      setSession(data);
    }
  } catch (error) {
    console.error("Unexpected Error:", error);
  } finally {
    setLoading(false);
  }
};

    if (sessionId) {
      fetchSessionDetails();
    }
  }, [sessionId, supabase]);


  const openDocument = (url) => {
    const officeUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(url)}`;
    window.open(officeUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EDE6D6] flex items-center justify-center">
        <div className="animate-pulse font-black text-black/20 text-4xl">LOADING...</div>
      </div>
    );
  }

  if (!session) return <div>Session not found.</div>;

  return (
    <div className="min-h-screen bg-[#EDE6D6] p-6 md:p-12">
      {/* Navigation */}
      <button 
        onClick={() => router.back()}
        className="flex items-center gap-2 text-black/60 hover:text-black transition-colors mb-8 group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span className="font-bold text-sm uppercase tracking-widest">Back to Profile</span>
      </button>

      <div className="max-w-4xl mx-auto">
        {/* Main Card */}
        <div className="bg-[#FFFDD0] rounded-[40px] border border-black/5 shadow-sm overflow-hidden">
          
          {/* Header Section */}
          <div className="p-8 md:p-12 border-b border-black/5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <span className="px-3 py-1 bg-black text-cream text-[10px] font-black uppercase tracking-tighter rounded-full">
                    Key Working Session
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl font-black text-black leading-none">
                  {session.kws_name}
                </h1>
              </div>
              
              <div className="flex gap-3">
                <Button 
                  onClick={() => openDocument(session.doc_url)}
                  className="bg-black hover:bg-black/80 text-cream rounded-2xl px-6 h-14 font-bold transition-all"
                >
                  <ExternalLink className="mr-2" size={18} />
                  View PDF
                </Button>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 border-b border-black/5">
            <div className="p-8 border-r border-black/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center text-black">
                <Calendar size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-black/40">Date</p>
                <p className="font-bold text-black">{new Date(session.session_date).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="p-8 border-r border-black/5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center text-black">
                <Clock size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-black/40">Status</p>
                <p className="font-bold text-black">Completed</p>
              </div>
            </div>

            <div className="p-8 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center text-black">
                <User size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-black/40">Category</p>
                <p className="font-bold text-black">Independence</p>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="p-8 md:p-12 space-y-8">
            <section>
              <h3 className="text-sm font-black uppercase tracking-widest text-black/30 mb-4">Session Overview</h3>
              <p className="text-xl text-black/80 leading-relaxed font-medium">
                This document contains the progress and milestones achieved during the 
                <span className="text-black font-bold"> {session.kws_name}</span>. 
                You can review the full breakdown by viewing the attached digital record.
              </p>
            </section>

            {/* Document Preview Box */}
            <div 
              onClick={() => openDocument(session.doc_url)}
              className="group cursor-pointer p-6 rounded-3xl border-2 border-dashed border-black/10 hover:border-black/30 transition-all bg-white/50 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-black flex items-center justify-center text-cream">
                  <FileText size={32} />
                </div>
                <div>
                  <h4 className="font-bold text-black uppercase">Document Attached</h4>
                  <p className="text-xs text-black/40">Click to open the PDF record for this session</p>
                </div>
              </div>
              <ArrowLeft size={24} className="rotate-180 text-black/20 group-hover:text-black transition-colors" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}