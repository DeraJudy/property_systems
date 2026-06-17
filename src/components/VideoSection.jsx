// "use client";
// import { motion } from "framer-motion";
// import { Play } from "lucide-react";

// const VideoSection = () => {
//   return (
//     <section id="video" className="py-24 md:py-32 bg-background">
//       <div className="container mx-auto px-6 md:px-12">
//         {/* Header Section */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           viewport={{ once: true }}
//           transition={{ duration: 0.6 }}
//           className="mb-16 text-center"
//         >
//           <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">
//             See Our Impact
//           </p>
//           <h2 className="mb-6 text-4xl font-black tracking-tight text-primary md:text-5xl">
//             Watch Our Story
//           </h2>
//           <p className="mx-auto max-w-lg text-lg text-foreground/70">
//             See how we're innovating for a brighter future in social care and supported housing.
//           </p>
//         </motion.div>

//         {/* Main Video Feature */}
//         <motion.div
//           initial={{ opacity: 0, scale: 0.98 }}
//           whileInView={{ opacity: 1, scale: 1 }}
//           viewport={{ once: true }}
//           transition={{ duration: 0.7 }}
//           className="mx-auto max-w-5xl"
//         >
//           <div className="overflow-hidden rounded-4xl border border-border bg-primary shadow-2xl">
//             <div className="relative aspect-video">
//               <iframe
//                 src="https://player.vimeo.com/video/1081663648?h=35d90c4ba0&badge=0&autopause=0&player_id=0&app_id=58479&transparent=0&color=000000"
//                 className="absolute inset-0 h-full w-full opacity-90 transition-opacity hover:opacity-100"
//                 allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media"
//                 allowFullScreen
//                 title="Kenley Group"
//               />
//             </div>
//           </div>
//         </motion.div>

//         {/* Secondary Training Section */}
//         <motion.div
//           initial={{ opacity: 0, y: 30 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           viewport={{ once: true }}
//           transition={{ duration: 0.6, delay: 0.2 }}
//           className="mx-auto mt-16 max-w-4xl"
//         >
//           <div className="rounded-2xl border border-border bg-accent/30 p-6 md:p-10 backdrop-blur-sm">
//             <div className="flex flex-col gap-8 md:flex-row md:items-center">
//               <div className="flex-1">
//                 <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
//                   Key Working Sessions
//                 </p>
//                 <h3 className="mb-3 text-2xl font-black text-primary">
//                   Business Contingency Plan
//                 </h3>
//                 <p className="text-sm leading-relaxed text-foreground/70">
//                   Regulation 23 — A comprehensive walkthrough session detailing our Business Contingency Planning protocols.
//                 </p>
//               </div>
//               <div className="overflow-hidden rounded-xl border border-border shadow-lg md:w-80">
//                 <div className="relative aspect-video bg-primary">
//                   <iframe
//                     src="https://player.vimeo.com/video/1035980441?h=d3875df656&badge=0&autopause=0&player_id=0&app_id=58479&transparent=0&color=000000"
//                     className="absolute inset-0 h-full w-full"
//                     allow="autoplay; fullscreen; picture-in-picture"
//                     allowFullScreen
//                     title="Business Contingency Plan"
//                   />
//                 </div>
//               </div>
//             </div>
//           </div>
//         </motion.div>
//       </div>
//     </section>
//   );
// };

// export default VideoSection;



// "use client";

// export default function VideoSection() {
//   return (
//     <section className="block" id="operate" style={{ paddingTop: 0 }}>
//       <div className="wrap">
//         <div className="head-row reveal" style={{ marginBottom: '34px' }}>
//           <h2>Where we operate</h2>
//           <p>Compliance is local, even when standards travel. Regwell is built around the framework each region is actually held to.</p>
//         </div>
//         <p className="reg-intro reveal" id="compliance">We map your obligations to the regulations that apply where the property sits — not a generic checklist. Two regions today, with the same discipline behind each.</p>

//         <div className="register reveal">
//           <div className="reg-bar"><span>Register of operating regions</span><span>Regwell · 2026</span></div>

