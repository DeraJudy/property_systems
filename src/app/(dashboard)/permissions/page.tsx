import { redirect } from "next/navigation";
import AdvancedPermissionsPage from "@/features/rbac/components/AdvancedPermissionsPage";

// Roles are now managed on Users > Roles. The detailed editor stays at /permissions?advanced=1 for Super Admins.
export default async function PermissionsPage({ searchParams }: { searchParams: Promise<{ advanced?: string }> }) {
  const { advanced } = await searchParams;
  if (advanced !== "1") redirect("/users?tab=roles");
  return <AdvancedPermissionsPage />;
}
