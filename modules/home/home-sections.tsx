"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Code2, FileCode2, Monitor, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  EditorMock,
  StarChart,
  TEMPLATE_CATALOG,
} from "@/components/codegenie/brand";
import type { GenieAction } from "@/components/GenieMascot";
import { cn } from "@/lib/utils";

const GenieMascot = dynamic(() => import("@/components/GenieMascot"), {
  ssr: false,
});

function FadeIn({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-opacity duration-500 ease-out motion-reduce:transition-none motion-reduce:opacity-100",
        visible ? "opacity-100" : "opacity-0",
        className
      )}
    >
      {children}
    </div>
  );
}

function TemplatesVisual() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-1 gap-2 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 sm:grid-cols-2"
    >
      {TEMPLATE_CATALOG.map((template) => (
        <div
          key={template.id}
          className="flex items-center gap-4 rounded-xl border border-[var(--line)] bg-[var(--base)] p-4"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-[var(--line)] bg-[var(--panel)] font-mono text-xs font-semibold text-[var(--ink)]">
            {template.mark}
          </span>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-[var(--ink)]">
              {template.name}
            </div>
            <div className="truncate text-xs text-[var(--muted-ink)]">
              {template.detail}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function WorkspaceVisual() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--panel)]"
    >
      <div className="flex h-10 items-center justify-between border-b border-[var(--line)] bg-[var(--raised)]/60 px-4">
        <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--ink)]">
          <Code2 className="h-3.5 w-3.5 text-[var(--muted-ink)]" />
          src/App.tsx
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-xs text-[var(--muted-ink)]">
          <Monitor className="h-3.5 w-3.5" />
          localhost:3000
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2">
        <div className="border-b border-[var(--line)] p-6 font-mono text-xs leading-relaxed text-[var(--muted-ink)] sm:border-b-0 sm:border-r">
          <div>export function App() &#123;</div>
          <div className="pl-4 text-[var(--ink)]">
            return &lt;h1&gt;CodeGenie&lt;/h1&gt;;
          </div>
          <div>&#125;</div>
        </div>

        <div className="flex flex-col justify-center bg-[var(--base)]/50 p-6 font-mono text-xs text-[var(--muted-ink)]">
          <div className="inline-flex items-center gap-2 text-[var(--ink)]">
            <Terminal className="h-3.5 w-3.5 text-[var(--brand)]" />
            <span>npm run dev</span>
          </div>
          <div className="mt-2">ready in browser</div>
        </div>
      </div>
    </div>
  );
}

function AssistantVisual() {
  return (
    <div
      aria-hidden="true"
      className="space-y-4 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6"
    >
      <div className="flex flex-wrap gap-2">
        {["Chat", "Review", "Fix", "Optimize"].map((mode, idx) => (
          <span
            key={mode}
            className={cn(
              "rounded-xl border px-4 py-2 text-xs font-medium",
              idx === 0
                ? "border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--ink)]"
                : "border-[var(--line)] bg-[var(--base)] text-[var(--muted-ink)]"
            )}
          >
            {mode}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--base)] px-4 py-2 text-xs text-[var(--ink)]">
        <FileCode2 className="h-3.5 w-3.5 shrink-0 text-[var(--brand)]" />
        <span className="truncate font-mono">Using App.tsx</span>
      </div>

      <div className="rounded-xl border border-[var(--line)] bg-[var(--base)] p-4 font-mono text-xs text-[var(--muted-ink)]">
        Ctrl+Space completion · Tab to accept
      </div>
    </div>
  );
}

export function HomeSections() {
  const [ctaHovered, setCtaHovered] = useState(false);
  const [mascotAction, setMascotAction] = useState<{
    action: GenieAction;
    id: number;
  } | null>(null);

  return (
    <>
      <GenieMascot
        ctaHovered={ctaHovered}
        externalAction={mascotAction}
        showControls={true}
      />

      <main className="relative isolate overflow-hidden bg-[var(--base)] text-[var(--ink)]">
        {/* Very faint starfield backdrop */}
        <StarChart className="absolute inset-x-0 top-0 -z-10 mx-auto h-[520px] w-full max-w-[1152px] opacity-80 [mask-image:linear-gradient(to_bottom,black_60%,transparent)]" />

        {/* Hero: left copy + CTA, right spacer preserving layout for the 3D Genie */}
        <section className="mx-auto max-w-[1152px] px-6 pt-16 pb-16 sm:px-8 sm:pt-24 sm:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <div className="min-w-0">
              <h1 className="max-w-[560px] text-[clamp(2.5rem,5vw,4rem)] font-semibold leading-[1.04] tracking-[-.045em] text-[var(--ink)]">
                From idea <span className="text-[var(--headline)]">to code.</span>
              </h1>

              <p className="mt-6 max-w-[512px] text-lg leading-relaxed text-[var(--muted-ink)]">
                Start with a framework you love. Write, preview, and get AI help
                without leaving your browser.
              </p>

              <div className="mt-8">
                <Button
                  size="lg"
                  asChild
                  onMouseEnter={() => setCtaHovered(true)}
                  onMouseLeave={() => setCtaHovered(false)}
                  onClick={() =>
                    setMascotAction((prev) => ({
                      action: "magic",
                      id: (prev?.id ?? 0) + 1,
                    }))
                  }
                >
                  <Link href="/dashboard">
                    Start a project
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="h-[320px] lg:h-[420px]" aria-hidden="true" />
          </div>
        </section>

      {/* Editor preview: large and calm */}
      <section
        aria-label="Editor preview"
        className="mx-auto max-w-[1152px] px-6 pb-16 sm:px-8 sm:pb-24"
      >
        <FadeIn>
          <EditorMock />
        </FadeIn>
      </section>

      {/* Three spacious real-product rows separated by space, not boxes */}
      <section
        aria-label="Product capabilities"
        className="mx-auto max-w-[1152px] px-6 pb-24 sm:px-8"
      >
        <div className="space-y-16 sm:space-y-24">
          <FadeIn className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[32px]">
                Six starter stacks, ready to edit.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--muted-ink)]">
                Create React, Next.js, Vue, Angular, Express, or Hono projects
                saved directly to your account.
              </p>
            </div>
            <div className="lg:col-span-7">
              <TemplatesVisual />
            </div>
          </FadeIn>

          <FadeIn className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:order-2 lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[32px]">
                Editor, preview, and terminal together.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--muted-ink)]">
                Edit TypeScript and JSX in Monaco while WebContainers runs your
                dev server and terminal in the same workspace.
              </p>
            </div>
            <div className="lg:order-1 lg:col-span-7">
              <WorkspaceVisual />
            </div>
          </FadeIn>

          <FadeIn className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-[32px]">
                AI help anchored to your open file.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[var(--muted-ink)]">
                Trigger inline completions with Ctrl+Space or switch between
                Chat, Review, Fix, and Optimize on the file you are editing.
              </p>
            </div>
            <div className="lg:col-span-7">
              <AssistantVisual />
            </div>
          </FadeIn>
        </div>
      </section>
      </main>
    </>
  );
}

