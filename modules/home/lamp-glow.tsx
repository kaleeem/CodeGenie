export function LampGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none"
    >
      {/* 1. Ambient radial purple glow anchored tightly behind the lamp */}
      <div
        className="cg-lamp-glow-ambient absolute left-1/2 top-[52%] h-[160%] w-[165%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.36) 0%, rgba(109, 40, 217, 0.16) 40%, rgba(76, 29, 149, 0.04) 64%, transparent 76%)",
        }}
      />

      {/* 1b. Tighter inner violet aura hugging the lamp vessel and collar */}
      <div
        className="cg-lamp-glow-ambient absolute left-1/2 top-[55%] h-[108%] w-[114%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(168, 85, 247, 0.24) 0%, rgba(124, 58, 237, 0.08) 54%, transparent 76%)",
        }}
      />

      {/* 2. Warmer golden highlight around the antique-gold body */}
      <div
        className="cg-lamp-glow-gold absolute left-[48%] top-[62%] h-[76%] w-[84%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(245, 221, 169, 0.3) 0%, rgba(214, 173, 112, 0.16) 46%, transparent 74%)",
        }}
      />

      {/* 3. Concentrated purple glow near the spout opening */}
      <div
        className="cg-lamp-glow-spout absolute left-[85%] top-[41%] h-[56%] w-[42%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl"
        style={{
          background:
            "radial-gradient(circle, rgba(216, 180, 254, 0.68) 0%, rgba(168, 85, 247, 0.38) 38%, rgba(124, 58, 237, 0.1) 66%, transparent 80%)",
        }}
      />

      {/* 4. Grounded reflection underneath the lamp pedestal */}
      <div
        className="cg-lamp-reflection absolute -bottom-[4%] left-1/2 h-[15%] w-[68%] -translate-x-1/2 rounded-full blur-md"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(214, 173, 112, 0.24) 0%, rgba(139, 92, 246, 0.16) 48%, transparent 78%)",
        }}
      />
    </div>
  );
}

