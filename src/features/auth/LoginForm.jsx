// "use client";

// import { useEffect, useState, useCallback, useRef } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import {
//   Building2,
//   Mail,
//   Lock,
//   ArrowRight,
//   Eye,
//   EyeOff,
//   Loader2,
// } from "lucide-react";
// import { motion } from "framer-motion";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { useRouter, useSearchParams } from "next/navigation";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";

// export default function LoginForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
  
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
  
//   const TIMEOUT_DURATION = 10 * 60 * 1000; 
//   const timeoutRef = useRef(null);

//   // --- 1. SESSION TIMEOUT LOGIC ---
//   const handleAutoLogout = useCallback(async () => {
//     const { data: { session } } = await supabase.auth.getSession();
    
//     if (session) {
//       await supabase.auth.signOut();
//       toast.error("Session expired", {
//         description: "Logged out due to 10 minutes of inactivity.",
//       });
//       router.push("/login");
//     }
//   }, [router]);

//   const resetTimer = useCallback(() => {
//     if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     timeoutRef.current = setTimeout(handleAutoLogout, TIMEOUT_DURATION);
//   }, [handleAutoLogout, TIMEOUT_DURATION]);

//   useEffect(() => {
//     const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
//     resetTimer();
//     events.forEach((event) => window.addEventListener(event, resetTimer));

//     return () => {
//       if (timeoutRef.current) clearTimeout(timeoutRef.current);
//       events.forEach((event) => window.removeEventListener(event, resetTimer));
//     };
//   }, [resetTimer]);


//   // --- 2. AUTH & REDIRECT LOGIC ---
//   async function handleLogin(e) {
//     e.preventDefault();
//     setLoading(true);

//     const formData = new FormData(e.target);
//     const email = formData.get("email");
//     const password = formData.get("password");

//     if (!email || !password) {
//       toast.error("Required fields missing");
//       setLoading(false);
//       return;
//     }

//     const { error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });

//     if (error) {
//       setLoading(false);
//       // Enhanced error handling for your specific environment
//       if (error.status === 400) {
//         toast.error("Invalid credentials", { description: "Please check your email and password." });
//       } else if (error.status === 429) {
//         toast.error("Too many attempts", { description: "Security lockout active. Try again later." });
//       } else {
//         toast.error("Authentication failed", { description: error.message });
//       }
//       return;
//     }

//     toast.success("Welcome back!");

//     // --- INTEGRATED REDIRECT LOGIC ---
//     // 1. Check for 'redirect' from Middleware (e.g., /login?redirect=/users)
//     // 2. Default to '/portal' (your workspace chooser) if no specific path was requested
//     const redirectTo = searchParams.get("redirect") || "/dashboard";

//     setLoading(false);
//     router.push(redirectTo);
//   }

//   return (
//     <div className="flex min-h-screen bg-[#FFFDD0]"> 
//       {/* Left: Login Form */}
//       <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.5 }}
//           className="w-full max-w-sm"
//         >

//            <Link href="/" className="mb-8 flex items-center gap-2 group">
//              <div className="flex h-9 w-9 items-center justify-center rounded-lg primary transition-transform group-hover:scale-110">
//                <Building2 className="h-5 w-5 primary-foreground-text" />
//              </div>
//              <span className="text-lg font-bold foreground-text ">
//                Kenley Property Systems
//              </span>
//            </Link>

//            <h1 className="mb-2 text-2xl font-bold foreground-text">
//              Welcome back
//            </h1>
//            <p className="mb-8 text-sm muted-foreground-text ">
//              Sign in to your account to continue
//            </p>

//           <form onSubmit={handleLogin} className="space-y-5">
//             <div className="space-y-2">
//               <Label htmlFor="email" className="text-black font-semibold">Email Address</Label>
//               <div className="relative">
//                 <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
//                 <Input
//                   id="email"
//                   name="email"
//                   type="email"
//                   required
//                   placeholder="name@kenley.com"
//                   className="pl-10 h-12 border-black/20 focus-visible:ring-black bg-white/30 text-black placeholder:text-black/30"
//                 />
//               </div>
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="password" className="text-black font-semibold">Password</Label>
//               <div className="relative">
//                 <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
//                 <Input
//                   id="password"
//                   name="password"
//                   type={showPassword ? "text" : "password"}
//                   required
//                   placeholder="••••••••"
//                   className="pl-10 pr-10 h-12 border-black/20 focus-visible:ring-black bg-white/30 text-black placeholder:text-black/30"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
//                 >
//                   {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
//                 </button>
//               </div>
//             </div>

