// "use client";

// import React, { useState } from "react";
// import { Check, Download } from "lucide-react";
// import { Card, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";

// const initialTasks = [
//   { id: 1, txt: "UKVI account accessed · eVisa checked", done: true },
//   { id: 2, txt: "Share codes explained (work & rent)", done: true },
//   { id: 3, txt: "National Insurance number confirmed", done: true },
//   { id: 4, txt: "Status letter explained with interpreter", done: true },
//   { id: 5, txt: "Bank account opened", done: true },
//   { id: 6, txt: "Universal Credit claim made with PA", done: true },
//   { id: 7, txt: "Asylum support end date confirmed — no gap", done: true },
//   {
//     id: 8,
//     txt: "File Home Office documents & store copies",
//     done: false,
//     tag: "Overdue · 04 Aug",
//     late: true,
//   },
//   { id: 9, txt: "College informed · fee status reviewed", done: true },
//   { id: 10, txt: "CV updated · right to work in place", done: true },
//   { id: 11, txt: "Solicitor confirmed case closure", done: true },
//   {
//     id: 12,
//     txt: "Family reunion referral — discuss & action",
//     done: false,
//     tag: "Overdue · 08 Aug",
//     late: true,
//   },
//   {
//     id: 13,
//     txt: "Discuss travel document & home-country risk",
//     done: false,
//     tag: "Due 15 Aug",
//   },
//   {
//     id: 14,
//     txt: "Explore part-time work or apprenticeship",
//     done: false,
//     tag: "Due 29 Aug",
//   },
//   {
//     id: 15,
//     txt: "Set settlement (ILR) reminder for 2031",
//     done: false,
//     tag: "Due 31 Aug",
//   },
//   { id: 16, txt: "Pathway plan updated with PA", done: true },
//   {
//     id: 17,
//     txt: "Review housing move-on options",
//     done: false,
//     tag: "Due 30 Sep",
//   },
//   {
//     id: 18,
//     txt: "Sign off Independence Passport — legal & documents",
//     done: false,
//     tag: "Due 30 Sep",
//   },
//   { id: 19, txt: "Log all sessions to QA", done: false, tag: "Ongoing" },
// ];

// export default function ViewYpProfile() {
//   const [tasks, setTasks] = useState(initialTasks);
//   const [imgError, setImgError] = useState(false);

//   const toggleTask = (id) => {
//     setTasks((prev) =>
//       prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
//     );
//   };

//   const handleExport = () => {
//     window.print();
//   };

//   const doneCount = tasks.filter((t) => t.done).length;
//   const totalCount = tasks.length;
//   const percentage = Math.round((doneCount / totalCount) * 100);
//   const remainingCount = totalCount - doneCount;

//   return (
//     <div className="bg-sidebar text-[#F4EFE0] min-h-screen font-sans antialiased print:bg-white print:text-[#141414]">
//       {/* Black Top Band Header */}
//       <div className="bg-sidebar print:bg-white">
//         <div className="max-w-155 mx-auto px-6 pt-14 pb-11">
//           <div className="text-[#F4EFE0]/42 font-serif text-[0.95rem] mb-14 print:text-[#3F7A69]">
//             <b className="text-[#F4EFE0] font-normal print:text-[#3F7A69]">
//               Reg
//             </b>
//             well · Kenley Group
//           </div>

//           {/* Avatar */}
//           <div className="w-21 h-21 rounded-full overflow-hidden relative mb-6.5 border-[1.5px]
//           border-[#3F7A69] bg-[#3F7A69] flex items-center justify-center">
//             <span className="font-serif text-[1.7rem] text-[#F4EFE0]">YA</span>
//             {!imgError && (
//               <img
//                 src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=75&auto=format&fit=crop"
//                 alt="Yusuf A."
//                 onError={() => setImgError(true)}
//                 className="absolute inset-0 w-full h-full object-cover grayscale contrast-[1.05]"
//               />
//             )}
//             <div className="absolute inset-0 rounded-full bg-[#3F7A69] mix-blend-multiply opacity-30" />
//           </div>

