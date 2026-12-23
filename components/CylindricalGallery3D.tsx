"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { useReducedMotion } from "framer-motion";
import { ProjectItem } from "@/lib/site-data";
import { ViewModeToggle } from "@/components/ViewModeToggle";

const THEME_BY_CATEGORY: Record<
  string,
  { base: string; glowA: string; glowB: string }
> = {
  Living: {
    base: "#0B0C10",
    glowA: "rgba(198, 164, 100, 0.20)",
    glowB: "rgba(99, 102, 241, 0.16)",
  },
  Kitchen: {
    base: "#080D14",
    glowA: "rgba(100, 116, 139, 0.24)",
    glowB: "rgba(99, 102, 241, 0.16)",
  },
  Bedroom: {
    base: "#0C0A0D",
    glowA: "rgba(198, 164, 100, 0.18)",
    glowB: "rgba(129, 140, 248, 0.16)",
  },
  Wardrobe: {
    base: "#0B0A0C",
    glowA: "rgba(180, 132, 92, 0.20)",
    glowB: "rgba(71, 85, 105, 0.18)",
  },
  "TV unit": {
    base: "#090B14",
    glowA: "rgba(99, 102, 241, 0.22)",
    glowB: "rgba(198, 164, 100, 0.14)",
  },
  Commercial: {
    base: "#070D19",
    glowA: "rgba(59, 130, 246, 0.22)",
    glowB: "rgba(99, 102, 241, 0.18)",
  },
};

interface CylindricalGallery3DProps {
  projects: ProjectItem[];
  fullScreen?: boolean;
  scrollLocked?: boolean;
  viewMode?: "gallery" | "list";
  onViewModeChange?: (mode: "gallery" | "list") => void;
}

const PHOTO_CANVAS_W = 1600;
const PHOTO_CANVAS_H = 1040;
const LABEL_CANVAS_W = 2048;
const LABEL_CANVAS_H = 300;

function drawCurvedPhotoCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Distortion-free cover-fit math into exact 1600x1040 panel proportions
  const srcW = img.naturalWidth || canvas.width;
  const srcH = img.naturalHeight || canvas.height;
  const scale = Math.max(canvas.width / srcW, canvas.height / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const dx = (canvas.width - drawW) / 2;
  const dy = (canvas.height - drawH) / 2;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // Subtle architectural glass rim border around the curved photo frame
  ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
}

function createCurvedPhotoTexture(
  url: string,
  anisotropy: number,
  fallbackLoader: THREE.TextureLoader,
  onFallback: (tex: THREE.Texture) => void
): THREE.Texture {
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_CANVAS_W;
  canvas.height = PHOTO_CANVAS_H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#14161c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const canvasTex = new THREE.CanvasTexture(canvas);
  canvasTex.colorSpace = THREE.SRGBColorSpace;
  canvasTex.minFilter = THREE.LinearMipmapLinearFilter;
  canvasTex.magFilter = THREE.LinearFilter;
  canvasTex.anisotropy = anisotropy;

  const img = new window.Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    drawCurvedPhotoCanvas(canvas, img);
    canvasTex.needsUpdate = true;
  };
  img.onerror = () => {
    const raw = fallbackLoader.load(url, () => {
      raw.colorSpace = THREE.SRGBColorSpace;
      raw.minFilter = THREE.LinearMipmapLinearFilter;
      raw.magFilter = THREE.LinearFilter;
      raw.anisotropy = anisotropy;
      raw.needsUpdate = true;
      onFallback(raw);
    });
  };
  img.src = url;

  return canvasTex;
}

function getLoadedStudioFonts() {
  if (typeof window === "undefined") {
    return {
      display: "Anton, Impact, sans-serif",
      sans: "Montserrat, system-ui, sans-serif",
    };
  }
  const rootStyle = getComputedStyle(document.documentElement);
  const display =
    rootStyle.getPropertyValue("--font-display").trim() ||
    "Anton, Impact, sans-serif";
  const sans =
    rootStyle.getPropertyValue("--font-montserrat").trim() ||
    "Montserrat, system-ui, sans-serif";
  return { display, sans };
}

function paintCurvedLabelCanvas(
  canvas: HTMLCanvasElement,
  index: number,
  project: ProjectItem
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fonts = getLoadedStudioFonts();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const num = String(index + 1).padStart(2, "0");
  const meta = `${num}   ·   ${project.category.toUpperCase()}   ·   ${project.status.toUpperCase()}`;

  ctx.shadowColor = "rgba(0, 0, 0, 0.72)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 2;

  ctx.font = `600 38px ${fonts.sans}`;
  ctx.fillStyle = "#E8D49E";
  ctx.fillText(meta, canvas.width / 2, 74);

  ctx.shadowBlur = 20;
  ctx.font = `400 104px ${fonts.display}`;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(project.title.toUpperCase(), canvas.width / 2, 198, canvas.width - 120);
}

