"use client";

import React, { useState, useEffect, use } from "react";
import { createClient } from "@supabase/supabase-js";
import { 
  Lock, ShieldAlert, ClipboardList, Map as MapIcon, 
  Eye, FileText, ArrowRight, User, Video, Image as ImageIcon,
  Paperclip, Download, ArrowLeft, X, Calendar, Layers
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function UnifiedSecureViewPage({ params: paramsPromise }) {
  // Unwrap the dynamic params promise safely using React.use()
  const params = use(paramsPromise);
  const linkId = params?.id;

  // Verification & Content Loading States
  const [isVerified, setIsVerified] = useState(false);
  const [linkRecord, setLinkRecord] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [securityException, setSecurityException] = useState("");

  // Input Form States
  const [inputEmail, setInputEmail] = useState("");
  const [authError, setAuthError] = useState("");

  // Content Data Storage
  const [serviceUserMeta, setServiceUserMeta] = useState(null);
  const [independenceMilestones, setIndependenceMilestones] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Initial step: Check if the link record itself exists and hasn't expired
  useEffect(() => {
    if (!linkId) return;
    checkLinkValidity();
  }, [linkId]);

  async function checkLinkValidity() {
    try {
      setLoadingData(true);
      const { data, error } = await supabase
        .from("expiring_links")
        .select("*")
        .eq("id", linkId)
        .single();

      if (error || !data) {
        setSecurityException("This access portal configuration could not be verified or does not exist.");
        return;
      }

      // Verify expiration timestamp explicitly
      const expirationDate = new Date(data.expires_at);
      if (new Date() > expirationDate) {
        setSecurityException("This secure entry authorization key pass has expired.");
        return;
      }

      setLinkRecord(data);
    } catch (err) {
      console.error("Link authorization processing error:", err);
      setSecurityException("An unexpected authentication error occurred.");
    } finally {
      setLoadingData(false);
    }
  }

  // Handle matching user email submission pass
  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    setAuthError("");
    
    if (!linkRecord) return;

    const formattedInput = inputEmail.toLowerCase().trim();
    const allowedEmail = linkRecord.allowed_email.toLowerCase().trim();

    if (formattedInput !== allowedEmail) {
      setAuthError("Access Denied. Email address is not authorized under this secure link signature pass.");
      return;
    }

    // Email checks out -> Load targeted profile roadmap data
    await fetchRoadmapContent(linkRecord.original_url);
  };

//   async function fetchRoadmapContent(targetUrl) {
//     try {
//       setLoadingData(true);
      
//       // Filter out empty spaces and splits target url safely (e.g., "/support-logs/uuid")
//       const segments = targetUrl.split("/").filter(Boolean);
//       if (segments.length < 2) {
//         setSecurityException("The historical internal tracking reference format is invalid.");
//         return;
//       }

//       // The last segment will always represent the Service User's UUID
//       const serviceUserId = segments[segments.length - 1];

//       // 1. Fetch Service User Metadata Profile Card details
//       const { data: userProfile, error: profileError } = await supabase
//         .from("service_user_intake")
//         .select("*")
//         .eq("id", serviceUserId)
//         .maybeSingle();

//       if (profileError) console.error("Error fetching context profile metadata:", profileError);
//       if (userProfile) setServiceUserMeta(userProfile);

//       // 2. Fetch the actual logs or milestone collection rows
//       const { data: milestones, error: milestonesError } = await supabase
//         .from("Independence Journey")
//         .select("*")
//         .eq("service_user_id", serviceUserId)
//         .order("created_at", { ascending: false });

//       if (milestonesError) {
//         console.error("Error query payload execution:", milestonesError);
//         setAuthError("Failed to fetch roadmap details. Please verify database RLS privileges.");
//       } else {
//         setIndependenceMilestones(milestones || []);
//         setIsVerified(true);
//       }
//     } catch (err) {
//       console.error("Data ingestion failure:", err);
//       setAuthError("An unexpected error occurred while parsing profile logs.");
//     } finally {
//       setLoadingData(false);
//     }
//   }

    async function fetchRoadmapContent(targetUrl) {
    try {
      setLoadingData(true);
      setAuthError("");
      
      // Filter out empty spaces and split target url safely (e.g., "/personal-independence/uuid")
      const segments = targetUrl.split("/").filter(Boolean);
      if (segments.length < 2) {
        setSecurityException("The historical internal tracking reference format is invalid.");
        return;
      }

      const routePath = segments[0]; // e.g., "support-logs" or "personal-independence"
      const serviceUserId = segments[segments.length - 1];

      // 1. Fetch Service User Metadata Profile details
      const { data: userProfile, error: profileError } = await supabase
        .from("service_user_intake")
        .select("*")
        .eq("id", serviceUserId)
        .maybeSingle();

      if (profileError) console.error("Error fetching context profile metadata:", profileError);
      if (userProfile) setServiceUserMeta(userProfile);

      // 2. Conditional data loading depending on target view pathway
      if (routePath === "support-logs") {
        // Fetch standard support logs
        const { data: logs, error: logsError } = await supabase
          .from("support_logs")
          .select("*")
          .eq("service_user_id", serviceUserId)
          .order("created_at", { ascending: false });

        if (logsError) throw logsError;
        
        // Map them cleanly to match your card keys
        const formattedLogs = (logs || []).map(item => ({
          ...item,
          displayTitle: item.session_title || "Support Log Entry",
          displayNotes: item.notes || item.support_worker_notes,
          displayBadge: "Support Log",
          dateKey: item.created_at || item.session_date
        }));

        setIndependenceMilestones(formattedLogs);
        setIsVerified(true);

      } else {
        // Route path matches personal-independence -> Fetch BOTH tables concurrently
        const [journeyResponse, kwsResponse] = await Promise.all([
          supabase
            .from("Independence Journey")
            .select("*")
            .eq("service_user_id", serviceUserId),
          supabase
            .from("kws_finalized_records")
            .select("*")
            .eq("service_user_id", serviceUserId)
        ]);

        if (journeyResponse.error) console.error("Journey table read error:", journeyResponse.error);
        if (kwsResponse.error) console.error("KWS table read error:", kwsResponse.error);

        const journeyData = journeyResponse.data || [];
        const kwsData = kwsResponse.data || [];

        // Combine both structures cleanly using a Map to avoid item duplication issues
        const itemMap = new Map();

        // Feed KWS logs into collection mapper
        kwsData.forEach(item => {
          itemMap.set(item.id, {
            ...item,
            displayTitle: item.kws_name || item.session_title || "KWS Finalized Record",
            displayNotes: item.support_worker_notes || item.notes,
            displayBadge: "Key Work Session",
            dateKey: item.session_date || item.created_at
          });
        });

        // Feed Independence logs into collection mapper (Cleanly overwrites matching IDs)
        journeyData.forEach(item => {
          itemMap.set(item.id, {
            ...item,
            displayTitle: item.session_title || item.kws_name || "Independence Milestone",
            displayNotes: item.notes || item.support_worker_notes,
            displayBadge: "Independence Journey",
            dateKey: item.created_at || item.session_date
          });
        });

        // Convert Map values back to an array and sort descending by date
        const combinedTimeline = Array.from(itemMap.values()).sort((a, b) => {
          return new Date(b.dateKey) - new Date(a.dateKey);
        });

        setIndependenceMilestones(combinedTimeline);
        setIsVerified(true);
      }

    } catch (err) {
      console.error("Data ingestion failure:", err);
      setAuthError("An unexpected error occurred while parsing profile roadmap updates.");
    } finally {
      setLoadingData(false);
    }
  }

  if (loadingData && !isVerified && !securityException) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex flex-col items-center justify-center p-6 text-black">
        <div className="animate-pulse space-y-4 text-center">
          <div className="h-4 w-32 bg-black/10 rounded mx-auto" />
          <div className="h-3 w-48 bg-black/5 rounded mx-auto" />
        </div>
      </div>
    );
  }

  if (securityException) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex flex-col items-center justify-center p-6 text-black">
        <div className="w-full max-w-md bg-white border border-rose-100 rounded-2xl p-8 shadow-sm text-center space-y-4">
          <ShieldAlert className="w-12 h-12 text-rose-600 mx-auto" />
          <h2 className="text-xl font-serif font-bold text-[#123d2b]">Access Key Exception</h2>
          <p className="text-sm text-black/60 leading-relaxed">{securityException}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e6] text-black flex flex-col items-center p-4 md:p-12 selection:bg-[#123d2b]/10">
      <div className="w-full max-w-5xl space-y-8">
        
        {/* Step A: Request Authorization Email Check Pass */}
        {!isVerified ? (
          <div className="max-w-md mx-auto bg-white border border-black/5 rounded-2xl p-8 shadow-sm mt-12">
            <div className="text-center space-y-2 mb-6">
              <div className="w-12 h-12 bg-[#123d2b]/5 rounded-full flex items-center justify-center mx-auto text-[#123d2b]">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-serif font-bold text-[#123d2b]">Secure Authorization</h1>
              <p className="text-xs text-black/50 leading-relaxed">
                Enter the exact email destination address where this portal entry key invitation was assigned.
              </p>
            </div>

            <form onSubmit={handleVerifyEmail} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700 mb-2">Verify Email Address</label>
                <Input
                  type="email"
                  required
                  placeholder="name@organization.com"
                  className="w-full p-3 bg-[#f5f0e6]/60 border border-black/10 rounded-xl text-sm focus-visible:ring-1 focus-visible:ring-[#123d2b] focus-visible:border-[#123d2b]"
                  value={inputEmail}
                  onChange={(e) => setInputEmail(e.target.value)}
                />
              </div>

              {authError && (
                <p className="text-xs text-rose-600 font-semibold bg-rose-50 border border-rose-100 p-2.5 rounded-lg text-center">
                  {authError}
                </p>
              )}

              <Button
                type="submit"
                className="w-full bg-[#123d2b] text-[#f5f0e6] py-3 rounded-xl font-bold hover:bg-[#123d2b]/90 transition text-xs uppercase tracking-widest"
              >
                Unlock Secure Logs Pass
              </Button>
            </form>
          </div>
        ) : (
          /* Step B: Authorized Data Dashboard View Layout */
          <div className="space-y-8 animate-fade-in w-full">
            
            {/* Header Meta Panel */}
            <div className="bg-white border border-black/5 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-[#123d2b] uppercase tracking-wider">
                  <ClipboardList className="w-4 h-4" /> Secure Client Link Review
                </div>
                <h1 className="text-3xl font-serif font-bold text-[#123d2b]">
                  {serviceUserMeta ? `${serviceUserMeta.first_name || ""} ${serviceUserMeta.last_name || ""}`.trim() || serviceUserMeta.service_user_name : "Client Profile Overview"}
                </h1>
                {serviceUserMeta?.property_name && (
                  <p className="text-xs text-neutral-500 font-medium"> Assigned Location: <span className="font-bold text-black">{serviceUserMeta.property_name}</span></p>
                )}
              </div>
              
              <Badge variant="outline" className="border-[#123d2b]/20 bg-[#123d2b]/5 text-[#123d2b] font-mono py-1 px-3 rounded-md text-xs">
                Active Viewing Session
              </Badge>
            </div>

            {/* Custom Accompanying Message Alert Context */}
            {linkRecord?.custom_message && (
              <div className="bg-[#123d2b]/5 border border-[#123d2b]/15 text-neutral-800 p-4 rounded-xl text-xs leading-relaxed italic">
                <span className="font-bold not-italic block uppercase tracking-wide text-[10px] text-[#123d2b] mb-1">Staff Dispatch Accompanying Note:</span>
                "{linkRecord.custom_message}"
              </div>
            )}

            {/* Main Milestones Milestone Cards Loop Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {independenceMilestones.map((item) => (
                <Card 
                  key={item.id} 
                  className="bg-white border border-black/5 rounded-xl shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
                >
                  <CardHeader className="p-4 bg-neutral-50/50 border-b border-black/2">
                    <div className="flex justify-between items-start gap-2">
                      <Badge className="text-[10px] font-bold uppercase bg-black text-[#f5f0e6] rounded-md tracking-wider">
                        {item.milestone_type || item.category || "General Log"}
                      </Badge>
                      {item.created_at && (
                        <span className="text-[10px] text-neutral-400 font-mono">
                          {new Date(item.created_at).toLocaleDateString("en-GB")}
                        </span>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="p-5 grow space-y-2">
                    <h4 className="font-serif font-bold text-base text-black line-clamp-1 leading-snug">
                      {item.session_title || item.kws_name || "Untitled Update Entry"}
                    </h4>
                    <p className="text-xs text-neutral-500 font-medium italic line-clamp-3 leading-relaxed">
                      "{item.notes || item.support_worker_notes || "No descriptive logs attached."}"
                    </p>
                  </CardContent>

                  <div className="p-4 border-t border-neutral-50 bg-neutral-50/20 flex justify-end">
                    <Button 
                      onClick={() => setSelectedRecord(item)}
                      size="sm" 
                      variant="ghost" 
                      className="text-xs font-black uppercase tracking-tight text-[#123d2b] hover:bg-[#123d2b]/5 rounded-lg h-8 px-3"
                    >
                      View Details <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </div>
                </Card>
              ))}
              
              {independenceMilestones.length === 0 && (
                <div className="col-span-full text-center py-16 bg-white border border-dashed border-black/10 rounded-2xl text-xs text-black/40 uppercase font-black tracking-wider">
                  No roadmap events found under this authorization pass.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating Lightbox Detail Overlay Dialog Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-black/5 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden animate-scale-in">
            <div className="p-5 border-b border-neutral-100 flex justify-between items-center bg-[#123d2b] text-[#f5f0e6]">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase font-mono tracking-widest text-white/60">Detailed Record Pass</span>
                <h3 className="font-serif font-bold text-lg leading-tight">
                  {selectedRecord.session_title || selectedRecord.kws_name || "Log Context"}
                </h3>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setSelectedRecord(null)}
                className="text-white hover:bg-white/10 rounded-full w-8 h-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto text-sm">
              <div className="grid grid-cols-2 gap-4 bg-[#f5f0e6]/40 p-3 rounded-xl border border-black/2">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Classification</span>
                  <span className="font-semibold text-xs text-neutral-800">{selectedRecord.milestone_type || "General Progress Entry"}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Recorded Date</span>
                  <span className="font-mono text-xs text-neutral-800">
                    {selectedRecord.created_at ? new Date(selectedRecord.created_at).toLocaleDateString("en-GB", { day: 'numeric', month: 'long', year: 'numeric' }) : "N/A"}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Full Account Notes</span>
                <div className="bg-neutral-50 border border-black/2 p-4 rounded-xl text-neutral-700 whitespace-pre-wrap leading-relaxed italic text-xs">
                  "{selectedRecord.notes || selectedRecord.support_worker_notes || "No descriptive notes recorded."}"
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}