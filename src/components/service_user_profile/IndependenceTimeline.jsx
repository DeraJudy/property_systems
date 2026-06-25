"use client";

import React from 'react';
import { ChevronRight } from 'lucide-react';

// --- Fixed Independence & Money Categories ---
const INDEPENDENCE_MONEY_CATEGORIES = [
  { 
    key: "independence_passport", 
    label: "Independence passport & progress",
    getStatus: () => "In progress"
  },
  { 
    key: "money_benefits", 
    label: "Money & benefits record",
    getStatus: () => "Updated Jun 2026"
  },
  { 
    key: "savings_plan", 
    label: "Savings plan",
    getStatus: () => "Agreed — £100/mo"
  },
];

// --- Single Category Row Component ---
const CategoryRow = ({ categoryKey, categoryLabel, status }) => {
  return (
    <div className="flex items-center justify-between py-4 border-b border-black/10 group hover:bg-black/[0.01] transition-colors px-2 cursor-pointer">
      
      {/* Content Area */}
      <div className="flex-1 text-left">
        <h4 className="text-base font-medium text-[#2D2D2D]">
          {categoryLabel}
        </h4>
        <p className="text-xs mt-0.5 font-medium text-slate-400">
          {status}
        </p>
      </div>

      {/* Chevron Icon */}
      <ChevronRight size={18} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
    </div>
  );
};


const IndependenceTimeline = () => {
  return (
    <div className="w-full bg-[#FFFDF9] border border-[#EBE9E0] shadow-sm mx-auto">
      
      {/* Section Header */}
      <div className="px-2 pt-4 pb-2">
        <h3 className="text-xs font-bold text-[#4A6B5D] uppercase tracking-widest">
          INDEPENDENCE & MONEY
        </h3>
      </div>
      
      {/* Structured Category Stack */}
      <div className="flex flex-col">
        {INDEPENDENCE_MONEY_CATEGORIES.map((cat) => (
          <CategoryRow 
            key={cat.key}
            categoryKey={cat.key}
            categoryLabel={cat.label}
            status={cat.getStatus()}
          />
        ))}
      </div>
      
    </div>
  );
};

export default IndependenceTimeline;