function createCurvedLabelTexture(
  index: number,
  project: ProjectItem,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = LABEL_CANVAS_W;
  canvas.height = LABEL_CANVAS_H;

  paintCurvedLabelCanvas(canvas, index, project);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      paintCurvedLabelCanvas(canvas, index, project);
      tex.needsUpdate = true;
    });
  }

  return tex;
}

export function CylindricalGallery3D({
  projects,
  fullScreen = false,
  scrollLocked = false,
  viewMode = "gallery",
  onViewModeChange,
}: CylindricalGallery3DProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [projects]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || projects.length === 0) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 9.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const spiralGroup = new THREE.Group();
    scene.add(spiralGroup);

    const radius = 3.55;
    const arcAngle = 1.06;
    const arcLength = radius * arcAngle; // ~3.763
    const panelHeight = arcLength / (PHOTO_CANVAS_W / PHOTO_CANVAS_H); // ~2.446 (exact 1:1 aspect)
    const labelHeight = arcLength / (LABEL_CANVAS_W / LABEL_CANVAS_H); // ~0.551 (exact 1:1 aspect)
    const angleStep = 1.08;
    const yStep = 1.05;

    const sharedGeometry = new THREE.CylinderGeometry(
      radius,
      radius,
      panelHeight,
      56,
      1,
      true,
      -arcAngle / 2,
      arcAngle
    );

    const sharedLabelGeometry = new THREE.CylinderGeometry(
      radius + 0.015,
      radius + 0.015,
      labelHeight,
      56,
      1,
      true,
      -arcAngle / 2,
      arcAngle
    );

    const fallbackLoader = new THREE.TextureLoader();
    fallbackLoader.setCrossOrigin("anonymous");
    const maxAnisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());

    interface PanelEntry {
      mesh: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
      labelMat: THREE.MeshBasicMaterial;
      baseAngle: number;
      baseY: number;
      index: number;
      slug: string;
    }

    const panels: PanelEntry[] = [];
    const totalCount = projects.length;
    const span = Math.max(1, totalCount - 1);
    const midOffset = (span * yStep) / 2;

    projects.forEach((project, idx) => {
      const material = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 1,
        toneMapped: false,
        side: THREE.DoubleSide,
      });

      const texture = createCurvedPhotoTexture(
        project.image,
        maxAnisotropy,
        fallbackLoader,
        (raw) => {
          material.map = raw;
          material.needsUpdate = true;
        }
      );
      material.map = texture;

      const mesh = new THREE.Mesh(sharedGeometry, material);
      const baseAngle = idx * angleStep;
      const baseY = -(idx * yStep - midOffset);

      mesh.position.y = baseY;
      mesh.rotation.y = baseAngle;
      mesh.userData = { index: idx, slug: project.slug };

      const labelTex = createCurvedLabelTexture(idx, project, maxAnisotropy);
      const labelMat = new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        toneMapped: false,
        side: THREE.DoubleSide,
      });
      const labelMesh = new THREE.Mesh(sharedLabelGeometry, labelMat);
      labelMesh.position.y = -(panelHeight / 2 + labelHeight / 2 + 0.08);
      labelMesh.userData = { index: idx, slug: project.slug };
      mesh.add(labelMesh);

      spiralGroup.add(mesh);
      panels.push({ mesh, labelMat, baseAngle, baseY, index: idx, slug: project.slug });
    });

    let targetProgress = 0;
    let currentProgress = 0;
    let velocity = 0;
    let idleDrift = 0;
    let idleDirection = 1;
    let isDragging = false;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      dragDistance += Math.hypot(dx, dy);
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      targetProgress = Math.max(
        0,
        Math.min(span, targetProgress - (dx * 0.0045 + dy * 0.002))
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      if (dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(spiralGroup.children, true);
        if (hits.length > 0) {
          const hit = hits[0].object;
          const idx = hit.userData.index as number;
          const slug = hit.userData.slug as string;
          const currentNearest = Math.round(currentProgress);
          if (idx === currentNearest) {
            router.push(`/projects/${slug}`);
          } else {
            targetProgress = idx;
          }
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (scrollLocked) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      targetProgress = Math.max(0, Math.min(span, targetProgress + delta * 0.0022));
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    if (fullScreen) {
      window.addEventListener("wheel", onWheel, { passive: false });
    } else if (!scrollLocked) {
      dom.addEventListener("wheel", onWheel, { passive: false });
    }

    const onResize = () => {
      if (!container) return;
      const viewW = container.clientWidth || window.innerWidth;
      const viewH = container.clientHeight || window.innerHeight;
      camera.aspect = viewW / viewH;
      camera.position.z = viewW < 640 ? 12.6 : 9.6;
      camera.updateProjectionMatrix();
      renderer.setSize(viewW, viewH);
    };
    onResize();
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);

      if (scrollLocked && outerRef.current) {
        const rect = outerRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        const scrollRatio = Math.max(0, Math.min(1, -rect.top / scrollable));

        // Gentle bounded idle breathing sway when resting without ever leaving range [0..span]
        if (!shouldReduceMotion && !isDragging && totalCount > 1) {
          idleDrift += 0.00075 * idleDirection;
          if (scrollRatio * span + idleDrift >= span) {
            idleDirection = -1;
          } else if (scrollRatio * span + idleDrift <= 0) {
            idleDirection = 1;
          }
          idleDrift = Math.max(-span, Math.min(span, idleDrift));
        }
        targetProgress = Math.max(0, Math.min(span, scrollRatio * span + idleDrift));
      } else if (!shouldReduceMotion && !isDragging && totalCount > 1) {
        targetProgress += 0.0014 * idleDirection;
        if (targetProgress >= span) {
          targetProgress = span;
          idleDirection = -1;
        } else if (targetProgress <= 0) {
          targetProgress = 0;
          idleDirection = 1;
        }
      }

      const prevProgress = currentProgress;
      currentProgress += (targetProgress - currentProgress) * 0.075;
      const instantVel = currentProgress - prevProgress;
      velocity += (instantVel - velocity) * 0.18;

      spiralGroup.rotation.y = -currentProgress * angleStep;
      spiralGroup.position.y = currentProgress * yStep - midOffset;
      spiralGroup.rotation.z = shouldReduceMotion
        ? 0
        : Math.max(-0.035, Math.min(0.035, -velocity * 0.45));

      const tSec = now * 0.001;
      let closestIdx = 0;
      let minDist = Infinity;

      for (const panel of panels) {
        const worldAngle = panel.baseAngle + spiralGroup.rotation.y;
        const cos = Math.cos(worldAngle);
        const distFromFocus = Math.abs(panel.index - currentProgress);

        if (distFromFocus < minDist) {
          minDist = distFromFocus;
          closestIdx = panel.index;
        }

        const isFrontFactor = Math.max(0, 1 - distFromFocus * 0.9);
        const focusFade = Math.max(0.32, 1 - distFromFocus * 0.18);
        const facingFade =
          cos > 0 ? 0.45 + 0.55 * cos : Math.max(0.18, 0.4 + cos * 0.18);
        const finalOpacity =
          distFromFocus < 0.25 ? 1 : Math.min(1, focusFade * facingFade);

        panel.mesh.material.opacity = finalOpacity;
        panel.labelMat.opacity =
          cos > 0.08 ? Math.min(1, finalOpacity * 1.15) : 0;

        const jiggle = shouldReduceMotion
          ? 0
          : Math.sin(tSec * 2.0 + panel.index * 1.4) * 0.008 + velocity * 0.35;
        const popScale =
          1 + isFrontFactor * 0.08 + Math.min(0.04, Math.abs(velocity) * 0.3);
        panel.mesh.scale.set(popScale, popScale, popScale);
        panel.mesh.rotation.z = jiggle;
      }

      setActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx));

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);

      sharedGeometry.dispose();
      sharedLabelGeometry.dispose();
      panels.forEach((p) => {
        p.mesh.material.map?.dispose();
        p.mesh.material.dispose();
        p.labelMat.map?.dispose();
        p.labelMat.dispose();
      });
      renderer.dispose();
    };
  }, [projects, router, shouldReduceMotion, fullScreen, scrollLocked]);

  if (projects.length === 0) return null;

  const activeProject = projects[activeIdx] ?? projects[0];
  const activeTheme =
    THEME_BY_CATEGORY[activeProject.category] ?? THEME_BY_CATEGORY.Commercial;

  const innerCanvas = (
    <div
      style={{ backgroundColor: activeTheme.base }}
      className={`relative w-full overflow-hidden text-[#F5F5F5] select-none transition-colors duration-1000 ease-out ${
        fullScreen || scrollLocked
          ? "h-[100svh]"
          : "h-[82vh] min-h-[580px] rounded-3xl border border-white/15 shadow-2xl"
      }`}
    >
      {/* Crisp deep architectural lighting gradients */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-1000 ease-out"
        style={{
          backgroundImage: `radial-gradient(circle at 22% 24%, ${activeTheme.glowA} 0%, transparent 52%), radial-gradient(circle at 78% 76%, ${activeTheme.glowB} 0%, transparent 54%), radial-gradient(circle at 50% 50%, transparent 45%, rgba(0, 0, 0, 0.55) 100%)`,
        }}
      />

      <div
        ref={mountRef}
        className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing"
      />

      <div className="pointer-events-none absolute top-7 left-6 sm:left-10 z-20 text-[10px] tracking-[0.22em] uppercase text-white/80 leading-relaxed">
        <p className="font-medium text-white">Gruham Spaces &amp; Design</p>
        <p className="text-[#E8D49E]/90">Curated Concepts</p>
      </div>

      {onViewModeChange && (
        <div className="absolute bottom-7 left-6 sm:left-10 z-20">
          <ViewModeToggle
            groupId="gallery-3d-view"
            value={viewMode}
            onChange={onViewModeChange}
            tone="dark"
          />
        </div>
      )}
    </div>
  );

  if (scrollLocked) {
    return (
      <div ref={outerRef} className="relative h-[420vh] bg-[#07090F]">
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
          {innerCanvas}
        </div>
      </div>
    );
  }

  return innerCanvas;
}
