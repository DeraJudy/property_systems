"use client";

import React, { useState } from "react";
import { 
  Phone, 
  MessageSquare, 
  Mail, 
  AlertCircle, 
  BookOpen, 
  FileText, 
  Home, 
  Scale, 
  PhoneCall, 
  Video, 
  UserCheck, 
  Send, 
  FileCheck, 
  Users, 
  FolderCheck, 
  ShieldCheck, 
  UserX, 
  Heart, 
  MapPin, 
  Compass, 
  Award, 
  GraduationCap, 
  PoundSterling, 
  CreditCard, 
  Stethoscope, 
  MessageCircle,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Paperclip,
  Upload
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function RegwellOnboardingPage() {
  const [activeTab, setActiveTab] = useState("onboarding");
  const [viewState, setViewState] = useState("tiles"); // "tiles", "log"
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <div className="min-h-screen bg-black text-[#1A1917] font-sans antialiased selection:bg-[#2F5A4B] selection:text-[#F3EFE6]">
      {/* Dynamic Font Styling Imports inside CSS-in-JS style tag to respect target exact fonts */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;1,6..72,400&display=swap');

        .font-serif-custom {
          font-family: 'Newsreader', Georgia, serif;
        }
        .font-sans-custom {
          font-family: 'Inter', system-ui, sans-serif;
        }
        .font-mono-custom {
          font-family: 'IBM Plex Mono', ui-monospace, monospace;
        }
      `}</style>

      {/* Top Profile Header Block */}
      <header className="bg-white text-[#F3EFE6] pt-[30px] sticky top-0 z-10">
        <div className="max-w-[1180px] mx-auto px-8 pb-[30px]">
          <div className="flex items-center gap-6">
            <div className="w-[96px] h-[96px] rounded-[8px] bg-black text-[#F3EFE6] shrink-0 relative overflow-hidden flex items-end justify-center">
              <span className="font-serif-custom text-4xl font-medium pb-2 text-[#1A1917]">JR</span>
            </div>
            <div>
              <h1 className="font-serif-custom text-[34px] leading-[1.05] font-normal tracking-tight">Jaydon Reilly</h1>
              <div className="font-serif-custom text-black text-[18px] leading-[1.3] mt-[6px] opacity-90">
                Room 3 · 14 Eastfield Road, Peterborough PE1 4AN
              </div>
              <div className="flex items-center gap-1.5 flex-nowrap mt-[10px]">
                <a href="tel:+447700900123" className="no-underline">
                  <Button size="sm" className="bg-[#2F5A4B] hover:bg-[#376857] text-[#F3EFE6] h-[31px] px-[11px] text-[12.5px] font-medium rounded-[3px] border-0 gap-[6px]">
                    <Phone className="w-[13px] h-[13px]" />
                    Call
                  </Button>
                </a>
                <a href="sms:+447700900123" className="no-underline">
                  <Button size="sm" className="bg-[#2F5A4B] hover:bg-[#376857] text-[#F3EFE6] h-[31px] px-[11px] text-[12.5px] font-medium rounded-[3px] border-0 gap-[6px]">
                    <MessageSquare className="w-[13px] h-[13px]" />
                    Message
                  </Button>
                </a>
                <a href="mailto:jaydon.reilly@outlook.com" className="no-underline">
                  <Button size="sm" className="bg-[#2F5A4B] hover:bg-[#376857] text-[#F3EFE6] h-[31px] px-[11px] text-[12.5px] font-medium rounded-[3px] border-0 gap-[6px]">
                    <Mail className="w-[13px] h-[13px]" />
                    Email
                  </Button>
                </a>
                <Button 
                  size="sm" 
                  onClick={() => setIsReportModalOpen(true)}
                  className="bg-[#7A2E2A] hover:bg-[#8F3934] text-[#F3EFE6] h-[31px] px-[11px] text-[12.5px] font-medium rounded-[3px] border-0 ml-[6px] gap-[6px]"
                >
                  <AlertCircle className="w-[13px] h-[13px]" />
                  Report missing
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Strip */}
        <div className="bg-[#2F5A4B]">
          <div className="max-w-[1180px] mx-auto px-8">
            <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); setViewState("tiles"); }} className="w-full">
              <TabsList className="bg-transparent h-auto p-0 flex  rounded-none border-none">
                {[
                  { id: "overview", label: "Overview" },
                  { id: "onboarding", label: "Onboarding" },
                  { id: "case", label: "Case record" },
                  { id: "pathway", label: "Pathway" },
                  { id: "support", label: "Support log" },
                  { id: "plans", label: "Plans" },
                  { id: "documents", label: "Documents" },
                ].map((tab, idx) => (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className={`
                      py-[13px] px-[22px] text-[#F3EFE6] rounded-none whitespace-nowrap font-medium text-[14px]
                      border-r border-[#F3EFE6]/25 data-[state=active]:bg-[#F3EFE6] data-[state=active]:text-[#1A1917]
                      hover:bg-[#F3EFE6]/10 transition-colors
                      ${idx === 0 ? "border-l border-[#F3EFE6]/25" : ""}
                    `}
                  >
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>
      </header>

      {/* Main Page Area */}
      <main className="max-w-[1180px] mx-auto px-8 pt-[22px] pb-[100px]">

        {/* ONBOARDING TAB CONTENT */}
        {activeTab === "onboarding" && (
          <>
            {viewState === "tiles" && (
              <section>
                <div className="flex justify-between items-end gap-4 mb-[18px] flex-wrap">
                  <div>
                    <h2 className="font-serif-custom text-[22px] font-medium">Onboarding</h2>
                    <p className="m-0 mt-[2px] text-[#6F6C66] text-[13.5px]">
                      How Jaydon was welcomed, told his rights and kept safe from day one — each item evidenced against the Supported Accommodation (England) Regulations 2023.
                    </p>
                  </div>
                </div>

                {/* Tiles Grid */}
                <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-[12px] p-[2px]">
                  {/* Item 1 - Interactive tile opening evidence log */}
                  <button 
                    onClick={() => setViewState("log")}
                    className="bg-[#FBF9F4] border border-[#DDD8CC] rounded-[8px] p-0 overflow-hidden flex flex-col transition-transform duration-120 hover:-translate-y-[2px] hover:border-[#000] text-left cursor-pointer group"
                  >
                    <div className="bg-[#7A2E2A] text-[#F3EFE6] aspect-[3/2] flex items-center justify-center relative w-full">
                      <BookOpen className="w-1/2 h-1/2 stroke-[1.8]" />
                    </div>
                    <div className="p-[10px_12px_12px] w-full">
                      <div className="font-serif-custom text-[15.5px] leading-[1.2] text-[#1A1917]">Young person guide</div>
                      <div className="flex items-center gap-[7px] mt-[6px] text-[12px] text-[#7A2E2A] font-medium">
                        <i className="w-[9px] h-[9px] rounded-full bg-[#7A2E2A] not-italic inline-block" />
                        Missing
                      </div>
                    </div>
                  </button>

                  {/* Standard Completed Tiles */}
                  {[
                    { title: "Licence agreement", status: "Signed 14 Aug", icon: FileText, state: "ok" },
                    { title: "Room and house induction", status: "Done 14 Aug", icon: Home, state: "ok" },
                    { title: "Behaviour expectations explained", status: "Done 14 Aug", icon: Scale, state: "ok" },
                    { title: "Out-of-hours number given", status: "Given 14 Aug", icon: PhoneCall, state: "ok" },
                    { title: "CCTV notice", status: "Told 14 Aug", icon: Video, state: "ok" },
                    { title: "Key worker allocated", status: "Allocated 14 Aug", icon: UserCheck, state: "ok" },
                    { title: "Local authority notified", status: "Sent 14 Aug", icon: Send, state: "ok" },
                    { title: "Placement or pathway plan", status: "Received 12 Aug", icon: FileCheck, state: "ok" },
                    { title: "Placement planning meeting", status: "Held 15 Aug", icon: Users, state: "ok" },
                    { title: "Case record", status: "Missing", icon: FolderCheck, state: "missing" },
                    { title: "Identity documents and NI number", status: "Done 14 Aug", icon: ShieldCheck, state: "ok" },
                    { title: "Privacy notice and consents", status: "Signed 14 Aug", icon: FileText, state: "ok" },
                    { title: "Risk assessment and keeping safe plan", status: "Done 15 Aug", icon: ShieldCheck, state: "ok" },
                    { title: "Missing person profile", status: "Missing", icon: UserX, state: "missing" },
                    { title: "Family and important people", status: "Agreed 16 Aug", icon: Heart, state: "ok" },
                    { title: "Support plan", status: "Agreed 20 Aug", icon: MapPin, state: "ok" },
                    { title: "Pathway programme started", status: "Started 21 Aug", icon: Compass, state: "ok" },
                    { title: "Your entitlements", status: "Explained 16 Aug", icon: Award, state: "ok" },
                    { title: "Education, training or employment", status: "Missing", icon: GraduationCap, state: "missing" },
                    { title: "Income set up", status: "Missing", icon: PoundSterling, state: "missing" },
                    { title: "Bank account", status: "Missing", icon: CreditCard, state: "missing" },
                    { title: "GP and dentist", status: "Missing", icon: Stethoscope, state: "missing" },
                    { title: "Feedback on moving in", status: "Missing", icon: MessageCircle, state: "missing" },
                  ].map((tile, idx) => {
                    const IconComponent = tile.icon;
                    const isMissing = tile.state === "missing";
                    return (
                      <button 
                        key={idx}
                        className="bg-[#FBF9F4] border border-[#DDD8CC] rounded-[8px] p-0 
                        overflow-hidden flex flex-col transition-transform duration-120 
                        hover:-translate-y-[2px] hover:border-[#000] text-left"
                      >
                        <div className={`aspect-[3/2] flex items-center justify-center 
                            relative w-full ${isMissing ? "bg-[#D08A85] text-[#F3EFE6]" : "bg-[#000] text-[#F3EFE6]"}`}>
                          <IconComponent className="w-1/2 h-1/2 stroke-[1.8]" />
                        </div>
                        <div className="p-[10px_12px_12px] w-full">
                          <div className="font-serif-custom text-[15.5px] leading-[1.2] text-[#1A1917]">{tile.title}</div>
                          <div className={`flex items-center gap-[7px] mt-[6px] text-[12px] ${isMissing ? "text-[#7A2E2A] font-medium" : "text-[#6F6C66]"}`}>
                            <i className={`w-[9px] h-[9px] rounded-full not-italic inline-block ${isMissing ? "bg-[#7A2E2A]" : "bg-[#000]"}`} />
                            {tile.status}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Audit Action Button */}
                <button 
                  className="flex items-center justify-between gap-8 w-full max-w-[896px] mx-auto mt-[88px] bg-[#2F5A4B] hover:bg-[#376857] text-[#F3EFE6] border-0 rounded-[8px] p-[26px_28px] text-left cursor-pointer transition-all hover:ring-3 hover:ring-[#B8862B]"
                >
                  <span className="flex-1 min-w-0">
                    <span className="block font-serif-custom text-[26px] leading-[1.1]">Run onboarding audit</span>
                  </span>
                  <span className="shrink-0 font-mono-custom text-[14px] bg-[#F3EFE6] text-[#1A1917] rounded-[4px] px-5 py-3 tracking-wider font-medium">
                    PDF
                  </span>
                </button>
              </section>
            )}

            {/* Evidence Log View for Young Person Guide */}
            {viewState === "log" && (
              <section>
                <button 
                  onClick={() => setViewState("tiles")}
                  className="inline-flex items-center gap-2 text-[#6F6C66] text-[13px] mb-[18px] hover:text-[#1A1917] cursor-pointer bg-transparent border-0 p-0"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to onboarding
                </button>

                <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] gap-[34px] items-start">
                  {/* Left Rail */}
                  <aside className="border-l-2 border-[#000] pl-[14px] sticky top-[222px]">
                    <h3 className="font-serif-custom text-[15px] font-medium mb-[2px]">Regulation 7(2)(j)</h3>
                    <p className="m-0 mb-3 text-[#6F6C66] text-[12.5px]">Built from the log below</p>
                    <ul className="list-none m-0 p-0">
                      {[
                        { text: "Given before or on arrival", when: "14 Aug · on arrival", done: true },
                        { text: "Accessible format", when: "English · read through together", done: true },
                        { text: "Support and accommodation explained", when: "14 Aug", done: true },
                        { text: "Complaints — how to make one and what happens", when: "14 Aug", done: true },
                        { text: "Advocacy and right to independent advocacy", when: "21 Aug", done: true },
                        { text: "Cultural needs and disability", when: "not yet evidenced", done: false },
                        { text: "Comments sought for next revision", when: "3 Sep · draft v4", done: true },
                      ].map((item, i) => (
                        <li key={i} className={`py-2 border-t border-[#DDD8CC] text-[13px] flex gap-[9px] items-start ${i === 0 ? "border-t-0" : ""} ${!item.done ? "text-[#7A2E2A]" : ""}`}>
                          <span className={`w-[14px] h-[14px] rounded-full border-[1.5px] shrink-0 mt-[3px] ${item.done ? "border-[#000] bg-[#000]" : "border-[#7A2E2A] bg-[#7A2E2A]"}`} />
                          <div>
                            <span>{item.text}</span>
                            <span className={`block font-mono-custom text-[11.5px] mt-[2px] ${item.done ? "text-[#A8A49B]" : "text-[#7A2E2A]/80"}`}>
                              {item.when}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </aside>

                  {/* Right Log Area */}
                  <div className="min-w-0">
                    <div className="flex justify-between items-center gap-4 flex-wrap bg-[#FBF9F4] border border-[#DDD8CC] rounded-[6px] p-[14px_18px] mb-[22px]">
                      <div className="flex gap-[22px] flex-wrap">
                        <div>
                          <div className="text-[#6F6C66] text-[12px]">Guide</div>
                          <div className="font-medium text-[14px]">Version 3 · English</div>
                        </div>
                        <div>
                          <div className="text-[#6F6C66] text-[12px]">Given</div>
                          <div className="font-medium text-[14px]">14 Aug 2026, on arrival</div>
                        </div>
                        <div>
                          <div className="text-[#6F6C66] text-[12px]">Signed</div>
                          <div className="font-medium text-[14px]">Yes · 14 Aug</div>
                        </div>
                        <div>
                          <div className="text-[#6F6C66] text-[12px]">Evidence</div>
                          <div className="font-medium text-[14px] text-[#7A2E2A]">6 of 7 points</div>
                        </div>
                      </div>
                      <Button 
                        onClick={() => setIsFormOpen(!isFormOpen)}
                        className="bg-[#000] text-[#F3EFE6] border border-[#000] rounded-[3px] font-medium text-[13.5px] px-[16px] py-[9px]"
                      >
                        Add entry
                      </Button>
                    </div>

                    {/* New Entry Form */}
                    {isFormOpen && (
                      <div className="bg-[#FBF9F4] border border-[#DDD8CC] rounded-[6px] p-[20px_22px] mb-[26px]">
                        <h3 className="font-serif-custom text-[17px] font-medium mb-[14px]">New entry</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-[14px] mb-[14px]">
                          <div>
                            <Label className="block text-[12.5px] text-[#6F6C66] mb-[4px]">Date</Label>
                            <Input type="date" defaultValue="2026-09-16" className="w-full text-[14px] p-[8px_10px] border border-[#DDD8CC] rounded-[3px] bg-[#F3EFE6] text-[#1A1917]" />
                          </div>
                          <div>
                            <Label className="block text-[12.5px] text-[#6F6C66] mb-[4px]">What happened</Label>
                            <select className="w-full text-[14px] p-[8px_10px] border border-[#DDD8CC] rounded-[3px] bg-[#F3EFE6] text-[#1A1917] h-[38px]">
                              <option>Went through part of the guide</option>
                              <option>Gave the guide</option>
                              <option>Re-issued (new version or language)</option>
                              <option>Asked for comments on next version</option>
                              <option>Young person declined</option>
                            </select>
                          </div>
                        </div>

                        <div className="mb-[8px]">
                          <Label className="block text-[12.5px] text-[#6F6C66]">Which parts of the guide did you cover?</Label>
                        </div>
                        <div className="grid gap-[8px] mb-[14px]">
                          {[
                            { title: "Support and accommodation", sub: "What Kenley provides and what to expect" },
                            { title: "Complaints", sub: "How to complain and what happens next" },
                            { title: "Advocacy", sub: "What's available, how to get it, right to independent advocacy" },
                            { title: "Cultural needs and disability", sub: "Services and facilities that account for them", checked: true },
                          ].map((chk, i) => (
                            <label key={i} className="flex gap-[9px] items-start text-[#1A1917] text-[13.5px] cursor-pointer">
                              <Checkbox defaultChecked={chk.checked} className="mt-0.5 border-[#DDD8CC] data-[state=checked]:bg-[#000]" />
                              <div>
                                <span>{chk.title}</span>
                                <small className="block text-[#6F6C66] text-[12px]">{chk.sub}</small>
                              </div>
                            </label>
                          ))}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-[14px] mb-[14px]">
                          <div>
                            <Label className="block text-[12.5px] text-[#6F6C66] mb-[4px]">How was it delivered?</Label>
                            <select className="w-full text-[14px] p-[8px_10px] border border-[#DDD8CC] rounded-[3px] bg-[#F3EFE6] text-[#1A1917] h-[38px]">
                              <option>Read through together</option>
                              <option>Young person read it alone</option>
                              <option>Interpreter</option>
                              <option>Read aloud (translated)</option>
                              <option>Easy read</option>
                            </select>
                          </div>
                          <div>
                            <Label className="block text-[12.5px] text-[#6F6C66] mb-[4px]">Attach evidence</Label>
                            <Input type="file" className="w-full text-[14px] p-[4px_10px] border border-[#DDD8CC] rounded-[3px] bg-[#F3EFE6] text-[#1A1917]" />
                          </div>
                        </div>

                        <div className="mb-[14px]">
                          <Label className="block text-[12.5px] text-[#6F6C66] mb-[4px]">Notes — what was discussed and what the young person said</Label>
                          <Textarea placeholder="Keep it factual. What did you explain, what did they ask, what did they say?" className="min-h-[80px] text-[14px] p-[8px_10px] border border-[#DDD8CC] rounded-[3px] bg-[#F3EFE6] text-[#1A1917]" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-[14px] mb-[14px]">
                          <div>
                            <Label className="block text-[12.5px] text-[#6F6C66] mb-[4px]">Young person's signature</Label>
                            <Input placeholder="Tap to sign, or record 'declined' with reason" className="w-full text-[14px] p-[8px_10px] border border-[#DDD8CC] rounded-[3px] bg-[#F3EFE6] text-[#1A1917]" />
                          </div>
                          <div>
                            <Label className="block text-[12.5px] text-[#6F6C66] mb-[4px]">Staff</Label>
                            <Input defaultValue="Sam Ademola" className="w-full text-[14px] p-[8px_10px] border border-[#DDD8CC] rounded-[3px] bg-[#F3EFE6] text-[#1A1917]" />
                          </div>
                        </div>

                        <div className="flex gap-[10px] justify-end">
                          <Button variant="ghost" onClick={() => setIsFormOpen(false)} className="text-[#1A1917] hover:bg-transparent">
                            Cancel
                          </Button>
                          <Button className="bg-[#000] text-[#F3EFE6] border border-[#000] rounded-[3px]">
                            Save entry
                          </Button>
                        </div>
                      </div>
                    )}

                    <h2 className="font-serif-custom text-[19px] font-medium mb-[4px]">Evidence log</h2>
                    <div className="text-[#6F6C66] text-[13px] mb-[16px]">Every time the guide is given, explained, re-issued or reviewed with Jaydon. Newest first.</div>

                    {/* Due Item Banner */}
                    <div className="bg-[#F3E4E2] text-[#1A1917] p-[16px_14px] rounded-[4px] grid grid-cols-[118px_1fr] gap-[18px] mb-4">
                      <div className="font-mono-custom text-[12px] text-[#6F6C66]">
                        <b className="block text-[#1A1917] font-medium">Due</b>next key working
                      </div>
                      <div>
                        <div className="font-serif-custom text-[17px] text-[#7A2E2A] font-medium">Cultural needs and disability not yet covered</div>
                        <div className="text-[14px] mt-[4px]">The only 7(2)(j) point without evidence. Cover it at the next key working session and log it here.</div>
                      </div>
                    </div>

                    {/* Timeline Entries */}
                    {[
                      {
                        date: "3 Sep 2026",
                        meta: "Key working",
                        type: "Asked for comments on the next version",
                        text: 'Showed Jaydon draft v4 on the tablet. "The complaints bit is too long, I\'d never read all that. The bit about my key worker is good." He\'d like a one-page version he can keep in his room.',
                        tags: [{ text: "Comments sought before revising", reg: true }, { text: "Draft v4", reg: false }],
                        by: "Sam Ademola · Jaydon signed"
                      },
                      {
                        date: "21 Aug 2026",
                        meta: "Key working",
                        type: "Went through the advocacy section",
                        text: "Explained what an advocate does and that he has a right to an independent one. Gave him the NYAS leaflet and put the number in his phone.",
                        tags: [{ text: "Advocacy explained", reg: true }],
                        by: "Sam Ademola · Jaydon signed"
                      }
                    ].map((entry, idx) => (
                      <div key={idx} className="grid grid-cols-[118px_1fr] gap-[18px] py-[16px] border-t border-[#DDD8CC]">
                        <div className="font-mono-custom text-[12px] text-[#6F6C66] leading-[1.6]">
                          <b className="block text-[#1A1917] font-medium">{entry.date}</b>
                          {entry.meta}
                        </div>
                        <div>
                          <div className="font-serif-custom text-[17px]">{entry.type}</div>
                          <div className="my-[4px] text-[14px] text-[#1A1917]">{entry.text}</div>
                          <div className="flex gap-[6px] flex-wrap my-[6px]">
                            {entry.tags.map((t, i) => (
                              <span key={i} className={`text-[11.5px] border rounded-[3px] px-[7px] py-[1px] ${t.reg ? "border-[#000] text-[#1A1917]" : "border-[#DDD8CC] text-[#6F6C66]"}`}>
                                {t.text}
                              </span>
                            ))}
                          </div>
                          <div className="text-[#A8A49B] text-[12px] mt-[6px]">{entry.by}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* CASE RECORD TAB CONTENT */}
        {activeTab === "case" && (
          <section>
            <div className="flex justify-between items-start gap-4 mb-6">
              <div>
                <h2 className="font-serif-custom text-[22px] font-medium">Case record</h2>
                <p className="m-0 text-[#6F6C66] text-[13.5px]">
                  Everything Schedule 2 of the Regulations says must be kept for Jaydon — kept for 75 years from his date of birth.
                </p>
              </div>
              <Button className="bg-[#000] text-[#F3EFE6] border border-[#000] rounded-[3px] font-medium text-[13.5px] px-[16px] py-[9px]">
                Edit
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-[18px]">
              {[
                {
                  title: "Personal details",
                  items: [
                    { k: "Full name", v: "Jaydon Reilly" },
                    { k: "Previous names", v: "None" },
                    { k: "Date of birth", v: "3 Feb 2009 · 17" },
                    { k: "Sex", v: "Male" },
                    { k: "Religion", v: "Missing", miss: true },
                    { k: "Ethnicity", v: "White British" },
                    { k: "Cultural and linguistic background", v: "Missing", miss: true },
                    { k: "Address before admission", v: "22 Lincoln Road, Peterborough PE1 2RL (foster placement)" },
                    { k: "Planned move-on address", v: "Not yet known" },
                    { k: "Legal basis", v: "Looked after — s22C(6)(d) Children Act 1989" },
                  ]
                },
                {
                  title: "Contacts",
                  items: [
                    { k: "Accommodating authority", v: "Peterborough City Council · Rachel Osei · 01733 000 000" },
                    { k: "Social worker", v: "Rachel Osei · r.osei@peterborough.gov.uk" },
                    { k: "Independent reviewing officer", v: "Missing", miss: true },
                    { k: "Parents", v: "Mother — Donna Reilly · 07700 900 456 · no religion recorded" },
                    { k: "School or college", v: "Peterborough College · Level 2 Motor Vehicle · 01733 000 001" },
                    { k: "Designated teacher", v: "Missing", miss: true },
                    { k: "Employer", v: "None" },
                  ]
                },
                {
                  title: "Health",
                  items: [
                    { k: "GP", v: "Missing", miss: true },
                    { k: "Dentist", v: "Missing", miss: true },
                    { k: "Allergies", v: "None known" },
                    { k: "Immunisations", v: "Up to date per red book" },
                    { k: "Medicines held at the house", v: "None" },
                    { k: "Special dietary or health needs", v: "None" },
                    { k: "Accidents or serious illness", v: "None recorded" },
                  ]
                },
                {
                  title: "Plans and reports",
                  items: [
                    { k: "Care plan", v: "Received 12 Aug 2026 · next review 9 Feb 2027" },
                    { k: "Placement plan", v: "Received 12 Aug 2026" },
                    { k: "Pathway plan", v: "Due at 16+ review · not yet received" },
                    { k: "EHC plan", v: "None" },
                    { k: "School or college reports", v: "None yet this year" },
                  ]
                },
                {
                  title: "Care and safety",
                  items: [
                    { k: "Missing episodes", v: "None recorded" },
                    { k: "Use of restraint", v: "None recorded" },
                    { k: "Contact arrangements", v: "Mother — unsupervised, weekly · no restrictions" },
                  ]
                },
                {
                  title: "Money and valuables held",
                  items: [
                    { k: "Deposited", v: "Passport · 14 Aug 2026 · office safe" },
                    { k: "Returned", v: "—" },
                  ]
                }
              ].map((group, idx) => (
                <section key={idx} className="bg-[#FBF9F4] border border-[#DDD8CC] rounded-[8px] p-[18px_22px_8px]">
                  <h3 className="font-serif-custom text-[18px] font-medium pb-[8px] mb-[10px] border-b border-[#DDD8CC]">
                    {group.title}
                  </h3>
                  <dl className="grid grid-cols-[44%_1fr] m-0">
                    {group.items.map((it, i) => (
                      <React.Fragment key={i}>
                        <dt className="text-[#6F6C66] text-[13px] py-[8px] pr-[12px] border-b border-[#DDD8CC] last:border-b-0">
                          {it.k}
                        </dt>
                        <dd className={`m-0 text-[14px] py-[8px] border-b border-[#DDD8CC] last:border-b-0 ${it.miss ? "text-[#7A2E2A] font-medium flex items-center" : ""}`}>
                          {it.miss && <span className="inline-block w-[9px] h-[9px] rounded-full bg-[#7A2E2A] mr-[7px]" />}
                          {it.v}
                        </dd>
                      </React.Fragment>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          </section>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-[#2F5A4B] text-[#F3EFE6] py-[34px]">
        <div className="max-w-[960px] mx-auto px-8 text-center">
          <div className="inline-flex items-center gap-[10px]">
            <span className="font-serif-custom text-[26px] tracking-tight">Regwell</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 border border-[#F3EFE6]/30 mt-4">
            {["Overview", "Onboarding", "Case record", "Pathway", "Support log", "Plans", "Documents", "Settings"].map((link, i) => (
              <a 
                key={i} 
                href="#" 
                className="p-[14px_12px] text-[#F3EFE6] no-underline font-medium text-[14px] border-r border-b border-[#F3EFE6]/30 hover:bg-[#F3EFE6]/10 transition-colors"
              >
                {link}
              </a>
            ))}
          </div>
          <div className="mt-[24px] font-mono-custom text-[12px] opacity-80">
            Regwell Supported Accommodation Evidence System
          </div>
        </div>
      </footer>

      {/* Report Missing Dialog */}
      <Dialog open={isReportModalOpen} onOpenChange={setIsReportModalOpen}>
        <DialogContent className="bg-[#FBF9F4] text-[#1A1917] border border-[#DDD8CC] rounded-[8px] max-w-[520px] p-[24px_26px]">
          <DialogHeader>
            <DialogTitle className="font-serif-custom text-[22px] font-medium text-[#7A2E2A] m-0">
              Report Jaydon missing
            </DialogTitle>
            <DialogDescription className="text-[#6F6C66] text-[13.5px] mt-[4px]">
              This will create a missing episode record and prompt you for the police CAD number and risk assessment.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-2">
            <div>
              <Label className="block text-[12.5px] text-[#6F6C66] mb-1">Last seen date & time</Label>
              <Input type="datetime-local" className="bg-[#F3EFE6] border-[#DDD8CC] text-[14px]" />
            </div>
            <div>
              <Label className="block text-[12.5px] text-[#6F6C66] mb-1">Circumstances</Label>
              <Textarea placeholder="Where was he expected, who was he with, what was he wearing?" className="bg-[#F3EFE6] border-[#DDD8CC] text-[14px] min-h-[70px]" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="block text-[12.5px] text-[#6F6C66] mb-1">Police notified?</Label>
                <select className="w-full text-[14px] p-[8px_10px] border border-[#DDD8CC] rounded-[3px] bg-[#F3EFE6] text-[#1A1917] h-[38px]">
                  <option>Not yet</option>
                  <option>Yes — 999</option>
                  <option>Yes — 101</option>
                </select>
              </div>
              <div>
                <Label className="block text-[12.5px] text-[#6F6C66] mb-1">CAD / Log number</Label>
                <Input placeholder="e.g. CAD 1234/16SEP" className="bg-[#F3EFE6] border-[#DDD8CC] text-[14px]" />
              </div>
            </div>
          </div>

          <DialogFooter className="flex justify-between items-center gap-2 mt-2">
            <small className="text-[#6F6C66] text-[12px]">Check the missing person profile first</small>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => setIsReportModalOpen(false)} className="text-[#1A1917]">
                Cancel
              </Button>
              <Button className="bg-[#7A2E2A] hover:bg-[#8F3934] text-[#F3EFE6] border-[#7A2E2A]">
                Create report
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}