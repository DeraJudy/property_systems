"use client";

import { useState, useEffect } from "react";
import PageBanner from "@/components/dashboard/PageBanner";

export default function CEOTab() {
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState("input"); // "input" | "loading" | "complete"
  const [progress, setProgress] = useState(0);

  // Handle Form Submission
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!otp.trim()) return;

    setStatus("loading");
    setProgress(0);
  };

  // 30-seconds animated loading bar logic
  useEffect(() => {
    let timer;
    if (status === "loading") {
      const totalTime = 3000; // Total loading time in milliseconds (30 seconds)
      const intervalTime = 100; // Update frequently for a butter-smooth progress transition
      const increment = 100 / (totalTime / intervalTime);

      timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);
            setStatus("complete");
            return 100;
          }
          return prev + increment;
        });
      }, intervalTime);
    }

    return () => clearInterval(timer);
  }, [status]);

  return (
    <div className="min-h-screen bg-[#fcfcfc] relative overflow-hidden">
      <PageBanner title="CEO Tab" subtitle="Executive Control Center" category="ceo" />

      {/* Main Content Area */}
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
        
        {/* --- PHASE 1: OTP INPUT & ENTER BUTTON --- */}
        {status === "input" && (
          <form 
            onSubmit={handleSubmit}
            className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-md w-full text-center transform transition-all duration-500 scale-100 animate-in fade-in zoom-in-95"
          >
            {/* Cute Lock Icon */}
            <div className="w-16 h-16 bg-amber-100 text-black rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-2">CEO Verification</h3>
            <p className="text-sm text-gray-500 mb-6">Please enter your top-secret OTP to initialize system access.</p>
            
            <div className="space-y-4">
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="•••••"
                maxLength={6}
                className="w-full text-center text-2xl tracking-widest font-mono p-3 border-2 
                border-dashed border-gray-300 rounded-xl focus:outline-none 
                focus:border-black transition-colors bg-gray-50 placeholder-gray-300"
                autoFocus
              />

              {/* Enter Button */}
              <button
                type="submit"
                disabled={!otp.trim()}
                className="w-full bg-linear-to-r from-black/40 to-black hover:from-black/40 
                hover:to-black text-white font-bold py-3 px-6 rounded-xl shadow-md 
                transform active:scale-95 transition-all disabled:opacity-50 
                disabled:pointer-events-none tracking-wide text-sm flex items-center justify-center 
                gap-2 group"
              >
                Enter 
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 transform group-hover:translate-x-1 transition-transform">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </button>
            </div>
          </form>
        )}

        {/* --- PHASE 2: 30-SECOND LOADING SCREEN --- */}
        {status === "loading" && (
          <div className="text-center max-w-md w-full space-y-6 p-6 animate-in fade-in zoom-in-95 duration-500">
            <div className="text-4xl animate-spin inline-block rounded-full border-4 
            border-t-black border-black/40 w-12 h-12 mb-2"></div>
            
            <div>
              <h3 className="text-xl font-bold text-gray-800">Verifying security clearances...</h3>
              <p className="text-sm text-gray-500 mt-1">Sifting through digital dust bunnies. Please hold tight.</p>
            </div>

            {/* Dynamic Loading Bar */}
            <div className="space-y-2">
              <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="bg-linear-to-r from-black/40 to-black h-full rounded-full transition-all duration-100 ease-linear"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <p className="text-xs font-mono text-gray-400 text-right">{Math.round(progress)}% calculated</p>
            </div>
          </div>
        )}

        {/* --- PHASE 3: RECONSTRUCTION WITH NEW ANIMATED TOOL LOOP --- */}
        {status === "complete" && (
          <div className="text-center max-w-md w-full space-y-6 p-6 animate-in fade-in zoom-in-95 duration-500">
            
            {/* Animated Tool Loop Image Container */}
            <div className="relative w-40 h-40 mx-auto flex items-center justify-center bg-amber-50 rounded-full p-4 shadow-sm group">
              <img 
                src="https://res.cloudinary.com/dcfl8iot4/image/upload/v1779987286/wired-flat-409-tool-loop-oscillate_pfqehq.gif" 
                alt="Animated Tool Loop"
                className="w-28 h-28 object-contain" // removed animate-bounce as the gif itself is animated
              />
            </div>

            {/* Funny Status Text */}
            <div>
              <h2 className="text-2xl font-black text-gray-800 tracking-tight">
                Whoops! We are under construction
              </h2>
              <p className="text-gray-500 mt-3 text-sm leading-relaxed">
                The <span className="font-bold text-black">CEO Tab</span> is currently under reconstruction. 
                Our pixel-digging crew hit a pipeline of pure imagination, so we're adding extra sparkle just for you!
              </p>
            </div>

            {/* Decorative construction stripe divider */}
            <div className="w-48 h-2 bg-black/80 rounded-full mx-auto overflow-hidden opacity-70">
              <div className="bg-black h-full w-1/2 rounded-full animate-pulse mx-auto"></div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}