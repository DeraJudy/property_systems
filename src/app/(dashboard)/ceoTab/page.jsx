"use client";

import { useState } from "react";
import PageBanner from "@/components/dashboard/PageBanner";

export default function CEOTab() {
  const [otp, setOtp] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Handles the input change. As soon as they type anything, we trigger the reconstruction page.
  const handleOtpChange = (e) => {
    const value = e.target.value;
    setOtp(value);
    
    if (value.length > 0) {
      // Small delay to make the transition feel smoother and deliberate
      setTimeout(() => {
        setIsSubmitted(true);
      }, 300);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfc] relative overflow-hidden">
      <PageBanner title="CEO Tab" subtitle="Executive Control Center" category="ceo" />

      {/* Main Content Area */}
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
        
        {/* --- MODAL / OVERLAY --- */}
        {!isSubmitted ? (
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 max-w-md w-full text-center transform transition-all duration-500 scale-100 animate-in fade-in zoom-in-95">
            {/* Cute Lock Icon */}
            <div className="w-16 h-16 bg-amber-100 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
            </div>

            <h3 className="text-xl font-bold text-gray-800 mb-2">CEO Verification</h3>
            <p className="text-sm text-gray-500 mb-6">Please enter your top-secret OTP to proceed.</p>
            
            {/* OTP Input */}
            <input
              type="text"
              value={otp}
              onChange={handleOtpChange}
              placeholder="••••••"
              maxLength={6}
              className="w-full text-center text-2xl tracking-widest font-mono p-3 border-2 border-dashed border-gray-300 rounded-xl focus:outline-none focus:border-amber-400 transition-colors bg-gray-50 placeholder-gray-300"
              autoFocus
            />
          </div>
        ) : (
          /* --- UNDER RECONSTRUCTION PAGE --- */
          <div className="text-center max-w-md w-full space-y-6 p-6 animate-in fade-in zoom-in-95 duration-500">
            
            {/* Cute Animated House Building Icon */}
            <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
              {/* Pulsing background glow */}
              <div className="absolute inset-0 bg-blue-100 rounded-full animate-pulse opacity-70"></div>
              
              {/* House/Construction SVG */}
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-20 h-20 text-blue-500 relative z-10 animate-bounce [animation-duration:2s]">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
              </svg>
              
              {/* Little floating hammer/wrench tool icon for extra cuteness */}
              <div className="absolute bottom-2 right-2 bg-amber-400 text-white p-2 rounded-full shadow-md animate-spin [animation-duration:4s]">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A1.5 1.5 0 0019.42 18.83L13.58 13M11.42 15.17L11.42 8.84M11.42 15.17L4.83 18.58A1.5 1.5 0 012.7 16.42L6.12 9.83M6.12 9.83L12.46 9.83M6.12 9.83L4.83 4.17a1.5 1.5 0 011.83-1.83L12.46 3.58M12.46 9.83L18.58 6.12a1.5 1.5 0 012.13 2.13L17.13 14.67" />
                </svg>
              </div>
            </div>

            {/* Cute Status Text */}
            <div>
              <h2 className="text-2xl font-black text-gray-800 tracking-tight">Pardon our dust!</h2>
              <p className="text-gray-500 mt-2 text-sm leading-relaxed">
                The <span className="font-bold text-blue-500">CEO Tab</span> is currently under reconstruction. We're adding extra sparkle just for you!
              </p>
            </div>

            {/* Decorative progress bar */}
            <div className="w-48 bg-gray-200 h-2 rounded-full mx-auto overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-blue-500 via-blue-400 to-blue-500 bg-[length:200%_100%]"></div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}