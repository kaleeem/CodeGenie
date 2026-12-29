"use client";

import { useEffect, useRef, useState } from "react";
import { Code2, Monitor } from "lucide-react";
import {
  CodeGenieIcon,
  EditorMock,
  StarChart,
} from "@/components/codegenie/brand";
import { cn } from "@/lib/utils";

const highlights = [
  {
    icon: "code" as const,
    title: "Start with your stack",
    text: "Pick a React, Next.js, Vue, Angular, Express, or Hono starter and get straight to the code.",
  },
  {
    icon: "monitor" as const,
    title: "See changes as you type",
    text: "Keep Monaco Editor, WebContainer live preview, and xterm terminal in one workspace.",
  },
  {
    icon: "ai" as const,
    title: "Get unstuck with AI",
    text: "Trigger Ctrl+Space completions or chat with context from the file you are editing.",
  },
];

function RevealBlock({
  children,
  className,
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={cn(
        "cg-scroll-reveal transition-[opacity,transform] duration-700 ease-out",
        revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3.5",
        className
      )}
    >
      {children}
    </div>
  );
}

export function ExistingHomeContent() {
  return (
    <section
      id="home-overview"
      className="relative isolate overflow-hidden bg-[var(--base)] scroll-mt-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-[radial-gradient(ellipse_at_50%_42%,var(--glow),transparent_68%)]"
      />
      <StarChart
        id="hero-sky"
        className="absolute inset-x-0 top-0 -z-10 mx-auto h-[370px] w-full max-w-[1440px] [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_74%,transparent_100%)] sm:h-[420px]"
      />

      <div className="mx-auto max-w-[1220px] px-5 pt-14 pb-16 text-center sm:px-8 sm:pt-20 sm:pb-20">
        <RevealBlock>
          <h2 className="mx-auto max-w-[960px] text-[clamp(2.75rem,5.9vw,5.375rem)] font-semibold leading-[1.01] tracking-[-.065em]">
            From idea <span className="text-[var(--headline)]">to code.</span>
          </h2>

          <p className="mx-auto mt-[22px] max-w-[620px] text-base leading-[1.65] text-[var(--muted-ink)] sm:text-lg lg:text-[20px]">
            Start with a framework you love. Write, preview, and get AI help
            without leaving your browser.
          </p>
        </RevealBlock>

        <RevealBlock delayMs={80} className="relative mt-12 sm:mt-[52px]">
          <EditorMock />
        </RevealBlock>

        <RevealBlock
          delayMs={120}
          className="mt-14 grid items-stretch gap-5 text-left sm:grid-cols-3"
        >
          {highlights.map((item) => (
            <div
              key={item.title}
              className="group flex h-full items-start gap-4 rounded-xl border border-[var(--line)] bg-[var(--panel)]/60 p-5 sm:p-6 transition-[transform,border-color,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-purple-400/40 hover:bg-purple-500/[0.04] hover:shadow-[0_12px_30px_-18px_rgba(139,92,246,0.35)]"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-[var(--line)] bg-[var(--panel)] text-[var(--muted-ink)] transition-colors duration-200 group-hover:border-purple-400/35 group-hover:text-[var(--ink)]">
                {item.icon === "code" ? (
                  <Code2 className="h-4 w-4" />
                ) : item.icon === "monitor" ? (
                  <Monitor className="h-4 w-4" />
                ) : (
                  <CodeGenieIcon size={17} />
                )}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-ink)]">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </RevealBlock>
      </div>
    </section>
  );
}

