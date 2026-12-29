import Link from "next/link";
import { Code2, Monitor } from "lucide-react";

export type TemplateId =
  | "REACT"
  | "NEXTJS"
  | "VUE"
  | "ANGULAR"
  | "EXPRESS"
  | "HONO";

export interface TemplateMetadata {
  id: TemplateId;
  slug: string;
  name: string;
  mark: string;
  tone: string;
  detail: string;
  description: string;
  category: "frontend" | "backend" | "fullstack";
  tags: string[];
  features: string[];
}

export const TEMPLATE_CATALOG: TemplateMetadata[] = [
  {
    id: "REACT",
    slug: "react",
    name: "React",
    mark: "⚛",
    tone: "#75d7ee",
    detail: "UI library",
    description:
      "Component-based UI library with TypeScript and live browser preview.",
    category: "frontend",
    tags: ["UI", "Frontend", "TypeScript"],
    features: ["Component-Based", "React 18", "TypeScript Support"],
  },
  {
    id: "NEXTJS",
    slug: "nextjs",
    name: "Next.js",
    mark: "N",
    tone: "#c4c5d3",
    detail: "React framework",
    description:
      "Full-stack React framework with App Router, SSR, and API routes.",
    category: "fullstack",
    tags: ["React", "SSR", "Fullstack"],
    features: ["App Router", "Server Components", "TypeScript Support"],
  },
  {
    id: "VUE",
    slug: "vue",
    name: "Vue",
    mark: "V",
    tone: "#74d6ae",
    detail: "UI framework",
    description:
      "Progressive JavaScript framework with Single-File Components.",
    category: "frontend",
    tags: ["UI", "Frontend", "SFC"],
    features: ["Reactive Data", "Single-File Components", "Vue 3"],
  },
  {
    id: "ANGULAR",
    slug: "angular",
    name: "Angular",
    mark: "A",
    tone: "#c4a6fd",
    detail: "Application framework",
    description:
      "Structured TypeScript web framework with dependency injection and RxJS.",
    category: "fullstack",
    tags: ["Angular", "TypeScript", "RxJS"],
    features: ["Standalone Components", "Dependency Injection", "TypeScript"],
  },
  {
    id: "EXPRESS",
    slug: "express",
    name: "Express",
    mark: "ex",
    tone: "#c4c5d3",
    detail: "Node.js server",
    description:
      "Minimalist Node.js HTTP server for APIs and static web pages.",
    category: "backend",
    tags: ["Node.js", "API", "Backend"],
    features: ["REST Routing", "Middleware", "Static Assets"],
  },
  {
    id: "HONO",
    slug: "hono",
    name: "Hono",
    mark: "H",
    tone: "#ffb374",
    detail: "Web framework",
    description:
      "Fast, lightweight TypeScript web framework built on Web Standards.",
    category: "backend",
    tags: ["Node.js", "TypeScript", "Backend"],
    features: ["Web Standards", "TypeScript Support", "Fast Routing"],
  },
];

export function getTemplateMeta(template: string): TemplateMetadata {
  return (
    TEMPLATE_CATALOG.find((item) => item.id === template) ?? TEMPLATE_CATALOG[0]
  );
}

export function CodeGenieIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3M12 7l1.5 3.5L17 12l-3.5 1.5L12 17l-1.5-3.5L7 12l3.5-1.5L12 7Z" />
    </svg>
  );
}

export function BrandLink({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-10 shrink-0 items-center gap-2.5 rounded-lg text-[19px] font-bold tracking-[-.045em] text-[var(--ink)]"
    >
      <span className="grid size-8 place-items-center rounded-[9px] bg-[var(--ink)] text-[var(--base)]">
        <CodeGenieIcon size={20} />
      </span>
      <span>CodeGenie</span>
    </Link>
  );
}

export function TemplateMark({ template }: { template: string }) {
  const meta = getTemplateMeta(template);
  return (
    <span
      aria-hidden="true"
      className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#24232c] font-mono text-sm font-bold"
      style={{ color: meta.tone }}
    >
      {meta.mark}
    </span>
  );
}

const skyPoints = Array.from({ length: 84 }, (_, i) => ({
  x: (i * 257 + (i % 13) * 43) % 1280,
  y: (i * 149 + (i % 9) * 37) % 520,
  r: i % 11 === 0 ? 1.25 : 0.75,
  opacity: 0.08 + (i % 6) * 0.025,
}));

export function StarChart({
  className,
}: {
  id?: string;
  className: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      viewBox="0 0 1280 520"
      preserveAspectRatio="xMidYMid slice"
    >
      <g fill="var(--muted-ink)">
        {skyPoints.map(({ x, y, r, opacity }) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity={opacity} />
        ))}
      </g>
    </svg>
  );
}

