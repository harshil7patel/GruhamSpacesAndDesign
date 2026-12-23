"use client";

import { memo, useCallback, useEffect, useRef } from "react";
import { animate } from "framer-motion";
import { cn } from "@/lib/utils";

export interface GlowingEffectProps {
  blur?: number;
  inactiveZone?: number;
  proximity?: number;
  spread?: number;
  variant?: "gruham" | "default" | "white";
  glow?: boolean;
  className?: string;
  disabled?: boolean;
  movementDuration?: number;
  borderWidth?: number;
  /** Peak opacity multiplier [0..1] for border glow visibility (default 0.78). */
  intensity?: number;
}

const GRUHAM_CONIC = `conic-gradient(
  from calc((var(--start, 0) - var(--spread, 42)) * 1deg),
  transparent 0deg,
  rgba(99, 102, 241, 0.85) calc(var(--spread, 42) * 0.45deg),
  rgba(198, 164, 100, 0.95) calc(var(--spread, 42) * 1deg),
  rgba(129, 140, 248, 0.9) calc(var(--spread, 42) * 1.55deg),
  transparent calc(var(--spread, 42) * 2deg)
)`;

const DEFAULT_CONIC = `conic-gradient(
  from calc((var(--start, 0) - var(--spread, 42)) * 1deg),
  transparent 0deg,
  #dd7bbb calc(var(--spread, 42) * 0.5deg),
  #d79f1e calc(var(--spread, 42) * 1deg),
  #5a922c calc(var(--spread, 42) * 1.5deg),
  transparent calc(var(--spread, 42) * 2deg)
)`;

const WHITE_CONIC = `conic-gradient(
  from calc((var(--start, 0) - var(--spread, 42)) * 1deg),
  transparent 0deg,
  rgba(255, 255, 255, 0.95) calc(var(--spread, 42) * 1deg),
  transparent calc(var(--spread, 42) * 2deg)
)`;

const GlowingEffect = memo(
  ({
    blur = 0,
    inactiveZone = 0,
    proximity = 80,
    spread = 44,
    variant = "gruham",
    glow = true,
    className,
    movementDuration = 1.2,
    borderWidth = 2,
    disabled = false,
    intensity = 0.78,
  }: GlowingEffectProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const lastPosition = useRef({ x: 0, y: 0 });
    const animationFrameRef = useRef<number>(0);

    const handleMove = useCallback(
      (e?: MouseEvent | { x: number; y: number }) => {
        if (!containerRef.current) return;

        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }

        animationFrameRef.current = requestAnimationFrame(() => {
          const element = containerRef.current;
          if (!element) return;

          const { left, top, width, height, bottom } =
            element.getBoundingClientRect();

          // Skip math cleanly for off-screen cards
          if (bottom < -proximity || top > window.innerHeight + proximity) {
            element.style.setProperty("--active", "0");
            return;
          }

          const mouseX = e?.x ?? lastPosition.current.x;
          const mouseY = e?.y ?? lastPosition.current.y;

          if (e) {
            lastPosition.current = { x: mouseX, y: mouseY };
          }

          const centerX = left + width * 0.5;
          const centerY = top + height * 0.5;

          if (inactiveZone > 0) {
            const distanceFromCenter = Math.hypot(
              mouseX - centerX,
              mouseY - centerY
            );
            const inactiveRadius =
              0.5 * Math.min(width, height) * inactiveZone;
            if (distanceFromCenter < inactiveRadius) {
              element.style.setProperty("--active", "0");
              return;
            }
          }

          const isActive =
            mouseX > left - proximity &&
            mouseX < left + width + proximity &&
            mouseY > top - proximity &&
            mouseY < top + height + proximity;

          element.style.setProperty("--active", isActive ? "1" : "0");

          if (!isActive) return;

          const currentAngle =
            parseFloat(element.style.getPropertyValue("--start")) || 0;
          const targetAngle =
            (180 * Math.atan2(mouseY - centerY, mouseX - centerX)) / Math.PI +
            90;

          const angleDiff = ((targetAngle - currentAngle + 180) % 360) - 180;
          const newAngle = currentAngle + angleDiff;

          animate(currentAngle, newAngle, {
            duration: movementDuration,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (value) => {
              element.style.setProperty("--start", String(value));
            },
          });
        });
      },
      [inactiveZone, proximity, movementDuration]
    );

    useEffect(() => {
      if (disabled) return;

      const handleScroll = () => handleMove();
      const handlePointerMove = (e: PointerEvent) => handleMove(e);

      window.addEventListener("scroll", handleScroll, { passive: true });
      document.body.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });

      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        window.removeEventListener("scroll", handleScroll);
        document.body.removeEventListener("pointermove", handlePointerMove);
      };
    }, [handleMove, disabled]);

    const gradientValue =
      variant === "white"
        ? WHITE_CONIC
        : variant === "default"
          ? DEFAULT_CONIC
          : GRUHAM_CONIC;

    return (
      <>
        <div
          className={cn(
            "pointer-events-none absolute -inset-px hidden rounded-[inherit] border opacity-0 transition-opacity",
            glow && "opacity-100",
            variant === "white" && "border-white",
            disabled && "!block"
          )}
        />
        <div
          ref={containerRef}
          style={
            {
              "--glow-intensity": String(intensity),
              "--blur": `${blur}px`,
              "--spread": String(spread),
              "--start": "0",
              "--active": "0",
              "--glowingeffect-border-width": `${borderWidth}px`,
              "--glow-ring-gradient": gradientValue,
            } as React.CSSProperties
          }
          className={cn(
            "pointer-events-none absolute inset-0 z-10 rounded-[inherit]",
            blur > 0 && "blur-[var(--blur)]",
            className,
            disabled && "!hidden"
          )}
        >
          <div className="gruham-glow-halo" />
          <div className="gruham-glow-ring" />
        </div>
      </>
    );
  }
);

GlowingEffect.displayName = "GlowingEffect";

export { GlowingEffect };

export default GlowingEffect;
