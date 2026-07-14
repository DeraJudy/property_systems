'use client';

import React, { useState } from 'react';
import { Trash2, Plus, FileText, Pencil, Play, LifeBuoy, BookOpen, Layers } from 'lucide-react';
import { toast } from 'sonner';

// Shadcn UI Table Imports
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Mock data
const SESSIONS_DATA = [
  {
    id: 1,
    title: "Managing Universal Credit Long-Term",
    attachmentUrl: "#",
    videoThumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=240&auto=format&fit=crop",
  }
];

export default function YcCentral() {
  const [activeTab, setActiveTab] = useState('KeyWorkingSessions');

  const handleDeleteAll = () => {
    toast.error("All sessions have been deleted successfully.");
  };

  const handleNewRecord = () => {
    toast.success("New session record initialized!");
  };

  const handleEditSession = (title) => {
    toast(`Editing session: "${title}"`);
  };

  const handleDeleteSession = (title) => {
    toast.warning(`Deleted session: "${title}"`);
  };

  return (
    <div className="min-h-screen text-slate-900 font-sans">
      {/* Top Navigation Bar for YP Central */}
      <header className=" mt-10 px-4 py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-[#1A1A1A] animate-pulse"></span>
            <span className="font-serif text-xl font-black tracking-tight text-[#1A1A1A]">YP Central</span>
          </div>
          
          {/* Tabs Navigation */}
          <nav className="flex gap-1 bg-slate-200/50 p-1 rounded-xl w-fit">
            <button
              onClick={() => setActiveTab('KeyWorkingSessions')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'KeyWorkingSessions'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Key Working Sessions
            </button>
            <button
              onClick={() => setActiveTab('Supports')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'Supports'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              Supports
            </button>
            <button
              onClick={() => setActiveTab('YpGuide')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'YpGuide'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              YP Guide
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto p-4 md:p-8">
        
        {/* TAB 1: Key Working Sessions */}
        {activeTab === 'KeyWorkingSessions' && (
          <div className="space-y-6">
            
            {/* Tab Header & Action Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-serif font-black text-[#1A1A1A] tracking-tight">
                  Key Working Sessions
                </h1>
                <p className="text-sm md:text-base text-[#7B7B76] mt-1 font-medium">
                  Audit trail of session evidence and documents
                </p>
              </div>
              
              {/* Actions */}
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleDeleteAll}
                  className="flex items-center gap-2 bg-[#1A1A1A] text-[#FFE89C] hover:bg-black transition-colors px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete All Sessions
                </button>
                <button 
                  onClick={handleNewRecord}
                  className="flex items-center gap-2 bg-[#1A1A1A] text-white hover:bg-black transition-colors px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  New Session Record
                </button>
              </div>
            </div>

            {/* Table Container */}
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table className="w-full min-w-[700px] text-left border-collapse">
                  <TableHeader>
                    <TableRow className="border-b border-gray-100 bg-slate-50/40 hover:bg-transparent">
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase">
                        Title
                      </TableHead>
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase text-center w-[200px]">
                        Attachment
                      </TableHead>
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase text-center w-[180px]">
                        Media
                      </TableHead>
                      <TableHead className="py-4 px-6 text-xs font-black tracking-wider text-slate-800 uppercase text-center w-[120px]">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-gray-100">
                    {SESSIONS_DATA.map((session) => (
                      <TableRow key={session.id} className="hover:bg-slate-50/50 transition-colors">
                        {/* Title */}
                        <TableCell className="py-5 px-6 font-bold text-slate-900 text-sm md:text-base">
                          {session.title}
                        </TableCell>

                        {/* Attachment Button */}
                        <TableCell className="py-5 px-6 text-center">
                          <div className="inline-flex justify-center">
                            <a
                              href={session.attachmentUrl}
                              onClick={(e) => {
                                e.preventDefault();
                                toast.info("Opening document preview...");
                              }}
                              className="flex items-center gap-2 bg-[#EBF7F5] hover:bg-[#DEF2EE] text-[#0F5A4E] transition-colors px-4 py-1.5 rounded-lg text-xs font-extrabold tracking-wide uppercase"
                            >
                              <FileText className="w-4 h-4" />
                              View Doc
                            </a>
                          </div>
                        </TableCell>

                        {/* Media Thumbnail */}
                        <TableCell className="py-5 px-6">
                          <div className="flex justify-center">
                            <div 
                              onClick={() => toast.info("Playing session video clip...")}
                              className="relative group w-24 h-14 rounded-lg overflow-hidden cursor-pointer shadow-sm border border-slate-200"
                            >
                              <img 
                                src={session.videoThumbnail} 
                                alt="Media thumbnail" 
                                className="w-full h-full object-cover transition-transform group-hover:scale-105"
                              />
                              {/* Video Play Overlay */}
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity group-hover:bg-black/50">
                                <div className="bg-white/20 backdrop-blur-sm p-1.5 rounded-full text-white">
                                  <Play className="w-3 h-3 fill-current" />
                                </div>
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        {/* Action Buttons */}
                        <TableCell className="py-5 px-6">
                          <div className="flex items-center justify-center gap-4">
                            <button 
                              onClick={() => handleEditSession(session.title)}
                              className="text-slate-700 hover:text-black transition-colors"
                              aria-label="Edit session"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteSession(session.title)}
                              className="text-red-500 hover:text-red-600 transition-colors"
                              aria-label="Delete session"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: Supports */}
        {activeTab === 'Supports' && (
          <div className="bg-white rounded-2xl border border-gray-200/80 p-8 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-[#EBF7F5] text-[#0F5A4E] flex items-center justify-center mx-auto mb-4">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Supports Resource Center</h2>
            <p className="text-slate-500 mt-1 max-w-md mx-auto">
              Access emergency assistance hotlines, mental health frameworks, and guide networks here.
            </p>
          </div>
        )}

        {/* TAB 3: YP Guide */}
        {activeTab === 'YpGuide' && (
          <div className="bg-white rounded-2xl border border-gray-200/80 p-8 shadow-sm text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">YP Guide & Handbook</h2>
            <p className="text-slate-500 mt-1 max-w-md mx-auto">
              Reference standard compliance procedures, portal rules, and tutorial materials.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}