const showcaseCode = `import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex items-center gap-3">
      <button onClick={() => setCount(count - 1)}>-</button>
      <span>{count}</span>
      <button onClick={() => setCount(count + 1)}>+</button>
    </div>
  );
}`;

function Highlight({ children }: { children: string }) {
  return (
    <>
      {children
        .split(
          /("[^"]*"|'[^']*'|<\/?[\w.]+|\b(?:import|from|export|default|function|const|return|useState)\b)/g
        )
        .map((part, i) => (
          <span
            key={i}
            className={
              /^['"]/.test(part)
                ? "text-[#d6b37c]"
                : /^</.test(part)
                ? "text-zinc-300"
                : /^(import|from|export|default|function|const|return|useState)$/.test(part)
                ? "text-zinc-100 font-medium"
                : undefined
            }
          >
            {part}
          </span>
        ))}
    </>
  );
}

export function EditorMock({ compact = false }: { compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#111114] text-left text-zinc-100 dark:border-zinc-800/80"
    >
      <div className="flex h-12 items-center gap-3 border-b border-zinc-800/80 bg-[#0d0d10] px-4">
        <div className="flex gap-1.5">
          {["#52525b", "#3f3f46", "#3f3f46"].map((color, i) => (
            <span
              key={i}
              className="size-2 rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <span className="mx-auto truncate font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          app / Counter.tsx
        </span>
      </div>

      <div
        className={`grid grid-cols-1 ${
          compact
            ? "sm:grid-cols-2"
            : "sm:grid-cols-[176px_minmax(0,1fr)_minmax(0,0.9fr)]"
        }`}
      >
        {!compact && (
          <div className="hidden border-r border-zinc-800/80 bg-[#0e0e11] px-4 py-4 sm:block">
            <div className="mb-3 px-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              Explorer
            </div>
            <div className="px-2 pb-2 font-mono text-[11px] text-zinc-400">
              src
            </div>
            {["Counter.tsx", "index.css", "package.json"].map((file, i) => (
              <div
                key={file}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 font-mono text-xs ${
                  i === 0 ? "bg-zinc-900 text-zinc-100" : "text-zinc-500"
                }`}
              >
                <Code2 className="h-3.5 w-3.5 shrink-0" />
                {file}
              </div>
            ))}
          </div>
        )}

        <div className="min-w-0 border-b border-zinc-800/80 sm:border-b-0 sm:border-r">
          <div className="flex h-10 items-center border-b border-zinc-800/80 bg-[#0e0e11]">
            <span className="flex h-full items-center gap-2 border-r border-zinc-800/80 bg-[#111114] px-4 font-mono text-xs text-zinc-200">
              <Code2 className="h-3.5 w-3.5 text-zinc-400" /> Counter.tsx
            </span>
          </div>
          <pre
            className={`overflow-x-auto font-mono leading-[1.75] text-zinc-400 ${
              compact ? "px-4 py-4 text-xs" : "px-4 py-6 text-xs sm:text-[13px]"
            }`}
          >
            {showcaseCode
              .split("\n")
              .slice(0, compact ? 9 : undefined)
              .map((line, i) => (
                <span key={i} className="block">
                  <span className="mr-4 inline-block w-4 select-none text-right text-zinc-600">
                    {i + 1}
                  </span>
                  <Highlight>{line}</Highlight>
                </span>
              ))}
          </pre>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="flex h-10 items-center justify-between border-b border-zinc-800/80 bg-[#0e0e11] px-4">
            <span className="inline-flex items-center gap-2 text-xs text-zinc-300">
              <Monitor className="h-3.5 w-3.5 text-zinc-500" /> Preview
            </span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              localhost:3000
            </span>
          </div>
          <div
            className={`flex flex-1 flex-col items-center justify-center bg-[#0b0b0e] ${
              compact ? "min-h-[200px] p-6" : "min-h-[260px] p-8"
            }`}
          >
            <div className="w-full max-w-[240px] rounded-lg border border-zinc-800/80 bg-[#111114] p-5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Counter
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="inline-flex size-8 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 font-mono text-sm text-zinc-300">
                  -
                </span>
                <span className="font-mono text-2xl font-medium text-zinc-100">
                  0
                </span>
                <span className="inline-flex size-8 items-center justify-center rounded-md border border-zinc-800 bg-zinc-900 font-mono text-sm text-zinc-300">
                  +
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="flex h-11 items-center justify-between border-t border-zinc-800/80 bg-[#0d0d10] px-4 font-mono text-[11px] text-zinc-500">
          <span>terminal — npm run dev</span>
          <span>ready</span>
        </div>
      )}
    </div>
  );
}
