// "use client";
// import React, { useState, useEffect } from "react";
// import Link from "next/link";
// import { Button } from "@/components/ui/button";
// import { motion, AnimatePresence } from "framer-motion";
// import { supabase } from "@/lib/supabase";
// import { Menu, X } from "lucide-react";

// const Navbar = () => {
//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     // Check current session
//     const getSession = async () => {
//       const { data: { session } } = await supabase.auth.getSession();
//       setUser(session?.user ?? null);
//       setLoading(false);
//     };

//     getSession();

//     // Listen for auth changes
//     const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
//       setUser(session?.user ?? null);
//     });

//     return () => subscription.unsubscribe();
//   }, []);

//   // Lock scroll when mobile menu is open
//   useEffect(() => {
//     document.body.style.overflow = mobileOpen ? "hidden" : "unset";
//   }, [mobileOpen]);

//   const navLinks = [
//     { name: "Our Story", href: "#story" },
//     { name: "Watch", href: "#video" },
//     { name: "Social", href: "#connect" },
//   ];

//   return (
//     <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
//       <div className="container mx-auto flex h-16 items-center justify-between px-6">
        
//         {/* Logo — circle + point */}
//         <Link href="/" className="flex items-center gap-2 transition-transform hover:-translate-y-0.5">
//           <span className="flex h-7 w-7 items-center justify-center rounded-full border border-foreground/70">
//             <span className="block h-1.5 w-1.5 rounded-full bg-foreground" />
//           </span>
//           <span className="text-sm font-medium tracking-tight text-foreground">
//             Kenley Group
//           </span>
//         </Link>

//         {/* Desktop Links */}
//         <div className="hidden items-center gap-8 md:flex">
//           {navLinks.map((link) => (
//             <a
//               key={link.name}
//               href={link.href}
//               className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground"
//             >
//               {link.name}
//             </a>
//           ))}
//         </div>

//         {/* Action Buttons */}
//         <div className="hidden items-center gap-4 md:flex">
//           {!loading && (
//             <>
//               {user ? (
//                 <>
//                   <Link href="/portal">
//                     <Button variant="ghost" size="sm" className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground">
//                       Portal
//                     </Button>
//                   </Link>
//                   <Link href="/dashboard">
//                     <Button size="sm" className="bg-primary text-primary-foreground shadow-sm hover:opacity-90">
//                       Dashboard
//                     </Button>
//                   </Link>
//                 </>
//               ) : (
//                 <Link href="/login">
//                   <Button size="sm" className="bg-primary text-primary-foreground shadow-sm hover:opacity-90">
//                     Log In
//                   </Button>
//                 </Link>
//               )}
//             </>
//           )}
//         </div>

//         {/* Mobile Toggle */}
//         <button
//           className="flex h-10 w-10 items-center justify-center rounded-md text-foreground md:hidden hover:bg-accent"
//           onClick={() => setMobileOpen(!mobileOpen)}
//         >
//           {mobileOpen ? <X size={20} /> : <Menu size={20} />}
//         </button>
//       </div>

//       {/* Mobile Menu */}
//       <AnimatePresence>
//         {mobileOpen && (
//           <motion.div
//             initial={{ opacity: 0, y: -10 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -10 }}
//             className="fixed inset-x-0 top-16 z-40 border-b border-border bg-background px-6 py-8 md:hidden"
//           >
//             <div className="flex flex-col gap-6">
//               {navLinks.map((link) => (
//                 <a
//                   key={link.name}
//                   href={link.href}
//                   onClick={() => setMobileOpen(false)}
//                   className="text-sm font-medium uppercase tracking-widest text-foreground hover:text-primary"
//                 >
//                   {link.name}
//                 </a>
//               ))}
              
//               <div className="flex flex-col gap-3 pt-4 border-t border-border">
//                 {!loading && (
//                   user ? (
//                     <>
//                       <Link href="/portal" onClick={() => setMobileOpen(false)}>
//                         <Button variant="outline" className="w-full justify-center text-xs font-medium uppercase tracking-widest">
//                           Portal
//                         </Button>
//                       </Link>
//                       <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
//                         <Button className="w-full justify-center bg-primary text-primary-foreground">
//                           Dashboard
//                         </Button>
//                       </Link>
//                     </>
//                   ) : (
//                     <Link href="/login" onClick={() => setMobileOpen(false)}>
//                       <Button className="w-full justify-center bg-primary text-primary-foreground">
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

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Array of your core navigation page hashes
  const navLinks = [
    { name: "Platform", href: "#platform" },
    { name: "Compliance", href: "#compliance" },
    { name: "Where we operate", href: "#operate" },
  ];

  useEffect(() => {
    // Check initial session state
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen to authentication changes dynamically
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-[rgba(244,239,224,0.86)] backdrop-blur-md">
      <div className="wrap nav flex items-center justify-between h-[74px]">
        {/* Brand Identity Branding Logo */}
        <a href="#" className="mark text-[27px] tracking-[0.3px]">
          Regwell
        </a>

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
          <li>
            <a href="#demo" className="btn">
              Request a demo
            </a>
          </li>
          {!loading && (
            <>
              {user ? (
                <>
                  {/* <Link href="/portal">
                    <Button variant="ghost" size="sm" className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground hover:text-foreground">
                      Portal
                    </Button>
                  </Link> */}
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
          className="flex h-10 w-10 items-center justify-center rounded-md text-foreground md:hidden hover:bg-accent transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation menu"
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
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="fixed inset-x-0 top-[74px] z-40 border-b border-border bg-background px-6 py-8 md:hidden"
          >
            <div className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium uppercase tracking-widest text-foreground hover:text-primary transition-colors"
                >
                  {link.name}
                </a>
              ))}
              
              <div className="flex flex-col gap-3 pt-4 border-t border-border">
                <ul>
                  <li>
                    <a href="#demo" className="btn">
                      Request a demo
                    </a>
                  </li>
                </ul>
                {!loading && (
                  user ? (
                    <>
                      {/* <Link href="/portal" onClick={() => setMobileOpen(false)}>
                        <Button variant="outline" className="w-full justify-center text-xs font-medium uppercase tracking-widest">
                          Portal
                        </Button>
                      </Link> */}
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
    </header>
  );
}