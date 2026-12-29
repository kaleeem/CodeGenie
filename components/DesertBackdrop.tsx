'use client';

import React, { useEffect, useId, useRef } from 'react';

export interface DesertBackdropProps {
  /**
   * Optional theme override.
   * - 'auto' (default): follows `<html class="dark">` or `<html data-theme="dark">`
   * - 'dark': pure black starry sky + minimal blue dunes
   * - 'light': plain blue sky + minimal yellow dunes
   */
  theme?: 'auto' | 'dark' | 'light';
  /** Optional extra CSS classes applied to the fixed backdrop container */
  className?: string;
}

interface Star {
  /** Horizontal position in CSS pixels */
  x: number;
  /** Vertical position in CSS pixels (restricted to the upper ~74% sky band) */
  y: number;
  /** Core radius in CSS pixels */
  r: number;
  /** Peak opacity before twinkling modulation */
  baseAlpha: number;
  /** Starting oscillation offset in radians */
  phase: number;
  /** Time-based twinkle speed in radians per second (frame-rate independent) */
  twinkleRate: number;
  /** RGB color triplet for starlight tint */
  tint: string;
  /** True for crisp four-point glint stars with a delicate halo */
  isShiny: boolean;
}

// Subtle realistic starlight color variations (pure white, ice blue, soft warm white)
const STAR_TINTS = ['255, 255, 255', '224, 240, 255', '255, 247, 224'] as const;

// Self-contained stylesheet so no edits to app/globals.css are required.
// Uses .dark / [data-theme="dark"] directly so SSR renders the right colors with zero flash.
const DESERT_BACKDROP_STYLES = `
  .cg-desert-bg {
    position: fixed;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
    background-color: #7dbbf5;
    transition: background-color 0.45s ease;
  }

  .cg-desert-bg-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
    opacity: 0;
    transition: opacity 0.45s ease;
  }

  /* 33vh container with ~3vh crest headroom keeps the average horizon right at 30% from bottom */
  .cg-desert-bg-dunes {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: 33vh;
    display: block;
  }

  /* Light theme (default): plain blue sky + minimal yellow dunes */
  .cg-desert-bg .cg-dune-far-top { stop-color: #f4d587; transition: stop-color 0.45s ease; }
  .cg-desert-bg .cg-dune-far-bot { stop-color: #e6bf64; transition: stop-color 0.45s ease; }
  .cg-desert-bg .cg-dune-mid-top { stop-color: #ebc25e; transition: stop-color 0.45s ease; }
  .cg-desert-bg .cg-dune-mid-bot { stop-color: #d9a841; transition: stop-color 0.45s ease; }
  .cg-desert-bg .cg-dune-front-top { stop-color: #e0b148; transition: stop-color 0.45s ease; }
  .cg-desert-bg .cg-dune-front-bot { stop-color: #cb952d; transition: stop-color 0.45s ease; }
  .cg-desert-bg .cg-dune-ridge { stroke: rgba(255, 248, 220, 0.52); transition: stroke 0.45s ease; }

  /* Dark theme: pure black sky + stationary shiny stars + minimal blue dunes */
  .dark .cg-desert-bg,
  [data-theme="dark"] .cg-desert-bg,
  .cg-desert-bg[data-forced-theme="dark"] {
    background-color: #000000;
  }

  .dark .cg-desert-bg .cg-desert-bg-canvas,
  [data-theme="dark"] .cg-desert-bg .cg-desert-bg-canvas,
  .cg-desert-bg[data-forced-theme="dark"] .cg-desert-bg-canvas {
    opacity: 1;
  }

  .dark .cg-desert-bg .cg-dune-far-top,
  [data-theme="dark"] .cg-desert-bg .cg-dune-far-top,
  .cg-desert-bg[data-forced-theme="dark"] .cg-dune-far-top { stop-color: #0e2246; }

  .dark .cg-desert-bg .cg-dune-far-bot,
  [data-theme="dark"] .cg-desert-bg .cg-dune-far-bot,
  .cg-desert-bg[data-forced-theme="dark"] .cg-dune-far-bot { stop-color: #071225; }

  .dark .cg-desert-bg .cg-dune-mid-top,
  [data-theme="dark"] .cg-desert-bg .cg-dune-mid-top,
  .cg-desert-bg[data-forced-theme="dark"] .cg-dune-mid-top { stop-color: #153161; }

  .dark .cg-desert-bg .cg-dune-mid-bot,
  [data-theme="dark"] .cg-desert-bg .cg-dune-mid-bot,
  .cg-desert-bg[data-forced-theme="dark"] .cg-dune-mid-bot { stop-color: #0b1b38; }

  .dark .cg-desert-bg .cg-dune-front-top,
  [data-theme="dark"] .cg-desert-bg .cg-dune-front-top,
  .cg-desert-bg[data-forced-theme="dark"] .cg-dune-front-top { stop-color: #1c3f7a; }

  .dark .cg-desert-bg .cg-dune-front-bot,
  [data-theme="dark"] .cg-desert-bg .cg-dune-front-bot,
  .cg-desert-bg[data-forced-theme="dark"] .cg-dune-front-bot { stop-color: #0d2042; }

  .dark .cg-desert-bg .cg-dune-ridge,
  [data-theme="dark"] .cg-desert-bg .cg-dune-ridge,
  .cg-desert-bg[data-forced-theme="dark"] .cg-dune-ridge { stroke: rgba(147, 197, 253, 0.16); }

  /* Explicit forced light mode override (wins over ancestor .dark when theme="light") */
  .cg-desert-bg[data-forced-theme="light"] {
    background-color: #7dbbf5;
  }

  .cg-desert-bg[data-forced-theme="light"] .cg-desert-bg-canvas {
    opacity: 0;
  }

  .cg-desert-bg[data-forced-theme="light"] .cg-dune-far-top { stop-color: #f4d587; }
  .cg-desert-bg[data-forced-theme="light"] .cg-dune-far-bot { stop-color: #e6bf64; }
  .cg-desert-bg[data-forced-theme="light"] .cg-dune-mid-top { stop-color: #ebc25e; }
  .cg-desert-bg[data-forced-theme="light"] .cg-dune-mid-bot { stop-color: #d9a841; }
  .cg-desert-bg[data-forced-theme="light"] .cg-dune-front-top { stop-color: #e0b148; }
  .cg-desert-bg[data-forced-theme="light"] .cg-dune-front-bot { stop-color: #cb952d; }
  .cg-desert-bg[data-forced-theme="light"] .cg-dune-ridge { stroke: rgba(255, 248, 220, 0.52); }
`;

