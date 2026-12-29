export function LampIllustration() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 280 180"
      fill="none"
      className="cg-lamp-body relative z-10 h-auto w-full select-none overflow-visible drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
    >
      <defs>
        <linearGradient
          id="cg-gold-body"
          x1="78"
          y1="90"
          x2="210"
          y2="152"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F5DDA9" />
          <stop offset="28%" stopColor="#D6AD70" />
          <stop offset="68%" stopColor="#B8874F" />
          <stop offset="100%" stopColor="#76502F" />
        </linearGradient>

        <linearGradient
          id="cg-gold-rim"
          x1="60"
          y1="72"
          x2="244"
          y2="128"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F5DDA9" />
          <stop offset="45%" stopColor="#D6AD70" />
          <stop offset="100%" stopColor="#76502F" />
        </linearGradient>

        <linearGradient
          id="cg-bronze-shadow"
          x1="138"
          y1="136"
          x2="138"
          y2="176"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#D6AD70" />
          <stop offset="42%" stopColor="#B8874F" />
          <stop offset="100%" stopColor="#76502F" />
        </linearGradient>

        <radialGradient
          id="cg-gold-specular"
          cx="0.4"
          cy="0.32"
          r="0.58"
        >
          <stop offset="0%" stopColor="#F5DDA9" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#D6AD70" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#76502F" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="cg-spout-mouth" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#261736" />
          <stop offset="70%" stopColor="#4A301B" />
          <stop offset="100%" stopColor="#76502F" />
        </radialGradient>
      </defs>

      {/* Stepped antique-gold pedestal */}
      <g>
        <path
          d="M95 163 C103 157, 175 157, 183 163 L188 168 C189 170, 185 172, 178 172 H100 C93 172, 89 170, 90 168 Z"
          fill="url(#cg-bronze-shadow)"
          stroke="#76502F"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M122 158 C128 150, 130 144, 130 139 H148 C148 144, 150 150, 156 158 Z"
          fill="url(#cg-bronze-shadow)"
          stroke="#76502F"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <ellipse
          cx="139"
          cy="144"
          rx="14"
          ry="2.6"
          fill="#D6AD70"
          stroke="#76502F"
          strokeWidth="1"
        />
        <path
          d="M104 166 H174"
          stroke="#F5DDA9"
          strokeOpacity="0.4"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </g>

      {/* Distinct curved scroll handle */}
      <path
        d="M101 98 C75 84, 48 87, 42 106 C37 122, 54 134, 73 128 C82 125, 84 119, 82 114"
        stroke="url(#cg-gold-rim)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M99 97 C75 85, 51 88, 45 106 C41 119, 55 129, 71 126"
        stroke="#F5DDA9"
        strokeOpacity="0.65"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Rounded main body & traditional curved spout */}
      <path
        d="M80 112 C80 100, 99 95, 118 95 H162 C180 95, 193 102, 204 103 C219 103, 229 88, 236 74 C238 71, 243 72, 242 77 C233 104, 211 131, 182 138 C166 142, 152 142, 139 142 C108 142, 80 130, 80 112 Z"
        fill="url(#cg-gold-body)"
        stroke="#76502F"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Internal golden belly highlight (brightens subtly during Phase 2) */}
      <ellipse
        cx="134"
        cy="115"
        rx="44"
        ry="18"
        fill="url(#cg-gold-specular)"
        className="cg-lamp-body-sheen"
      />

      {/* Subtle engraved body seam & specular rim highlight */}
      <path
        d="M91 107 C109 101, 165 101, 186 107"
        stroke="#F5DDA9"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M95 126 C116 135, 162 136, 188 128 C208 121, 223 105, 233 87"
        stroke="#76502F"
        strokeOpacity="0.55"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M204 106 C217 104, 227 93, 235 78"
        stroke="#F5DDA9"
        strokeOpacity="0.6"
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Neck collar & ornamental lid */}
      <g>
        <ellipse
          cx="139"
          cy="95"
          rx="27"
          ry="4.2"
          fill="#B8874F"
          stroke="#76502F"
          strokeWidth="1.1"
        />
        <path
          d="M119 94 C122 83, 130 79, 139 79 C148 79, 156 83, 159 94 Z"
          fill="url(#cg-gold-body)"
          stroke="#76502F"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Finial tip */}
        <path
          d="M139 67 C142.5 72, 143 76, 139 79 C135 76, 135.5 72, 139 67 Z"
          fill="#F5DDA9"
          stroke="#76502F"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
      </g>

      {/* Recessed dark spout tip */}
      <ellipse
        cx="239"
        cy="74"
        rx="4"
        ry="2.6"
        transform="rotate(-28 239 74)"
        fill="url(#cg-spout-mouth)"
        stroke="#B8874F"
        strokeWidth="0.9"
      />
    </svg>
  );
}

