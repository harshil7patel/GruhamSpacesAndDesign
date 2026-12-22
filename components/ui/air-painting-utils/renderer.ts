export interface RendererOptions {
  canvas: HTMLCanvasElement;
  brushSize?: number;
  listenWindow?: boolean;
}

export function createRenderer({
  canvas,
  brushSize = 48,
  listenWindow = false,
}: RendererOptions) {
  let currentBrush = brushSize;
  let disposed = false;
  let rafId = 0;

  const ctx = canvas.getContext("2d");
  // Offscreen layer for the frosted mist that gets wiped away & slowly heals
  const frostCanvas = document.createElement("canvas");
  const frostCtx = frostCanvas.getContext("2d");

  const drawUnderlyingTheme = (w: number, h: number) => {
    if (!ctx) return;
    // Our site palette: Chalk #F5F5F5 base with Indigo #6366F1 & Brass #C6A464 architectural glows
    ctx.fillStyle = "#EAE9E4";
    ctx.fillRect(0, 0, w, h);

    const g1 = ctx.createRadialGradient(w * 0.18, h * 0.2, 0, w * 0.18, h * 0.2, w * 0.65);
    g1.addColorStop(0, "rgba(99, 102, 241, 0.34)");
    g1.addColorStop(1, "rgba(99, 102, 241, 0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w * 0.82, h * 0.35, 0, w * 0.82, h * 0.35, w * 0.6);
    g2.addColorStop(0, "rgba(198, 164, 100, 0.32)");
    g2.addColorStop(1, "rgba(198, 164, 100, 0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    const g3 = ctx.createRadialGradient(w * 0.5, h * 0.85, 0, w * 0.5, h * 0.85, w * 0.65);
    g3.addColorStop(0, "rgba(19, 19, 19, 0.18)");
    g3.addColorStop(1, "rgba(19, 19, 19, 0)");
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, w, h);
  };

  const fillFrost = () => {
    if (!frostCtx) return;
    frostCtx.globalCompositeOperation = "source-over";
    frostCtx.fillStyle = "rgba(245, 245, 245, 0.88)";
    frostCtx.fillRect(0, 0, frostCanvas.width, frostCanvas.height);
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor((canvas.clientWidth || window.innerWidth) * dpr));
    const h = Math.max(1, Math.floor((canvas.clientHeight || window.innerHeight) * dpr));
    canvas.width = w;
    canvas.height = h;
    frostCanvas.width = w;
    frostCanvas.height = h;
    fillFrost();
  };

  resize();
  window.addEventListener("resize", resize);

  const wipeAt = (clientX: number, clientY: number) => {
    if (!frostCtx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = canvas.width / Math.max(1, rect.width);
    const x = (clientX - rect.left) * dpr;
    const y = (clientY - rect.top) * dpr;
    const r = currentBrush * dpr * 1.4;

    frostCtx.save();
    frostCtx.globalCompositeOperation = "destination-out";
    const grad = frostCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.65)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.25)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    frostCtx.fillStyle = grad;
    frostCtx.beginPath();
    frostCtx.arc(x, y, r, 0, Math.PI * 2);
    frostCtx.fill();
    frostCtx.restore();
  };

  const onPointerMove = (e: PointerEvent) => {
    wipeAt(e.clientX, e.clientY);
  };

  const target: EventTarget = listenWindow ? window : canvas;
  target.addEventListener("pointermove", onPointerMove as EventListener, {
    passive: true,
  });

  const renderLoop = () => {
    if (disposed) return;
    rafId = requestAnimationFrame(renderLoop);

    if (!ctx || !frostCtx) return;
    const w = canvas.width;
    const h = canvas.height;

    // Slowly heal frost so trails gently fade back into mist
    frostCtx.save();
    frostCtx.globalCompositeOperation = "source-over";
    frostCtx.fillStyle = "rgba(245, 245, 245, 0.012)";
    frostCtx.fillRect(0, 0, w, h);
    frostCtx.restore();

    drawUnderlyingTheme(w, h);
    ctx.drawImage(frostCanvas, 0, 0);
  };

  rafId = requestAnimationFrame(renderLoop);

  return {
    ready: Promise.resolve(),
    setBrushSize(nextSize: number) {
      currentBrush = nextSize;
    },
    clear() {
      fillFrost();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      target.removeEventListener("pointermove", onPointerMove as EventListener);
    },
  };
}
