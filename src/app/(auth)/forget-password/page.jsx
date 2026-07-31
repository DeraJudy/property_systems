"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReset(e) {
  e.preventDefault();

  setLoading(true);

  try {
    const { data, error } =
      await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo:
            `${window.location.origin}/reset-password`,
        }
      );

    console.log("Supabase Response:", data);
    console.log("Supabase Error:", error);

    if (error) {
      toast.error("Reset email failed");
      console.error(error);
      return;
    }

    toast.success(
      "Password reset email sent."
    );
  } catch (err) {
    console.error("Unexpected Error:", err);
    toast.error("Unexpected error");
  } finally {
    setLoading(false);
  }
}

  return (
    <div className="min-h-screen flex items-center bg-[#FFFDD0] justify-center">
      <form
        onSubmit={handleReset}
        className="w-full max-w-md space-y-4 bg-white px-8 py-12 rounded-2xl"
      >
        <h1 className="text-2xl font-bold e">
          Forgot Password
        </h1>

        <input
          type="email"
          required
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border p-3 rounded"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-black text-white p-3 rounded"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
    </div>
  );
}