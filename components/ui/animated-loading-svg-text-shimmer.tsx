"use client";

import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnimatedLoadingSvgTextShimmerProps {
  text?: string;
  className?: string;
}

/**
 * Minimal animated SVG + "Cooking" text shimmer loader.
 */
export function AnimatedLoadingSvgTextShimmer({
  text = "Cooking",
  className,
}: AnimatedLoadingSvgTextShimmerProps) {
  return (
    <div
      className={cn("inline-flex items-center gap-2.5 select-none", className)}
      role="status"
      aria-live="polite"
    >
      {/* Animated swirling / magnifying SVG stroke matching @zochory */}
      <svg
        className="h-4 w-4 shrink-0 text-white"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <g className="origin-center animate-spin" style={{ animationDuration: "1.6s" }}>
          <circle
            cx="11"
            cy="11"
            r="6.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeOpacity="0.3"
          />
          <path
            d="M11 4.5a6.5 6.5 0 0 1 6.5 6.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M6.2 15.2a6.5 6.5 0 0 1 0-8.4"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeOpacity="0.75"
          />
        </g>
        <path
          d="M15.8 15.8 19.5 19.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      <span className="shimmer-loading-text text-[15px] font-medium tracking-[-0.01em] leading-none">
        {text}
      </span>

      <ChevronRight
        className="h-3.5 w-3.5 text-white/45 shrink-0"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </div>
  );
}
