'use client';

import React, { useState } from 'react';

export default function LandingPage() {
  // 'landing', 'login', or 'register'
  const [view, setView] = useState('landing');

  return (
    <div className="min-h-screen bg-[#0D1310] text-[#F5F2EB] font-sans overflow-x-hidden selection:bg-[#2D5A43] selection:text-[#F5F2EB]">
      
      {/* Navigation Bar */}
      <nav className="flex justify-between items-center px-6 py-4 md:px-12 border-b border-[#1A2621]/50 backdrop-blur-md sticky top-0 z-50 bg-[#0D1310]/80">
        <div className="text-xl font-semibold tracking-wide cursor-pointer flex items-center gap-2" onClick={() => setView('landing')}>
          <span className="h-3 w-3 rounded-full bg-[#2E6F40] animate-pulse"></span>
          Service<span className="text-[#2E6F40]">Hub</span>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setView('login')} 
            className="text-sm font-medium hover:text-[#2E6F40] transition-colors duration-300 px-3 py-2"
          >
            Sign In
          </button>
          <button 
            onClick={() => setView('register')} 
            className="text-sm font-medium bg-[#2E6F40] hover:bg-[#235330] text-[#F5F2EB] px-4 py-2 rounded-lg transition-all duration-300 transform hover:-translate-y-0.5 shadow-md shadow-[#2E6F40]/10"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Main Content Area with Fade-in Animation */}
      <main className="transition-all duration-500 ease-in-out">
        {view === 'landing' && (
          <div className="animate-fadeIn max-w-6xl mx-auto px-6 py-16 md:py-28 grid md:grid-cols-2 gap-12 items-center">
            
            {/* Left Column: Hero Text */}
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-[#16221C] px-3 py-1.5 rounded-full border border-[#2E6F40]/30 text-xs text-[#9CB3A8] animate-bounce-slow">
                <span>✨</span> Ready to elevate your workflow?
              </div>
              <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight text-[#F5F2EB] leading-tight">
                Seamless management for <span className="text-[#2E6F40] italic">your</span> daily operations.
              </h1>
              <p className="text-[#9CB3A8] text-base md:text-lg max-w-lg leading-relaxed">
                Welcome to a space designed specifically for our service users. Track, manage, and optimize your account with intuitive tools tailored just for you.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <button 
                  onClick={() => setView('register')}
                  className="bg-[#2E6F40] hover:bg-[#235330] text-[#F5F2EB] px-8 py-3.5 rounded-xl font-medium transition-all duration-300 shadow-xl shadow-[#2E6F40]/20 transform hover:-translate-y-1"
                >
                  Create Free Account
                </button>
                <button 
                  onClick={() => setView('login')}
                  className="border border-[#2E6F40]/40 hover:border-[#2E6F40] hover:bg-[#16221C]/50 px-8 py-3.5 rounded-xl font-medium transition-all duration-300"
                >
                  Access Portal
                </button>
              </div>
            </div>

            {/* Right Column: Animated Visual Feature */}
            <div className="relative flex justify-center items-center lg:mt-0 mt-8">
              <div className="absolute w-72 h-72 bg-[#2E6F40]/10 rounded-full filter blur-3xl animate-pulse"></div>
              <div className="relative bg-[#131B17] border border-[#1A2621] p-8 rounded-2xl shadow-2xl w-full max-w-md transform hover:scale-[1.02] transition-transform duration-500 group">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-500/40"></span>
                    <span className="w-3 h-3 rounded-full bg-yellow-500/40"></span>
                    <span className="w-3 h-3 rounded-full bg-green-500/40"></span>
                  </div>
                  <span className="text-xs text-[#6B8276]">Live Status</span>
                </div>
                <div className="space-y-4">
                  <div className="h-12 bg-[#1A2621] rounded-xl p-3 flex items-center justify-between border border-transparent group-hover:border-[#2E6F40]/20 transition-all duration-300">
                    <div className="w-1/3 h-3 bg-[#2E6F40]/40 rounded"></div>
                    <div className="w-8 h-4 bg-[#2E6F40]/60 rounded-full"></div>
                  </div>
                  <div className="h-24 bg-[#1A2621]/60 rounded-xl p-4 flex flex-col justify-between">
                    <div className="w-2/3 h-3 bg-[#6B8276]/30 rounded"></div>
                    <div className="w-1/2 h-3 bg-[#6B8276]/20 rounded"></div>
                    <div className="w-full h-2 bg-[#2E6F40] rounded-full overflow-hidden">
                      <div className="w-3/4 h-full bg-[#46A361] animate-pulse"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Login Page */}
        {view === 'login' && (
          <div className="animate-slideUp max-w-md mx-auto px-6 py-16">
            <div className="bg-[#131B17] border border-[#1A2621] p-8 rounded-2xl shadow-2xl">
              <h2 className="text-3xl font-serif font-bold mb-2">Welcome Back</h2>
              <p className="text-[#9CB3A8] text-sm mb-6">Sign in to access your dashboard</p>
              
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6B8276] mb-1.5">Email Address</label>
                  <input type="email" placeholder="you@example.com" className="w-full bg-[#0D1310] border border-[#1A2621] focus:border-[#2E6F40] focus:ring-1 focus:ring-[#2E6F40] rounded-xl px-4 py-3 text-[#F5F2EB] outline-none transition-all duration-200" />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6B8276] mb-1.5">Password</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-[#0D1310] border border-[#1A2621] focus:border-[#2E6F40] focus:ring-1 focus:ring-[#2E6F40] rounded-xl px-4 py-3 text-[#F5F2EB] outline-none transition-all duration-200" />
                </div>
                <div className="text-right">
                  <a href="#" className="text-xs text-[#2E6F40] hover:underline">Forgot password?</a>
                </div>
                <button type="submit" className="w-full bg-[#2E6F40] hover:bg-[#235330] text-[#F5F2EB] py-3.5 rounded-xl font-medium transition-colors duration-300 mt-2">
                  Sign In
                </button>
              </form>
              
              <div className="mt-6 text-center text-sm text-[#9CB3A8]">
                Don't have an account?{' '}
                <button onClick={() => setView('register')} className="text-[#2E6F40] hover:underline font-medium">Create one</button>
              </div>
            </div>
          </div>
        )}

        {/* Register Page */}
        {view === 'register' && (
          <div className="animate-slideUp max-w-md mx-auto px-6 py-16">
            <div className="bg-[#131B17] border border-[#1A2621] p-8 rounded-2xl shadow-2xl">
              <h2 className="text-3xl font-serif font-bold mb-2">Get Started</h2>
              <p className="text-[#9CB3A8] text-sm mb-6">Create your profile to access our services</p>
              
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6B8276] mb-1.5">Full Name</label>
                  <input type="text" placeholder="John Doe" className="w-full bg-[#0D1310] border border-[#1A2621] focus:border-[#2E6F40] focus:ring-1 focus:ring-[#2E6F40] rounded-xl px-4 py-3 text-[#F5F2EB] outline-none transition-all duration-200" />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6B8276] mb-1.5">Email Address</label>
                  <input type="email" placeholder="you@example.com" className="w-full bg-[#0D1310] border border-[#1A2621] focus:border-[#2E6F40] focus:ring-1 focus:ring-[#2E6F40] rounded-xl px-4 py-3 text-[#F5F2EB] outline-none transition-all duration-200" />
                </div>
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-[#6B8276] mb-1.5">Password</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-[#0D1310] border border-[#1A2621] focus:border-[#2E6F40] focus:ring-1 focus:ring-[#2E6F40] rounded-xl px-4 py-3 text-[#F5F2EB] outline-none transition-all duration-200" />
                </div>
                <button type="submit" className="w-full bg-[#2E6F40] hover:bg-[#235330] text-[#F5F2EB] py-3.5 rounded-xl font-medium transition-colors duration-300 mt-4">
                  Create Account
                </button>
              </form>
              
              <div className="mt-6 text-center text-sm text-[#9CB3A8]">
                Already have an account?{' '}
                <button onClick={() => setView('login')} className="text-[#2E6F40] hover:underline font-medium">Log in</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}