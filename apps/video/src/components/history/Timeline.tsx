import { useCurrentFrame } from "remotion";
import "../fonts";
import { EASE_OUT, progress } from "../motion";
import { theme } from "../theme";
import { SourceReference } from "./SourceReference";
import type { Provenance } from "./types";

export type TimelineEvent = {
  date: string; // e.g. "1848" — or "____" while not yet verified
  label: string;
};

// Horizontal documentary timeline: a gold line draws across, then each
// event drops in with its date (serif) and label.
export const Timeline: React.FC<
  Provenance & {
    events: TimelineEvent[];
    width: number;
    delay?: number;
    stagger?: number;
  }
> = ({ events, width, delay = 0, stagger = 10, ...provenance }) => {
  const frame = useCurrentFrame();
  const line = progress(frame, delay, 30, EASE_OUT);
  const step = width / events.length;
  return (
    <div style={{ position: "relative", width, height: 330 }}>
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 0,
          height: 4,
          width: width * line,
          background: `linear-gradient(90deg, ${theme.accent}, rgba(250,204,21,0.25))`,
          boxShadow: "0 0 18px rgba(250,204,21,0.5)",
        }}
      />
      {events.map((e, i) => {
        const p = progress(frame, delay + 12 + i * stagger, 18, EASE_OUT);
        const x = step * i + step / 2;
        const up = i % 2 === 0;
        return (
          <div
            key={`${e.label}-${i}`}
            style={{
              position: "absolute",
              left: x,
              top: 0,
              height: 300,
              translate: "-50% 0px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: up ? "flex-start" : "flex-end",
              opacity: p,
            }}
          >
            <div
              style={{
                order: up ? 0 : 2,
                fontFamily: theme.headlineFontFamily,
                fontSize: 52,
                fontWeight: 800,
                color: theme.accent,
                translate: `0px ${(1 - p) * (up ? -20 : 20)}px`,
                height: 120,
                display: "flex",
                alignItems: up ? "flex-end" : "flex-start",
              }}
            >
              {e.date}
            </div>
            <div
              style={{
                order: 1,
                width: 26,
                height: 26,
                margin: "7px 0",
                borderRadius: "50%",
                backgroundColor: "#05080f",
                border: `5px solid ${theme.accent}`,
                scale: `${p}`,
              }}
            />
            <div
              style={{
                order: up ? 2 : 0,
                height: 120,
                display: "flex",
                alignItems: up ? "flex-start" : "flex-end",
                fontFamily: theme.fontFamily,
                fontSize: 30,
                fontWeight: 700,
                color: theme.text,
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              {e.label}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, bottom: -24 }}>
        <SourceReference {...provenance} fontSize={18} />
      </div>
    </div>
  );
};
