import * as THREE from "three";

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

/** Deterministic pseudo-random helper for repeatable procedural textures & rocks */
export function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/** Smooth 2D value noise for FBM highland terrain & marble veining */
export function noise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2D(x: number, y: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * noise2D(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

/** European smoked oak wide-plank floor / cladding color + bump textures */
export function createOakPlankTextures(
  baseRgb: [number, number, number],
  grainRgb: [number, number, number],
  planks = 8
): PBRTextureSet {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;

  cCtx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(145,145,145)";
  bCtx.fillRect(0, 0, size, size);

  const plankH = size / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    const toneShift = (hash2(i, 3.1) - 0.5) * 18;
    cCtx.fillStyle = `rgba(${toneShift > 0 ? 255 : 0},${toneShift > 0 ? 245 : 0},${toneShift > 0 ? 230 : 0},${Math.abs(toneShift) / 255})`;
    cCtx.fillRect(0, y, size, plankH);

    // Staggered end butt-joint per plank row
    const jointX = ((hash2(i, 9.7) * 0.7 + 0.15) * size) | 0;
    cCtx.fillStyle = "rgba(18,11,6,0.55)";
    cCtx.fillRect(jointX, y, 2, plankH);
    bCtx.fillStyle = "rgb(40,40,40)";
    bCtx.fillRect(jointX, y, 2, plankH);

    // Natural wood cathedral grain + pores
    for (let g = 0; g < 26; g++) {
      const gy = y + (g / 26) * plankH;
      cCtx.strokeStyle = `rgba(${grainRgb[0]},${grainRgb[1]},${grainRgb[2]},${0.12 + hash2(i, g) * 0.18})`;
      bCtx.strokeStyle = `rgba(95,95,95,${0.2 + hash2(g, i) * 0.2})`;
      cCtx.lineWidth = 0.7 + (g % 3) * 0.45;
      bCtx.lineWidth = 1;
      cCtx.beginPath();
      bCtx.beginPath();
      const wave1 = Math.sin(i * 4.1 + g * 0.7) * 4;
      const wave2 = Math.cos(i * 2.3 + g * 0.5) * 4;
      cCtx.moveTo(0, gy);
      cCtx.bezierCurveTo(170, gy + wave1, 340, gy + wave2, size, gy);
      bCtx.moveTo(0, gy);
      bCtx.bezierCurveTo(170, gy + wave1, 340, gy + wave2, size, gy);
      cCtx.stroke();
      bCtx.stroke();
    }

    // Subtle knot once every few planks
    if (i % 3 === 1) {
      const kx = (0.2 + hash2(i, 14.2) * 0.6) * size;
      const ky = y + plankH * 0.5;
      cCtx.fillStyle = `rgba(${grainRgb[0]},${grainRgb[1]},${grainRgb[2]},0.38)`;
      cCtx.beginPath();
      cCtx.ellipse(kx, ky, 9, 4, 0.12, 0, Math.PI * 2);
      cCtx.fill();
    }

    // Bevelled plank seam
    cCtx.fillStyle = "rgba(16,10,6,0.52)";
    cCtx.fillRect(0, y, size, 1.8);
    bCtx.fillStyle = "rgb(35,35,35)";
    bCtx.fillRect(0, y, size, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Board-formed architectural concrete with shuttering joints & tie holes */
export function createConcreteTextures(
  baseHex = "#484846",
  lightHex = "#5e5d5a"
): PBRTextureSet {
  const size = 512;
  const cCanvas = document.createElement("canvas");
  const bCanvas = document.createElement("canvas");
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext("2d")!;
  const bCtx = bCanvas.getContext("2d")!;

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(128,128,128)";
  bCtx.fillRect(0, 0, size, size);

  // Mottled mineral texture
  for (let i = 0; i < 2400; i++) {
    const x = hash2(i, 1.3) * size;
    const y = hash2(i, 7.9) * size;
    const r = 1 + hash2(i, 4.4) * 5;
    cCtx.fillStyle = i % 2 === 0 ? lightHex : "#2b2b29";
    cCtx.globalAlpha = 0.08 + hash2(i, 2.2) * 0.1;
    cCtx.fillRect(x, y, r, r);
    bCtx.fillStyle = i % 2 === 0 ? "rgb(160,160,160)" : "rgb(95,95,95)";
    bCtx.globalAlpha = 0.15;
    bCtx.fillRect(x, y, r, r);
  }
  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  // Shuttering horizontal board seams + recessed tie-rod holes
  for (let row = 0; row < 4; row++) {
    const y = row * (size / 4);
    cCtx.fillStyle = "rgba(20,20,20,0.38)";
    cCtx.fillRect(0, y, size, 2);
    bCtx.fillStyle = "rgb(45,45,45)";
    bCtx.fillRect(0, y, size, 2.5);

    for (const tx of [size * 0.25, size * 0.75]) {
      cCtx.fillStyle = "rgba(22,22,22,0.55)";
      cCtx.beginPath();
      cCtx.arc(tx, y + size / 8, 5, 0, Math.PI * 2);
      cCtx.fill();
      bCtx.fillStyle = "rgb(30,30,30)";
      bCtx.beginPath();
      bCtx.arc(tx, y + size / 8, 5, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Architectural wall / plaster texture with subtle baked top & bottom corner ambient occlusion */
export function createArchitecturalWallTextures(
  baseHex = "#dcd5ca",
  lightHex = "#ebe5dc",
  aoStrength = 0.28
): PBRTextureSet {
  const size = 512;
  const cCanvas = document.createElement("canvas");
  const bCanvas = document.createElement("canvas");
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext("2d")!;
  const bCtx = bCanvas.getContext("2d")!;

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(128,128,128)";
  bCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 2000; i++) {
    const x = hash2(i, 1.3) * size;
    const y = hash2(i, 7.9) * size;
    const r = 1 + hash2(i, 4.4) * 5;
    cCtx.fillStyle = i % 2 === 0 ? lightHex : "#252321";
    cCtx.globalAlpha = 0.06 + hash2(i, 2.2) * 0.08;
    cCtx.fillRect(x, y, r, r);
    bCtx.fillStyle = i % 2 === 0 ? "rgb(155,155,155)" : "rgb(100,100,100)";
    bCtx.globalAlpha = 0.14;
    bCtx.fillRect(x, y, r, r);
  }
  cCtx.globalAlpha = 1;
  bCtx.globalAlpha = 1;

  // Soft baked vertical AO at floor & ceiling junctions for photorealistic depth
  const aoGrad = cCtx.createLinearGradient(0, 0, 0, size);
  aoGrad.addColorStop(0.0, `rgba(12,10,8,${aoStrength})`);
  aoGrad.addColorStop(0.18, "rgba(12,10,8,0)");
  aoGrad.addColorStop(0.82, "rgba(12,10,8,0)");
  aoGrad.addColorStop(1.0, `rgba(12,10,8,${aoStrength * 1.15})`);
  cCtx.fillStyle = aoGrad;
  cCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Honed travertine / soft stone veining texture */
export function createTravertineTextures(): PBRTextureSet {
  const size = 512;
  const cCanvas = document.createElement("canvas");
  const bCanvas = document.createElement("canvas");
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext("2d")!;
  const bCtx = bCanvas.getContext("2d")!;

  cCtx.fillStyle = "#cfc3b2";
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(140,140,140)";
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const band = Math.sin(y * 0.055) * 0.5 + fbm2D(1.5, y * 0.04, 3) * 0.8;
    const tone = Math.max(0, Math.min(255, 196 + band * 24));
    cCtx.fillStyle = `rgba(${tone | 0}, ${(tone - 12) | 0}, ${(tone - 26) | 0}, 0.32)`;
    cCtx.fillRect(0, y, size, 2);
    if (band > 0.72) {
      bCtx.fillStyle = "rgba(95,95,95,0.28)";
      bCtx.fillRect(0, y, size, 2);
    }
  }

  // Organic mineral veins
  for (let v = 0; v < 9; v++) {
    cCtx.strokeStyle = `rgba(110,98,84,${0.12 + (v % 3) * 0.06})`;
    cCtx.lineWidth = 1.2 + (v % 2);
    cCtx.beginPath();
    let vx = 0;
    let vy = (v / 9) * size;
    cCtx.moveTo(vx, vy);
    for (let s = 1; s <= 12; s++) {
      vx = (s / 12) * size;
      vy += (fbm2D(v * 3.1, s * 0.6, 2) - 0.5) * 28;
      cCtx.lineTo(vx, vy);
    }
    cCtx.stroke();
  }

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Woven bouclé / wool / jute textile micro-weave */
export function createWovenFabricTextures(
  baseHex: string,
  threadHex: string
): PBRTextureSet {
  const size = 256;
  const cCanvas = document.createElement("canvas");
  const bCanvas = document.createElement("canvas");
  cCanvas.width = bCanvas.width = size;
  cCanvas.height = bCanvas.height = size;
  const cCtx = cCanvas.getContext("2d")!;
  const bCtx = bCanvas.getContext("2d")!;

  cCtx.fillStyle = baseHex;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "rgb(115,115,115)";
  bCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    for (let x = 0; x < size; x += 4) {
      const alt = ((x + y) / 4) % 2 === 0;
      cCtx.fillStyle = threadHex;
      cCtx.globalAlpha = alt ? 0.14 : 0.06;
      cCtx.fillRect(x, y, 3, 2);
      bCtx.fillStyle = alt ? "rgb(185,185,185)" : "rgb(90,90,90)";
      bCtx.fillRect(x, y, 3, 2);
    }
  }
  cCtx.globalAlpha = 1;

  const map = new THREE.CanvasTexture(cCanvas);
  const bumpMap = new THREE.CanvasTexture(bCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/** Minimalist museum gallery painting texture for partition wall */
export function createGalleryArtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#ebe5da";
  ctx.fillRect(0, 0, 512, 384);

  // Subtle linen canvas tooth
  ctx.fillStyle = "rgba(90,80,68,0.04)";
  for (let i = 0; i < 600; i++) {
    ctx.fillRect(hash2(i, 1) * 512, hash2(i, 2) * 384, 2, 2);
  }

  // Organic charcoal + warm umber minimalist composition
  ctx.fillStyle = "#262320";
  ctx.beginPath();
  ctx.ellipse(225, 195, 108, 128, -0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#b58d58";
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(315, 225, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "#dfd7ca";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(130, 260);
  ctx.quadraticCurveTo(255, 110, 385, 165);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft radial ambient-occlusion floor contact shadow */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0.0, "rgba(10,8,6,0.58)");
  grad.addColorStop(0.55, "rgba(10,8,6,0.22)");
  grad.addColorStop(1.0, "rgba(10,8,6,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

/** Moody atmospheric highland dusk sky dome */
export function createHighlandSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#161d24");
  grad.addColorStop(0.3, "#36444e");
  grad.addColorStop(0.52, "#6c7b86");
  grad.addColorStop(0.68, "#93a0a8");
  grad.addColorStop(0.84, "#596356");
  grad.addColorStop(1.0, "#2f3827");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Rounded chamfered architectural box via ExtrudeGeometry (realistic cushion/table edges) */
export function createChamferedBoxGeometry(
  w: number,
  h: number,
  d: number,
  radius = 0.04,
  bevel = 0.015
): THREE.BufferGeometry {
  const r = Math.min(radius, w * 0.45, d * 0.45);
  const hw = w / 2 - bevel;
  const hd = d / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 6,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/** Potted indoor architectural plant (stone pot + stems + leaf crown) */
export function createIndoorPlantGroup(
  scale = 1,
  potMat: THREE.Material,
  soilMat: THREE.Material,
  stemMat: THREE.Material,
  leafMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.14, 0.34, 20),
    potMat
  );
  pot.position.y = 0.17;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.02, 16), soilMat);
  soil.position.y = 0.33;
  g.add(soil);

  for (let b = 0; b < 5; b++) {
    const angle = (b / 5) * Math.PI * 2 + 0.3;
    const h = 0.48 + (b % 3) * 0.16;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, h, 8), stemMat);
    stem.position.set(Math.cos(angle) * 0.04, 0.33 + h * 0.45, Math.sin(angle) * 0.04);
    stem.rotation.z = Math.cos(angle) * 0.22;
    stem.rotation.x = Math.sin(angle) * 0.22;
    stem.castShadow = true;
    g.add(stem);

    for (let l = 0; l < 4; l++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), leafMat);
      leaf.scale.set(1.3, 0.22, 0.72);
      const t = 0.55 + l * 0.15;
      leaf.position.set(
        Math.cos(angle + l * 0.7) * (0.09 + l * 0.04),
        0.33 + h * t,
        Math.sin(angle + l * 0.7) * (0.09 + l * 0.04)
      );
      leaf.rotation.set(0.25, angle + l, 0.3);
      leaf.castShadow = true;
      g.add(leaf);
    }
  }

  g.scale.setScalar(scale);
  return g;
}
