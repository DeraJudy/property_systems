"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const finishLogin = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        toast.error("Authentication failed");
        router.push("/login");
        return;
      }

      const avatar = user.user_metadata?.avatar_url;
      const fullName =
        user.user_metadata?.full_name || user.user_metadata?.name || user.email;

      // Check if profile exists
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .single();

      // No Regwell account for this sign-in. Sign-up is closed: accounts come from an invite.
      if (profileError || !profile) {
        await supabase.auth.signOut();
        toast.error("There's no Regwell account for this email. Ask your administrator to invite you.");
        router.push("/login");
        return;
      }

      // Update Google profile image + name
      await supabase
        .from("profiles")
        .update({
          avatar_url: avatar,
          full_name: fullName,
        })
        .eq("id", user.id);

      toast.success("Logged in with Google 🎉");

      router.push("/dashboard");
    };

    finishLogin();
  }, [router]);

  return (
    <div className="flex h-screen items-center justify-center">
      Signing you in...
    </div>
  );
}
