// "use client";

// import React, { useEffect, useState } from "react";
// import PageBanner from "@/components/dashboard/PageBanner";
// import { Users, Home, ShieldCheck, TrendingUp } from "lucide-react";

// import { supabase } from "@/lib/supabase"; // Adjust path to your Supabase client
// import { motion } from "framer-motion";
// import {
//   Calendar,
//   User,
//   Clock,
//   Loader2,
//   AlertCircle,
//   ArrowRight,
// } from "lucide-react";
// import { Card } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import Link from "next/link";

// // Standardized Stat Card Component for the ERP density
// const StatCard = ({ title, value, icon: Icon, trend }) => (
//   <div className="rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-md">
//     <div className="flex items-center justify-between">
//       <div>
//         <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
//           {title}
//         </p>
//         <h3 className="mt-2 text-3xl font-black tracking-tight text-primary">
//           {value}
//         </h3>
//       </div>
//       <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
//         <Icon size={24} />
//       </div>
//     </div>
//     {trend && (
//       <div className="mt-4 flex items-center gap-2">
//         <span className="text-xs font-bold text-foreground">{trend}</span>
//         <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
//           vs last month
//         </span>
//       </div>
//     )}
//   </div>
// );

// export default function DashboardPage() {
  
//   return (
//     <div className="space-y-8 p-10">
//       {/* Header Section */}
//       <PageBanner
//         title="Dashboard"
//         subtitle="Overview of Staff, Service Users, and Properties"
//         category="System Overview"
//       />

//       {/* Quick Stats Grid - Reflecting Kenley Group's core pillars */}
//       {/* <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
//         <StatCard 
//           title="Active Staff" 
//           value="24" 
//           icon={Users} 
//           trend="+2"
//         />
//         <StatCard 
//           title="Total Properties" 
//           value="12" 
//           icon={Home} 
//           trend="Stable"
//         />
//         <StatCard 
//           title="Service Users" 
//           value="48" 
//           icon={ShieldCheck} 
//           trend="+5"
//         />
//         <StatCard 
//           title="Compliance Rate" 
//           value="98%" 
//           icon={TrendingUp} 
//         />
//       </div> */}

      
//     </div>
//   );
// }


"use client";

import React, { useEffect, useState } from "react";
import PageBanner from "@/components/dashboard/PageBanner";
import { Users, Home, ShieldCheck, TrendingUp } from "lucide-react";

import { supabase } from "@/lib/supabase"; // Adjust path to your Supabase client
import { motion } from "framer-motion";
import {
  Calendar,
  User,
  Clock,
  Loader2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

// Standardized Stat Card Component for the ERP density
const StatCard = ({ title, value, icon: Icon, trend }) => (
  <div className="rounded-2xl border border-border bg-card p-6 transition-all hover:shadow-md">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
          {title}
        </p>
        <h3 className="mt-2 text-3xl font-black tracking-tight text-primary">
          {value}
        </h3>
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Icon size={24} />
      </div>
    </div>
    {trend && (
      <div className="mt-4 flex items-center gap-2">
        <span className="text-xs font-bold text-foreground">{trend}</span>
        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
          vs last month
        </span>
      </div>
    )}
  </div>
);

export default function DashboardPage() {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecentFollowUps();
  }, []);

  const fetchRecentFollowUps = async () => {
    try {
      setLoading(true);

      // Get today's date formatted as YYYY-MM-DD
      const today = new Date().toISOString().split("T")[0];

      // Query fetches ALL matching records without limit
      const { data, error } = await supabase
        .from("support_logs")
        .select(
          "id, service_user_id, service_user_name, support_worker_name, session_type, follow_up_date, notes",
        )
        .gte("follow_up_date", today) // >= Today (Includes today, tomorrow, next week, next month, next year, etc.)
        .order("follow_up_date", { ascending: true }); // Earliest dates first

      if (error) throw error;
      setFollowUps(data || []);
    } catch (err) {
      console.error("Error fetching follow-ups:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper to format dates into relative text (Today, Tomorrow, In X days, or Date)
  const getRelativeDateLabel = (dateString) => {
    if (!dateString) return { label: "N/A", style: "bg-gray-100 text-gray-800 border-gray-300" };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const targetDate = new Date(dateString);
    targetDate.setHours(0, 0, 0, 0);

    const diffInTime = targetDate.getTime() - today.getTime();
    const diffInDays = Math.round(diffInTime / (1000 * 3600 * 24));

    if (diffInDays === 0)
      return {
        label: "Today",
        style: "bg-emerald-100 text-emerald-800 border-emerald-300",
      };
    if (diffInDays === 1)
      return {
        label: "Tomorrow",
        style: "bg-blue-100 text-blue-800 border-blue-300",
      };
    if (diffInDays > 1 && diffInDays <= 7)
      return {
        label: `In ${diffInDays} days`,
        style: "bg-amber-100 text-amber-800 border-amber-300",
      };

    // Standard formatted date for dates further out
    const formatted = targetDate.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    return {
      label: formatted,
      style: "bg-gray-100 text-gray-800 border-gray-300",
    };
  };

  if (loading) {
    return (
      <Card className="p-6 shadow-card flex items-center justify-center min-h-[200px]">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </Card>
    );
  }

  return (
    <div className="space-y-8 p-10">
      {/* Header Section */}
      <PageBanner
        title="Dashboard"
        subtitle="Overview of Staff, Service Users, and Properties"
        category="System Overview"
      />

      {/* Quick Stats Grid */}
      {/* <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Active Staff" 
          value="24" 
          icon={Users} 
          trend="+2"
        />
        <StatCard 
          title="Total Properties" 
          value="12" 
          icon={Home} 
          trend="Stable"
        />
        <StatCard 
          title="Service Users" 
          value="48" 
          icon={ShieldCheck} 
          trend="+5"
        />
        <StatCard 
          title="Compliance Rate" 
          value="98%" 
          icon={TrendingUp} 
        />
      </div> */}

      <Card className="shadow-card p-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#123d2b]" />
            <h2 className="text-lg font-bold text-foreground">
              All Upcoming Follow-Ups
            </h2>
          </div>
          <span className="text-xs bg-accent text-accent-foreground px-2.5 py-1 rounded-full font-medium">
            {followUps.length} Scheduled
          </span>
        </div>

        {followUps.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground text-sm flex flex-col items-center gap-2">
            <AlertCircle className="w-6 h-6 text-muted-foreground/60" />
            <p>No upcoming follow-ups found.</p>
          </div>
        ) : (
          /* Scrollable area added so listing hundreds of entries won't break dashboard layout */
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {followUps.map((item) => {
              const dateInfo = getRelativeDateLabel(item.follow_up_date);

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start justify-between p-3 rounded-lg bg-muted/50 border border-border/50 hover:bg-muted transition-colors"
                >
                  <div className="space-y-1 max-w-[70%]">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <User className="w-3.5 h-3.5 text-[#123d2b]" />
                      <span>{item.service_user_name || "Unknown User"}</span>
                      <span className="text-xs font-normal text-muted-foreground uppercase px-1.5 py-0.5 rounded bg-background border">
                        {item.session_type}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-1 italic">
                      "{item.notes}"
                    </p>

                    <p className="text-xs text-muted-foreground">
                      Worker:{" "}
                      <span className="font-medium text-foreground">
                        {item.support_worker_name || "N/A"}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div
                      className={`flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md border ${dateInfo.style}`}
                    >
                      <Clock className="w-3 h-3" />
                      {dateInfo.label}
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      asChild
                    >
                      <Link href={`/support-logs/${item.id}/edit`}>
                        View <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}