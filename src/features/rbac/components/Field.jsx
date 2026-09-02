"use client";

import React from "react";

export function Field({ label, children, hint }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[10px] uppercase tracking-wider font-bold text-[#121212]/50">
        {label}
      </span>
      {children}
      {hint && (
        <span className="block text-[11px] text-[#121212]/40">{hint}</span>
      )}
    </label>
  );
}
