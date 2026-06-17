// "use client";
// import React, { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import { ArrowDown, Heart } from "lucide-react";
// import { Button } from "@/components/ui/button";

// const Hero = () => {
//   const [isMounted, setIsMounted] = useState(false);

//   useEffect(() => {
//     setIsMounted(true);
//   }, []);

//   if (!isMounted) {
//     return <div className="min-h-screen bg-background" />;
//   }

//   return (
//     <section className="relative flex min-h-screen items-center overflow-hidden bg-background md:min-h-[90vh]">
//       {/* Background Image with Theme-Aware Overlays */}
//       <div className="absolute inset-0">
//         <img
//           src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1776429304/hero-community_hhwmnu.jpg"
//           alt="Kenley Group community"
//           className="h-full w-full object-cover opacity-60"
//         />
//         {/* Gradients using theme variables for perfect blending */}
//         <div className="absolute inset-0 bg-linear-to-r from-background via-background/80 to-transparent" />
//         <div className="absolute inset-0 bg-linear-to-t from-background via-transparent to-transparent" />
//       </div>

//       <div className="container relative z-10 mx-auto px-6 py-24 lg:px-12">
//         <div className="max-w-4xl">
//           {/* Badge Section */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8, ease: "easeOut" }}
//           >
//             <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-accent/50 px-5 py-2 backdrop-blur-sm">
//               <Heart className="h-4 w-4 text-foreground fill-foreground/10" />
//               <span className="text-xs font-medium uppercase tracking-widest text-foreground">
//                 Homes with a heartbeat
//               </span>
//             </div>
//           </motion.div>

//           {/* Heading */}
//           <motion.h1
//             initial={{ opacity: 0, y: 30 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
//             className="mb-8 font-serif text-5xl leading-[1.05] tracking-tight text-foreground sm:text-7xl lg:text-8xl"
//           >
//             Stable homes
//             <br />
//             <span className="italic text-muted-foreground">Built on love.</span>
//           </motion.h1>

//           {/* Paragraph */}
//           <motion.p
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
//             className="mb-12 max-w-xl text-lg leading-relaxed text-foreground/80 md:text-xl"
//           >
//             Kenley Group is an award-winning provider of Supported and
//             Semi-Independent Accommodation — an integrated Social Care, Housing,
//             and Development Company working for the most vulnerable.
//           </motion.p>

//           {/* Theme-Standardized Buttons */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.6, delay: 0.6 }}
//             className="flex flex-col gap-4 sm:flex-row sm:items-center"
//           >
//             <a href="#story" className="w-full sm:w-auto">
//               <Button size="lg" className="h-14 w-full rounded-full px-10 text-base font-bold shadow-lg transition-transform hover:scale-105 active:scale-95">
//                 Our Story
//               </Button>
//             </a>
//             <a href="#video" className="w-full sm:w-auto">
//               <Button variant="outline" size="lg" className="h-14 w-full rounded-full border-2 border-primary px-10 text-base font-bold transition-all hover:bg-primary hover:text-primary-foreground active:scale-95">
//                 Watch Video
//               </Button>
//             </a>
//           </motion.div>
//         </div>
//       </div>

//       {/* Animated Scroll Indicator */}
//       <motion.div
//         className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 sm:block"
//         animate={{ y: [0, 10, 0] }}
//         transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
//       >
//         <button
//           aria-label="Scroll down"
//           className="group flex size-14 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-xl transition-all hover:scale-110 active:scale-95"
//         >
//           <ArrowDown className="size-6 transition-transform group-hover:translate-y-1" strokeWidth={2.5} />
//         </button>
//       </motion.div>
//     </section>
//   );
// };

// export default Hero;

// "use client";

