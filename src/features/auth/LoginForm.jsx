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
//     const {
//       data: { session },
//     } = await supabase.auth.getSession();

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
//     const events = [
//       "mousedown",
//       "mousemove",
//       "keypress",
//       "scroll",
//       "touchstart",
//     ];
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
//         toast.error("Invalid credentials", {
//           description: "Please check your email and password.",
//         });
//       } else if (error.status === 429) {
//         toast.error("Too many attempts", {
//           description: "Security lockout active. Try again later.",
//         });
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
//           <Link href="/" className="mb-8 flex items-center gap-2 group">
//             <div className="flex h-9 w-9 items-center justify-center rounded-lg primary transition-transform group-hover:scale-110">
//               <Building2 className="h-5 w-5 primary-foreground-text" />
//             </div>
//             <span className="text-lg font-bold foreground-text ">
//               Kenley Property Systems
//             </span>
//           </Link>

//           <h1 className="mb-2 text-2xl font-bold foreground-text">
//             Welcome back
//           </h1>
//           <p className="mb-8 text-sm muted-foreground-text ">
//             Sign in to your account to continue
//           </p>

//           <form onSubmit={handleLogin} className="space-y-5">
//             <div className="space-y-2">
//               <Label htmlFor="email" className="text-black font-semibold">
//                 Email Address
//               </Label>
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
//               <Label htmlFor="password" className="text-black font-semibold">
//                 Password
//               </Label>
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
//                   {showPassword ? (
//                     <EyeOff className="h-4 w-4" />
//                   ) : (
//                     <Eye className="h-4 w-4" />
//                   )}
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

//             <div className="flex justify-end">
//               <Link
//                 href="/forget-password"
//                 className="text-sm text-black hover:underline"
//               >
//                 Forgot Password?
//               </Link>
//             </div>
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
//               Supported housing management, simplified
//             </h2>
//             <p className="mb-8 text-[#f7f2e9]/80 leading-relaxed">
//               Manage properties, service users, employees all in one integrated
//               platform designed for supported accommodation providers.
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }






// "use client";

// import { useEffect, useState, useCallback, useRef } from "react";
// import Link from "next/link";
// import { motion } from "framer-motion";
// import { useRouter, useSearchParams } from "next/navigation";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";

// import { Loader2 } from "lucide-react";

// export default function LoginForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [isMounted, setIsMounted] = useState(false);

//   useEffect(() => {
//     setIsMounted(true);
//   }, []);

//   const togglePasswordVisibility = () => {
//     setShowPassword((prev) => !prev);
//   };

//   const TIMEOUT_DURATION = 10 * 60 * 1000;
//   const timeoutRef = useRef(null);

//   // --- 1. SESSION TIMEOUT LOGIC ---
//   const handleAutoLogout = useCallback(async () => {
//     const {
//       data: { session },
//     } = await supabase.auth.getSession();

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
//     const events = [
//       "mousedown",
//       "mousemove",
//       "keypress",
//       "scroll",
//       "touchstart",
//     ];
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
//       if (error.status === 400) {
//         toast.error("Invalid credentials", {
//           description: "Please check your email and password.",
//         });
//       } else if (error.status === 429) {
//         toast.error("Too many attempts", {
//           description: "Security lockout active. Try again later.",
//         });
//       } else {
//         toast.error("Authentication failed", { description: error.message });
//       }
//       return;
//     }

//     toast.success("Welcome back!");

//     const redirectTo = searchParams.get("redirect") || "/dashboard";

//     setLoading(false);
//     router.push(redirectTo);
//   }

//   const baseRise =
//     "transition-all duration-[700ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]";
//   const getRiseClass = (delayClass) => {
//     return `${baseRise} ${delayClass} ${isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[12px]"}`;
//   };

//   return (
//     <div className="bg-black text-[#F4EFE0] antialiased min-h-screen grid place-items-center px-6 py-10 relative font-['Instrument_Sans',_system-ui,_sans-serif]">
//       <div className="fixed inset-0 bg-black z-[-2]" />
//       <div className="fixed inset-0 z-[-1] bg-[radial-gradient(60%_42%_at_50%_30%,_rgba(233,197,111,0.07),_transparent_70%)]" />

//       <main className="w-full max-w-[380px] text-center z-10">
        
//         {/* Wrapped Brand Header / Logo Artwork inside a single Homepage Link */}
//         <Link href="/" className="group/logo block no-underline select-none mb-[34px] outline-none">
          
//           {/* Sketch House Artwork */}
//           <div className={`w-[168px] mx-auto mb-1 transition-transform duration-300 group-hover/logo:scale-[1.02] ${getRiseClass("delay-0")}`}>
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               viewBox="0 0 200 170"
//               className="w-full h-auto block"
//             >
//               <defs>
//                 <filter
//                   id="wf_house"
//                   x="-45%"
//                   y="-45%"
//                   width="190%"
//                   height="190%"
//                   colorInterpolationFilters="sRGB"
//                 >
//                   <feTurbulence
//                     type="fractalNoise"
//                     baseFrequency="0.05000"
//                     numOctaves={4}
//                     seed={7}
//                     result="c"
//                   />
//                   <feDisplacementMap
//                     in="SourceGraphic"
//                     in2="c"
//                     scale="6.00"
//                     xChannelSelector="R"
//                     yChannelSelector="G"
//                     result="d"
//                   />
//                   <feTurbulence
//                     type="fractalNoise"
//                     baseFrequency="0.1667"
//                     numOctaves={3}
//                     seed={10}
//                     result="g"
//                   />
//                   <feColorMatrix
//                     in="g"
//                     type="matrix"
//                     values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 -0.18"
//                     result="ga"
//                   />
//                   <feComposite in="ga" in2="d" operator="in" result="gm" />
//                   <feGaussianBlur in="d" stdDeviation="0.60" result="s" />
//                   <feMerge>
//                     <feMergeNode in="s" />
//                     <feMergeNode in="gm" />
//                   </feMerge>
//                 </filter>
//               </defs>

//               <g>
//                 <path
//                   d="M56.0,72.0 L132.0,72.0 L132.0,150.0 L56.0,150.0 Z"
//                   fill="#C9B488"
//                   fillOpacity="0.34"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M56.0,72.0 L132.0,72.0 L132.0,150.0 L56.0,150.0 Z"
//                   fill="none"
//                   stroke="#C9B488"
//                   strokeOpacity="0.24"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M48.0,75.0 L94.0,40.0 L140.0,75.0 Z"
//                   fill="#8FA0AE"
//                   fillOpacity="0.42"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M48.0,75.0 L94.0,40.0 L140.0,75.0 Z"
//                   fill="none"
//                   stroke="#8FA0AE"
//                   strokeOpacity="0.29"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M112.0,48.0 L122.0,48.0 L122.0,63.0 L112.0,63.0 Z"
//                   fill="#C9B488"
//                   fillOpacity="0.40"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M112.0,48.0 L122.0,48.0 L122.0,63.0 L112.0,63.0 Z"
//                   fill="none"
//                   stroke="#C9B488"
//                   strokeOpacity="0.28"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M106.0,86.0 L124.0,86.0 L124.0,104.0 L106.0,104.0 Z"
//                   fill="#E9C56F"
//                   fillOpacity="0.72"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M106.0,86.0 L124.0,86.0 L124.0,104.0 L106.0,104.0 Z"
//                   fill="none"
//                   stroke="#E9C56F"
//                   strokeOpacity="0.50"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M64.0,86.0 L82.0,86.0 L82.0,104.0 L64.0,104.0 Z"
//                   fill="#7E93A6"
//                   fillOpacity="0.30"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M64.0,86.0 L82.0,86.0 L82.0,104.0 L64.0,104.0 Z"
//                   fill="none"
//                   stroke="#7E93A6"
//                   strokeOpacity="0.21"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M86.0,112.0 L104.0,112.0 L104.0,150.0 L86.0,150.0 Z"
//                   fill="#9C7B58"
//                   fillOpacity="0.40"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M86.0,112.0 L104.0,112.0 L104.0,150.0 L86.0,150.0 Z"
//                   fill="none"
//                   stroke="#9C7B58"
//                   strokeOpacity="0.28"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <ellipse
//                   cx="34.0"
//                   cy="118.0"
//                   rx="15.0"
//                   ry="17.0"
//                   fill="#7CB394"
//                   fillOpacity="0.42"
//                   filter="url(#wf_house)"
//                 />
//                 <ellipse
//                   cx="34.0"
//                   cy="118.0"
//                   rx="15.0"
//                   ry="17.0"
//                   fill="none"
//                   stroke="#7CB394"
//                   strokeOpacity="0.29"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//               </g>

