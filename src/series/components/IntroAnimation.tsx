import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { SERIES } from "../config";
import { EpisodeNumber } from "./EpisodeNumber";
import { SeriesBackground } from "./MotionGraphics";

const C = SERIES.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// 2.5 s opening: SAM XPLAINS → Presents → EP 01 · 01/100, then a zoom-blur
// hand-off into the content. Same for every episode.
export const IntroAnimation: React.FC<{ episode: number; title: string }> = ({ episode, title }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const brand = interpolate(frame, [0, 12], [0, 1], clamp);
  const track = interpolate(frame, [0, 22], [18, 10], clamp);
  const presents = interpolate(frame, [10, 20], [0, 1], clamp);
  const ttl = interpolate(frame, [36, 48], [0, 1], clamp);
  const exit = interpolate(frame, [durationInFrames - 9, durationInFrames], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <SeriesBackground />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          scale: `${1 + exit * 0.35}`,
          opacity: 1 - exit,
          filter: exit > 0 ? `blur(${exit * 14}px)` : undefined,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34, translate: "0px -60px" }}>
          <div style={{ fontFamily: SERIES.font.ui, fontWeight: 900, fontSize: 64, letterSpacing: track, color: C.ink, opacity: brand }}>
            {SERIES.brand}
          </div>
          <div style={{ fontFamily: SERIES.font.ui, fontWeight: 600, fontSize: 30, letterSpacing: 12, color: C.inkSoft, opacity: presents, textTransform: "uppercase" }}>
            Presents
          </div>
          <div style={{ height: 30 }} />
          <EpisodeNumber episode={episode} delay={16} />
          <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 800, fontSize: 56, color: C.ink, opacity: ttl, translate: `0px ${(1 - ttl) * 16}px` }}>
            {title}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
