"use client";

import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

export interface PillTabOption<T extends string> {
  id: T;
  label: ReactNode;
}

interface SpringPillTabsProps<T extends string> {
  groupId: string;
  options: readonly PillTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  variant?: "light" | "dark" | "compact";
  className?: string;
}

const SPRING = { type: "spring", stiffness: 320, damping: 30 } as const;

export function SpringPillTabs<T extends string>({
  groupId,
  options,
  value,
  onChange,
  ariaLabel,
  variant = "light",
  className = "",
}: SpringPillTabsProps<T>) {
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState<T | null>(null);

  const isDark = variant === "dark";
  const isCompact = variant === "compact";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onMouseLeave={() => setHovered(null)}
      className={`flex flex-nowrap overflow-x-auto sm:flex-wrap sm:overflow-visible items-center gap-2 pb-1 sm:pb-0 ${className}`}
    >
      {options.map((opt) => {
        const isSelected = value === opt.id;
        const isHovered = hovered === opt.id && !isSelected;

        const baseBtn = isDark
          ? "rounded-t-xl rounded-b-md px-3.5 sm:px-4 py-2 text-[11px] tracking-[0.14em] sm:tracking-[0.16em] uppercase shrink-0 whitespace-nowrap"
          : isCompact
            ? "rounded-t-xl rounded-b-md px-3.5 sm:px-4 py-2 text-[11px] tracking-[0.14em] uppercase shrink-0 whitespace-nowrap"
            : "rounded-t-xl rounded-b-md px-4 sm:px-5 py-2.5 font-mono text-xs tracking-[0.14em] uppercase shrink-0 whitespace-nowrap";

        const colorClass = isDark
          ? isSelected
            ? "text-[#131313] font-semibold"
            : "text-white/75 hover:text-white border border-white/15 bg-white/5"
          : isSelected
            ? "text-white"
            : "bg-white/55 text-[#131313]/75 border border-[#131313]/15 hover:text-[#131313]";

        const activePillClass = isDark
          ? "rounded-t-xl rounded-b-md bg-[#F5F5F5]"
          : isCompact
            ? "rounded-t-xl rounded-b-md bg-[#131313]/90"
            : "rounded-t-xl rounded-b-md bg-[#131313]";

        const hoverPillClass = isDark
          ? "rounded-t-xl rounded-b-md bg-white/15"
          : isCompact
            ? "rounded-t-xl rounded-b-md bg-[#131313]/8"
            : "rounded-t-xl rounded-b-md bg-[#131313]/8";

        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onMouseEnter={() => setHovered(opt.id)}
            onClick={() => onChange(opt.id)}
            className={`relative cursor-pointer backdrop-blur-xl transition-colors ${baseBtn} ${colorClass}`}
          >
            {isHovered && !shouldReduceMotion && (
              <motion.span
                layoutId={`${groupId}-hover`}
                transition={SPRING}
                className={`absolute inset-0 -z-0 ${hoverPillClass}`}
              />
            )}
            {isSelected && (
              <motion.span
                layoutId={`${groupId}-active`}
                transition={shouldReduceMotion ? { duration: 0 } : SPRING}
                className={`absolute inset-0 -z-0 shadow-sm ${activePillClass}`}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
