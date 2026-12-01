import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { pad2, SERIES } from "../config";

const C = SERIES.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Premium episode mark: large bold "EP 01", an elegant line that draws in,
// and a counter that rolls up to "01 / 100". Reused by every episode.
export const EpisodeNumber: React.FC<{ episode: number; delay?: number; size?: number }> = ({
  episode,
  delay = 0,
  size = 260,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 18, mass: 0.8 } });
  const line = interpolate(frame, [delay + 6, delay + 26], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const roll = Math.round(interpolate(frame, [delay + 8, delay + 30], [0, episode], clamp));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: size * 0.08,
          fontFamily: SERIES.font.ui,
          color: C.ink,
          opacity: Math.min(1, s * 1.4),
          translate: `0px ${(1 - s) * 40}px`,
          clipPath: `inset(0 0 ${(1 - s) * 100}% 0)`,
        }}
      >
        <span style={{ fontSize: size * 0.32, fontWeight: 700, letterSpacing: size * 0.02 }}>EP</span>
        <span style={{ fontSize: size, fontWeight: 900, letterSpacing: -size * 0.04, lineHeight: 0.9 }}>{pad2(episode)}</span>
      </div>
      <div style={{ width: 520, height: 4, backgroundColor: "rgba(28,28,30,0.1)", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ width: `${line * (episode / SERIES.totalEpisodes) * 100}%`, minWidth: line * 18, height: "100%", backgroundColor: C.accent }} />
      </div>
      <div style={{ fontFamily: SERIES.font.ui, fontSize: 36, fontWeight: 700, color: C.inkSoft, letterSpacing: 6, opacity: line }}>
        {pad2(roll)} <span style={{ color: "rgba(28,28,30,0.35)" }}>/ {SERIES.totalEpisodes}</span>
      </div>
    </div>
  );
};
