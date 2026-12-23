"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  createArchitecturalWallTextures,
  createChamferedBoxGeometry,
  createConcreteTextures,
  createContactShadowTexture,
  createGalleryArtTexture,
  createHighlandSkyTexture,
  createIndoorPlantGroup,
  createOakPlankTextures,
  createTravertineTextures,
  createWovenFabricTextures,
  fbm2D,
} from "@/lib/three-procedural-assets";

interface HouseWalkthrough3DProps {
  /** Normalized scroll progress [0..1] driving the continuous 3D camera POV flight */
  progress: number;
}

/**
 * Quintic C2-continuous progress remapping locked 1:1 to CatmullRom `getPoint(t)`:
 *   0/11 = Outside glass entry, 4/11 = The lounge, 6/11 = The kitchen, 11/11 = The suite.
 */
function smoothSegmentProgress(p: number): number {
  const t = THREE.MathUtils.clamp(p, 0, 1);
  const LOUNGE_T = 4 / 11;
  const KITCHEN_T = 6 / 11;
  const keys: readonly [number, number][] = [
    [0.0, 0.0],
    [0.06, 0.02],
    [0.29, LOUNGE_T - 0.02],
    [0.34, LOUNGE_T],
    [0.40, LOUNGE_T + 0.015],
    [0.63, KITCHEN_T - 0.02],
    [0.68, KITCHEN_T],
    [0.74, KITCHEN_T + 0.018],
    [0.95, 0.985],
    [1.0, 1.0],
  ];

  for (let i = 0; i < keys.length - 1; i++) {
    const [x0, y0] = keys[i];
    const [x1, y1] = keys[i + 1];
    if (t <= x1) {
      const local = (t - x0) / Math.max(0.0001, x1 - x0);
      // C2 quintic smootherstep for zero-jerk steadicam easing
      const s = local * local * local * (local * (local * 6 - 15) + 10);
      return y0 + (y1 - y0) * s;
    }
  }
  return 1;
}

