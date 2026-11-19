import { interpolate, useCurrentFrame } from "remotion";
import "../../components/polity/fonts"; // Montserrat + Mukta
import { SERIES } from "../config";

const C = SERIES.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// "*keyword* plain *two words*" → words with emphasis flags.
export const tokens = (text: string) => {
  let on = false;
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const opens = raw.startsWith("*");
      if (opens) on = true;
      const w = { text: raw.replace(/\*/g, ""), key: on };
      if (raw.replace(/[.,!?।]+$/, "").endsWith("*")) on = false;
      return w;
    })
    .filter((w) => w.text);
};

// Reference-style kinetic line: words appear one after another as they are
// spoken (soft rise + unblur); emphasised words are heavier and in the series
// accent. Word times are spread over [0, span] by word length.
export const KineticLine: React.FC<{
  text: string;
  span: number; // frames over which the words appear
  fontSize?: number;
  width?: number;
  align?: "center" | "left";
  exitAt?: number; // frame to fade out (relative), 0 = none
  color?: string;
}> = ({ text, span, fontSize = 56, width = 960, align = "center", exitAt = 0, color = C.ink }) => {
  const frame = useCurrentFrame();
  const ws = tokens(text);
  const weights = ws.map((w) => Math.max(2, [...w.text].length));
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const out = exitAt > 0 ? interpolate(frame, [exitAt, exitAt + 6], [1, 0], clamp) : 1;
  return (
    <div
      style={{
        width,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: fontSize * 0.28,
        rowGap: fontSize * 0.05,
        fontFamily: SERIES.font.marathi,
        fontSize,
        lineHeight: 1.3,
        opacity: out,
      }}
    >
      {ws.map((w, i) => {
        const start = (acc / total) * span * 0.92;
        acc += weights[i];
        const p = interpolate(frame, [start - 2, start + 6], [0, 1], clamp);
        return (
          <span
            key={`${w.text}-${i}`}
            style={{
              display: "inline-block",
              fontWeight: w.key ? 800 : 500,
              color: w.key ? C.accent : color,
              opacity: p,
              translate: `0px ${(1 - p) * 14}px`,
              filter: p < 1 ? `blur(${(1 - p) * 5}px)` : undefined,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

// Big headline for graphics (bold charcoal, accent keywords), appears as one.
export const Headline: React.FC<{ text: string; size?: number; delay?: number; align?: "center" | "left" }> = ({
  text,
  size = 76,
  delay = 0,
  align = "center",
}) => {
  const frame = useCurrentFrame();
  const ws = tokens(text);
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.26,
        fontFamily: SERIES.font.marathi,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1.15,
      }}
    >
      {ws.map((w, i) => {
        const p = interpolate(frame, [delay + i * 3, delay + i * 3 + 10], [0, 1], clamp);
        return (
          <span
            key={`${w.text}-${i}`}
            style={{
              display: "inline-block",
              color: w.key ? C.accent : C.ink,
              fontFamily: w.key ? SERIES.font.hand : undefined,
              fontWeight: w.key ? 700 : 800,
              fontSize: w.key ? size * 1.08 : size,
              opacity: p,
              translate: `0px ${(1 - p) * 26}px`,
              filter: p < 1 ? `blur(${(1 - p) * 6}px)` : undefined,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
