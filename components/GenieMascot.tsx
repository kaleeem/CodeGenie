'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import * as THREE from 'three';

export type GenieAction = 'spin' | 'flip' | 'magic' | 'wave' | 'lampRub' | 'sleep';

export interface GenieMascotProps {
  /** Set true while hovering the hero "Start a project" CTA button */
  ctaHovered?: boolean;
  /** Increment `id` to imperatively trigger an action (e.g., CTA click or AI tab click) */
  externalAction?: { action: GenieAction; id: number } | null;
  /** Show subtle 3D-anchored whisper hints beside the genie */
  showControls?: boolean;
}

interface ScrollKeyframe {
  p: number;
  nx: number;
  ny: number;
  z: number;
  rotZ: number;
  rotY: number;
  scale: number;
}

const SCROLL_KEYFRAMES: ScrollKeyframe[] = [
  { p: 0.0, nx: 0.24, ny: 0.07, z: 0.0, rotZ: 0.0, rotY: -0.18, scale: 0.9 },
  { p: 0.22, nx: -0.35, ny: 0.08, z: 0.7, rotZ: 0.26, rotY: 0.42, scale: 0.72 },
  { p: 0.45, nx: 0.0, ny: 0.22, z: 1.0, rotZ: Math.PI, rotY: 0.0, scale: 0.74 },
  { p: 0.68, nx: 0.35, ny: 0.0, z: 0.6, rotZ: Math.PI * 2 - 0.2, rotY: -0.44, scale: 0.72 },
  { p: 0.87, nx: -0.32, ny: -0.06, z: 0.8, rotZ: Math.PI * 2 + 0.16, rotY: 0.36, scale: 0.76 },
  { p: 1.0, nx: 0.0, ny: -0.1, z: 0.5, rotZ: Math.PI * 2, rotY: 0.0, scale: 0.8 },
];

