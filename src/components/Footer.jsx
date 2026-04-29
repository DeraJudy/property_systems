// "use client";
// import { useState, useEffect } from "react";

// const Footer = () => {
//   const [year, setYear] = useState("");

//   // Use useEffect to set the year only after the component mounts on the client
//   useEffect(() => {
//     setYear(new Date().getFullYear().toString());
//   }, []);

//   return (
//     /* Increased py-10 to py-16 or py-20 for more vertical padding */
//     /* Added px-8 for more horizontal breathing room on small screens */
//     <footer className="border-t border-border/50 bg-background py-16 px-8">
//       <div className="container mx-auto flex flex-col items-center justify-between gap-6 md:flex-row">
//         <span className="text-xl font-black tracking-tight text-foreground">
//           Kenley Group
//         </span>
        
//         <p className="text-sm text-muted-foreground">
//           © {year || "2026"} Kenley Group — All Rights Reserved.
//         </p>
//       </div>
//     </footer>
//   );
// };

// export default Footer;

"use client";
import { useState, useEffect } from "react";

const Footer = () => {
  const [year, setYear] = useState("");

  // Ensuring the year is handled on the client-side to prevent hydration mismatch
  useEffect(() => {
    setYear(new Date().getFullYear().toString());
  }, []);

  return (
    <footer className="border-t border-border bg-background py-16 px-6 md:px-12">
      <div className="container mx-auto flex flex-col items-center justify-between gap-8 md:flex-row">
        {/* Brand Signature */}
        <span className="text-xl font-black tracking-tighter text-primary">
          Kenley Group
        </span>
        
        {/* Legal & Copyright */}
        <div className="flex flex-col items-center gap-2 md:items-end">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/60">
            Social Care · Housing · Development
          </p>
          <p className="text-xs font-medium text-muted-foreground">
            © {year || "2026"} Kenley Group — All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;