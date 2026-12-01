import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { parseCaption, type Caption } from "../Subtitles";
import { paper } from "./fonts";

// Marathi captions for the paper-desk look: bold black Mukta on a white
// torn-paper strip; the word being spoken turns turquoise; *keywords* stay
// turquoise. Word times inside a line are estimated from word length
// (line start/end come from the transcript).
const words = (c: Caption) => {
  const ws = parseCaption(c.text).flatMap((w) =>
    w.text.split(" ").map((t) => ({ text: t, highlighted: w.highlighted })),
  );
  const weight = ws.map((w) => Math.max(2, [...w.text].length));
  const total = weight.reduce((a, b) => a + b, 0);
  let t = c.startMs;
  return ws.map((w, i) => {
    const d = ((c.endMs - c.startMs) * weight[i]) / total;
    const out = { ...w, s: t, e: t + d };
    t += d;
    return out;
  });
};

export const MarathiCaptions: React.FC<{
  captions: Caption[];
  centerY: number;
  maxWidth?: number;
  fontSize?: number;
}> = ({ captions, centerY, maxWidth = 940, fontSize = 58 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const c = captions.find((x) => ms >= x.startMs && ms < x.endMs);
  if (!c) return null;
  const start = (c.startMs / 1000) * fps;
  const end = (c.endMs / 1000) * fps;
  const s = spring({ frame: frame - start, fps, config: { damping: 16 } });
  const out = interpolate(frame, [end - 4, end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 540 - maxWidth / 2,
          width: maxWidth,
          top: centerY,
          translate: `0px calc(-50% + ${(1 - s) * 24}px)`,
          display: "flex",
          justifyContent: "center",
          opacity: Math.min(s * 1.5, out),
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            columnGap: fontSize * 0.34,
            padding: "12px 30px 16px",
            backgroundColor: "rgba(255,255,255,0.94)",
            borderRadius: 10,
            boxShadow: "0 14px 30px rgba(0,0,0,0.18)",
            rotate: "-1deg",
            fontFamily: paper.marathi,
            fontWeight: 800,
            fontSize,
            lineHeight: 1.3,
          }}
        >
          {words(c).map((w, i) => {
            const active = ms >= w.s && ms < w.e;
            return (
              <span
                key={`${w.text}-${i}`}
                style={{
                  display: "inline-block",
                  color: active || w.highlighted ? paper.tealDeep : paper.ink,
                  scale: active ? "1.04" : "1",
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
