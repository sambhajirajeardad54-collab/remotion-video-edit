import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { pad2, SERIES } from "../config";
import { SeriesBackground } from "./MotionGraphics";

const C = SERIES.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Reusable end card: SAM XPLAINS · EPISODE nn COMPLETE · Follow for Episode nn+1.
export const EpisodeOutro: React.FC<{ episode: number }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = interpolate(frame, [0, 12], [0, 1], clamp);
  const check = interpolate(frame, [14, 30], [0, 1], clamp);
  const next = spring({ frame: frame - 34, fps, config: { damping: 15 } });
  const isLast = episode >= SERIES.totalEpisodes;
  return (
    <AbsoluteFill>
      <SeriesBackground />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: enter, scale: `${0.96 + 0.04 * enter}` }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30, translate: "0px -80px" }}>
          <div style={{ fontFamily: SERIES.font.ui, fontWeight: 900, fontSize: 70, letterSpacing: 10, color: C.ink }}>{SERIES.brand}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            <svg width={64} height={64} viewBox="0 0 64 64">
              <circle cx={32} cy={32} r={29} fill={C.accent} />
              <path d="M18 33 L28 43 L47 22" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
            </svg>
            <div style={{ fontFamily: SERIES.font.ui, fontWeight: 800, fontSize: 46, color: C.ink, letterSpacing: 2 }}>
              EPISODE {pad2(episode)} COMPLETE
            </div>
          </div>
          <div
            style={{
              marginTop: 30,
              padding: "22px 46px",
              borderRadius: 999,
              backgroundColor: C.ink,
              color: "#fff",
              fontFamily: SERIES.font.ui,
              fontWeight: 800,
              fontSize: 40,
              scale: `${next}`,
              boxShadow: SERIES.shadow,
            }}
          >
            {isLast ? "Thank you for watching" : `Follow for Episode ${pad2(episode + 1)}`}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
