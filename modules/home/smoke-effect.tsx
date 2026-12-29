export function SmokeEffect() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 260"
      fill="none"
      className="pointer-events-none absolute bottom-0 left-0 z-20 h-auto w-full select-none overflow-visible"
    >
      <defs>
        <linearGradient
          id="cg-smoke-violet"
          x1="239"
          y1="154"
          x2="132"
          y2="14"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#DDD6FE" stopOpacity="0.92" />
          <stop offset="32%" stopColor="#A855F7" stopOpacity="0.72" />
          <stop offset="72%" stopColor="#7C3AED" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#4C1D95" stopOpacity="0" />
        </linearGradient>

        <linearGradient
          id="cg-smoke-lavender"
          x1="239"
          y1="154"
          x2="148"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F3E8FF" stopOpacity="0.88" />
          <stop offset="38%" stopColor="#C084FC" stopOpacity="0.6" />
          <stop offset="78%" stopColor="#8B5CF6" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#6D28D9" stopOpacity="0" />
        </linearGradient>

        <filter
          id="cg-smoke-soft"
          x="-40%"
          y="-40%"
          width="180%"
          height="180%"
        >
          <feGaussianBlur stdDeviation="2.6" />
        </filter>

        <filter
          id="cg-smoke-mist"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur stdDeviation="5.2" />
        </filter>
      </defs>

      {/* Layer 1: Wide outer lavender mist stream curving out of spout (239, 153) */}
      <path
        d="M239 153 C244 134, 224 121, 206 112 C182 100, 174 82, 166 64 C157 44, 148 31, 134 22"
        stroke="url(#cg-smoke-lavender)"
        strokeWidth="13"
        strokeLinecap="round"
        strokeDasharray="230"
        filter="url(#cg-smoke-mist)"
        className="cg-smoke-stream cg-smoke-stream-1"
      />

      {/* Layer 2: Primary organic violet plume curving smoothly upward */}
      <path
        d="M239 153 C242 137, 221 124, 205 113 C186 100, 188 80, 172 64 C156 49, 142 40, 130 24"
        stroke="url(#cg-smoke-violet)"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeDasharray="225"
        filter="url(#cg-smoke-soft)"
        className="cg-smoke-stream cg-smoke-stream-2"
      />

      {/* Layer 3: Narrow luminous core wisp from the spout aperture */}
      <path
        d="M239 153 C236 138, 223 130, 212 117 C198 100, 198 84, 182 69 C168 56, 162 42, 152 28"
        stroke="url(#cg-smoke-lavender)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="220"
        filter="url(#cg-smoke-soft)"
        className="cg-smoke-stream cg-smoke-stream-3"
      />

      {/* Dissolving upper particles (Phase 4: 3.2-4.0s) */}
      <g filter="url(#cg-smoke-soft)">
        <circle
          cx="188"
          cy="78"
          r="2.4"
          fill="#DDD6FE"
          className="cg-smoke-particle cg-smoke-particle-1"
        />
        <circle
          cx="162"
          cy="56"
          r="3"
          fill="#C084FC"
          className="cg-smoke-particle cg-smoke-particle-2"
        />
        <circle
          cx="144"
          cy="38"
          r="2.2"
          fill="#E9D5FF"
          className="cg-smoke-particle cg-smoke-particle-3"
        />
        <circle
          cx="176"
          cy="44"
          r="1.9"
          fill="#A855F7"
          className="cg-smoke-particle cg-smoke-particle-4"
        />
        <circle
          cx="131"
          cy="24"
          r="2.5"
          fill="#C4B5FD"
          className="cg-smoke-particle cg-smoke-particle-5"
        />
      </g>
    </svg>
  );
}

