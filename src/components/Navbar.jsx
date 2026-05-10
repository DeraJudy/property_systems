// "use client";
// import React, { useState, useEffect } from "react";
// import Link from "next/link";
// import { Button } from "@/components/ui/button";
// import { motion, AnimatePresence } from "framer-motion";
// import { supabase } from "@/lib/supabase"; // Ensure this path is correct

// const Navbar = () => {
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     // 1. Check current session
//     const getSession = async () => {
//       const { data: { session } } = await supabase.auth.getSession();
//       setUser(session?.user ?? null);
//       setLoading(false);
//     };

//     getSession();

//     // 2. Listen for auth changes (login/logout)
//     const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
//       setUser(session?.user ?? null);
//     });

//     return () => subscription.unsubscribe();
//   }, []);

//   useEffect(() => {
//     if (mobileOpen) {
//       document.body.style.overflow = "hidden";
//     } else {
//       document.body.style.overflow = "unset";
//     }
//   }, [mobileOpen]);

//   const navLinks = [
//     { name: "Our Story", href: "#story" },
//     { name: "Watch", href: "#video" },
//     { name: "Social", href: "#connect" },
//   ];

//   return (
//     <nav className="sticky top-0 z-100 border-b border-white/5 bg-background/90 shadow-2xl backdrop-blur-md">
//       <div className="container mx-auto flex h-20 items-center justify-between px-6 md:px-12">
//         {/* Logo */}
//         <Link href="/" className="z-110 group">
//           <span className="text-xl font-black tracking-tighter uppercase transition-transform group-hover:-translate-y-0.5 inline-block">
//             Kenley Group
//           </span>
//         </Link>

//         {/* Desktop Links */}
//         <div className="hidden items-center gap-12 md:flex">
//           {navLinks.map((link) => (
//             <a
//               key={link.name}
//               href={link.href}
//               className="relative text-[11px] font-bold uppercase tracking-[0.3em] text-gray-400 hover:text-white transition-colors group"
//             >
//               {link.name}
//               <span className="absolute -bottom-1 left-0 h-px w-0 bg-white transition-all group-hover:w-full" />
//             </a>
//           ))}
//         </div>

//         {/* Dynamic Desktop Auth Buttons */}
//         <div className="hidden items-center gap-6 md:flex">
//           {!loading && (
//             <>
//               {user ? (
//                 <>
//                   <Link href="/portal">
//                     <Button variant="ghost" className="font-bold text-xs uppercase tracking-widest text-gray-400 hover:text-white hover:bg-white/5">
//                       Portal
//                     </Button>
//                   </Link>
//                   <Link href="/dashboard">
//                     <Button className="h-12 px-10 rounded-xl text-sm font-bold bg-white text-black shadow-xl hover:bg-gray-200 transition-all">
//                       Dashboard
//                     </Button>
//                   </Link>
//                 </>
//               ) : (
//                 <Link href="/login">
//                   <Button className="h-12 px-10 rounded-xl text-sm font-bold bg-black text-white shadow-xl hover:bg-black/80 transition-all">
//                     Log In
//                   </Button>
//                 </Link>
//               )}
//             </>
//           )}
//         </div>

//         {/* Mobile Toggle */}
//         <button
//           className="relative z-110 flex h-12 w-12 items-center justify-center md:hidden"
//           onClick={() => setMobileOpen(!mobileOpen)}
//         >
//           <div className="relative h-6 w-6">
//             <motion.span 
//                animate={mobileOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -4 }}
//                className="absolute inset-0 m-auto h-0.5 w-6 bg-black rounded-full" 
//             />
//             <motion.span 
//                animate={mobileOpen ? { rotate: -45, y: 0 } : { rotate: 0, y: 4 }}
//                className="absolute inset-0 m-auto h-0.5 w-6 bg-black rounded-full" 
//             />
//           </div>
//         </button>
//       </div>

