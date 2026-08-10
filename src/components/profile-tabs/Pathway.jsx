"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Clock, AlertCircle, ChevronRight, ArrowRight } from "lucide-react";

const initialAreas = [
  {
    n: "Settling in",
    rag: "G",
    txt: "Settled in quickly and meets Sam every week without being chased.",
    s: [
      ["Welcome and house agreement", "done", "4 Mar"],
      ["Meet your key worker", "done", "6 Mar"],
      ["Your rights", "done", "13 Mar"],
      ["Agreeing your plan", "done", "20 Mar"],
    ],
  },
  {
    n: "Cooking",
    rag: "G",
    txt: "Cooks four meals confidently, shops to a list and batch-freezes.",
    s: [
      ["Kitchen safety", "done", "15 Apr"],
      ["Shopping on a budget", "done", "29 Apr"],
      ["Three simple meals", "done", "20 May"],
      ["Batch cooking", "done", "17 Jun"],
    ],
  },
  {
    n: "Health",
    rag: "A",
    txt: "Registered with a GP and dentist. Still needs reminders before appointments.",
    s: [
      ["Registering with a GP", "done", "2 Apr"],
      ["Booking appointments", "done", "16 Apr"],
      ["Dentist and optician", "done", "7 May"],
      ["Looking after your mental health", "done", "4 Jun"],
      ["Sexual health and consent", "none", "to come"],
    ],
  },
  {
    n: "Getting around",
    rag: "A",
    here: true,
    defaultOpen: true,
    txt: "Travels around Peterborough on his own in the daytime. Evenings are the gap.",
    s: [
      ["Planning a route", "done", "12 May"],
      ["Buying a ticket", "done", "19 May"],
      ["Journey to college", "wait", "needs signing"],
      ["Journey on your own", "none", "11 Aug"],
      ["Missing the last bus", "late", "overdue"],
      ["Travelling at night", "none", "to come"],
    ],
  },
  {
    n: "College & work",
    rag: "A",
    txt: "At college three days a week. Attendance dipped in July.",
    s: [
      ["Enrolling at college", "done", "28 Apr"],
      ["Writing a CV", "done", "2 Jun"],
      ["Applying for work", "wait", "needs signing"],
      ["Interview practice", "none", "to come"],
    ],
  },
  {
    n: "Money",
    rag: "R",
    txt: "Runs out of money by mid-week. This is the priority for August.",
    s: [
      ["Opening a bank account", "done", "9 Apr"],
      ["Making a weekly budget", "late", "overdue"],
      ["Understanding benefits", "none", "to come"],
      ["Loans and buy-now-pay-later", "none", "to come"],
      ["Saving a deposit", "none", "to come"],
    ],
  },
  {
    n: "Your own place",
    rag: "R",
    txt: "Barely started. Needs to begin before the move-on review in October.",
    s: [
      ["Your licence agreement", "done", "11 Mar"],
      ["Rent and bills", "none", "to come"],
      ["Reporting repairs", "none", "to come"],
      ["Fire safety", "late", "overdue"],
      ["Keeping it clean", "none", "to come"],
      ["Emergencies", "none", "to come"],
    ],
  },
];

const word = {
  R: "Needs support",
  A: "Getting there",
  G: "Doing it on my own",
};

