"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface FlowButtonProps {
  text?: string;
  href?: string;
  variant?: "light" | "dark";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
}

export function FlowButton({
  text = "Modern Button",
  href,
  variant = "light",
  className,
  onClick,
  type = "button",
}: FlowButtonProps) {
  const isDark = variant === "dark";

  const sharedClasses = cn(
    "group/flowbtn relative inline-flex items-center justify-center gap-1 overflow-hidden rounded-[100px] border-[1.5px] bg-transparent px-9 py-3.5 text-xs tracking-[0.16em] uppercase font-semibold cursor-pointer transition-all duration-[600ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:border-transparent hover:text-white hover:rounded-[12px] active:border-transparent active:text-white active:rounded-[12px] active:scale-[0.95]",
    isDark
      ? "border-white/30 text-[#F5F5F5]"
      : "border-[#333333]/40 text-[#111111]",
    className
  );

  const arrowColor = isDark
    ? "stroke-[#F5F5F5] group-hover/flowbtn:stroke-white group-active/flowbtn:stroke-white"
    : "stroke-[#111111] group-hover/flowbtn:stroke-white group-active/flowbtn:stroke-white";

  const content = (
    <>
      {/* Left arrow (arr-2) */}
      <ArrowRight
        className={cn(
          "absolute w-4 h-4 left-[-25%] fill-none z-[9] group-hover/flowbtn:left-4 group-active/flowbtn:left-4 transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
          arrowColor
        )}
        aria-hidden
      />

      {/* Text */}
      <span className="relative z-[1] -translate-x-2.5 group-hover/flowbtn:translate-x-2.5 group-active/flowbtn:translate-x-2.5 transition-all duration-[800ms] ease-out whitespace-nowrap">
        {text}
      </span>

      {/* Expanding circle */}
      <span
        className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-[50%] opacity-0 group-hover/flowbtn:w-[340px] group-hover/flowbtn:h-[340px] group-hover/flowbtn:opacity-100 group-active/flowbtn:w-[340px] group-active/flowbtn:h-[340px] group-active/flowbtn:opacity-100 transition-all duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)]",
          isDark ? "bg-[#6366F1]" : "bg-[#111111]"
        )}
        aria-hidden
      />

      {/* Right arrow (arr-1) */}
      <ArrowRight
        className={cn(
          "absolute w-4 h-4 right-4 fill-none z-[9] group-hover/flowbtn:right-[-25%] group-active/flowbtn:right-[-25%] transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
          arrowColor
        )}
        aria-hidden
      />
    </>
  );

  if (href) {
    return (
      <Link href={href} className={sharedClasses} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} className={sharedClasses} onClick={onClick}>
      {content}
    </button>
  );
}
