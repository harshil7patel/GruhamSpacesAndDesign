"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderer } from "./air-painting-utils/renderer";

export interface AirPaintingProps {
  readonly brushSize?: number;
  readonly backgroundMode?: boolean;
}

export function Example({
  brushSize = 64,
  backgroundMode = false,
}: AirPaintingProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createRenderer> | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = createRenderer({
      canvas,
      brushSize,
      listenWindow: backgroundMode,
    });
    rendererRef.current = renderer;
    void renderer.ready.then(
      () => setStatus("ready"),
      () => setStatus("error")
    );
    return () => {
      rendererRef.current = null;
      renderer.dispose();
    };
  }, [backgroundMode]);

  useEffect(() => {
    rendererRef.current?.setBrushSize(brushSize);
  }, [brushSize]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F5F5F5]">
      <canvas
        ref={canvasRef}
        aria-label="Frosted glass background canvas"
        className="block h-full w-full touch-none"
      />
      {!backgroundMode && (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-5 text-[#131313]">
          <div className="rounded-full border border-[#131313]/15 bg-white/60 px-4 py-2 text-sm backdrop-blur-md">
            {status === "loading"
              ? "Preparing canvas..."
              : status === "error"
                ? "Canvas unavailable"
                : "Drag across the glass"}
          </div>
          <button
            type="button"
            onClick={() => rendererRef.current?.clear()}
            className="pointer-events-auto rounded-full border border-[#131313]/15 bg-white/60 px-4 py-2 text-sm backdrop-blur-md transition-colors hover:bg-white/85"
          >
            Reset frost
          </button>
        </div>
      )}
    </div>
  );
}

export default Example;