//               <g
//                 fill="none"
//                 stroke="#F4EFE0"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path
//                   d="M17.38,149.76 C20.44,149.82 29.61,150.18 35.72,150.13 C41.84,150.09 47.95,149.61 54.06,149.50 C60.18,149.38 66.29,149.29 72.40,149.42 C78.52,149.55 84.63,150.07 90.74,150.29 C96.86,150.51 102.97,150.74 109.08,150.72 C115.19,150.71 121.31,150.41 127.42,150.22 C133.53,150.03 139.65,149.61 145.76,149.57 C151.87,149.54 157.99,150.00 164.10,150.03 C170.21,150.06 179.38,149.81 182.44,149.77"
//                   strokeWidth="1.60"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M18.38,150.10 C21.41,150.11 30.53,150.21 36.60,150.15 C42.67,150.09 48.75,149.66 54.82,149.74 C60.90,149.83 66.97,150.56 73.05,150.65 C79.12,150.74 85.20,150.46 91.27,150.29 C97.35,150.12 103.42,149.77 109.50,149.62 C115.57,149.48 121.65,149.39 127.72,149.44 C133.80,149.48 139.87,149.81 145.94,149.89 C152.02,149.96 158.09,149.83 164.17,149.89 C170.24,149.95 179.36,150.19 182.39,150.24"
//                   strokeWidth="1.12"
//                   strokeOpacity="0.23"
//                 />
//                 <path
//                   d="M56.04,71.73 C59.22,71.82 68.77,72.35 75.14,72.30 C81.51,72.26 87.88,71.44 94.24,71.47 C100.61,71.51 106.98,72.46 113.35,72.51 C119.71,72.55 129.26,71.88 132.45,71.76"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M56.24,71.96 C59.44,72.02 69.05,72.24 75.45,72.28 C81.85,72.32 88.25,72.26 94.65,72.20 C101.05,72.14 107.45,71.97 113.86,71.91 C120.26,71.84 129.86,71.85 133.06,71.84"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M132.09,71.86 C132.04,75.12 131.95,84.88 131.78,91.39 C131.62,97.90 131.03,104.40 131.13,110.91 C131.22,117.42 132.20,123.93 132.37,130.44 C132.54,136.95 132.19,146.71 132.15,149.96"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M132.08,71.34 C131.98,74.65 131.52,84.57 131.49,91.18 C131.45,97.79 131.76,104.40 131.90,111.02 C132.05,117.63 132.38,124.24 132.36,130.86 C132.33,137.47 131.84,147.39 131.73,150.69"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M131.92,149.73 C128.70,149.79 119.05,149.94 112.61,150.09 C106.17,150.25 99.74,150.61 93.30,150.65 C86.86,150.69 80.42,150.39 73.98,150.31 C67.55,150.23 57.89,150.19 54.67,150.17"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M132.68,150.23 C129.49,150.11 119.92,149.46 113.54,149.49 C107.16,149.51 100.78,150.22 94.39,150.38 C88.01,150.53 81.63,150.46 75.25,150.43 C68.87,150.40 59.29,150.24 56.10,150.20"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M55.72,149.90 C55.85,146.63 56.42,136.81 56.50,130.26 C56.59,123.72 56.30,117.17 56.24,110.63 C56.17,104.08 56.21,97.54 56.11,91.00 C56.01,84.45 55.73,74.63 55.65,71.36"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M55.98,151.37 C55.94,148.03 55.85,138.02 55.73,131.34 C55.61,124.66 55.15,117.98 55.26,111.31 C55.36,104.63 56.20,97.95 56.35,91.27 C56.51,84.60 56.23,74.58 56.21,71.24"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M47.17,75.08 C49.84,73.17 57.88,67.58 63.16,63.63 C68.44,59.68 73.60,55.42 78.85,51.36 C84.09,47.31 91.99,41.31 94.62,39.30"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M48.33,75.39 C50.96,73.41 58.89,67.44 64.07,63.49 C69.26,59.55 74.30,55.74 79.45,51.73 C84.59,47.72 92.35,41.47 94.94,39.42"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M93.45,39.78 C95.98,41.72 103.43,47.48 108.66,51.42 C113.89,55.36 119.63,59.41 124.84,63.40 C130.05,67.39 137.41,73.38 139.93,75.38"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M93.07,39.60 C95.72,41.59 103.79,47.44 109.00,51.52 C114.21,55.60 119.11,60.06 124.31,64.09 C129.50,68.12 137.52,73.75 140.16,75.69"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M111.84,48.17 C112.73,48.08 115.39,47.68 117.17,47.65 C118.94,47.61 121.61,47.91 122.50,47.96"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M112.03,48.24 C112.92,48.19 115.60,48.03 117.39,47.93 C119.17,47.84 121.85,47.71 122.74,47.67"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.40"
//                 />
//                 <path
//                   d="M121.75,47.11 C121.89,48.44 122.52,52.45 122.63,55.13 C122.74,57.80 122.45,61.81 122.41,63.15"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M121.91,48.34 C121.85,49.60 121.58,53.36 121.57,55.87 C121.56,58.38 121.82,62.15 121.87,63.40"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.40"
//                 />
//                 <path
//                   d="M121.90,63.17 C121.04,63.09 118.45,62.74 116.73,62.70 C115.00,62.66 112.41,62.88 111.55,62.91"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M122.30,62.81 C121.34,62.86 118.45,63.10 116.52,63.08 C114.59,63.05 111.70,62.73 110.74,62.66"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.40"
//                 />
//                 <path
//                   d="M85.37,112.11 C87.01,112.15 91.93,112.33 95.21,112.33 C98.50,112.33 103.42,112.14 105.06,112.10"
//                   strokeWidth="2.00"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M86.03,112.24 C87.65,112.31 92.49,112.74 95.72,112.68 C98.95,112.62 103.79,112.01 105.40,111.87"
//                   strokeWidth="1.40"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M104.31,111.40 C104.35,114.66 104.59,124.43 104.57,130.94 C104.57,137.45 104.28,147.22 104.22,150.48"
//                   strokeWidth="2.00"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M103.71,112.15 C103.64,115.38 103.26,125.08 103.25,131.54 C103.23,138.00 103.56,147.69 103.62,150.92"
//                   strokeWidth="1.40"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M104.55,149.76 C102.93,149.84 98.06,150.26 94.81,150.26 C91.56,150.26 86.69,149.84 85.07,149.76"
//                   strokeWidth="2.00"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M103.96,150.26 C102.35,150.22 97.51,149.97 94.29,149.99 C91.07,150.02 86.23,150.34 84.62,150.41"
//                   strokeWidth="1.40"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M100.00,130.93 C100.05,131.20 100.31,132.00 100.31,132.53 C100.31,133.07 100.08,133.87 100.03,134.14"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M63.93,86.35 C65.42,86.24 69.89,85.72 72.87,85.68 C75.85,85.64 80.32,86.03 81.81,86.10"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M64.19,86.16 C65.64,86.09 70.00,85.83 72.90,85.75 C75.80,85.66 80.16,85.67 81.61,85.65"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M81.97,85.48 C82.01,87.01 82.21,91.63 82.21,94.71 C82.21,97.78 82.01,102.40 81.98,103.94"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M81.92,85.24 C82.00,86.90 82.39,91.88 82.37,95.20 C82.35,98.52 81.88,103.50 81.79,105.16"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M82.16,104.26 C80.65,104.17 76.11,103.67 73.09,103.67 C70.07,103.68 65.53,104.29 64.02,104.29"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M82.36,104.41 C80.84,104.29 76.30,103.82 73.28,103.69 C70.25,103.55 65.71,103.61 64.20,103.60"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M63.79,104.99 C63.74,103.33 63.43,98.37 63.47,95.07 C63.51,91.76 63.94,86.80 64.03,85.15"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M64.39,103.91 C64.22,102.33 63.37,97.56 63.36,94.39 C63.36,91.21 64.19,86.45 64.36,84.86"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M72.95,85.80 C72.92,87.33 72.76,91.92 72.80,94.98 C72.83,98.05 73.10,102.64 73.16,104.17"
//                   strokeWidth="1.00"
//                   strokeOpacity="0.50"
//                 />
//                 <path
//                   d="M63.85,95.20 C65.36,95.20 69.88,95.23 72.90,95.20 C75.92,95.18 80.44,95.09 81.95,95.06"
//                   strokeWidth="1.00"
//                   strokeOpacity="0.50"
//                 />
//                 <path
//                   d="M105.31,86.31 C106.98,86.32 112.01,86.48 115.36,86.41 C118.71,86.35 123.73,86.01 125.41,85.93"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M104.78,86.19 C106.47,86.12 111.52,85.83 114.89,85.72 C118.26,85.62 123.32,85.60 125.00,85.57"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M123.88,85.26 C123.86,86.94 123.75,91.95 123.77,95.30 C123.78,98.65 123.94,103.66 123.98,105.34"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M124.43,85.12 C124.29,86.81 123.63,91.88 123.57,95.26 C123.51,98.64 124.00,103.71 124.09,105.40"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M124.27,103.99 C122.75,103.98 118.17,103.92 115.12,103.91 C112.07,103.89 107.49,103.91 105.96,103.90"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M123.71,104.29 C122.15,104.33 117.48,104.63 114.36,104.56 C111.24,104.50 106.57,104.02 105.01,103.91"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M105.91,104.36 C105.96,102.77 106.21,98.01 106.20,94.83 C106.19,91.66 105.92,86.90 105.86,85.31"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M106.18,104.03 C106.25,102.54 106.65,98.06 106.57,95.08 C106.48,92.10 105.83,87.63 105.68,86.14"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M114.75,85.44 C114.79,87.00 114.95,91.69 114.98,94.82 C115.00,97.95 114.90,102.64 114.88,104.21"
//                   strokeWidth="1.00"
//                   strokeOpacity="0.50"
//                 />
//                 <path
//                   d="M105.51,94.84 C107.05,94.87 111.64,95.01 114.71,95.03 C117.77,95.05 122.37,94.98 123.90,94.97"
//                   strokeWidth="1.00"
//                   strokeOpacity="0.50"
//                 />
//                 <path
//                   d="M34.14,150.06 C34.19,148.02 34.49,141.92 34.49,137.85 C34.48,133.78 34.18,127.68 34.11,125.65"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M33.91,151.04 C33.93,148.93 34.03,142.61 34.05,138.40 C34.08,134.19 34.05,127.87 34.05,125.76"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.40"
//                 />
//               </g>
//             </svg>
//           </div>

//           {/* Typography Header Titles */}
//           <div
//             className={`font-['Libre_Baskerville',_Georgia,_serif] font-bold text-[26px] tracking-[0.005em] text-[#F4EFE0] transition-colors duration-200 group-hover/logo:text-[#A3C1AD] ${getRiseClass("delay-[60ms]")}`}
//           >
//             Reg
//             <span className="text-[rgba(244,239,224,0.52)] font-normal transition-colors duration-200 group-hover/logo:text-[#A3C1AD]/70">
//               well
//             </span>
//           </div>
//         </Link>

//         <h1
//           className={`font-['Libre_Baskerville',_Georgia,_serif] font-bold text-[40px] leading-none tracking-[-0.01em] mt-[26px] mb-2.5 text-[#F4EFE0] ${getRiseClass("delay-[130ms]")}`}
//         >
//           Welcome
//         </h1>
//         <p
//           className={`text-[rgba(244,239,224,0.52)] text-[15px] mb-[34px] ${getRiseClass("delay-[130ms]")}`}
//         >
//           Sign in to continue.
//         </p>