//       {/* Mobile Menu Overlay */}
//       <AnimatePresence>
//         {mobileOpen && (
//           <motion.div
//             initial={{ opacity: 0, x: "100%" }}
//             animate={{ opacity: 1, x: 0 }}
//             exit={{ opacity: 0, x: "100%" }}
//             transition={{ type: "spring", damping: 25, stiffness: 200 }}
//             className="fixed inset-0 z-100 flex flex-col bg-background/90 md:hidden"
//           >
//             <div className="flex flex-col h-full pt-32 px-10 pb-16">
//               <div className="space-y-10">
//                 {navLinks.map((link, i) => (
//                   <motion.div
//                     key={link.name}
//                     initial={{ opacity: 0, x: 20 }}
//                     animate={{ opacity: 1, x: 0 }}
//                     transition={{ delay: 0.1 + i * 0.1 }}
//                   >
//                     <a
//                       href={link.href}
//                       onClick={() => setMobileOpen(false)}
//                       className="text-xl font-black tracking-tighter text-black"
//                     >
//                       {link.name}
//                     </a>
//                   </motion.div>
//                 ))}
//               </div>

//               <div className="mt-auto flex flex-col gap-4">
//                 {!loading && (
//                   user ? (
//                     <>
//                       <Link href="/portal" onClick={() => setMobileOpen(false)}>
//                         <Button variant="outline" className="h-16 w-full rounded-2xl text-lg font-bold border-black/10 text-black">
//                           Portal
//                         </Button>
//                       </Link>
//                       <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
//                         <Button className="h-16 w-full rounded-2xl text-lg font-bold bg-black text-white shadow-xl">
//                           Dashboard
//                         </Button>
//                       </Link>
//                     </>
//                   ) : (
//                     <Link href="/login" onClick={() => setMobileOpen(false)}>
//                       <Button className="h-16 w-full rounded-2xl text-lg font-bold bg-black text-white shadow-xl">
//                         Log In
//                       </Button>
//                     </Link>
//                   )
//                 )}
//               </div>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </nav>
//   );
// };

// export default Navbar;

"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { Menu, X } from "lucide-react";

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check current session
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "unset";
  }, [mobileOpen]);

  const navLinks = [
    { name: "Our Story", href: "#story" },
    { name: "Watch", href: "#video" },
    { name: "Social", href: "#connect" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        
        {/* Logo — circle + point */}
        <Link href="/" className="flex items-center gap-2 transition-transform hover:-translate-y-0.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-foreground/70">
            <span className="block h-1.5 w-1.5 rounded-full bg-foreground" />
          </span>
          <span className="text-sm font-medium tracking-tight text-foreground">
            Kenley Group
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="hidden items-center gap-4 md:flex">
          {!loading && (
            <>
              {user ? (
                <>
                  <Link href="/portal">
                    <Button variant="ghost" size="sm" className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground">
                      Portal
                    </Button>
                  </Link>
                  <Link href="/dashboard">
                    <Button size="sm" className="bg-primary text-primary-foreground shadow-sm hover:opacity-90">
                      Dashboard
                    </Button>
                  </Link>
                </>
              ) : (
                <Link href="/login">
                  <Button size="sm" className="bg-primary text-primary-foreground shadow-sm hover:opacity-90">
                    Log In
                  </Button>
                </Link>
              )}
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          className="flex h-10 w-10 items-center justify-center rounded-md text-foreground md:hidden hover:bg-accent"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed inset-x-0 top-16 z-40 border-b border-border bg-background px-6 py-8 md:hidden"
          >
            <div className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium uppercase tracking-widest text-foreground hover:text-primary"
                >
                  {link.name}
                </a>
              ))}
              
              <div className="flex flex-col gap-3 pt-4 border-t border-border">
                {!loading && (
                  user ? (
                    <>
                      <Link href="/portal" onClick={() => setMobileOpen(false)}>
                        <Button variant="outline" className="w-full justify-center text-xs font-medium uppercase tracking-widest">
                          Portal
                        </Button>
                      </Link>
                      <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                        <Button className="w-full justify-center bg-primary text-primary-foreground">
                          Dashboard
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      <Button className="w-full justify-center bg-primary text-primary-foreground">
                        Log In
                      </Button>
                    </Link>
                  )
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;