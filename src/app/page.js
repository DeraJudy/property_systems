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



// 'use client';

// import { useEffect } from 'react';
// import Navbar from '@/components/Navbar';
// import Hero from '@/components/Hero';
// import SocialSection from "@/components/SocialSection";
// import StorySection from "@/components/StorySection";
// import VideoSection from "@/components/VideoSection";
// import Features from "@/components/Features";
// import CtaBand from '@/components/CtaBand';
// import Footer from '@/components/Footer';

// export default function Home() {
//   useEffect(() => {
//     const observer = new IntersectionObserver(
//       (entries) => {
//         entries.forEach((entry) => {
//           if (entry.isIntersecting) {
//             entry.target.classList.add('in');
//             observer.unobserve(entry.target);
//           }
//         });
//       },
//       { threshold: 0.14 }
//     );

//     document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

//     return () => observer.disconnect();
//   }, []);

//   return (
//     <>
//       <Navbar />
//       <main>
//         <Hero />
//         <StorySection />
//         <Features />
//         <VideoSection />
//         <SocialSection />
//         <CtaBand /> 
//       </main>
//       <Footer />
//     </>
//   );
// }




'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Libre_Baskerville, Instrument_Sans, Spline_Sans_Mono } from 'next/font/google';
import { supabase } from "@/lib/supabase";

const libreBaskerville = Libre_Baskerville({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--serif',
  style: ['normal', 'italic'],
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--sans',
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--mono',
});

const styles = `
  :root {
    color-scheme: dark;
    --cream: #F4EFE0; 
    --cream-soft: rgba(244,239,224,.9); 
    --cream-mute: rgba(244,239,224,.6);
    --pale: #A3C1AD; 
    --line: rgba(244,239,224,.18);
    --serif: var(--serif), Georgia, serif; 
    --sans: var(--sans), system-ui, sans-serif; 
    --mono: var(--mono), monospace;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { background: #000; color: var(--cream); font-family: var(--sans); -webkit-font-smoothing: antialiased; }
  .bg { position: fixed; inset: 0; z-index: 0; background: #000; }
  #field { position: fixed; inset: 0; z-index: 1; pointer-events: none; }
  .content { position: relative; z-index: 2; }
  a { text-decoration: none; color: inherit; }
  .wrap { max-width: 660px; margin: 0 auto; padding: 0 34px; }

  nav { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; justify-content: space-between; padding: 26px 42px; background: rgba(0,0,0,.6); backdrop-filter: blur(6px); }
  nav .wm { font-family: var(--serif); font-size: 22px; letter-spacing: .3px; color: var(--cream); }
  nav .wm .w { color: var(--cream-mute); }
  nav .login { font-family: var(--mono); font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--cream-soft); border-bottom: 1px solid var(--line); padding-bottom: 3px; cursor: pointer; transition: color .18s, border-color .18s; }
  nav .login:hover { color: var(--cream); border-color: var(--cream); }

  .hero { min-height: 88vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 60px 34px; }
  .hero .eyebrow { font-family: var(--mono); font-size: 12px; letter-spacing: 5px; text-transform: uppercase; color: var(--cream-mute); margin-bottom: 36px; }
  .hero h1 { font-family: var(--serif); font-weight: 400; font-size: clamp(32px, 5.6vw, 58px); line-height: 1.2; letter-spacing: -.4px; max-width: 15ch; color: var(--cream); }
  .hero h1 em { font-style: italic; color: var(--cream); }
  .scroll { font-family: var(--mono); font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: var(--cream-mute); margin-top: 64px; }

  .mv { padding: 9vh 0; border-top: 1px solid var(--line); }
  .mv .label { font-family: var(--mono); font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: var(--cream-mute); margin-bottom: 24px; }
  .mv h2 { font-family: var(--serif); font-weight: 400; font-size: clamp(22px, 3.3vw, 30px); line-height: 1.4; letter-spacing: -.2px; color: var(--cream); max-width: 30ch; }
  .mv p { margin-top: 18px; font-size: 17px; line-height: 1.75; color: var(--cream-soft); max-width: 54ch; }

  .principles { display: flex; flex-direction: column; }
  .pr { font-family: var(--serif); font-size: clamp(20px, 2.8vw, 26px); line-height: 1.3; color: var(--cream); padding: 22px 0; border-top: 1px solid var(--line); }
  .pr:first-child { border-top: none; padding-top: 6px; }
  .pr span { font-family: var(--mono); font-size: 12px; color: var(--cream-mute); margin-right: 16px; letter-spacing: 1px; }

  .close { text-align: center; padding: 16vh 34px 12vh; border-top: 1px solid var(--line); }
  .close h2 { font-family: var(--serif); font-weight: 400; font-size: clamp(26px, 4vw, 40px); line-height: 1.25; letter-spacing: -.3px; max-width: 20ch; margin: 0 auto 40px; color: var(--cream); }
  .close .btn { display: inline-block; font-family: var(--sans); font-size: 15px; padding: 13px 30px; border-radius: 3px; border: 1px solid var(--cream); color: var(--cream); transition: .18s; }
  .close .btn:hover { background: var(--cream); color: #000; }

  footer { padding: 28px 42px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; border-top: 1px solid var(--line); font-family: var(--mono); font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; color: var(--cream-mute); }
  footer a:hover { color: var(--cream); }

  .reveal { opacity: 0; transform: translateY(16px); transition: opacity .8s, transform .8s; }
  .reveal.in { opacity: 1; transform: none; }
  a:focus-visible, .btn:focus-visible { outline: 2px solid var(--cream-soft); outline-offset: 3px; }
  
  @media (max-width: 560px) { 
    nav { padding: 22px 26px; } 
    footer { justify-content: center; text-align: center; } 
  }
  @media (prefers-reduced-motion: reduce) {
    .reveal { opacity: 1; transform: none; transition: none; }
  }
`;