//             <Button 
//               type="submit" 
//               disabled={loading}
//               className="w-full h-12 bg-black hover:bg-black/80 text-[#FFFDD0] rounded-xl transition-all shadow-lg"
//             >
//               {loading ? (
//                 <Loader2 className="h-5 w-5 animate-spin" />
//               ) : (
//                 <div className="flex items-center justify-center gap-2">
//                   <span>Continue</span>
//                   <ArrowRight className="h-4 w-4" />
//                 </div>
//               )}
//             </Button>
//           </form>
//         </motion.div>
//       </div>

//       {/* Right: Brand Image Panel */}
//       <div className="hidden relative flex-1 overflow-hidden lg:flex">
//         <Image
//           src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1776732259/WhatsApp_Image_2026-04-20_at_22.53.34_pyhvlf.jpg"
//           alt="Kenley Assets"
//           fill
//           priority
//           className="absolute inset-0 object-cover"
//         />
//         <div className="absolute inset-0 bg-black/70 z-10" />
//         <div className="relative flex flex-1 items-center justify-center p-16 z-20">
//           <div className="max-w-md">
            
//             <Building2 className="mb-6 h-12 w-12 text-[#FFFDD0]" />
//             <h2 className="mb-4 text-3xl lg:text-4xl font-black text-[#FFFDD0]">
//                Supported housing management, simplified
//              </h2>
//              <p className="mb-8 text-[#f7f2e9]/80 leading-relaxed">
//              Manage properties, service users, employees all in one
//                integrated platform designed for supported accommodation
//                providers.
//              </p>

//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }







"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const TIMEOUT_DURATION = 10 * 60 * 1000; 
  const timeoutRef = useRef(null);

  // --- 1. SESSION TIMEOUT LOGIC ---
  const handleAutoLogout = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session) {
      await supabase.auth.signOut();
      toast.error("Session expired", {
        description: "Logged out due to 10 minutes of inactivity.",
      });
      router.push("/login");
    }
  }, [router]);

  const resetTimer = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(handleAutoLogout, TIMEOUT_DURATION);
  }, [handleAutoLogout, TIMEOUT_DURATION]);

  useEffect(() => {
    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
    resetTimer();
    events.forEach((event) => window.addEventListener(event, resetTimer));

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, [resetTimer]);


  // --- 2. AUTH & REDIRECT LOGIC ---
  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const email = formData.get("email");
    const password = formData.get("password");

    if (!email || !password) {
      toast.error("Required fields missing");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setLoading(false);
      // Enhanced error handling for your specific environment
      if (error.status === 400) {
        toast.error("Invalid credentials", { description: "Please check your email and password." });
      } else if (error.status === 429) {
        toast.error("Too many attempts", { description: "Security lockout active. Try again later." });
      } else {
        toast.error("Authentication failed", { description: error.message });
      }
      return;
    }

    toast.success("Welcome back!");

    // --- INTEGRATED REDIRECT LOGIC ---
    // 1. Check for 'redirect' from Middleware (e.g., /login?redirect=/users)
    // 2. Default to '/portal' (your workspace chooser) if no specific path was requested
    const redirectTo = searchParams.get("redirect") || "/dashboard";

    setLoading(false);
    router.push(redirectTo);
  }

  return (
    <div className="flex min-h-screen bg-[#FFFDD0]"> 
      {/* Left: Login Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >

           <Link href="/" className="mb-8 flex items-center gap-2 group">
             <div className="flex h-9 w-9 items-center justify-center rounded-lg primary transition-transform group-hover:scale-110">
               <Building2 className="h-5 w-5 primary-foreground-text" />
             </div>
             <span className="text-lg font-bold foreground-text ">
               Kenley Property Systems
             </span>
           </Link>

           <h1 className="mb-2 text-2xl font-bold foreground-text">
             Welcome back
           </h1>
           <p className="mb-8 text-sm muted-foreground-text ">
             Sign in to your account to continue
           </p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-black font-semibold">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="name@kenley.com"
                  className="pl-10 h-12 border-black/20 focus-visible:ring-black bg-white/30 text-black placeholder:text-black/30"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-black font-semibold">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="••••••••"
                  className="pl-10 pr-10 h-12 border-black/20 focus-visible:ring-black bg-white/30 text-black placeholder:text-black/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 bg-black hover:bg-black/80 text-[#FFFDD0] rounded-xl transition-all shadow-lg"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </Button>


<div className="flex justify-end">
  <Link
    href="/forget-password"
    className="text-sm text-black hover:underline"
  >
    Forgot Password?
  </Link>
</div>


          </form>
        </motion.div>
      </div>

      {/* Right: Brand Image Panel */}
      <div className="hidden relative flex-1 overflow-hidden lg:flex">
        <Image
          src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1776732259/WhatsApp_Image_2026-04-20_at_22.53.34_pyhvlf.jpg"
          alt="Kenley Assets"
          fill
          priority
          className="absolute inset-0 object-cover"
        />
        <div className="absolute inset-0 bg-black/70 z-10" />
        <div className="relative flex flex-1 items-center justify-center p-16 z-20">
          <div className="max-w-md">
            
            <Building2 className="mb-6 h-12 w-12 text-[#FFFDD0]" />
            <h2 className="mb-4 text-3xl lg:text-4xl font-black text-[#FFFDD0]">
               Supported housing management, simplified
             </h2>
             <p className="mb-8 text-[#f7f2e9]/80 leading-relaxed">
             Manage properties, service users, employees all in one
               integrated platform designed for supported accommodation
               providers.
             </p>

          </div>
        </div>
      </div>
    </div>
  );
}
















