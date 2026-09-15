"use client";

import { ShieldX } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
  const router = useRouter();
  return (
    <main className="min-h-screen bg-[#F4F1EA] flex items-center justify-center p-6">
      <section className="w-full max-w-xl rounded-3xl border border-[#D8D1C5] bg-white p-10 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-700">
          <ShieldX size={34} aria-hidden="true" />
        </div>
        <p className="text-xs font-black uppercase tracking-[0.25em] text-red-700">403 Forbidden</p>
        <h1 className="mt-3 text-3xl font-black text-black">Access denied</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-gray-600">
          You do not have permission to open this page or perform this action.
          If you believe you need access, contact an administrator.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button variant="outline" onClick={() => router.back()}>Go back</Button>
          <Button onClick={() => router.push("/dashboard")}>Dashboard</Button>
        </div>
      </section>
    </main>
  );
}