// export default function Hero() {
//   return (
//     <section className="hero">
//       <div className="wrap">
//         <div className="hero-grid">
//           <div className="hero-copy">
//             <p className="eyebrow">Property &amp; regulatory oversight</p>
//             <h1>Housing compliance, <em>continuously</em> assured.</h1>
//             <p className="lede">Regwell gives supported accommodation and housing providers a single, living record of every property — so you are inspection-ready every day, not just the week before.</p>
//             <div className="hero-cta">
//               <a href="#demo" className="btn">Request a demo</a>
//               <a href="#platform" className="btn btn-ghost">See how it works</a>
//             </div>
//           </div>
//           <div className="hero-visual reveal">
//             <svg viewBox="0 0 360 360" role="img" aria-label="Classical architecture line illustration" fill="none" stroke="#2E2E26" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
//               <path d="M30 122 L180 86 L330 122" opacity=".9"/>
//               <path d="M44 122 L180 89 L316 122" opacity=".45"/>
//               <line x1="30" y1="132" x2="330" y2="132" opacity=".9"/>
//               <line x1="34" y1="142" x2="326" y2="142" opacity=".6"/>
//               <path d="M46 170 A29 29 0 0 1 104 170" opacity=".85"/>
//               <path d="M104 170 A29 29 0 0 1 162 170" opacity=".85"/>
//               <path d="M162 170 A29 29 0 0 1 220 170" opacity=".85"/>
//               <path d="M220 170 A29 29 0 0 1 278 170" opacity=".85"/>
//               <path d="M278 170 A29 29 0 0 1 316 178" opacity=".85"/>
//               <line x1="46" y1="142" x2="46" y2="170" opacity=".5"/>
//               <line x1="316" y1="142" x2="316" y2="170" opacity=".5"/>
//               <g opacity=".9">
//                 <rect x="38" y="172" width="14" height="124"/>
//                 <rect x="98" y="172" width="14" height="124"/>
//                 <rect x="158" y="172" width="14" height="124"/>
//                 <rect x="218" y="172" width="14" height="124"/>
//                 <rect x="278" y="172" width="14" height="124"/>
//                 <rect x="310" y="172" width="14" height="124"/>
//               </g>
//               <line x1="32" y1="172" x2="330" y2="172" opacity=".5"/>
//               <line x1="26" y1="300" x2="336" y2="300" opacity=".9"/>
//               <line x1="20" y1="312" x2="342" y2="312" opacity=".7"/>
//               <line x1="14" y1="324" x2="348" y2="324" opacity=".5"/>
//             </svg>
//             <span className="cap">Built to a standard</span>
//           </div>
//         </div>
//         <div className="hero-meta">
//           <div><span className="k">Built for</span><span className="v">Supported &amp; social housing</span></div>
//           <div><span className="k">Operating in</span><span className="v">United Kingdom &amp; Saudi Arabia</span></div>
//           <div><span className="k">Evidence</span><span className="v">Audit-ready, always</span></div>
//         </div>
//       </div>
//     </section>
//   );
// }


"use client";

import React, { useEffect, useRef, useState } from "react";

