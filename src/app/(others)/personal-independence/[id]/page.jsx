"use client";

import React, { useState, useEffect, use } from "react";
import { createClient } from "@supabase/supabase-js";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Search,
  TrendingUp,
  Map as MapIcon,
  Eye,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

export default function UserIndependencePage({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const id = params.id;

  // Security Auth State
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Business Data State
  const [userProfile, setUserProfile] = useState(null);
  const [independenceMilestones, setIndependenceMilestones] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSource, setFilterSource] = useState("all");

  // Monitor Session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch Data strictly when logged in
  useEffect(() => {
    if (session && id) {
      fetchIndependenceData();
    }
  }, [session, id]);

  async function fetchIndependenceData() {
    try {
      setLoadingData(true);
      setDataError("");

      const { data: user, error: userError } = await supabase
        .from("service_user_intake")
        .select("id, service_user_name, status")
        .eq("id", id)
        .single();

      if (userError) throw userError;
      setUserProfile(user);

      const { data: journeyData } = await supabase
        .from("Independence Journey")
        .select("*")
        .eq("service_user_id", id);

      const { data: kwsData } = await supabase
        .from("kws_finalized_records")
        .select("*")
        .eq("service_user_id", id);

      const itemMap = new Map();
      (kwsData || []).forEach((item) =>
        itemMap.set(item.id, { ...item, source: "kws" }),
      );
      (journeyData || []).forEach((item) =>
        itemMap.set(item.id, { ...item, source: "journey" }),
      );

      const combined = Array.from(itemMap.values()).sort(
        (a, b) => new Date(b.session_date) - new Date(a.session_date),
      );
      setIndependenceMilestones(combined);
    } catch (err) {
      console.error(err);
      setDataError(
        err.message || "Failed to parse records under row-level parameters.",
      );
    } finally {
      setLoadingData(false);
    }
  }

  const handleSignIn = async (e) => {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });
    if (error) setAuthError(error.message);
  };

  const filteredMilestones = independenceMilestones.filter((item) => {
    const searchStr = (
      item.notes ||
      item.session_title ||
      item.kws_name ||
      ""
    ).toLowerCase();
    return (
      searchStr.includes(searchTerm.toLowerCase()) &&
      (filterSource === "all" || item.source === filterSource)
    );
  });

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center font-mono text-xs">
        Verifying Access Clearances...
      </div>
    );
  }

  // --- RENDER ROUTE LOCK SHEET IF NO ACTIVE SESSION ---
  if (!session) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex flex-col items-center justify-center p-6 text-black">
        <div className="w-full max-w-sm bg-[#FFFDD0] border border-black/10 rounded-lg p-8 shadow-sm">
          <div className="text-center mb-6 space-y-1">
            <Lock className="w-8 h-8 mx-auto text-[#123d2b]" />
            <h1 className="text-xl font-serif font-bold text-[#123d2b]">
              Secure Client Portal
            </h1>
            <p className="text-xs text-black/50">
              Please authenticate to access the Independence Roadmap Logs.
            </p>
          </div>
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full p-2.5 bg-[#f5f0e6] border border-black/20 rounded text-xs outline-none"
                placeholder="staff@kenleygroup.com"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold tracking-wider mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full p-2.5 bg-[#f5f0e6] border border-black/20 rounded text-xs outline-none"
              />
            </div>
            {authError && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded">
                ⚠️ {authError}
              </p>
            )}
            <button
              type="submit"
              className="w-full bg-black text-[#FFFDD0] py-2.5 rounded font-bold text-xs uppercase tracking-widest"
            >
              Verify & Authorize Link
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loadingData) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center font-mono text-xs">
        Decrypting Profile Registry...
      </div>
    );
  }

  if (dataError) {
    return (
      <div className="min-h-screen bg-[#f5f0e6] flex items-center justify-center p-6 text-black">
        <div className="bg-[#FFFDD0] border border-black/10 p-6 rounded-lg max-w-md text-center space-y-3">
          <ShieldAlert className="w-8 h-8 mx-auto text-red-600" />
          <h2 className="font-serif font-bold text-lg">
            Access Violation Exception
          </h2>
          <p className="text-xs text-black/60">{dataError}</p>
          <Button
            onClick={() => supabase.auth.signOut()}
            className="bg-black text-[#FFFDD0] text-xs"
          >
            Disconnect Terminal
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 bg-[#f5f0e6] min-h-screen text-black">
      <div className="flex justify-between items-center border-b border-black/10 pb-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#123d2b]">
            {userProfile?.service_user_name || "Profile View"}
          </h1>
          <p className="text-xs text-black/50 flex items-center gap-1 mt-1">
            <MapIcon className="w-3.5 h-3.5" /> Dynamic Independence Timeline
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-emerald-900/10 text-emerald-900 border border-emerald-900/20">
            {userProfile?.status || "Active"}
          </Badge>
          <Button
            onClick={() => supabase.auth.signOut()}
            variant="outline"
            className="border-black text-xs uppercase font-bold h-8"
          >
            Lock Vault
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-[#FFFDD0] border-black/10">
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-black/40 uppercase">
                Total Milestones
              </p>
              <h3 className="text-2xl font-bold">
                {independenceMilestones.length}
              </h3>
            </div>
            <TrendingUp className="w-5 h-5 text-emerald-800" />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <Input
          placeholder="Filter entries..."
          className="bg-white border-black/20"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="flex bg-black/5 p-1 rounded-lg border">
          {["all", "journey", "kws"].map((src) => (
            <button
              key={src}
              onClick={() => setFilterSource(src)}
              className={`px-3 py-1 text-xs font-bold rounded ${filterSource === src ? "bg-white text-black shadow-sm" : "text-black/50"}`}
            >
              {src.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMilestones.map((item) => (
          <Card
            key={item.id}
            className="bg-[#FFFDD0] border-black/10 p-5 flex flex-col justify-between shadow-sm"
          >
            <div>
              <div className="flex justify-between text-[10px] font-mono text-black/40 mb-2">
                <span>#{item.id.toString().slice(0, 6)}</span>
                <span>
                  {item.session_date
                    ? new Date(item.session_date).toLocaleDateString()
                    : "N/A"}
                </span>
              </div>
              <h4 className="font-serif font-bold text-base text-[#123d2b] mb-2">
                {item.session_title || item.kws_name}
              </h4>
              <p className="text-xs text-black/60 italic line-clamp-3">
                "{item.notes || "No log attached."}"
              </p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
