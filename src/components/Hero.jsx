// "use client";
// import React, { useEffect, useState } from "react";
// import {
//   Building2,
//   Users,
//   Shield,
//   BarChart3,
//   FileText,
//   Bell,
//   CheckCircle2,
//   ArrowRight,
//   ChevronRight,
// } from "lucide-react";
// import Link from "next/link";
// import { motion } from "framer-motion";
// import { Button } from "./ui/button";
// import Image from "next/image";

// export default function Hero() {

//   return (

//     <main className="bg-[#f5f0e6] ">
//       <section className="mx-auto max-w-7xl py-24 md:py-32">
//         <div className="grid items-center gap-12 lg:grid-cols-2">
//           <motion.div
//             initial={{ opacity: 0, x: -30 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ duration: 0.6 }}
//             className="text-center lg:text-left"
//           >
//             <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#1F6B4A]/20 accent px-4 py-1.5 text-sm font-medium accent-foreground-text">
//               <span className="h-2 w-2 rounded-full primary animate-pulse" />
//               Purpose-built for supported housing
//             </div>

//             <h1 className="mb-6 text-4xl font-extrabold leading-tight tracking-tight text-[#123D2B] md:text-5xl lg:text-6xl">
//               Manage housing,{" "}
//               <span className="primary-text">support lives</span>
//             </h1>

//             <p className="mb-8 mx-auto max-w-lg text-lg muted-foreground-text leading-relaxed lg:mx-0">
//               The all-in-one platform for supported housing providers. Manage
//               properties, service users, cases, finances, and compliance — all
//               in one place.
//             </p>

//             <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start px-5 sm:px-0">
//               <Link href="/register">
//                 <Button
//                   size="lg"
//                   className="w-full sm:w-auto bg-[#1F6B4A] hover:bg-[#6B7D74] hover:text-[#123D2B]"
//                 >
//                   Start Free Trial
//                   <ChevronRight className="ml-1 h-4 w-4" />
//                 </Button>
//               </Link>

//               <Link href="/login">
//                 <Button
//                   variant="outline"
//                   size="lg"
//                   className="w-full sm:w-auto"
//                 >
//                   View Demo
//                 </Button>
//               </Link>
//             </div>
//           </motion.div>

//           <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ duration: 0.7, delay: 0.2 }}
//             className="relative"
//           >
//             {/* <div className="relative aspect-16/10 overflow-hidden rounded-2xl border border-border/50 shadow-sm transition-shadow hover:shadow-lg">
//               <Image
//                 src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1772186399/hero-image_o8f7xg.jpg"
//                 alt="Kenley Property Systems Dashboard"
//                 fill
//                 sizes="(max-width: 768px) 100vw, 50vw"
//                 className="object-cover"
//               />
//             </div> */}
//             <div className="relative aspect-16/10 overflow-hidden rounded-2xl border border-border/50 shadow-sm transition-shadow hover:shadow-lg">
//               <video
//                 src="https://res.cloudinary.com/dcfl8iot4/video/upload/v1775683315/WhatsApp_Video_2026-04-08_at_22.18.14_knciym.mp4"
//                 className="absolute inset-0 h-full w-full object-cover"
//                 autoPlay
//                 loop
//                 muted
//                 playsInline
//                 controls
//               >
//                 Your browser does not support the video tag.
//               </video>
//             </div>
//             <div className="absolute -bottom-4 -left-4 rounded-xl bg-card p-4 shadow-card-hover border border-border/50">
//               <div className="flex items-center gap-3">
//                 <div className="flex h-10 w-10 items-center justify-center rounded-lg accent">
//                   <BarChart3 className="h-5 w-5 primary-text" />
//                 </div>
//                 <div>
//                   <p className="text-sm font-semibold text-[#123D2B]">98.2%</p>
//                   <p className="text-xs text-[#6B7D74]">Occupancy Rate</p>
//                 </div>
//               </div>
//             </div>
//           </motion.div>
//         </div>
//       </section>
//     </main>
//   );
// }



// "use client";
// import React from "react";
// import { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import { ArrowDown, Heart } from "lucide-react";

// const Hero = () => {
//   const [isMounted, setIsMounted] = useState(false);

//   useEffect(() => {
//     setIsMounted(true);
//   }, []);

//   if (!isMounted) {
//     return <div className="min-h-screen" />;
//   }

//   return (
//     <section className="relative min-h-screen md:min-h-[90vh] flex items-center overflow-hidden bg-background">
//       {/* Background image with overlay */}
//       <div className="absolute inset-0">
//         <img
//           src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1776429304/hero-community_hhwmnu.jpg"
//           alt="Kenley Group community"
//           className="h-full w-full object-cover"
//         />
//         {/* Gradients for text legibility */}
//         <div
//           className="absolute inset-0 bg-linear-to-r from-background/95 via-background/80 to-transparent 
//         md:to-background/40"
//         />
//         <div className="absolute inset-0 bg-linear-to-t from-background via-transparent to-transparent" />
//       </div>

//       <div className="container relative z-10 mx-auto px-6 py-24 md:py-32 lg:px-12">
//         <div className="max-w-3xl">
//           {/* Badge Section */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8, ease: "easeOut" }}
//           >
//             <div
//               className="mb-8 inline-flex items-center gap-2 rounded-full border border-foreground/20 
//             bg-foreground/10 px-5 py-2.5 backdrop-blur-sm"
//             >
//               <Heart className="h-5 w-5 text-red-500 fill-red-500/20" />
//               <span className="text-sm md:text-base font-semibold tracking-wide text-foreground">
//                 Homes with a Heartbeat
//               </span>
//             </div>
//           </motion.div>

