'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export type GenieAction = 'spin' | 'magic' | 'peekaboo' | 'wave' | 'lampRub' | 'sleep';

export interface GenieMascotProps {
  /** Set true while the user hovers the hero CTA button so the genie looks & waves */
  ctaHovered?: boolean;
  /** Increment `id` to imperatively trigger an action from outside (e.g., CTA click) */
  externalAction?: { action: GenieAction; id: number } | null;
  /** Show the subtle interactive action pill bar beneath the mascot */
  showControls?: boolean;
  /** Optional wrapper className */
  className?: string;
}

export default function GenieMascot({
  ctaHovered = false,
  externalAction = null,
  showControls = true,
  className = '',
}: GenieMascotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ctaHoveredRef = useRef(ctaHovered);
  const triggerActionRef = useRef<((action: GenieAction) => void) | null>(null);
  const [isSleeping, setIsSleeping] = useState(false);

  // Sync CTA hover prop into ref for the 60fps loop
  useEffect(() => {
    ctaHoveredRef.current = ctaHovered;
  }, [ctaHovered]);

  // Trigger external actions when signaled by parent
  useEffect(() => {
    if (externalAction && triggerActionRef.current) {
      triggerActionRef.current(externalAction.action);
    }
  }, [externalAction]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // -------------------------------------------------------------------------
    // 1. SCENE, CAMERA & RENDERER
    // -------------------------------------------------------------------------
    const scene = new THREE.Scene();
    const width = container.clientWidth || 460;
    const height = container.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 7.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    renderer.domElement.style.touchAction = 'manipulation';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // -------------------------------------------------------------------------
    // 2. STUDIO LIGHTING
    // -------------------------------------------------------------------------
    scene.add(new THREE.AmbientLight(0xd8ccf8, 0.55));

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
    keyLight.position.set(-2.5, 4.5, 5.0);
    scene.add(keyLight);

    const violetRimLight = new THREE.DirectionalLight(0x8b5cf6, 2.8);
    violetRimLight.position.set(4.0, 3.0, -3.5);
    scene.add(violetRimLight);

    const cyanFillLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    cyanFillLight.position.set(-4.5, 0.5, 1.5);
    scene.add(cyanFillLight);

    const lampPointLight = new THREE.PointLight(0xa855f7, 2.2, 7.5, 1.6);
    lampPointLight.position.set(0, -1.25, 0.45);
    scene.add(lampPointLight);

    // -------------------------------------------------------------------------
    // 3. SHARED MATERIALS & HELPERS
    // -------------------------------------------------------------------------
    const obsidianMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1726,
      metalness: 0.72,
      roughness: 0.24,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    });

    const bodyIndigoMat = new THREE.MeshPhysicalMaterial({
      color: 0x221c38,
      metalness: 0.35,
      roughness: 0.28,
      clearcoat: 0.65,
      clearcoatRoughness: 0.18,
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

    function createFourPointStar(outerR = 0.2, innerR = 0.065, depth = 0.04) {
      const shape = new THREE.Shape();
      const points = 4;
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = (i * Math.PI) / points + Math.PI / 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();

      const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: depth * 0.35,
        bevelSize: depth * 0.28,
        bevelSegments: 2,
      });
      extrudeGeo.center();
      return extrudeGeo;
    }

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // -------------------------------------------------------------------------
    // 4. MAGIC LAMP
    // -------------------------------------------------------------------------
    const lampGroup = new THREE.Group();
    lampGroup.position.set(0, -1.78, 0);
    rootGroup.add(lampGroup);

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
    const lampBodyGeo = new THREE.LatheGeometry(lampProfile, 48);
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
    const spoutGeo = new THREE.TubeGeometry(spoutCurve, 28, 0.11, 16, false);
    const posAttr = spoutGeo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      v.fromBufferAttribute(posAttr, i);
      const frac = THREE.MathUtils.clamp((v.x - 0.78) / 0.76, 0, 1);
      const center = spoutCurve.getPoint(frac);
      const scale = THREE.MathUtils.lerp(1.15, 0.42, frac);
      v.sub(center).multiplyScalar(scale).add(center);
      posAttr.setXYZ(i, v.x, v.y, v.z);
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
    spoutTipRim.rotation.z = -0.5;
    spoutTipRim.rotation.x = Math.PI / 2;
    lampGroup.add(spoutTipRim);

    const handleMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.045, 16, 40),
      obsidianMetalMat
    );
    handleMesh.position.set(-0.98, 0.58, 0);
    handleMesh.userData.interactive = 'lamp';
    lampGroup.add(handleMesh);

    const lidDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      obsidianMetalMat
    );
    lidDome.scale.set(1.12, 0.55, 0.88);
    lidDome.position.y = 0.8;
    lampGroup.add(lidDome);

    const finial = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.085, 1),
      glowVioletMat.clone()
    );
    finial.position.y = 1.02;
    lampGroup.add(finial);

    const lampStarMesh = new THREE.Mesh(
      createFourPointStar(0.15, 0.045, 0.025),
      glowVioletMat.clone()
    );
    lampStarMesh.position.set(0, 0.49, 0.72);
    lampGroup.add(lampStarMesh);

    // -------------------------------------------------------------------------
    // 5. UNDULATING PLASMA TAIL
    // -------------------------------------------------------------------------
    const tailGroup = new THREE.Group();
    rootGroup.add(tailGroup);

    const tailSegments = 16;
    const tailRings: THREE.Mesh[] = [];
    const tailMatBase = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.6,
      transparent: true,
      opacity: 0.48,
      roughness: 0.2,
    });

    for (let i = 0; i < tailSegments; i++) {
      const frac = i / (tailSegments - 1);
      const radius = THREE.MathUtils.lerp(0.08, 0.38, Math.pow(frac, 0.85));
      const ringGeo = new THREE.SphereGeometry(radius, 20, 14);
      ringGeo.scale(1, 0.65, 1);
      const mat = tailMatBase.clone();
      mat.opacity = THREE.MathUtils.lerp(0.22, 0.68, frac);
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.userData.t = frac;
      tailGroup.add(ring);
      tailRings.push(ring);
    }

    // -------------------------------------------------------------------------
    // 6. 3D CODEGENIE MASCOT
    // -------------------------------------------------------------------------
    const genieGroup = new THREE.Group();
    genieGroup.position.set(0, 0.62, 0);
    rootGroup.add(genieGroup);

    const torsoGroup = new THREE.Group();
    genieGroup.add(torsoGroup);

    const torsoGeo = new THREE.SphereGeometry(0.56, 36, 28);
    torsoGeo.scale(0.95, 1.05, 0.86);
    const torsoMesh = new THREE.Mesh(torsoGeo, bodyIndigoMat);
    torsoMesh.position.y = -0.45;
    torsoMesh.userData.interactive = 'genie';
    torsoGroup.add(torsoMesh);

    const neckRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.032, 14, 40),
      glowVioletMat.clone()
    );
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.y = 0.08;
    torsoGroup.add(neckRing);

    const chestGem = new THREE.Mesh(
      createFourPointStar(0.16, 0.055, 0.03),
      glowVioletMat.clone()
    );
    chestGem.position.set(0, -0.38, 0.47);
    chestGem.userData.interactive = 'genie';
    torsoGroup.add(chestGem);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.56, 0);
    genieGroup.add(headGroup);

    const headShellGeo = new THREE.SphereGeometry(0.62, 40, 32);
    headShellGeo.scale(1.06, 0.96, 0.98);
    const headShell = new THREE.Mesh(headShellGeo, bodyIndigoMat);
    headShell.userData.interactive = 'genie';
    headGroup.add(headShell);

    const visorGeo = new THREE.SphereGeometry(
      0.58,
      36,
      28,
      -Math.PI * 0.36,
      Math.PI * 0.72,
      Math.PI * 0.28,
      Math.PI * 0.44
    );
    visorGeo.scale(1.04, 0.94, 1.03);
    const visorMesh = new THREE.Mesh(visorGeo, visorMat);
    visorMesh.rotation.y = Math.PI / 2;
    visorMesh.position.set(0, -0.02, 0.05);
    visorMesh.userData.interactive = 'genie';
    headGroup.add(visorMesh);

    const visorRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.014, 12, 48),
      glowVioletMat.clone()
    );
    visorRim.scale.set(1.12, 0.78, 1);
    visorRim.position.set(0, -0.02, 0.44);
    headGroup.add(visorRim);

    // Expressive Eyes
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

    // Turban Headpiece & Floating Star Gem
    const turbanGroup = new THREE.Group();
    turbanGroup.position.set(0, 0.36, 0);
    headGroup.add(turbanGroup);

    const turbanBand1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.13, 18, 42),
      turbanMat
    );
    turbanBand1.rotation.x = Math.PI / 2 - 0.12;
    turbanBand1.scale.set(1.06, 1.0, 0.92);
    turbanGroup.add(turbanBand1);

    const turbanBand2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.11, 16, 36),
      turbanMat
    );
    turbanBand2.rotation.x = Math.PI / 2 + 0.1;
    turbanBand2.position.y = 0.13;
    turbanGroup.add(turbanBand2);

    const turbanGlowTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.51, 0.015, 10, 48),
      glowVioletMat.clone()
    );
    turbanGlowTrim.rotation.x = Math.PI / 2 - 0.12;
    turbanGlowTrim.position.y = -0.03;
    turbanGroup.add(turbanGlowTrim);

    const turbanGem = new THREE.Mesh(
      createFourPointStar(0.14, 0.045, 0.035),
      glowVioletMat.clone()
    );
    turbanGem.position.set(0, 0.14, 0.56);
    turbanGroup.add(turbanGem);

    // Floating Hands
    function createFloatingHand(side: number) {
      const handGroup = new THREE.Group();
      const palm = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 24, 20),
        bodyIndigoMat
      );
      palm.scale.set(0.95, 1.12, 0.82);
      palm.userData.interactive = 'genie';
      handGroup.add(palm);

      const cuff = new THREE.Mesh(
        new THREE.TorusGeometry(0.13, 0.022, 12, 28),
        glowVioletMat.clone()
      );
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.12;
      handGroup.add(cuff);

      handGroup.position.set(side * 0.92, -0.32, 0.15);
      return handGroup;
    }

    const leftHand = createFloatingHand(-1);
    const rightHand = createFloatingHand(1);
    genieGroup.add(leftHand);
    genieGroup.add(rightHand);

    // -------------------------------------------------------------------------
    // 7. MAGIC RUNE RINGS & PARTICLES
    // -------------------------------------------------------------------------
    const magicRingGroup = new THREE.Group();
    magicRingGroup.position.set(0, 0.35, 0);
    magicRingGroup.scale.setScalar(0.001);
    magicRingGroup.visible = false;
    rootGroup.add(magicRingGroup);

    const outerRuneRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.018, 12, 64),
      glowVioletMat.clone()
    );
    outerRuneRing.rotation.x = Math.PI / 2.4;
    magicRingGroup.add(outerRuneRing);

    const cyanRuneMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.2,
    });
    const innerRuneRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.18, 0.014, 12, 6),
      cyanRuneMat
    );
    innerRuneRing.rotation.x = Math.PI / 2.4;
    magicRingGroup.add(innerRuneRing);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const shard = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.07, 0),
        i % 2 === 0 ? glowVioletMat.clone() : cyanRuneMat
      );
      shard.position.set(
        Math.cos(angle) * 1.4,
        Math.sin(angle) * 0.35,
        Math.sin(angle) * 1.4
      );
      magicRingGroup.add(shard);
    }

    // Ambient Rising Embers
    const emberCount = 34;
    const emberGeo = new THREE.BufferGeometry();
    const emberPositions = new Float32Array(emberCount * 3);
    const emberSpeeds: number[] = [];

    for (let i = 0; i < emberCount; i++) {
      emberPositions[i * 3] = (Math.random() - 0.5) * 1.6;
      emberPositions[i * 3 + 1] = -1.4 + Math.random() * 2.6;
      emberPositions[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
      emberSpeeds.push(0.006 + Math.random() * 0.012);
    }
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
    const emberMat = new THREE.PointsMaterial({
      color: 0xc4b5fd,
      size: 0.065,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    rootGroup.add(new THREE.Points(emberGeo, emberMat));

    // Dynamic Sparkle Burst Pool
    interface BurstParticle {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      life: number;
      decay: number;
    }
    const burstParticles: BurstParticle[] = [];
    const burstGeo = new THREE.OctahedronGeometry(0.045, 0);

    function spawnBurst(
      origin: THREE.Vector3,
      count = 22,
      colorHex = 0xc4b5fd,
      speedMult = 1.0
    ) {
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
        const speed = (0.045 + Math.random() * 0.075) * speedMult;
        const vel = new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.abs(Math.cos(phi)) * speed + 0.02,
          Math.sin(phi) * Math.sin(theta) * speed
        );
        scene.add(mesh);
        burstParticles.push({
          mesh,
          vel,
          life: 1.0,
          decay: 0.018 + Math.random() * 0.016,
        });
      }
    }

    // -------------------------------------------------------------------------
    // 8. INTERACTION & ANIMATION CONTROLLER
    // -------------------------------------------------------------------------
    const mouse = { x: 0, y: 0, ndcX: 0, ndcY: 0 };
    const raycaster = new THREE.Raycaster();
    let hoveredTarget: 'genie' | 'lamp' | null = null;
    let sleepingState = false;
    let activeAction: Exclude<GenieAction, 'sleep'> | null = null;
    let actionTimer = 0;
    let clickCycleIndex = 0;

    let nextBlinkTime = 2.2;
    let blinkProgress = 0;
    let isBlinking = false;

    function setHappyEyes(happy: boolean) {
      leftEyePill.visible = !happy;
      rightEyePill.visible = !happy;
      leftEyeHappy.visible = happy;
      rightEyeHappy.visible = happy;
    }

    function triggerAction(action: GenieAction) {
      if (action === 'sleep') {
        sleepingState = !sleepingState;
        setIsSleeping(sleepingState);
        activeAction = null;
        setHappyEyes(false);
        if (!sleepingState) {
          spawnBurst(new THREE.Vector3(0, 0.7, 0.2), 14, 0xa855f7, 0.8);
        }
        return;
      }

      if (sleepingState) {
        sleepingState = false;
        setIsSleeping(false);
      }

      activeAction = action;
      actionTimer = 0;

      if (action === 'spin') {
        setHappyEyes(true);
        spawnBurst(new THREE.Vector3(0, 0.65, 0.2), 26, 0xc4b5fd, 1.15);
      } else if (action === 'magic') {
        setHappyEyes(false);
        magicRingGroup.visible = true;
        spawnBurst(new THREE.Vector3(0, 0.5, 0.3), 18, 0x38bdf8, 0.9);
      } else if (action === 'peekaboo') {
        setHappyEyes(true);
        spawnBurst(new THREE.Vector3(0, -0.85, 0.2), 20, 0xa855f7, 0.85);
      } else if (action === 'wave') {
        setHappyEyes(true);
      } else if (action === 'lampRub') {
        spawnBurst(new THREE.Vector3(1.48, -0.82, 0.1), 24, 0xc4b5fd, 1.1);
      }
    }

    triggerActionRef.current = triggerAction;

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      const rect = renderer.domElement.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        mouse.ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(new THREE.Vector2(mouse.ndcX, mouse.ndcY), camera);
        const hits = raycaster.intersectObjects(rootGroup.children, true);
        const hitInteractive = hits.find((h) => h.object.userData?.interactive);
        hoveredTarget = hitInteractive
          ? (hitInteractive.object.userData.interactive as 'genie' | 'lamp')
          : null;
        renderer.domElement.style.cursor = hoveredTarget ? 'pointer' : 'default';
      } else {
        hoveredTarget = null;
        renderer.domElement.style.cursor = 'default';
      }
    };

    const onCanvasClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
      const hits = raycaster.intersectObjects(rootGroup.children, true);
      const hitInteractive = hits.find((h) => h.object.userData?.interactive);

      if (!hitInteractive) return;
      const target = hitInteractive.object.userData.interactive;

      if (target === 'lamp') {
        triggerAction('lampRub');
      } else if (target === 'genie') {
        const cycle: Array<'spin' | 'magic' | 'peekaboo'> = ['spin', 'magic', 'peekaboo'];
        triggerAction(cycle[clickCycleIndex % cycle.length]);
        clickCycleIndex++;
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onCanvasClick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    // -------------------------------------------------------------------------
    // 9. ANIMATION LOOP
    // -------------------------------------------------------------------------
    const clock = new THREE.Clock();
    let animationFrameId = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const isCtaHover = ctaHoveredRef.current;

      // Sync happy eyes for CTA hover when idle
      if (!activeAction && !sleepingState) {
        setHappyEyes(isCtaHover);
      }

      // Natural Blinking
      if (!sleepingState && !leftEyeHappy.visible) {
        if (!isBlinking && t > nextBlinkTime) {
          isBlinking = true;
          blinkProgress = 0;
        }
        if (isBlinking) {
          blinkProgress += dt * 9.5;
          const scaleY = 1 - Math.sin(Math.min(blinkProgress, Math.PI)) * 0.92;
          leftEyePill.scale.y = scaleY;
          rightEyePill.scale.y = scaleY;
          if (blinkProgress >= Math.PI) {
            isBlinking = false;
            leftEyePill.scale.y = 1;
            rightEyePill.scale.y = 1;
            nextBlinkTime = t + 2.4 + Math.random() * 3.2;
          }
        }
      }

      let targetLookX = mouse.x;
      let targetLookY = mouse.y;
      if (isCtaHover && !sleepingState) {
        targetLookX = -0.85;
        targetLookY = -0.45;
      } else if (sleepingState) {
        targetLookX = 0;
        targetLookY = -0.55;
      }

      let lampTargetY = -1.78 + Math.sin(t * 1.8) * 0.065;
      let lampTargetRotZ = Math.sin(t * 1.1) * 0.03;
      let lampLightTarget = 2.2 + Math.sin(t * 2.5) * 0.35;

      let genieTargetY = sleepingState
        ? 0.28 + Math.sin(t * 1.2) * 0.04
        : 0.62 + Math.sin(t * 2.2) * 0.11;
      const genieTargetZ = hoveredTarget === 'genie' && !sleepingState ? 0.38 : 0.0;
      let genieTargetScale = 1.0;
      const genieTargetRotY = targetLookX * 0.22;
      const genieTargetRotZ = -targetLookX * 0.08;

      const headTargetRotY = THREE.MathUtils.clamp(targetLookX * 0.48, -0.58, 0.58);
      const headTargetRotX = THREE.MathUtils.clamp(-targetLookY * 0.34, -0.35, 0.38);
      let headTargetRotZ = 0;

      const leftHandPos = new THREE.Vector3(-0.92, -0.32 + Math.sin(t * 2.4) * 0.07, 0.15);
      const rightHandPos = new THREE.Vector3(0.92, -0.32 + Math.sin(t * 2.4 + 1.2) * 0.07, 0.15);

      const targetEyeEmissive = sleepingState
        ? 0.65
        : hoveredTarget === 'genie' || isCtaHover
        ? 3.4
        : 2.3;
      eyeGlowMat.emissiveIntensity = THREE.MathUtils.lerp(
        eyeGlowMat.emissiveIntensity,
        targetEyeEmissive,
        dt * 6
      );

      if (sleepingState) {
        leftEyePill.scale.y = THREE.MathUtils.lerp(leftEyePill.scale.y, 0.14, dt * 5);
        rightEyePill.scale.y = THREE.MathUtils.lerp(rightEyePill.scale.y, 0.14, dt * 5);
      }

      if (isCtaHover && !sleepingState && !activeAction) {
        rightHandPos.set(1.02 + Math.sin(t * 11) * 0.14, 0.25 + Math.cos(t * 11) * 0.06, 0.35);
        lampLightTarget = 3.4;
      }

      if (activeAction) {
        actionTimer += dt;

        if (activeAction === 'spin') {
          const p = Math.min(actionTimer / 1.15, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          genieGroup.rotation.y = ease * Math.PI * 2;
          genieTargetY += Math.sin(p * Math.PI) * 0.32;
          leftHandPos.set(-1.05, 0.15, 0.25);
          rightHandPos.set(1.05, 0.15, 0.25);
          if (p >= 1) {
            activeAction = null;
            genieGroup.rotation.y = 0;
            setHappyEyes(false);
          }
        } else if (activeAction === 'magic') {
          const p = Math.min(actionTimer / 2.4, 1);
          leftHandPos.set(-1.02, 0.28 + Math.sin(t * 8) * 0.06, 0.35);
          rightHandPos.set(1.02, 0.28 + Math.cos(t * 8) * 0.06, 0.35);
          lampLightTarget = 4.2;

          const ringScale = p < 0.2 ? p / 0.2 : p > 0.8 ? (1 - p) / 0.2 : 1.0;
          magicRingGroup.scale.setScalar(Math.max(0.001, ringScale));
          outerRuneRing.rotation.z += dt * 1.8;
          innerRuneRing.rotation.z -= dt * 2.6;
          magicRingGroup.rotation.y += dt * 0.9;

          if (p >= 1) {
            activeAction = null;
            magicRingGroup.visible = false;
          }
        } else if (activeAction === 'peekaboo') {
          const p = Math.min(actionTimer / 1.65, 1);
          if (p < 0.4) {
            const k = p / 0.4;
            genieTargetY = THREE.MathUtils.lerp(0.62, -1.05, k * k);
            genieTargetScale = THREE.MathUtils.lerp(1.0, 0.18, k * k);
          } else if (p < 0.62) {
            genieTargetY = -1.05;
            genieTargetScale = 0.18;
          } else {
            const k = (p - 0.62) / 0.38;
            const overshoot = 1 + Math.sin(k * Math.PI) * 0.18;
            genieTargetY = THREE.MathUtils.lerp(-1.05, 0.68, k) + Math.sin(k * Math.PI) * 0.2;
            genieTargetScale = THREE.MathUtils.lerp(0.18, 1.0, k) * overshoot;
            if (k > 0.15 && k < 0.22) {
              spawnBurst(new THREE.Vector3(0, -0.5, 0.2), 12, 0xc4b5fd, 0.9);
            }
          }
          if (p >= 1) {
            activeAction = null;
            setHappyEyes(false);
          }
        } else if (activeAction === 'wave') {
          const p = Math.min(actionTimer / 1.5, 1);
          rightHandPos.set(1.05 + Math.sin(t * 14) * 0.16, 0.32 + Math.cos(t * 14) * 0.06, 0.35);
          headTargetRotZ = -0.12;
          if (p >= 1) {
            activeAction = null;
            setHappyEyes(false);
          }
        } else if (activeAction === 'lampRub') {
          const p = Math.min(actionTimer / 1.25, 1);
          lampTargetRotZ = Math.sin(p * Math.PI * 5) * 0.22 * (1 - p);
          lampTargetY += Math.sin(p * Math.PI) * 0.18;
          lampLightTarget = 4.8;
          if (p >= 1) {
            activeAction = null;
          }
        }
      }

      // Smooth Transform Interpolation
      lampGroup.position.y = THREE.MathUtils.lerp(lampGroup.position.y, lampTargetY, dt * 6);
      lampGroup.rotation.z = THREE.MathUtils.lerp(lampGroup.rotation.z, lampTargetRotZ, dt * 8);
      lampPointLight.intensity = THREE.MathUtils.lerp(
        lampPointLight.intensity,
        lampLightTarget,
        dt * 6
      );

      genieGroup.position.y = THREE.MathUtils.lerp(genieGroup.position.y, genieTargetY, dt * 7);
      genieGroup.position.z = THREE.MathUtils.lerp(genieGroup.position.z, genieTargetZ, dt * 6);
      const curScale = THREE.MathUtils.lerp(genieGroup.scale.x, genieTargetScale, dt * 10);
      genieGroup.scale.setScalar(curScale);

      if (activeAction !== 'spin') {
        genieGroup.rotation.y = THREE.MathUtils.lerp(
          genieGroup.rotation.y,
          genieTargetRotY,
          dt * 5
        );
      }
      genieGroup.rotation.z = THREE.MathUtils.lerp(genieGroup.rotation.z, genieTargetRotZ, dt * 5);

      headGroup.rotation.y = THREE.MathUtils.lerp(headGroup.rotation.y, headTargetRotY, dt * 7);
      headGroup.rotation.x = THREE.MathUtils.lerp(headGroup.rotation.x, headTargetRotX, dt * 7);
      headGroup.rotation.z = THREE.MathUtils.lerp(headGroup.rotation.z, headTargetRotZ, dt * 7);

      const eyeOffsetX = THREE.MathUtils.clamp(targetLookX * 0.055, -0.06, 0.06);
      const eyeOffsetY = THREE.MathUtils.clamp(targetLookY * 0.04, -0.045, 0.045);
      eyesContainer.position.x = THREE.MathUtils.lerp(eyesContainer.position.x, eyeOffsetX, dt * 9);
      eyesContainer.position.y = THREE.MathUtils.lerp(
        eyesContainer.position.y,
        -0.01 + eyeOffsetY,
        dt * 9
      );

      turbanGem.position.y = 0.14 + Math.sin(t * 3.0) * 0.025;
      turbanGem.rotation.y = Math.sin(t * 1.6) * 0.25;

      leftHand.position.lerp(leftHandPos, dt * 8);
      rightHand.position.lerp(rightHandPos, dt * 8);

      // Undulating Plasma Tail
      const tailStartY = lampGroup.position.y + 0.86;
      const tailEndY = genieGroup.position.y - 0.55 * curScale;
      for (let i = 0; i < tailRings.length; i++) {
        const ring = tailRings[i];
        const frac = ring.userData.t as number;
        const y = THREE.MathUtils.lerp(tailStartY, tailEndY, frac);
        const swayX = Math.sin(t * 3.4 - frac * 4.5) * 0.14 * Math.sin(frac * Math.PI);
        const swayZ = Math.cos(t * 2.8 - frac * 3.8) * 0.09 * Math.sin(frac * Math.PI);
        ring.position.set(swayX, y, swayZ);
        ring.scale.setScalar(curScale);
      }

      // Rising Embers
      const posArr = emberGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < emberCount; i++) {
        posArr[i * 3 + 1] += emberSpeeds[i];
        posArr[i * 3] += Math.sin(t * 2 + i) * 0.002;
        if (posArr[i * 3 + 1] > 1.8) {
          posArr[i * 3 + 1] = -1.3;
          posArr[i * 3] = (Math.random() - 0.5) * 1.4;
        }
      }
      emberGeo.attributes.position.needsUpdate = true;

      // Update Burst Particles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.mesh.position.add(p.vel);
        p.vel.y -= 0.0018;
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

      renderer.render(scene, camera);
    };

    animate();

    // -------------------------------------------------------------------------
    // 10. CLEANUP ON UNMOUNT
    // -------------------------------------------------------------------------
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      resizeObserver.disconnect();
      triggerActionRef.current = null;

      burstGeo.dispose();
      for (const p of burstParticles) {
        scene.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
      }
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleAction = (action: GenieAction) => {
    triggerActionRef.current?.(action);
  };

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* Soft ambient violet glow behind the 3D mascot */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute z-0 h-[280px] w-[280px] rounded-full blur-2xl transition-all duration-500 sm:h-[340px] sm:w-[340px] ${
          ctaHovered ? 'scale-110 opacity-100' : 'scale-100 opacity-85'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.16) 0%, rgba(124, 58, 237, 0.04) 45%, transparent 72%)',
        }}
      />

      {/* 3D WebGL Canvas Container */}
      <div
        ref={containerRef}
        className="relative z-10 h-[440px] w-full select-none overflow-visible sm:h-[500px]"
        aria-label="Interactive 3D CodeGenie Mascot"
      />

      {/* Subtle Action Pill Bar */}
      {showControls && (
        <div className="relative z-20 -mt-3 flex w-full flex-col items-center gap-2">
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--panel)]/80 p-1.5 shadow-lg backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.03]">
            {(
              [
                ['wave', 'Wave'],
                ['magic', 'Cast Magic'],
                ['lampRub', 'Rub Lamp'],
                ['peekaboo', 'Peekaboo'],
              ] as const
            ).map(([action, label]) => (
              <button
                key={action}
                type="button"
                onClick={() => handleAction(action)}
                className="rounded-full border border-transparent px-3.5 py-1.5 text-xs font-medium text-[var(--muted-ink)] transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-400/45 hover:bg-violet-500/20 hover:text-[var(--ink)] active:scale-95 dark:text-zinc-300 dark:hover:text-white"
              >
                {label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleAction('sleep')}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95 ${
                isSleeping
                  ? 'border-violet-500/60 bg-violet-500/20 text-[var(--ink)] shadow-[0_0_14px_rgba(139,92,246,0.35)] dark:border-violet-400/70 dark:bg-violet-600/30 dark:text-violet-200'
                  : 'border-transparent text-[var(--muted-ink)] hover:-translate-y-0.5 hover:border-violet-400/45 hover:bg-violet-500/20 hover:text-[var(--ink)] dark:text-zinc-300 dark:hover:text-white'
              }`}
            >
              {isSleeping ? 'Wake' : 'Sleep'}
            </button>
          </div>
          <p className="text-[11px] tracking-wide text-[var(--muted-ink)] dark:text-zinc-500">
            Move your mouse or click the genie
          </p>
        </div>
      )}
    </div>
  );
}

