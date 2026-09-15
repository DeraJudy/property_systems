import { use } from "react";
import { createClient } from "@/lib/superbase/clientUtils"; // Adjust path to your Supabase server client creator
import { notFound } from "next/navigation";
import SupportLogsTable from "./SupportLogsTable";

export default async function ServiceUserPage({ params }) {
  // Resolve dynamic route params safely
  const { id } = await params;
  const supabase = await createClient();

  // 1. Fetch Service User Intake Profile
  const { data: user, error: userError } = await supabase
    .from("service_user_intake")
    .select("*, assigned_property:properties!service_user_intake_property_id_fkey(id, property_name)")
    .eq("id", id)
    .single();

  if (userError || !user) {
    return notFound();
  }

  // 2. Fetch Associated Support Logs
  const { data: supportLogs, error: logsError } = await supabase
    .from("support_logs")
    .select("*")
    .eq("service_user_id", id)
    .order("session_date", { ascending: false });

  if (logsError) {
    console.error("Error loading logs:", logsError.message);
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
        
      {/* Header section requested */}
      <h1 className="text-3xl mt-10 text-black font-bold uppercase">
        {user.service_user_name}
      </h1>

      {/* Property badge display */}
      <div className="flex flex-col gap-3 mt-2 mb-6">
        <div className="flex items-center gap-2 text-slate-500">
          {/* Custom fallback icon or Lucide Home icon if you have it */}
          <span className="text-xs font-bold uppercase tracking-tight">
            🏠 {user?.assigned_property?.property_name || "No Property Assigned"}
          </span>
        </div>
      </div>

      {/* Passing data directly to the interactive data table */}
      <SupportLogsTable initialLogs={supportLogs || []} id={id} />
    </div>
  );
}