"use client"

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  ClipboardList, 
  BookOpen, 
  MessageSquare, 
  Sprout, 
  Fingerprint, 
  Heart, 
  GraduationCap, 
  Wallet, 
  ShieldCheck, 
  Home, 
  Users, 
  Plus, 
  FileText, 
  Image as ImageIcon, 
  Edit3, 
  Send, 
  Trash2, 
  ChevronRight,
  Paperclip
} from 'lucide-react';

export default function RegwellDashboard() {
  const [activeTab, setActiveTab] = useState(2); // Defaulting to Daily logs
  const [logs, setLogs] = useState([
    {
      id: 1,
      date: "20 Jun 2026",
      time: "09:15",
      worker: "Omar Mahmood",
      note: "Prompted Reaper with morning self-care and breakfast; encouraged him out for a short walk. Calm and cooperative throughout.",
      plan: "Routine & self-care",
      att: [{ name: "walk_checkin.jpg", type: "photo" }]
    },
    {
      id: 2,
      date: "18 Jun 2026",
      time: "14:40",
      worker: "Megan",
      note: "Accompanied Reaper to the Rift shop. Positive mood, engaged well with staff and peers.",
      plan: "Wellbeing & getting out",
      att: [
        { name: "outing_photo.jpg", type: "photo" },
        { name: "bus_receipt.pdf", type: "file" }
      ]
    },
    {
      id: 3,
      date: "16 Jun 2026",
      time: "10:20",
      worker: "Adnan",
      note: "Supported attendance at blood test; followed up optician lenses. No concerns raised.",
      plan: "Health",
      att: [{ name: "appointment_letter.pdf", type: "file" }]
    }
  ]);

  const tabs = [
    { id: 0, label: "About me", icon: User },
    { id: 1, label: "Support & planning", icon: ClipboardList, docs: [["Support plan", "Updated 10 Jun 2026"], ["Placement plan & agreement", "Signed on admission"], ["Risk assessment", "Updated 17 Jun 2026"], ["Missing & CSE risk plans", "On file"]] },
    { id: 2, label: "Daily logs", icon: BookOpen, hasEntries: true },
    { id: 3, label: "Key working sessions", icon: MessageSquare },
    { id: 4, label: "Outcomes", icon: Sprout, docs: [["Placement stability", "On track · reviewed Jun 2026"], ["Education, training or employment", "NEET — active engagement plan in place"]] },
    { id: 5, label: "Identity & status", icon: Fingerprint, docs: [["ID & proof of date of birth", "On file"], ["NI number & right to work", "On file"]] },
    { id: 6, label: "Health & wellbeing", icon: Heart },
    { id: 7, label: "Education & work", icon: GraduationCap },
    { id: 8, label: "Independence & money", icon: Wallet },
    { id: 9, label: "Safeguarding", icon: ShieldCheck },
    { id: 10, label: "Accommodation & rights", icon: Home },
    { id: 11, label: "Professional feedback", icon: Users }
  ];

  const handleDeleteLog = (id) => {
    setLogs(logs.filter(log => log.id !== id));
  };

  return (
    <div className="w-full min-h-screen text-[#F4EFE0] p-4 md:p-8 flex justify-center items-start selection:bg-[#3F7A69]/30">
      <div className="w-full bg-black border border-[#F4EFE0]/10 rounded-2xl overflow-hidden shadow-2xl">

        {/* Profile Summary Card */}
        <div className="text-center py-6 px-4 bg-gradient-to-b from-transparent to-[#0D0D0C]">
          <div className="inline-flex w-12 h-12 rounded-full border border-[#A3C1AD]/40 items-center justify-center mb-3">
            <User className="w-5 h-5 text-[#F4EFE0]" />
          </div>
          <h1 className="font-serif text-lg md:text-xl font-medium tracking-wide text-white">Reaper Mills Bloodthorn</h1>
          <p className="text-xs text-[#F4EFE0]/50 mt-1 font-sans">
            19 yrs &nbsp;·&nbsp; Standalone flat, Peterborough &nbsp;·&nbsp; Keyworker: Omar Mahmood
          </p>
        </div>

        {/* Dynamic Grid Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 p-4 bg-[#0D0D0C] border-t border-b border-[#F4EFE0]/10">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border transition-all duration-150 text-center relative group
                  ${isActive 
                    ? 'bg-[#3F7A69]/15 border-[#3F7A69] text-[#F4EFE0]' 
                    : 'bg-[#F4EFE0]/5 border-[#F4EFE0]/10 text-[#F4EFE0]/70 hover:bg-[#F4EFE0]/10 hover:border-[#A3C1AD]/30'
                  }`}
              >
                <IconComponent className={`w-5 h-5 transition-colors ${isActive ? 'text-[#F4EFE0]' : 'text-[#A3C1AD]'}`} />
                <span className="text-xs tracking-tight font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Workspace Area - matching requested #F2ECDC theme */}
        <div className="bg-[#F2ECDC] text-[#2B271F] p-6 min-h-[340px] transition-colors duration-150">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#3F7A69] font-semibold">
              {tabs[activeTab].label}
            </h2>
            {tabs[activeTab].hasEntries && (
              <button className="inline-flex items-center gap-1.5 bg-[#3F7A69] hover:bg-[#356A5B] text-[#F4EFE0] px-4 py-2 text-xs font-medium rounded-lg shadow-sm transition-colors">
                <Plus className="w-3.5 h-3.5" />
                Add log entry
              </button>
            )}
          </div>

          {/* Tab Content Panes */}
          <div className="space-y-3">
            <AnimatePresence mode="wait">
              {activeTab === 2 ? (
                <motion.div 
                  initial={{ opacity: 0, y: 6 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0 }}
                  className="space-y-3"
                >
                  <p className="text-xs text-[#2B271F]/50 font-sans mb-1">{logs.length} entries</p>
                  
                  {logs.map((log) => (
                    <div key={log.id} className="bg-[#FBF8EF] border border-[#2B271F]/14 rounded-xl p-4 shadow-sm group hover:border-[#2B271F]/25 transition-all">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                        <div className="text-xs font-medium text-[#2B271F]/90">
                          <span>{log.date}</span>
                          {log.time && <span className="text-[#2B271F]/50"> · {log.time}</span>}
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-xs text-[#2B271F]/70">
                          <span className="w-5 h-5 rounded-full bg-[#3F7A69]/10 text-[#3F7A69] flex items-center justify-center text-[10px] font-bold">
                            {log.worker.split(' ').map(n => n[0]).join('')}
                          </span>
                          {log.worker}
                        </div>
                      </div>

                      <p className="text-sm text-[#2B271F]/85 leading-relaxed tracking-wide mb-3">
                        {log.note}
                      </p>

                      {log.plan && (
                        <div className="text-[11px] text-[#3F7A69] font-medium mb-3 flex items-center gap-1">
                          <span>↳</span> {log.plan}
                        </div>
                      )}

                      {/* Card Action / Attachments Footer */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#2B271F]/10">
                        <div className="flex flex-wrap gap-1.5">
                          {log.att && log.att.length > 0 ? (
                            log.att.map((file, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1 bg-[#2B271F]/5 hover:bg-[#3F7A69]/10 hover:text-[#3F7A69] border border-[#2B271F]/15 rounded-md px-2 py-1 text-[11px] text-[#2B271F]/70 transition-colors cursor-pointer">
                                {file.type === 'photo' ? <ImageIcon className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                                {file.name}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-[#2B271F]/35 italic">No attachments</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1 opacity-90 sm:opacity-40 group-hover:opacity-100 transition-opacity ml-auto">
                          <button className="p-1.5 text-[#2B271F]/60 hover:text-[#2B271F] hover:bg-[#2B271F]/5 rounded-md transition-colors" title="Edit">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button className="p-1.5 text-[#2B271F]/60 hover:text-[#3F7A69] hover:bg-[#3F7A69]/10 rounded-md transition-colors" title="Notify Professional">
                            <Send className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDeleteLog(log.id)} className="p-1.5 text-[#2B271F]/60 hover:text-[#B5483B] hover:bg-[#B5483B]/10 rounded-md transition-colors" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 6 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  className="space-y-1.5"
                >
                  {(tabs[activeTab].docs || [["No documents found", "No dynamic data linked to this view yet"]]).map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3.5 rounded-lg border border-transparent hover:bg-[#2B271F]/5 hover:border-[#2B271F]/10 cursor-pointer group transition-all">
                      <div>
                        <div className="text-sm font-medium text-[#2B271F]">{doc[0]}</div>
                        <div className="text-xs text-[#2B271F]/50 mt-0.5">{doc[1]}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#3F7A69] opacity-40 group-hover:opacity-100 transform group-hover:translate-x-0.5 transition-all" />
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

      </div>
    </div>
  );
}