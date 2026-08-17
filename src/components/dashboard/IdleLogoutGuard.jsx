// "use client";

// import React, { useState, useEffect, useRef } from "react";
// import { supabase } from "@/lib/supabase";
// import { LogOut, Clock, AlertTriangle } from "lucide-react";

// export default function IdleLogoutGuard({ children }) {
//   const [isIdle, setIsIdle] = useState(false);
//   const [countdown, setCountdown] = useState(30); // 30-second warning countdown
  
//   const idleTimerRef = useRef(null);
//   const countdownIntervalRef = useRef(null);

//   // Time configurations (in milliseconds)
//   const IDLE_TIMEOUT = 10 * 60 * 1000; // 10 Minutes of absolute inactivity

//   // 1. Reset the inactivity timer on any user movement
//   const resetIdleTimer = () => {
//     if (isIdle) return; // Don't reset if the warning modal is already open

//     if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

//     idleTimerRef.current = setTimeout(() => {
//       setIsIdle(true); // User has been inactive for 10 minutes! Trigger warning.
//     }, IDLE_TIMEOUT);
//   };

//   // 2. Clear out existing timers safely on unmount
//   const cleanUpTimers = () => {
//     if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
//     if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
//   };

//   useEffect(() => {
//     // List of structural tracking events
//     const activityEvents = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];

//     // Initialize tracking listeners across the window
//     activityEvents.forEach((event) => {
//       window.addEventListener(event, resetIdleTimer);
//     });

//     resetIdleTimer(); // Kick off the initial timer on boot

//     return () => {
//       activityEvents.forEach((event) => {
//         window.removeEventListener(event, resetIdleTimer);
//       });
//       cleanUpTimers();
//     };
//   }, [isIdle]);

//   // 3. Handle the warning modal countdown countdown ticks
//   useEffect(() => {
//     if (isIdle) {
//       setCountdown(30); // Reset warning window duration

//       countdownIntervalRef.current = setInterval(() => {
//         setCountdown((prev) => {
//           if (prev <= 1) {
//             clearInterval(countdownIntervalRef.current);
//             handleFinalLogout(); // Time's up! Force logout.
//             return 0;
//           }
//           return prev - 1;
//         });
//       }, 1000);
//     }

//     return () => {
//       if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
//     };
//   }, [isIdle]);

//   // 4. Fire the Supabase logout action
//   const handleFinalLogout = async () => {
//     cleanUpTimers();
//     setIsIdle(false);
//     await supabase.auth.signOut();
//     window.location.href = "/login"; // Force route cleanup
//   };

//   // 5. Back to safety handler if user clicks the button
//   const handleStayLoggedIn = () => {
//     setIsIdle(false);
//     if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
//     resetIdleTimer();
//   };

//   return (
//     <>
//       {children}

//       {/* WARNING MODAL LAYER */}
//       {isIdle && (
//         <div className="fixed inset-0 bg-black/60 z-9999 flex items-center justify-center p-4 backdrop-blur-sm">
//           <div className="bg-card border border-border rounded-xl shadow-2xl max-w-md w-full p-6 space-y-6 text-center animate-in fade-in zoom-in-95 duration-200">
            
//             {/* Modal Icon Header */}
//             <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
//               <AlertTriangle className="h-6 w-6" />
//             </div>

//             {/* Modal Text Contents */}
//             <div className="space-y-2">
//               <h2 className="text-xl font-bold text-foreground">Are you still there?</h2>
//               <p className="text-sm text-muted-foreground">
//                 You've been inactive for a while. For your security, you will be logged out automatically in:
//               </p>
//             </div>

//             {/* Big Countdown Badge */}
//             <div className="text-4xl font-extrabold text-primary flex items-center justify-center gap-2 bg-muted/50 max-w-37.5 mx-auto py-2 rounded-lg border">
//               <Clock className="h-6 w-6 text-muted-foreground animate-pulse" />
//               {countdown}s
//             </div>

//             {/* Action Buttons */}
//             <div className="flex flex-col sm:flex-row gap-3 pt-2">
//               <button
//                 onClick={handleFinalLogout}
//                 className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-destructive-foreground bg-destructive hover:bg-destructive/90 rounded-lg transition-colors"
//               >
//                 <LogOut className="h-4 w-4" />
//                 Log Out Now
//               </button>
//               <button
//                 onClick={handleStayLoggedIn}
//                 className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 rounded-lg shadow-sm transition-all"
//               >
//                 Keep Working
//               </button>
//             </div>

//           </div>
//         </div>
//       )}
//     </>
//   );
// }












"use client";

import React, { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

export default function IdleLogoutGuard({ children }) {
  const idleTimerRef = useRef(null);

  // Time configuration (10 minutes in milliseconds)
  const IDLE_TIMEOUT = 10 * 60 * 1000;

  // 1. Fire the Supabase logout action
  const handleFinalLogout = async () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    await supabase.auth.signOut();
    window.location.href = "/login"; // Force route cleanup
  };

  // 2. Reset the inactivity timer on any user activity
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);

    idleTimerRef.current = setTimeout(() => {
      // 10 minutes reached -> Log out immediately
      handleFinalLogout();
    }, IDLE_TIMEOUT);
  };

  useEffect(() => {
    // Events used to detect activity
    const activityEvents = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];

    // Attach activity listeners
    activityEvents.forEach((event) => {
      window.addEventListener(event, resetIdleTimer);
    });

    // Start timer on initial mount
    resetIdleTimer();

    return () => {
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetIdleTimer);
      });
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  return <>{children}</>;
}