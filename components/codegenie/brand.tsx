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

const skyPoints = Array.from({ length: 118 }, (_, i) => ({
  x: (i * 241 + (i % 13) * 37) % 1280,
  y: (i * 137 + (i % 9) * 41) % 460,
  r: i % 14 === 0 ? 1.65 : i % 3 === 0 ? 1.1 : 0.65,
  opacity: 0.23 + (i % 7) * 0.095,
}));

const flares = [
  [98, 79, 7],
  [293, 92, 5],
  [310, 306, 5],
  [406, 51, 4],
  [850, 60, 4],
  [971, 277, 6],
  [1134, 80, 7],
  [1182, 300, 5],
];

export function StarChart({
  id,
  className,
}: {
  id: string;
  className: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      viewBox="0 0 1280 480"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={`${id}-planet`} cx=".32" cy=".2" r=".8">
          <stop stopColor="var(--dot)" />
          <stop offset=".55" stopColor="var(--glow)" />
          <stop offset="1" stopColor="var(--base)" />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor="var(--dot)" stopOpacity=".52" />
          <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x2=".65" y2="1">
          <stop stopColor="var(--headline)" />
          <stop offset=".55" stopColor="var(--dot)" />
          <stop offset="1" stopColor="var(--line)" stopOpacity=".15" />
        </linearGradient>
        <linearGradient id={`${id}-sweep`}>
          <stop stopColor="var(--muted-ink)" stopOpacity="0" />
          <stop offset=".2" stopColor="var(--muted-ink)" stopOpacity=".32" />
          <stop offset=".5" stopColor="var(--dot)" stopOpacity=".09" />
          <stop offset=".8" stopColor="var(--muted-ink)" stopOpacity=".32" />
          <stop offset="1" stopColor="var(--muted-ink)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="187" cy="216" r="181" fill={`url(#${id}-halo)`} />
      <circle cx="1073" cy="164" r="143" fill={`url(#${id}-halo)`} />
      <g fill="var(--muted-ink)">
        {skyPoints.map(({ x, y, r, opacity }) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={r}
            opacity={opacity * (x > 390 && x < 890 ? 0.4 : 1)}
          />
        ))}
      </g>
      <g fill="none" stroke={`url(#${id}-sweep)`}>
        <path d="M-100 366C136 14 779-84 1360 182M-98 408C144 56 812-41 1370 226M-106 444C240 102 873 27 1370 281" />
        <path
          d="M-76 443C261 301 804 199 1335 394"
          strokeDasharray="2 7"
        />
      </g>
      <g
        fill="none"
        stroke="var(--muted-ink)"
        strokeOpacity=".32"
        strokeWidth=".75"
      >
        <path d="m98 79 68 26 66-43 61 30m-71 236 88-22 38 29M971 277l49 48 96-48 66 23m-48-220 57 27 35-21" />
      </g>
      <g fill="var(--muted-ink)" opacity=".58">
        {[
          [166, 105],
          [232, 62],
          [222, 328],
          [348, 335],
          [1020, 325],
          [1116, 277],
          [1191, 107],
          [1226, 86],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="2" />
        ))}
      </g>
      {flares.map(([x, y, size]) => (
        <path
          key={x}
          transform={`translate(${x} ${y}) scale(${size / 7})`}
          d="M0-7C.7-1.8 1.8-.7 7 0 1.8.7.7 1.8 0 7-.7 1.8-1.8.7-7 0-1.8-.7-.7-1.8 0-7Z"
          fill="var(--headline)"
          opacity=".8"
        />
      ))}
      <g transform="translate(188 217) rotate(-26)">
        <ellipse
          rx="137"
          ry="31"
          fill="none"
          stroke="var(--muted-ink)"
          strokeOpacity=".28"
        />
        <ellipse
          rx="154"
          ry="39"
          fill="none"
          stroke="var(--muted-ink)"
          strokeOpacity=".2"
          strokeDasharray="2 4"
        />
        <circle
          r="75"
          fill={`url(#${id}-planet)`}
          stroke={`url(#${id}-rim)`}
        />
        <path
          d="M-64-36c28-17 78-17 121 2m-129 18c31-15 96-15 138 5m-127 52c25-8 77-7 106 6"
          fill="none"
          stroke="var(--headline)"
          strokeOpacity=".15"
        />
        <path
          d="M-137 0a137 31 0 0 0 274 0M-154 0a154 39 0 0 0 308 0"
          fill="none"
          stroke="var(--headline)"
          strokeOpacity=".52"
        />
        <circle cx="119" cy="15" r="3.5" fill="var(--headline)" />
      </g>
      <g transform="translate(1073 164) rotate(24)">
        <ellipse
          rx="102"
          ry="37"
          fill="none"
          stroke="var(--muted-ink)"
          strokeOpacity=".24"
          strokeDasharray="2 5"
        />
        <circle
          r="49"
          fill={`url(#${id}-planet)`}
          stroke={`url(#${id}-rim)`}
        />
        <path
          d="M-35-19a14 9 0 1 0 22 4M3 14a20 13 0 0 0 31 10M9-30a7 4 0 1 0 9 4"
          fill="none"
          stroke="var(--headline)"
          strokeOpacity=".18"
        />
        <circle
          cx="87"
          cy="19"
          r="5"
          fill={`url(#${id}-planet)`}
          stroke="var(--muted-ink)"
          strokeOpacity=".65"
        />
      </g>
    </svg>
  );
}

