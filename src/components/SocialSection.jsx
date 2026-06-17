// "use client";

// import React, { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import { Facebook, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";

// const socials = [
//   { icon: Facebook, label: "Facebook", url: "https://www.facebook.com/kenleygroup", handle: "@kenleygroup" },
//   { icon: Instagram, label: "Instagram", url: "https://www.instagram.com/kenleygroup", handle: "@kenleygroup" },
//   { icon: Linkedin, label: "LinkedIn", url: "https://www.linkedin.com/company/kenley-group/", handle: "Kenley Group" },
// ];

// const TikTokIcon = () => (
//   <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
//     <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.49a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.72a8.2 8.2 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.15z" />
//   </svg>
// );

// const SocialSection = () => {
//   const [mounted, setMounted] = useState(false);

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   if (!mounted) return null;

//   return (
//     <section id="connect" className="bg-primary py-24 md:py-32">
//       <div className="container mx-auto px-6 md:px-12">
        
//         {/* Section Header */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           viewport={{ once: true }}
//           transition={{ duration: 0.6 }}
//           className="mb-20 text-center"
//         >
//           <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-primary-foreground/50">
//             Stay Connected
//           </p>
//           <h2 className="mb-6 text-4xl font-black tracking-tight text-primary-foreground md:text-5xl lg:text-6xl">
//             Follow Our Journey
//           </h2>
//           <p className="mx-auto max-w-xl text-lg text-primary-foreground/70 leading-relaxed">
//             Join our community across social media and stay updated on our latest work and impact.
//           </p>
//         </motion.div>

//         {/* Social Grid */}
//         <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
//           {socials.map((social, i) => (
//             <motion.a
//               key={social.label}
//               href={social.url}
//               target="_blank"
//               rel="noopener noreferrer"
//               initial={{ opacity: 0, y: 20 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               viewport={{ once: true }}
//               transition={{ delay: i * 0.1, duration: 0.5 }}
//               className="group flex flex-col items-center gap-6 rounded-2xl border border-primary-foreground/10 
//               bg-primary-foreground/5 p-10 transition-all duration-300 hover:bg-primary-foreground/10 hover:-translate-y-1"
//             >
//               <social.icon className="h-8 w-8 text-primary-foreground transition-transform group-hover:scale-110" />
//               <div className="text-center">
//                 <span className="block text-sm font-bold uppercase tracking-widest text-primary-foreground">{social.label}</span>
//                 <span className="mt-1 text-[10px] font-medium text-primary-foreground/40">{social.handle}</span>
//               </div>
//             </motion.a>
//           ))}
          
//           <motion.a
//             href="https://www.tiktok.com/@kenleygroup"
//             target="_blank"
//             rel="noopener noreferrer"
//             initial={{ opacity: 0, y: 20 }}
//             whileInView={{ opacity: 1, y: 0 }}
//             viewport={{ once: true }}
//             transition={{ delay: 0.3, duration: 0.5 }}
//             className="group flex flex-col items-center gap-6 rounded-2xl border border-primary-foreground/10 bg-primary-foreground/5 p-10 transition-all duration-300 hover:bg-primary-foreground/10 hover:-translate-y-1"
//           >
//             <div className="h-8 w-8 flex items-center justify-center text-primary-foreground transition-transform group-hover:scale-110">
//               <TikTokIcon />
//             </div>
//             <div className="text-center">
//               <span className="block text-sm font-bold uppercase tracking-widest text-primary-foreground">TikTok</span>
//               <span className="mt-1 text-[10px] font-medium text-primary-foreground/40">@kenleygroup</span>
//             </div>
//           </motion.a>
//         </div>

//         {/* Contact Info Block */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           whileInView={{ opacity: 1, y: 0 }}
//           viewport={{ once: true }}
//           transition={{ duration: 0.6, delay: 0.2 }}
//           className="mx-auto mt-24 max-w-5xl rounded-4xl border border-primary-foreground/10 bg-primary-foreground/5 p-10 md:p-16"
//         >
//           <h3 className="mb-12 text-center text-2xl font-black tracking-tight text-primary-foreground">Get in Touch</h3>
//           <div className="grid gap-10 sm:grid-cols-3">
//             <a href="mailto:abdul@kenleygroup.co.uk" className="flex flex-col items-center gap-4 text-center group">
//               <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-foreground/5 group-hover:bg-primary-foreground/10 transition-colors">
//                 <Mail className="h-5 w-5 text-primary-foreground/60 group-hover:text-primary-foreground" />
//               </div>
//               <span className="text-sm font-bold text-primary-foreground/80 group-hover:text-primary-foreground transition-colors break-all">
//                 abdul@kenleygroup.co.uk
//               </span>
//             </a>
//             <a href="tel:+441733567888" className="flex flex-col items-center gap-4 text-center group">
//               <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-foreground/5 group-hover:bg-primary-foreground/10 transition-colors">
//                 <Phone className="h-5 w-5 text-primary-foreground/60 group-hover:text-primary-foreground" />
//               </div>
//               <span className="text-sm font-bold text-primary-foreground/80 group-hover:text-primary-foreground transition-colors">
//                 01733 567888
//               </span>
//             </a>
//             <div className="flex flex-col items-center gap-4 text-center">
//               <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-foreground/5">
//                 <MapPin className="h-5 w-5 text-primary-foreground/60" />
//               </div>
//               <span className="text-sm font-bold text-primary-foreground/80">
//                 217-219 St Pauls Road, PE1 3EH
//               </span>
//             </div>
//           </div>
//         </motion.div>
//       </div>
//     </section>
//   );
// };

