"use client";

import React from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { usePermissionsAdmin } from "@/features/rbac/usePermissionsAdmin";
import PermissionsView from "@/features/rbac/components/PermissionsView";

export default function AdvancedPermissionsPage() {
  const model = usePermissionsAdmin();

  if (model.isLoading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#121212]/40" />
      </div>
    );
  }

  if (!model.myPermissionSet.size) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] p-8">
        <div className="max-w-xl mx-auto mt-20 bg-white border border-[#121212]/10 rounded-xl p-8 text-center">
          <LockKeyhole className="h-8 w-8 mx-auto mb-4 text-[#121212]/50" />
          <h1 className="font-serif text-2xl">Access Restricted</h1>
          <p className="text-sm text-[#121212]/60 mt-2">
            You do not have permission to manage system roles and permissions.
          </p>
        </div>
      </div>
    );
  }

  return <PermissionsView {...model} />;
}
