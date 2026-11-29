import { Video } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { assertNotReference } from "../../workflow/media";
import { Icon, IconName } from "./PaperIcons";
import { ease, outro, paper, pop } from "./paperTheme";

// Building blocks of the "paper" reel style (light grid, pop-in cards).
// Every element takes `dur` (its Sequence length) so it can animate out.

// ---------------------------------------------------------------- background
export const GridBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = (frame * 0.25) % 60;
  return (
    <AbsoluteFill style={{ backgroundColor: paper.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${paper.grid} 2px, transparent 2px), linear-gradient(90deg, ${paper.grid} 2px, transparent 2px)`,
          backgroundSize: "60px 60px",
          backgroundPosition: `0 ${drift}px`,
        }}
      />
      {/* Soft grey clouds, like the reference's lit paper. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 60% 35% at 20% 30%, rgba(255,255,255,0.75), transparent 70%), radial-gradient(ellipse 55% 30% at 85% 75%, rgba(255,255,255,0.6), transparent 70%), radial-gradient(ellipse 80% 60% at 50% 110%, rgba(120,130,130,0.18), transparent 70%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------- presenter
export const PaperPresenter: React.FC<{
  src: string; // public path of the raw recording
  diameter: number;
  centerX: number;
  centerY: number;
  sourceWidth: number;
  sourceHeight: number;
  faceX: number;
  faceY: number;
  faceAt?: number;
  fill?: number;
}> = ({
  src,
  diameter,
  centerX,
  centerY,
  sourceWidth,
  sourceHeight,
  faceX,
  faceY,
  faceAt = 0.46,
  fill = 1.06,
}) => {
  assertNotReference(src, "PaperPresenter");
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = pop(frame, fps, 0);
  const scale = Math.max(diameter / sourceWidth, diameter / sourceHeight) * fill;
  const boxW = sourceWidth * scale;
  const boxH = sourceHeight * scale;
  const left = Math.min(0, Math.max(diameter - boxW, diameter / 2 - faceX * boxW));
  const top = Math.min(0, Math.max(diameter - boxH, faceAt * diameter - faceY * boxH));
  const ring = 26;
  const outer = diameter + ring * 2;
  const spin = frame * 0.35;
  const breathe = 1 + Math.sin(frame / 22) * 0.006;

  return (
    <div
      style={{
        position: "absolute",
        left: centerX - outer / 2,
        top: centerY - outer / 2,
        width: outer,
        height: outer,
        scale: `${enter * breathe}`,
      }}
    >
      {/* Teal glow */}
      <div
        style={{
          position: "absolute",
          inset: -34,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(22,184,168,0.45) 55%, rgba(22,184,168,0) 72%)",
        }}
      />
      {/* Yellow arc (bottom-right), slowly turning */}
      <svg
        width={outer + 40}
        height={outer + 40}
        style={{ position: "absolute", left: -20, top: -20, rotate: `${spin}deg` }}
      >
        <circle
          cx={(outer + 40) / 2}
          cy={(outer + 40) / 2}
          r={outer / 2 + 8}
          fill="none"
          stroke={paper.yellow}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={`${Math.PI * (outer + 16) * 0.32} ${Math.PI * (outer + 16)}`}
          transform={`rotate(10 ${(outer + 40) / 2} ${(outer + 40) / 2})`}
        />
      </svg>
      {/* Teal ring with white dots */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: paper.teal,
          boxShadow: "0 20px 50px rgba(10,60,60,0.35)",
        }}
      />
      <svg
        width={outer}
        height={outer}
        style={{ position: "absolute", left: 0, top: 0, rotate: `${-spin * 0.6}deg` }}
      >
        <circle
          cx={outer / 2}
          cy={outer / 2}
          r={outer / 2 - ring / 2}
          fill="none"
          stroke="white"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray="0.1 16"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: ring,
          top: ring,
          width: diameter,
          height: diameter,
          borderRadius: "50%",
          overflow: "hidden",
          clipPath: "circle(50% at 50% 50%)",
          boxShadow: "inset 0 0 0 4px rgba(255,255,255,0.9)",
          background: "#ddd",
        }}
      >
        <div style={{ position: "absolute", left, top, width: boxW, height: boxH }}>
          <Video
            name="Presenter (raw recording)"
            src={staticFile(src)}
            muted
            objectFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ captions
export type PaperCaption = { text: string; from: number; to: number }; // frames

// White pill caption; words in *asterisks* turn teal. Pops on each new line.
export const PaperCaptions: React.FC<{ captions: PaperCaption[]; y: number }> = ({
  captions,
  y,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = captions.find((x) => frame >= x.from && frame < x.to);
  if (!c) return null;
  const local = frame - c.from;
  const p = pop(local, fps, 0);
  const words = splitHighlight(c.text);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: 900,
          padding: "12px 30px 8px",
          background: "white",
          borderRadius: 14,
          boxShadow: paper.shadow,
          fontFamily: paper.font,
          fontWeight: 800,
          fontSize: 50,
          lineHeight: 1.25,
          color: paper.ink,
          textAlign: "center",
          scale: `${0.8 + 0.2 * p}`,
          opacity: Math.min(1, local / 3),
          translate: `0 ${(1 - p) * 20}px`,
        }}
      >
        {words.map((w, i) => (
          <span key={i} style={{ color: w.hi ? paper.teal : undefined }}>
            {w.text}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </div>
    </div>
  );
};

export const splitHighlight = (text: string) => {
  let on = false;
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const open = raw.startsWith("*");
      if (open) on = true;
      const hi = on;
      if (raw.endsWith("*")) on = false;
      return { text: raw.replace(/\*/g, ""), hi };
    });
};

// ----------------------------------------------------------------- headline
// Black heavy title with a teal hand-written accent line underneath.
export const Headline: React.FC<{
  dur: number;
  title: string;
  accent?: string;
  accentFont?: "hand" | "script";
  size?: number;
  top?: number;
  ghost?: string; // giant faded word behind, like "POLITY" in the reference
  strikeAt?: number; // frame at which a red line crosses out the title
}> = ({ dur, title, accent, accentFont = "hand", size = 120, top = 200, ghost, strikeAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0);
  const a = pop(frame, fps, 7);
  const out = outro(frame, dur);
  const reveal = ease(frame, [6, 22]);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      {ghost ? (
        <div
          style={{
            position: "absolute",
            top: top - 40,
            left: 0,
            whiteSpace: "nowrap",
            fontFamily: paper.font,
            fontWeight: 800,
            fontSize: 300,
            color: "rgba(0,0,0,0.06)",
            translate: `${-frame * 3}px 0`,
          }}
        >
          {`${ghost} ${ghost} ${ghost}`}
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          top,
          left: 60,
          right: 60,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: paper.font,
            fontWeight: 800,
            fontSize: size,
            lineHeight: 1.05,
            color: paper.ink,
            scale: `${p}`,
            letterSpacing: -1,
            position: "relative",
            display: "inline-block",
          }}
        >
          {title}
          {strikeAt !== undefined ? (
            <div
              style={{
                position: "absolute",
                left: -10,
                top: "48%",
                height: size * 0.1,
                width: `${ease(frame, [strikeAt, strikeAt + 8]) * 104}%`,
                background: paper.red,
                borderRadius: 8,
                rotate: "-4deg",
              }}
            />
          ) : null}
        </div>
        {accent ? (
          <div
            style={{
              marginTop: accentFont === "script" ? -size * 0.25 : 4,
              fontFamily: accentFont === "script" ? paper.script : paper.hand,
              fontWeight: accentFont === "script" ? 400 : 700,
              fontSize: accentFont === "script" ? size * 0.85 : size * 0.62,
              color: paper.teal,
              scale: `${a}`,
              clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
            }}
          >
            {accent}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- pinned cards
export type CardSpec = {
  icon: IconName;
  title: string;
  sub?: string;
  tilt?: number;
  tone?: "white" | "cream" | "black";
};

const Pin: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: -14,
      left: "50%",
      marginLeft: -14,
      width: 28,
      height: 28,
      borderRadius: "50%",
      background: "radial-gradient(circle at 35% 30%, #ff8a8a, #d62020 60%, #8e0e0e)",
      boxShadow: "0 6px 8px rgba(0,0,0,0.35)",
    }}
  />
);

export const PinnedCard: React.FC<CardSpec & { width?: number; appear: number }> = ({
  icon,
  title,
  sub,
  tilt = 0,
  tone = "white",
  width = 820,
  appear,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, appear);
  if (frame < appear) return <div style={{ height: 0 }} />;
  const dark = tone === "black";
  return (
    <div
      style={{
        position: "relative",
        width,
        display: "flex",
        alignItems: "center",
        gap: 30,
        padding: "26px 34px",
        background: dark ? paper.ink : tone === "cream" ? paper.cream : paper.card,
        borderRadius: 10,
        boxShadow: paper.shadow,
        rotate: `${tilt + (1 - p) * -12}deg`,
        scale: `${p}`,
        transformOrigin: "50% 0%",
      }}
    >
      <Pin />
      <div
        style={{
          flex: "0 0 auto",
          width: 112,
          height: 112,
          borderRadius: 22,
          background: dark ? "rgba(255,255,255,0.08)" : "rgba(22,184,168,0.12)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon name={icon} size={84} color={paper.teal} />
      </div>
      <div style={{ fontFamily: paper.font, textAlign: "left" }}>
        <div
          style={{
            fontWeight: 800,
            fontSize: 58,
            lineHeight: 1.1,
            color: dark ? "white" : paper.ink,
          }}
        >
          {title}
        </div>
        {sub ? (
          <div
            style={{
              fontWeight: 600,
              fontSize: 36,
              lineHeight: 1.2,
              marginTop: 6,
              color: dark ? "rgba(255,255,255,0.75)" : paper.inkSoft,
            }}
          >
            {sub}
          </div>
        ) : null}
      </div>
    </div>
  );
};

// A stack of pinned cards that pop in one after another.
export const CardStack: React.FC<{
  dur: number;
  heading?: string;
  cards: CardSpec[];
  stagger?: number;
  top?: number;
}> = ({ dur, heading, cards, stagger = 12, top = 180 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = outro(frame, dur);
  const h = pop(frame, fps, 0);
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", paddingTop: top }}>
      {heading ? <TapeLabel text={heading} scale={h} /> : null}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 64,
          marginTop: heading ? 40 : 0,
        }}
      >
        {cards.map((c, i) => (
          <PinnedCard key={i} {...c} appear={(heading ? 6 : 0) + i * stagger} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// Torn-paper style label (like "७-८ महिने" in the reference).
export const TapeLabel: React.FC<{ text: string; scale?: number; strike?: number }> = ({
  text,
  scale = 1,
  strike = 0,
}) => (
  <div
    style={{
      position: "relative",
      padding: "10px 34px 4px",
      background: "white",
      boxShadow: paper.shadow,
      fontFamily: paper.font,
      fontWeight: 800,
      fontSize: 64,
      color: paper.ink,
      scale: `${scale}`,
      rotate: "-1.5deg",
      clipPath:
        "polygon(0% 6%, 4% 0%, 12% 5%, 22% 0%, 35% 4%, 48% 0%, 60% 5%, 74% 0%, 86% 4%, 96% 0%, 100% 7%, 99% 92%, 94% 100%, 82% 95%, 70% 100%, 56% 96%, 42% 100%, 30% 95%, 17% 100%, 6% 96%, 0% 100%)",
    }}
  >
    {text}
    {strike > 0 ? (
      <div
        style={{
          position: "absolute",
          left: 20,
          top: "52%",
          height: 8,
          width: `calc(${strike * 100}% - 40px)`,
          background: paper.red,
          borderRadius: 4,
        }}
      />
    ) : null}
  </div>
);

// ---------------------------------------------------------- big number box
export const NumberBox: React.FC<{
  dur: number;
  label?: string; // small heading above
  value: string; // e.g. "14"
  caption: string; // black text below
  accent?: string; // teal hand-written word next to caption
  top?: number;
}> = ({ dur, label, value, caption, accent, top = 220 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 3);
  const l = pop(frame, fps, 0);
  const c = pop(frame, fps, 10);
  const out = outro(frame, dur);
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", paddingTop: top }}>
      {label ? <TapeLabel text={label} scale={l} /> : null}
      <div
        style={{
          marginTop: 40,
          width: 380,
          height: 380,
          borderRadius: 26,
          background: paper.ink,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 30px 60px rgba(0,0,0,0.35)",
          scale: `${p}`,
          rotate: `${(1 - p) * 20}deg`,
        }}
      >
        <span
          style={{
            fontFamily: paper.font,
            fontWeight: 800,
            fontSize: value.length > 2 ? 170 : 240,
            color: paper.teal,
            lineHeight: 1,
            marginTop: 30,
          }}
        >
          {value}
        </span>
      </div>
      <div
        style={{
          marginTop: 30,
          fontFamily: paper.font,
          fontWeight: 800,
          fontSize: 76,
          color: paper.ink,
          scale: `${c}`,
          textAlign: "center",
        }}
      >
        {caption}{" "}
        {accent ? (
          <span style={{ fontFamily: paper.hand, color: paper.teal }}>{accent}</span>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------- two-way compare
export const VersusCards: React.FC<{
  dur: number;
  heading?: string;
  left: CardSpec;
  right: CardSpec;
  mid?: string;
  top?: number;
}> = ({ dur, heading, left, right, mid = "vs", top = 200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = outro(frame, dur);
  const m = pop(frame, fps, 14);
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", paddingTop: top }}>
      {heading ? <TapeLabel text={heading} scale={pop(frame, fps, 0)} /> : null}
      <div style={{ marginTop: heading ? 44 : 0 }}>
        <PinnedCard {...left} appear={4} width={800} />
      </div>
      <div
        style={{
          margin: "18px 0",
          fontFamily: paper.hand,
          fontWeight: 700,
          fontSize: 76,
          color: paper.teal,
          scale: `${m}`,
        }}
      >
        {mid}
      </div>
      <PinnedCard {...right} appear={20} width={800} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ checklist
export const Checklist: React.FC<{
  dur: number;
  title: string;
  items: string[];
  stagger?: number;
  at?: number[]; // exact appear frame per item (overrides stagger)
  top?: number;
}> = ({ dur, title, items, stagger = 14, at: ats, top = 200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0);
  const out = outro(frame, dur);
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", paddingTop: top }}>
      <div
        style={{
          width: 860,
          padding: "40px 50px",
          background: "white",
          borderRadius: 18,
          boxShadow: paper.shadow,
          rotate: "-2deg",
          scale: `${p}`,
          fontFamily: paper.font,
        }}
      >
        <div style={{ fontWeight: 800, fontSize: 60, color: paper.ink, marginBottom: 18 }}>
          {title}
        </div>
        {items.map((it, i) => {
          const at = ats?.[i] ?? 10 + i * stagger;
          const t = pop(frame, fps, at);
          const tick = ease(frame, [at + 6, at + 14]);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26,
                marginTop: 16,
                opacity: frame >= at ? 1 : 0,
                translate: `${(1 - t) * 60}px 0`,
              }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 12,
                  border: `5px solid ${paper.ink}`,
                  background: tick > 0.5 ? paper.teal : "white",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flex: "0 0 auto",
                }}
              >
                <svg width={44} height={44} viewBox="0 0 24 24">
                  <path
                    d="M4 12.5l5 5L20 6"
                    fill="none"
                    stroke="white"
                    strokeWidth={3.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={24}
                    strokeDashoffset={24 * (1 - tick)}
                  />
                </svg>
              </div>
              <div style={{ fontWeight: 700, fontSize: 52, color: paper.ink, lineHeight: 1.15 }}>
                {it}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------- comment / follow
export const CommentBox: React.FC<{
  dur: number;
  title: string;
  accent: string;
  typed: string;
  note?: string;
  top?: number;
}> = ({ dur, title, accent, typed, note, top = 200 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = outro(frame, dur);
  const box = pop(frame, fps, 8);
  const chars = Math.floor(interpolate(frame, [20, 20 + typed.length * 3], [0, typed.length], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }));
  const n = pop(frame, fps, 24 + typed.length * 3);
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", paddingTop: top }}>
      <Headline dur={dur + 20} title={title} accent={accent} size={100} top={top} />
      <div
        style={{
          marginTop: 230,
          width: 840,
          height: 120,
          borderRadius: 60,
          background: "white",
          boxShadow: paper.shadow,
          display: "flex",
          alignItems: "center",
          padding: "0 46px",
          fontFamily: paper.font,
          fontWeight: 800,
          fontSize: 56,
          color: paper.ink,
          scale: `${box}`,
        }}
      >
        {typed.slice(0, chars)}
        <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: paper.teal }}>|</span>
      </div>
      {note && frame > 24 + typed.length * 3 ? (
        <div
          style={{
            marginTop: 40,
            padding: "12px 30px 6px",
            background: paper.ink,
            color: "white",
            fontFamily: paper.font,
            fontWeight: 800,
            fontSize: 48,
            rotate: "-2deg",
            scale: `${n}`,
          }}
        >
          {note}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const FollowCard: React.FC<{ dur: number; top?: number; tagline?: string }> = ({
  dur,
  top = 220,
  tagline,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = outro(frame, dur);
  const clicked = frame > 34;
  const press = clicked ? pop(frame, fps, 34) : 0;
  const b = pop(frame, fps, 10);
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: "center", paddingTop: top }}>
      <Headline dur={dur + 20} title="SAM XPLAINS" accent="follow करा" size={110} top={top} />
      <div
        style={{
          marginTop: 250,
          padding: "24px 90px 18px",
          borderRadius: 18,
          background: clicked ? "white" : paper.teal,
          border: `5px solid ${clicked ? paper.ink : paper.teal}`,
          color: clicked ? paper.ink : "white",
          fontFamily: paper.font,
          fontWeight: 800,
          fontSize: 56,
          letterSpacing: 2,
          boxShadow: paper.shadow,
          scale: `${b * (clicked ? 0.94 + 0.06 * press : 1)}`,
        }}
      >
        {clicked ? "FOLLOWING" : "FOLLOW"}
      </div>
      {/* tap cursor */}
      <div
        style={{
          marginTop: -40,
          marginLeft: 260,
          opacity: interpolate(frame, [16, 24, 50, 58], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: `${interpolate(frame, [16, 32], [80, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px ${interpolate(frame, [16, 32], [80, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px`,
          scale: frame > 32 && frame < 40 ? "0.85" : "1",
        }}
      >
        <Icon name="hand" size={110} color={paper.ink} />
      </div>
      {tagline ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: paper.script,
            fontSize: 70,
            color: paper.teal,
            opacity: ease(frame, [40, 55]),
          }}
        >
          {tagline}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
