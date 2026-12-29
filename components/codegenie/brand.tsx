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

const showcaseCode = `export default function App() {
  return (
    <main className="hero">
      <h1>Hello, builder.</h1>
      <p>Big ideas start with a line of code.</p>
    </main>
  );
}`;

function Highlight({ children }: { children: string }) {
  return (
    <>
      {children
        .split(
          /("[^"]*"|'[^']*'|<\/?[\w.]+|\b(?:export|default|function|return|const|className)\b)/g
        )
        .map((part, i) => (
          <span
            key={i}
            className={
              /^['"]/.test(part)
                ? "text-[#c4b5fd]"
                : /^</.test(part)
                ? "text-[#9bc5b6]"
                : /^(export|default|function|return|const|className)$/.test(part)
                ? "text-[#a78bfa]"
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
      className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#17161c] text-left text-[#f3eff5]"
    >
      <div className="flex h-12 items-center gap-3 border-b border-[var(--line)] bg-[#1c1a22] px-4">
        <div className="flex gap-1.5">
          {["#77707d", "#514d59", "#514d59"].map((color, i) => (
            <span
              key={i}
              className="size-2 rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <span className="mx-auto truncate font-mono text-xs text-[#c7c0ce]">
          app / App.tsx
        </span>
      </div>

      <div
        className={`grid grid-cols-1 ${
          compact
            ? "sm:grid-cols-2"
            : "sm:grid-cols-[176px_minmax(0,1fr)_minmax(0,1fr)]"
        }`}
      >
        {!compact && (
          <div className="hidden border-r border-[var(--line)] bg-[#19171e] px-4 py-4 sm:block">
            <div className="mb-4 px-2 text-xs font-semibold tracking-[.12em] text-[#b0a8ba]">
              EXPLORER
            </div>
            <div className="px-2 pb-2 text-xs font-medium text-[#d9d2df]">
              app
            </div>
            {["App.tsx", "style.css", "package.json"].map((file, i) => (
              <div
                key={file}
                className={`flex items-center gap-2 rounded-lg px-2 py-2 font-mono text-xs ${
                  i === 0 ? "bg-[#25232d] text-[#f3eff5]" : "text-[#b0a8ba]"
                }`}
              >
                <Code2 className="h-3.5 w-3.5 shrink-0" />
                {file}
              </div>
            ))}
          </div>
        )}

        <div className="min-w-0 border-b border-[var(--line)] sm:border-b-0 sm:border-r">
          <div className="flex h-10 items-center border-b border-[var(--line)] bg-[#19171e]">
            <span className="flex h-full items-center gap-2 border-r border-[var(--line)] bg-[#1f1d27] px-4 font-mono text-xs">
              <Code2 className="h-3.5 w-3.5" /> App.tsx
            </span>
          </div>
          <pre
            className={`overflow-x-auto font-mono leading-[1.8] text-[#d1c9da] ${
              compact ? "px-4 py-4 text-xs" : "px-4 py-6 text-sm"
            }`}
          >
            {showcaseCode
              .split("\n")
              .slice(0, compact ? 8 : undefined)
              .map((line, i) => (
                <span key={i} className="block">
                  <span className="mr-4 inline-block w-4 text-right text-[#7f7889]">
                    {i + 1}
                  </span>
                  <Highlight>{line}</Highlight>
                </span>
              ))}
          </pre>
        </div>

        <div className="min-w-0">
          <div className="flex h-10 items-center gap-2 border-b border-[var(--line)] bg-[#19171e] px-4 text-xs text-[#d9d2df]">
            <Monitor className="h-3.5 w-3.5" /> Live preview
          </div>
          <div
            className={`bg-[#1a1821] ${
              compact ? "min-h-[200px] p-6" : "min-h-[240px] p-8"
            }`}
          >
            <div className="text-2xl font-semibold tracking-tight text-[#f7f4f8]">
              Hello, builder.
            </div>
            <p className="mt-2 text-sm text-[#bdb6c6]">
              Big ideas start with a line of code.
            </p>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="flex h-12 items-center border-t border-[var(--line)] bg-[#19171e] px-4 font-mono text-xs text-[#bdb6c6]">
          Terminal
        </div>
      )}
    </div>
  );
}