function Orbit({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 440 280"
      className="pointer-events-none absolute inset-0 size-full"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop stopColor="#9479af" stopOpacity=".31" />
          <stop offset="1" stopColor="#18151f" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id={`${id}-stroke`}
          x2="1"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#e0c8ee" />
          <stop offset=".45" stopColor="#877197" />
          <stop offset="1" stopColor="#312a40" />
        </linearGradient>
        <pattern
          id={`${id}-grid`}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".8" fill="#947fa9" opacity=".32" />
        </pattern>
      </defs>
      <rect width="440" height="280" fill={`url(#${id}-grid)`} />
      <g fill="#d5bddf">
        {skyPoints.slice(0, 38).map(({ x, y, r, opacity }) => (
          <circle
            key={x}
            cx={x % 440}
            cy={y % 280}
            r={r * 0.78}
            opacity={opacity}
          />
        ))}
      </g>
      <circle cx="354" cy="131" r="137" fill={`url(#${id}-glow)`} />
      <path
        d="M194 217C271 243 401 206 452 135M220 241C317 251 423 200 462 152"
        fill="none"
        stroke="#bda6d0"
        strokeOpacity=".35"
        strokeWidth=".75"
        strokeDasharray="2 4"
      />
      <g
        transform="translate(350 128) rotate(-29)"
        fill="none"
        stroke={`url(#${id}-stroke)`}
        strokeWidth=".75"
      >
        <circle r="78" />
        <circle r="87" opacity=".4" />
        <circle r="96" opacity=".22" />
        {Array.from({ length: 13 }, (_, i) => (
          <ellipse key={i} rx={8 + i * 5.8} ry="78" opacity=".72" />
        ))}
        {[-63, -48, -32, -16, 0, 16, 32, 48, 63].map((y) => (
          <ellipse
            key={y}
            cy={y}
            rx={Math.sqrt(6084 - y * y)}
            ry={13 + (63 - Math.abs(y)) / 8}
            opacity=".55"
          />
        ))}
        <ellipse
          rx="111"
          ry="31"
          transform="rotate(-11)"
          strokeDasharray="2 4"
          opacity=".8"
        />
      </g>
      <path
        d="M365 23v12m-6-6h12M272 201v10m-5-5h10m137 14v8m-4-4h8M284 44v6m-3-3h6"
        stroke="#d5bddf"
        opacity=".75"
      />
    </svg>
  );
}

