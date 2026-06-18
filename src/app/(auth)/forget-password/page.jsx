// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import { supabase } from "@/lib/supabase"; // Use your configured supabase client
// import { toast } from "sonner";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Loader2, Lock } from "lucide-react";

// export default function ResetPasswordPage() {
//   const router = useRouter();
//   const [loading, setLoading] = useState(false);

//   async function handleUpdatePassword(e) {
//     e.preventDefault();
//     setLoading(true);

//     const formData = new FormData(e.target);
//     const newPassword = formData.get("password");
//     const confirmPassword = formData.get("confirmPassword");

//     if (newPassword !== confirmPassword) {
//       toast.error("Passwords match error", { description: "Passwords do not match." });
//       setLoading(false);
//       return;
//     }

//     // Update the password for the current authenticated user session
//     const { error } = await supabase.auth.updateUser({
//       password: newPassword,
//     });

//     if (error) {
//       toast.error("Update failed", { description: error.message });
//       setLoading(false);
//       return;
//     }

//     toast.success("Password updated successfully! 🎉");
//     setLoading(false);
//     router.push("/login");
//   }

//   return (
//     <div className="flex min-h-screen bg-[#FFFDD0] items-center justify-center px-6 py-12">
//       <div className="w-full max-w-sm space-y-6">
//         <div className="text-center">
//           <h1 className="text-2xl font-bold text-black">Update Password</h1>
//           <p className="text-sm text-black/60 mt-2">Enter your new secure password below.</p>
//         </div>

//         <form onSubmit={handleUpdatePassword} className="space-y-4">
//           <div className="space-y-2">
//             <Label htmlFor="password text-black">New Password</Label>
//             <div className="relative">
//               <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
//               <Input
//                 id="password"
//                 name="password"
//                 type="password"
//                 required
//                 placeholder="Min. 8 characters"
//                 className="pl-10 h-12 border-black/20 focus-visible:ring-black"
//               />
//             </div>
//           </div>

//           <div className="space-y-2">
//             <Label htmlFor="confirmPassword text-black">Confirm Password</Label>
//             <div className="relative">
//               <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
//               <Input
//                 id="confirmPassword"
//                 name="confirmPassword"
//                 type="password"
//                 required
//                 placeholder="Repeat password"
//                 className="pl-10 h-12 border-black/20 focus-visible:ring-black"
//               />
//             </div>
//           </div>

//           <Button 
//             type="submit" 
//             disabled={loading}
//             className="w-full h-12 bg-black hover:bg-black/80 text-[#FFFDD0] rounded-xl shadow-lg mt-2"
//           >
//             {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Update Password"}
//           </Button>
//         </form>
//       </div>
//     </div>
//   );
// }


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
    <div className="min-h-screen flex items-center justify-center">
      <form
        onSubmit={handleReset}
        className="w-full max-w-md space-y-4"
      >
        <h1 className="text-2xl font-bold">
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