// export default SocialSection;


// "use client";


// export default function Provenance() {
//   return (
//     <section className="prov">
//       <div className="wrap">
//         <div className="reveal">
//           <p className="eyebrow">Provenance</p>
//           <h2>Built on Cambridge research, not guesswork.</h2>
//           <p>Regwell grew out of original research into housing and accommodation pathways — the same evidence base now built into how the platform tracks, evidences and protects compliance.</p>
//           <p>Founded and led by a Cambridge graduate, with frontline experience running regulated accommodation. We build the tool we wished we had on inspection day.</p>
//           <p className="credit">Founded by a Cambridge graduate · MSt, University of Cambridge</p>
//         </div>
//         <div className="prov-visual ph reveal">
//           <i>Your image</i>
//           <span>Drop in your own photo — team, workspace, or a property you support</span>
//         </div>
//       </div>
//     </section>
//   );
// }


"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function SocialSection() {
  const [hasMounted, setHasMounted] = useState(false);

  // Eliminate client/server structural string splits during first hydration cycle
  useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    /* .prov layout mapping -> border-top: 1px solid var(--line); background: var(--cream-2); */
    <section className="border-t border-[var(--line)] bg-[var(--cream-2)]">
      
      {/* .prov .wrap mapping -> display: grid; grid-template-columns: .96fr 1.04fr; gap: 58px; align-items: center; padding: 88px 32px; responsive max-width reset at 820px viewport */}
      <div className="mx-auto grid max-w-[1140px] grid-cols-1 items-center gap-[32px] px-[32px] py-[88px] lg:grid-cols-[0.96fr_1.04fr] lg:gap-[58px]">
        
        <AnimatePresence>
          {hasMounted && (
            <motion.div 
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              {/* .eyebrow typography mapping -> font-family: var(--mono); font-size: 12px; letter-spacing: 3px; uppercase; color: var(--camb-deep); mb: 22px */}
              <p className="mb-[22px] font-mono text-[12px] uppercase tracking-[3px] text-[var(--camb-deep)]">
                Provenance
              </p>
              
              {/* h2 typography mapping -> font-family: var(--serif); font-weight: 400; font-size: clamp(26px, 3.4vw, 38px); line-height: 1.16; letter-spacing: -.3px; mb: 20px; max-width: 17ch; */}
              <h2 className="mb-[20px] max-w-[17ch] font-serif text-[clamp(26px,3.4vw,38px)] font-normal leading-[1.16] tracking-[-0.3px] text-[var(--ink)]">
                Built on Cambridge research, not guesswork.
              </h2>
              
              {/* p typography mapping -> color: var(--ink-soft); font-size: 17px; max-width: 48ch; mb: 16px; */}
              <p className="mb-[16px] max-w-[48ch] font-sans text-[17px] leading-relaxed text-[var(--ink-soft)]">
                Regwell grew out of original research into housing and accommodation pathways — the same evidence base now built into how the platform tracks, evidences and protects compliance.
              </p>
              
              <p className="mb-[16px] max-w-[48ch] font-sans text-[17px] leading-relaxed text-[var(--ink-soft)]">
                Founded and led by a Cambridge graduate, with frontline experience running regulated accommodation. We build the tool we wished we had on inspection day.
              </p>
              
              {/* .prov .credit typography mapping -> font-family: var(--mono); font-size: 12px; letter-spacing: 1.5px; uppercase; color: var(--camb-deep); mt: 10px; border-top: 1px solid var(--line); pt: 18px; */}
              <p className="mt-[10px] border-t border-[var(--line)] pt-[18px] font-mono text-[12px] uppercase tracking-[1.5px] text-[var(--camb-deep)]">
                Founded by a Cambridge graduate · MSt, University of Cambridge
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {hasMounted && (
            /* .prov-visual & .ph custom mapping -> aspect-ratio: 5/4; border: 1px dashed #C8C0A8; background: var(--cream-2); items/justify center; text align center; color ink soft; gap 7px; padding 24px */
            <motion.div 
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
              className="flex aspect-[5/4] flex-col items-center justify-center gap-[7px] border border-dashed border-[#C8C0A8] bg-[var(--cream-2)] p-[24px] text-center text-[var(--ink-soft)]"
            >
              {/* .ph i typography mapping -> font-family: var(--mono); font-size: 11px; letter-spacing: 2px; uppercase; font-style: normal; */}
              <i className="font-mono text-[11px] uppercase tracking-[2px] not-italic">
                Your image
              </i>
              
              {/* .ph span typography mapping -> font-size: 13px; max-width: 26ch; line-height: 1.5; */}
              <span className="max-w-[26ch] font-sans text-[13px] leading-[1.5]">
                Drop in your own photo — team, workspace, or a property you support
              </span>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}