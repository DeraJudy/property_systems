'use client';

import React, { useState } from 'react';

export default function WelcomePortal() {
  // 'landing', 'login', or 'register'
  const [view, setView] = useState('landing');

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-[#FDFBF7] font-sans selection:bg-[#EFEADF] selection:text-[#0D0D0D]">
      
      {/* Top Navigation */}
      <nav className="flex justify-between items-center px-6 py-5 md:px-12 border-b border-[#262626] backdrop-blur-md sticky top-0 z-50 bg-[#0D0D0D]/90">
        <div className="text-lg font-serif font-bold tracking-wide cursor-pointer flex items-center gap-2" onClick={() => setView('landing')}>
          <span className="h-2 w-2 rounded-full bg-[#EFEADF] animate-pulse"></span>
          My<span className="text-[#EFEADF] font-normal italic">Regwell</span>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setView('login')} 
            className="text-xs md:text-sm font-medium hover:text-[#EFEADF]/80 transition-colors px-3 py-2 text-[#C4C4C4]"
          >
            Sign In
          </button>
          <button 
            onClick={() => setView('register')} 
            className="text-xs md:text-sm font-medium bg-[#FDFBF7] text-[#0D0D0D] px-4 py-2 rounded-xl hover:bg-[#EFEADF] transition-all transform hover:-translate-y-0.5"
          >
            Create Account
          </button>
        </div>
      </nav>

      {/* Main Container  */}
      <main className="transition-all duration-500 ease-in-out max-w-6xl mx-auto 
      px-6 py-12 md:py-24">
        
        {/* LANDING VIEW */}
        {view === 'landing' && (
          <div className="animate-fadeIn space-y-16">
            
            {/* Hero Section */}
            <div className="max-w-3xl space-y-7">
              <div className="inline-flex items-center gap-2 bg-[#1A1A1A] px-3 py-1.5 rounded-full border border-[#262626] text-xs text-[#C4C4C4]">
                🛡️ Secure Service User Space
              </div>
              <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight text-[#FDFBF7] leading-tight">
                Your support journey, <br />
                <span className="text-[#EFEADF] italic font-normal">all in one place.</span>
              </h1>
              <p className="text-[#C4C4C4] text-base md:text-lg max-w-xl leading-relaxed">
                Log in to securely track your day-to-day progress, stay on top of upcoming appointments, and view your documentation at any time.
              </p>
              <div className="pt-4">
                <button 
                  onClick={() => setView('login')}
                  className="bg-[#FDFBF7] text-[#0D0D0D] px-8 py-4 rounded-xl font-medium text-sm md:text-base hover:bg-[#EFEADF] transition-all shadow-lg transform hover:-translate-y-1"
                >
                  Log In to Your Dashboard
                </button>
              </div>
            </div>

            {/* Feature Portal Grid (Encouraging engagement) */}
            <div className="grid md:grid-cols-3 gap-6 pt-6 border-t border-[#262626]">
              
              {/* Feature 1 */}
              <div className="bg-[#141414] border border-[#262626] p-6 rounded-2xl space-y-3 hover:border-[#EFEADF]/30 transition-all group">
                <div className="text-xl">📝</div>
                <h3 className="text-base font-serif font-medium text-[#FDFBF7]">Support Logs</h3>
                <p className="text-sm text-[#C4C4C4] leading-relaxed">
                  Stay updated with clear timelines of your day-to-side notes, goals met, and daily achievements logged by your support team.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="bg-[#141414] border border-[#262626] p-6 rounded-2xl space-y-3 hover:border-[#EFEADF]/30 transition-all group">
                <div className="text-xl">🤝</div>
                <h3 className="text-base font-serif font-medium text-[#FDFBF7]">Key Working Sessions</h3>
                <p className="text-sm text-[#C4C4C4] leading-relaxed">
                  Never miss an upcoming check-in. Review goals, schedules, and agendas set for your dedicated 1-on-1 sessions.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="bg-[#141414] border border-[#262626] p-6 rounded-2xl space-y-3 hover:border-[#EFEADF]/30 transition-all group">
                <div className="text-xl">📁</div>
                <h3 className="text-base font-serif font-medium text-[#FDFBF7]">Various Documents</h3>
                <p className="text-sm text-[#C4C4C4] leading-relaxed">
                  Instant, safe access to your critical individual care plans, housing paperwork, assessments, and agreement files.
                </p>
              </div>

            </div>
          </div>
        )}

        {/* LOGIN VIEW */}
        {view === 'login' && (
          <div className="animate-slideUp max-w-md mx-auto py-8">
            <div className="bg-[#141414] border border-[#262626] p-8 rounded-2xl shadow-xl space-y-6">
              <div>
                <h2 className="text-2xl font-serif font-semibold text-[#FDFBF7]">Welcome Back</h2>
                <p className="text-[#C4C4C4] text-xs mt-1">Please sign in to view your logs, sessions, and files.</p>
              </div>
              
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div>
                  <label className="block text-2xs font-medium uppercase tracking-wider text-[#C4C4C4] mb-1.5">Email Address</label>
                  <input type="email" placeholder="name@example.com" className="w-full bg-[#0D0D0D] border border-[#262626] focus:border-[#EFEADF] rounded-xl px-4 py-3 text-[#FDFBF7] text-sm outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-2xs font-medium uppercase tracking-wider text-[#C4C4C4] mb-1.5">Password</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-[#0D0D0D] border border-[#262626] focus:border-[#EFEADF] rounded-xl px-4 py-3 text-[#FDFBF7] text-sm outline-none transition-all" />
                </div>
                <div className="text-right">
                  <a href="#" className="text-2xs text-[#C4C4C4] hover:underline">Forgot your password?</a>
                </div>
                <button type="submit" className="w-full bg-[#FDFBF7] text-[#0D0D0D] py-3.5 rounded-xl text-sm font-medium hover:bg-[#EFEADF] transition-colors mt-2">
                  Access Portal
                </button>
              </form>
              
              <div className="text-center text-xs text-[#C4C4C4]">
                New to the portal?{' '}
                <button onClick={() => setView('register')} className="text-[#EFEADF] hover:underline font-medium">Create an account</button>
              </div>
            </div>
          </div>
        )}

        {/* REGISTER VIEW */}
        {view === 'register' && (
          <div className="animate-slideUp max-w-md mx-auto py-8">
            <div className="bg-[#141414] border border-[#262626] p-8 rounded-2xl shadow-xl space-y-6">
              <div>
                <h2 className="text-2xl font-serif font-semibold text-[#FDFBF7]">Register Portal Account</h2>
                <p className="text-[#C4C4C4] text-xs mt-1">Set up access to your live service dashboard details.</p>
              </div>
              
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                <div>
                  <label className="block text-2xs font-medium uppercase tracking-wider text-[#C4C4C4] mb-1.5">Full Name</label>
                  <input type="text" placeholder="Alex Morgan" className="w-full bg-[#0D0D0D] border border-[#262626] focus:border-[#EFEADF] rounded-xl px-4 py-3 text-[#FDFBF7] text-sm outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-2xs font-medium uppercase tracking-wider text-[#C4C4C4] mb-1.5">Email Address</label>
                  <input type="email" placeholder="name@example.com" className="w-full bg-[#0D0D0D] border border-[#262626] focus:border-[#EFEADF] rounded-xl px-4 py-3 text-[#FDFBF7] text-sm outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-2xs font-medium uppercase tracking-wider text-[#C4C4C4] mb-1.5">Password</label>
                  <input type="password" placeholder="••••••••" className="w-full bg-[#0D0D0D] border border-[#262626] focus:border-[#EFEADF] rounded-xl px-4 py-3 text-[#FDFBF7] text-sm outline-none transition-all" />
                </div>
                <button type="submit" className="w-full bg-[#FDFBF7] text-[#0D0D0D] py-3.5 rounded-xl text-sm font-medium hover:bg-[#EFEADF] transition-colors mt-4">
                  Register Account
                </button>
              </form>
              
              <div className="text-center text-xs text-[#C4C4C4]">
                Already have an account?{' '}
                <button onClick={() => setView('login')} className="text-[#EFEADF] hover:underline font-medium">Log in</button>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}