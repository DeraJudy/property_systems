"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

// The application keeps an inactivity timeout as a security control, but the
// previous implementation logged users out after only 10 minutes with no
// warning. That was particularly disruptive during development and when a
// user briefly switched to another application.
const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const WARNING_WINDOW_MS = 2 * 60 * 1000;

export default function IdleLogoutGuard({ children }) {
  const router = useRouter();
  const timeoutRef = useRef(null);
  const warningTimeoutRef = useRef(null);
  const countdownRef = useRef(null);
  const lastActivityRef = useRef(Date.now());
  const mountedRef = useRef(false);
  const loggingOutRef = useRef(false);
  const warningOpenRef = useRef(false);

  const [warningOpen, setWarningOpen] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(
    Math.ceil(WARNING_WINDOW_MS / 1000),
  );

  const clearTimers = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (warningTimeoutRef.current) clearTimeout(warningTimeoutRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    timeoutRef.current = null;
    warningTimeoutRef.current = null;
    countdownRef.current = null;
  }, []);

  const logout = useCallback(async () => {
    if (loggingOutRef.current) return;
    loggingOutRef.current = true;
    clearTimers();
    setWarningOpen(false);
    warningOpenRef.current = false;

    try {
      await supabase.auth.signOut();
    } finally {
      if (mountedRef.current) router.replace("/login?error=session_expired");
    }
  }, [clearTimers, router]);

  const openWarning = useCallback(() => {
    if (!mountedRef.current) return;
    setWarningOpen(true);
    warningOpenRef.current = true;
    setSecondsRemaining(Math.ceil(WARNING_WINDOW_MS / 1000));
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setSecondsRemaining((current) => Math.max(current - 1, 0));
    }, 1000);
  }, []);

  const scheduleTimers = useCallback(() => {
    clearTimers();
    lastActivityRef.current = Date.now();
    setWarningOpen(false);
    warningOpenRef.current = false;

    warningTimeoutRef.current = setTimeout(() => {
      openWarning();
    }, IDLE_TIMEOUT_MS - WARNING_WINDOW_MS);

    timeoutRef.current = setTimeout(() => {
      void logout();
    }, IDLE_TIMEOUT_MS);
  }, [clearTimers, logout, openWarning]);

  const recordActivity = useCallback(() => {
    if (loggingOutRef.current) return;
    lastActivityRef.current = Date.now();
    if (warningOpenRef.current) {
      setWarningOpen(false);
      warningOpenRef.current = false;
    }
    scheduleTimers();
  }, [scheduleTimers]);

  useEffect(() => {
    mountedRef.current = true;
    let active = true;

    const start = async () => {
      const { data } = await supabase.auth.getSession();
      if (!active || !data?.session) return;
      scheduleTimers();
    };

    void start();

    const activityEvents = [
      "mousedown",
      "mousemove",
      "keydown",
      "scroll",
      "touchstart",
      "pointerdown",
    ];

    activityEvents.forEach((event) => window.addEventListener(event, recordActivity, { passive: true }));

    const handleVisibility = () => {
      // Visibility changes are not themselves proof of activity. When the
      // user returns, check the elapsed time rather than blindly resetting a
      // security timer. A short tab switch therefore does not log the user
      // out, while genuine long inactivity is still enforced.
      if (document.visibilityState === "visible") {
        const elapsed = Date.now() - lastActivityRef.current;
        if (elapsed >= IDLE_TIMEOUT_MS) {
          void logout();
        } else if (elapsed >= IDLE_TIMEOUT_MS - WARNING_WINDOW_MS) {
          openWarning();
        } else {
          scheduleTimers();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session) {
        clearTimers();
        setWarningOpen(false);
        warningOpenRef.current = false;
        return;
      }
      if (event === "SIGNED_IN") scheduleTimers();
    });

    return () => {
      active = false;
      mountedRef.current = false;
      clearTimers();
      activityEvents.forEach((event) => window.removeEventListener(event, recordActivity));
      document.removeEventListener("visibilitychange", handleVisibility);
      subscription?.unsubscribe();
    };
  }, [clearTimers, logout, openWarning, recordActivity, scheduleTimers]);

  return (
    <>
      {children}

      {warningOpen && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-xl font-semibold">Are you still working?</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Your session will be signed out after a period of inactivity. Continue working to keep the session active.
            </p>
            <div className="mt-5 rounded-2xl border border-border bg-muted/40 p-4 text-center">
              <p className="text-3xl font-semibold tabular-nums">{secondsRemaining}s</p>
              <p className="mt-1 text-xs text-muted-foreground">until automatic sign out</p>
            </div>
            <div className="mt-5 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => void logout()}>
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </Button>
              <Button className="flex-1" onClick={recordActivity}>Keep working</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