// "use client";

// import { useEffect, useState, useCallback, useRef } from "react";
// import Image from "next/image";
// import Link from "next/link";
// import {
//   Building2,
//   Mail,
//   Lock,
//   ArrowRight,
//   Eye,
//   EyeOff,
//   Loader2,
// } from "lucide-react";
// import { motion } from "framer-motion";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { useRouter, useSearchParams } from "next/navigation";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";

// export default function LoginForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
  
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
  
//   const TIMEOUT_DURATION = 10 * 60 * 1000; 
//   const timeoutRef = useRef(null);

//   // --- 1. SESSION TIMEOUT LOGIC ---
//   const handleAutoLogout = useCallback(async () => {
//     const { data: { session } } = await supabase.auth.getSession();
    
//     if (session) {
//       await supabase.auth.signOut();
//       toast.error("Session expired", {
//         description: "Logged out due to 10 minutes of inactivity.",
//       });
//       router.push("/login");
//     }
//   }, [router]);

//   const resetTimer = useCallback(() => {
//     if (timeoutRef.current) clearTimeout(timeoutRef.current);
//     timeoutRef.current = setTimeout(handleAutoLogout, TIMEOUT_DURATION);
//   }, [handleAutoLogout, TIMEOUT_DURATION]);

//   useEffect(() => {
//     const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
//     resetTimer();
//     events.forEach((event) => window.addEventListener(event, resetTimer));

//     return () => {
//       if (timeoutRef.current) clearTimeout(timeoutRef.current);
//       events.forEach((event) => window.removeEventListener(event, resetTimer));
//     };
//   }, [resetTimer]);


//   // --- 2. AUTH & REDIRECT LOGIC ---
//   async function handleLogin(e) {
//     e.preventDefault();
//     setLoading(true);

//     const formData = new FormData(e.target);
//     const email = formData.get("email");
//     const password = formData.get("password");

//     if (!email || !password) {
//       toast.error("Required fields missing");
//       setLoading(false);
//       return;
//     }

//     const { error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });

//     if (error) {
//       setLoading(false);
//       // Enhanced error handling for your specific environment
//       if (error.status === 400) {
//         toast.error("Invalid credentials", { description: "Please check your email and password." });
//       } else if (error.status === 429) {
//         toast.error("Too many attempts", { description: "Security lockout active. Try again later." });
//       } else {
//         toast.error("Authentication failed", { description: error.message });
//       }
//       return;
//     }

//     toast.success("Welcome back!");

//     // --- INTEGRATED REDIRECT LOGIC ---
//     // 1. Check for 'redirect' from Middleware (e.g., /login?redirect=/users)
//     // 2. Default to '/portal' (your workspace chooser) if no specific path was requested
//     const redirectTo = searchParams.get("redirect") || "/dashboard";

//     setLoading(false);
//     router.push(redirectTo);
//   }


//   // --- 3. FORGOT PASSWORD LOGIC ---
// async function handleForgotPassword() {
//   const emailInput = document.getElementById("email");
//   const email = emailInput?.value;

