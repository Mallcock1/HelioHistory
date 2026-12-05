"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { BRAND_MARK_SVG, BRAND_MARK_VIEWBOX } from "@/lib/brand-mark";
import { useTheme } from "@/lib/theme";

const NAV_ITEMS = [
  { href: "/", label: "Timeline" },
  { href: "/events", label: "Table" },
  { href: "/analyse", label: "Analyse" },
  { href: "/compare", label: "Compare" },
  { href: "/about", label: "About" },
];

function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={BRAND_MARK_VIEWBOX}
      fill="none"
      className={className}
      aria-hidden="true"
      // Static constant from src/lib/brand-mark.ts, shared with the favicon build.
      dangerouslySetInnerHTML={{ __html: BRAND_MARK_SVG }}
    />
  );
}

export default function NavBar() {
  const pathname = usePathname();
  const { toggleTheme, isDark } = useTheme();

  return (
    <header className="flex-none h-16 px-6 flex items-center justify-between border-b border-overlay/[0.06] z-30 bg-background/70 backdrop-blur-xl">
      <div className="flex items-center gap-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-9 h-9 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-solar/20 blur-md group-hover:bg-solar/30 transition-colors" />
            <BrandMark className="w-9 h-9 relative" />
          </div>
          <div className="flex flex-col">
            <h1 className="heading-display text-[15px] text-foreground tracking-wide leading-tight">
              HelioHistory
            </h1>
            <span className="text-[11px] text-foreground/55 tracking-widest uppercase leading-tight">
              A space weather living archive
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-0.5">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "px-3.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200",
                pathname === item.href
                  ? "bg-overlay/[0.08] text-foreground shadow-sm shadow-overlay/5"
                  : "text-foreground/60 hover:text-foreground/90 hover:bg-overlay/[0.04]"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-5 text-[12px] text-foreground/55">
        <button
          onClick={toggleTheme}
          className="bg-overlay/5 hover:bg-overlay/10 rounded-md p-1.5 transition-colors"
          aria-label="Toggle theme"
        >
          {isDark ? (
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <circle cx="10" cy="10" r="4" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                <line
                  key={angle}
                  x1={10 + 5.5 * Math.cos((angle * Math.PI) / 180)}
                  y1={10 + 5.5 * Math.sin((angle * Math.PI) / 180)}
                  x2={10 + 7.5 * Math.cos((angle * Math.PI) / 180)}
                  y2={10 + 7.5 * Math.sin((angle * Math.PI) / 180)}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ))}
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