//         {/* Main Action Form */}
//         <form onSubmit={handleLogin} className="text-left" noValidate>
//           {/* Input: Email Component */}
//           <div className={`mb-4 ${getRiseClass("delay-[200ms]")}`}>
//             <label
//               htmlFor="email"
//               className="block text-center font-['Spline_Sans_Mono',_monospace] text-[10.5px] tracking-[3px] uppercase text-[rgba(244,239,224,0.34)] mb-[9px]"
//             >
//               Email
//             </label>
//             <div className="relative flex items-center">
//               <svg
//                 className="absolute left-[15px] w-[18px] h-[18px] text-[rgba(244,239,224,0.52)] pointer-events-none"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.7"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <rect x="2" y="4" width="20" height="16" rx="2" />
//                 <path d="m22 7-10 5L2 7" />
//               </svg>
//               <input
//                 id="email"
//                 name="email"
//                 type="email"
//                 autoComplete="email"
//                 required
//                 placeholder="name@kenley.com"
//                 className="w-full font-['Instrument_Sans',_sans-serif] text-[15px] text-[#F4EFE0] bg-[rgba(244,239,224,0.04)] border-[1.5px] border-[rgba(244,239,224,0.16)] rounded-[13px] py-3.5 px-[46px] transition-all duration-150 placeholder:text-[rgba(244,239,224,0.35)] hover:border-[rgba(244,239,224,0.28)] focus:outline-none focus:border-[#A3C1AD] focus:bg-[rgba(244,239,224,0.06)] focus:ring-4 focus:ring-[rgba(63,122,105,0.22)]"
//               />
//             </div>
//           </div>

//           {/* Input: Password Component */}
//           <div className={`mb-4 ${getRiseClass("delay-[270ms]")}`}>
//             <label
//               htmlFor="password"
//               className="block text-center font-['Spline_Sans_Mono',_monospace] text-[10.5px] tracking-[3px] uppercase text-[rgba(244,239,224,0.34)] mb-[9px]"
//             >
//               Password
//             </label>
//             <div className="relative flex items-center">
//               <svg
//                 className="absolute left-[15px] w-[18px] h-[18px] text-[rgba(244,239,224,0.52)] pointer-events-none"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.7"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <rect x="3" y="11" width="18" height="11" rx="2" />
//                 <path d="M7 11V7a5 5 0 0 1 10 0v4" />
//               </svg>
//               <input
//                 id="password"
//                 name="password"
//                 type={showPassword ? "text" : "password"}
//                 autoComplete="current-password"
//                 placeholder="••••••••"
//                 className="w-full font-['Instrument_Sans',_sans-serif] text-[15px] text-[#F4EFE0] bg-[rgba(244,239,224,0.04)] border-[1.5px] border-[rgba(244,239,224,0.16)] rounded-[13px] py-3.5 px-[46px] transition-all duration-150 placeholder:text-[rgba(244,239,224,0.35)] hover:border-[rgba(244,239,224,0.28)] focus:outline-none focus:border-[#A3C1AD] focus:bg-[rgba(244,239,224,0.06)] focus:ring-4 focus:ring-[rgba(63,122,105,0.22)]"
//                 required
//               />

//               <button
//                 className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-[34px] h-[34px] border-0 bg-transparent text-[rgba(244,239,224,0.52)] hover:text-[#F4EFE0] hover:bg-[rgba(244,239,224,0.06)] cursor-pointer rounded-lg transition-all"
//                 type="button"
//                 onClick={togglePasswordVisibility}
//                 aria-label={showPassword ? "Hide password" : "Show password"}
//                 aria-pressed={showPassword}
//               >
//                 <svg
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1.7"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   aria-hidden="true"
//                   className="w-[18px] h-[18px]"
//                 >
//                   {showPassword ? (
//                     <>
//                       <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
//                       <circle cx="12" cy="12" r="3" />
//                     </>
//                   ) : (
//                     <>
//                       <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
//                       <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
//                       <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
//                       <line x1="2" y1="2" x2="22" y2="22" />
//                     </>
//                   )}
//                 </svg>
//               </button>
//             </div>
//           </div>

//           <button
//             type="submit"
//             disabled={loading}
//             className={`group mt-6 w-full flex items-center justify-center gap-2.5 
// font-['Instrument_Sans',_sans-serif] font-semibold text-[15.5px] text-[#0c0a07] bg-[#F4EFE0] 
// border-0 rounded-[13px] p-[15px] cursor-pointer transition-all duration-200 hover:brightness-[1.04] 
// hover:-translate-y-[1px] hover:shadow-[0_14px_34px_rgba(244,239,224,0.14)] focus-visible:outline-none 
// focus-visible:ring-4 focus-visible:ring-[#A3C1AD]/50 ${getRiseClass("delay-[340ms]")}`}
//           >
//             {loading ? (
//               <Loader2 className="h-5 w-5 animate-spin" />
//             ) : (
//               <>
//                 <span>Sign in</span>
//                 <svg
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   aria-hidden="true"
//                   className="w-[18px] h-[18px] transition-transform duration-150 group-hover:translate-x-[3px] inline-block"
//                 >
//                   <path d="M5 12h14" />
//                   <path d="m12 5 7 7-7 7" />
//                 </svg>
//               </>
//             )}
//           </button>

//           <div className="text-center">
//             <Link
//               href="/forget-password"
//               className={`inline-block mt-5 font-['Spline_Sans_Mono',_monospace] text-[11px] tracking-[1.5px] uppercase text-[rgba(244,239,224,0.52)] no-underline transition-colors duration-150 hover:text-[#A3C1AD] ${getRiseClass("delay-[340ms]")}`}
//             >
//               Forgot Password?
//             </Link>
//           </div>
//         </form>

//         <p
//           className={`mt-10 font-['Spline_Sans_Mono',monospace] text-[10px] tracking-[2.5px] uppercase text-[rgba(244,239,224,0.34)] ${getRiseClass("delay-[340ms]")}`}
//         >
//           Regwell · Cambridge
//         </p>
//       </main>
//     </div>
//   );
// }



















// "use client";

// import { useEffect, useState, useCallback, useRef } from "react";
// import Link from "next/link";
// import { motion } from "framer-motion";
// import { useRouter, useSearchParams } from "next/navigation";
// import { supabase } from "@/lib/supabase";
// import { toast } from "sonner";

// import { Loader2 } from "lucide-react";

// export default function LoginForm() {
//   const router = useRouter();
//   const searchParams = useSearchParams();

//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [isMounted, setIsMounted] = useState(false);

//   useEffect(() => {
//     setIsMounted(true);
//   }, []);

//   const togglePasswordVisibility = () => {
//     setShowPassword((prev) => !prev);
//   };

//   const TIMEOUT_DURATION = 10 * 60 * 1000;
//   const timeoutRef = useRef(null);

//   // --- 1. SESSION TIMEOUT LOGIC ---
//   const handleAutoLogout = useCallback(async () => {
//     const {
//       data: { session },
//     } = await supabase.auth.getSession();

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
//     const events = [
//       "mousedown",
//       "mousemove",
//       "keypress",
//       "scroll",
//       "touchstart",
//     ];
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

//     const { data: authData, error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });

//     if (error) {
//       setLoading(false);
//       if (error.status === 400) {
//         toast.error("Invalid credentials", {
//           description: "Please check your email and password.",
//         });
//       } else if (error.status === 429) {
//         toast.error("Too many attempts", {
//           description: "Security lockout active. Try again later.",
//         });
//       } else {
//         toast.error("Authentication failed", { description: error.message });
//       }
//       return;
//     }

//     // --- CHECK USER STATUS & ROLE IN PROFILES TABLE ---
//     const { data: profile, error: profileError } = await supabase
//       .from("profiles")
//       .select("status")
//       .eq("id", authData.user.id)
//       .single();

//     if (profileError || !profile) {
//       await supabase.auth.signOut();
//       setLoading(false);
//       toast.error("Account verification failed", {
//         description: "Could not fetch user account details.",
//       });
//       return;
//     }

//     if (profile.status !== "active") {
//       await supabase.auth.signOut();
//       setLoading(false);
//       toast.error("Account deactivated", {
//         description: "Your account is currently inactive. Please contact an administrator.",
//       });
//       return;
//     }

//     toast.success("Welcome back!");

//     const redirectTo = searchParams.get("redirect") || "/dashboard";

//     setLoading(false);
//     router.push(redirectTo);
//   }

//   const baseRise =
//     "transition-all duration-[700ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]";
//   const getRiseClass = (delayClass) => {
//     return `${baseRise} ${delayClass} ${isMounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[12px]"}`;
//   };

//   return (
//     <div className="bg-black text-[#F4EFE0] antialiased min-h-screen grid place-items-center px-6 py-10 
//     relative font-['Instrument_Sans',system-ui,sans-serif]">
//       <div className="fixed inset-0 bg-black z-[-2]" />
//       <div className="fixed inset-0 z-[-1] 
//       bg-[radial-gradient(60%_42%_at_50%_30%,rgba(233,197,111,0.07),transparent_70%)]" />

//       <main className="w-full max-w-95 text-center z-10">
        
//         {/* Wrapped Brand Header / Logo Artwork inside a single Homepage Link */}
//         <Link href="/" className="group/logo block no-underline select-none mb-8.5 outline-none">
          