export default function HomePage() {
  const canvasRef = useRef(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Handle Auth State
  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Handle Canvas Graphics & Observers
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    
    const ctx = cv.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const CREAM = '244,239,224';
    const PALE = '163,193,173';
    
    let W, H, dpr, cx, cy, R, raf;
    let orbits = [];

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = window.innerWidth * dpr;
      H = cv.height = window.innerHeight * dpr;
      cv.style.width = window.innerWidth + 'px';
      cv.style.height = window.innerHeight + 'px';
      cx = W * 0.5;
      cy = H * 0.42;
      R = Math.min(W, H) * 0.30;
      orbits = [
        { tilt: 0, ry: 0.34, spin: 0.00006, esp: 0.00040, eph: 0 },
        { tilt: Math.PI / 3, ry: 0.34, spin: -0.00005, esp: 0.00036, eph: 2.3 },
        { tilt: -Math.PI / 3, ry: 0.34, spin: 0.00004, esp: 0.00046, eph: 4.2 }
      ];
    }

    function ellipse(rx, ry, rot, a) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, 7);
      ctx.strokeStyle = `rgba(${CREAM},${a})`;
      ctx.lineWidth = 1 * dpr;
      ctx.stroke();
      ctx.restore();
    }

    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      for (const o of orbits) {
        const rot = o.tilt + (reduce ? 0 : t * o.spin);
        ellipse(R, R * o.ry, rot, 0.08);
        const a = o.eph + (reduce ? 0 : t * o.esp);
        const ex = R * Math.cos(a);
        const ey = R * o.ry * Math.sin(a);
        
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2 * dpr, 0, 7);
        ctx.fillStyle = `rgba(${PALE},0.6)`;
        ctx.fill();
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, 2.6 * dpr, 0, 7);
      ctx.fillStyle = `rgba(${CREAM},0.4)`;
      ctx.fill();
      
      if (!reduce) raf = requestAnimationFrame(frame);
    }

    size();
    frame(0);

    const handleResize = () => {
      cancelAnimationFrame(raf);
      size();
      frame(0);
    };

    window.addEventListener('resize', handleResize);

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.16 }
    );

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((el) => obs.observe(el));

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, []);

  return (
    <div className={`${libreBaskerville.variable} ${instrumentSans.variable} ${splineSansMono.variable} app-container`}>
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <div className="bg"></div>
      <canvas id="field" ref={canvasRef}></canvas>

      <div className="content">
        <nav>
          <Link href="/" className="wm">
            Reg<span className="w">well</span>
          </Link>
          
          {/* Prevent text layout shift layout popups by guarding with loading check */}
          {!loading && (
            user ? (
              <Link href="/dashboard" className="login">Dashboard</Link>
            ) : (
              <Link href="/login" className="login">Log in</Link>
            )
          )}
        </nav>

        <header className="hero">
          <p className="eyebrow">About</p>
          <h1>We build software for the <em>regulated</em> frontier.</h1>
          <p className="scroll">Scroll ↓</p>
        </header>

        <main className="wrap">
          <section className="mv reveal">
            <p className="label">Origin</p>
            <h2>Regwell began in Cambridge, out of research into how regulated systems can work better.</h2>
            <p>It started with a simple frustration: for the organisations carrying the most regulatory weight, the tools for staying compliant were always an afterthought — never the point.</p>
          </section>

          <section className="mv reveal">
            <p className="label">What we build</p>
            <h2>SaaS for companies that are ambitious and accountable at once.</h2>
            <p>The ones who have to move fast and stay within the rules while they do it. We treat regulation as a foundation to build on, not an obstacle to route around — and we build the software that makes that possible.</p>
          </section>

          <section className="mv reveal">
            <p className="label">How we work</p>
            <div className="principles">
              <div className="pr"><span>i</span>Evidence over guesswork.</div>
              <div className="pr"><span>ii</span>Clarity over noise.</div>
              <div className="pr"><span>iii</span>Built for the people who carry the weight.</div>
            </div>
          </section>
        </main>

        <section className="close reveal">
          <h2>Regulation, made something you can build on.</h2>
          {/* Action button tracks authenticated link route state seamlessly too */}
          {!loading && (
            <Link href={user ? "/dashboard" : "/login"} className="btn">
              {user ? "Go to Dashboard" : "Get in touch"}
            </Link>
          )}
        </section>

        <footer>
          <span>© 2026 Regwell</span>
          <span>Cambridge · United Kingdom</span>
          <a href="mailto:hello@regwell.co.uk">hello@regwell.co.uk</a>
        </footer>
      </div>
    </div>
  );
}