export default function JaydonsPathway() {
  const [openCards, setOpenCards] = useState(() => {
    const initial = {};
    initialAreas.forEach((area, index) => {
      if (area.defaultOpen) initial[index] = true;
    });
    return initial;
  });

  const getDoneCount = (s) => s.filter((x) => x[1] === "done").length;

  const toggleCard = (index) => {
    setOpenCards((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const scrollToAreaAndOpen = (index) => {
    setOpenCards((prev) => ({ ...prev, [index]: true }));
    const element = document.getElementById(`area-${index}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const todos = [];
  initialAreas.forEach((a, ai) =>
    a.s.forEach(([t, st]) => {
      if (st === "late")
        todos.push({
          key: "late",
          icon: <AlertCircle className="w-4 h-4 text-[#96332A]" />,
          bg: "bg-[#F2E2DE]",
          t,
          sub: `Overdue · ${a.n}`,
          ai,
        });
      if (st === "wait")
        todos.push({
          key: "wait",
          icon: <Clock className="w-4 h-4 text-[#A97B15]" />,
          bg: "bg-[#F6ECD6]",
          t,
          sub: `Waiting for Jaydon to sign · ${a.n}`,
          ai,
        });
    })
  );
  todos.push({
    key: "plan",
    icon: <ArrowRight className="w-4 h-4 text-[#EFE9DC]" />,
    bg: "bg-[#15130F]",
    t: "Journey on your own",
    sub: "Booked for 11 Aug · Getting around",
    ai: 3,
  });

  let isPast = true;

  return (
    <div className="bg-[#EFE9DC] mt-30 text-[#15130F] min-h-screen font-sans antialiased">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-20 bg-[#15130F] text-[#EFE9DC]">
        <div className="max-w-[660px] mx-auto px-[22px] py-[11px] flex items-center gap-[14px]">
          <span className="font-semibold text-[14.5px] whitespace-nowrap">
            Jaydon's pathway
          </span>
          <div className="flex-1 h-[5px] bg-[#EFE9DC]/22 rounded-full overflow-hidden min-w-[60px]">
            <div className="h-full bg-[#EFE9DC] rounded-full w-[56%]" />
          </div>
          <span className="text-[13px] text-[#EFE9DC]/70 tabular-nums whitespace-nowrap">
            19/34
          </span>
        </div>
      </div>

      <div className="max-w-[660px] mx-auto px-4 sm:px-[22px] pt-[24px] pb-[110px]">
        {/* Hero Section */}
        <div className="bg-[#15130F] text-[#EFE9DC] rounded-[16px] p-5 sm:p-[26px]">
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight">
            Jaydon's pathway
          </h1>
          <div className="text-[#EFE9DC]/60 text-[13.5px] mt-[7px]">
            Eastfield House, Peterborough · Key worker Sam Ademola
          </div>
          <div className="flex items-baseline gap-[9px] my-5 sm:my-[22px]">
            <span className="text-3xl sm:text-[40px] font-bold leading-none">
              19<span className="text-[21px] text-[#EFE9DC]/45 font-semibold">/34</span>
            </span>
            <span className="text-[13.5px] text-[#EFE9DC]/65">
              sessions done since March
            </span>
          </div>

          {/* Progress Segments */}
          <div className="flex gap-[4px]">
            {initialAreas.map((a, i) => {
              const pct = (getDoneCount(a.s) / a.s.length) * 100;
              return (
                <div
                  key={i}
                  title={a.n}
                  className="flex-1 h-[9px] rounded-[3px] bg-[#EFE9DC]/18 overflow-hidden"
                >
                  <div
                    className="h-full rounded-[3px] bg-[#EFE9DC]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-[10px] text-[11.5px] text-[#EFE9DC]/50">
            <span>Moved in · Mar 2026</span>
            <span>Move-on review · Oct 2026</span>
          </div>
        </div>

        {/* Next Up Section */}
        <div className="mt-[16px] bg-[#FAF6EC] border border-[#DCD3C0] rounded-[16px] p-5 sm:p-[19px_22px] shadow-[0_1px_2px_rgba(21,19,15,.05),0_10px_26px_rgba(21,19,15,.05)]">
          <h2 className="text-[11px] uppercase tracking-[.11em] text-[#948C7B] font-semibold">
            Next up
          </h2>
          <div>
            {todos.slice(0, 4).map((todo, idx) => (
              <button
                key={idx}
                onClick={() => scrollToAreaAndOpen(todo.ai)}
                className="flex gap-[12px] items-center py-[13px] border-b border-[#E7E0D0] last:border-b-0 w-full text-left hover:opacity-80 transition-opacity"
              >
                <div
                  className={`w-[28px] h-[28px] rounded-[9px] flex items-center justify-center flex-shrink-0 ${todo.bg}`}
                >
                  {todo.icon}
                </div>
                <div className="flex-1 text-[14px] font-medium leading-[1.35]">
                  {todo.t}
                  <small className="block font-normal text-[#948C7B] text-[12px] mt-[1px]">
                    {todo.sub}
                  </small>
                </div>
                <span className="text-[12.5px] font-semibold whitespace-nowrap underline underline-offset-[3px]">
                  Open
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-[32px] relative">
          {/* Moved In Flag */}
          <div className="relative pl-[52px] sm:pl-[64px] pb-[8px]">
            <div className="absolute left-[24px] sm:left-[30px] top-0 bottom-0 w-[3px] -translate-x-1/2 bg-[#15130F]" />
            <span className="absolute left-[24px] sm:left-[30px] top-[5px] -translate-x-1/2 w-[13px] h-[13px] rounded-full bg-[#15130F] shadow-[0_0_0_4px_#EFE9DC] z-10" />
            <div className="text-[11px] uppercase tracking-[.1em] text-[#948C7B] font-semibold">
              Moved in · March 2026
            </div>
          </div>

          {/* Timeline Cards */}
          {initialAreas.map((a, i) => {
            if (a.here) isPast = false;
            const currentPast = isPast || a.here;
            const doneCount = getDoneCount(a.s);
            const totalCount = a.s.length;
            const isOpen = !!openCards[i];

            // SVG Circle Progress Math
            const radius = 18;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = circumference * (1 - doneCount / totalCount);

            return (
              <React.Fragment key={i}>
                {/* "Jaydon is here" Marker */}
                {a.here && (
                  <div className="relative pl-[52px] sm:pl-[64px] pt-[16px] pb-[6px]">
                    <div className="absolute left-[24px] sm:left-[30px] top-0 bottom-0 w-[3px] -translate-x-1/2 bg-[#15130F]" />
                    <span className="absolute left-[24px] sm:left-[30px] top-[22px] -translate-x-1/2 w-[13px] h-[13px] rounded-full bg-[#15130F] shadow-[0_0_0_4px_#EFE9DC,0_0_0_7px_#15130F] z-10" />
                    <span className="inline-block bg-[#15130F] text-[#EFE9DC] text-[12.5px] font-semibold px-[14px] py-[5px] rounded-full">
                      Jaydon is here
                    </span>
                  </div>
                )}

                <div
                  id={`area-${i}`}
                  className="relative pl-[52px] sm:pl-[64px] pb-[12px]"
                >
                  {/* Timeline Bar Segment */}
                  <div
                    className={`absolute left-[24px] sm:left-[30px] top-0 bottom-0 w-[3px] -translate-x-1/2 ${
                      currentPast ? "bg-[#15130F]" : "bg-[#DCD3C0]"
                    }`}
                  />

                  {/* Circle SVG Node */}
                  <div className="absolute left-[24px] sm:left-[30px] top-[20px] -translate-x-1/2 w-[44px] h-[44px] z-10">
                    <svg width="44" height="44" viewBox="0 0 44 44">
                      <circle
                        cx="22"
                        cy="22"
                        r={radius}
                        fill="#FAF6EC"
                        stroke="#DCD3C0"
                        strokeWidth="5"
                      />
                      <circle
                        cx="22"
                        cy="22"
                        r={radius}
                        fill="none"
                        stroke="#15130F"
                        strokeWidth="5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        transform="rotate(-90 22 22)"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center font-bold text-[11px]">
                      {doneCount}/{totalCount}
                    </span>
                  </div>

                  {/* Card Container */}
                  <Card
                    className={`mt-[14px] rounded-[14px] overflow-hidden bg-[#FAF6EC] border-[#DCD3C0] ${
                      isOpen && a.here
                        ? "border-2 border-[#15130F] shadow-[0_1px_2px_rgba(21,19,15,.05),0_10px_26px_rgba(21,19,15,.05)]"
                        : ""
                    }`}
                  >
                    <button
                      onClick={() => toggleCard(i)}
                      className="flex items-center gap-[11px] w-full p-[15px_17px] hover:bg-[#F5F0E3] transition-colors text-left"
                    >
                      <span className="font-semibold text-[17px] leading-[1.25] flex-1">
                        {a.n}
                      </span>
                      {a.here && (
                        <span className="bg-[#15130F] text-[#EFE9DC] text-[10.5px] font-bold tracking-[.06em] uppercase px-[8px] py-[3px] rounded-[5px]">
                          Now
                        </span>
                      )}
                      <span
                        className={`text-[12px] font-semibold px-[10px] py-[3px] rounded-full whitespace-nowrap ${
                          a.rag === "R"
                            ? "bg-[#F2E2DE] text-[#96332A]"
                            : a.rag === "A"
                            ? "bg-[#F6ECD6] text-[#A97B15]"
                            : "bg-[#E5EBDE] text-[#4A6B3E]"
                        }`}
                      >
                        {word[a.rag]}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 text-[#948C7B] transition-transform duration-200 flex-shrink-0 ${
                          isOpen ? "rotate-90" : ""
                        }`}
                      />
                    </button>

                    {/* Card Content Body */}
                    {isOpen && (
                      <CardContent className="px-[17px] pb-[6px] pt-0">
                        <div className="text-[13.5px] text-[#6B6353] pb-[12px] border-b border-[#E7E0D0]">
                          {a.txt}
                        </div>
                        <div>
                          {a.s.map(([t, st, dd], idx) => {
                            let dotStyle = "border-2 border-[#DCD3C0] bg-transparent";
                            let textColor = "";
                            let dateColor = "text-[#948C7B]";

                            if (st === "done") {
                              dotStyle = "bg-[#15130F] border-[#15130F] text-[#EFE9DC]";
                            } else if (st === "wait") {
                              dotStyle = "bg-[#A97B15] border-[#A97B15]";
                              dateColor = "text-[#A97B15] font-semibold";
                            } else if (st === "late") {
                              dotStyle = "border-[#96332A] text-[#96332A]";
                              dateColor = "text-[#96332A] font-semibold";
                            } else if (st === "none") {
                              textColor = "text-[#6B6353]";
                            }

                            return (
                              <div
                                key={idx}
                                className="flex items-center gap-[11px] py-[11px] border-b border-[#E7E0D0] last:border-b-0"
                              >
                                <span
                                  className={`w-[18px] h-[18px] rounded-full flex-shrink-0 flex items-center justify-center text-[9px] font-bold ${dotStyle}`}
                                >
                                  {st === "done" && <Check className="w-3 h-3 stroke-[3]" />}
                                  {st === "late" && "!"}
                                </span>
                                <span className={`flex-1 text-[14px] leading-[1.35] ${textColor}`}>
                                  {t}
                                </span>
                                <span className={`text-[11.5px] whitespace-nowrap ${dateColor}`}>
                                  {dd}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                </div>
              </React.Fragment>
            );
          })}

          {/* End Flag */}
          <div className="relative pl-[52px] sm:pl-[64px] pt-[22px]">
            <span className="absolute left-[24px] sm:left-[30px] top-[22px] -translate-x-1/2 w-[13px] h-[13px] rounded-full bg-[#EFE9DC] shadow-[0_0_0_3px_#DCD3C0,0_0_0_7px_#EFE9DC] z-10" />
            <div className="text-[11px] uppercase tracking-[.1em] text-[#6B6353] font-semibold">
              Ready to move on
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-[16px] flex-wrap mt-[30px] sm:pl-[64px] text-[12px] text-[#948C7B]">
          <span className="flex items-center gap-[7px]">
            <i className="w-[9px] h-[9px] rounded-full bg-[#15130F]" /> Done
          </span>
          <span className="flex items-center gap-[7px]">
            <i className="w-[9px] h-[9px] rounded-full bg-[#A97B15]" /> Needs signing
          </span>
          <span className="flex items-center gap-[7px]">
            <i className="w-[9px] h-[9px] rounded-full shadow-[inset_0_0_0_2px_#96332A]" /> Overdue
          </span>
          <span className="flex items-center gap-[7px]">
            <i className="w-[9px] h-[9px] rounded-full shadow-[inset_0_0_0_2px_#DCD3C0]" /> To come
          </span>
        </div>
      </div>
    </div>
  );
}