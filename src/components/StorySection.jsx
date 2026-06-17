// "use client";

// import React from "react";
// import { motion } from "framer-motion";
// import { Users, Home, Shield, Heart } from "lucide-react";

// const values = [
//   { 
//     icon: Heart, 
//     title: "Purpose Led", 
//     description: "Driven by values, not just targets. Every decision centres on the wellbeing of our young people." 
//   },
//   { 
//     icon: Home, 
//     title: "Stable Homes", 
//     description: "Providing safe, warm, and welcoming accommodation across Peterborough and beyond." 
//   },
//   { 
//     icon: Users, 
//     title: "Integrated Care", 
//     description: "Combining social care, housing and development under one roof for holistic support." 
//   },
//   { 
//     icon: Shield, 
//     title: "For the Vulnerable", 
//     description: "Working tirelessly for the most vulnerable members of our society, including care leavers and asylum seekers." 
//   },
// ];

// const fadeUp = {
//   hidden: { opacity: 0, y: 30 },
//   visible: (i) => ({
//     opacity: 1, 
//     y: 0,
//     transition: { delay: i * 0.12, duration: 0.6, ease: "easeOut" },
//   }),
// };

// const StorySection = () => {
//   return (
//     <section id="story" className="py-24 md:py-32 bg-background">
//       <div className="container mx-auto px-6 md:px-12">
//         <div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-24">
          
//           {/* Image side */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             whileInView={{ opacity: 1, scale: 1 }}
//             viewport={{ once: true }}
//             transition={{ duration: 0.8 }}
//             className="relative"
//           >
//             <div className="overflow-hidden rounded-4xl border border-border bg-muted shadow-xl">
//               <img
//                 src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1776548512/property-exterior_nu4cek.jpg"
//                 alt="Kenley Group property"
//                 className="w-full h-auto object-cover aspect-4/3 transition-transform duration-700 hover:scale-105"
//                 loading="lazy"
//               />
//             </div>
            
//             {/* Theme-Aware Badge */}
//             <div className="absolute -bottom-6 -right-4 rounded-2xl bg-primary p-6 text-primary-foreground shadow-2xl md:-right-6">
//               <p className="text-3xl font-black leading-none">2023</p>
//               <p className="mt-1 text-[10px] font-bold uppercase tracking-widest opacity-70">
//                 Est. Peterborough
//               </p>
//             </div>
//           </motion.div>

//           {/* Text side */}
//           <div className="lg:pl-6">
//             <motion.div
//               initial={{ opacity: 0, y: 20 }}
//               whileInView={{ opacity: 1, y: 0 }}
//               viewport={{ once: true }}
//               transition={{ duration: 0.6 }}
//             >
//               <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">
//                 Our Story
//               </p>
//               <h2 className="mb-8 text-4xl font-black leading-[1.1] tracking-tight text-primary md:text-5xl lg:text-6xl">
//                 Welcome to <br/> Kenley Group
//               </h2>
//               <p className="mb-12 text-lg leading-relaxed text-foreground/80 md:text-xl">
//                 Founded by our Chief Executive, Abdul Khan, Kenley Group is a purpose-led 
//                 organisation driven by our values. We are an integrated Social Care, Housing 
//                 and Development Company working to provide stable homes built on love.
//               </p>
//             </motion.div>

//             <div className="grid gap-10 sm:grid-cols-2">
//               {values.map((value, i) => (
//                 <motion.div
//                   key={value.title}
//                   initial="hidden"
//                   whileInView="visible"
//                   viewport={{ once: true }}
//                   variants={fadeUp}
//                   custom={i}
//                   className="group"
//                 >
//                   <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg">
//                     <value.icon className="h-5 w-5" />
//                   </div>
//                   <h3 className="mb-2 text-base font-bold tracking-tight text-primary">
//                     {value.title}
//                   </h3>
//                   <p className="text-sm leading-relaxed text-muted-foreground">
//                     {value.description}
//                   </p>
//                 </motion.div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default StorySection;




// "use client"

// export default function StorySection() {
//   return (
//     <div className="strip">
//       <div className="wrap">
//         <span className="label">Mapped to the standards that matter</span>
//         <ul>
//           <li>Supported Accommodation (England) Regulations 2023</li>
//           <li>Fire safety order 2005</li>
//           <li>Safeguarding &amp; housing standards</li>
//           <li>Vision 2030 social development</li>
//         </ul>
//       </div>
//     </div>
//   );
// }




"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function StorySection() {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    <div className="border-t border-b border-[var(--line)] bg-[var(--cream-2)]">
      <div className="mx-auto flex max-w-[1140px] flex-wrap items-center gap-[38px] px-8 py-[22px]">
        
        {/* String pulled to a single unbroken line to bypass \r\n variations */}
        <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-[2px] text-[var(--ink-soft)]">
          Mapped to the standards that matter
        </span>

        <AnimatePresence>
          {hasMounted && (
            <motion.ul 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="m-0 flex flex-wrap gap-[30px] list-none p-0"
            >
              <li className="text-[14px] text-[var(--ink-soft)]">
                Supported Accommodation (England) Regulations 2023
              </li>
              <li className="text-[14px] text-[var(--ink-soft)]">
                Fire safety order 2005
              </li>
              <li className="text-[14px] text-[var(--ink-soft)]">
                Safeguarding &amp; housing standards
              </li>
              <li className="text-[14px] text-[var(--ink-soft)]">
                Vision 2030 social development
              </li>
            </motion.ul>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}