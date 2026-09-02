"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import MobileSidebar from "@/components/dashboard/MobileSidebar";
import Header from "@/components/dashboard/Header";

export default function DashboardShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-16 border-b bg-[#FFFDD0]" />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header setSidebarOpen={setSidebarOpen} />

      <div className="flex flex-1">
        <Sidebar />

        <MobileSidebar
          open={sidebarOpen}
          setOpen={setSidebarOpen}
        />

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