//           {/* Sketch House Artwork */}
//           <div className={`w-42 mx-auto mb-1 transition-transform duration-300 group-hover/logo:scale-[1.02] ${getRiseClass("delay-0")}`}>
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               viewBox="0 0 200 170"
//               className="w-full h-auto block"
//             >
//               <defs>
//                 <filter
//                   id="wf_house"
//                   x="-45%"
//                   y="-45%"
//                   width="190%"
//                   height="190%"
//                   colorInterpolationFilters="sRGB"
//                 >
//                   <feTurbulence
//                     type="fractalNoise"
//                     baseFrequency="0.05000"
//                     numOctaves={4}
//                     seed={7}
//                     result="c"
//                   />
//                   <feDisplacementMap
//                     in="SourceGraphic"
//                     in2="c"
//                     scale="6.00"
//                     xChannelSelector="R"
//                     yChannelSelector="G"
//                     result="d"
//                   />
//                   <feTurbulence
//                     type="fractalNoise"
//                     baseFrequency="0.1667"
//                     numOctaves={3}
//                     seed={10}
//                     result="g"
//                   />
//                   <feColorMatrix
//                     in="g"
//                     type="matrix"
//                     values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 -0.18"
//                     result="ga"
//                   />
//                   <feComposite in="ga" in2="d" operator="in" result="gm" />
//                   <feGaussianBlur in="d" stdDeviation="0.60" result="s" />
//                   <feMerge>
//                     <feMergeNode in="s" />
//                     <feMergeNode in="gm" />
//                   </feMerge>
//                 </filter>
//               </defs>

//               <g>
//                 <path
//                   d="M56.0,72.0 L132.0,72.0 L132.0,150.0 L56.0,150.0 Z"
//                   fill="#C9B488"
//                   fillOpacity="0.34"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M56.0,72.0 L132.0,72.0 L132.0,150.0 L56.0,150.0 Z"
//                   fill="none"
//                   stroke="#C9B488"
//                   strokeOpacity="0.24"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M48.0,75.0 L94.0,40.0 L140.0,75.0 Z"
//                   fill="#8FA0AE"
//                   fillOpacity="0.42"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M48.0,75.0 L94.0,40.0 L140.0,75.0 Z"
//                   fill="none"
//                   stroke="#8FA0AE"
//                   strokeOpacity="0.29"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M112.0,48.0 L122.0,48.0 L122.0,63.0 L112.0,63.0 Z"
//                   fill="#C9B488"
//                   fillOpacity="0.40"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M112.0,48.0 L122.0,48.0 L122.0,63.0 L112.0,63.0 Z"
//                   fill="none"
//                   stroke="#C9B488"
//                   strokeOpacity="0.28"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M106.0,86.0 L124.0,86.0 L124.0,104.0 L106.0,104.0 Z"
//                   fill="#E9C56F"
//                   fillOpacity="0.72"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M106.0,86.0 L124.0,86.0 L124.0,104.0 L106.0,104.0 Z"
//                   fill="none"
//                   stroke="#E9C56F"
//                   strokeOpacity="0.50"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M64.0,86.0 L82.0,86.0 L82.0,104.0 L64.0,104.0 Z"
//                   fill="#7E93A6"
//                   fillOpacity="0.30"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M64.0,86.0 L82.0,86.0 L82.0,104.0 L64.0,104.0 Z"
//                   fill="none"
//                   stroke="#7E93A6"
//                   strokeOpacity="0.21"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M86.0,112.0 L104.0,112.0 L104.0,150.0 L86.0,150.0 Z"
//                   fill="#9C7B58"
//                   fillOpacity="0.40"
//                   filter="url(#wf_house)"
//                 />
//                 <path
//                   d="M86.0,112.0 L104.0,112.0 L104.0,150.0 L86.0,150.0 Z"
//                   fill="none"
//                   stroke="#9C7B58"
//                   strokeOpacity="0.28"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//                 <ellipse
//                   cx="34.0"
//                   cy="118.0"
//                   rx="15.0"
//                   ry="17.0"
//                   fill="#7CB394"
//                   fillOpacity="0.42"
//                   filter="url(#wf_house)"
//                 />
//                 <ellipse
//                   cx="34.0"
//                   cy="118.0"
//                   rx="15.0"
//                   ry="17.0"
//                   fill="none"
//                   stroke="#7CB394"
//                   strokeOpacity="0.29"
//                   strokeWidth="2.4"
//                   filter="url(#wf_house)"
//                 />
//               </g>

//               <g
//                 fill="none"
//                 stroke="#F4EFE0"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//               >
//                 <path
//                   d="M17.38,149.76 C20.44,149.82 29.61,150.18 35.72,150.13 C41.84,150.09 47.95,149.61 54.06,149.50 C60.18,149.38 66.29,149.29 72.40,149.42 C78.52,149.55 84.63,150.07 90.74,150.29 C96.86,150.51 102.97,150.74 109.08,150.72 C115.19,150.71 121.31,150.41 127.42,150.22 C133.53,150.03 139.65,149.61 145.76,149.57 C151.87,149.54 157.99,150.00 164.10,150.03 C170.21,150.06 179.38,149.81 182.44,149.77"
//                   strokeWidth="1.60"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M18.38,150.10 C21.41,150.11 30.53,150.21 36.60,150.15 C42.67,150.09 48.75,149.66 54.82,149.74 C60.90,149.83 66.97,150.56 73.05,150.65 C79.12,150.74 85.20,150.46 91.27,150.29 C97.35,150.12 103.42,149.77 109.50,149.62 C115.57,149.48 121.65,149.39 127.72,149.44 C133.80,149.48 139.87,149.81 145.94,149.89 C152.02,149.96 158.09,149.83 164.17,149.89 C170.24,149.95 179.36,150.19 182.39,150.24"
//                   strokeWidth="1.12"
//                   strokeOpacity="0.23"
//                 />
//                 <path
//                   d="M56.04,71.73 C59.22,71.82 68.77,72.35 75.14,72.30 C81.51,72.26 87.88,71.44 94.24,71.47 C100.61,71.51 106.98,72.46 113.35,72.51 C119.71,72.55 129.26,71.88 132.45,71.76"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M56.24,71.96 C59.44,72.02 69.05,72.24 75.45,72.28 C81.85,72.32 88.25,72.26 94.65,72.20 C101.05,72.14 107.45,71.97 113.86,71.91 C120.26,71.84 129.86,71.85 133.06,71.84"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M132.09,71.86 C132.04,75.12 131.95,84.88 131.78,91.39 C131.62,97.90 131.03,104.40 131.13,110.91 C131.22,117.42 132.20,123.93 132.37,130.44 C132.54,136.95 132.19,146.71 132.15,149.96"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M132.08,71.34 C131.98,74.65 131.52,84.57 131.49,91.18 C131.45,97.79 131.76,104.40 131.90,111.02 C132.05,117.63 132.38,124.24 132.36,130.86 C132.33,137.47 131.84,147.39 131.73,150.69"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M131.92,149.73 C128.70,149.79 119.05,149.94 112.61,150.09 C106.17,150.25 99.74,150.61 93.30,150.65 C86.86,150.69 80.42,150.39 73.98,150.31 C67.55,150.23 57.89,150.19 54.67,150.17"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M132.68,150.23 C129.49,150.11 119.92,149.46 113.54,149.49 C107.16,149.51 100.78,150.22 94.39,150.38 C88.01,150.53 81.63,150.46 75.25,150.43 C68.87,150.40 59.29,150.24 56.10,150.20"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M55.72,149.90 C55.85,146.63 56.42,136.81 56.50,130.26 C56.59,123.72 56.30,117.17 56.24,110.63 C56.17,104.08 56.21,97.54 56.11,91.00 C56.01,84.45 55.73,74.63 55.65,71.36"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M55.98,151.37 C55.94,148.03 55.85,138.02 55.73,131.34 C55.61,124.66 55.15,117.98 55.26,111.31 C55.36,104.63 56.20,97.95 56.35,91.27 C56.51,84.60 56.23,74.58 56.21,71.24"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M47.17,75.08 C49.84,73.17 57.88,67.58 63.16,63.63 C68.44,59.68 73.60,55.42 78.85,51.36 C84.09,47.31 91.99,41.31 94.62,39.30"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M48.33,75.39 C50.96,73.41 58.89,67.44 64.07,63.49 C69.26,59.55 74.30,55.74 79.45,51.73 C84.59,47.72 92.35,41.47 94.94,39.42"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M93.45,39.78 C95.98,41.72 103.43,47.48 108.66,51.42 C113.89,55.36 119.63,59.41 124.84,63.40 C130.05,67.39 137.41,73.38 139.93,75.38"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M93.07,39.60 C95.72,41.59 103.79,47.44 109.00,51.52 C114.21,55.60 119.11,60.06 124.31,64.09 C129.50,68.12 137.52,73.75 140.16,75.69"
//                   strokeWidth="1.54"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M111.84,48.17 C112.73,48.08 115.39,47.68 117.17,47.65 C118.94,47.61 121.61,47.91 122.50,47.96"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M112.03,48.24 C112.92,48.19 115.60,48.03 117.39,47.93 C119.17,47.84 121.85,47.71 122.74,47.67"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.40"
//                 />
//                 <path
//                   d="M121.75,47.11 C121.89,48.44 122.52,52.45 122.63,55.13 C122.74,57.80 122.45,61.81 122.41,63.15"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M121.91,48.34 C121.85,49.60 121.58,53.36 121.57,55.87 C121.56,58.38 121.82,62.15 121.87,63.40"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.40"
//                 />
//                 <path
//                   d="M121.90,63.17 C121.04,63.09 118.45,62.74 116.73,62.70 C115.00,62.66 112.41,62.88 111.55,62.91"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M122.30,62.81 C121.34,62.86 118.45,63.10 116.52,63.08 C114.59,63.05 111.70,62.73 110.74,62.66"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.40"
//                 />
//                 <path
//                   d="M85.37,112.11 C87.01,112.15 91.93,112.33 95.21,112.33 C98.50,112.33 103.42,112.14 105.06,112.10"
//                   strokeWidth="2.00"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M86.03,112.24 C87.65,112.31 92.49,112.74 95.72,112.68 C98.95,112.62 103.79,112.01 105.40,111.87"
//                   strokeWidth="1.40"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M104.31,111.40 C104.35,114.66 104.59,124.43 104.57,130.94 C104.57,137.45 104.28,147.22 104.22,150.48"
//                   strokeWidth="2.00"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M103.71,112.15 C103.64,115.38 103.26,125.08 103.25,131.54 C103.23,138.00 103.56,147.69 103.62,150.92"
//                   strokeWidth="1.40"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M104.55,149.76 C102.93,149.84 98.06,150.26 94.81,150.26 C91.56,150.26 86.69,149.84 85.07,149.76"
//                   strokeWidth="2.00"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M103.96,150.26 C102.35,150.22 97.51,149.97 94.29,149.99 C91.07,150.02 86.23,150.34 84.62,150.41"
//                   strokeWidth="1.40"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M100.00,130.93 C100.05,131.20 100.31,132.00 100.31,132.53 C100.31,133.07 100.08,133.87 100.03,134.14"
//                   strokeWidth="2.20"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M63.93,86.35 C65.42,86.24 69.89,85.72 72.87,85.68 C75.85,85.64 80.32,86.03 81.81,86.10"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M64.19,86.16 C65.64,86.09 70.00,85.83 72.90,85.75 C75.80,85.66 80.16,85.67 81.61,85.65"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M81.97,85.48 C82.01,87.01 82.21,91.63 82.21,94.71 C82.21,97.78 82.01,102.40 81.98,103.94"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M81.92,85.24 C82.00,86.90 82.39,91.88 82.37,95.20 C82.35,98.52 81.88,103.50 81.79,105.16"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M82.16,104.26 C80.65,104.17 76.11,103.67 73.09,103.67 C70.07,103.68 65.53,104.29 64.02,104.29"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M82.36,104.41 C80.84,104.29 76.30,103.82 73.28,103.69 C70.25,103.55 65.71,103.61 64.20,103.60"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M63.79,104.99 C63.74,103.33 63.43,98.37 63.47,95.07 C63.51,91.76 63.94,86.80 64.03,85.15"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M64.39,103.91 C64.22,102.33 63.37,97.56 63.36,94.39 C63.36,91.21 64.19,86.45 64.36,84.86"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M72.95,85.80 C72.92,87.33 72.76,91.92 72.80,94.98 C72.83,98.05 73.10,102.64 73.16,104.17"
//                   strokeWidth="1.00"
//                   strokeOpacity="0.50"
//                 />
//                 <path
//                   d="M63.85,95.20 C65.36,95.20 69.88,95.23 72.90,95.20 C75.92,95.18 80.44,95.09 81.95,95.06"
//                   strokeWidth="1.00"
//                   strokeOpacity="0.50"
//                 />
//                 <path
//                   d="M105.31,86.31 C106.98,86.32 112.01,86.48 115.36,86.41 C118.71,86.35 123.73,86.01 125.41,85.93"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M104.78,86.19 C106.47,86.12 111.52,85.83 114.89,85.72 C118.26,85.62 123.32,85.60 125.00,85.57"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M123.88,85.26 C123.86,86.94 123.75,91.95 123.77,95.30 C123.78,98.65 123.94,103.66 123.98,105.34"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M124.43,85.12 C124.29,86.81 123.63,91.88 123.57,95.26 C123.51,98.64 124.00,103.71 124.09,105.40"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M124.27,103.99 C122.75,103.98 118.17,103.92 115.12,103.91 C112.07,103.89 107.49,103.91 105.96,103.90"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M123.71,104.29 C122.15,104.33 117.48,104.63 114.36,104.56 C111.24,104.50 106.57,104.02 105.01,103.91"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M105.91,104.36 C105.96,102.77 106.21,98.01 106.20,94.83 C106.19,91.66 105.92,86.90 105.86,85.31"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.90"
//                 />
//                 <path
//                   d="M106.18,104.03 C106.25,102.54 106.65,98.06 106.57,95.08 C106.48,92.10 105.83,87.63 105.68,86.14"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.45"
//                 />
//                 <path
//                   d="M114.75,85.44 C114.79,87.00 114.95,91.69 114.98,94.82 C115.00,97.95 114.90,102.64 114.88,104.21"
//                   strokeWidth="1.00"
//                   strokeOpacity="0.50"
//                 />
//                 <path
//                   d="M105.51,94.84 C107.05,94.87 111.64,95.01 114.71,95.03 C117.77,95.05 122.37,94.98 123.90,94.97"
//                   strokeWidth="1.00"
//                   strokeOpacity="0.50"
//                 />
//                 <path
//                   d="M34.14,150.06 C34.19,148.02 34.49,141.92 34.49,137.85 C34.48,133.78 34.18,127.68 34.11,125.65"
//                   strokeWidth="1.80"
//                   strokeOpacity="0.80"
//                 />
//                 <path
//                   d="M33.91,151.04 C33.93,148.93 34.03,142.61 34.05,138.40 C34.08,134.19 34.05,127.87 34.05,125.76"
//                   strokeWidth="1.26"
//                   strokeOpacity="0.40"
//                 />
//               </g>
//             </svg>
//           </div>