//           <div className="entry">
//             <div className="stamp">
//               <span className="code">UK</span>
//               <span className="coord">52.5°N · 0.2°W</span>
//             </div>
//             <div className="body">
//               <h3>United Kingdom</h3>
//               <p className="focus">Supported accommodation &amp; social housing providers · headquartered in Peterborough</p>
//               <p className="maps"><b>Mapped to —</b> Supported Accommodation (England) Regulations 2023 · Regulatory Reform (Fire Safety) Order 2005 · safeguarding &amp; Ofsted quality standards</p>
//             </div>
//             <div className="status"><span className="dot"></span>Operating</div>
//           </div>

//           <div className="entry">
//             <div className="stamp">
//               <span className="code">SA</span>
//               <span className="coord">24.7°N · 46.7°E</span>
//             </div>
//             <div className="body">
//               <h3>Kingdom of Saudi Arabia</h3>
//               <p className="focus">Housing &amp; social-care operators · aligned to national reform priorities</p>
//               <p className="maps"><b>Aligned to —</b> Vision 2030 social-development standards · national housing &amp; care quality frameworks · local accommodation regulation</p>
//             </div>
//             <div className="status"><span className="dot soft"></span>Expanding</div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }









"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function VideoSection() {
  const [hasMounted, setHasMounted] = useState(false);

  // Sync mounting cycle to eliminate SSR layout shifts or hydration failures
  useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    /* section.block layout mapping -> padding: 96px 0; overridden here with explicit style pt: 0 */
    <section className="pt-0 pb-[96px]" id="operate">
      {/* .wrap layout mapping -> max-width: 1140px; margin: 0 auto; padding: 0 32px; */}
      <div className="mx-auto max-w-[1140px] px-8">
        
        {/* .head-row layout mapping -> display: flex; items-end; justify-between; gap: 30px; margin-bottom overridden to 34px */}
        <div className="mb-[34px] flex flex-wrap items-end justify-between gap-[30px]">
          <h2 className="font-serif text-[clamp(28px,4vw,42px)] font-normal leading-[1.12] tracking-[-0.4px] text-[var(--ink)]">
            Where we operate
          </h2>
          <p className="max-w-[42ch] font-sans text-[17px] leading-relaxed text-[var(--ink-soft)]">
            Compliance is local, even when standards travel. Regwell is built around the framework each region is actually held to.
          </p>
        </div>

        {/* .reg-intro style mapping -> max-width: 60ch; color: var(--ink-soft); margin-bottom: 46px; font-size: 18px; */}
        <p className="mb-[46px] max-w-[60ch] font-sans text-[18px] leading-relaxed text-[var(--ink-soft)]" id="compliance">
          We map your obligations to the regulations that apply where the property sits — not a generic checklist. Two regions today, with the same discipline behind each.
        </p>

        <AnimatePresence>
          {hasMounted && (
            /* .register style mapping -> border: 1.5px solid var(--ink); background: var(--cream); */
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="border-[1.5px] border-[var(--ink)] bg-[var(--cream)]"
            >
              {/* .reg-bar style mapping -> display: flex; justify-between; items-center; padding: 14px 26px; border-bottom: 1px solid var(--ink); font-family: var(--mono); font-size: 11px; letter-spacing: 2px; uppercase; color: var(--ink-soft); */}
              <div className="flex items-center justify-between border-b border-[var(--ink)] p-[14px_26px] font-mono text-[11px] uppercase tracking-[2px] text-[var(--ink-soft)]">
                <span>Register of operating regions</span>
                <span>Regwell · 2026</span>
              </div>

              {/* Entry 01 */}
              {/* .entry style mapping -> display: grid; grid-template-columns: 128px 1fr auto; gap: 30px; items-center; padding: 34px 26px; Responsive: mobile collapses down to single column stack */}
              <div className="grid grid-cols-1 items-center gap-[18px] p-[34px_26px] md:grid-cols-[128px_1fr_auto] md:gap-[30px]">
                
                {/* .stamp container style mapping -> width/height: 104px; border: 1px solid var(--ink); rounded full; flex vertical; items/justify center; position relative; */}
                <div className="relative flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full border border-[var(--ink)] before:absolute before:inset-[7px] before:rounded-full before:border-[0.5px] before:border-[var(--line)]">
                  {/* .stamp .code -> font-serif; 30px; line-height 1 */}
                  <span className="font-serif text-[30px] leading-none text-[var(--ink)]">UK</span>
                  {/* .stamp .coord -> font-mono; 8.5px; letter-spacing: .5px; color: var(--ink-soft); mt 7px */}
                  <span className="mt-[7px] font-mono text-[8.5px] tracking-[0.5px] text-[var(--ink-soft)]">52.5°N · 0.2°W</span>
                </div>

                {/* .entry .body context element typography */}
                <div>
                  {/* h3 -> font-serif; weight 400; font-size 26px; mb 6px */}
                  <h3 className="mb-[6px] font-serif text-[26px] font-normal text-[var(--ink)]">United Kingdom</h3>
                  {/* .focus -> color: var(--ink-soft); font-size: 15px; mb: 14px; */}
                  <p className="mb-[14px] font-sans text-[15px] leading-relaxed text-[var(--ink-soft)]">Supported accommodation &amp; social housing providers · headquartered in Peterborough</p>
                  {/* .maps -> font-mono; font-size: 12px; letter-spacing: .5px; color: var(--ink-soft); line-height: 1.9; */}
                  <p className="font-mono text-[12px] leading-[1.9] tracking-[0.5px] text-[var(--ink-soft)]">
                    <b className="font-medium text-[var(--ink)]">Mapped to —</b> Supported Accommodation (England) Regulations 2023 · Regulatory Reform (Fire Safety) Order 2005 · safeguarding &amp; Ofsted quality standards
                  </p>
                </div>

                {/* .status -> font-mono; font-size: 11px; letter-spacing: 1.5px; uppercase; white-space nowrap; flex layout; gap 9px */}
                <div className="flex items-center gap-[9px] whitespace-nowrap font-mono text-[11px] uppercase tracking-[1.5px] text-[var(--ink)] justify-start">
                  {/* .dot mapping -> width/height 8px; border-radius full; background: var(--camb-deep) */}
                  <span className="h-[8px] w-[8px] rounded-full bg-[var(--camb-deep)]"></span>
                  Operating
                </div>

              </div>

              {/* Entry 02 */}
              {/* .entry + .entry style mapping -> border-top: 1px solid var(--line); */}
              <div className="grid grid-cols-1 items-center gap-[18px] border-t border-[var(--line)] p-[34px_26px] md:grid-cols-[128px_1fr_auto] md:gap-[30px]">
                
                <div className="relative flex h-[104px] w-[104px] flex-col items-center justify-center rounded-full border border-[var(--ink)] before:absolute before:inset-[7px] before:rounded-full before:border-[0.5px] before:border-[var(--line)]">
                  <span className="font-serif text-[30px] leading-none text-[var(--ink)]">SA</span>
                  <span className="mt-[7px] font-mono text-[8.5px] tracking-[0.5px] text-[var(--ink-soft)]">24.7°N · 46.7°E</span>
                </div>

                <div>
                  <h3 className="mb-[6px] font-serif text-[26px] font-normal text-[var(--ink)]">Kingdom of Saudi Arabia</h3>
                  <p className="mb-[14px] font-sans text-[15px] leading-relaxed text-[var(--ink-soft)]">Housing &amp; social-care operators · aligned to national reform priorities</p>
                  <p className="font-mono text-[12px] leading-[1.9] tracking-[0.5px] text-[var(--ink-soft)]">
                    <b className="font-medium text-[var(--ink)]">Aligned to —</b> Vision 2030 social-development standards · national housing &amp; care quality frameworks · local accommodation regulation
                  </p>
                </div>

                <div className="flex items-center gap-[9px] whitespace-nowrap font-mono text-[11px] uppercase tracking-[1.5px] text-[var(--ink)] justify-start">
                  {/* .dot.soft mapping -> background: var(--camb) */}
                  <span className="h-[8px] w-[8px] rounded-full bg-[var(--camb)]"></span>
                  Expanding
                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}