import { AbsoluteFill, useCurrentFrame } from "remotion";

// Dark archival backdrop for the 16:9 documentary: deep navy with a warm
// sepia glow, faint paper grain, map-like grid and a slow camera drift.
// Purely decorative (no historical content).
export const DocBackground: React.FC<{ glowX?: number; glowY?: number }> = ({
  glowX = 30,
  glowY = 35,
}) => {
  const frame = useCurrentFrame();
  const drift = frame * 0.12;
  return (
    <AbsoluteFill style={{ backgroundColor: "#05080f", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at ${glowX}% ${glowY}%, rgba(180,130,60,0.28) 0%, rgba(19,38,74,0.55) 38%, rgba(4,7,15,1) 85%)`,
        }}
      />
      {/* Faint grid, drifting slowly. */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(250,204,21,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(250,204,21,0.05) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
          backgroundPosition: `${-drift}px ${-drift * 0.5}px`,
        }}
      />
      {/* Paper grain. */}
      <svg
        width="100%"
        height="100%"
        style={{ position: "absolute", inset: 0, opacity: 0.09 }}
      >
        <filter id="doc-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            seed={Math.floor(frame / 2) % 8}
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#doc-grain)" />
      </svg>
      {/* Vignette. */}
      <AbsoluteFill
        style={{ boxShadow: "inset 0 0 260px 60px rgba(0,0,0,0.85)" }}
      />
    </AbsoluteFill>
  );
};