export function HouseWalkthrough3D({ progress }: HouseWalkthrough3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x73808a, 0.012);

    const skyTex = createHighlandSkyTexture();
    scene.background = skyTex;

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.12, 180);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Physical IBL environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.38;

    // ------------------------------------------------------------------
    // REAL PHOTOGRAPHIC PANORAMIC VISTA CYCLORAMA OUTSIDE ALL WINDOWS
    // ------------------------------------------------------------------
    const loader = new THREE.TextureLoader();
    const vistaTex = loader.load("/images/walkthrough/vista-panorama.jpg");
    vistaTex.colorSpace = THREE.SRGBColorSpace;
    vistaTex.wrapS = THREE.RepeatWrapping;
    vistaTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    // Wraps cleanly around West & North side of pavilion so all windows see real misty peaks
    const vistaGeo = new THREE.CylinderGeometry(42, 42, 26, 64, 1, true, Math.PI * 0.55, Math.PI * 1.55);
    const vistaMat = new THREE.MeshBasicMaterial({
      map: vistaTex,
      side: THREE.BackSide,
      fog: false,
    });
    const vistaCylinder = new THREE.Mesh(vistaGeo, vistaMat);
    vistaCylinder.position.set(1.5, 4.2, -4.5);
    scene.add(vistaCylinder);

    // ------------------------------------------------------------------
    // PBR PROCEDURAL TEXTURES & BAKED ARCHITECTURAL AO MATERIALS
    // ------------------------------------------------------------------
    const oakFloorSet = createOakPlankTextures([138, 95, 58], [72, 44, 24], 10);
    oakFloorSet.map.repeat.set(5, 5);
    oakFloorSet.bumpMap.repeat.set(5, 5);

    const cedarCeilingSet = createOakPlankTextures([154, 102, 58], [86, 52, 26], 14);
    cedarCeilingSet.map.repeat.set(4, 4);
    cedarCeilingSet.bumpMap.repeat.set(4, 4);

    const charredTimberSet = createOakPlankTextures([29, 28, 27], [12, 11, 10], 18);
    charredTimberSet.map.repeat.set(4, 4);
    charredTimberSet.bumpMap.repeat.set(4, 4);

    const concreteSet = createConcreteTextures("#4a4a48", "#656461");
    concreteSet.map.repeat.set(3, 2);
    concreteSet.bumpMap.repeat.set(3, 2);

    const plasterSet = createArchitecturalWallTextures("#dfd8cd", "#ece6dd", 0.25);
    const darkPlasterSet = createArchitecturalWallTextures("#242220", "#33302c", 0.34);

    const travertineSet = createTravertineTextures();
    const boucleCharcoalSet = createWovenFabricTextures("#292b2e", "#3b3e42");
    boucleCharcoalSet.map.repeat.set(4, 4);
    boucleCharcoalSet.bumpMap.repeat.set(4, 4);

    const linenCreamSet = createWovenFabricTextures("#e6dfd3", "#cdc3b2");
    linenCreamSet.map.repeat.set(4, 4);
    linenCreamSet.bumpMap.repeat.set(4, 4);

    const juteRugSet = createWovenFabricTextures("#b2a28c", "#857662");
    juteRugSet.map.repeat.set(10, 10);
    juteRugSet.bumpMap.repeat.set(10, 10);

    const artTex = createGalleryArtTexture();
    const contactShadowTex = createContactShadowTexture();

    const oakMat = new THREE.MeshStandardMaterial({
      map: oakFloorSet.map,
      bumpMap: oakFloorSet.bumpMap,
      bumpScale: 0.015,
      roughness: 0.54,
      metalness: 0.04,
    });

    const furnitureOakMat = new THREE.MeshStandardMaterial({
      color: 0xa87a4e,
      map: oakFloorSet.map,
      bumpMap: oakFloorSet.bumpMap,
      bumpScale: 0.01,
      roughness: 0.44,
      metalness: 0.04,
    });

    const walnutMat = new THREE.MeshStandardMaterial({
      color: 0x3b291c,
      map: oakFloorSet.map,
      bumpMap: oakFloorSet.bumpMap,
      bumpScale: 0.018,
      roughness: 0.5,
      metalness: 0.05,
    });

    const cedarCeilingMat = new THREE.MeshStandardMaterial({
      map: cedarCeilingSet.map,
      bumpMap: cedarCeilingSet.bumpMap,
      bumpScale: 0.018,
      roughness: 0.6,
      metalness: 0.03,
    });

    const charredCladdingMat = new THREE.MeshStandardMaterial({
      map: charredTimberSet.map,
      bumpMap: charredTimberSet.bumpMap,
      bumpScale: 0.035,
      roughness: 0.84,
      metalness: 0.05,
    });

    const plasterMat = new THREE.MeshStandardMaterial({
      map: plasterSet.map,
      bumpMap: plasterSet.bumpMap,
      bumpScale: 0.008,
      roughness: 0.86,
      metalness: 0.01,
    });

    const darkPlasterMat = new THREE.MeshStandardMaterial({
      map: darkPlasterSet.map,
      bumpMap: darkPlasterSet.bumpMap,
      bumpScale: 0.01,
      roughness: 0.85,
      metalness: 0.02,
    });

    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteSet.map,
      bumpMap: concreteSet.bumpMap,
      bumpScale: 0.022,
      roughness: 0.8,
      metalness: 0.06,
    });

    const travertineMat = new THREE.MeshStandardMaterial({
      map: travertineSet.map,
      bumpMap: travertineSet.bumpMap,
      bumpScale: 0.012,
      roughness: 0.36,
      metalness: 0.06,
    });

    const honedStoneMat = new THREE.MeshStandardMaterial({
      color: 0x5c5b57,
      map: concreteSet.map,
      bumpMap: concreteSet.bumpMap,
      bumpScale: 0.015,
      roughness: 0.55,
      metalness: 0.06,
    });

    const blackSteelMat = new THREE.MeshStandardMaterial({
      color: 0x171719,
      roughness: 0.35,
      metalness: 0.8,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xcba665,
      roughness: 0.26,
      metalness: 0.88,
    });

    const cognacLeatherMat = new THREE.MeshStandardMaterial({
      color: 0x6e4124,
      roughness: 0.44,
      metalness: 0.06,
    });

    const boucleCharcoalMat = new THREE.MeshStandardMaterial({
      map: boucleCharcoalSet.map,
      bumpMap: boucleCharcoalSet.bumpMap,
      bumpScale: 0.025,
      roughness: 0.94,
      metalness: 0.01,
    });

    const linenCreamMat = new THREE.MeshStandardMaterial({
      map: linenCreamSet.map,
      bumpMap: linenCreamSet.bumpMap,
      bumpScale: 0.02,
      roughness: 0.9,
      metalness: 0.01,
    });

    const juteRugMat = new THREE.MeshStandardMaterial({
      map: juteRugSet.map,
      bumpMap: juteRugSet.bumpMap,
      bumpScale: 0.032,
      roughness: 0.96,
      metalness: 0.0,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9ebf2,
      transparent: true,
      opacity: 0.12,
      roughness: 0.05,
      metalness: 0.1,
      reflectivity: 0.9,
      ior: 1.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const sheerCurtainMat = new THREE.MeshPhysicalMaterial({
      color: 0xede6da,
      transparent: true,
      opacity: 0.72,
      roughness: 0.92,
      side: THREE.DoubleSide,
    });

    const ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xe3dcd0,
      roughness: 0.3,
      metalness: 0.04,
    });
    const terracottaMat = new THREE.MeshStandardMaterial({
      color: 0x9b5a3c,
      roughness: 0.82,
    });
    const oliveLeafMat = new THREE.MeshStandardMaterial({
      color: 0x4b5c3a,
      roughness: 0.72,
    });
    const soilMat = new THREE.MeshStandardMaterial({
      color: 0x2a2118,
      roughness: 0.96,
    });
    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.88,
    });

    const addBox = (
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      cast = true,
      receive = true
    ) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      parent.add(mesh);
      return mesh;
    };

    const addChamfered = (
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      radius = 0.04,
      bevel = 0.015
    ) => {
      const mesh = new THREE.Mesh(
        createChamferedBoxGeometry(w, h, d, radius, bevel),
        mat
      );
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    const addContactShadow = (
      parent: THREE.Object3D,
      w: number,
      d: number,
      x: number,
      z: number,
      y = 0.036
    ) => {
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        contactShadowMat
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(x, y, z);
      parent.add(plane);
    };

    const addRecessedDownlight = (
      parent: THREE.Object3D,
      x: number,
      y: number,
      z: number
    ) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.035, 0.06, 16),
        blackSteelMat
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, y, z);
      parent.add(ring);

      const core = new THREE.Mesh(
        new THREE.CircleGeometry(0.035, 16),
        new THREE.MeshBasicMaterial({ color: 0xffe2aa })
      );
      core.rotation.x = Math.PI / 2;
      core.position.set(x, y - 0.002, z);
      parent.add(core);
    };

    const house = new THREE.Group();
    scene.add(house);

    // ------------------------------------------------------------------
    // 1. IMMEDIATE FOREGROUND MOSSY RIDGE SLOPE OUTSIDE WINDOWS
    // ------------------------------------------------------------------
    const groundGeo = new THREE.PlaneGeometry(90, 90, 64, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const gPos = groundGeo.attributes.position;
    for (let i = 0; i < gPos.count; i++) {
      const gx = gPos.getX(i);
      const gz = gPos.getZ(i);
      const slopeWest = gx < -2 ? Math.max(-2.5, (gx + 2) * 0.25) : 0;
      const undulate = fbm2D((gx + 30) * 0.07, (gz + 30) * 0.07, 3) * 1.4 - 0.8;
      gPos.setY(i, slopeWest + undulate - 1.2);
    }
    groundGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x454f30,
      roughness: 0.96,
    });
    const terrain = new THREE.Mesh(groundGeo, terrainMat);
    terrain.receiveShadow = true;
    house.add(terrain);

    // Cantilever Concrete Plinth & Piers
    addBox(house, 10.4, 0.42, 7.6, -5.0, -0.21, 0.0, concreteMat);
    for (const [px, pz] of [
      [-8.9, 2.9],
      [-5.3, 2.9],
      [-8.9, -2.9],
      [-5.3, -2.9],
    ]) {
      addBox(house, 0.72, 2.6, 0.72, px, -1.5, pz, concreteMat);
    }

    // ------------------------------------------------------------------
    // 2. ZONE 1 — THE LOUNGE (x: -9.5..-0.5, z: -3.5..3.5, y: 0..3.3)
    // ------------------------------------------------------------------
    addBox(house, 9.0, 0.07, 7.0, -5.0, 0.0, 0.0, oakMat, false, true);
    addBox(house, 9.6, 0.14, 7.6, -5.0, 3.3, 0.0, cedarCeilingMat, true, false);
    addBox(house, 10.5, 0.24, 8.4, -5.1, 3.48, 0.0, charredCladdingMat);
    addBox(house, 10.56, 0.08, 8.46, -5.1, 3.58, 0.0, blackSteelMat);

    // Recessed architectural ceiling downlights in Lounge
    for (const [dx, dz] of [
      [-7.2, -1.5],
      [-7.2, 1.5],
      [-3.5, -1.5],
      [-3.5, 1.5],
    ]) {
      addRecessedDownlight(house, dx, 3.22, dz);
    }

    // Lounge Back Wall + Curtain Glazing
    addBox(house, 6.2, 3.3, 0.24, -3.5, 1.65, -3.5, charredCladdingMat);
    for (let mx = -9.5; mx <= -0.5; mx += 1.5) {
      addBox(house, 0.08, 3.28, 0.14, mx, 1.64, 3.5, blackSteelMat);
    }
    addBox(house, 9.1, 0.09, 0.16, -5.0, 0.045, 3.5, blackSteelMat);
    addBox(house, 9.1, 0.09, 0.16, -5.0, 3.22, 3.5, blackSteelMat);
    addBox(house, 9.0, 3.16, 0.02, -5.0, 1.64, 3.5, glassMat, false, false);

    // West Curtain Wall (x = -9.5) looking straight onto Vista Panorama
    for (let mz = -3.5; mz <= 3.5; mz += 1.75) {
      addBox(house, 0.14, 3.28, 0.08, -9.5, 1.64, mz, blackSteelMat);
    }
    addBox(house, 0.02, 3.16, 7.0, -9.5, 1.64, 0.0, glassMat, false, false);
    addBox(house, 2.9, 3.16, 0.02, -8.05, 1.64, -3.5, glassMat, false, false);
    addBox(house, 0.09, 3.28, 0.14, -8.05, 1.64, -3.5, blackSteelMat);

    // Pleated Sheer Linen Curtains
    for (let c = 0; c < 12; c++) {
      const fold = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 3.14, 8),
        sheerCurtainMat
      );
      fold.position.set(-1.1 - c * 0.08, 1.6, 3.36 + (c % 2) * 0.03);
      house.add(fold);
    }

    // Slate Hearth + Cylindrical Wood-Burning Stove + Stacked Firewood
    addChamfered(house, 1.5, 0.06, 1.5, -7.9, 0.05, -2.05, honedStoneMat, 0.05, 0.01);
    const stoveGroup = new THREE.Group();
    stoveGroup.position.set(-7.9, 0.08, -2.05);
    const stoveBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.39, 0.41, 1.12, 28),
      blackSteelMat
    );
    stoveBody.position.y = 0.56;
    stoveBody.castShadow = true;
    stoveGroup.add(stoveBody);
    addBox(stoveGroup, 0.03, 0.16, 0.03, 0.36, 0.62, 0.22, brassMat);
    const flue = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 2.25, 18),
      blackSteelMat
    );
    flue.position.y = 2.15;
    flue.castShadow = true;
    stoveGroup.add(flue);

    const emberCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.36, 0.26),
      new THREE.MeshBasicMaterial({ color: 0xff7e1e })
    );
    emberCore.position.set(0.2, 0.54, 0.18);
    emberCore.rotation.y = Math.PI / 4;
    stoveGroup.add(emberCore);
    house.add(stoveGroup);

    // Fireside Log Basket
    addBox(house, 0.44, 0.36, 0.34, -8.55, 0.21, -2.55, blackSteelMat);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const bLog = new THREE.Mesh(
          new THREE.CylinderGeometry(0.045, 0.048, 0.38, 10),
          furnitureOakMat
        );
        bLog.rotation.z = Math.PI / 2;
        bLog.position.set(-8.55, 0.14 + row * 0.09, -2.64 + col * 0.09);
        house.add(bLog);
      }
    }

    const fireLight = new THREE.PointLight(0xff842b, 8.8, 15, 1.55);
    fireLight.position.set(-7.25, 0.78, -1.6);
    fireLight.castShadow = true;
    fireLight.shadow.bias = -0.002;
    house.add(fireLight);

    // Corner Brass & Linen Floor Lamp
    const lampBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.04, 20),
      travertineMat
    );
    lampBase.position.set(-7.7, 0.06, -3.0);
    house.add(lampBase);
    const lampStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.022, 1.52, 10),
      brassMat
    );
    lampStem.position.set(-7.7, 0.82, -3.0);
    house.add(lampStem);
    const lampDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.28, 20),
      new THREE.MeshBasicMaterial({ color: 0xffd596 })
    );
    lampDrum.position.set(-7.7, 1.62, -3.0);
    house.add(lampDrum);
    const floorLampLight = new THREE.PointLight(0xffb55c, 5.0, 11, 1.7);
    floorLampLight.position.set(-7.55, 1.58, -2.85);
    house.add(floorLampLight);

    // Jute Area Rug
    addChamfered(house, 4.6, 0.025, 4.1, -4.6, 0.045, 0.0, juteRugMat, 0.02, 0.005);

    // Twin Detailed Chamfered Bouclé Sofas
    const buildDetailedSofa = (x: number, z: number, rotY: number) => {
      const s = new THREE.Group();
      s.position.set(x, 0.04, z);
      s.rotation.y = rotY;
      addContactShadow(house, 2.9, 1.25, x, z, 0.048);

      addBox(s, 2.52, 0.07, 0.92, 0, 0.06, 0, walnutMat);
      addChamfered(s, 2.66, 0.16, 1.02, 0, 0.17, 0, boucleCharcoalMat, 0.05, 0.02);
      addChamfered(s, 1.12, 0.18, 0.88, -0.57, 0.34, 0.04, boucleCharcoalMat, 0.06, 0.025);
      addChamfered(s, 1.12, 0.18, 0.88, 0.57, 0.34, 0.04, boucleCharcoalMat, 0.06, 0.025);
      addChamfered(s, 2.66, 0.52, 0.24, 0, 0.48, -0.39, boucleCharcoalMat, 0.05, 0.02);
      addChamfered(s, 1.08, 0.42, 0.2, -0.56, 0.56, -0.22, boucleCharcoalMat, 0.06, 0.03);
      addChamfered(s, 1.08, 0.42, 0.2, 0.56, 0.56, -0.22, boucleCharcoalMat, 0.06, 0.03);
      addChamfered(s, 0.22, 0.46, 0.98, -1.23, 0.38, 0, boucleCharcoalMat, 0.06, 0.025);
      addChamfered(s, 0.22, 0.46, 0.98, 1.23, 0.38, 0, boucleCharcoalMat, 0.06, 0.025);

      const p1 = addChamfered(s, 0.44, 0.38, 0.14, -0.82, 0.55, -0.05, linenCreamMat, 0.06, 0.03);
      p1.rotation.set(-0.22, 0.35, 0.08);
      const p2 = addChamfered(s, 0.44, 0.38, 0.14, 0.84, 0.55, -0.04, cognacLeatherMat, 0.06, 0.03);
      p2.rotation.set(-0.2, -0.3, -0.06);
      addChamfered(s, 0.62, 0.04, 0.65, 0.65, 0.44, 0.22, linenCreamMat, 0.02, 0.01);
      addChamfered(s, 0.62, 0.24, 0.04, 0.65, 0.32, 0.52, linenCreamMat, 0.01, 0.008);
      house.add(s);
    };
    buildDetailedSofa(-4.6, -1.38, 0);
    buildDetailedSofa(-4.6, 1.38, Math.PI);

    // Fluted Travertine Coffee Table + Books, Vase & Candle
    addContactShadow(house, 1.85, 1.15, -4.6, 0.0, 0.058);
    addChamfered(house, 1.56, 0.075, 0.92, -4.6, 0.39, 0.0, travertineMat, 0.14, 0.018);
    for (const lx of [-5.0, -4.2]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 0.33, 20),
        travertineMat
      );
      leg.position.set(lx, 0.21, 0.0);
      leg.castShadow = true;
      house.add(leg);
    }
    addBox(house, 0.32, 0.04, 0.24, -4.95, 0.45, 0.12, plasterMat);
    const book2 = addBox(house, 0.28, 0.035, 0.22, -4.96, 0.488, 0.11, darkPlasterMat);
    book2.rotation.y = 0.08;
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.025, 24), walnutMat);
    tray.position.set(-4.35, 0.44, -0.08);
    house.add(tray);
    const vaseGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.06, 0),
        new THREE.Vector2(0.11, 0.09),
        new THREE.Vector2(0.095, 0.2),
        new THREE.Vector2(0.045, 0.28),
        new THREE.Vector2(0.055, 0.32),
      ],
      20
    );
    const coffeeVase = new THREE.Mesh(vaseGeo, ceramicMat);
    coffeeVase.position.set(-4.38, 0.45, -0.1);
    coffeeVase.castShadow = true;
    house.add(coffeeVase);
    for (let st = 0; st < 3; st++) {
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.38, 6), walnutMat);
      branch.position.set(-4.38 + (st - 1) * 0.03, 0.78, -0.1);
      branch.rotation.set(0.15 * (st - 1), st, 0.2 * (st - 1));
      house.add(branch);
    }
    const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.075, 14), ceramicMat);
    candle.position.set(-4.22, 0.49, 0.04);
    house.add(candle);
    const flame = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffb347 })
    );
    flame.position.set(-4.22, 0.54, 0.04);
    house.add(flame);

    // Oak Lounge Credenza Sideboard + Turntable + Vinyls + Plant
    addContactShadow(house, 1.9, 0.8, -2.85, 2.35);
    addChamfered(house, 1.72, 0.56, 0.54, -2.85, 0.42, 2.35, furnitureOakMat, 0.025, 0.01);
    for (const dx of [-3.55, -2.15]) {
      addBox(house, 0.05, 0.16, 0.42, dx, 0.1, 2.35, blackSteelMat);
    }
    for (let s = 0; s < 16; s++) {
      addBox(house, 0.03, 0.52, 0.02, -3.6 + s * 0.1, 0.42, 2.07, walnutMat);
    }
    addChamfered(house, 0.48, 0.06, 0.38, -2.6, 0.73, 2.34, walnutMat, 0.015, 0.005);
    const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.015, 24), blackSteelMat);
    platter.position.set(-2.65, 0.77, 2.34);
    house.add(platter);
    const labelDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.018, 16), terracottaMat);
    labelDisc.position.set(-2.65, 0.77, 2.34);
    house.add(labelDisc);
    for (let v = 0; v < 5; v++) {
      const sleeve = addBox(
        house,
        0.018,
        0.31,
        0.31,
        -3.28 + v * 0.03,
        0.85,
        2.35,
        v % 2 === 0 ? linenCreamMat : cognacLeatherMat
      );
      sleeve.rotation.z = -0.14;
    }
    const credenzaPlant = createIndoorPlantGroup(0.58, terracottaMat, soilMat, walnutMat, oliveLeafMat);
    credenzaPlant.position.set(-2.15, 0.7, 2.34);
    house.add(credenzaPlant);

    // Partition Wall (x = -0.5) + Museum Framed Artwork + Brass Picture Light
    addBox(house, 0.24, 3.3, 3.85, -0.5, 1.65, -1.58, plasterMat);
    addBox(house, 0.24, 0.55, 3.15, -0.5, 3.0, 1.92, plasterMat);
    addBox(house, 0.06, 1.18, 1.54, -0.65, 1.64, -1.0, walnutMat);
    addBox(house, 0.03, 1.06, 1.42, -0.68, 1.64, -1.0, plasterMat);
    const artCanvas = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.86, 1.18),
      new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.78 })
    );
    artCanvas.position.set(-0.69, 1.64, -1.0);
    house.add(artCanvas);
    addBox(house, 0.16, 0.025, 0.04, -0.7, 2.28, -1.0, brassMat);
    addBox(house, 0.03, 0.035, 0.65, -0.78, 2.28, -1.0, brassMat);
    const artLight = new THREE.PointLight(0xffd28a, 2.1, 4.2, 2);
    artLight.position.set(-0.88, 2.18, -1.0);
    house.add(artLight);

    // ------------------------------------------------------------------
    // 3. ZONE 2 — THE KITCHEN & DINING (x: -0.5..6.4, z: -3.5..3.5)
    // ------------------------------------------------------------------
    addBox(house, 6.9, 0.07, 7.0, 2.95, 0.0, 0.0, honedStoneMat, false, true);
    addBox(house, 7.2, 0.16, 7.4, 2.95, 3.3, 0.0, darkPlasterMat);
    addBox(house, 7.8, 0.26, 8.0, 3.0, 3.48, 0.0, charredCladdingMat);
    addRecessedDownlight(house, 1.0, 3.2, -1.5);
    addRecessedDownlight(house, 4.8, 3.2, -1.5);

    addBox(house, 6.9, 3.3, 0.24, 2.95, 1.65, 3.5, charredCladdingMat);
    addBox(house, 1.35, 3.3, 0.24, 0.18, 1.65, -3.5, plasterMat);
    addBox(house, 5.2, 1.05, 0.24, 3.8, 0.52, -3.5, darkPlasterMat);
    addBox(house, 5.2, 1.35, 0.24, 3.8, 2.62, -3.5, darkPlasterMat);
    addBox(house, 4.4, 0.9, 0.03, 3.8, 1.5, -3.5, glassMat, false, false);
    addBox(house, 4.46, 0.06, 0.14, 3.8, 1.05, -3.5, blackSteelMat);
    addBox(house, 4.46, 0.06, 0.14, 3.8, 1.95, -3.5, blackSteelMat);

    // Cabinetry, Countertop, Pantry & Styling
    addBox(house, 4.9, 0.88, 0.74, 3.6, 0.44, -3.02, blackSteelMat);
    addChamfered(house, 4.96, 0.06, 0.78, 3.6, 0.91, -3.02, travertineMat, 0.01, 0.008);
    addBox(house, 0.68, 0.02, 0.46, 3.6, 0.945, -3.02, blackSteelMat);
    addBox(house, 0.035, 0.34, 0.035, 3.6, 1.12, -3.22, brassMat);
    addBox(house, 0.03, 0.03, 0.18, 3.6, 1.28, -3.14, brassMat);
    addBox(house, 0.9, 3.24, 0.76, 5.85, 1.62, -3.02, darkPlasterMat);
    addBox(house, 4.2, 1.02, 0.56, 3.3, 2.75, -3.1, darkPlasterMat);
    addBox(house, 4.1, 0.025, 0.04, 3.3, 2.23, -2.92, new THREE.MeshBasicMaterial({ color: 0xffd18c }), false, false);

    addBox(house, 0.32, 0.36, 0.28, 2.05, 1.12, -3.04, blackSteelMat);
    addBox(house, 0.28, 0.025, 0.24, 2.05, 1.05, -2.95, brassMat);
    const board = addChamfered(house, 0.36, 0.025, 0.48, 2.65, 1.18, -3.3, furnitureOakMat, 0.04, 0.006);
    board.rotation.x = 1.32;
    const oilBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.24, 12), terracottaMat);
    oilBottle.position.set(4.35, 1.06, -3.05);
    house.add(oilBottle);

    // Solid Oak Dining Table + Runner + Ceramic Bowl + 6 Wishbone Chairs
    addContactShadow(house, 3.1, 1.6, 2.75, 0.45);
    addChamfered(house, 2.68, 0.075, 1.18, 2.75, 0.76, 0.45, furnitureOakMat, 0.06, 0.015);
    addBox(house, 0.1, 0.72, 0.86, 1.72, 0.36, 0.45, furnitureOakMat);
    addBox(house, 0.1, 0.72, 0.86, 3.78, 0.36, 0.45, furnitureOakMat);
    addBox(house, 1.9, 0.012, 0.08, 2.75, 0.32, 0.45, furnitureOakMat);
    addBox(house, 2.1, 0.008, 0.38, 2.75, 0.802, 0.45, linenCreamMat);
    const fruitBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.11, 0.09, 22), ceramicMat);
    fruitBowl.position.set(2.65, 0.85, 0.45);
    house.add(fruitBowl);
    const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.22, 16), terracottaMat);
    carafe.position.set(3.02, 0.91, 0.48);
    house.add(carafe);

    const buildWishboneChair = (cx: number, cz: number, rotY: number) => {
      const ch = new THREE.Group();
      ch.position.set(cx, 0, cz);
      ch.rotation.y = rotY;
      for (const [lx, lz] of [
        [-0.2, -0.18],
        [0.2, -0.18],
        [-0.2, 0.18],
        [0.2, 0.18],
      ]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.013, 0.46, 8), furnitureOakMat);
        leg.position.set(lx, 0.23, lz);
        leg.castShadow = true;
        ch.add(leg);
      }
      addChamfered(ch, 0.46, 0.045, 0.42, 0, 0.46, 0, linenCreamMat, 0.04, 0.01);
      const backArc = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.022, 8, 18, Math.PI), furnitureOakMat);
      backArc.rotation.x = Math.PI / 2;
      backArc.rotation.z = Math.PI;
      backArc.position.set(0, 0.76, 0.02);
      backArc.castShadow = true;
      ch.add(backArc);
      for (const sx of [-0.22, 0, 0.22]) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.31, 8), furnitureOakMat);
        sp.position.set(sx, 0.61, sx === 0 ? -0.22 : -0.02);
        ch.add(sp);
      }
      house.add(ch);
    };
    const chairOffsets = [-0.04, 0.03, -0.02];
    [2.02, 2.75, 3.48].forEach((cx, idx) => {
      buildWishboneChair(cx, -0.34, chairOffsets[idx]);
      buildWishboneChair(cx, 1.24, Math.PI - chairOffsets[idx]);
    });

    const kitchenTree = createIndoorPlantGroup(1.55, honedStoneMat, soilMat, walnutMat, oliveLeafMat);
    kitchenTree.position.set(0.35, 0.035, -2.5);
    house.add(kitchenTree);

    // Brass Dome Pendant + SpotLight Cone over Dining Table
    const pCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.2, 8), blackSteelMat);
    pCord.position.set(2.75, 2.7, 0.45);
    house.add(pCord);
    const pDome = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.26, 28, 1, true), blackSteelMat);
    pDome.position.set(2.75, 2.04, 0.45);
    house.add(pDome);
    const pInnerBrass = new THREE.Mesh(new THREE.ConeGeometry(0.43, 0.24, 28, 1, true), brassMat);
    pInnerBrass.position.set(2.75, 2.02, 0.45);
    house.add(pInnerBrass);
    const pBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 16, 12),
      new THREE.MeshBasicMaterial({ color: 0xffd590 })
    );
    pBulb.position.set(2.75, 1.97, 0.45);
    house.add(pBulb);

    const kitchenLight = new THREE.PointLight(0xffb964, 7.6, 13, 1.6);
    kitchenLight.position.set(2.75, 1.88, 0.45);
    kitchenLight.castShadow = true;
    house.add(kitchenLight);

    const loungeAmbientGlow = new THREE.PointLight(0xffa44c, 5.2, 15, 1.5);
    loungeAmbientGlow.position.set(-5.2, 2.55, 0.4);
    house.add(loungeAmbientGlow);

    // ------------------------------------------------------------------
    // 4. DARK CORRIDOR & ZONE 3 — THE SUITE
    // ------------------------------------------------------------------
    addBox(house, 0.24, 3.3, 3.3, 6.4, 1.65, -1.85, darkPlasterMat);
    addBox(house, 0.24, 3.3, 1.3, 6.4, 1.65, 2.85, darkPlasterMat);
    addBox(house, 0.24, 0.55, 2.4, 6.4, 3.0, 1.0, darkPlasterMat);

    addBox(house, 1.95, 0.07, 10.5, 7.35, 0.0, -1.65, oakMat, false, true);
    addBox(house, 2.1, 0.22, 10.6, 7.35, 3.34, -1.65, charredCladdingMat);
    addBox(house, 0.24, 3.3, 8.2, 8.25, 1.65, -0.6, charredCladdingMat);
    addBox(house, 0.24, 3.3, 1.4, 8.25, 1.65, -6.1, charredCladdingMat);
    addBox(house, 0.03, 3.2, 0.72, 8.25, 1.6, -5.05, glassMat, false, false);
    addBox(house, 0.24, 3.3, 3.3, 6.4, 1.65, -5.15, charredCladdingMat);
    addBox(house, 0.025, 0.03, 5.2, 6.53, 0.08, -2.5, new THREE.MeshBasicMaterial({ color: 0xffb86c }), false, false);

    const corridorSlitLight = new THREE.SpotLight(0xd2e3ed, 6.2, 10, Math.PI / 4, 0.65);
    corridorSlitLight.position.set(8.9, 2.2, -5.05);
    corridorSlitLight.target.position.set(6.8, 0.2, -5.05);
    house.add(corridorSlitLight);
    house.add(corridorSlitLight.target);

    // MASTER SUITE
    addBox(house, 7.4, 0.07, 6.5, 10.0, 0.0, -10.0, oakMat, false, true);
    addBox(house, 7.9, 0.22, 6.9, 10.0, 3.32, -10.0, charredCladdingMat);
    addRecessedDownlight(house, 8.2, 3.2, -8.2);
    addRecessedDownlight(house, 11.6, 3.2, -8.2);

    // Fluted Smoked-Walnut Headboard Wall
    addBox(house, 0.24, 3.3, 6.4, 6.4, 1.65, -10.0, darkPlasterMat);
    for (let fz = -12.9; fz <= -7.1; fz += 0.14) {
      addBox(house, 0.04, 3.22, 0.055, 6.54, 1.62, fz, walnutMat);
    }
    addBox(house, 5.4, 3.3, 0.24, 10.95, 1.65, -6.8, charredCladdingMat);
    addBox(house, 0.24, 3.3, 4.2, 13.6, 1.65, -8.9, concreteMat);
    addBox(house, 0.03, 3.1, 2.2, 13.6, 1.6, -12.1, glassMat, false, false);
    addBox(house, 0.08, 3.2, 0.12, 13.6, 1.6, -11.0, blackSteelMat);

    // Panoramic Mountain Picture Window framing real Vista Panorama
    addBox(house, 1.9, 3.3, 0.24, 7.35, 1.65, -13.2, darkPlasterMat);
    addBox(house, 1.2, 3.3, 0.24, 13.0, 1.65, -13.2, darkPlasterMat);
    addBox(house, 4.5, 0.62, 0.24, 10.15, 0.31, -13.2, darkPlasterMat);
    addBox(house, 4.5, 0.48, 0.24, 10.15, 3.06, -13.2, darkPlasterMat);
    addBox(house, 0.08, 2.3, 0.14, 10.15, 1.68, -13.2, blackSteelMat);
    addBox(house, 4.5, 2.25, 0.02, 10.15, 1.68, -13.2, glassMat, false, false);

    // Wool Rug + Upholstered Bed + Pillows + Tray + Lamps + Stone Bath
    addChamfered(house, 3.4, 0.022, 3.8, 8.3, 0.042, -9.9, juteRugMat, 0.03, 0.005);
    addContactShadow(house, 2.45, 2.2, 7.75, -9.9, 0.055);
    addChamfered(house, 0.16, 0.92, 2.36, 6.64, 0.56, -9.9, linenCreamMat, 0.04, 0.015);
    addChamfered(house, 2.25, 0.22, 2.08, 7.78, 0.18, -9.9, furnitureOakMat, 0.03, 0.01);
    addChamfered(house, 2.05, 0.22, 1.88, 7.82, 0.39, -9.9, linenCreamMat, 0.05, 0.02);
    addChamfered(house, 0.62, 0.25, 1.9, 8.5, 0.41, -9.9, boucleCharcoalMat, 0.04, 0.018);

    for (const pz of [-9.42, -10.38]) {
      const backP = addChamfered(house, 0.16, 0.42, 0.72, 6.84, 0.62, pz, linenCreamMat, 0.06, 0.03);
      backP.rotation.z = -0.18;
      const frontP = addChamfered(house, 0.36, 0.14, 0.68, 7.05, 0.54, pz, linenCreamMat, 0.06, 0.03);
      frontP.rotation.z = -0.1;
    }

    addChamfered(house, 0.36, 0.025, 0.46, 7.95, 0.52, -9.8, walnutMat, 0.02, 0.006);
    for (const mz of [-9.7, -9.9]) {
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.035, 0.075, 12), ceramicMat);
      mug.position.set(7.95, 0.57, mz);
      house.add(mug);
    }

    for (const lz of [-8.42, -11.38]) {
      addChamfered(house, 0.46, 0.16, 0.5, 6.82, 0.34, lz, walnutMat, 0.015, 0.008);
      const lampStemBed = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.18, 16), ceramicMat);
      lampStemBed.position.set(6.82, 0.51, lz);
      house.add(lampStemBed);
      const lampShadeBed = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 0.24, 20),
        new THREE.MeshBasicMaterial({ color: 0xffcd7d })
      );
      lampShadeBed.position.set(6.82, 0.68, lz);
      house.add(lampShadeBed);
    }
    const bedLight1 = new THREE.PointLight(0xffa747, 5.8, 10, 1.65);
    bedLight1.position.set(7.1, 0.86, -8.52);
    house.add(bedLight1);
    const bedLight2 = new THREE.PointLight(0xffa747, 5.8, 10, 1.65);
    bedLight2.position.set(7.1, 0.86, -11.28);
    house.add(bedLight2);

    // Sculpted Oval Stone Soaking Tub
    addContactShadow(house, 2.1, 1.35, 12.15, -11.55, 0.045);
    const tubGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.56, 0.0),
        new THREE.Vector2(0.66, 0.24),
        new THREE.Vector2(0.69, 0.54),
        new THREE.Vector2(0.64, 0.57),
        new THREE.Vector2(0.58, 0.54),
        new THREE.Vector2(0.52, 0.14),
        new THREE.Vector2(0.0, 0.14),
      ],
      32
    );
    const tubMesh = new THREE.Mesh(tubGeo, travertineMat);
    tubMesh.scale.set(1.36, 1, 0.82);
    tubMesh.position.set(12.15, 0.035, -11.55);
    tubMesh.castShadow = true;
    tubMesh.receiveShadow = true;
    house.add(tubMesh);

    addBox(house, 0.24, 0.025, 1.12, 12.1, 0.61, -11.55, furnitureOakMat);
    const towelRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.18, 14), linenCreamMat);
    towelRoll.rotation.z = Math.PI / 2;
    towelRoll.position.set(12.1, 0.67, -11.35);
    house.add(towelRoll);

    const tapStem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.86, 12), brassMat);
    tapStem.position.set(12.9, 0.46, -12.1);
    house.add(tapStem);
    addBox(house, 0.18, 0.025, 0.03, 12.82, 0.88, -12.1, brassMat);

    const suitePlant = createIndoorPlantGroup(1.15, terracottaMat, soilMat, walnutMat, oliveLeafMat);
    suitePlant.position.set(12.9, 0.035, -12.7);
    house.add(suitePlant);

    // ------------------------------------------------------------------
    // 5. ATMOSPHERIC LIGHTING
    // ------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(0xb2c5d1, 0x3b3426, 1.1);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xd2e1eb, 1.45);
    dirLight.position.set(-18, 16, 17);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 65;
    dirLight.shadow.camera.left = -22;
    dirLight.shadow.camera.right = 22;
    dirLight.shadow.camera.top = 22;
    dirLight.shadow.camera.bottom = -22;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    // ------------------------------------------------------------------
    // 6. TRUE 3D CAMERA POV SPLINE PATH THROUGH EVERY ROOM
    // ------------------------------------------------------------------
    const cameraCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-11.4, 1.48, 5.2),  // 0: Outside glass corner aligned for seamless handoff
        new THREE.Vector3(-9.7, 1.46, 3.6),   // entering right at corner glass mullion
        new THREE.Vector3(-8.8, 1.42, 2.4),   // inside past glowing stove
        new THREE.Vector3(-5.0, 1.38, 1.1),   // sweeping across lounge center
        new THREE.Vector3(-1.45, 1.38, 1.72), // 1: Settle in The lounge
        new THREE.Vector3(-0.3, 1.38, 1.95),  // turning clockwise past art wall & brass picture light
        new THREE.Vector3(0.95, 1.38, 2.25),  // 2: Settle in The kitchen
        new THREE.Vector3(4.5, 1.40, 1.15),   // gliding past dining table toward corridor doorway
        new THREE.Vector3(7.15, 1.38, -0.5),  // entering dark corridor
        new THREE.Vector3(7.2, 1.36, -5.8),   // passing corridor daylight slit
        new THREE.Vector3(7.25, 1.34, -7.8),  // entering The suite doorway
        new THREE.Vector3(7.45, 1.32, -8.1),  // 3: Settle in The suite
      ],
      false,
      "catmullrom",
      0.35
    );

    const lookAtCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-6.8, 1.24, -1.1),  // 0: Looking straight into glowing glass stove interior
        new THREE.Vector3(-6.8, 1.22, -1.2),
        new THREE.Vector3(-6.8, 1.20, -1.2),
        new THREE.Vector3(-6.9, 1.18, -1.15),
        new THREE.Vector3(-7.0, 1.18, -1.1),  // 1: Lounge wide view
        new THREE.Vector3(2.2, 1.18, -0.6),   // pivoting clockwise into dining room
        new THREE.Vector3(3.2, 1.12, -1.1),   // 2: Kitchen dining & ribbon window view
        new THREE.Vector3(6.8, 1.22, -1.4),   // aiming toward corridor portal
        new THREE.Vector3(7.25, 1.25, -5.8),  // down shadowed hallway toward vertical light slit
        new THREE.Vector3(9.4, 1.2, -9.8),    // turning right into bedroom suite
        new THREE.Vector3(10.6, 1.16, -11.4),
        new THREE.Vector3(10.8, 1.14, -11.6), // 3: Suite view (lamps, bed, mountain window, oval stone bath)
      ],
      false,
      "catmullrom",
      0.35
    );

    const mouseTarget = { x: 0, y: 0 };
    const mouseCurrent = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      mouseTarget.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.36;
      mouseTarget.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.16;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let smoothSplineT = smoothSegmentProgress(progressRef.current);
    const camPos = new THREE.Vector3();
    const camLook = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const forwardVec = new THREE.Vector3();
    const worldUp = new THREE.Vector3(0, 1, 0);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderLoop = () => {
      const elapsed = clock.getElapsedTime();
      const targetT = smoothSegmentProgress(progressRef.current);
      // Smooth steadicam damping
      smoothSplineT += (targetT - smoothSplineT) * 0.065;

      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.05;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.05;

      cameraCurve.getPoint(THREE.MathUtils.clamp(smoothSplineT, 0, 1), camPos);
      lookAtCurve.getPoint(THREE.MathUtils.clamp(smoothSplineT, 0, 1), camLook);

      fireLight.intensity =
        8.2 + Math.sin(elapsed * 6.5) * 0.7 + Math.cos(elapsed * 12.1) * 0.35;
      flame.scale.setScalar(1 + Math.sin(elapsed * 8.5) * 0.12);

      forwardVec.subVectors(camLook, camPos).normalize();
      rightVec.crossVectors(forwardVec, worldUp).normalize();
      camLook.addScaledVector(rightVec, mouseCurrent.x);
      camLook.y -= mouseCurrent.y;

      camera.position.copy(camPos);
      camera.lookAt(camLook);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      skyTex.dispose();
      vistaTex.dispose();
      artTex.dispose();
      contactShadowTex.dispose();
      for (const s of [
        oakFloorSet,
        cedarCeilingSet,
        charredTimberSet,
        concreteSet,
        plasterSet,
        darkPlasterSet,
        travertineSet,
        boucleCharcoalSet,
        linenCreamSet,
        juteRugSet,
      ]) {
        s.map.dispose();
        s.bumpMap.dispose();
      }
      envRT.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
