import { redirect } from "next/navigation";
import { createClient } from "@/lib/superbase/server";
import DashboardShell from "./dashboardShell";
import { PermissionsProvider } from "@/context/PermissionsContext";
import { OrganisationProvider } from "@/context/OrganisationContext";
import IdleLogoutGuard from "@/components/dashboard/IdleLogoutGuard";

export default async function DashboardLayout({ children }) {
  const supabase = await createClient();

  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    redirect("/login");
  }

  return (
    <PermissionsProvider>
      <OrganisationProvider>
        <IdleLogoutGuard>
          <DashboardShell>{children}</DashboardShell>
        </IdleLogoutGuard>
      </OrganisationProvider>
    </PermissionsProvider>
  );
}
