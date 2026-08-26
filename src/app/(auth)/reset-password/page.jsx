"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { audit, auditEvent } from "@/lib/auditClient";
import {
  Eye,
  EyeOff,
  Lock,
  Loader2,
  ArrowRight,
  Building2,
} from "lucide-react";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  async function handleUpdatePassword(e) {
    e.preventDefault();

    if (password.length < 8) {
      toast.error(
        "Password must be at least 8 characters"
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    const { error } =
      await supabase.auth.updateUser({
        password,
      });

    setLoading(false);

    if (error) {
      await auditEvent({ eventType: "PASSWORD_CHANGE_FAILED", action: "PASSWORD_CHANGE", success: false, failureReason: error.message });
      toast.error(error.message);
      return;
    }

    await audit.passwordChanged({ source: "reset-password" });

    toast.success(
      "Password updated successfully"
    );

    router.push("/login");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFFDD0] px-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">

        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-xl bg-black flex items-center justify-center">
            <Building2 className="h-5 w-5 text-[#FFFDD0]" />
          </div>

          <div>
            <h1 className="font-bold text-lg">
              Kenley Property Systems
            </h1>
          </div>
        </div>

        <h2 className="text-3xl font-black text-black mb-2">
          Reset Password
        </h2>

        <p className="text-black/60 mb-8">
          Create a new secure password for your account.
        </p>

        <form
          onSubmit={handleUpdatePassword}
          className="space-y-5"
        >
          {/* Password */}

          <div>
            <label className="block mb-2 font-medium">
              New Password
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                className="w-full h-12 pl-10 pr-10 border rounded-xl"
                placeholder="Enter new password"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}

          <div>
            <label className="block mb-2 font-medium">
              Confirm Password
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/40" />

              <input
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(
                    e.target.value
                  )
                }
                className="w-full h-12 pl-10 pr-10 border rounded-xl"
                placeholder="Confirm password"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-black text-[#FFFDD0] font-semibold hover:opacity-90 transition"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin mx-auto" />
            ) : (
              <div className="flex items-center justify-center gap-2">
                Update Password
                <ArrowRight size={18} />
              </div>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}