/**
 * Generates a stationary field of stars across the upper 74% of the viewport.
 * The extra ~4% below the 70% horizon tucks seamlessly behind dune valleys so no empty gap appears.
 */
function buildStarfield(width: number, height: number): Star[] {
  const skyHeight = height * 0.74;
  const targetCount = Math.min(280, Math.max(60, Math.floor((width * skyHeight) / 3600)));

  return Array.from({ length: targetCount }, () => {
    const isShiny = Math.random() < 0.09;
    return {
      x: Math.random() * width,
      y: Math.random() * skyHeight,
      r: isShiny ? Math.random() * 1.0 + 1.35 : Math.random() * 1.05 + 0.35,
      baseAlpha: isShiny ? Math.random() * 0.22 + 0.76 : Math.random() * 0.54 + 0.28,
      phase: Math.random() * Math.PI * 2,
      twinkleRate: 0.65 + Math.random() * 1.15,
      tint: STAR_TINTS[Math.floor(Math.random() * STAR_TINTS.length)],
      isShiny,
    };
  });
}

/**
 * Draws a crisp four-point glint star with a soft radial halo.
 * Completely stationary — only opacity pulses gently in place.
 */
function drawShinyStar(
  ctx: CanvasRenderingContext2D,
  star: Star,
  alpha: number
): void {
  const outer = star.r * 3.4;
  const waist = star.r * 0.42;

  ctx.save();
  ctx.translate(star.x, star.y);

  // Soft celestial glow behind the sharp glint cross
  const haloRadius = outer * 1.15;
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloRadius);
  halo.addColorStop(0, `rgba(${star.tint}, ${(alpha * 0.42).toFixed(3)})`);
  halo.addColorStop(0.45, `rgba(${star.tint}, ${(alpha * 0.1).toFixed(3)})`);
  halo.addColorStop(1, `rgba(${star.tint}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  // Concave four-point sparkle silhouette
  ctx.fillStyle = `rgba(${star.tint}, ${alpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(0, -outer);
  ctx.quadraticCurveTo(waist, -waist, outer, 0);
  ctx.quadraticCurveTo(waist, waist, 0, outer);
  ctx.quadraticCurveTo(-waist, waist, -outer, 0);
  ctx.quadraticCurveTo(-waist, -waist, 0, -outer);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Minimal fixed Desert Sky & Dunes backdrop.
 * - Night (dark): Pure black sky with stationary shiny twinkling stars (70%) + minimal blue dunes (30%).
 * - Day (light): Plain blue sky (70%) + minimal yellow dunes (30%).
 */
export default function DesertBackdrop({
  theme = 'auto',
  className = '',
}: DesertBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Sanitize useId output so SVG gradient url(#...) references remain valid in every browser
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const farGradId = `cg-dune-far-${uid}`;
  const midGradId = `cg-dune-mid-${uid}`;
  const frontGradId = `cg-dune-front-${uid}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch (error) {
      console.error('[DesertBackdrop] Unable to initialize 2D canvas context:', error);
      return;
    }
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let animId: number | null = null;
    let fadeClearTimer: ReturnType<typeof setTimeout> | null = null;

    // Respect user reduced-motion preference by rendering a crisp static starfield
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    const isDarkActive = (): boolean => {
      if (theme === 'dark') return true;
      if (theme === 'light') return false;
      const root = document.documentElement;
      return root.classList.contains('dark') || root.getAttribute('data-theme') === 'dark';
    };

    const drawStars = (timeMs: number, animateTwinkle: boolean): void => {
      if (!ctx || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const elapsedSec = timeMs * 0.001;
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const modulation = animateTwinkle
          ? 0.56 + 0.44 * Math.sin(elapsedSec * star.twinkleRate + star.phase)
          : 1;
        const alpha = Math.min(1, star.baseAlpha * modulation);

        if (star.isShiny) {
          drawShinyStar(ctx, star, alpha);
        } else {
          ctx.fillStyle = `rgba(${star.tint}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const stopLoop = (): void => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const loop = (timestamp: number): void => {
      drawStars(timestamp, true);
      animId = requestAnimationFrame(loop);
    };

    // Start animation only in dark mode; pause cleanly in light mode after fade-out finishes
    const syncThemeLoop = (): void => {
      if (fadeClearTimer !== null) {
        clearTimeout(fadeClearTimer);
        fadeClearTimer = null;
      }

      if (isDarkActive()) {
        if (prefersReducedMotion) {
          stopLoop();
          drawStars(0, false);
        } else if (animId === null) {
          animId = requestAnimationFrame(loop);
        }
      } else {
        stopLoop();
        // Let the 450ms CSS opacity fade finish before clearing canvas pixels
        fadeClearTimer = setTimeout(() => {
          if (!isDarkActive() && ctx) {
            ctx.clearRect(0, 0, width, height);
          }
          fadeClearTimer = null;
        }, 460);
      }
    };

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      if (width <= 0 || height <= 0 || !ctx) return;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = buildStarfield(width, height);
      if (isDarkActive()) {
        drawStars(performance.now(), !prefersReducedMotion);
      }
    };

    const onMotionChange = (event: MediaQueryListEvent): void => {
      prefersReducedMotion = event.matches;
      syncThemeLoop();
    };

    // Watch root class & data-theme mutations when theme="auto"
    let observer: MutationObserver | null = null;
    if (theme === 'auto') {
      observer = new MutationObserver(syncThemeLoop);
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme'],
      });
    }

    window.addEventListener('resize', resize);
    motionQuery.addEventListener('change', onMotionChange);

    resize();
    syncThemeLoop();

    return () => {
      stopLoop();
      if (fadeClearTimer !== null) clearTimeout(fadeClearTimer);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [theme]);

  // Only emit data-forced-theme when an explicit override prop is provided
  const forcedTheme = theme === 'auto' ? undefined : theme;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: DESERT_BACKDROP_STYLES }} />
      <div
        aria-hidden="true"
        data-forced-theme={forcedTheme}
        className={`cg-desert-bg${className ? ` ${className}` : ''}`}
      >
        {/* Top ~70% sky: stationary shiny stars (automatically faded out in light mode) */}
        <canvas ref={canvasRef} className="cg-desert-bg-canvas" />

        {/* Bottom ~30% dunes: fixed layered ridges scaled across every viewport height */}
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="cg-desert-bg-dunes"
        >
          <defs>
            <linearGradient id={farGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="cg-dune-far-top" />
              <stop offset="100%" className="cg-dune-far-bot" />
            </linearGradient>
            <linearGradient id={midGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="cg-dune-mid-top" />
              <stop offset="100%" className="cg-dune-mid-bot" />
            </linearGradient>
            <linearGradient id={frontGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" className="cg-dune-front-top" />
              <stop offset="100%" className="cg-dune-front-bot" />
            </linearGradient>
          </defs>

          {/* Far horizon dune (average crest ~30% from bottom, leaving 70% sky above) */}
          <path
            fill={`url(#${farGradId})`}
            d="M0,32 C180,6 300,6 480,34 C660,62 820,62 1020,26 C1180,2 1300,2 1440,28 L1440,320 L0,320 Z"
          />
          <path
            fill="none"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            className="cg-dune-ridge"
            d="M0,32 C180,6 300,6 480,34 C660,62 820,62 1020,26 C1180,2 1300,2 1440,28"
          />

          {/* Middle sweeping dune (~20% from bottom) */}
          <path
            fill={`url(#${midGradId})`}
            d="M0,128 C200,98 340,100 540,132 C740,164 900,162 1100,122 C1260,92 1350,104 1440,118 L1440,320 L0,320 Z"
          />
          <path
            fill="none"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            className="cg-dune-ridge"
            d="M0,128 C200,98 340,100 540,132 C740,164 900,162 1100,122 C1260,92 1350,104 1440,118"
          />

          {/* Foreground dune (~10% from bottom) */}
          <path
            fill={`url(#${frontGradId})`}
            d="M0,222 C240,254 420,250 640,214 C860,180 1040,188 1240,220 C1340,236 1390,232 1440,224 L1440,320 L0,320 Z"
          />
          <path
            fill="none"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            className="cg-dune-ridge"
            d="M0,222 C240,254 420,250 640,214 C860,180 1040,188 1240,220 C1340,236 1390,232 1440,224"
          />
        </svg>
      </div>
    </>
  );
}

