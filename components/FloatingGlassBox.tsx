"use client";

import type { ReactNode } from "react";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import { cn } from "@/lib/utils";

interface FloatingGlassBoxProps {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  tone?: "light" | "dark";
  intensity?: number;
  hoverLift?: boolean;
  allowOverflow?: boolean;
}

/**
 * 3D floating transparent glass box with subtle Gruham indigo/gold GlowingEffect
 * border highlight and multi-layer elevation depth.
 */
export function FloatingGlassBox({
  children,
  className,
  innerClassName,
  tone = "light",
  intensity = 0.42,
  hoverLift = true,
  allowOverflow = false,
}: FloatingGlassBoxProps) {
  return (
    <div
      className={cn(
        "group relative rounded-3xl p-1.5 border backdrop-blur-xl transition-all duration-300 ease-out will-change-transform",
        tone === "dark"
          ? "bg-[#131313]/35 border-white/15 shadow-[0_22px_55px_-14px_rgba(0,0,0,0.45),0_4px_18px_-4px_rgba(99,102,241,0.14),inset_0_1px_0_rgba(255,255,255,0.18)]"
          : "bg-white/25 border-white/75 shadow-[0_20px_50px_-14px_rgba(19,19,19,0.14),0_6px_20px_-6px_rgba(99,102,241,0.09),inset_0_1px_0_rgba(255,255,255,0.9)]",
        hoverLift &&
          (tone === "dark"
            ? "hover:-translate-y-1.5 hover:shadow-[0_30px_65px_-14px_rgba(0,0,0,0.55),0_10px_28px_-6px_rgba(99,102,241,0.22)]"
            : "hover:-translate-y-1.5 hover:shadow-[0_30px_65px_-14px_rgba(19,19,19,0.2),0_10px_28px_-6px_rgba(99,102,241,0.18)]"),
        className
      )}
    >
      <GlowingEffect
        blur={2}
        spread={30}
        proximity={56}
        inactiveZone={0.18}
        borderWidth={1.5}
        intensity={intensity}
        variant="gruham"
        glow
        disabled={false}
      />
      <div
        className={cn(
          "relative h-full w-full rounded-[20px] border backdrop-blur-2xl transition-colors duration-300",
          allowOverflow ? "overflow-visible" : "overflow-hidden",
          tone === "dark"
            ? "bg-[#0D0C0A]/72 border-white/12 text-[#F5F4F0]"
            : "bg-white/38 border-white/65 text-[#131313] group-hover:bg-white/52",
          innerClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}
