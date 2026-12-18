// The Regwell logo: the hand-drawn house from the old Regwell sign-in page, with "Regwell" set
// the same way ("Reg" bold, "well" softer). Shared with the new Regwell (same file there).

import { useId } from "react";
import { Libre_Baskerville } from "next/font/google";
import { LOGO_LINES, LOGO_WASHES } from "@/lib/regwellLogoArt";

const logoFont = Libre_Baskerville({ subsets: ["latin"], weight: ["400", "700"], display: "swap" });

type Tone = "dark" | "light";

/** Just the house. `tone` is the background it sits on: pencil lines are cream on dark, ink on light. */
export function RegwellMark({ tone = "dark", className = "" }: { tone?: Tone; className?: string }) {
  const filterId = `regwell-wash-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ink = tone === "dark" ? "#F4EFE0" : "#1A1917";

  return (
    // Cropped to the drawing (the old page's 200×170 canvas had empty space around it).
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="12 32 176 124" className={className} aria-hidden="true" focusable="false">
      <defs>
        <filter id={filterId} x="-45%" y="-45%" width="190%" height="190%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.05000" numOctaves={4} seed={7} result="c" />
          <feDisplacementMap in="SourceGraphic" in2="c" scale="6.00" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.1667" numOctaves={3} seed={10} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.5 -0.18" result="ga" />
          <feComposite in="ga" in2="d" operator="in" result="gm" />
          <feGaussianBlur in="d" stdDeviation="0.60" result="s" />
          <feMerge>
            <feMergeNode in="s" />
            <feMergeNode in="gm" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>
        {LOGO_WASHES.map(({ kind, attrs }, i) =>
          kind === "ellipse" ? <ellipse key={i} {...attrs} /> : <path key={i} {...attrs} />,
        )}
      </g>
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        {LOGO_LINES.map(([d, width, opacity], i) => (
          <path key={i} d={d} strokeWidth={width} strokeOpacity={opacity} />
        ))}
      </g>
    </svg>
  );
}

/** "Regwell" in the logo's lettering. Size it with a text-size class. */
export function RegwellWordmark({ tone = "dark", className = "" }: { tone?: Tone; className?: string }) {
  return (
    <span className={`${logoFont.className} font-bold tracking-[0.005em] transition-colors duration-200 group-hover/logo:text-[#A3C1AD] ${className}`}>
      Reg
      <span className={`font-normal ${tone === "dark" ? "opacity-55" : "opacity-60"}`}>well</span>
    </span>
  );
}

/**
 * House and name together. `layout="row"` puts them side by side (headers);
 * `layout="stack"` puts the name under the house (sign-in page, footer).
 */
export default function RegwellLogo({
  tone = "dark",
  layout = "row",
  markClassName,
  textClassName,
  className = "",
}: {
  tone?: Tone;
  layout?: "row" | "stack";
  markClassName?: string;
  textClassName?: string;
  className?: string;
}) {
  const stacked = layout === "stack";
  return (
    <span
      className={`group/logo ${stacked ? "inline-flex flex-col items-center gap-1" : "inline-flex items-center gap-2.5"} ${className}`}
      aria-label="Regwell"
      role="img"
    >
      <RegwellMark
        tone={tone}
        className={`transition-transform duration-300 group-hover/logo:scale-[1.02] ${markClassName ?? (stacked ? "h-24 w-auto" : "h-10 w-auto")}`}
      />
      <RegwellWordmark tone={tone} className={textClassName ?? (stacked ? "text-[26px]" : "text-[24px]")} />
    </span>
  );
}
