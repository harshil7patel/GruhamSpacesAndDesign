"use client";

import { LiquidGlassViewSwitcher } from "@/components/ui/apple-liquid-glass-switcher";

interface ViewModeToggleProps {
  groupId: string;
  value: "gallery" | "list";
  onChange: (value: "gallery" | "list") => void;
  tone?: "light" | "dark";
}

export function ViewModeToggle({
  value,
  onChange,
  tone = "light",
}: ViewModeToggleProps) {
  return (
    <LiquidGlassViewSwitcher
      value={value}
      onValueChange={onChange}
      tone={tone}
    />
  );
}