//           {/* Typography Header Titles */}
//           <div
//             className={`font-['Libre_Baskerville',Georgia,serif] font-bold text-[26px] tracking-[0.005em] text-[#F4EFE0] transition-colors duration-200 group-hover/logo:text-[#A3C1AD] ${getRiseClass("delay-60")}`}
//           >
//             Reg
//             <span className="text-[rgba(244,239,224,0.52)] font-normal transition-colors duration-200 group-hover/logo:text-[#A3C1AD]/70">
//               well
//             </span>
//           </div>
//         </Link>

//         <h1
//           className={`font-['Libre_Baskerville',Georgia,serif] font-bold text-[40px] leading-none tracking-[-0.01em] mt-6.5 mb-2.5 text-[#F4EFE0] ${getRiseClass("delay-130")}`}
//         >
//           Welcome
//         </h1>
//         <p
//           className={`text-[rgba(244,239,224,0.52)] text-[15px] mb-8.5 ${getRiseClass("delay-130")}`}
//         >
//           Sign in to continue.
//         </p>

//         {/* Main Action Form */}
//         <form onSubmit={handleLogin} className="text-left" noValidate>
//           {/* Input: Email Component */}
//           <div className={`mb-4 ${getRiseClass("delay-200")}`}>
//             <label
//               htmlFor="email"
//               className="block text-center font-['Spline_Sans_Mono',monospace] text-[10.5px] tracking-[3px] 
//               uppercase text-[rgba(244,239,224,0.34)] mb-2.25"
//             >
//               Email
//             </label>
//             <div className="relative flex items-center">
//               <svg
//                 className="absolute left-3.75 w-4.5 h-4.5 text-[rgba(244,239,224,0.52)] 
//                 pointer-events-none"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.7"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <rect x="2" y="4" width="20" height="16" rx="2" />
//                 <path d="m22 7-10 5L2 7" />
//               </svg>
//               <input
//                 id="email"
//                 name="email"
//                 type="email"
//                 autoComplete="email"
//                 required
//                 placeholder="name@kenley.com"
//                 className="w-full font-['Instrument_Sans',sans-serif] text-[15px] text-[#F4EFE0] 
//                 bg-[rgba(244,239,224,0.04)] border-[1.5px] border-[rgba(244,239,224,0.16)] rounded-[13px] 
//                 py-3.5 px-11.5 transition-all duration-150 placeholder:text-[rgba(244,239,224,0.35)] 
//                 hover:border-[rgba(244,239,224,0.28)] focus:outline-none focus:border-[#A3C1AD] 
//                 focus:bg-[rgba(244,239,224,0.06)] focus:ring-4 focus:ring-[rgba(63,122,105,0.22)]"
//               />
//             </div>
//           </div>

//           {/* Input: Password Component */}
//           <div className={`mb-4 ${getRiseClass("delay-270")}`}>
//             <label
//               htmlFor="password"
//               className="block text-center font-['Spline_Sans_Mono',monospace] text-[10.5px] 
//               tracking-[3px] uppercase text-[rgba(244,239,224,0.34)] mb-2.25"
//             >
//               Password
//             </label>
//             <div className="relative flex items-center">
//               <svg
//                 className="absolute left-3.75 w-4.5 h-4.5 text-[rgba(244,239,224,0.52)] pointer-events-none"
//                 viewBox="0 0 24 24"
//                 fill="none"
//                 stroke="currentColor"
//                 strokeWidth="1.7"
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 aria-hidden="true"
//               >
//                 <rect x="3" y="11" width="18" height="11" rx="2" />
//                 <path d="M7 11V7a5 5 0 0 1 10 0v4" />
//               </svg>
//               <input
//                 id="password"
//                 name="password"
//                 type={showPassword ? "text" : "password"}
//                 autoComplete="current-password"
//                 placeholder="••••••••"
//                 className="w-full font-['Instrument_Sans',sans-serif] text-[15px] text-[#F4EFE0] 
//                 bg-[rgba(244,239,224,0.04)] border-[1.5px] border-[rgba(244,239,224,0.16)] 
//                 rounded-[13px] py-3.5 px-11.5 transition-all duration-150 
//                 placeholder:text-[rgba(244,239,224,0.35)] hover:border-[rgba(244,239,224,0.28)] 
//                 focus:outline-none focus:border-[#A3C1AD] focus:bg-[rgba(244,239,224,0.06)] 
//                 focus:ring-4 focus:ring-[rgba(63,122,105,0.22)]"
//                 required
//               />

//               <button
//                 className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center 
//                 w-8.5 h-8.5 border-0 bg-transparent text-[rgba(244,239,224,0.52)] hover:text-[#F4EFE0] 
//                 hover:bg-[rgba(244,239,224,0.06)] cursor-pointer rounded-lg transition-all"
//                 type="button"
//                 onClick={togglePasswordVisibility}
//                 aria-label={showPassword ? "Hide password" : "Show password"}
//                 aria-pressed={showPassword}
//               >
//                 <svg
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="1.7"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   aria-hidden="true"
//                   className="w-4.5 h-4.5"
//                 >
//                   {showPassword ? (
//                     <>
//                       <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
//                       <circle cx="12" cy="12" r="3" />
//                     </>
//                   ) : (
//                     <>
//                       <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
//                       <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
//                       <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
//                       <line x1="2" y1="2" x2="22" y2="22" />
//                     </>
//                   )}
//                 </svg>
//               </button>
//             </div>
//           </div>

