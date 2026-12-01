import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import "../fonts";
import type { Caption } from "../Subtitles";
import { parseCaption } from "../Subtitles";
import { progress } from "../motion";
import { theme } from "../theme";

// Karaoke-style Marathi subtitles for the 16:9 documentary.
//
// The whole caption line is shown; the word being spoken lights up gold,
// spoken words are white, upcoming words are dimmed. *Keywords* stay gold.
//
// Word timing: if `words` timings are given they are used exactly. Otherwise
// each word's time is ESTIMATED by spreading the caption over its words in
// proportion to their length (the caption start/end come from the
// transcript). Replace with forced-aligned word timings for final export.
export type TimedWord = { text: string; startMs: number; endMs: number };

const estimateWords = (caption: Caption) => {
  const words = parseCaption(caption.text).flatMap((w) =>
    w.text.split(" ").map((t) => ({ text: t, highlighted: w.highlighted })),
  );
  const weights = words.map((w) => Math.max(2, [...w.text].length));
  const total = weights.reduce((a, b) => a + b, 0);
  const span = caption.endMs - caption.startMs;
  let t = caption.startMs;
  return words.map((w, i) => {
    const d = (weights[i] / total) * span;
    const out = { ...w, startMs: t, endMs: t + d };
    t += d;
    return out;
  });
};

export const WordSubtitles: React.FC<{
  captions: Caption[];
  centerX: number;
  bottom: number; // distance of the subtitle box from the bottom edge
  maxWidth: number;
  fontSize?: number;
}> = ({ captions, centerX, bottom, maxWidth, fontSize = 50 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = (frame / fps) * 1000;
  const caption = captions.find((c) => nowMs >= c.startMs && nowMs < c.endMs);
  if (!caption) return null;

  const startFrame = (caption.startMs / 1000) * fps;
  const endFrame = (caption.endMs / 1000) * fps;
  const enter = progress(frame, startFrame, 6);
  const exit = 1 - progress(frame, endFrame - 4, 4);
  const words = estimateWords(caption);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: centerX - maxWidth / 2,
          width: maxWidth,
          bottom,
          display: "flex",
          justifyContent: "center",
          opacity: Math.min(enter, exit),
          translate: `0px ${(1 - enter) * 12}px`,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            columnGap: fontSize * 0.26,
            padding: "10px 30px 14px",
            borderRadius: 14,
            backgroundColor: "rgba(4,7,15,0.72)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
            fontFamily: theme.fontFamily,
            fontSize,
            fontWeight: 700,
            lineHeight: 1.35,
          }}
        >
          {words.map((w, i) => {
            const active = nowMs >= w.startMs && nowMs < w.endMs;
            const spoken = nowMs >= w.endMs;
            const color =
              active || w.highlighted
                ? theme.accent
                : spoken
                  ? theme.text
                  : "rgba(255,255,255,0.55)";
            return (
              <span
                key={`${w.text}-${i}`}
                style={{
                  display: "inline-block",
                  color,
                  scale: active ? "1.06" : "1",
                  textShadow: active
                    ? "0 0 18px rgba(250,204,21,0.55)"
                    : "0 2px 6px rgba(0,0,0,0.8)",
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