//           <span className="font-mono uppercase tracking-[0.18em] text-[0.66rem] font-medium text-[#A3C1AD]
//           block mb-4.5 print:text-[#3F7A69]">
//             Pathway to independence
//           </span>
//           <h1 className="font-serif font-normal text-[2.1rem] leading-[1.2] text-[#F4EFE0]
//           print:text-[#141414]">
//             Yusuf A.
//           </h1>
//           <p className="mt-3.5 text-[#F4EFE0]/42 text-[0.88rem] print:text-[#141414]/70">
//             Refugee status granted{" "}
//             <b className="text-[#F4EFE0]/72 font-medium print:text-[#141414]">
//               14 Jul 2026
//             </b>{" "}
//             · leave to{" "}
//             <b className="text-[#F4EFE0]/72 font-medium print:text-[#141414]">
//               2031
//             </b>{" "}
//             · keyworker{" "}
//             <b className="text-[#F4EFE0]/72 font-medium print:text-[#141414]">
//               Omar
//             </b>
//           </p>

//           {/* Progress Bar Section */}
//           <div className="mt-11 mb-15">
//             <div className="flex justify-between items-baseline mb-3">
//               <div className="font-serif text-[1.5rem] text-[#F4EFE0] print:text-[#141414]">
//                 {doneCount}{" "}
//                 <span className="text-[#F4EFE0]/42 text-[1rem]">
//                   of {totalCount} steps
//                 </span>
//               </div>
//               <div className="text-[#A3C1AD] font-mono text-[0.7rem] tracking-[0.14em]">
//                 {percentage}% complete
//               </div>
//             </div>
//             <div className="h-0.5 bg-[#F4EFE0]/12 w-full overflow-hidden">
//               <div
//                 className="h-full bg-[#3F7A69] transition-all duration-300"
//                 style={{ width: `${percentage}%` }}
//               />
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Cream Task Band */}
//       <div className="bg-[#F4EFE0] text-[#141414] print:bg-white">
//         <div className="max-w-155 mx-auto px-6 pt-11 pb-14">
//           <div className="mb-14">
//             {/* Group Label */}
//             <div className="text-[#3F7A69] flex items-baseline gap-3.5 mb-2 after:content-[''] after:flex-1
//             after:h-px after:bg-[#141414]/16">
//               <span className="font-mono uppercase tracking-[0.18em] text-[0.66rem] font-medium">
//                 Pathway
//               </span>
//               <span className="font-mono uppercase tracking-[0.18em] text-[0.66rem] font-medium text-[#141414]/50">
//                 {remainingCount} to go
//               </span>
//             </div>

//             {/* Timeline */}
//             <div className="relative pl-0.5 before:content-[''] before:absolute before:left-2.5 before:top-2
//             before:bottom-2 before:w-[1.5px] before:bg-[#141414]/20 print:before:bg-[#141414]/25">
//               {tasks.map((task) => (
//                 <div
//                   key={task.id}
//                   onClick={() => toggleTask(task.id)}
//                   className="group relative flex gap-5 items-start py-3.25 cursor-pointer select-none"
//                 >
//                   {/* Ring / Check Circle */}
//                   <div
//                     className={`w-4.25 h-4.25 rounded-full border-[1.5px] shrink-0 mt-0.75 flex
//                         items-center justify-center text-[9px] relative z-10 transition-colors duration-200 ${
//                       task.done
//                         ? "bg-[#3F7A69] border-[#3F7A69] text-[#F4EFE0] print:text-white"
//                         : "border-[#141414]/40 bg-[#F4EFE0] group-hover:border-[#3F7A69] print:bg-white"
//                     }`}
//                   >
//                     {task.done && <Check className="w-3 h-3 stroke-3" />}
//                   </div>

