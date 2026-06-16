// import Benefits from "@/components/Benefits";
// import Features from "@/components/Features";
// import Footer from "@/components/Footer";
// import Hero from "@/components/Hero";
// import Navbar from "@/components/Navbar";
// import SocialSection from "@/components/SocialSection";
// import StorySection from "@/components/StorySection";
// import VideoSection from "@/components/VideoSection";
// import Image from "next/image";

// export default function Home() {
//   return (
//     <div className="min-h-screen  ">
//       <Navbar />
//       <Hero />
//       <StorySection />
//       <VideoSection />
//       <SocialSection />
//       {/* <Features /> */}
//       {/* <Benefits /> */}
//       <Footer />
//     </div>
//   );
// }



'use client';

import { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
// import StandardsStrip from '@/components/StandardsStrip';
// import Features from '@/components/Features';
// import OperationsRegister from '@/components/OperationsRegister';
// import Provenance from '@/components/Provenance';
// import CtaBand from '@/components/CtaBand';
import Footer from '@/components/Footer';

export default function Home() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        {/* <StandardsStrip /> */}
        {/* <Features />
        <OperationsRegister />
        <Provenance />
        <CtaBand /> */}
      </main>
      <Footer />
    </>
  );
}