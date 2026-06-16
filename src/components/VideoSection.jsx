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



"use client";

export default function VideoSection() {
  return (
    <section className="block" id="operate" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="head-row reveal" style={{ marginBottom: '34px' }}>
          <h2>Where we operate</h2>
          <p>Compliance is local, even when standards travel. Regwell is built around the framework each region is actually held to.</p>
        </div>
        <p className="reg-intro reveal" id="compliance">We map your obligations to the regulations that apply where the property sits — not a generic checklist. Two regions today, with the same discipline behind each.</p>

        <div className="register reveal">
          <div className="reg-bar"><span>Register of operating regions</span><span>Regwell · 2026</span></div>

          <div className="entry">
            <div className="stamp">
              <span className="code">UK</span>
              <span className="coord">52.5°N · 0.2°W</span>
            </div>
            <div className="body">
              <h3>United Kingdom</h3>
              <p className="focus">Supported accommodation &amp; social housing providers · headquartered in Peterborough</p>
              <p className="maps"><b>Mapped to —</b> Supported Accommodation (England) Regulations 2023 · Regulatory Reform (Fire Safety) Order 2005 · safeguarding &amp; Ofsted quality standards</p>
            </div>
            <div className="status"><span className="dot"></span>Operating</div>
          </div>

          <div className="entry">
            <div className="stamp">
              <span className="code">SA</span>
              <span className="coord">24.7°N · 46.7°E</span>
            </div>
            <div className="body">
              <h3>Kingdom of Saudi Arabia</h3>
              <p className="focus">Housing &amp; social-care operators · aligned to national reform priorities</p>
              <p className="maps"><b>Aligned to —</b> Vision 2030 social-development standards · national housing &amp; care quality frameworks · local accommodation regulation</p>
            </div>
            <div className="status"><span className="dot soft"></span>Expanding</div>
          </div>
        </div>
      </div>
    </section>
  );
}