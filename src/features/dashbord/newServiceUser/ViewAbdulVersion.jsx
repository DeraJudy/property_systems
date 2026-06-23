"use client"

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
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
} from 'lucide-react';
import AboutMeTab from '@/components/profile-tabs/AboutMeTab';
import { supabase } from '@/lib/supabase';
import SupportLogsTab from '@/components/profile-tabs/SupportLogsTab';
import KeyWorkingSessionsTab from '@/components/profile-tabs/KeyWorkingSessionsTab';

export default function RegwellDashboard() {
  const [activeTab, setActiveTab] = useState(2); // Defaulting to Daily logs
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const router = useRouter();

  const [userData, setUserData] = useState(null);
  const [uploadTargetField, setUploadTargetField] = useState('');
  const [isUploadModalsOpen, setIsUploadModalsOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [deleteAllTarget, setDeleteAllTarget] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [sortOrder, setSortOrder] = useState('desc');
  const [sortConfig, setSortConfig] = useState({ key: 'session_date', direction: 'desc' });
  const [copiedId, setCopiedId] = useState(null);
  const [kwsDocs, setKwsDocs] = useState([
    {
      id: 1,
      kws_name: 'Initial key working session',
      doc_url: 'https://example.com/session.pdf',
      media_url: 'https://example.com/session.mp4',
    },
  ]);
  const [independenceMilestones, setIndependenceMilestones] = useState([
    { title: 'Budgeting training', description: 'Completed first budgeting session' },
  ]);
  const [progressPercentage, setProgressPercentage] = useState(33);

  const handleFileUpload = (e, field) => {
    console.log('upload', field, e?.target?.files?.[0]);
  };

  const handleDeleteItem = (field, item) => {
    console.log('delete', field, item);
  };

  const openDocument = (url) => {
    if (typeof window !== 'undefined') {
      window.open(url, '_blank');
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch a single service user (adjust table name/filters as needed)
        const { data: user, error: userError } = await supabase
          .from('service_users')
          .select('*')
          .limit(1)
          .single();

        if (userError && !user) {
          setError(userError.message || 'Failed to load user');
          setLoading(false);
          return;
        }

        if (user) setUserData(user);

        // Fetch related logs if user id exists. Update table/column names to match your schema.
        if (user && user.id) {
          const { data: logsData, error: logsError } = await supabase
            .from('support_logs')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

          if (!logsError && logsData) setLogs(logsData);
        }
      } catch (err) {
        setError(err?.message || String(err));
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const tabs = [
    {
      id: 0,
      label: 'About me',
      icon: User,
    },
    {
      id: 1,
      label: 'Support & planning',
      icon: ClipboardList,
      docs: [
        ['Support plan', 'Updated 10 Jun 2026'],
        ['Placement plan & agreement', 'Signed on admission'],
        ['Risk assessment', 'Updated 17 Jun 2026'],
        ['Missing & CSE risk plans', 'On file'],
      ],
    },
    {
      id: 2,
      label: 'Daily logs',
      icon: BookOpen,
      hasEntries: true,
    },
    {
      id: 3,
      label: 'Key working sessions',
      icon: MessageSquare,
    },
    {
      id: 4,
      label: 'Outcomes',
      icon: Sprout,
      docs: [
        ['Placement stability', 'On track · reviewed Jun 2026'],
        ['Education, training or employment', 'NEET — active engagement plan in place'],
      ],
    },
    {
      id: 5,
      label: 'Identity & status',
      icon: Fingerprint,
      docs: [
        ['ID & proof of date of birth', 'On file'],
        ['NI number & right to work', 'On file'],
      ],
    },
    {
      id: 6,
      label: 'Health & wellbeing',
      icon: Heart,
    },
    {
      id: 7,
      label: 'Education & work',
      icon: GraduationCap,
    },
    {
      id: 8,
      label: 'Independence & money',
      icon: Wallet,
    },
    {
      id: 9,
      label: 'Safeguarding',
      icon: ShieldCheck,
    },
    {
      id: 10,
      label: 'Accommodation & rights',
      icon: Home,
    },
    {
      id: 11,
      label: 'Professional feedback',
      icon: Users,
    },
  ];

  const handleDeleteLog = (id) => {
    setLogs(logs.filter((log) => log.id !== id));
  };

  const activeTabMeta = tabs.find((tab) => tab.id === activeTab) || tabs[0];

  return (
    <div className="min-h-screen text-[#F4EFE0] py-6 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#060606] shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
          <div className="bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.08),_transparent_40%),linear-gradient(180deg,_rgba(255,255,255,0.04),_transparent)] p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-4">
                <p className="text-xs uppercase tracking-[0.4em] text-slate-400">Service user profile</p>
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">Reaper Mills Bloodthorn</h1>
                <p className="max-w-2xl text-sm text-slate-300">Age 19 · Standalone flat, Peterborough · Keyworker: Omar Mahmood · Last review 10 Jun 2026.</p>
              </div>
            </div>
          </div>

          <div className="space-y-8 p-4 sm:p-6 lg:p-8">
            <div className="rounded-[2rem] border border-white/10 bg-[#111] p-4 sm:p-6">
              <div>
                <h2 className="text-base font-semibold uppercase tracking-[0.35em] text-slate-400">Profile sections</h2>
                <p className="mt-2 text-sm text-slate-300">Choose a section to view records, documents, plans and progress.</p>

                
                <Tabs
                  value={String(activeTab)}
                  onValueChange={(value) => setActiveTab(Number(value))}
                >
                  {/* =======================
                      TABS SECTION (TOP)
                  ======================= */}
                  <div className="mt-6">
                    <TabsList className="grid w-full h-auto bg-[#111] p-0 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-white">
                      {tabs.map((tab) => {
                        const Icon = tab.icon;

                        return (
                          <TabsTrigger
                            key={tab.id}
                            value={String(tab.id)}
                            className="
                              h-auto
                              p-5
                              rounded-xl
                              border
                              border-white/10
                              bg-[#0a0a0a]
                              flex
                              flex-col
                              items-center
                              justify-center
                              gap-3
                              text-center
                              text-white
                              data-[state=active]:bg-[#3F7A69]
                              data-[state=active]:text-white
                            "
                          >
                            <Icon className="h-5 w-5" />

                            <div>
                              <p className="font-medium">
                                {tab.label}
                              </p>

                              <p className="text-xs opacity-70 mt-1">
                                {tab.description}
                              </p>
                            </div>
                          </TabsTrigger>
                        );
                      })}
                    </TabsList>
                  </div>

                  {/* =======================
                      SEPARATOR
                  ======================= */}
                  <div className="my-12 border-t border-white/10" />
                  <br /><br /><br /><br /><br /><br /><br /><br />

                  {/* =======================
                      CONTENT SECTION (BOTTOM)
                  ======================= */}
                  <div className="rounded-2xl bg-[#F2ECDC] p-6 min-h-[500px]">
                    <div className="mb-6">
                      <p className="text-xs uppercase tracking-widest text-[#3F7A69]">
                        {activeTabMeta.label}
                      </p>

                      <p className="text-sm text-[#666] mt-2">
                        {activeTabMeta.description}
                      </p>
                    </div>

                    {/* TAB CONTENTS */}
                    <TabsContent value="0">
                      <AboutMeTab
                        userData={userData}
                        handleFileUpload={handleFileUpload}
                        isUploadingDoc={false}
                        handleDeleteItem={handleDeleteItem}
                        openDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="1">
                      {/* Support Planning Content */}
                    </TabsContent>

                    <TabsContent value="2">
                      <SupportLogsTab
                        logs={logs}
                        id="1"
                        sortOrder={sortOrder}
                        router={router}
                        sortedLogs={logs}
                        setSelectedLog={setSelectedLog}
                        handleDeleteLog={handleDeleteLog}
                        handleCopy={() => {}}
                        copiedId={copiedId}
                        setIsExportModalOpen={setIsExportModalOpen}
                        setDeleteAllTarget={setDeleteAllTarget}
                        setIsDeleteAllModalOpen={setIsDeleteAllModalOpen}
                        toggleSortOrder={() =>
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                        }
                        sortConfig={sortConfig}
                        setSortConfig={setSortConfig}
                        openDocument={openDocument}
                      />
                    </TabsContent>

                    <TabsContent value="3">
                      <KeyWorkingSessionsTab
                        kwsDocs={kwsDocs}
                        setIsUploadModalOpen={setIsUploadModalsOpen}
                        setSelectedKWSId={setSelectedLog}
                        openDocument={openDocument}
                      />
                    </TabsContent>
                  </div>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
