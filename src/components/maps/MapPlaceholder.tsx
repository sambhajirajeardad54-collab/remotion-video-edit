import { useCurrentFrame } from "remotion";
import { progress } from "../motion";
import { theme } from "../theme";
import { SourceReference } from "../history/SourceReference";
import type { Provenance } from "../history/types";

// Map slot used until boundary data is approved. It deliberately draws NO
// outline of India or Maharashtra: a hand-drawn or approximate boundary
// would be inaccurate. Only a graticule, a compass and a clear label.
export const MapPlaceholder: React.FC<
  Provenance & {
    width: number;
    height: number;
    title: string;
    delay?: number;
  }
> = ({ width, height, title, delay = 0, ...provenance }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, delay, 24);
  const sweep = (frame * 1.5) % 360;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
        opacity: p,
        scale: `${0.94 + 0.06 * p}`,
      }}
    >
      <div
        style={{
          position: "relative",
          width,
          height,
          overflow: "hidden",
          borderRadius: 10,
          border: `2px solid rgba(250,204,21,0.55)`,
          background:
            "radial-gradient(circle at 50% 50%, rgba(36,71,127,0.55) 0%, rgba(7,13,28,0.95) 75%)",
          boxShadow: "0 30px 70px rgba(0,0,0,0.6)",
        }}
      >
        <svg width={width} height={height} style={{ position: "absolute" }}>
          {Array.from({ length: 9 }, (_, i) => (
            <line
              key={`v${i}`}
              x1={(width / 8) * i}
              x2={(width / 8) * i}
              y1={0}
              y2={height}
              stroke="rgba(250,204,21,0.12)"
              strokeDasharray="4 8"
            />
          ))}
          {Array.from({ length: 7 }, (_, i) => (
            <line
              key={`h${i}`}
              y1={(height / 6) * i}
              y2={(height / 6) * i}
              x1={0}
              x2={width}
              stroke="rgba(250,204,21,0.12)"
              strokeDasharray="4 8"
            />
          ))}
          {/* Radar sweep: signals "data pending" without inventing shapes. */}
          <g transform={`translate(${width / 2} ${height / 2})`}>
            <circle r={height * 0.32} fill="none" stroke="rgba(250,204,21,0.25)" />
            <circle r={height * 0.18} fill="none" stroke="rgba(250,204,21,0.18)" />
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={-height * 0.32}
              stroke={theme.accent}
              strokeWidth={2}
              opacity={0.6}
              transform={`rotate(${sweep})`}
            />
          </g>
          {/* Compass. */}
          <g transform={`translate(${width - 70} 70)`}>
            <circle r={34} fill="rgba(4,7,15,0.7)" stroke={theme.accent} />
            <path d="M0 -26 L7 0 L0 26 L-7 0 Z" fill={theme.accent} />
            <text
              y={-40}
              textAnchor="middle"
              fill={theme.accent}
              fontSize={20}
              fontFamily="Mukta"
              fontWeight={700}
            >
              N
            </text>
          </g>
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            fontFamily: theme.fontFamily,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: theme.headlineFontFamily,
              fontSize: 44,
              fontWeight: 800,
              color: theme.text,
            }}
          >
            {title}
          </div>
          <div style={{ fontSize: 26, fontWeight: 600, color: theme.textMuted }}>
            नकाशा — डेटा मान्यतेसाठी प्रलंबित
          </div>
        </div>
      </div>
      <SourceReference {...provenance} fontSize={18} />
    </div>
  );
};
