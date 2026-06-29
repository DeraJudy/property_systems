// "use client";

// import PageBanner from "@/components/dashboard/PageBanner";
// import { Button } from "@/components/ui/button";

// export default function DashboardPage() {
//   return (
//     <div className="space-y-6">

//       <PageBanner title="Dashboard" subtitle="Overview of Staff, Service Users, and Properties" category="dashboard" />
      
//       {/* <div className="bg-white rounded-xl shadow-sm border p-6">
//         <p className="text-gray-600">
//           Dashboard Overview
//         </p>
//       </div> */}

//     </div>
//   );
// }

"use client";

import React from "react";
import PageBanner from "@/components/dashboard/PageBanner";
import { 
  Users, 
  Home, 
  ShieldCheck, 
  TrendingUp 
} from "lucide-react";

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
        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">vs last month</span>
      </div>
    )}
  </div>
);

export default function DashboardPage() {
  return (
    <div className="space-y-8 pb-12 p-6">
      {/* Header Section */}
      <PageBanner 
        title="Dashboard" 
        subtitle="Overview of Staff, Service Users, and Properties" 
        category="System Overview" 
      />
      
      {/* Quick Stats Grid - Reflecting Kenley Group's core pillars */}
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

    </div>
  );
}