//                   {/* Task Description */}
//                   <div className="flex-1">
//                     <div
//                       className={`text-[16px] leading-[1.6] transition-colors ${
//                         task.done
//                           ? "text-[#141414]/45 print:text-[#141414]/50"
//                           : "text-[#141414]"
//                       }`}
//                     >
//                       {task.txt}
//                     </div>
//                     {task.tag && (
//                       <div
//                         className={`font-mono text-[0.58rem] tracking-[0.14em] uppercase mt-1.25
//                             whitespace-nowrap ${
//                           task.late
//                             ? "text-[#C00000]"
//                             : "text-[#141414]/50"
//                         }`}
//                       >
//                         {task.tag}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Black Bottom Export Band */}
//       <div className="bg-sidebar print:hidden">
//         <div className="max-w-155 mx-auto px-6 pt-10 pb-2">
//           <Card className="border border-[#3F7A69] bg-transparent rounded-none p-[26px_24px] shadow-none">
//             <CardContent className="p-0 flex justify-between items-center gap-5.5 flex-wrap">
//               <div>
//                 <span className="font-mono uppercase tracking-[0.18em] text-[0.66rem] font-medium
//                 text-[#A3C1AD] block mb-2.5">
//                   Share with professionals
//                 </span>
//                 <p className="text-[#F4EFE0]/72 text-[0.85rem] max-w-[40ch]">
//                   Exports this pathway with the full session log and attached
//                   documents — status letter, eVisa confirmation, UC claim — as
//                   one PDF pack for social workers and PAs.
//                 </p>
//               </div>
//               <Button
//                 onClick={handleExport}
//                 className="font-mono uppercase tracking-[0.14em] text-[0.66rem] font-medium bg-[#3F7A69]
//                 text-[#F4EFE0] border border-[#3F7A69] hover:bg-transparent hover:text-[#A3C1AD]
//                 transition-colors rounded-none px-6 py-3.25 h-auto"
//               >
//                 <Download className="w-3.5 h-3.5 mr-2" />
//                 Export to PDF
//               </Button>
//             </CardContent>
//           </Card>
//         </div>
//       </div>

//       {/* Footer */}
//       <footer className="bg-sidebar text-[#F4EFE0]/42 text-[0.72rem] py-6.5 pb-10 print:bg-white
//       print:text-[#141414]/50">
//         <div className="max-w-155 mx-auto px-6">
//           Prototype · demo data — tap any step to mark it done or undone.
//         </div>
//       </footer>
//     </div>
//   );
// }





"use client";

