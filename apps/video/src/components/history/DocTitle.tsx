import { useCurrentFrame } from "remotion";
import "../fonts";
import { EASE_OUT, exitProgress, progress } from "../motion";
import { theme } from "../theme";

// Documentary heading: small kicker, serif headline (Noto Serif Devanagari)
// revealed word by word, and a gold rule that draws in.
// Keywords in *asterisks* are gold.
export const DocTitle: React.FC<{
  kicker?: string;
  text: string;
  fontSize?: number;
  align?: "left" | "center";
  delay?: number;
  exitAt?: number; // frame within the sequence, 0 = no exit
}> = ({ kicker, text, fontSize = 96, align = "left", delay = 0, exitAt = 0 }) => {
  const frame = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  let gold = false;
  const exit = exitProgress(frame, exitAt, 12);
  const rule = progress(frame, delay + 4, 24);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: align === "left" ? "flex-start" : "center",
        gap: 18,
        opacity: exit,
        translate: `0px ${(1 - exit) * -20}px`,
      }}
    >
      {kicker ? (
        <div
          style={{
            fontFamily: theme.fontFamily,
            fontSize: fontSize * 0.36,
            fontWeight: 700,
            // No letter-spacing: it breaks Devanagari conjuncts apart.
            color: theme.accent,
            opacity: progress(frame, delay, 14),
          }}
        >
          {kicker}
        </div>
      ) : null}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: align === "left" ? "flex-start" : "center",
          columnGap: fontSize * 0.26,
          fontFamily: theme.headlineFontFamily,
          fontSize,
          fontWeight: 800,
          lineHeight: 1.3,
          color: theme.text,
          textShadow: "0 6px 30px rgba(0,0,0,0.7)",
        }}
      >
        {words.map((raw, i) => {
          if (raw.startsWith("*")) gold = true;
          const isGold = gold;
          if (raw.endsWith("*")) gold = false;
          const p = progress(frame, delay + 6 + i * 4, 18, EASE_OUT);
          return (
            <span
              key={`${raw}-${i}`}
              style={{
                display: "inline-block",
                color: isGold ? theme.accent : theme.text,
                opacity: p,
                translate: `0px ${(1 - p) * 40}px`,
                filter: `blur(${(1 - p) * 8}px)`,
              }}
            >
              {raw.replace(/\*/g, "")}
            </span>
          );
        })}
      </div>
      <div
        style={{
          height: 4,
          width: 260 * rule,
          borderRadius: 2,
          background: `linear-gradient(90deg, ${theme.accent}, rgba(250,204,21,0))`,
        }}
      />
    </div>
  );
};
