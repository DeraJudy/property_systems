// "use client";
// import { useState, useEffect } from "react";

// const Footer = () => {
//   const [year, setYear] = useState("");

//   // Ensuring the year is handled on the client-side to prevent hydration mismatch
//   useEffect(() => {
//     setYear(new Date().getFullYear().toString());
//   }, []);

//   return (
//     <footer className="border-t border-border bg-background py-16 px-6 md:px-12">
//       <div className="container mx-auto flex flex-col items-center justify-between gap-8 md:flex-row">
//         {/* Brand signature — circle + point */}
//         <div className="flex items-center gap-2">
//           <span className="flex h-7 w-7 items-center justify-center rounded-full border border-foreground/70">
//             <span className="block h-1.5 w-1.5 rounded-full bg-foreground" />
//           </span>
//           <span className="font-serif text-xl tracking-tight text-foreground">
//             Kenley Group
//           </span>
//         </div>

//         {/* Legal & copyright */}
//         <div className="flex flex-col items-center gap-2 md:items-end">
//           <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground/70">
//             Social care · Housing · Development
//           </p>
//           <p className="text-xs font-medium text-muted-foreground">
//             © {year || "2026"} Kenley Group — All rights reserved.
//           </p>
//         </div>
//       </div>
//     </footer>
//   );
// };

// export default Footer;


"use client";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="foot">
          <div>
            <div className="mark">Regwell</div>
            <div className="tag">Property &amp; regulatory oversight</div>
          </div>
          <nav>
            <div>
              <h4>Platform</h4>
              <ul>
                <li><a href="#platform">How it works</a></li>
                <li><a href="#compliance">Compliance coverage</a></li>
                <li><a href="#operate">Where we operate</a></li>
              </ul>
            </div>
            <div>
              <h4>Company</h4>
              <ul>
                <li><a href="#">About</a></li>
                <li><a href="#demo">Request a demo</a></li>
                <li><a href="mailto:hello@regwell.io">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4>Regions</h4>
              <ul>
                <li><a href="#operate">United Kingdom</a></li>
                <li><a href="#operate">Saudi Arabia</a></li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="foot-base">
          <span>© 2026 Regwell. All rights reserved.</span>
          <span>Privacy · Terms</span>
        </div>
      </div>
    </footer>
  );
}