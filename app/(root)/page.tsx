import {
  CodeGenieIcon,
  EditorMock,
  StarChart,
} from "@/components/codegenie/brand";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowUpRight, Code2, Monitor } from "lucide-react";
import Link from "next/link";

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

export default function Home() {
  return (
    <main className="relative isolate overflow-hidden bg-[var(--base)] text-[var(--ink)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[650px] bg-[radial-gradient(ellipse_at_50%_55%,var(--glow),transparent_65%)]"
      />
      <StarChart
        id="hero-sky"
        className="absolute inset-x-0 top-0 -z-10 mx-auto h-[445px] w-full max-w-[1440px] [mask-image:linear-gradient(black_74%,transparent)] sm:h-[500px]"
      />

      <section className="mx-auto max-w-[1112px] px-5 pt-12 text-center sm:px-8 sm:pt-[58px]">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--panel)] px-3.5 py-1.5 text-sm font-medium text-[var(--muted-ink)]">
          <CodeGenieIcon size={15} />
          The AI code editor for your browser
        </span>

        <h1 className="mx-auto mt-5 max-w-[1000px] text-[clamp(3rem,7.4vw,6.1rem)] font-semibold leading-[.99] tracking-[-.075em]">
          From idea <span className="text-[var(--headline)]">to code.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-[495px] text-base leading-[1.65] text-[var(--muted-ink)] sm:text-lg">
          Start with a framework you love. Write, preview, and get AI help
          without leaving your browser.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <Button size="lg" asChild className="min-h-12 px-5">
            <Link href="/dashboard">
              Start a project
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="lg" asChild className="min-h-12">
            <Link href="/dashboard">
              View workspace
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="relative mt-10 sm:mt-11">
          <EditorMock />
        </div>

        <div className="grid gap-6 py-10 text-left sm:grid-cols-3 sm:gap-6 sm:py-12">
          {highlights.map((item) => (
            <div key={item.title} className="flex gap-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-[var(--line)] bg-[var(--panel)] text-[var(--muted-ink)]">
                {item.icon === "code" ? (
                  <Code2 className="h-4 w-4" />
                ) : item.icon === "monitor" ? (
                  <Monitor className="h-4 w-4" />
                ) : (
                  <CodeGenieIcon size={17} />
                )}
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--ink)]">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted-ink)]">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
