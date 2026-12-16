import UsersTabs from "@/features/access/UsersTabs";

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <UsersTabs initialTab={tab === "roles" ? "roles" : "people"} />;
}
