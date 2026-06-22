import { redirect } from "next/navigation";
import { createClient } from "@/lib/superbase/server";
import DashboardShell from "./dashboardShell";
import { PermissionsProvider } from "@/context/PermissionsContext";
import IdleLogoutGuard from "@/components/dashboard/IdleLogoutGuard";

export default async function DashboardLayout({ children }) {

  const supabase = await createClient(); 

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <PermissionsProvider>
      <IdleLogoutGuard>
        <DashboardShell>
          {children}
        </DashboardShell>
      </IdleLogoutGuard>
    </PermissionsProvider>;
}