import { redirect } from "next/navigation";

// Sign-up is closed. People are invited from the Users page instead.
export default function DashboardRegisterPage() {
  redirect("/users");
}