//   if (!email) {
//     toast.error("Email required", {
//       description: "Please type your email address into the email field first.",
//     });
//     return;
//   }

//   // Dynamically uses whatever domain the user is currently looking at
//   const { error } = await supabase.auth.resetPasswordForEmail(email, {
//     redirectTo: `${window.location.origin}/forget-password`,
//   });

//   if (error) {
//     toast.error("Error", { description: error.message });
//     return;
//   }

//   toast.success("Reset link sent! ✉️", {
//     description: "Check your inbox for instructions to reset your password.",
//   });
// }

//   return (
//     <div className="flex min-h-screen bg-[#FFFDD0]"> 
//       {/* Left: Login Form */}
//       <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ duration: 0.5 }}
//           className="w-full max-w-sm"
//         >

//            <Link href="/" className="mb-8 flex items-center gap-2 group">
//              <div className="flex h-9 w-9 items-center justify-center rounded-lg primary transition-transform group-hover:scale-110">
//                <Building2 className="h-5 w-5 primary-foreground-text" />
//              </div>
//              <span className="text-lg font-bold foreground-text ">
//                Kenley Property Systems
//              </span>
//            </Link>

//            <h1 className="mb-2 text-2xl font-bold foreground-text">
//              Welcome back
//            </h1>
//            <p className="mb-8 text-sm muted-foreground-text ">
//              Sign in to your account to continue
//            </p>

//           <form onSubmit={handleLogin} className="space-y-5">
//             <div className="space-y-2">
//               <Label htmlFor="email" className="text-black font-semibold">Email Address</Label>
//               <div className="relative">
//                 <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
//                 <Input
//                   id="email"
//                   name="email"
//                   type="email"
//                   required
//                   placeholder="name@kenley.com"
//                   className="pl-10 h-12 border-black/20 focus-visible:ring-black bg-white/30 text-black placeholder:text-black/30"
//                 />
//               </div>
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="password" className="text-black font-semibold">Password</Label>
//               <div className="relative">
//                 <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
//                 <Input
//                   id="password"
//                   name="password"
//                   type={showPassword ? "text" : "password"}
//                   required
//                   placeholder="••••••••"
//                   className="pl-10 pr-10 h-12 border-black/20 focus-visible:ring-black bg-white/30 text-black placeholder:text-black/30"
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 hover:text-black"
//                 >
//                   {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
//                 </button>
//               </div>
//             </div>

//             <Button 
//               type="submit" 
//               disabled={loading}
//               className="w-full h-12 bg-black hover:bg-black/80 text-[#FFFDD0] rounded-xl 
//               transition-all shadow-lg"
//             >
//               {loading ? (
//                 <Loader2 className="h-5 w-5 animate-spin" />
//               ) : (
//                 <div className="flex items-center justify-center gap-2">
//                   <span>Continue</span>
//                   <ArrowRight className="h-4 w-4" />
//                 </div>
//               )}
//             </Button>

//             {/* --- FORGOT PASSWORD LINK --- */}
// <div className="text-center mt-4">
//   <button
//     type="button"
//     onClick={handleForgotPassword}
//     className="text-sm font-semibold text-black/60 hover:text-black hover:underline transition-all"
//   >
//     Forgot password?
//   </button>
// </div>

//           </form>
//         </motion.div>
//       </div>

//       {/* Right: Brand Image Panel */}
//       <div className="hidden relative flex-1 overflow-hidden lg:flex">
//         <Image
//           src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1776732259/WhatsApp_Image_2026-04-20_at_22.53.34_pyhvlf.jpg"
//           alt="Kenley Assets"
//           fill
//           priority
//           className="absolute inset-0 object-cover"
//         />
//         <div className="absolute inset-0 bg-black/70 z-10" />
//         <div className="relative flex flex-1 items-center justify-center p-16 z-20">
//           <div className="max-w-md">
            
//             <Building2 className="mb-6 h-12 w-12 text-[#FFFDD0]" />
//             <h2 className="mb-4 text-3xl lg:text-4xl font-black text-[#FFFDD0]">
//                Supported housing management, simplified
//              </h2>
//              <p className="mb-8 text-[#f7f2e9]/80 leading-relaxed">
//              Manage properties, service users, employees all in one
//                integrated platform designed for supported accommodation
//                providers.
//              </p>

//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
