"use client";

import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LampIllustration } from "@/modules/home/lamp-illustration";
import { LampGlow } from "@/modules/home/lamp-glow";
import { SmokeEffect } from "@/modules/home/smoke-effect";

const quietStars = Array.from({ length: 44 }, (_, i) => ({
  cx: (i * 293 + (i % 7) * 53) % 1280,
  cy: (i * 179 + (i % 5) * 61) % 720,
  r: i % 9 === 0 ? 1.35 : 0.85,
  opacity: 0.14 + (i % 5) * 0.055,
}));

function QuietSpaceBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Restrained violet atmospheric backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 54% at 50% 42%, rgba(124, 58, 237, 0.11) 0%, rgba(76, 29, 149, 0.04) 45%, transparent 74%)",
        }}
      />

      {/* Sparse distant stars (kept muted so the lamp remains focal) */}
      <svg
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        className="size-full [mask-image:radial-gradient(ellipse_85%_80%_at_50%_46%,black_55%,transparent_100%)]"
      >
        <g fill="var(--muted-ink)">
          {quietStars.map(({ cx, cy, r, opacity }, idx) => {
            const inCenterBand =
              cx > 430 && cx < 850 && cy > 150 && cy < 520;
            return (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={r}
                opacity={inCenterBand ? opacity * 0.35 : opacity}
              />
            );
          })}
        </g>
      </svg>
    </div>
  );
}

export function IntroHero() {
  const handleScrollToOverview = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById("home-overview");
    if (!target) return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-label="CodeGenie awakening"
      className="relative isolate flex min-h-screen min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[var(--base)] px-5 pb-24 pt-12 text-center sm:px-8"
    >
      <QuietSpaceBackdrop />

      <div className="mx-auto -mt-5 flex max-w-[660px] flex-col items-center sm:-mt-8">
        {/* Lamp assembly: glow layers behind, antique-gold SVG, rising violet smoke */}
        <div className="relative mx-auto w-[188px] sm:w-[240px] lg:w-[285px]">
          <LampGlow />
          <LampIllustration />
          <SmokeEffect />
        </div>

        {/* Brand wordmark */}
        <h1 className="cg-lamp-title mt-7 font-sans text-[clamp(2.75rem,4.9vw,4.5rem)] font-semibold leading-[1.02] text-[var(--ink)]">
          CodeGenie
        </h1>

        {/* Tagline & Primary CTA */}
        <p className="cg-lamp-tagline mt-3.5 max-w-[460px] text-base leading-relaxed text-[var(--muted-ink)] sm:text-lg">
          Your ideas, intelligently brought to life.
        </p>

        <div className="cg-lamp-cta relative z-30 mt-8">
          <Button size="lg" asChild className="min-h-12 px-6">
            <Link href="/dashboard">
              Start a project
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Subtle scroll indicator (~40px above bottom edge) */}
      <a
        href="#home-overview"
        onClick={handleScrollToOverview}
        aria-label="Scroll to explore CodeGenie features"
        className="cg-lamp-scroll absolute bottom-10 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-[var(--muted-ink)] transition-colors hover:text-[var(--ink)]"
      >
        <span>Scroll to explore</span>
        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </section>
  );
}

