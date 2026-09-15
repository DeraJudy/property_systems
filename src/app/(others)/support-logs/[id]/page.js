"use client";

import React, { useState, useEffect, use } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  ClipboardList,
  Calendar,
  Lock,
  ShieldAlert,
  FileText,
  User,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

export default function DynamicSecureSupportLogs({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const id = params.id;

  // Security Auth State
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Business Content State
  const [userName, setUserName] = useState("");
  const [logs, setLogs] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState("");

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

  useEffect(() => {
    if (session && id) {
      fetchLogsData();
    }
  }, [session, id]);

  async function fetchLogsData() {
    try {
      setLoadingData(true);
      setDataError("");

      const { data: userData, error: userError } = await supabase
        .from("service_user_intake")
        .select("service_user_name")
        .eq("id", id)
        .single();

      if (userError || !userData)
        throw new Error("Service User target parameters missing or expired.");
      setUserName(userData.service_user_name);

      const { data: logData, error: logError } = await supabase
        .from("support_logs")
        .select("*")
        .eq("service_user_name", userData.service_user_name)
        .order("session_date", { ascending: false });

      if (logError) throw logError;
      setLogs(logData || []);
    } catch (err) {
      console.error(err);
      setDataError(
        err.message || "Failed to load rows from support logs table.",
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

  if (authLoading)
    return (
      <div className="min-h-screen bg-[#FFFDD0] flex items-center justify-center font-mono text-xs text-black/50">
        Processing Encryption Tokens...
      </div>
    );

  // --- RENDER LOCK ENTRY SCREEN IF UNAUTHENTICATED ---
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
              Please authenticate to review the Support Case Logs.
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

  if (loadingData)
    return (
      <div className="min-h-screen bg-[#FFFDD0] flex items-center justify-center font-mono text-xs text-black/50">
        Decrypting Support Records...
      </div>
    );

  if (dataError) {
    return (
      <div className="min-h-screen bg-[#FFFDD0] flex items-center justify-center p-6 text-black">
        <div className="border border-black p-6 rounded-lg max-w-md text-center bg-white space-y-3">
          <ShieldAlert className="w-8 h-8 mx-auto text-red-600" />
          <h2 className="text-xs uppercase font-black">
            Row Clearance Exception
          </h2>
          <p className="text-xs opacity-60">{dataError}</p>
          <Button
            onClick={() => supabase.auth.signOut()}
            className="bg-black text-[#FFFDD0] rounded-none uppercase text-xs font-black"
          >
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFDD0] p-8 text-black font-sans">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex justify-between items-center border-b border-black pb-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-black/40">
              Secure Archive Database
            </span>
            <h1 className="text-2xl font-black uppercase tracking-tight">
              {userName || "Resident Logs"}
            </h1>
          </div>
          <Button
            onClick={() => supabase.auth.signOut()}
            variant="outline"
            className="border-black font-black uppercase text-xs rounded-none h-9"
          >
            Lock Session
          </Button>
        </div>

        <Card className="border border-black bg-white rounded-none shadow-none">
          <CardHeader className="border-b border-black bg-[#f9f7f4]">
            <CardTitle className="text-xs font-black uppercase flex items-center gap-2">
              <ClipboardList className="w-4 h-4" /> Session Log Registry
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#f2eee7] border-b border-black text-[10px] font-black uppercase tracking-wider">
                    <th className="p-3 border-r border-black">Date</th>
                    <th className="p-3 border-r border-black">Worker Name</th>
                    <th className="p-3 border-r border-black">Session Type</th>
                    <th className="p-3">Case Notes Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-black/2">
                      <td className="p-3 border-r border-black/10 font-bold whitespace-nowrap">
                        {new Date(log.session_date).toLocaleDateString()}
                      </td>
                      <td className="p-3 border-r border-black/10 uppercase font-bold">
                        {log.support_worker_name}
                      </td>
                      <td className="p-3 border-r border-black/10">
                        <Badge
                          variant="outline"
                          className="border-black rounded-none uppercase text-[9px] font-black"
                        >
                          {log.session_type}
                        </Badge>
                      </td>
                      <td
                        className="p-3 text-black/70 italic max-w-sm truncate"
                        title={log.notes}
                      >
                        {log.notes}
                      </td>
                    </tr>
                  ))}
                  {logs.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="p-8 text-center text-black/40 uppercase font-bold"
                      >
                        No verified entries exist for this profile.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