export default function GenieMascot({
  ctaHovered = false,
  externalAction = null,
  showControls = true,
}: GenieMascotProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);
  const rawLaunchId = useId();
  const launchUid = rawLaunchId.replace(/[^a-zA-Z0-9_-]/g, '');
  const launchMaskId = `cg-launch-mask-${launchUid}`;
  const launchGradId = `cg-launch-grad-${launchUid}`;
  const launchCurtainRef = useRef<HTMLDivElement | null>(null);
  const launchHoleRef = useRef<SVGCircleElement | null>(null);
  const launchRingRef = useRef<SVGCircleElement | null>(null);
  const ctaHoveredRef = useRef(ctaHovered);
  const showHintsRef = useRef(showControls);
  const triggerActionRef = useRef<((action: GenieAction) => void) | null>(null);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [showLaunchCurtain, setShowLaunchCurtain] = useState(true);

  useEffect(() => {
    ctaHoveredRef.current = ctaHovered;
  }, [ctaHovered]);

  useEffect(() => {
    showHintsRef.current = showControls;
  }, [showControls]);

  useEffect(() => {
    if (externalAction && triggerActionRef.current) {
      triggerActionRef.current(externalAction.action);
    }
  }, [externalAction]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // 1. Scene, Camera & Transparent WebGL Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 8.8);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      document.documentElement.dataset.cgIntro = 'skip';
      if (launchCurtainRef.current) launchCurtainRef.current.style.display = 'none';
      queueMicrotask(() => setShowLaunchCurtain(false));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    stage.innerHTML = '';
    stage.appendChild(renderer.domElement);

    const getFrustumSize = () => {
      const vFov = (camera.fov * Math.PI) / 180;
      const height = 2 * Math.tan(vFov / 2) * camera.position.z;
      const width = height * camera.aspect;
      return { width, height };
    };

    // 2. Studio Lighting
    scene.add(new THREE.AmbientLight(0xd8ccf8, 0.58));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(-2.5, 4.5, 5.5);
    scene.add(keyLight);

    const violetRimLight = new THREE.DirectionalLight(0x8b5cf6, 2.8);
    violetRimLight.position.set(4.5, 3.0, -3.5);
    scene.add(violetRimLight);

    const cyanFillLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    cyanFillLight.position.set(-4.5, 0.5, 2.0);
    scene.add(cyanFillLight);

    const geniePointLight = new THREE.PointLight(0xa855f7, 2.4, 8.0, 1.6);
    scene.add(geniePointLight);

    // 3. Materials & Helpers
    const obsidianMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1726,
      metalness: 0.72,
      roughness: 0.24,
      clearcoat: 0.45,
    });

    const bodyIndigoMat = new THREE.MeshPhysicalMaterial({
      color: 0x221c38,
      metalness: 0.35,
      roughness: 0.28,
      clearcoat: 0.65,
    });

    const turbanMat = new THREE.MeshPhysicalMaterial({
      color: 0x2e2152,
      metalness: 0.25,
      roughness: 0.38,
      clearcoat: 0.25,
    });

    const visorMat = new THREE.MeshPhysicalMaterial({
      color: 0x06050a,
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });

    const glowVioletMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x8b5cf6,
      emissiveIntensity: 2.1,
      roughness: 0.15,
    });

    const eyeGlowMat = new THREE.MeshStandardMaterial({
      color: 0xf5f3ff,
      emissive: 0xa855f7,
      emissiveIntensity: 2.4,
      roughness: 0.1,
    });

    const createCodeGenieLogo3D = (material: THREE.Material) => {
      const logoGroup = new THREE.Group();

      const strokeR = 0.011;
      const starTip = 0.068;
      const curvePull = 0.022;

      // 1. Hollow 4-point sparkle outline in the center (4 concave quadratic arcs)
      const quadrants: Array<[THREE.Vector3, THREE.Vector3, THREE.Vector3]> = [
        [new THREE.Vector3(0, starTip, 0), new THREE.Vector3(curvePull, curvePull, 0), new THREE.Vector3(starTip, 0, 0)],
        [new THREE.Vector3(starTip, 0, 0), new THREE.Vector3(curvePull, -curvePull, 0), new THREE.Vector3(0, -starTip, 0)],
        [new THREE.Vector3(0, -starTip, 0), new THREE.Vector3(-curvePull, -curvePull, 0), new THREE.Vector3(-starTip, 0, 0)],
        [new THREE.Vector3(-starTip, 0, 0), new THREE.Vector3(-curvePull, curvePull, 0), new THREE.Vector3(0, starTip, 0)],
      ];

      for (const [p0, p1, p2] of quadrants) {
        const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);
        const arcGeo = new THREE.TubeGeometry(curve, 14, strokeR, 10, false);
        const arcMesh = new THREE.Mesh(arcGeo, material);
        arcMesh.userData.interactive = 'genie';
        logoGroup.add(arcMesh);
      }

      // 2. Four cardinal rays (top, bottom, left, right) extending from the 4 tips
      const cardinalRayGeo = new THREE.CapsuleGeometry(strokeR, 0.078, 6, 12);
      const cardinalDist = 0.112;
      const cardinalConfigs: Array<[number, number, number]> = [
        [0, cardinalDist, 0],
        [0, -cardinalDist, 0],
        [cardinalDist, 0, Math.PI / 2],
        [-cardinalDist, 0, Math.PI / 2],
      ];

      for (const [x, y, rotZ] of cardinalConfigs) {
        const ray = new THREE.Mesh(cardinalRayGeo, material);
        ray.position.set(x, y, 0);
        ray.rotation.z = rotZ;
        ray.userData.interactive = 'genie';
        logoGroup.add(ray);
      }

      // 3. Four shorter diagonal rays (45°, 135°, 225°, 315°), slightly detached from the center
      const diagRayGeo = new THREE.CapsuleGeometry(strokeR * 0.95, 0.052, 6, 12);
      const diagDist = 0.112;
      const diagAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];

      for (const angle of diagAngles) {
        const ray = new THREE.Mesh(diagRayGeo, material);
        ray.position.set(Math.cos(angle) * diagDist, Math.sin(angle) * diagDist, 0);
        ray.rotation.z = angle - Math.PI / 2;
        ray.userData.interactive = 'genie';
        logoGroup.add(ray);
      }

      return logoGroup;
    };

    // 4. Magic Lamp
    const lampGroup = new THREE.Group();
    scene.add(lampGroup);

    const lampProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.5, 0.06),
      new THREE.Vector2(0.24, 0.18),
      new THREE.Vector2(0.32, 0.26),
      new THREE.Vector2(0.76, 0.42),
      new THREE.Vector2(0.84, 0.56),
      new THREE.Vector2(0.68, 0.72),
      new THREE.Vector2(0.36, 0.8),
      new THREE.Vector2(0.4, 0.86),
      new THREE.Vector2(0.26, 0.88),
      new THREE.Vector2(0.0, 0.88),
    ];
    const lampBodyGeo = new THREE.LatheGeometry(lampProfile, 44);
    lampBodyGeo.scale(1.18, 0.92, 0.88);
    const lampBodyMesh = new THREE.Mesh(lampBodyGeo, obsidianMetalMat);
    lampBodyMesh.userData.interactive = 'lamp';
    lampGroup.add(lampBodyMesh);

    const lampBellyRimGeo = new THREE.TorusGeometry(0.82, 0.018, 12, 64);
    lampBellyRimGeo.rotateX(Math.PI / 2);
    lampBellyRimGeo.scale(1.18, 1.0, 0.88);
    const lampBellyRim = new THREE.Mesh(lampBellyRimGeo, glowVioletMat.clone());
    lampBellyRim.position.y = 0.52;
    lampGroup.add(lampBellyRim);

    const lampCollarRimGeo = new THREE.TorusGeometry(0.38, 0.018, 12, 48);
    lampCollarRimGeo.rotateX(Math.PI / 2);
    lampCollarRimGeo.scale(1.15, 1.0, 0.88);
    const lampCollarRim = new THREE.Mesh(lampCollarRimGeo, glowVioletMat.clone());
    lampCollarRim.position.y = 0.79;
    lampGroup.add(lampCollarRim);

    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.78, 0.48, 0),
      new THREE.Vector3(1.18, 0.54, 0),
      new THREE.Vector3(1.42, 0.76, 0),
      new THREE.Vector3(1.52, 0.96, 0),
    ]);
    const spoutGeo = new THREE.TubeGeometry(spoutCurve, 24, 0.11, 14, false);
    const posAttr = spoutGeo.attributes.position as THREE.BufferAttribute;
    const vTmp = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      vTmp.fromBufferAttribute(posAttr, i);
      const frac = THREE.MathUtils.clamp((vTmp.x - 0.78) / 0.76, 0, 1);
      const center = spoutCurve.getPoint(frac);
      vTmp.sub(center).multiplyScalar(THREE.MathUtils.lerp(1.15, 0.42, frac)).add(center);
      posAttr.setXYZ(i, vTmp.x, vTmp.y, vTmp.z);
    }
    spoutGeo.computeVertexNormals();
    const spoutMesh = new THREE.Mesh(spoutGeo, obsidianMetalMat);
    spoutMesh.userData.interactive = 'lamp';
    lampGroup.add(spoutMesh);

    const spoutTipRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.014, 10, 24),
      glowVioletMat.clone()
    );
    spoutTipRim.position.set(1.52, 0.96, 0);
    spoutTipRim.rotation.set(Math.PI / 2, 0, -0.5);
    lampGroup.add(spoutTipRim);

    const handleMesh = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 14, 36), obsidianMetalMat);
    handleMesh.position.set(-0.98, 0.58, 0);
    handleMesh.userData.interactive = 'lamp';
    lampGroup.add(handleMesh);

    const lidDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      obsidianMetalMat
    );
    lidDome.scale.set(1.12, 0.55, 0.88);
    lidDome.position.y = 0.8;
    lampGroup.add(lidDome);

    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 1), glowVioletMat.clone());
    finial.position.y = 1.02;
    lampGroup.add(finial);

    // 5. 3D CodeGenie Mascot
    const genieAnchor = new THREE.Group();
    scene.add(genieAnchor);

    const genieGroup = new THREE.Group();
    genieAnchor.add(genieGroup);

    const torsoGeo = new THREE.SphereGeometry(0.56, 36, 28);
    torsoGeo.scale(0.95, 1.05, 0.86);
    const torsoMesh = new THREE.Mesh(torsoGeo, bodyIndigoMat);
    torsoMesh.position.y = -0.45;
    torsoMesh.userData.interactive = 'genie_belly';
    genieGroup.add(torsoMesh);

    // Subtle repeating diamond damask texture for silk/velvet richness
    const createBrocadeTexture = () => {
      const size = 128;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, size, size);

        ctx.strokeStyle = '#c8c8c8';
        ctx.lineWidth = 2;
        const step = 32;
        for (let y = 0; y <= size; y += step) {
          for (let x = 0; x <= size; x += step) {
            ctx.beginPath();
            ctx.moveTo(x, y - step * 0.42);
            ctx.lineTo(x + step * 0.42, y);
            ctx.lineTo(x, y + step * 0.42);
            ctx.lineTo(x - step * 0.42, y);
            ctx.closePath();
            ctx.stroke();

            ctx.fillStyle = '#e6e6e6';
            ctx.beginPath();
            ctx.arc(x, y, 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3.5, 1.5);
      tex.needsUpdate = true;
      return tex;
    };

    const isNightTheme = () => {
      const root = document.documentElement;
      if (root.classList.contains('light') || root.getAttribute('data-theme') === 'light') return false;
      return root.classList.contains('dark') || root.getAttribute('data-theme') === 'dark';
    };

    const VEST_THEME = {
      night: {
        fabric: new THREE.Color(0xf3efe6),
        emissive: new THREE.Color(0xe6dfd1),
        lining: new THREE.Color(0xc9bda6),
        gold: new THREE.Color(0xe0b85c),
        goldEmissive: new THREE.Color(0xb88422),
        fabricEmissiveInt: 0.14,
        goldEmissiveInt: 0.44,
      },
      day: {
        fabric: new THREE.Color(0xa61c32),
        emissive: new THREE.Color(0x5c0d1b),
        lining: new THREE.Color(0x590c18),
        gold: new THREE.Color(0xf2c654),
        goldEmissive: new THREE.Color(0xc98816),
        fabricEmissiveInt: 0.16,
        goldEmissiveInt: 0.36,
      },
    };

    const vestBrocadeTex = createBrocadeTexture();
    const startPalette = isNightTheme() ? VEST_THEME.night : VEST_THEME.day;
    const BLACK_COLOR = new THREE.Color(0x000000);

    const vestMat = new THREE.MeshPhysicalMaterial({
      color: startPalette.fabric.clone(),
      emissive: startPalette.emissive.clone(),
      emissiveIntensity: startPalette.fabricEmissiveInt,
      metalness: 0.06,
      roughness: 0.62,
      sheen: 0.72,
      sheenRoughness: 0.52,
      sheenColor: new THREE.Color(0xfff1cc),
      bumpMap: vestBrocadeTex,
      bumpScale: 0.008,
    });

    const vestLiningMat = new THREE.MeshStandardMaterial({
      color: startPalette.lining.clone(),
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.BackSide,
    });

    const goldTrimMat = new THREE.MeshStandardMaterial({
      color: startPalette.gold.clone(),
      emissive: startPalette.goldEmissive.clone(),
      emissiveIntensity: startPalette.goldEmissiveInt,
      metalness: 0.88,
      roughness: 0.24,
    });

    const waistcoatGroup = new THREE.Group();
    genieGroup.add(waistcoatGroup);

    const vestGeos: THREE.BufferGeometry[] = [];
    const vestBaseRx = 0.585 * 0.95;
    const vestBaseRy = 0.585 * 1.05;
    const vestBaseRz = 0.585 * 0.86;
    const vestThetaTop = 0.62;
    const vestThetaBottom = 1.88;

    const getVestPoint = (u: number, v: number, offset = 0.009) => {
      // Open front V-taper centered at +Z leaves genie_belly uncovered
      const gapHalf = THREE.MathUtils.lerp(0.38, 0.64, Math.pow(v, 0.85));
      const phiStart = Math.PI / 2 + gapHalf;
      const phiEnd = Math.PI / 2 + Math.PI * 2 - gapHalf;
      const phi = THREE.MathUtils.lerp(phiStart, phiEnd, u);

      // Classic cropped Arabian dip at front lapels
      const frontProx = Math.pow(Math.abs(u - 0.5) * 2, 3);
      const theta = THREE.MathUtils.lerp(vestThetaTop, vestThetaBottom + frontProx * 0.06, v);

      return new THREE.Vector3(
        -(vestBaseRx + offset) * Math.cos(phi) * Math.sin(theta),
        -0.45 + (vestBaseRy + offset) * Math.cos(theta),
        (vestBaseRz + offset) * Math.sin(phi) * Math.sin(theta)
      );
    };

    const buildVestSurfaceGeo = (offset: number, cols = 48, rows = 16) => {
      const positions: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];

      for (let r = 0; r <= rows; r++) {
        const v = r / rows;
        for (let c = 0; c <= cols; c++) {
          const u = c / cols;
          const pt = getVestPoint(u, v, offset);
          positions.push(pt.x, pt.y, pt.z);
          uvs.push(u, v);
        }
      }

      const stride = cols + 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = r * stride + c;
          const b = a + stride;
          const cc = a + 1;
          const d = b + 1;
          indices.push(a, b, cc, b, d, cc);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      vestGeos.push(geo);
      return geo;
    };

    const addGoldTrimCurve = (points: THREE.Vector3[], radius = 0.015, segments = 36) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const geo = new THREE.TubeGeometry(curve, segments, radius, 8, false);
      vestGeos.push(geo);
      const mesh = new THREE.Mesh(geo, goldTrimMat);
      mesh.userData.interactive = 'genie';
      waistcoatGroup.add(mesh);
    };

    // Outer fabric shell + inner satin lining
    const vestOuterMesh = new THREE.Mesh(buildVestSurfaceGeo(0.009), vestMat);
    vestOuterMesh.userData.interactive = 'genie';
    waistcoatGroup.add(vestOuterMesh);

    const vestInnerMesh = new THREE.Mesh(buildVestSurfaceGeo(0.001), vestLiningMat);
    waistcoatGroup.add(vestInnerMesh);

    // Gold perimeter piping (collar, bottom hem, front lapels)
    addGoldTrimCurve(Array.from({ length: 37 }, (_, i) => getVestPoint(i / 36, 0, 0.012)), 0.016, 44);
    addGoldTrimCurve(Array.from({ length: 37 }, (_, i) => getVestPoint(i / 36, 1, 0.012)), 0.016, 44);
    addGoldTrimCurve(Array.from({ length: 17 }, (_, i) => getVestPoint(0, i / 16, 0.012)), 0.015, 22);
    addGoldTrimCurve(Array.from({ length: 17 }, (_, i) => getVestPoint(1, i / 16, 0.012)), 0.015, 22);

    // Inner parallel gold braid lines along the lapels
    addGoldTrimCurve(Array.from({ length: 17 }, (_, i) => getVestPoint(0.032, i / 16, 0.011)), 0.0065, 20);
    addGoldTrimCurve(Array.from({ length: 17 }, (_, i) => getVestPoint(0.968, i / 16, 0.011)), 0.0065, 20);

    // Gold shoulder epaulette arcs
    addGoldTrimCurve(
      Array.from({ length: 13 }, (_, i) => getVestPoint(THREE.MathUtils.lerp(0.14, 0.3, i / 12), 0.11, 0.012)),
      0.01,
      18
    );
    addGoldTrimCurve(
      Array.from({ length: 13 }, (_, i) => getVestPoint(THREE.MathUtils.lerp(0.7, 0.86, i / 12), 0.11, 0.012)),
      0.01,
      18
    );

    // Gold toggle buttons on front lapels
    const vestButtonGeo = new THREE.SphereGeometry(0.022, 14, 12);
    vestGeos.push(vestButtonGeo);
    for (const vBtn of [0.24, 0.45]) {
      for (const uBtn of [0.026, 0.974]) {
        const btn = new THREE.Mesh(vestButtonGeo, goldTrimMat);
        btn.position.copy(getVestPoint(uBtn, vBtn, 0.015));
        btn.userData.interactive = 'genie';
        waistcoatGroup.add(btn);
      }
    }

    // Curved gold diamond emblem on the back (visible during spins & flips)
    const backDiamondPts = [
      getVestPoint(0.5, 0.28, 0.012),
      getVestPoint(0.56, 0.48, 0.012),
      getVestPoint(0.5, 0.68, 0.012),
      getVestPoint(0.44, 0.48, 0.012),
      getVestPoint(0.5, 0.28, 0.012),
    ];
    for (let i = 0; i < 4; i++) {
      addGoldTrimCurve([backDiamondPts[i], backDiamondPts[i + 1]], 0.0085, 8);
    }
    const backCenterStud = new THREE.Mesh(vestButtonGeo, goldTrimMat);
    backCenterStud.scale.setScalar(0.95);
    backCenterStud.position.copy(getVestPoint(0.5, 0.48, 0.014));
    waistcoatGroup.add(backCenterStud);

    const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 14, 40), glowVioletMat.clone());
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.y = 0.08;
    genieGroup.add(neckRing);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.56, 0);
    genieGroup.add(headGroup);

    const headShellGeo = new THREE.SphereGeometry(0.62, 40, 32);
    headShellGeo.scale(1.06, 0.96, 0.98);
    const headShell = new THREE.Mesh(headShellGeo, bodyIndigoMat);
    headShell.userData.interactive = 'genie';
    headGroup.add(headShell);

    const visorGeo = new THREE.SphereGeometry(
      0.58, 36, 28,
      -Math.PI * 0.36, Math.PI * 0.72,
      Math.PI * 0.28, Math.PI * 0.44
    );
    visorGeo.scale(1.04, 0.94, 1.03);
    const visorMesh = new THREE.Mesh(visorGeo, visorMat);
    visorMesh.rotation.y = Math.PI / 2;
    visorMesh.position.set(0, -0.02, 0.05);
    visorMesh.userData.interactive = 'genie';
    headGroup.add(visorMesh);

    const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.014, 12, 48), glowVioletMat.clone());
    visorRim.scale.set(1.12, 0.78, 1);
    visorRim.position.set(0, -0.02, 0.44);
    headGroup.add(visorRim);

    const eyesContainer = new THREE.Group();
    eyesContainer.position.set(0, -0.01, 0.59);
    headGroup.add(eyesContainer);

    const eyePillGeo = new THREE.CapsuleGeometry(0.068, 0.11, 10, 16);
    const leftEyePill = new THREE.Mesh(eyePillGeo, eyeGlowMat);
    leftEyePill.position.set(-0.18, 0, 0);
    eyesContainer.add(leftEyePill);

    const rightEyePill = new THREE.Mesh(eyePillGeo, eyeGlowMat);
    rightEyePill.position.set(0.18, 0, 0);
    eyesContainer.add(rightEyePill);

    const happyArcGeo = new THREE.TorusGeometry(0.095, 0.026, 10, 24, Math.PI);
    const leftEyeHappy = new THREE.Mesh(happyArcGeo, eyeGlowMat);
    leftEyeHappy.position.set(-0.18, -0.03, 0.01);
    leftEyeHappy.visible = false;
    eyesContainer.add(leftEyeHappy);

    const rightEyeHappy = new THREE.Mesh(happyArcGeo, eyeGlowMat);
    rightEyeHappy.position.set(0.18, -0.03, 0.01);
    rightEyeHappy.visible = false;
    eyesContainer.add(rightEyeHappy);

    const angryBrowMat = new THREE.MeshStandardMaterial({
      color: 0xffe4e6,
      emissive: 0xfb7185,
      emissiveIntensity: 2.3,
      roughness: 0.15,
    });
    const angryBrowGeo = new THREE.CapsuleGeometry(0.021, 0.115, 6, 12);

    const leftAngryBrow = new THREE.Mesh(angryBrowGeo, angryBrowMat);
    leftAngryBrow.position.set(-0.18, 0.135, 0.03);
    leftAngryBrow.rotation.z = Math.PI / 2 - 0.42;
    leftAngryBrow.visible = false;
    eyesContainer.add(leftAngryBrow);

    const rightAngryBrow = new THREE.Mesh(angryBrowGeo, angryBrowMat);
    rightAngryBrow.position.set(0.18, 0.135, 0.03);
    rightAngryBrow.rotation.z = -(Math.PI / 2 - 0.42);
    rightAngryBrow.visible = false;
    eyesContainer.add(rightAngryBrow);

    const turbanGroup = new THREE.Group();
    turbanGroup.position.set(0, 0.36, 0);
    headGroup.add(turbanGroup);

    const turbanBand1 = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.13, 18, 42), turbanMat);
    turbanBand1.rotation.x = Math.PI / 2 - 0.12;
    turbanBand1.scale.set(1.06, 1.0, 0.92);
    turbanGroup.add(turbanBand1);

    const turbanBand2 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.11, 16, 36), turbanMat);
    turbanBand2.rotation.x = Math.PI / 2 + 0.1;
    turbanBand2.position.y = 0.13;
    turbanGroup.add(turbanBand2);

    const turbanGlowTrim = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.015, 10, 48), glowVioletMat.clone());
    turbanGlowTrim.rotation.x = Math.PI / 2 - 0.12;
    turbanGlowTrim.position.y = -0.03;
    turbanGroup.add(turbanGlowTrim);

    const logoGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xc4b5fd,
      emissiveIntensity: 2.0,
      roughness: 0.15,
    });

    const turbanLogo = createCodeGenieLogo3D(logoGlowMat);
    turbanLogo.position.set(0, 0.14, 0.57);
    turbanGroup.add(turbanLogo);

    const createFloatingHand = (side: number) => {
      const handGroup = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.15, 22, 18), bodyIndigoMat);
      palm.scale.set(0.95, 1.12, 0.82);
      palm.userData.interactive = 'genie';
      handGroup.add(palm);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 12, 24), glowVioletMat.clone());
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.12;
      handGroup.add(cuff);

      handGroup.position.set(side * 0.92, -0.32, 0.15);
      return handGroup;
    };

    const leftHand = createFloatingHand(-1);
    const rightHand = createFloatingHand(1);
    genieGroup.add(leftHand);
    genieGroup.add(rightHand);

    // Magic Rune Rings
    const magicRingGroup = new THREE.Group();
    magicRingGroup.position.set(0, 0.05, 0);
    magicRingGroup.scale.setScalar(0.001);
    magicRingGroup.visible = false;
    genieAnchor.add(magicRingGroup);

    const outerRuneRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.018, 12, 64), glowVioletMat.clone());
    outerRuneRing.rotation.x = Math.PI / 2.4;
    magicRingGroup.add(outerRuneRing);

    const cyanRuneMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.2,
    });
    const innerRuneRing = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.014, 12, 6), cyanRuneMat);
    innerRuneRing.rotation.x = Math.PI / 2.4;
    magicRingGroup.add(innerRuneRing);

    // 6. Procedural Soft Smoke Texture & Volumetric Smoke Tail
    const createSmokeTexture = () => {
      const size = 128;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.clearRect(0, 0, size, size);

        const puffs = [
          { x: 64, y: 64, r: 58, a: 0.42 },
          { x: 48, y: 56, r: 42, a: 0.28 },
          { x: 80, y: 60, r: 40, a: 0.25 },
          { x: 62, y: 78, r: 38, a: 0.22 },
        ];

        for (const p of puffs) {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0.0, `rgba(221, 214, 254, ${p.a})`);
          grad.addColorStop(0.38, `rgba(139, 92, 246, ${p.a * 0.72})`);
          grad.addColorStop(0.72, `rgba(76, 29, 149, ${p.a * 0.28})`);
          grad.addColorStop(1.0, 'rgba(30, 16, 60, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      return tex;
    };

    const smokeTexture = createSmokeTexture();

    const tailSegments = 30;
    const tailHistory = Array.from({ length: tailSegments }, () => new THREE.Vector3());

    interface SmokeTailNode {
      sprite: THREE.Sprite;
      baseScale: number;
      baseOpacity: number;
      rotSpeed: number;
      phase: number;
    }

    const smokeTailNodes: SmokeTailNode[] = [];

    for (let i = 0; i < tailSegments; i++) {
      const frac = i / (tailSegments - 1);
      const baseOpacity = THREE.MathUtils.lerp(0.18, 0.78, Math.pow(frac, 0.7));
      const mat = new THREE.SpriteMaterial({
        map: smokeTexture,
        color: i % 3 === 0 ? 0xc4b5fd : 0x8b5cf6,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const sprite = new THREE.Sprite(mat);
      sprite.material.rotation = Math.random() * Math.PI * 2;
      scene.add(sprite);

      smokeTailNodes.push({
        sprite,
        baseScale: THREE.MathUtils.lerp(0.28, 1.15, Math.pow(frac, 0.8)),
        baseOpacity,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.4 + Math.random() * 0.55),
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 7. Sparkle, Stardust & Emergence Smoke Puff Pools
    interface BurstParticle {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      life: number;
      decay: number;
    }
    const burstParticles: BurstParticle[] = [];
    const burstGeo = new THREE.OctahedronGeometry(0.045, 0);

    const spawnBurst = (origin: THREE.Vector3, count = 18, colorHex = 0xc4b5fd, speedMult = 1.0) => {
      for (let i = 0; i < count; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 3 === 0 ? 0x38bdf8 : colorHex,
          transparent: true,
          opacity: 1,
        });
        const mesh = new THREE.Mesh(burstGeo, mat);
        mesh.position.copy(origin);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = (0.04 + Math.random() * 0.065) * speedMult;
        scene.add(mesh);
        burstParticles.push({
          mesh,
          vel: new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta) * speed,
            Math.cos(phi) * speed + 0.015,
            Math.sin(phi) * Math.sin(theta) * speed
          ),
          life: 1.0,
          decay: 0.02 + Math.random() * 0.018,
        });
      }
    };

    interface SmokePuff {
      sprite: THREE.Sprite;
      vel: THREE.Vector3;
      life: number;
      decay: number;
      growRate: number;
      rotSpeed: number;
    }
    const smokePuffs: SmokePuff[] = [];

    const spawnSmokePuff = (
      origin: THREE.Vector3,
      count = 6,
      spread = 0.035,
      upwardBias = 0.032,
      initialScale = 0.35,
      colorHex?: number
    ) => {
      for (let i = 0; i < count; i++) {
        const mat = new THREE.SpriteMaterial({
          map: smokeTexture,
          color: colorHex ?? (i % 2 === 0 ? 0xa78bfa : 0x7c3aed),
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const sprite = new THREE.Sprite(mat);
        sprite.position.copy(origin);
        sprite.scale.setScalar(initialScale * (0.8 + Math.random() * 0.5));
        sprite.material.rotation = Math.random() * Math.PI * 2;
        scene.add(sprite);

        smokePuffs.push({
          sprite,
          vel: new THREE.Vector3(
            (Math.random() - 0.5) * spread,
            upwardBias + Math.random() * 0.025,
            (Math.random() - 0.5) * spread
          ),
          life: 1.0,
          decay: 0.014 + Math.random() * 0.012,
          growRate: 0.024 + Math.random() * 0.016,
          rotSpeed: (Math.random() - 0.5) * 2.2,
        });
      }
    };

    // 8. Scroll Pose Interpolation
    const sampleScrollPose = (progress: number) => {
      const p = THREE.MathUtils.clamp(progress, 0, 1);
      let k0 = SCROLL_KEYFRAMES[0];
      let k1 = SCROLL_KEYFRAMES[SCROLL_KEYFRAMES.length - 1];

      for (let i = 0; i < SCROLL_KEYFRAMES.length - 1; i++) {
        if (p >= SCROLL_KEYFRAMES[i].p && p <= SCROLL_KEYFRAMES[i + 1].p) {
          k0 = SCROLL_KEYFRAMES[i];
          k1 = SCROLL_KEYFRAMES[i + 1];
          break;
        }
      }

      const rawT = (p - k0.p) / Math.max(0.0001, k1.p - k0.p);
      const t = rawT * rawT * (3 - 2 * rawT);
      const arcBoost = Math.sin(rawT * Math.PI) * 0.06 * Math.sign(k1.nx - k0.nx || 1);

      return {
        nx: THREE.MathUtils.lerp(k0.nx, k1.nx, t),
        ny: THREE.MathUtils.lerp(k0.ny, k1.ny, t) + arcBoost,
        z: THREE.MathUtils.lerp(k0.z, k1.z, t),
        rotZ: THREE.MathUtils.lerp(k0.rotZ, k1.rotZ, t),
        rotY: THREE.MathUtils.lerp(k0.rotY, k1.rotY, t),
        scale: THREE.MathUtils.lerp(k0.scale, k1.scale, t),
      };
    };

    // 9. Interaction & Scroll Listeners
    let targetScrollP = 0;
    let smoothScrollP = 0;
    let wasDetached = false;

    const updateScrollTarget = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScrollP = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    };
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    updateScrollTarget();

    const mouse = { x: 0, y: 0 };
    const raycaster = new THREE.Raycaster();
    let hoveredTarget: 'genie' | 'genie_belly' | 'lamp' | null = null;
    let sleepingState = false;
    let activeAction: Exclude<GenieAction, 'sleep'> | null = null;
    let actionTimer = 0;
    let clickCycle = 0;
    let pendingClickTimer: number | null = null;
    let hasShownHoverSparkle = false;
    let currentBubble: string | null = null;
    let welcomeHintTimer = 5.2;
    let hasInteracted = false;
    let upsideDownQuipShown = false;
    let upsideDownQuipTimer = 0;

    type GenieLifeState = 'out' | 'sucking_in' | 'in_lamp' | 'angry_emerging';

    const SUCK_DURATION = 1.25;
    const ANGRY_DURATION = 2.8;
    const RUB_THRESHOLD = 210;

    const ANGRY_QUIPS = ['hey! I was comfy!', 'hmph! rude!!', 'five more minutes!'];
    const GIGGLE_DURATION = 1.05;      // Short chuckle burst (seconds)
    const GIGGLE_COOLDOWN = 1.2;       // Rest window before it can giggle again
    const TICKLE_WINDOW = 0.55;        // Max time between zig-zag reversals (seconds)
    const TICKLE_STROKE_MIN = 10;      // Min px per stroke before counting a direction
    const TICKLE_REVERSALS_NEEDED = 2; // Back-and-forth reversals needed to trigger

    const GIGGLE_QUIPS = ['hehe', 'easy, that tickles', 'okay okay!'];

    const NORMAL_EYE_COLOR = new THREE.Color(0xa855f7);
    const ANGRY_EYE_COLOR = new THREE.Color(0xfb7185);
    const NORMAL_LIGHT_COLOR = new THREE.Color(0xa855f7);
    const ANGRY_LIGHT_COLOR = new THREE.Color(0xfb7185);

    let lifeState: GenieLifeState = 'out';
    let lifeTimer = 0;
    let lampRubEnergy = 0;
    let lampRattleTimer = 3.2;
    let lampKnockQuipTimer = 0;
    const lampSuckOrigin = new THREE.Vector3();
    let angrySteamCooldown = 0;
    let angryQuip = ANGRY_QUIPS[0];

    let giggleTimer = 0;
    let giggleCooldown = 0;
    let giggleAmount = 0;
    let giggleSparkleCooldown = 0;
    let giggleQuip = GIGGLE_QUIPS[0];
    let tailVisibility = 1.0;

    // Committed-stroke zig-zag detector (ignores jitter & single-direction sweeps)
    let tickleReversals = 0;
    let tickleWindowTimer = 0;
    let strokeDx = 0;
    let strokeDy = 0;
    let committedDirX = 0;
    let committedDirY = 0;

    const resetTickleTracker = () => {
      tickleReversals = 0;
      tickleWindowTimer = 0;
      strokeDx = 0;
      strokeDy = 0;
      committedDirX = 0;
      committedDirY = 0;
    };

    const steamOrigin = new THREE.Vector3();
    const lampSpoutPos = new THREE.Vector3();
    const suckArcMid = new THREE.Vector3();
    const suckVecA = new THREE.Vector3();
    const suckVecB = new THREE.Vector3();

    const setBubble = (text: string | null) => {
      if (currentBubble !== text) {
        currentBubble = text;
        setBubbleText(text);
      }
    };

    let nextBlinkTime = 2.2;
    let blinkProgress = 0;
    let isBlinking = false;

    const setHappyEyes = (happy: boolean) => {
      leftEyePill.visible = !happy;
      rightEyePill.visible = !happy;
      leftEyeHappy.visible = happy;
      rightEyeHappy.visible = happy;
    };

    // Launch "Smoke-to-Genie" emergence state (only plays near page top)
    let introElapsed = window.scrollY > 80 ? 99 : 0;
    const INTRO_DURATION = 2.1;
    let introComplete = introElapsed >= INTRO_DURATION;
    let introPuffCooldown = 0;
    let introRevealTriggered = false;

    const genieSolidMats = [bodyIndigoMat, turbanMat, visorMat, vestMat, vestLiningMat, goldTrimMat];
    if (!introComplete) {
      genieAnchor.visible = false;
      genieSolidMats.forEach((m) => {
        m.transparent = true;
        m.opacity = 0;
        m.emissive = new THREE.Color(0x7c3aed);
        m.emissiveIntensity = 1.6;
        m.needsUpdate = true;
      });
    }

    const setGenieSolidOpacity = (opacity: number, emissiveGlow = 0, tintHex = 0x7c3aed) => {
      const needsAlpha = opacity < 0.999;
      for (const m of genieSolidMats) {
        if (m.transparent !== needsAlpha) {
          m.transparent = needsAlpha;
          m.needsUpdate = true;
        }
        m.opacity = opacity;
        const isVestMat = m === vestMat || m === goldTrimMat || m === vestLiningMat;
        if (needsAlpha || !isVestMat) {
          m.emissive = m.emissive ?? new THREE.Color(tintHex);
          if (emissiveGlow === 0) {
            m.emissive.setHex(0x000000);
          } else {
            m.emissive.setHex(tintHex);
          }
          m.emissiveIntensity = emissiveGlow;
        }
      }
    };

    const sendGenieIntoLamp = () => {
      if (lifeState !== 'out') return;
      if (pendingClickTimer !== null) {
        window.clearTimeout(pendingClickTimer);
        pendingClickTimer = null;
      }
      introComplete = true;
      hasInteracted = true;
      activeAction = null;
      sleepingState = false;
      magicRingGroup.visible = false;
      giggleTimer = 0;
      giggleAmount = 0;
      resetTickleTracker();
      leftAngryBrow.visible = false;
      rightAngryBrow.visible = false;
      eyeGlowMat.emissive.copy(NORMAL_EYE_COLOR);
      geniePointLight.color.copy(NORMAL_LIGHT_COLOR);
      setHappyEyes(false);

      lampSuckOrigin.copy(genieAnchor.position);
      lifeState = 'sucking_in';
      lifeTimer = 0;
      lampRubEnergy = 0;

      spawnBurst(genieAnchor.position.clone(), 12, 0xc4b5fd, 0.85);
    };

    const releaseGenieAngry = () => {
      if (lifeState !== 'in_lamp') return;
      hasInteracted = true;
      angryQuip = ANGRY_QUIPS[Math.floor(Math.random() * ANGRY_QUIPS.length)];
      lifeState = 'angry_emerging';
      lifeTimer = 0;
      lampRubEnergy = 0;
      lampKnockQuipTimer = 0;
      genieAnchor.visible = true;
      setHappyEyes(false);
    };

    const triggerAction = (action: GenieAction, markInteracted = true) => {
      if (launchActive) return;
      if (lifeState === 'sucking_in' || lifeState === 'angry_emerging') return;
      if (lifeState === 'in_lamp') {
        lampRattleTimer = 0.01;
        return;
      }

      giggleTimer = 0;
      giggleAmount = 0;
      resetTickleTracker();

      if (markInteracted) {
        hasInteracted = true;
      }

      if (action === 'sleep') {
        sleepingState = !sleepingState;
        activeAction = null;
        setHappyEyes(false);
        if (!sleepingState) {
          spawnBurst(genieAnchor.position.clone(), 14, 0xa855f7, 0.85);
        }
        return;
      }

      if (sleepingState) {
        sleepingState = false;
      }

      activeAction = action;
      actionTimer = 0;

      if (action === 'spin' || action === 'flip') {
        setHappyEyes(true);
        spawnBurst(genieAnchor.position.clone(), 22, 0xc4b5fd, 1.1);
      } else if (action === 'magic') {
        magicRingGroup.visible = true;
        spawnBurst(genieAnchor.position.clone(), 18, 0x38bdf8, 0.95);
      } else if (action === 'wave') {
        setHappyEyes(true);
      } else if (action === 'lampRub') {
        sendGenieIntoLamp();
      }
    };

    triggerActionRef.current = triggerAction;

    const getHitTarget = (
      clientX: number,
      clientY: number
    ): 'genie' | 'genie_belly' | 'lamp' | null => {
      const ndcX = (clientX / window.innerWidth) * 2 - 1;
      const ndcY = -(clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);

      const targets: THREE.Object3D[] = [];
      if (lifeState !== 'in_lamp' && genieAnchor.visible) targets.push(genieAnchor);
      if (lampGroup.visible) targets.push(lampGroup);
      if (targets.length === 0) return null;

      const hits = raycaster.intersectObjects(targets, true);
      const hit = hits.find((h) => h.object.userData?.interactive);
      return hit ? (hit.object.userData.interactive as 'genie' | 'genie_belly' | 'lamp') : null;
    };

    let lastMoveX = 0;
    let lastMoveY = 0;
    let hasLastMove = false;

    const onMouseMove = (e: MouseEvent) => {
      if (launchActive) return;
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      const dx = hasLastMove ? e.clientX - lastMoveX : 0;
      const dy = hasLastMove ? e.clientY - lastMoveY : 0;
      lastMoveX = e.clientX;
      lastMoveY = e.clientY;
      hasLastMove = true;

      const nextHovered = getHitTarget(e.clientX, e.clientY);
      if (
        (nextHovered === 'genie' || nextHovered === 'genie_belly') &&
        hoveredTarget !== 'genie' &&
        hoveredTarget !== 'genie_belly' &&
        !hasShownHoverSparkle &&
        lifeState === 'out'
      ) {
        hasShownHoverSparkle = true;
        spawnBurst(genieAnchor.position.clone(), 8, 0xc4b5fd, 0.55);
      }
      hoveredTarget = nextHovered;
      document.body.style.cursor = hoveredTarget ? 'pointer' : '';

      if (hoveredTarget === 'lamp' && (lifeState === 'out' || lifeState === 'in_lamp')) {
        const moveDist = Math.min(40, Math.hypot(dx, dy));
        lampRubEnergy += moveDist;

        if (moveDist > 4 && Math.random() < 0.25) {
          lampSpoutPos.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);
          spawnSmokePuff(
            lampSpoutPos,
            1,
            0.025,
            0.025,
            0.2,
            lifeState === 'in_lamp' ? 0xfb7185 : 0xc4b5fd
          );
        }

        if (lampRubEnergy >= RUB_THRESHOLD) {
          if (lifeState === 'out') sendGenieIntoLamp();
          else releaseGenieAngry();
        }
      }

      // Trigger a subtle giggle ONLY on a real back-and-forth zig-zag over the belly
      if (
        hoveredTarget === 'genie_belly' &&
        lifeState === 'out' &&
        !sleepingState &&
        !activeAction &&
        giggleCooldown <= 0
      ) {
        strokeDx += dx;
        strokeDy += dy;
        const strokeDist = Math.hypot(strokeDx, strokeDy);

        if (strokeDist >= TICKLE_STROKE_MIN) {
          const dirX = strokeDx / strokeDist;
          const dirY = strokeDy / strokeDist;
          strokeDx = 0;
          strokeDy = 0;

          if (committedDirX !== 0 || committedDirY !== 0) {
            const dot = dirX * committedDirX + dirY * committedDirY;
            // Sharp direction reversal (zig-zag)
            if (dot < -0.25) {
              tickleReversals += 1;
              tickleWindowTimer = TICKLE_WINDOW;

              if (tickleReversals >= TICKLE_REVERSALS_NEEDED) {
                resetTickleTracker();
                giggleTimer = GIGGLE_DURATION;
                giggleCooldown = GIGGLE_DURATION + GIGGLE_COOLDOWN;
                giggleSparkleCooldown = 0.25;
                giggleQuip = GIGGLE_QUIPS[Math.floor(Math.random() * GIGGLE_QUIPS.length)];
              }
            }
          } else {
            tickleWindowTimer = TICKLE_WINDOW;
          }

          committedDirX = dirX;
          committedDirY = dirY;
        }
      } else if (hoveredTarget !== 'genie_belly') {
        resetTickleTracker();
      }
    };

    const onWindowClick = (e: MouseEvent) => {
      if (launchActive) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('button, a, input, textarea')) return;
      if (e.detail >= 2) return;

      const hit = getHitTarget(e.clientX, e.clientY);
      if (!hit) return;

      if (hit === 'lamp') {
        if (lifeState === 'out') sendGenieIntoLamp();
        else if (lifeState === 'in_lamp') releaseGenieAngry();
        return;
      }

      if (lifeState !== 'out') return;

      hasInteracted = true;
      if (pendingClickTimer !== null) {
        window.clearTimeout(pendingClickTimer);
      }
      pendingClickTimer = window.setTimeout(() => {
        pendingClickTimer = null;
        if (lifeState !== 'out') return;
        const cycle: Array<'wave' | 'flip' | 'magic' | 'spin'> = ['wave', 'flip', 'magic', 'spin'];
        triggerAction(cycle[clickCycle % cycle.length]);
        clickCycle++;
      }, 210);
    };

    const onWindowDblClick = (e: MouseEvent) => {
      if (launchActive) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('button, a, input, textarea')) return;
      if (lifeState !== 'out') return;

      const hit = getHitTarget(e.clientX, e.clientY);
      if (hit !== 'genie' && hit !== 'genie_belly') return;

      if (pendingClickTimer !== null) {
        window.clearTimeout(pendingClickTimer);
        pendingClickTimer = null;
      }
      hasInteracted = true;
      triggerAction('sleep');
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      updateScrollTarget();
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onWindowClick);
    window.addEventListener('dblclick', onWindowDblClick);
    window.addEventListener('resize', onResize);

    // 10. Main 60FPS Animation Loop
    const clock = new THREE.Clock();
    const headWorldPos = new THREE.Vector3();
    const gazeRaycaster = new THREE.Raycaster();
    const gazeNdc = new THREE.Vector2();
    const cursorWorldPos = new THREE.Vector3();
    const localTarget = new THREE.Vector3();
    const headToCursorLocal = new THREE.Vector3();
    let animFrameId = 0;
    let stardustCooldown = 0;

    const damp = (current: number, target: number, lambda: number, dt: number) =>
      THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));

    const LAUNCH_FLY_END = 1.25;      // 0.00s - 1.25s: Lamp glides smoothly to center
    const LAUNCH_REVEAL_START = 1.65; // 1.25s - 1.65s: Anticipation hover & golden charge
    const LAUNCH_REVEAL_END = 3.05;   // 1.65s - 3.05s: Sweeping feathered iris clears every corner
    const LAUNCH_GLIDE_START = 2.45;  // 2.45s - 4.10s: Lamp glides home & genie emerges smoothly
    const LAUNCH_TOTAL_END = 4.10;    // Genie settled & waving

    const GOLD_BURST_COLOR = new THREE.Color(0xe0b85c);

    // Restore waistcoat theme colors immediately after smoke dissolve finishes
    const restoreVestPaletteImmediately = () => {
      const pal = isNightTheme() ? VEST_THEME.night : VEST_THEME.day;
      vestMat.color.copy(pal.fabric);
      vestMat.emissive.copy(pal.emissive);
      vestMat.emissiveIntensity = pal.fabricEmissiveInt;
      vestLiningMat.color.copy(pal.lining);
      vestLiningMat.emissive.copy(BLACK_COLOR);
      vestLiningMat.emissiveIntensity = 0;
      goldTrimMat.color.copy(pal.gold);
      goldTrimMat.emissive.copy(pal.goldEmissive);
      goldTrimMat.emissiveIntensity = pal.goldEmissiveInt;
    };

    const shouldPlayLaunch = (() => {
      try {
        if (document.documentElement.dataset.cgIntro === 'skip') return false;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        if (window.scrollY > 40) return false;
        return sessionStorage.getItem('cg_intro_seen') !== '1';
      } catch {
        return false;
      }
    })();

    let isDisposed = false;
    let launchActive = shouldPlayLaunch;
    let curtainHidden = false;
    let launchElapsed = 0;
    let launchBurstFired = false;
    let launchTailReset = false;
    let launchGenieStarted = false;
    let launchEventDispatched = false;
    let launchPuffCooldown = 0;

    const launchProj = new THREE.Vector3();
    const launchSpoutWorld = new THREE.Vector3();
    const centerLampPos = new THREE.Vector3();
    const entryStartPos = new THREE.Vector3();
    const homeLampPos = new THREE.Vector3();
    const launchHeroTarget = new THREE.Vector3();

    const dismissLaunchCurtain = () => {
      if (curtainHidden) return;
      curtainHidden = true;
      document.documentElement.dataset.cgIntro = 'skip';
      try {
        sessionStorage.setItem('cg_intro_seen', '1');
      } catch {
        // Ignore storage errors in private mode
      }
      if (launchCurtainRef.current) {
        launchCurtainRef.current.style.pointerEvents = 'none';
        launchCurtainRef.current.style.display = 'none';
      }
      queueMicrotask(() => {
        if (!isDisposed) setShowLaunchCurtain(false);
      });
    };

    const finishLaunchImmediately = () => {
      launchActive = false;
      introComplete = true;
      dismissLaunchCurtain();

      genieAnchor.visible = true;
      tailVisibility = 1.0;
      setGenieSolidOpacity(1, 0);
      restoreVestPaletteImmediately();

      lampGroup.rotation.y = 0;
      lampGroup.rotation.z = 0;
      geniePointLight.color.copy(NORMAL_LIGHT_COLOR);
      geniePointLight.intensity = 2.4;
      eyeGlowMat.emissiveIntensity = 2.3;

      // Snap tail history to the current torso bottom so it never stretches from (0,0,0)
      genieAnchor.updateMatrixWorld(true);
      const torsoPt = new THREE.Vector3(0, -0.62, 0).applyMatrix4(genieGroup.matrixWorld);
      for (let i = 0; i < tailSegments; i++) tailHistory[i].copy(torsoPt);

      if (!launchEventDispatched) {
        launchEventDispatched = true;
        window.dispatchEvent(new Event('cg:intro-revealed'));
      }
    };

    if (!launchActive) {
      finishLaunchImmediately();
    } else {
      // Suppress the older smoke-only launch intro so the two don't collide
      introComplete = true;
      genieAnchor.visible = false;
      tailVisibility = 0;
      setGenieSolidOpacity(0, 1.5, 0x7c3aed);
    }

    // Instant skip on click, wheel, touch, or key (0.14s guard ignores accidental load clicks)
    const onSkipLaunch = () => {
      if (launchActive && launchElapsed >= 0.14) finishLaunchImmediately();
    };
    if (launchActive) {
      window.addEventListener('click', onSkipLaunch);
      window.addEventListener('wheel', onSkipLaunch, { passive: true });
      window.addEventListener('touchstart', onSkipLaunch, { passive: true });
      window.addEventListener('keydown', onSkipLaunch);
    }

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const isCtaHover = ctaHoveredRef.current;

      if (!launchActive && introComplete && lifeState === 'out') {
        const targetVestPalette = isNightTheme() ? VEST_THEME.night : VEST_THEME.day;
        const vestBlend = 1 - Math.exp(-5.5 * dt);

        vestMat.color.lerp(targetVestPalette.fabric, vestBlend);
        vestMat.emissive.lerp(targetVestPalette.emissive, vestBlend);
        vestMat.emissiveIntensity = THREE.MathUtils.lerp(
          vestMat.emissiveIntensity,
          targetVestPalette.fabricEmissiveInt,
          vestBlend
        );
        vestLiningMat.color.lerp(targetVestPalette.lining, vestBlend);
        vestLiningMat.emissive.lerp(BLACK_COLOR, vestBlend);
        vestLiningMat.emissiveIntensity = THREE.MathUtils.lerp(
          vestLiningMat.emissiveIntensity,
          0,
          vestBlend
        );
        goldTrimMat.color.lerp(targetVestPalette.gold, vestBlend);
        goldTrimMat.emissive.lerp(targetVestPalette.goldEmissive, vestBlend);
        goldTrimMat.emissiveIntensity = THREE.MathUtils.lerp(
          goldTrimMat.emissiveIntensity,
          targetVestPalette.goldEmissiveInt,
          vestBlend
        );
      }

      smoothScrollP = damp(smoothScrollP, targetScrollP, 1.8, dt);
      const scrollVel = targetScrollP - smoothScrollP;
      const speed = Math.abs(scrollVel);

      lampRubEnergy = Math.max(0, lampRubEnergy - dt * 110);
      const isHoveringGenie = hoveredTarget === 'genie' || hoveredTarget === 'genie_belly';
      const isRubbingNow = hoveredTarget === 'lamp' && lampRubEnergy > 14;

      const frustum = getFrustumSize();
      const responsiveScale = THREE.MathUtils.clamp(frustum.width / 11.2, 0.58, 1.0);
      const pose = sampleScrollPose(smoothScrollP);

      const isDetached = smoothScrollP > 0.055;
      if (isDetached !== wasDetached) {
        wasDetached = isDetached;
        if (!launchActive && lifeState === 'out') {
          spawnBurst(genieAnchor.position.clone(), 16, 0xc4b5fd, 0.9);
        }
      }

      // Lamp Position & Travel Mode
      const worldPerPixel = frustum.height / window.innerHeight;
      const lampHomeX = 0.24 * frustum.width * (frustum.width < 8 ? 0.55 : 1.0);
      const lampHomeY = -0.27 * frustum.height + window.scrollY * worldPerPixel;

      const xSpread = frustum.width < 8 ? 0.65 : 1.0;
      const targetX = pose.nx * frustum.width * xSpread;
      const targetY = pose.ny * frustum.height + (sleepingState ? -0.18 : Math.sin(t * 2.3) * 0.11);
      const targetZ = pose.z + (isHoveringGenie && !sleepingState ? 0.4 : 0);
      const finalScale = pose.scale * responsiveScale;

      const leftHandPos = new THREE.Vector3(-0.92, -0.32 + Math.sin(t * 2.5) * 0.08, 0.15);
      const rightHandPos = new THREE.Vector3(0.92, -0.32 + Math.sin(t * 2.5 + 1.2) * 0.08, 0.15);

      let introSmokeVisibility = 1.0;
      let headTargetRotY = 0;
      let headTargetRotX = 0;
      let headTargetRotZ = 0;
      let eyeTargetX = 0;
      let eyeTargetY = -0.01;
      let isUpsideDown = false;
      let curScale = genieAnchor.scale.x;

      if (launchActive) {
        launchElapsed += dt;
        launchPuffCooldown -= dt;

        centerLampPos.set(-0.42 * responsiveScale, -0.56 * responsiveScale, 0.8);
        entryStartPos.set(-0.26 * frustum.width, -0.64 * frustum.height, -0.7);
        homeLampPos.set(lampHomeX, lampHomeY, 0);

        if (launchElapsed < LAUNCH_FLY_END) {
          // BEAT 1: Graceful ease-in-out glide into the center against pure black
          const p1 = launchElapsed / LAUNCH_FLY_END;
          const ease = p1 < 0.5 ? 4 * p1 * p1 * p1 : 1 - Math.pow(-2 * p1 + 2, 3) / 2;
          const arcY = Math.sin(p1 * Math.PI) * 0.48;

          lampGroup.visible = true;
          lampGroup.position.lerpVectors(entryStartPos, centerLampPos, ease);
          lampGroup.position.y += arcY;
          lampGroup.rotation.z = THREE.MathUtils.lerp(0.32, 0.04, ease);
          lampGroup.rotation.y = THREE.MathUtils.lerp(-0.58, 0, ease);
          lampGroup.scale.setScalar(THREE.MathUtils.lerp(0.42, 1.18, ease) * responsiveScale);

          genieAnchor.visible = false;
          tailVisibility = 0;

          // Warm golden glow follows the lamp so obsidian metal gleams on pure black
          lampGroup.updateMatrixWorld(true);
          launchSpoutWorld.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);
          geniePointLight.position.copy(lampGroup.position).add(new THREE.Vector3(0.4, 0.8, 1.8));
          geniePointLight.color.lerpColors(NORMAL_LIGHT_COLOR, GOLD_BURST_COLOR, ease * 0.75);
          geniePointLight.intensity = 2.4 + ease * 1.8;

          if (launchPuffCooldown <= 0) {
            launchPuffCooldown = 0.08;
            spawnSmokePuff(launchSpoutWorld, 1, 0.028, 0.02, 0.24, 0xe0b85c);
          }
        } else if (launchElapsed < LAUNCH_REVEAL_START) {
          // ANTICIPATION BEAT: Brief hover, swell & warm golden tremor before bursting open
          const chargeP = (launchElapsed - LAUNCH_FLY_END) / (LAUNCH_REVEAL_START - LAUNCH_FLY_END);

          lampGroup.visible = true;
          lampGroup.position.copy(centerLampPos);
          lampGroup.position.y += Math.sin(chargeP * Math.PI) * 0.08 * responsiveScale;
          lampGroup.rotation.z = 0.04 + Math.sin(t * 28) * 0.055 * chargeP * chargeP;
          lampGroup.rotation.y = 0;
          lampGroup.scale.setScalar((1.18 + Math.sin(chargeP * Math.PI * 0.5) * 0.06) * responsiveScale);

          genieAnchor.visible = false;
          tailVisibility = 0;

          lampGroup.updateMatrixWorld(true);
          launchSpoutWorld.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);
          geniePointLight.position.copy(launchSpoutWorld).add(new THREE.Vector3(0, 0.25, 1.6));
          geniePointLight.color.lerpColors(NORMAL_LIGHT_COLOR, GOLD_BURST_COLOR, 0.75 + chargeP * 0.25);
          geniePointLight.intensity = 4.2 + chargeP * 0.8;

          if (launchPuffCooldown <= 0) {
            launchPuffCooldown = 0.095;
            spawnSmokePuff(launchSpoutWorld, 1, 0.032, 0.03, 0.28, 0xe0b85c);
          }
        } else {
          // BEAT 2: Slow, sweeping feathered iris expanding straight from the spout tip
          const revealP = Math.min(
            (launchElapsed - LAUNCH_REVEAL_START) / (LAUNCH_REVEAL_END - LAUNCH_REVEAL_START),
            1
          );
          const revealEase = revealP < 0.5
            ? 2 * revealP * revealP
            : 1 - Math.pow(-2 * revealP + 2, 2) / 2;

          if (!launchBurstFired) {
            launchBurstFired = true;
            if (launchCurtainRef.current) launchCurtainRef.current.style.pointerEvents = 'none';
            lampGroup.updateMatrixWorld(true);
            launchSpoutWorld.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);
            spawnBurst(launchSpoutWorld.clone(), 28, 0xe0b85c, 0.95);
            spawnSmokePuff(launchSpoutWorld, 7, 0.05, 0.038, 0.44, 0xc4b5fd);
          }

          if (revealP > 0.35 && !launchEventDispatched) {
            launchEventDispatched = true;
            window.dispatchEvent(new Event('cg:intro-revealed'));
          }

          if (launchElapsed < LAUNCH_GLIDE_START) {
            const shudder = Math.max(0, 1 - (launchElapsed - LAUNCH_REVEAL_START) / 0.42);
            lampGroup.position.copy(centerLampPos);
            lampGroup.rotation.z = 0.04 + Math.sin(t * 34) * 0.11 * shudder;
            lampGroup.rotation.y = 0;
            lampGroup.scale.setScalar((1.18 + shudder * 0.06) * responsiveScale);
          } else {
            const gp = Math.min((launchElapsed - LAUNCH_GLIDE_START) / (LAUNCH_TOTAL_END - LAUNCH_GLIDE_START), 1);
            const gEase = gp < 0.5 ? 2 * gp * gp : 1 - Math.pow(-2 * gp + 2, 2) / 2;
            lampGroup.position.lerpVectors(centerLampPos, homeLampPos, gEase);
            lampGroup.rotation.z = THREE.MathUtils.lerp(0.04, 0, gEase) + Math.sin(gp * Math.PI) * -0.12;
            lampGroup.rotation.y = 0;
            lampGroup.scale.setScalar(THREE.MathUtils.lerp(1.18, 0.92, gEase) * responsiveScale);
          }

          // Project exact 3D spout world coordinate -> 2D SVG pixels
          lampGroup.updateMatrixWorld(true);
          launchSpoutWorld.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);
          launchProj.copy(launchSpoutWorld).project(camera);

          const sx = (launchProj.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-launchProj.y * 0.5 + 0.5) * window.innerHeight;
          const maxCornerDist = Math.hypot(
            Math.max(sx, window.innerWidth - sx),
            Math.max(sy, window.innerHeight - sy)
          );
          const radius = revealEase * maxCornerDist * 1.24;

          if (launchHoleRef.current) {
            launchHoleRef.current.setAttribute('cx', sx.toFixed(1));
            launchHoleRef.current.setAttribute('cy', sy.toFixed(1));
            launchHoleRef.current.setAttribute('r', radius.toFixed(1));
          }
          if (launchRingRef.current) {
            launchRingRef.current.setAttribute('cx', sx.toFixed(1));
            launchRingRef.current.setAttribute('cy', sy.toFixed(1));
            launchRingRef.current.setAttribute('r', (radius * 0.9).toFixed(1));
            launchRingRef.current.setAttribute('opacity', (Math.sin(revealP * Math.PI) * 0.72).toFixed(3));
          }

          // Hide curtain once via local flag (never spams setState each frame)
          if (revealP >= 1 && !curtainHidden) {
            dismissLaunchCurtain();
          }

          // BEAT 3: Overlap genie smoke-to-solid emergence while lamp glides home
          if (launchElapsed >= LAUNCH_GLIDE_START) {
            const ep = Math.min((launchElapsed - LAUNCH_GLIDE_START) / (LAUNCH_TOTAL_END - LAUNCH_GLIDE_START), 1);
            const eEase = 1 - Math.pow(1 - ep, 2.6);
            genieAnchor.visible = true;

            if (!launchTailReset) {
              launchTailReset = true;
              for (let i = 0; i < tailSegments; i++) tailHistory[i].copy(launchSpoutWorld);
            }

            launchHeroTarget.set(targetX, targetY, targetZ);
            genieAnchor.position.lerpVectors(launchSpoutWorld, launchHeroTarget, eEase);
            genieAnchor.rotation.y = THREE.MathUtils.lerp(-Math.PI * 1.35, pose.rotY, eEase);
            genieAnchor.rotation.z = THREE.MathUtils.lerp(0.28, pose.rotZ, eEase);
            curScale = Math.max(0.03, finalScale * eEase);
            genieAnchor.scale.setScalar(curScale);

            const solidP = THREE.MathUtils.smoothstep(ep, 0.14, 0.84);
            setGenieSolidOpacity(solidP, (1 - solidP) * 1.6, 0x7c3aed);
            tailVisibility = THREE.MathUtils.smoothstep(ep, 0.08, 0.72);
            geniePointLight.color.lerpColors(GOLD_BURST_COLOR, NORMAL_LIGHT_COLOR, solidP);
            geniePointLight.intensity = THREE.MathUtils.lerp(4.0, 2.4, solidP);
            geniePointLight.position.copy(genieAnchor.position).add(new THREE.Vector3(0, -0.3, 1.3));

            if (ep < 0.72 && launchPuffCooldown <= 0) {
              launchPuffCooldown = 0.085;
              spawnSmokePuff(genieAnchor.position.clone(), 2, 0.05, 0.022, 0.42);
            }

            if (ep >= 0.82 && !launchGenieStarted) {
              launchGenieStarted = true;
              spawnBurst(genieAnchor.position.clone(), 18, 0xc4b5fd, 0.85);
              // Set wave directly so launchActive guard on triggerAction doesn't block it
              activeAction = 'wave';
              actionTimer = 0;
              setHappyEyes(true);
            }

            if (activeAction === 'wave') {
              rightHandPos.set(1.05 + Math.sin(t * 14) * 0.16, 0.32 + Math.cos(t * 14) * 0.06, 0.35);
              headTargetRotZ = -0.14;
            }
          } else {
            const coolP = Math.min((launchElapsed - LAUNCH_REVEAL_START) / (LAUNCH_GLIDE_START - LAUNCH_REVEAL_START), 1);
            geniePointLight.intensity = THREE.MathUtils.lerp(5.0, 4.0, coolP);
            geniePointLight.position.copy(launchSpoutWorld).add(new THREE.Vector3(0, 0.2, 1.5));
          }

          if (launchElapsed >= LAUNCH_TOTAL_END) {
            launchActive = false;
            dismissLaunchCurtain();
            tailVisibility = 1.0;
            setGenieSolidOpacity(1, 0);
            restoreVestPaletteImmediately();
            geniePointLight.color.copy(NORMAL_LIGHT_COLOR);
            geniePointLight.intensity = 2.4;
          }
        }
      } else {
      let lampTargetX = lampHomeX;
      let lampTargetY = lampHomeY + Math.sin(t * 1.8) * 0.06;
      let lampTargetZ = 0;
      let lampTargetRotZ = Math.sin(t * 1.1) * 0.03;
      let lampTargetRotY = 0;
      let lampTargetScale = 0.92 * responsiveScale;

      if (lifeState === 'in_lamp') {
        lampTargetX = pose.nx * frustum.width * xSpread;
        lampTargetY = pose.ny * frustum.height + Math.sin(t * 2.2) * 0.1;
        lampTargetZ = pose.z;
        lampTargetRotY = pose.rotY * 0.7;
        const velTilt = THREE.MathUtils.clamp(-scrollVel * 2.2, -0.28, 0.28);
        lampTargetRotZ = Math.sin(pose.rotZ) * 0.22 + velTilt;
        lampTargetScale = pose.scale * 1.05 * responsiveScale;

        lampRattleTimer -= dt;
        if (lampKnockQuipTimer > 0) lampKnockQuipTimer -= dt;
        if (lampRattleTimer <= 0) {
          lampRattleTimer = 4.6 + Math.random() * 2.2;
          lampKnockQuipTimer = 1.6;
          lampSpoutPos.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);
          spawnSmokePuff(lampSpoutPos, 2, 0.03, 0.035, 0.26, 0xc4b5fd);
        }
        if (lampKnockQuipTimer > 1.15) {
          lampTargetRotZ += Math.sin(t * 42) * 0.16;
          lampTargetY += Math.abs(Math.sin(t * 24)) * 0.07;
        }
      } else if (lifeState === 'angry_emerging') {
        lampTargetX = pose.nx * frustum.width * xSpread - 0.15;
        lampTargetY = pose.ny * frustum.height - 0.95 * responsiveScale;
        lampTargetZ = pose.z;
        lampTargetScale = 0.85 * responsiveScale;
      }

      if (isRubbingNow) {
        lampTargetRotZ += Math.sin(t * 36) * 0.1;
        lampTargetY += Math.sin(t * 28) * 0.03;
      }

      const lampLambda =
        lifeState === 'out' && smoothScrollP < 0.08 ? 18 : lifeState === 'in_lamp' ? 2.6 : 5.0;
      lampGroup.position.x = damp(lampGroup.position.x, lampTargetX, lampLambda, dt);
      lampGroup.position.y = damp(lampGroup.position.y, lampTargetY, lampLambda, dt);
      lampGroup.position.z = damp(lampGroup.position.z, lampTargetZ, lampLambda, dt);
      lampGroup.rotation.z = damp(lampGroup.rotation.z, lampTargetRotZ, 8.0, dt);
      lampGroup.rotation.y = damp(lampGroup.rotation.y, lampTargetRotY, 4.0, dt);
      lampGroup.scale.setScalar(damp(lampGroup.scale.x, lampTargetScale, 5.0, dt));

      lampGroup.visible = lifeState !== 'out' || lampGroup.position.y < frustum.height * 0.85;
      lampGroup.updateMatrixWorld(true);
      lampSpoutPos.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);

      // Genie Scroll Position & Lifecycle State Machine

      if (lifeState === 'sucking_in') {
        lifeTimer += dt;
        const p = Math.min(lifeTimer / SUCK_DURATION, 1);

        if (p < 0.28) {
          const hp = p / 0.28;
          genieAnchor.position.set(
            lampSuckOrigin.x + Math.sin(t * 32) * 0.04,
            lampSuckOrigin.y + Math.sin(hp * Math.PI) * 0.26,
            lampSuckOrigin.z
          );
          leftHandPos.set(-1.05, 0.42 + Math.sin(t * 28) * 0.1, 0.25);
          rightHandPos.set(1.05, 0.42 + Math.cos(t * 28) * 0.1, 0.25);
          leftEyePill.scale.y = 1.28;
          rightEyePill.scale.y = 1.28;
          tailVisibility = 1.0;
        } else {
          const sp = (p - 0.28) / 0.72;
          const easeIn = sp * sp * (2.2 - 1.2 * sp);

          suckArcMid.set(
            THREE.MathUtils.lerp(lampSuckOrigin.x, lampSpoutPos.x, 0.45) + 0.5,
            THREE.MathUtils.lerp(lampSuckOrigin.y, lampSpoutPos.y, 0.45) + 0.55,
            0.35
          );
          suckVecA.lerpVectors(lampSuckOrigin, suckArcMid, easeIn);
          suckVecB.lerpVectors(suckArcMid, lampSpoutPos, easeIn);
          genieAnchor.position.lerpVectors(suckVecA, suckVecB, easeIn);

          genieAnchor.rotation.y += dt * (4 + sp * 16);
          genieAnchor.rotation.z = THREE.MathUtils.lerp(genieAnchor.rotation.z, 0.45, dt * 8);
          const shrink = Math.max(0.02, finalScale * (1 - Math.pow(sp, 1.35)));
          genieAnchor.scale.setScalar(shrink);

          setGenieSolidOpacity(Math.max(0, 1 - sp * 1.1), sp * 1.8, 0x7c3aed);
          tailVisibility = Math.max(0, 1 - sp * 1.25);

          if (Math.random() < 0.45) {
            spawnSmokePuff(genieAnchor.position.clone(), 1, 0.04, 0.015, 0.34, 0x8b5cf6);
          }
        }

        geniePointLight.position.copy(genieAnchor.position).add(new THREE.Vector3(0, -0.5, 1.2));

        if (p >= 1) {
          lifeState = 'in_lamp';
          lifeTimer = 0;
          lampRattleTimer = 3.2;
          genieAnchor.visible = false;
          tailVisibility = 0;
          setGenieSolidOpacity(1, 0);
          spawnBurst(lampSpoutPos.clone(), 18, 0xc4b5fd, 0.9);
        }
      } else if (lifeState === 'in_lamp') {
        tailVisibility = 0;
        geniePointLight.position.copy(lampGroup.position).add(new THREE.Vector3(0, 0.4, 1.1));
      } else if (lifeState === 'angry_emerging') {
        lifeTimer += dt;
        const poutTarget = new THREE.Vector3(
          pose.nx * frustum.width * xSpread,
          pose.ny * frustum.height + Math.sin(t * 2.5) * 0.08,
          pose.z + 0.4
        );

        const angerBlend = lifeTimer < 2.25 ? 1 : Math.max(0, 1 - (lifeTimer - 2.25) / 0.55);
        eyeGlowMat.emissive.lerpColors(NORMAL_EYE_COLOR, ANGRY_EYE_COLOR, angerBlend);
        geniePointLight.color.lerpColors(NORMAL_LIGHT_COLOR, ANGRY_LIGHT_COLOR, angerBlend);

        if (lifeTimer < 0.35) {
          genieAnchor.visible = false;
          lampGroup.rotation.z += Math.sin(t * 52) * 0.18;
          lampGroup.updateMatrixWorld(true);
          lampSpoutPos.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);
          if (Math.random() < 0.5) {
            spawnSmokePuff(lampSpoutPos, 1, 0.05, 0.055, 0.36, 0xfb7185);
          }
        } else if (lifeTimer < 0.9) {
          genieAnchor.visible = true;
          const ep = (lifeTimer - 0.35) / 0.55;
          const easeOut = 1 - Math.pow(1 - ep, 3);
          const elastic = ep > 0.6 ? Math.sin(((ep - 0.6) / 0.4) * Math.PI) * 0.16 : 0;

          genieAnchor.position.lerpVectors(lampSpoutPos, poutTarget, easeOut);
          genieAnchor.rotation.y = THREE.MathUtils.lerp(-Math.PI, pose.rotY, easeOut);
          genieAnchor.rotation.z = THREE.MathUtils.lerp(0.25, 0, easeOut);
          genieAnchor.scale.setScalar(Math.max(0.05, finalScale * (easeOut + elastic)));

          setGenieSolidOpacity(Math.min(1, ep * 1.4), (1 - ep) * 1.7, 0xfb7185);
          tailVisibility = THREE.MathUtils.smoothstep(ep, 0.1, 0.65);

          leftAngryBrow.visible = true;
          rightAngryBrow.visible = true;
          leftEyePill.scale.y = 0.72;
          rightEyePill.scale.y = 0.72;

          if (ep < 0.25) spawnBurst(lampSpoutPos.clone(), 16, 0xfb7185, 1.15);
        } else if (lifeTimer < ANGRY_DURATION) {
          const ap = (lifeTimer - 0.9) / (ANGRY_DURATION - 0.9);
          genieAnchor.position.x = damp(genieAnchor.position.x, poutTarget.x, 4.5, dt);
          genieAnchor.position.y = damp(
            genieAnchor.position.y,
            poutTarget.y + Math.abs(Math.sin(t * 7)) * 0.05,
            4.5,
            dt
          );
          genieAnchor.position.z = damp(genieAnchor.position.z, poutTarget.z, 4.5, dt);
          genieAnchor.rotation.y = damp(genieAnchor.rotation.y, 0, 5.0, dt);
          genieAnchor.rotation.z = damp(genieAnchor.rotation.z, 0, 5.0, dt);
          genieAnchor.scale.setScalar(
            damp(genieAnchor.scale.x, finalScale * (1 + angerBlend * 0.06), 5.0, dt)
          );

          setGenieSolidOpacity(1, 0);
          tailVisibility = 1.0;

          leftAngryBrow.visible = angerBlend > 0.15;
          rightAngryBrow.visible = angerBlend > 0.15;
          leftEyePill.scale.y = damp(
            leftEyePill.scale.y,
            THREE.MathUtils.lerp(1, 0.72, angerBlend),
            10,
            dt
          );
          rightEyePill.scale.y = damp(
            rightEyePill.scale.y,
            THREE.MathUtils.lerp(1, 0.72, angerBlend),
            10,
            dt
          );

          leftHandPos.set(-0.74, -0.36 + Math.sin(t * 9) * 0.03, 0.34);
          rightHandPos.set(0.74, -0.36 + Math.sin(t * 9) * 0.03, 0.34);
          headTargetRotZ = Math.sin(t * 14) * 0.08 * angerBlend;

          genieAnchor.updateMatrixWorld(true);
          angrySteamCooldown -= dt;
          if (ap < 0.72 && angrySteamCooldown <= 0) {
            angrySteamCooldown = 0.28;
            const cs = genieAnchor.scale.x;
            headGroup.getWorldPosition(steamOrigin);
            spawnSmokePuff(
              steamOrigin.clone().add(new THREE.Vector3(-0.55 * cs, 0.15 * cs, 0)),
              1,
              0.025,
              0.038,
              0.22,
              0xfb7185
            );
            spawnSmokePuff(
              steamOrigin.clone().add(new THREE.Vector3(0.55 * cs, 0.15 * cs, 0)),
              1,
              0.025,
              0.038,
              0.22,
              0xfb7185
            );
          }
        } else {
          lifeState = 'out';
          leftAngryBrow.visible = false;
          rightAngryBrow.visible = false;
          leftEyePill.scale.y = 1;
          rightEyePill.scale.y = 1;
          eyeGlowMat.emissive.copy(NORMAL_EYE_COLOR);
          geniePointLight.color.copy(NORMAL_LIGHT_COLOR);
          setGenieSolidOpacity(1, 0);
        }

        geniePointLight.position.copy(genieAnchor.position).add(new THREE.Vector3(0, -0.5, 1.2));
      } else {
        // Normal lifeState === 'out'
        tailVisibility = 1.0;

        if (!introComplete) {
          const speedUp = targetScrollP > 0.03 ? 3.5 : 1.0;
          introElapsed += dt * speedUp;
          introPuffCooldown -= dt;

          if (introElapsed < 0.55) {
            const p1 = introElapsed / 0.55;
            lampGroup.rotation.z = Math.sin(p1 * Math.PI * 6) * 0.16 * (1 - p1 * 0.3);
            lampGroup.position.y += Math.sin(p1 * Math.PI) * 0.14;
            lampGroup.updateMatrixWorld(true);
            lampSpoutPos.set(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);
            geniePointLight.intensity = 2.4 + p1 * 3.2;

            genieAnchor.visible = false;
            genieAnchor.position.copy(lampSpoutPos);
            genieAnchor.scale.setScalar(0.01);
            introSmokeVisibility = p1 * 0.5;

            if (introPuffCooldown <= 0) {
              introPuffCooldown = 0.055;
              spawnSmokePuff(lampSpoutPos, 3, 0.04, 0.045, 0.32);
            }
          } else if (introElapsed < INTRO_DURATION) {
            genieAnchor.visible = true;
            const rawP = (introElapsed - 0.55) / (INTRO_DURATION - 0.55);
            const easeOut = 1 - Math.pow(1 - rawP, 3);
            const overshoot = rawP > 0.7 ? Math.sin(((rawP - 0.7) / 0.3) * Math.PI) * 0.06 : 0;

            const heroTarget = new THREE.Vector3(targetX, targetY, targetZ);
            const midArc = new THREE.Vector3(
              THREE.MathUtils.lerp(lampSpoutPos.x, heroTarget.x, 0.5) + 0.45,
              THREE.MathUtils.lerp(lampSpoutPos.y, heroTarget.y, 0.5) + 0.3,
              0.3
            );
            const posA = new THREE.Vector3().lerpVectors(lampSpoutPos, midArc, easeOut);
            const posB = new THREE.Vector3().lerpVectors(midArc, heroTarget, easeOut);
            genieAnchor.position.lerpVectors(posA, posB, easeOut);

            genieAnchor.rotation.y = THREE.MathUtils.lerp(-Math.PI * 1.5, pose.rotY, easeOut);
            genieAnchor.rotation.z = THREE.MathUtils.lerp(0.35, pose.rotZ, easeOut);
            genieAnchor.scale.setScalar(Math.max(0.02, finalScale * (easeOut + overshoot)));

            const solidProgress = THREE.MathUtils.smoothstep(rawP, 0.18, 0.85);
            setGenieSolidOpacity(solidProgress, (1 - solidProgress) * 1.8, 0x7c3aed);
            eyeGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.2, 2.8, solidProgress);
            introSmokeVisibility = THREE.MathUtils.lerp(0.5, 1.0, easeOut);

            if (rawP < 0.78 && introPuffCooldown <= 0) {
              introPuffCooldown = 0.06;
              spawnSmokePuff(genieAnchor.position.clone(), 2, 0.055, 0.02, 0.55);
            }

            if (rawP >= 0.85 && !introRevealTriggered) {
              introRevealTriggered = true;
              spawnBurst(genieAnchor.position.clone(), 22, 0xc4b5fd, 1.0);
              triggerAction('wave', false);
            }
          } else {
            introComplete = true;
            genieAnchor.visible = true;
            geniePointLight.intensity = 2.4;
            setGenieSolidOpacity(1, 0);
          }
        }

        if (introComplete) {
          genieAnchor.position.x = damp(genieAnchor.position.x, targetX, 2.6, dt);
          genieAnchor.position.y = damp(genieAnchor.position.y, targetY, 2.6, dt);
          genieAnchor.position.z = damp(genieAnchor.position.z, targetZ, 2.8, dt);

          const velTiltZ = THREE.MathUtils.clamp(-scrollVel * 1.8, -0.22, 0.22);
          genieAnchor.rotation.z = damp(genieAnchor.rotation.z, pose.rotZ + velTiltZ, 2.5, dt);
          genieAnchor.rotation.y = damp(genieAnchor.rotation.y, pose.rotY, 2.6, dt);

          const dampedScale = damp(genieAnchor.scale.x, finalScale, 3.0, dt);
          genieAnchor.scale.setScalar(dampedScale);
        }

        geniePointLight.position.copy(genieAnchor.position).add(new THREE.Vector3(0, -0.5, 1.2));

        stardustCooldown -= dt;
        if (introComplete && speed > 0.004 && stardustCooldown <= 0) {
          stardustCooldown = 0.045;
          spawnBurst(genieAnchor.position.clone(), 2, 0xc4b5fd, 0.45);
        }

        const cosRoll = Math.cos(genieAnchor.rotation.z);
        isUpsideDown = cosRoll < -0.35;

        if (!activeAction && !sleepingState && lifeState === 'out') {
          setHappyEyes(isUpsideDown || (isCtaHover && !isDetached) || giggleAmount > 0.25);
        }

        if (!sleepingState && !leftEyeHappy.visible && giggleAmount < 0.1) {
          if (!isBlinking && t > nextBlinkTime) {
            isBlinking = true;
            blinkProgress = 0;
          }
          if (isBlinking) {
            blinkProgress += dt * 9.5;
            const sy = 1 - Math.sin(Math.min(blinkProgress, Math.PI)) * 0.92;
            leftEyePill.scale.y = sy;
            rightEyePill.scale.y = sy;
            if (blinkProgress >= Math.PI) {
              isBlinking = false;
              leftEyePill.scale.y = 1;
              rightEyePill.scale.y = 1;
              nextBlinkTime = t + 2.4 + Math.random() * 3.0;
            }
          }
        }

        genieAnchor.updateMatrixWorld(true);

        if (sleepingState) {
          headTargetRotY = 0;
          headTargetRotX = 0.24;
          eyeTargetX = 0;
          eyeTargetY = -0.035;
        } else if (isCtaHover && !isDetached) {
          headTargetRotY = -0.42;
          headTargetRotX = 0.16;
          eyeTargetX = -0.055;
          eyeTargetY = -0.03;
        } else {
          gazeNdc.set(mouse.x, mouse.y);
          gazeRaycaster.setFromCamera(gazeNdc, camera);

          const gazePlaneZ = genieAnchor.position.z + 2.4;
          const dirZ = gazeRaycaster.ray.direction.z;
          const tPlane =
            Math.abs(dirZ) > 0.0001
              ? (gazePlaneZ - gazeRaycaster.ray.origin.z) / dirZ
              : 6.0;

          cursorWorldPos
            .copy(gazeRaycaster.ray.origin)
            .addScaledVector(gazeRaycaster.ray.direction, Math.max(0.5, tPlane));

          localTarget.copy(cursorWorldPos);
          genieGroup.worldToLocal(localTarget);

          headToCursorLocal.copy(localTarget).sub(headGroup.position);

          const safeZ = Math.max(0.85, headToCursorLocal.z);
          const horizDist = Math.hypot(headToCursorLocal.x, safeZ);

          const rawYaw = Math.atan2(headToCursorLocal.x, safeZ);
          const rawPitch = -Math.atan2(headToCursorLocal.y, horizDist);

          headTargetRotY = THREE.MathUtils.clamp(rawYaw * 0.72, -0.58, 0.58);
          headTargetRotX = THREE.MathUtils.clamp(rawPitch * 0.68, -0.36, 0.36);

          const normX = THREE.MathUtils.clamp(headToCursorLocal.x / (safeZ * 1.15), -1, 1);
          const normY = THREE.MathUtils.clamp(headToCursorLocal.y / (safeZ * 1.15), -1, 1);
          eyeTargetX = normX * 0.072;
          eyeTargetY = -0.01 + normY * 0.052;
        }

        if (isUpsideDown && !sleepingState && !activeAction) {
          leftHandPos.set(-1.02 + Math.sin(t * 7) * 0.1, 0.18 + Math.cos(t * 7) * 0.08, 0.25);
          rightHandPos.set(1.02 - Math.sin(t * 7) * 0.1, 0.18 + Math.cos(t * 7) * 0.08, 0.25);
        } else if (isCtaHover && !isDetached && !sleepingState && !activeAction) {
          rightHandPos.set(1.02 + Math.sin(t * 11) * 0.14, 0.25 + Math.cos(t * 11) * 0.06, 0.35);
        }

        const targetEyeEmissive = sleepingState
          ? 0.65
          : isHoveringGenie || isUpsideDown
          ? 3.3
          : 2.3;
        if (introComplete) {
          eyeGlowMat.emissiveIntensity = THREE.MathUtils.lerp(
            eyeGlowMat.emissiveIntensity,
            targetEyeEmissive,
            dt * 6
          );
        }
        if (sleepingState) {
          leftEyePill.scale.y = THREE.MathUtils.lerp(leftEyePill.scale.y, 0.14, dt * 5);
          rightEyePill.scale.y = THREE.MathUtils.lerp(rightEyePill.scale.y, 0.14, dt * 5);
        }

        if (activeAction) {
          actionTimer += dt;
          if (activeAction === 'spin') {
            const p = Math.min(actionTimer / 1.05, 1);
            genieGroup.rotation.y = (1 - Math.pow(1 - p, 3)) * Math.PI * 2;
            leftHandPos.set(-1.05, 0.15, 0.25);
            rightHandPos.set(1.05, 0.15, 0.25);
            if (p >= 1) {
              activeAction = null;
              genieGroup.rotation.y = 0;
            }
          } else if (activeAction === 'flip') {
            const p = Math.min(actionTimer / 1.15, 1);
            const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            genieGroup.rotation.z = ease * Math.PI * 2;
            genieGroup.position.y = Math.sin(p * Math.PI) * 0.35;
            leftHandPos.set(-1.05, 0.2, 0.25);
            rightHandPos.set(1.05, 0.2, 0.25);
            if (p >= 1) {
              activeAction = null;
              genieGroup.rotation.z = 0;
              genieGroup.position.y = 0;
            }
          } else if (activeAction === 'magic') {
            const p = Math.min(actionTimer / 2.2, 1);
            leftHandPos.set(-1.02, 0.28 + Math.sin(t * 8) * 0.06, 0.35);
            rightHandPos.set(1.02, 0.28 + Math.cos(t * 8) * 0.06, 0.35);
            const ringScale = p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1.0;
            magicRingGroup.scale.setScalar(Math.max(0.001, ringScale));
            outerRuneRing.rotation.z += dt * 1.8;
            innerRuneRing.rotation.z -= dt * 2.6;
            magicRingGroup.rotation.y += dt * 0.9;
            if (p >= 1) {
              activeAction = null;
              magicRingGroup.visible = false;
            }
          } else if (activeAction === 'wave') {
            const p = Math.min(actionTimer / 1.4, 1);
            rightHandPos.set(1.05 + Math.sin(t * 14) * 0.16, 0.32 + Math.cos(t * 14) * 0.06, 0.35);
            headTargetRotZ = -0.14;
            if (p >= 1) activeAction = null;
          } else if (activeAction === 'lampRub') {
            if (actionTimer >= 1.2) activeAction = null;
          }
        } else {
          genieGroup.rotation.y = damp(genieGroup.rotation.y, 0, 6, dt);
        }
      }
      }

      curScale = genieAnchor.scale.x;

      // Decay giggle burst, cooldown, and zig-zag window
      if (giggleTimer > 0) giggleTimer = Math.max(0, giggleTimer - dt);
      if (giggleCooldown > 0) giggleCooldown = Math.max(0, giggleCooldown - dt);
      if (tickleWindowTimer > 0) {
        tickleWindowTimer -= dt;
        if (tickleWindowTimer <= 0) resetTickleTracker();
      }

      const isGiggling =
        giggleTimer > 0 && lifeState === 'out' && !activeAction && !sleepingState;
      giggleAmount = damp(giggleAmount, isGiggling ? 1 : 0, isGiggling ? 10 : 7, dt);

      let giggleBounceY = 0;
      let giggleTiltZ = 0;

      if (giggleAmount > 0.02 && lifeState === 'out' && !activeAction && !sleepingState) {
        // Subtle chuckle — ~30% of the previous amplitude, zero drift
        giggleBounceY = Math.abs(Math.sin(t * 14)) * 0.028 * giggleAmount;
        const squish = Math.sin(t * 18) * 0.018 * giggleAmount;
        giggleTiltZ = Math.sin(t * 13) * 0.03 * giggleAmount;
        headTargetRotZ += Math.sin(t * 13 + 0.4) * 0.055 * giggleAmount;

        genieGroup.scale.set(
          damp(genieGroup.scale.x, 1 + squish, 14, dt),
          damp(genieGroup.scale.y, 1 - squish, 14, dt),
          damp(genieGroup.scale.z, 1 + squish, 14, dt)
        );

        // Softly tuck hands slightly inward (keeps belly click target clear)
        leftHandPos.x = THREE.MathUtils.lerp(leftHandPos.x, -0.74, giggleAmount * 0.85);
        leftHandPos.y = THREE.MathUtils.lerp(leftHandPos.y, -0.34 + Math.sin(t * 16) * 0.022, giggleAmount * 0.85);
        leftHandPos.z = THREE.MathUtils.lerp(leftHandPos.z, 0.3, giggleAmount * 0.85);

        rightHandPos.x = THREE.MathUtils.lerp(rightHandPos.x, 0.74, giggleAmount * 0.85);
        rightHandPos.y = THREE.MathUtils.lerp(rightHandPos.y, -0.34 + Math.cos(t * 16) * 0.022, giggleAmount * 0.85);
        rightHandPos.z = THREE.MathUtils.lerp(rightHandPos.z, 0.3, giggleAmount * 0.85);

        // Rare single gentle sparkle instead of a constant stream
        giggleSparkleCooldown -= dt;
        if (isGiggling && giggleSparkleCooldown <= 0) {
          giggleSparkleCooldown = 0.45;
          torsoMesh.getWorldPosition(steamOrigin);
          spawnBurst(steamOrigin.clone().add(new THREE.Vector3(0, 0.05, 0.46)), 1, 0xf472b6, 0.38);
        }
      } else {
        genieGroup.scale.x = damp(genieGroup.scale.x, 1, 9, dt);
        genieGroup.scale.y = damp(genieGroup.scale.y, 1, 9, dt);
        genieGroup.scale.z = damp(genieGroup.scale.z, 1, 9, dt);
      }

      // Damped targets instead of += so the genie never drifts upward
      if (!activeAction) {
        genieGroup.position.y = damp(genieGroup.position.y, giggleBounceY, 12, dt);
        genieGroup.rotation.z = damp(genieGroup.rotation.z, giggleTiltZ, 12, dt);
      }

      headGroup.rotation.y = damp(headGroup.rotation.y, headTargetRotY, 9.0, dt);
      headGroup.rotation.x = damp(headGroup.rotation.x, headTargetRotX, 9.0, dt);
      headGroup.rotation.z = damp(headGroup.rotation.z, headTargetRotZ, 8.0, dt);

      eyesContainer.position.x = damp(eyesContainer.position.x, eyeTargetX, 13.0, dt);
      eyesContainer.position.y = damp(eyesContainer.position.y, eyeTargetY, 13.0, dt);

      turbanLogo.position.y = 0.14 + Math.sin(t * 3.0) * 0.02;
      turbanLogo.rotation.y = Math.sin(t * 1.6) * 0.18;

      const handAlpha = 1 - Math.exp(-5.0 * dt);
      leftHand.position.lerp(leftHandPos, handAlpha);
      rightHand.position.lerp(rightHandPos, handAlpha);

      // Update world matrices before anchoring the volumetric smoke tail
      genieAnchor.updateMatrixWorld(true);
      lampGroup.updateMatrixWorld(true);

      // Volumetric Smoke Tail (spout S-curve anchored -> billowing comet trail)
      const torsoWorldBottom = new THREE.Vector3(0, -0.62, 0).applyMatrix4(genieGroup.matrixWorld);
      const lampSpoutWorldPos = new THREE.Vector3(1.52, 0.96, 0).applyMatrix4(lampGroup.matrixWorld);

      tailHistory[tailSegments - 1].copy(torsoWorldBottom);
      for (let i = tailSegments - 2; i >= 0; i--) {
        tailHistory[i].lerp(tailHistory[i + 1], 1 - Math.exp(-13 * dt));
      }

      const localDown = new THREE.Vector3(0, -1, 0).applyQuaternion(genieAnchor.quaternion).normalize();
      const attachBlend = 1 - THREE.MathUtils.smoothstep(smoothScrollP, 0.02, 0.09);

      const spoutExitTangent = lampSpoutWorldPos.clone().add(new THREE.Vector3(0.35, 0.55, 0.1));
      const torsoEntryTangent = torsoWorldBottom.clone().add(new THREE.Vector3(0.25, -0.55, 0));
      const anchoredCurve = new THREE.CubicBezierCurve3(
        lampSpoutWorldPos,
        spoutExitTangent,
        torsoEntryTangent,
        torsoWorldBottom
      );

      for (let i = 0; i < tailSegments; i++) {
        const node = smokeTailNodes[i];
        const frac = i / (tailSegments - 1);

        const anchoredPos = anchoredCurve.getPoint(frac);
        const curlAmp = Math.sin(frac * Math.PI) * 0.16;
        anchoredPos.x += Math.sin(t * 2.8 - frac * 5.2 + node.phase * 0.25) * curlAmp;
        anchoredPos.y += Math.cos(t * 2.1 - frac * 4.0) * curlAmp * 0.4;
        anchoredPos.z += Math.cos(t * 2.5 - frac * 4.6) * curlAmp * 0.7;

        const distFromTorso = (1 - frac) * 1.15 * curScale;
        const billowX = Math.sin(t * 3.6 - frac * 5.5 + node.phase * 0.2) * 0.18 * (1 - frac);
        const billowY = Math.cos(t * 3.0 - frac * 4.2) * 0.1 * (1 - frac);
        const freePos = tailHistory[i]
          .clone()
          .addScaledVector(localDown, distFromTorso * 0.55)
          .add(new THREE.Vector3(billowX, billowY, 0));

        node.sprite.position.lerpVectors(freePos, anchoredPos, attachBlend);

        node.sprite.material.rotation += dt * node.rotSpeed;
        const breathe = 1 + Math.sin(t * 3.2 + node.phase) * 0.12;
        const s = node.baseScale * curScale * breathe * THREE.MathUtils.lerp(0.88, 1.0, attachBlend);
        node.sprite.scale.set(s, s * 1.08, 1);

        const finalSmokeOp = node.baseOpacity * introSmokeVisibility * tailVisibility;
        node.sprite.visible = finalSmokeOp > 0.01;
        node.sprite.material.opacity = finalSmokeOp;
      }

      // Update Burst Particles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.mesh.position.add(p.vel);
        p.vel.y -= 0.0014;
        p.mesh.rotation.x += 0.12;
        p.mesh.rotation.y += 0.15;
        p.life -= p.decay;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, p.life);
        p.mesh.scale.setScalar(Math.max(0.01, p.life));
        if (p.life <= 0) {
          scene.remove(p.mesh);
          (p.mesh.material as THREE.Material).dispose();
          burstParticles.splice(i, 1);
        }
      }

      // Update Emergence Smoke Puffs
      for (let i = smokePuffs.length - 1; i >= 0; i--) {
        const sp = smokePuffs[i];
        sp.sprite.position.add(sp.vel);
        sp.vel.x *= 0.985;
        sp.vel.z *= 0.985;
        sp.sprite.scale.addScalar(sp.growRate);
        sp.sprite.material.rotation += dt * sp.rotSpeed;
        sp.life -= sp.decay;
        sp.sprite.material.opacity = Math.max(0, sp.life * 0.65);

        if (sp.life <= 0) {
          scene.remove(sp.sprite);
          sp.sprite.material.dispose();
          smokePuffs.splice(i, 1);
        }
      }

      // 1. Decide what whisper message (if any) should show
      if (welcomeHintTimer > 0) welcomeHintTimer -= dt;
      if (upsideDownQuipTimer > 0) upsideDownQuipTimer -= dt;

      if (isUpsideDown && !upsideDownQuipShown && !sleepingState) {
        upsideDownQuipShown = true;
        upsideDownQuipTimer = 2.6;
      } else if (!isUpsideDown) {
        upsideDownQuipShown = false;
      }

      if (launchActive || !showHintsRef.current || (!introComplete && lifeState === 'out')) {
        setBubble(null);
      } else if (lifeState === 'sucking_in') {
        setBubble('wait— no no no!');
      } else if (lifeState === 'angry_emerging') {
        setBubble(angryQuip);
      } else if (lifeState === 'in_lamp') {
        if (hoveredTarget === 'lamp') setBubble('rub or click to let me out');
        else if (lampKnockQuipTimer > 0) setBubble('knock knock...');
        else setBubble(null);
      } else if (activeAction) {
        setBubble(null);
      } else if (sleepingState) {
        setBubble('zZz');
      } else if (giggleTimer > 0) {
        setBubble(giggleQuip);
      } else if (isHoveringGenie) {
        setBubble('click · trick  |  dbl-click · nap');
      } else if (hoveredTarget === 'lamp') {
        setBubble('rub or click to tuck me in');
      } else if (upsideDownQuipTimer > 0) {
        setBubble('whoa, zero gravity');
      } else if (!hasInteracted && welcomeHintTimer > 0 && welcomeHintTimer < 3.6 && !isDetached) {
        setBubble('click me for magic');
      } else {
        setBubble(null);
      }

      // 2. Project 3D head/lamp position into 2D viewport coordinates
      if (bubbleRef.current) {
        if (lifeState === 'in_lamp' || hoveredTarget === 'lamp') {
          headWorldPos.copy(lampGroup.position).add(new THREE.Vector3(0, 1.38 * lampGroup.scale.y, 0));
        } else {
          headGroup.getWorldPosition(headWorldPos);
          headWorldPos.y += isUpsideDown ? -1.05 * curScale : 1.05 * curScale;
        }

        headWorldPos.project(camera);
        const screenX = (headWorldPos.x * 0.5 + 0.5) * window.innerWidth;
        const screenY = (-headWorldPos.y * 0.5 + 0.5) * window.innerHeight;

        const padX = Math.min(110, window.innerWidth / 2);
        const clampedX = THREE.MathUtils.clamp(screenX, padX, window.innerWidth - padX);
        const clampedY = THREE.MathUtils.clamp(screenY, 72, Math.max(72, window.innerHeight - 60));

        bubbleRef.current.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(animFrameId);
      if (pendingClickTimer !== null) {
        window.clearTimeout(pendingClickTimer);
      }
      window.removeEventListener('click', onSkipLaunch);
      window.removeEventListener('wheel', onSkipLaunch);
      window.removeEventListener('touchstart', onSkipLaunch);
      window.removeEventListener('keydown', onSkipLaunch);
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onWindowClick);
      window.removeEventListener('dblclick', onWindowDblClick);
      window.removeEventListener('resize', onResize);
      document.body.style.cursor = '';
      triggerActionRef.current = null;

      burstGeo.dispose();
      for (const p of burstParticles) {
        scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
      }
      for (const node of smokeTailNodes) {
        scene.remove(node.sprite);
        node.sprite.material.dispose();
      }
      for (const sp of smokePuffs) {
        scene.remove(sp.sprite);
        sp.sprite.material.dispose();
      }
      smokeTexture.dispose();
      angryBrowGeo.dispose();
      angryBrowMat.dispose();
      vestGeos.forEach((g) => g.dispose());
      vestBrocadeTex.dispose();
      vestMat.dispose();
      vestLiningMat.dispose();
      goldTrimMat.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === stage) {
        stage.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      {showLaunchCurtain && (
        <div
          ref={launchCurtainRef}
          aria-hidden="true"
          className="cg-launch-curtain fixed inset-0 z-[35] cursor-pointer"
        >
          <svg className="block h-full w-full">
            <defs>
              {/* Black center = transparent hole revealing website; white edge = black curtain */}
              <radialGradient id={launchGradId}>
                <stop offset="0%" stopColor="black" />
                <stop offset="82%" stopColor="black" />
                <stop offset="100%" stopColor="white" />
              </radialGradient>
              <mask
                id={launchMaskId}
                maskUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="100%"
                height="100%"
              >
                <rect x="0" y="0" width="100%" height="100%" fill="white" />
                <circle
                  ref={launchHoleRef}
                  cx="-999"
                  cy="-999"
                  r="0"
                  fill={`url(#${launchGradId})`}
                />
              </mask>
            </defs>

            <rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="#000000"
              mask={`url(#${launchMaskId})`}
            />
            <circle
              ref={launchRingRef}
              cx="-999"
              cy="-999"
              r="0"
              fill="none"
              stroke="rgba(224, 184, 92, 0.62)"
              strokeWidth="1.6"
              opacity="0"
            />
          </svg>
        </div>
      )}

      {/* Fixed, Non-Blocking Full-Viewport 3D Overlay */}
      <div
        ref={stageRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
      />

      {/* 3D-Anchored Aesthetic Whisper Speech Bubble */}
      <div
        ref={bubbleRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-50 transition-opacity duration-300 ease-out will-change-transform ${
          bubbleText ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`max-w-[calc(100vw-24px)] whitespace-pre rounded-full border border-zinc-300 bg-white/95 px-3.5 py-1.5 font-mono text-[11px] font-medium tracking-wide text-zinc-900 dark:border-zinc-800 dark:bg-[#111114]/95 dark:text-zinc-200 ${
            bubbleText === 'zZz' ? 'animate-pulse text-zinc-500 dark:text-zinc-400' : ''
          }`}
        >
          {bubbleText}
        </div>
      </div>
    </>
  );
}