//           <button
//             type="submit"
//             disabled={loading}
//             className={`group mt-6 w-full flex items-center justify-center gap-2.5 
// font-['Instrument_Sans',sans-serif] font-semibold text-[15.5px] text-[#0c0a07] bg-[#F4EFE0] 
// border-0 rounded-[13px] p-3.75 cursor-pointer transition-all duration-200 hover:brightness-[1.04] 
// hover:-translate-y-px hover:shadow-[0_14px_34px_rgba(244,239,224,0.14)] focus-visible:outline-none 
// focus-visible:ring-4 focus-visible:ring-[#A3C1AD]/50 ${getRiseClass("delay-340")}`}
//           >
//             {loading ? (
//               <Loader2 className="h-5 w-5 animate-spin" />
//             ) : (
//               <>
//                 <span>Sign in</span>
//                 <svg
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                   aria-hidden="true"
//                   className="w-4.5 h-4.5 transition-transform duration-150 group-hover:translate-x-0.75 
//                   inline-block"
//                 >
//                   <path d="M5 12h14" />
//                   <path d="m12 5 7 7-7 7" />
//                 </svg>
//               </>
//             )}
//           </button>

//           <div className="text-center">
//             <Link
//               href="/forget-password"
//               className={`inline-block mt-5 font-['Spline_Sans_Mono',monospace] text-[11px] tracking-[1.5px] uppercase text-[rgba(244,239,224,0.52)] no-underline transition-colors duration-150 hover:text-[#A3C1AD] ${getRiseClass("delay-340")}`}
//             >
//               Forgot Password?
//             </Link>
//           </div>
//         </form>

//         <p
//           className={`mt-10 font-['Spline_Sans_Mono',monospace] text-[10px] tracking-[2.5px] uppercase text-[rgba(244,239,224,0.34)] ${getRiseClass("delay-340")}`}
//         >
//           Regwell · Cambridge
//         </p>
//       </main>
//     </div>
//   );
// }
















