"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Code2, FileCode2, Monitor, Terminal } from "lucide-react";
import {
  EditorMock,
  StarChart,
  TEMPLATE_CATALOG,
} from "@/components/codegenie/brand";
import type { GenieAction } from "@/components/GenieMascot";
import TypewriterHeadline from "@/components/TypewriterHeadline";
import ScrollReveal from "@/components/ScrollReveal";
import { cn } from "@/lib/utils";

const GenieMascot = dynamic(() => import("@/components/GenieMascot"), {
  ssr: false,
});

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
      {children}
    </kbd>
  );
}

function TemplatesVisual() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      {TEMPLATE_CATALOG.map((template, i) => (
        <ScrollReveal key={template.id} variant="subtle" delay={i * 45}>
          <div className="flex items-center gap-4 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 transition-colors hover:border-zinc-400 dark:border-zinc-800/80 dark:bg-[#111114] dark:hover:border-zinc-700">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[var(--line)] bg-[var(--raised)] font-mono text-xs font-medium text-[var(--ink)] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
              {template.mark}
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-[var(--ink)] dark:text-zinc-100">
                {template.name}
              </div>
              <div className="truncate font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                {template.detail}
              </div>
            </div>
          </div>
        </ScrollReveal>
      ))}
    </div>
  );
}

function WorkspaceVisual() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--panel)] dark:border-zinc-800/80 dark:bg-[#111114]"
    >
      <div className="flex h-10 items-center justify-between border-b border-[var(--line)] bg-[var(--raised)]/60 px-4 dark:border-zinc-800/80 dark:bg-[#0e0e11]">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          <Code2 className="h-3.5 w-3.5" />
          src/App.tsx
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          <Monitor className="h-3.5 w-3.5" />
          localhost:3000
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2">
        <div className="border-b border-[var(--line)] p-6 font-mono text-xs leading-relaxed text-[var(--muted-ink)] dark:border-zinc-800/80 dark:text-zinc-400 sm:border-b-0 sm:border-r">
          <div>export function App() &#123;</div>
          <div className="pl-4 text-[var(--ink)] dark:text-zinc-100">
            return &lt;main&gt;Ready&lt;/main&gt;;
          </div>
          <div>&#125;</div>
        </div>

        <div className="flex flex-col justify-center bg-[var(--base)]/60 p-6 font-mono text-xs text-zinc-500 dark:bg-[#0b0b0e]">
          <div className="inline-flex items-center gap-2 text-[var(--ink)] dark:text-zinc-200">
            <Terminal className="h-3.5 w-3.5 text-zinc-400" />
            <span>npm run dev</span>
          </div>
          <div className="mt-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            ready in browser
          </div>
        </div>
      </div>
    </div>
  );
}

function AssistantVisual() {
  return (
    <div
      aria-hidden="true"
      className="space-y-4 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-6 dark:border-zinc-800/80 dark:bg-[#111114]"
    >
      <div className="flex flex-wrap gap-2">
        {["Chat", "Review", "Fix", "Optimize"].map((mode, idx) => (
          <span
            key={mode}
            className={cn(
              "rounded-lg border px-3.5 py-1.5 text-xs font-medium",
              idx === 0
                ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950"
                : "border-[var(--line)] bg-[var(--base)] text-[var(--muted-ink)] dark:border-zinc-800 dark:bg-[#0b0b0e] dark:text-zinc-400"
            )}
          >
            {mode}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--base)] px-4 py-2 font-mono text-xs text-[var(--ink)] dark:border-zinc-800 dark:bg-[#0b0b0e] dark:text-zinc-200">
        <FileCode2 className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
        <span className="truncate">Using App.tsx</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--base)] px-4 py-3 text-xs text-[var(--muted-ink)] dark:border-zinc-800 dark:bg-[#0b0b0e] dark:text-zinc-400">
        <Kbd>Ctrl</Kbd>
        <span>+</span>
        <Kbd>Space</Kbd>
        <span>completion</span>
        <span className="text-zinc-600">·</span>
        <Kbd>Tab</Kbd>
        <span>to accept</span>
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
        {/* Ultra-quiet monochrome starfield backdrop */}
        <StarChart className="absolute inset-x-0 top-0 -z-10 mx-auto h-[520px] w-full max-w-[1152px] opacity-40 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />

        {/* Hero: left copy + monochrome CTA, right spacer for the 3D Genie */}
        <section className="mx-auto max-w-[1152px] px-6 pt-16 pb-16 sm:px-8 sm:pt-24 sm:pb-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.18fr_0.82fr] lg:gap-16">
            <div className="min-w-0">
              <TypewriterHeadline />

              <ScrollReveal variant="subtle" delay={100}>
                <p className="mt-6 max-w-lg text-base leading-relaxed text-[var(--muted-ink)] dark:text-zinc-400 sm:text-lg">
                  Spin up React, Next.js, or Node in seconds. Edit, run your dev
                  server, and ship from one tab.
                </p>
              </ScrollReveal>

              <ScrollReveal variant="subtle" delay={180}>
                <div className="mt-8">
                  <Link
                    href="/dashboard"
                    onMouseEnter={() => setCtaHovered(true)}
                    onMouseLeave={() => setCtaHovered(false)}
                    onClick={() =>
                      setMascotAction((prev) => ({
                        action: "magic",
                        id: (prev?.id ?? 0) + 1,
                      }))
                    }
                    className="group inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                  >
                    <span>Start a project</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-150 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </Link>
                </div>
              </ScrollReveal>
            </div>

            <div className="h-[320px] lg:h-[420px]" aria-hidden="true" />
          </div>
        </section>

        {/* Live IDE Preview Card */}
        <section
          aria-label="Editor preview"
          className="mx-auto max-w-[1152px] px-6 pb-16 sm:px-8 sm:pb-24"
        >
          <ScrollReveal variant="up" duration={600}>
            <EditorMock />
          </ScrollReveal>
        </section>

        {/* Three spacious real-product rows */}
        <section
          aria-label="Product capabilities"
          className="mx-auto max-w-[1152px] px-6 pb-24 sm:px-8"
        >
          <div className="space-y-16 sm:space-y-24">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <ScrollReveal variant="up" className="lg:col-span-5">
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] dark:text-zinc-100 sm:text-4xl">
                  Six starter stacks, ready to edit.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--muted-ink)] dark:text-zinc-400">
                  Create React, Next.js, Vue, Angular, Express, or Hono projects
                  saved directly to your account.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" delay={90} className="lg:col-span-7">
                <TemplatesVisual />
              </ScrollReveal>
            </div>

            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <ScrollReveal
                variant="up"
                delay={90}
                className="lg:order-2 lg:col-span-5"
              >
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] dark:text-zinc-100 sm:text-4xl">
                  Editor, preview, and terminal together.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--muted-ink)] dark:text-zinc-400">
                  Edit TypeScript and JSX in Monaco while WebContainers runs your
                  dev server and terminal in the same workspace.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" className="lg:order-1 lg:col-span-7">
                <WorkspaceVisual />
              </ScrollReveal>
            </div>

            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <ScrollReveal variant="up" className="lg:col-span-5">
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink)] dark:text-zinc-100 sm:text-4xl">
                  Context-aware edits, right in your file.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[var(--muted-ink)] dark:text-zinc-400">
                  Press <Kbd>Ctrl</Kbd> + <Kbd>Space</Kbd> for inline
                  completions, or switch between Chat, Review, Fix, and Optimize
                  on the file you are editing.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" delay={90} className="lg:col-span-7">
                <AssistantVisual />
              </ScrollReveal>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
