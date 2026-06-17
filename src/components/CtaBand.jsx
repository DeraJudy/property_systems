// "use client"

// export default function CtaBand() {
//   return (
//     <section className="cta-band" id="demo">
//       <div className="wrap">
//         <h2>Be ready for the inspection you haven't been told about yet.</h2>
//         <p>See Regwell against your own properties. A short, practical walkthrough — no slides, just your compliance, made visible.</p>
//         <a href="mailto:hello@regwell.io" className="btn">Request a demo</a>
//       </div>
//     </section>
//   );
// }


"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function CtaBand() {
  const [hasMounted, setHasMounted] = useState(false);

  // Sync state mounting pass to prevent client vs server markup layout mismatches
  useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    /* .cta-band mapping -> background: var(--ink); color: var(--cream); */
    <section className="bg-[var(--ink)] text-[var(--cream)]" id="demo">
      
      {/* .cta-band .wrap mapping -> padding: 88px 32px; max-width: 1140px; margin: 0 auto; text-align: center; */}
      <div className="mx-auto max-w-[1140px] px-8 py-[88px] text-center">
        
        <AnimatePresence>
          {hasMounted && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            >
              {/* h2 typography mapping -> font-family: var(--serif); font-weight: 400; font-size: clamp(30px, 4.5vw, 48px); line-height: 1.12; letter-spacing: -.4px; max-width: 20ch; margin: 0 auto 22px; */}
              <h2 className="mx-auto mb-[22px] max-w-[20ch] font-serif text-[clamp(30px,4.5vw,48px)] font-normal leading-[1.12] tracking-[-0.4px] text-[var(--cream)]">
                Be ready for the inspection you haven't been told about yet.
              </h2>
              
              {/* p typography mapping -> color: #C9C3B2; max-width: 46ch; margin: 0 auto 36px; font-size: 18px; */}
              <p className="mx-auto mb-[36px] max-w-[46ch] font-sans text-[18px] leading-relaxed text-[#C9C3B2]">
                See Regwell against your own properties. A short, practical walkthrough — no slides, just your compliance, made visible.
              </p>
              
              {/* .cta-band .btn custom override mapping -> background: var(--cream); color: var(--ink); border-color: var(--cream); hover states match original transitions */}
              <a 
                href="mailto:support@kenleygroup.co.uk" 
                className="inline-block cursor-pointer rounded-[2px] border border-[var(--cream)] bg-[var(--cream)] px-[22px] py-[11px] font-sans text-[15px] text-[var(--ink)] transition-all duration-200 hover:bg-transparent hover:text-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--camb-deep)]"
              >
                Request a demo
              </a>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
}