import React, { useState, useEffect } from "react";
import { ArrowLeft, Check, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/superbase/clientUtils";
import { toast } from "sonner";
import { useRouter, useParams } from "next/navigation";

const supabase = createClient();

const initialTasks = [
  { id: 1, txt: "UKVI account accessed · eVisa checked", done: true },
  { id: 2, txt: "Share codes explained (work & rent)", done: true },
  { id: 3, txt: "National Insurance number confirmed", done: true },
  { id: 4, txt: "Status letter explained with interpreter", done: true },
  { id: 5, txt: "Bank account opened", done: true },
  { id: 6, txt: "Universal Credit claim made with PA", done: true },
  { id: 7, txt: "Asylum support end date confirmed — no gap", done: true },
  {
    id: 8,
    txt: "File Home Office documents & store copies",
    done: false,
    tag: "Overdue · 04 Aug",
    late: true,
  },
  { id: 9, txt: "College informed · fee status reviewed", done: true },
  { id: 10, txt: "CV updated · right to work in place", done: true },
  { id: 11, txt: "Solicitor confirmed case closure", done: true },
  {
    id: 12,
    txt: "Family reunion referral — discuss & action",
    done: false,
    tag: "Overdue · 08 Aug",
    late: true,
  },
  {
    id: 13,
    txt: "Discuss travel document & home-country risk",
    done: false,
    tag: "Due 15 Aug",
  },
  {
    id: 14,
    txt: "Explore part-time work or apprenticeship",
    done: false,
    tag: "Due 29 Aug",
  },
  {
    id: 15,
    txt: "Set settlement (ILR) reminder for 2031",
    done: false,
    tag: "Due 31 Aug",
  },
  { id: 16, txt: "Pathway plan updated with PA", done: true },
  {
    id: 17,
    txt: "Review housing move-on options",
    done: false,
    tag: "Due 30 Sep",
  },
  {
    id: 18,
    txt: "Sign off Independence Passport — legal & documents",
    done: false,
    tag: "Due 30 Sep",
  },
  { id: 19, txt: "Log all sessions to QA", done: false, tag: "Ongoing" },
];

export default function ViewYpProfile({ id }) {

    const router = useRouter();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState(initialTasks);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        console.log("Fetching data for ID:", id);

        const { data: user, error: userError } = await supabase
          .from("service_user_intake")
          .select("*")
          .eq("id", id)
          .single();

        if (userError) {
          console.error(
            "Supabase Query Error:",
            userError.message,
            userError.details,
          );
          throw userError;
        }

        console.log("Fetched User Data:", user);
        setUserData(user);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchAllData();
    } else {
      console.warn("ViewYpProfile mounted without an 'id' prop.");
      setLoading(false);
    }
  }, [id]);

  const toggleTask = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    );
  };

  const handleExport = () => {
    window.print();
  };

  const doneCount = tasks.filter((t) => t.done).length;
  const totalCount = tasks.length;
  const percentage = Math.round((doneCount / totalCount) * 100);
  const remainingCount = totalCount - doneCount;

  let backUrl = "/yp-pathway";
  if (typeof window !== "undefined") {
    const currentParams = new URLSearchParams(window.location.search);
    const fromMode = currentParams.get("fromMode");
    const fromGov = currentParams.get("fromGov");
    const fromProp = currentParams.get("fromProp");

    const returnParams = new URLSearchParams();
    if (fromMode) returnParams.append("fromMode", fromMode);
    if (fromGov) returnParams.append("fromGov", fromGov);
    if (fromProp) returnParams.append("fromProp", fromProp);

    const queryStr = returnParams.toString();
    if (queryStr) {
      backUrl = `/yp-pathway?${queryStr}`;
    }
  }

  if (loading) {
    return (
      <div className="bg-sidebar text-[#F4EFE0] min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-sidebar text-[#F4EFE0] min-h-screen font-sans antialiased print:bg-white print:text-[#141414]">
      {/* Black Top Band Header */}
      <div className="bg-sidebar print:bg-white border-b border-[#3F7A69]/20 print:border-none">
        <div className="max-w-155 mx-auto px-6 pt-8 pb-11">
          {/* Navigation / Back Button */}
          <div className="mb-8 print:hidden">
            <Button
              variant="ghost"
              onClick={() => router.push(backUrl)}
              className="text-[#A3C1AD] hover:text-[#F4EFE0] hover:bg-[#3F7A69]/20 -ml-3 px-3 transition-colors flex items-center gap-2 text-xs font-mono uppercase tracking-wider"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to List
            </Button>
          </div>

          {/* Avatar */}
          <div className="w-21 h-21 rounded-full overflow-hidden relative mb-6.5 border-[1.5px] border-[#3F7A69] bg-[#3F7A69] flex items-center justify-center shadow-sm">
            <span className="font-serif text-[1.7rem] text-[#F4EFE0] select-none">
              {userData?.service_user_name
                ? userData.service_user_name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .substring(0, 2)
                    .toUpperCase()
                : "YA"}
            </span>
            {userData?.profile_image_url && !imgError && (
              <img
                src={userData.profile_image_url}
                alt={userData?.service_user_name || "User Avatar"}
                onError={() => setImgError(true)}
                className="absolute inset-0 w-full h-full object-cover grayscale contrast-[1.05]"
              />
            )}
            <div className="absolute inset-0 rounded-full bg-[#3F7A69] mix-blend-multiply opacity-30 pointer-events-none" />
          </div>

          {/* Profile Meta Info */}
          <span className="font-mono uppercase tracking-[0.18em] text-[0.66rem] font-medium text-[#A3C1AD] block mb-2 print:text-[#3F7A69]">
            Pathway to independence
          </span>

          <h1 className="font-serif font-normal text-[2.1rem] leading-[1.2] text-[#F4EFE0] print:text-[#141414]">
            {userData?.service_user_name || "Yusuf A."}
          </h1>

          <p className="mt-3.5 text-[#F4EFE0]/60 text-[0.88rem] print:text-[#141414]/70">
            Refugee status granted{" "}
            <b className="text-[#F4EFE0] font-medium print:text-[#141414]">
              14 Jul 2026
            </b>{" "}
            · leave to{" "}
            <b className="text-[#F4EFE0] font-medium print:text-[#141414]">
              2031
            </b>{" "}
            · keyworker{" "}
            <b className="text-[#F4EFE0] font-medium print:text-[#141414]">
              Omar
            </b>
          </p>

          {/* Progress Bar Section */}
          <div className="mt-10 mb-2">
            <div className="flex justify-between items-baseline mb-3">
              <div className="font-serif text-[1.5rem] text-[#F4EFE0] print:text-[#141414]">
                {doneCount}{" "}
                <span className="text-[#F4EFE0]/40 text-[1rem]">
                  of {totalCount} steps
                </span>
              </div>
              <div className="text-[#A3C1AD] font-mono text-[0.7rem] tracking-[0.14em]">
                {percentage}% complete
              </div>
            </div>

            <div className="h-1 bg-[#F4EFE0]/10 w-full rounded-full overflow-hidden">
              <div
                className="h-full bg-[#3F7A69] transition-all duration-500 ease-out rounded-full"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>
      {/* Cream Task Band */}
      <div className="bg-[#F4EFE0] text-[#141414] print:bg-white">
        <div className="max-w-155 mx-auto px-6 pt-11 pb-14">
          <div className="mb-14">
            {/* Group Label */}
            <div
              className="text-[#3F7A69] flex items-baseline gap-3.5 mb-2 after:content-[''] after:flex-1 
            after:h-px after:bg-[#141414]/16"
            >
              <span className="font-mono uppercase tracking-[0.18em] text-[0.66rem] font-medium">
                Pathway
              </span>
              <span className="font-mono uppercase tracking-[0.18em] text-[0.66rem] font-medium text-[#141414]/50">
                {remainingCount} to go
              </span>
            </div>

            {/* Timeline */}
            <div
              className="relative pl-0.5 before:content-[''] before:absolute before:left-2.5 before:top-2 
            before:bottom-2 before:w-[1.5px] before:bg-[#141414]/20 print:before:bg-[#141414]/25"
            >
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => toggleTask(task.id)}
                  className="group relative flex gap-5 items-start py-3.25 cursor-pointer select-none"
                >
                  {/* Ring / Check Circle */}
                  <div
                    className={`w-4.25 h-4.25 rounded-full border-[1.5px] shrink-0 mt-0.75 flex 
                        items-center justify-center text-[9px] relative z-10 transition-colors duration-200 ${
                          task.done
                            ? "bg-[#3F7A69] border-[#3F7A69] text-[#F4EFE0] print:text-white"
                            : "border-[#141414]/40 bg-[#F4EFE0] group-hover:border-[#3F7A69] print:bg-white"
                        }`}
                  >
                    {task.done && <Check className="w-3 h-3 stroke-3" />}
                  </div>

                  {/* Task Description */}
                  <div className="flex-1">
                    <div
                      className={`text-[16px] leading-[1.6] transition-colors ${
                        task.done
                          ? "text-[#141414]/45 print:text-[#141414]/50"
                          : "text-[#141414]"
                      }`}
                    >
                      {task.txt}
                    </div>
                    {task.tag && (
                      <div
                        className={`font-mono text-[0.58rem] tracking-[0.14em] uppercase mt-1.25 
                            whitespace-nowrap ${
                              task.late ? "text-[#C00000]" : "text-[#141414]/50"
                            }`}
                      >
                        {task.tag}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Black Bottom Export Band */}
      <div className="bg-sidebar print:hidden">
        <div className="max-w-155 mx-auto px-6 pt-10 pb-2">
          <Card className="border border-[#3F7A69] bg-transparent rounded-none p-[26px_24px] shadow-none">
            <CardContent className="p-0 flex justify-between items-center gap-5.5 flex-wrap">
              <div>
                <span
                  className="font-mono uppercase tracking-[0.18em] text-[0.66rem] font-medium 
                text-[#A3C1AD] block mb-2.5"
                >
                  Share with professionals
                </span>
                <p className="text-[#F4EFE0]/72 text-[0.85rem] max-w-[40ch]">
                  Exports this pathway with the full session log and attached
                  documents — status letter, eVisa confirmation, UC claim — as
                  one PDF pack for social workers and PAs.
                </p>
              </div>
              <Button
                onClick={handleExport}
                className="font-mono uppercase tracking-[0.14em] text-[0.66rem] font-medium bg-[#3F7A69] 
                text-[#F4EFE0] border border-[#3F7A69] hover:bg-transparent hover:text-[#A3C1AD] 
                transition-colors rounded-none px-6 py-3.25 h-auto"
              >
                <Download className="w-3.5 h-3.5 mr-2" />
                Export to PDF
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <footer
        className="bg-sidebar text-[#F4EFE0]/42 text-[0.72rem] py-6.5 pb-10 print:bg-white 
      print:text-[#141414]/50"
      >
        <div className="max-w-155 mx-auto px-6">
          Prototype · demo data — tap any step to mark it done or undone.
        </div>
      </footer>
    </div>
  );
}