const showcaseCode = `export default function App() {
  return (
    <main className="hero">
      <span>THE STARTER PROJECT</span>
      <h1>Hello, builder.</h1>
      <p>Big ideas start with a line of code.</p>
      <a href="#start">Explore the starter ↗</a>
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
                ? "text-[#d7c59b]"
                : /^</.test(part)
                ? "text-[#9bc5b6]"
                : /^(export|default|function|return|const|className)$/.test(part)
                ? "text-[#c2a8e1]"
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
      className="overflow-hidden rounded-[14px] border border-[#36333e] bg-[#17161c] text-left text-[#f3eff5] shadow-[0_24px_90px_#09070e80]"
    >
      <div className="flex h-12 items-center gap-3 border-b border-[#302d37] bg-[#1e1c24] px-4">
        <div className="flex gap-1.5">
          {["#77707d", "#514d59", "#514d59"].map((color, i) => (
            <span
              key={i}
              className="size-[7px] rounded-full"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
        <span className="mx-auto truncate font-mono text-xs text-[#c7c0ce]">
          starter-project <span className="mx-1.5 text-[#928a9b]">/</span>{" "}
          workspace
        </span>
        <span className="hidden items-center gap-1.5 text-xs text-[#c7c0ce] sm:flex">
          <span className="size-1.5 rounded-full bg-[#88c4ad]" /> Preview ready
        </span>
      </div>

      <div
        className={`grid grid-cols-1 ${
          compact
            ? "sm:grid-cols-[1fr_1fr]"
            : "sm:grid-cols-[145px_minmax(0,1fr)_minmax(0,1.05fr)] lg:grid-cols-[177px_minmax(0,1fr)_minmax(0,1.05fr)]"
        }`}
      >
        {!compact && (
          <div className="hidden border-r border-[#302d37] bg-[#1b1920] px-3 py-4 sm:block">
            <div className="mb-4 px-2 text-xs font-semibold tracking-[.13em] text-[#b0a8ba]">
              EXPLORER
            </div>
            <div className="flex items-center gap-1.5 px-1 pb-2 text-xs font-medium">
              starter-project
            </div>
            {["App.tsx", "style.css", "package.json"].map((file, i) => (
              <div
                key={file}
                className={`flex items-center gap-2 rounded-md py-1.5 pl-4 font-mono text-xs ${
                  i === 0 ? "bg-[#2c2834] text-[#eee9f1]" : "text-[#b0a8ba]"
                }`}
              >
                <Code2 className="h-3.5 w-3.5 shrink-0" />
                {file}
              </div>
            ))}
          </div>
        )}

        <div className="hidden min-w-0 border-r border-[#302d37] sm:block">
          <div className="flex h-10 items-center border-b border-[#302d37] bg-[#19171e]">
            <span className="flex h-full items-center gap-2 border-r border-[#302d37] bg-[#211e28] px-3 font-mono text-xs">
              <Code2 className="h-3.5 w-3.5" /> App.tsx
            </span>
          </div>
          <pre className="overflow-hidden px-3 py-4 font-mono text-xs leading-[1.85] text-[#d1c9da]">
            {showcaseCode
              .split("\n")
              .slice(0, compact ? 8 : undefined)
              .map((line, i) => (
                <span key={i} className="block">
                  <span className="mr-3 inline-block w-4 text-right text-[#a19aab]">
                    {i + 1}
                  </span>
                  <Highlight>{line}</Highlight>
                </span>
              ))}
          </pre>
        </div>

        <div className="min-w-0">
          <div className="flex h-10 items-center gap-2 border-b border-[#302d37] bg-[#1b1921] px-3 text-xs text-[#d9d2df]">
            <Monitor className="h-3.5 w-3.5" /> Live preview
          </div>
          <div
            className={`relative isolate overflow-hidden bg-[#211a2a] ${
              compact ? "min-h-[200px]" : "min-h-[222px]"
            }`}
          >
            <Orbit id={compact ? "signin-orbit" : "home-orbit"} />
            <div className="absolute inset-0 bg-gradient-to-r from-[#211a2a] via-[#211a2a]/45 to-transparent" />
            <div className="relative px-6 py-10 lg:px-7">
              <span className="font-mono text-xs tracking-[.12em] text-[#d1bedf]">
                THE STARTER PROJECT
              </span>
              <div className="mt-2 text-3xl font-bold tracking-[-.06em] lg:text-[38px]">
                Hello, builder.
              </div>
              <p className="mt-1 text-sm text-[#e0d5e4]">
                Big ideas start with a line of code.
              </p>
              <span className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#80738b] bg-[#211a2a] px-2.5 py-1.5 text-xs text-[#efe8f3]">
                Explore the starter ↗
              </span>
            </div>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="flex min-h-10 flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#302d37] px-4 py-2 font-mono text-xs">
          <span className="flex items-center gap-2 text-[#e5dbe9]">
            Terminal
          </span>
          <span className="text-[#a7d4c1]">✓ Preview ready</span>
          <span className="ml-auto hidden text-[#bcb4c6] sm:inline">
            UTF-8 &nbsp; · &nbsp; TypeScript
          </span>
        </div>
      )}
    </div>
  );
}