export default function Hero() {
  const revealRef = useRef(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // Replicates the vanilla intersection observer engine for the architectural illustration
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("opacity-100", "translate-y-0");
          entry.target.classList.remove("opacity-0", "translate-y-4.5");
        }
      },
      { threshold: 0.1 }
    );

    if (revealRef.current) {
      observer.observe(revealRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-26 px-0 pb-22">
      {/* Container max-width alignment layout wrapper */}
      <div className="max-w-285 my-0 mx-auto px-8 py-0">
        
        {/* Core Hero Content Layout Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-[1.06fr_.94fr] gap-10 md:gap-15.5 items-center">
          
          {/* Typography Copy Register Block */}
          <div>
            <p className="font-mono text-xs tracking-[3px] uppercase text-[#3F7A69] mb-6">
              Property &amp; regulatory oversight
            </p>
            
            <h1 className="font-serif font-normal text-[clamp(38px,6vw,68px)] lg:text-[68px] leading-[1.08] tracking-[-0.5px] max-w-[14ch] text-ink">
              Housing compliance, <em className="italic text-[#3F7A69]">continuously</em> assured.
            </h1>
            
            <p className="mt-7.5 text-[20px] text-ink-soft max-w-[52ch] leading-[1.6]">
              Regwell gives supported accommodation and housing providers a single, living record of 
              every property — so you are inspection-ready every day, not just the week before.
            </p>
            
            {/* Call to Actions Anchor Button Framework */}
            <div className="mt-10 flex gap-4 flex-wrap">
              <a 
                href="#demo" 
                className="font-sans text-[15px] border border-ink bg-ink text-cream px-5.5 py-2.75 rounded-[2px] cursor-pointer transition-all duration-200 inline-block text-center hover:bg-transparent hover:text-ink focus-visible:outline-2 focus-visible:outline-camb-deep focus-visible:outline-offset-3"
              >
                Request a demo
              </a>
              <a 
                href="#platform" 
                className="font-sans text-[15px] border border-ink bg-transparent text-ink px-5.5 py-2.75 rounded-[2px] cursor-pointer transition-all duration-200 inline-block text-center hover:bg-ink hover:text-cream focus-visible:outline-2 focus-visible:outline-camb-deep focus-visible:outline-offset-3"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Architectural Line Illustration Panel Graphic */}
          <div 
            ref={revealRef}
            className={`border border-line bg-cream-2 aspect-16/10 md:aspect-4/5 flex items-center justify-center relative overflow-hidden transition-[opacity,transform] duration-700 ease-out will-change-transform motion-reduce:opacity-100 motion-reduce:transform-none ${
              mounted ? "opacity-0 translate-y-4.5" : "opacity-0 translate-y-4.5"
            }`}
          >
            <svg 
              viewBox="0 0 360 360" 
              role="img" 
              aria-label="Classical architecture line illustration" 
              fill="none" 
              stroke="#2E2E26" 
              strokeWidth="1.3" 
              strokeLinecap="round" 
              strokeLinejoin="round"
              className="w-[80%] h-auto"
            >
              <path d="M30 122 L180 86 L330 122" className="opacity-90"/>
              <path d="M44 122 L180 89 L316 122" className="opacity-45"/>
              <line x1="30" y1="132" x2="330" y2="132" className="opacity-90"/>
              <line x1="34" y1="142" x2="326" y2="142" className="opacity-60"/>
              <path d="M46 170 A29 29 0 0 1 104 170" className="opacity-85"/>
              <path d="M104 170 A29 29 0 0 1 162 170" className="opacity-85"/>
              <path d="M162 170 A29 29 0 0 1 220 170" className="opacity-85"/>
              <path d="M220 170 A29 29 0 0 1 278 170" className="opacity-85"/>
              <path d="M278 170 A29 29 0 0 1 316 178" className="opacity-85"/>
              <line x1="46" y1="142" x2="46" y2="170" className="opacity-50"/>
              <line x1="316" y1="142" x2="316" y2="170" className="opacity-50"/>
              <g className="opacity-90">
                <rect x="38" y="172" width="14" height="124"/>
                <rect x="98" y="172" width="14" height="124"/>
                <rect x="158" y="172" width="14" height="124"/>
                <rect x="218" y="172" width="14" height="124"/>
                <rect x="278" y="172" width="14" height="124"/>
                <rect x="310" y="172" width="14" height="124"/>
              </g>
              <line x1="32" y1="172" x2="330" y2="172" className="opacity-50"/>
              <line x1="26" y1="300" x2="336" y2="300" className="opacity-90"/>
              <line x1="20" y1="312" x2="342" y2="312" className="opacity-70"/>
              <line x1="14" y1="324" x2="348" y2="324" className="opacity-50"/>
            </svg>
            <span className="absolute bottom-4 left-4.5 font-mono text-[10px] tracking-[1.5px] uppercase text-ink-soft">
              Built to a standard
            </span>
          </div>
        </div>

        {/* Provenance Metadata Matrix Layout Block */}
        <div className="mt-16 pt-7 border-t border-line flex gap-7.5 md:gap-12 flex-wrap">
          <div className="flex flex-col">
            <span className="font-mono text-xs tracking-[2px] uppercase text-camb-deep mb-1.5">
              Built for
            </span>
            <span className="font-serif text-[18px] block text-ink">
              Supported &amp; social housing
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs tracking-[2px] uppercase text-camb-deep mb-1.5">
              Operating in
            </span>
            <span className="font-serif text-[18px] block text-ink">
              United Kingdom &amp; Saudi Arabia
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-mono text-xs tracking-[2px] uppercase text-camb-deep mb-1.5">
              Evidence
            </span>
            <span className="font-serif text-[18px] block text-ink">
              Audit-ready, always
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}