//           {/* Heading */}
//           <motion.h1
//             initial={{ opacity: 0, y: 30 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
//             className="mb-8 text-5xl font-black leading-[1.1] tracking-tight text-foreground sm:text-6xl 
//             lg:text-8xl"
//           >
//             Stable Homes
//             <br />
//             <span className="text-muted-foreground/80">Built on Love</span>
//           </motion.h1>

//           {/* Paragraph */}
//           <motion.p
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
//             className="mb-12 max-w-xl text-lg leading-relaxed text-foreground/80 md:text-xl lg:text-2xl"
//           >
//             Kenley Group is an award-winning provider of Supported and
//             Semi-Independent Accommodation — an integrated Social Care, Housing
//             and Development Company working for the most vulnerable.
//           </motion.p>

//           {/* Buttons */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6, delay: 0.6 }}
//             className="flex flex-col gap-4 sm:flex-row sm:items-center"
//           >
//             <a href="#story" className="w-full sm:w-auto">
//               <button
//                 className="w-full rounded-full bg-foreground px-10 py-4 text-base font-bold 
//               text-background transition-transform hover:scale-105 active:scale-95 shadow-lg"
//               >
//                 Our Story
//               </button>
//             </a>
//             <a href="#video" className="w-full sm:w-auto">
//               <button
//                 className="w-full rounded-full border-2 border-foreground px-10 py-4 text-base font-bold 
//               text-foreground transition-all hover:bg-foreground hover:text-background active:scale-95"
//               >
//                 Watch Video
//               </button>
//             </a>
//           </motion.div>
//         </div>
//       </div>

//       {/* Animated scroll indicator - Hidden on very small screens to save space */}
//       <motion.div
//         // 1. Centered on the page, positioned 10px from the bottom on small screens and up.
//         className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden sm:block"
//         // 2. Continuous "bouncing" animation to indicate a scrollable area.
//         animate={{ y: [0, 10, 0] }}
//         transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
//       >
//         {/* This creates the interactive "button" or "indicator."
//     It is a large, perfectly circular (rounded-full) white background
//     that pulses gently on hover to show interactivity.
//     The content (the arrow) is perfectly centered inside.
//   */}
//         <button
//           aria-label="Scroll down"
//           className="flex items-center justify-center rounded-full bg-white text-black size-16 shadow-2xl hover:scale-105 active:scale-95 transition-all group"
//         >
//           {/* We are replacing the 'pill' with a standard, centered icon.
//       I'm using the 'ChevronsDown' (triple chevron) icon as it 
//       is a very clear and high-visibility scroll indicator.
//     */}
//           <ArrowDown
//             className="size-7 opacity-80 group-hover:opacity-100 transition-opacity"
//             strokeWidth={2.5}
//           />
//         </button>
//       </motion.div>
//     </section>
//   );
// };

// export default Hero;


"use client";
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

const Hero = () => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div className="min-h-screen bg-background" />;
  }

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-background md:min-h-[90vh]">
      {/* Background Image with Theme-Aware Overlays */}
      <div className="absolute inset-0">
        <img
          src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1776429304/hero-community_hhwmnu.jpg"
          alt="Kenley Group community"
          className="h-full w-full object-cover opacity-60"
        />
        {/* Gradients using theme variables for perfect blending */}
        <div className="absolute inset-0 bg-linear-to-r from-background via-background/80 to-transparent" />
        <div className="absolute inset-0 bg-linear-to-t from-background via-transparent to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto px-6 py-24 lg:px-12">
        <div className="max-w-4xl">
          {/* Badge Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-accent/50 px-5 py-2 backdrop-blur-sm">
              <Heart className="h-4 w-4 text-foreground fill-foreground/10" />
              <span className="text-xs font-medium uppercase tracking-widest text-foreground">
                Homes with a heartbeat
              </span>
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="mb-8 font-serif text-5xl leading-[1.05] tracking-tight text-foreground sm:text-7xl lg:text-8xl"
          >
            Stable homes
            <br />
            <span className="italic text-muted-foreground">Built on love.</span>
          </motion.h1>

          {/* Paragraph */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="mb-12 max-w-xl text-lg leading-relaxed text-foreground/80 md:text-xl"
          >
            Kenley Group is an award-winning provider of Supported and
            Semi-Independent Accommodation — an integrated Social Care, Housing,
            and Development Company working for the most vulnerable.
          </motion.p>

          {/* Theme-Standardized Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-col gap-4 sm:flex-row sm:items-center"
          >
            <a href="#story" className="w-full sm:w-auto">
              <Button size="lg" className="h-14 w-full rounded-full px-10 text-base font-bold shadow-lg transition-transform hover:scale-105 active:scale-95">
                Our Story
              </Button>
            </a>
            <a href="#video" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="h-14 w-full rounded-full border-2 border-primary px-10 text-base font-bold transition-all hover:bg-primary hover:text-primary-foreground active:scale-95">
                Watch Video
              </Button>
            </a>
          </motion.div>
        </div>
      </div>

      {/* Animated Scroll Indicator */}
      <motion.div
        className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 sm:block"
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <button
          aria-label="Scroll down"
          className="group flex size-14 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-xl transition-all hover:scale-110 active:scale-95"
        >
          <ArrowDown className="size-6 transition-transform group-hover:translate-y-1" strokeWidth={2.5} />
        </button>
      </motion.div>
    </section>
  );
};

export default Hero;