"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { audit } from "@/lib/auditClient";
import { Loader2 } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const TIMEOUT_DURATION = 10 * 60 * 1000;
  const timeoutRef = useRef(null);

  // --- 1. SESSION TIMEOUT LOGIC ---
  const handleAutoLogout = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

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
    const events = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
    ];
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

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      await audit.loginFailure(error.message, {
        email: typeof email === "string" ? email.trim().toLowerCase() : null,
        status: error.status || null,
      });
      setLoading(false);
      if (error.status === 400) {
        toast.error("Invalid credentials", {
          description: "Please check your email and password.",
        });
      } else if (error.status === 429) {
        toast.error("Too many attempts", {
          description: "Security lockout active. Try again later.",
        });
      } else {
        toast.error("Authentication failed", { description: error.message });
      }
      return;
    }

    // --- VERIFY THE ACCOUNT THROUGH A SECURITY-DEFINER RPC ---
    // The login client has just received a new session. Use a small
    // authenticated RPC for the user's own account record instead of relying
    // on a client-side profiles SELECT being immediately visible to RLS.
    // The RPC only returns the current user's account details and cannot be
    // used to read another user's profile.
    const { data: account, error: accountError } = await supabase.rpc(
      "get_my_account_details",
    );

    // PostgreSQL functions declared with RETURNS TABLE are returned by
    // Supabase as an array of rows, even when the query can only return one
    // row. Normalise that shape before checking the account status.
    const accountDetails = Array.isArray(account) ? account[0] : account;

    if (accountError || !accountDetails) {
      console.error("Account verification lookup failed:", accountError);

      await supabase.auth.signOut();
      setLoading(false);
      toast.error("Account verification failed", {
        description:
          accountError?.message ||
          "Could not fetch user account details.",
      });
      return;
    }

    if (accountDetails.status !== "active") {
      await supabase.auth.signOut();
      setLoading(false);
      toast.error("Account deactivated", {
        description:
          "Your account is currently inactive. Please contact an administrator.",
      });
      return;
    }

    await audit.loginSuccess({
      email: typeof email === "string" ? email.trim().toLowerCase() : null,
      user_id: authData.user.id,
    });

    toast.success("Welcome back!");

    const redirectTo = searchParams.get("redirect") || "/dashboard";

    setLoading(false);
    router.push(redirectTo);
  }

  const baseRise =
    "transition-all duration-[700ms] ease-[cubic-bezier(0.2,0.7,0.2,1)]";
  
  // Safe helper ensuring initial SSR matches client state before mount
  const getRiseClass = (delayClass) => {
    if (!isMounted) {
      return `${baseRise} ${delayClass} opacity-0 translate-y-[12px]`;
    }
    return `${baseRise} ${delayClass} opacity-100 translate-y-0`;
  };

  return (
    <div className="bg-black text-[#F4EFE0] antialiased min-h-screen grid place-items-center px-6 py-10 relative font-['Instrument_Sans',system-ui,sans-serif]">
      <div className="fixed inset-0 bg-black z-[-2]" />
      <div className="fixed inset-0 z-[-1] bg-[radial-gradient(60%_42%_at_50%_30%,rgba(233,197,111,0.07),transparent_70%)]" />

      <main className="w-full max-w-95 text-center z-10">
        {/* Wrapped Brand Header / Logo Artwork inside a single Homepage Link */}
        <Link
          href="/"
          className="group/logo block no-underline select-none mb-8.5 outline-none"
        >
          {/* Sketch House Artwork */}
          <div
            className={`w-42 mx-auto mb-1 transition-transform duration-300 group-hover/logo:scale-[1.02] ${getRiseClass(
              "delay-0"
            )}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 200 170"
              className="w-full h-auto block"
            >
              <defs>
                <filter
                  id="wf_house"
                  x="-45%"
                  y="-45%"
                  width="190%"
                  height="190%"
                  colorInterpolationFilters="sRGB"
                >
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.05000"
                    numOctaves={4}
                    seed={7}
                    result="c"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="c"
                    scale="6.00"
                    xChannelSelector="R"
                    yChannelSelector="G"
                    result="d"
                  />
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.1667"
                    numOctaves={3}
                    seed={10}
                    result="g"
                  />
                  <feColorMatrix
                    in="g"
                    type="matrix"
                    values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 -0.18"
                    result="ga"
                  />
                  <feComposite in="ga" in2="d" operator="in" result="gm" />
                  <feGaussianBlur in="d" stdDeviation="0.60" result="s" />
                  <feMerge>
                    <feMergeNode in="s" />
                    <feMergeNode in="gm" />
                  </feMerge>
                </filter>
              </defs>

              <g>
                <path
                  d="M56.0,72.0 L132.0,72.0 L132.0,150.0 L56.0,150.0 Z"
                  fill="#C9B488"
                  fillOpacity="0.34"
                  filter="url(#wf_house)"
                />
                <path
                  d="M56.0,72.0 L132.0,72.0 L132.0,150.0 L56.0,150.0 Z"
                  fill="none"
                  stroke="#C9B488"
                  strokeOpacity="0.24"
                  strokeWidth="2.4"
                  filter="url(#wf_house)"
                />
                <path
                  d="M48.0,75.0 L94.0,40.0 L140.0,75.0 Z"
                  fill="#8FA0AE"
                  fillOpacity="0.42"
                  filter="url(#wf_house)"
                />
                <path
                  d="M48.0,75.0 L94.0,40.0 L140.0,75.0 Z"
                  fill="none"
                  stroke="#8FA0AE"
                  strokeOpacity="0.29"
                  strokeWidth="2.4"
                  filter="url(#wf_house)"
                />
                <path
                  d="M112.0,48.0 L122.0,48.0 L122.0,63.0 L112.0,63.0 Z"
                  fill="#C9B488"
                  fillOpacity="0.40"
                  filter="url(#wf_house)"
                />
                <path
                  d="M112.0,48.0 L122.0,48.0 L122.0,63.0 L112.0,63.0 Z"
                  fill="none"
                  stroke="#C9B488"
                  strokeOpacity="0.28"
                  strokeWidth="2.4"
                  filter="url(#wf_house)"
                />
                <path
                  d="M106.0,86.0 L124.0,86.0 L124.0,104.0 L106.0,104.0 Z"
                  fill="#E9C56F"
                  fillOpacity="0.72"
                  filter="url(#wf_house)"
                />
                <path
                  d="M106.0,86.0 L124.0,86.0 L124.0,104.0 L106.0,104.0 Z"
                  fill="none"
                  stroke="#E9C56F"
                  strokeOpacity="0.50"
                  strokeWidth="2.4"
                  filter="url(#wf_house)"
                />
                <path
                  d="M64.0,86.0 L82.0,86.0 L82.0,104.0 L64.0,104.0 Z"
                  fill="#7E93A6"
                  fillOpacity="0.30"
                  filter="url(#wf_house)"
                />
                <path
                  d="M64.0,86.0 L82.0,86.0 L82.0,104.0 L64.0,104.0 Z"
                  fill="none"
                  stroke="#7E93A6"
                  strokeOpacity="0.21"
                  strokeWidth="2.4"
                  filter="url(#wf_house)"
                />
                <path
                  d="M86.0,112.0 L104.0,112.0 L104.0,150.0 L86.0,150.0 Z"
                  fill="#9C7B58"
                  fillOpacity="0.40"
                  filter="url(#wf_house)"
                />
                <path
                  d="M86.0,112.0 L104.0,112.0 L104.0,150.0 L86.0,150.0 Z"
                  fill="none"
                  stroke="#9C7B58"
                  strokeOpacity="0.28"
                  strokeWidth="2.4"
                  filter="url(#wf_house)"
                />
                <ellipse
                  cx="34.0"
                  cy="118.0"
                  rx="15.0"
                  ry="17.0"
                  fill="#7CB394"
                  fillOpacity="0.42"
                  filter="url(#wf_house)"
                />
                <ellipse
                  cx="34.0"
                  cy="118.0"
                  rx="15.0"
                  ry="17.0"
                  fill="none"
                  stroke="#7CB394"
                  strokeOpacity="0.29"
                  strokeWidth="2.4"
                  filter="url(#wf_house)"
                />
              </g>

              <g
                fill="none"
                stroke="#F4EFE0"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M17.38,149.76 C20.44,149.82 29.61,150.18 35.72,150.13 C41.84,150.09 47.95,149.61 54.06,149.50 C60.18,149.38 66.29,149.29 72.40,149.42 C78.52,149.55 84.63,150.07 90.74,150.29 C96.86,150.51 102.97,150.74 109.08,150.72 C115.19,150.71 121.31,150.41 127.42,150.22 C133.53,150.03 139.65,149.61 145.76,149.57 C151.87,149.54 157.99,150.00 164.10,150.03 C170.21,150.06 179.38,149.81 182.44,149.77"
                  strokeWidth="1.60"
                  strokeOpacity="0.45"
                />
                <path
                  d="M18.38,150.10 C21.41,150.11 30.53,150.21 36.60,150.15 C42.67,150.09 48.75,149.66 54.82,149.74 C60.90,149.83 66.97,150.56 73.05,150.65 C79.12,150.74 85.20,150.46 91.27,150.29 C97.35,150.12 103.42,149.77 109.50,149.62 C115.57,149.48 121.65,149.39 127.72,149.44 C133.80,149.48 139.87,149.81 145.94,149.89 C152.02,149.96 158.09,149.83 164.17,149.89 C170.24,149.95 179.36,150.19 182.39,150.24"
                  strokeWidth="1.12"
                  strokeOpacity="0.23"
                />
                <path
                  d="M56.04,71.73 C59.22,71.82 68.77,72.35 75.14,72.30 C81.51,72.26 87.88,71.44 94.24,71.47 C100.61,71.51 106.98,72.46 113.35,72.51 C119.71,72.55 129.26,71.88 132.45,71.76"
                  strokeWidth="2.20"
                  strokeOpacity="0.90"
                />
                <path
                  d="M56.24,71.96 C59.44,72.02 69.05,72.24 75.45,72.28 C81.85,72.32 88.25,72.26 94.65,72.20 C101.05,72.14 107.45,71.97 113.86,71.91 C120.26,71.84 129.86,71.85 133.06,71.84"
                  strokeWidth="1.54"
                  strokeOpacity="0.45"
                />
                <path
                  d="M132.09,71.86 C132.04,75.12 131.95,84.88 131.78,91.39 C131.62,97.90 131.03,104.40 131.13,110.91 C131.22,117.42 132.20,123.93 132.37,130.44 C132.54,136.95 132.19,146.71 132.15,149.96"
                  strokeWidth="2.20"
                  strokeOpacity="0.90"
                />
                <path
                  d="M132.08,71.34 C131.98,74.65 131.52,84.57 131.49,91.18 C131.45,97.79 131.76,104.40 131.90,111.02 C132.05,117.63 132.38,124.24 132.36,130.86 C132.33,137.47 131.84,147.39 131.73,150.69"
                  strokeWidth="1.54"
                  strokeOpacity="0.45"
                />
                <path
                  d="M131.92,149.73 C128.70,149.79 119.05,149.94 112.61,150.09 C106.17,150.25 99.74,150.61 93.30,150.65 C86.86,150.69 80.42,150.39 73.98,150.31 C67.55,150.23 57.89,150.19 54.67,150.17"
                  strokeWidth="2.20"
                  strokeOpacity="0.90"
                />
                <path
                  d="M132.68,150.23 C129.49,150.11 119.92,149.46 113.54,149.49 C107.16,149.51 100.78,150.22 94.39,150.38 C88.01,150.53 81.63,150.46 75.25,150.43 C68.87,150.40 59.29,150.24 56.10,150.20"
                  strokeWidth="1.54"
                  strokeOpacity="0.45"
                />
                <path
                  d="M55.72,149.90 C55.85,146.63 56.42,136.81 56.50,130.26 C56.59,123.72 56.30,117.17 56.24,110.63 C56.17,104.08 56.21,97.54 56.11,91.00 C56.01,84.45 55.73,74.63 55.65,71.36"
                  strokeWidth="2.20"
                  strokeOpacity="0.90"
                />
                <path
                  d="M55.98,151.37 C55.94,148.03 55.85,138.02 55.73,131.34 C55.61,124.66 55.15,117.98 55.26,111.31 C55.36,104.63 56.20,97.95 56.35,91.27 C56.51,84.60 56.23,74.58 56.21,71.24"
                  strokeWidth="1.54"
                  strokeOpacity="0.45"
                />
                <path
                  d="M47.17,75.08 C49.84,73.17 57.88,67.58 63.16,63.63 C68.44,59.68 73.60,55.42 78.85,51.36 C84.09,47.31 91.99,41.31 94.62,39.30"
                  strokeWidth="2.20"
                  strokeOpacity="0.90"
                />
                <path
                  d="M48.33,75.39 C50.96,73.41 58.89,67.44 64.07,63.49 C69.26,59.55 74.30,55.74 79.45,51.73 C84.59,47.72 92.35,41.47 94.94,39.42"
                  strokeWidth="1.54"
                  strokeOpacity="0.45"
                />
                <path
                  d="M93.45,39.78 C95.98,41.72 103.43,47.48 108.66,51.42 C113.89,55.36 119.63,59.41 124.84,63.40 C130.05,67.39 137.41,73.38 139.93,75.38"
                  strokeWidth="2.20"
                  strokeOpacity="0.90"
                />
                <path
                  d="M93.07,39.60 C95.72,41.59 103.79,47.44 109.00,51.52 C114.21,55.60 119.11,60.06 124.31,64.09 C129.50,68.12 137.52,73.75 140.16,75.69"
                  strokeWidth="1.54"
                  strokeOpacity="0.45"
                />
                <path
                  d="M111.84,48.17 C112.73,48.08 115.39,47.68 117.17,47.65 C118.94,47.61 121.61,47.91 122.50,47.96"
                  strokeWidth="1.80"
                  strokeOpacity="0.80"
                />
                <path
                  d="M112.03,48.24 C112.92,48.19 115.60,48.03 117.39,47.93 C119.17,47.84 121.85,47.71 122.74,47.67"
                  strokeWidth="1.26"
                  strokeOpacity="0.40"
                />
                <path
                  d="M121.75,47.11 C121.89,48.44 122.52,52.45 122.63,55.13 C122.74,57.80 122.45,61.81 122.41,63.15"
                  strokeWidth="1.80"
                  strokeOpacity="0.80"
                />
                <path
                  d="M121.91,48.34 C121.85,49.60 121.58,53.36 121.57,55.87 C121.56,58.38 121.82,62.15 121.87,63.40"
                  strokeWidth="1.26"
                  strokeOpacity="0.40"
                />
                <path
                  d="M121.90,63.17 C121.04,63.09 118.45,62.74 116.73,62.70 C115.00,62.66 112.41,62.88 111.55,62.91"
                  strokeWidth="1.80"
                  strokeOpacity="0.80"
                />
                <path
                  d="M122.30,62.81 C121.34,62.86 118.45,63.10 116.52,63.08 C114.59,63.05 111.70,62.73 110.74,62.66"
                  strokeWidth="1.26"
                  strokeOpacity="0.40"
                />
                <path
                  d="M85.37,112.11 C87.01,112.15 91.93,112.33 95.21,112.33 C98.50,112.33 103.42,112.14 105.06,112.10"
                  strokeWidth="2.00"
                  strokeOpacity="0.90"
                />
                <path
                  d="M86.03,112.24 C87.65,112.31 92.49,112.74 95.72,112.68 C98.95,112.62 103.79,112.01 105.40,111.87"
                  strokeWidth="1.40"
                  strokeOpacity="0.45"
                />
                <path
                  d="M104.31,111.40 C104.35,114.66 104.59,124.43 104.57,130.94 C104.57,137.45 104.28,147.22 104.22,150.48"
                  strokeWidth="2.00"
                  strokeOpacity="0.90"
                />
                <path
                  d="M103.71,112.15 C103.64,115.38 103.26,125.08 103.25,131.54 C103.23,138.00 103.56,147.69 103.62,150.92"
                  strokeWidth="1.40"
                  strokeOpacity="0.45"
                />
                <path
                  d="M104.55,149.76 C102.93,149.84 98.06,150.26 94.81,150.26 C91.56,150.26 86.69,149.84 85.07,149.76"
                  strokeWidth="2.00"
                  strokeOpacity="0.90"
                />
                <path
                  d="M103.96,150.26 C102.35,150.22 97.51,149.97 94.29,149.99 C91.07,150.02 86.23,150.34 84.62,150.41"
                  strokeWidth="1.40"
                  strokeOpacity="0.45"
                />
                <path
                  d="M100.00,130.93 C100.05,131.20 100.31,132.00 100.31,132.53 C100.31,133.07 100.08,133.87 100.03,134.14"
                  strokeWidth="2.20"
                  strokeOpacity="0.80"
                />
                <path
                  d="M63.93,86.35 C65.42,86.24 69.89,85.72 72.87,85.68 C75.85,85.64 80.32,86.03 81.81,86.10"
                  strokeWidth="1.80"
                  strokeOpacity="0.90"
                />
                <path
                  d="M64.19,86.16 C65.64,86.09 70.00,85.83 72.90,85.75 C75.80,85.66 80.16,85.67 81.61,85.65"
                  strokeWidth="1.26"
                  strokeOpacity="0.45"
                />
                <path
                  d="M81.97,85.48 C82.01,87.01 82.21,91.63 82.21,94.71 C82.21,97.78 82.01,102.40 81.98,103.94"
                  strokeWidth="1.80"
                  strokeOpacity="0.90"
                />
                <path
                  d="M81.92,85.24 C82.00,86.90 82.39,91.88 82.37,95.20 C82.35,98.52 81.88,103.50 81.79,105.16"
                  strokeWidth="1.26"
                  strokeOpacity="0.45"
                />
                <path
                  d="M82.16,104.26 C80.65,104.17 76.11,103.67 73.09,103.67 C70.07,103.68 65.53,104.29 64.02,104.29"
                  strokeWidth="1.80"
                  strokeOpacity="0.90"
                />
                <path
                  d="M82.36,104.41 C80.84,104.29 76.30,103.82 73.28,103.69 C70.25,103.55 65.71,103.61 64.20,103.60"
                  strokeWidth="1.26"
                  strokeOpacity="0.45"
                />
                <path
                  d="M63.79,104.99 C63.74,103.33 63.43,98.37 63.47,95.07 C63.51,91.76 63.94,86.80 64.03,85.15"
                  strokeWidth="1.80"
                  strokeOpacity="0.90"
                />
                <path
                  d="M64.39,103.91 C64.22,102.33 63.37,97.56 63.36,94.39 C63.36,91.21 64.19,86.45 64.36,84.86"
                  strokeWidth="1.26"
                  strokeOpacity="0.45"
                />
                <path
                  d="M72.95,85.80 C72.92,87.33 72.76,91.92 72.80,94.98 C72.83,98.05 73.10,102.64 73.16,104.17"
                  strokeWidth="1.00"
                  strokeOpacity="0.50"
                />
                <path
                  d="M63.85,95.20 C65.36,95.20 69.88,95.23 72.90,95.20 C75.92,95.18 80.44,95.09 81.95,95.06"
                  strokeWidth="1.00"
                  strokeOpacity="0.50"
                />
                <path
                  d="M105.31,86.31 C106.98,86.32 112.01,86.48 115.36,86.41 C118.71,86.35 123.73,86.01 125.41,85.93"
                  strokeWidth="1.80"
                  strokeOpacity="0.90"
                />
                <path
                  d="M104.78,86.19 C106.47,86.12 111.52,85.83 114.89,85.72 C118.26,85.62 123.32,85.60 125.00,85.57"
                  strokeWidth="1.26"
                  strokeOpacity="0.45"
                />
                <path
                  d="M123.88,85.26 C123.86,86.94 123.75,91.95 123.77,95.30 C123.78,98.65 123.94,103.66 123.98,105.34"
                  strokeWidth="1.80"
                  strokeOpacity="0.90"
                />
                <path
                  d="M124.43,85.12 C124.29,86.81 123.63,91.88 123.57,95.26 C123.51,98.64 124.00,103.71 124.09,105.40"
                  strokeWidth="1.26"
                  strokeOpacity="0.45"
                />
                <path
                  d="M124.27,103.99 C122.75,103.98 118.17,103.92 115.12,103.91 C112.07,103.89 107.49,103.91 105.96,103.90"
                  strokeWidth="1.80"
                  strokeOpacity="0.90"
                />
                <path
                  d="M123.71,104.29 C122.15,104.33 117.48,104.63 114.36,104.56 C111.24,104.50 106.57,104.02 105.01,103.91"
                  strokeWidth="1.26"
                  strokeOpacity="0.45"
                />
                <path
                  d="M105.91,104.36 C105.96,102.77 106.21,98.01 106.20,94.83 C106.19,91.66 105.92,86.90 105.86,85.31"
                  strokeWidth="1.80"
                  strokeOpacity="0.90"
                />
                <path
                  d="M106.18,104.03 C106.25,102.54 106.65,98.06 106.57,95.08 C106.48,92.10 105.83,87.63 105.68,86.14"
                  strokeWidth="1.26"
                  strokeOpacity="0.45"
                />
                <path
                  d="M114.75,85.44 C114.79,87.00 114.95,91.69 114.98,94.82 C115.00,97.95 114.90,102.64 114.88,104.21"
                  strokeWidth="1.00"
                  strokeOpacity="0.50"
                />
                <path
                  d="M105.51,94.84 C107.05,94.87 111.64,95.01 114.71,95.03 C117.77,95.05 122.37,94.98 123.90,94.97"
                  strokeWidth="1.00"
                  strokeOpacity="0.50"
                />
                <path
                  d="M34.14,150.06 C34.19,148.02 34.49,141.92 34.49,137.85 C34.48,133.78 34.18,127.68 34.11,125.65"
                  strokeWidth="1.80"
                  strokeOpacity="0.80"
                />
                <path
                  d="M33.91,151.04 C33.93,148.93 34.03,142.61 34.05,138.40 C34.08,134.19 34.05,127.87 34.05,125.76"
                  strokeWidth="1.26"
                  strokeOpacity="0.40"
                />
              </g>
            </svg>
          </div>

          {/* Typography Header Titles */}
          <div
            className={`font-['Libre_Baskerville',Georgia,serif] font-bold text-[26px] tracking-[0.005em] text-[#F4EFE0] transition-colors duration-200 group-hover/logo:text-[#A3C1AD] ${getRiseClass(
              "delay-60"
            )}`}
          >
            Reg
            <span className="text-[rgba(244,239,224,0.52)] font-normal transition-colors duration-200 group-hover/logo:text-[#A3C1AD]/70">
              well
            </span>
          </div>
        </Link>

        <h1
          className={`font-['Libre_Baskerville',Georgia,serif] font-bold text-[40px] leading-none tracking-[-0.01em] mt-6.5 mb-2.5 text-[#F4EFE0] ${getRiseClass(
            "delay-130"
          )}`}
        >
          Welcome
        </h1>
        <p
          className={`text-[rgba(244,239,224,0.52)] text-[15px] mb-8.5 ${getRiseClass(
            "delay-130"
          )}`}
        >
          Sign in to continue.
        </p>

        {/* Main Action Form */}
        <form onSubmit={handleLogin} className="text-left" noValidate>
          {/* Input: Email Component */}
          <div className={`mb-4 ${getRiseClass("delay-200")}`}>
            <label
              htmlFor="email"
              className="block text-center font-['Spline_Sans_Mono',monospace] text-[10.5px] tracking-[3px] uppercase text-[rgba(244,239,224,0.34)] mb-2.25"
            >
              Email
            </label>
            <div className="relative flex items-center">
              <svg
                className="absolute left-3.75 w-4.5 h-4.5 text-[rgba(244,239,224,0.52)] pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-10 5L2 7" />
              </svg>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="name@kenley.com"
                className="w-full font-['Instrument_Sans',sans-serif] text-[15px] text-[#F4EFE0] bg-[rgba(244,239,224,0.04)] border-[1.5px] border-[rgba(244,239,224,0.16)] rounded-[13px] py-3.5 px-11.5 transition-all duration-150 placeholder:text-[rgba(244,239,224,0.35)] hover:border-[rgba(244,239,224,0.28)] focus:outline-none focus:border-[#A3C1AD] focus:bg-[rgba(244,239,224,0.06)] focus:ring-4 focus:ring-[rgba(63,122,105,0.22)]"
              />
            </div>
          </div>

          {/* Input: Password Component */}
          <div className={`mb-4 ${getRiseClass("delay-270")}`}>
            <label
              htmlFor="password"
              className="block text-center font-['Spline_Sans_Mono',monospace] text-[10.5px] tracking-[3px] uppercase text-[rgba(244,239,224,0.34)] mb-2.25"
            >
              Password
            </label>
            <div className="relative flex items-center">
              <svg
                className="absolute left-3.75 w-4.5 h-4.5 text-[rgba(244,239,224,0.52)] pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full font-['Instrument_Sans',sans-serif] text-[15px] text-[#F4EFE0] bg-[rgba(244,239,224,0.04)] border-[1.5px] border-[rgba(244,239,224,0.16)] rounded-[13px] py-3.5 px-11.5 transition-all duration-150 placeholder:text-[rgba(244,239,224,0.35)] hover:border-[rgba(244,239,224,0.28)] focus:outline-none focus:border-[#A3C1AD] focus:bg-[rgba(244,239,224,0.06)] focus:ring-4 focus:ring-[rgba(63,122,105,0.22)]"
                required
              />

              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-8.5 h-8.5 border-0 bg-transparent text-[rgba(244,239,224,0.52)] hover:text-[#F4EFE0] hover:bg-[rgba(244,239,224,0.06)] cursor-pointer rounded-lg transition-all"
                type="button"
                onClick={togglePasswordVisibility}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="w-4.5 h-4.5"
                >
                  {showPassword ? (
                    <>
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  ) : (
                    <>
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                      <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                      <line x1="2" y1="2" x2="22" y2="22" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`group mt-6 w-full flex items-center justify-center gap-2.5 font-['Instrument_Sans',sans-serif] font-semibold text-[15.5px] text-[#0c0a07] bg-[#F4EFE0] border-0 rounded-[13px] p-3.75 cursor-pointer transition-all duration-200 hover:brightness-[1.04] hover:-translate-y-px hover:shadow-[0_14px_34px_rgba(244,239,224,0.14)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#A3C1AD]/50 ${getRiseClass(
              "delay-340"
            )}`}
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <span>Sign in</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="w-4.5 h-4.5 transition-transform duration-150 group-hover:translate-x-0.75 inline-block"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </>
            )}
          </button>

          <div className="text-center">
            <Link
              href="/forget-password"
              className={`inline-block mt-5 font-['Spline_Sans_Mono',monospace] text-[11px] tracking-[1.5px] uppercase text-[rgba(244,239,224,0.52)] no-underline transition-colors duration-150 hover:text-[#A3C1AD] ${getRiseClass(
                "delay-340"
              )}`}
            >
              Forgot Password?
            </Link>
          </div>
        </form>

        <p
          className={`mt-10 font-['Spline_Sans_Mono',monospace] text-[10px] tracking-[2.5px] uppercase text-[rgba(244,239,224,0.34)] ${getRiseClass(
            "delay-340"
          )}`}
        >
          Regwell · Cambridge
        </p>
      </main>
    </div>
  );
}
