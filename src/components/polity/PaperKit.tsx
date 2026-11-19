import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { paper } from "./fonts";

// Paper-desk motion kit, modelled on the decoded motion reference:
// graph-paper desk under window light, pinned deckle-edged cards, cutouts
// with soft shadows, black bold + turquoise script type, whip-blur scene
// changes, puzzle assembly and dotted connector lines.

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);

// ---------------------------------------------------------------- desk ---
// Light-grey graph paper with soft window-light shadows that drift slowly
// (parallax: the shadows move slower than the content above them).
export const GraphPaperDesk: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = frame * 0.25;
  return (
    <AbsoluteFill style={{ backgroundColor: paper.desk, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${paper.grid} 2px, transparent 2px), linear-gradient(90deg, ${paper.grid} 2px, transparent 2px), linear-gradient(rgba(60,60,60,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(60,60,60,0.06) 1px, transparent 1px)`,
          backgroundSize: "144px 144px, 144px 144px, 36px 36px, 36px 36px",
          backgroundPosition: `${-drift * 0.3}px ${-drift * 0.2}px`,
        }}
      />
      {/* Window light: two soft, wide pane shadows and leaf dapple, very
          diffuse so they read as light, not as bars. */}
      <AbsoluteFill
        style={{
          filter: "blur(60px)",
          opacity: 0.16,
          translate: `${Math.sin(frame / 90) * 20}px ${-drift * 0.15}px`,
        }}
      >
        {[260, 820].map((x) => (
          <div
            key={x}
            style={{
              position: "absolute",
              left: x,
              top: -300,
              width: 46,
              height: 2600,
              backgroundColor: "#555",
              rotate: "14deg",
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: -300,
            top: 980,
            width: 1700,
            height: 40,
            backgroundColor: "#555",
            rotate: "14deg",
          }}
        />
        {[
          [860, 260, 300],
          [940, 520, 220],
          [40, 1640, 340],
        ].map(([x, y, r]) => (
          <div
            key={`${x}-${y}`}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: r,
              height: r * 0.7,
              borderRadius: "50%",
              backgroundColor: "#666",
            }}
          />
        ))}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.35) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.12) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ whip shell ---
// Each scene enters from the right and leaves to the left with motion blur
// (the reference's whip pan). Scenes sit back to back, so the continuous
// voice is never shifted.
export const SceneShell: React.FC<{
  children: React.ReactNode;
  enter?: number;
  exit?: number;
  noEnter?: boolean;
  noExit?: boolean;
}> = ({ children, enter = 10, exit = 8, noEnter = false, noExit = false }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const inP = noEnter ? 1 : interpolate(frame, [0, enter], [0, 1], { ...clamp, easing: EASE });
  const outP = noExit
    ? 0
    : interpolate(frame, [durationInFrames - exit, durationInFrames], [0, 1], {
        ...clamp,
        easing: Easing.in(Easing.cubic),
      });
  const x = (1 - inP) * 700 - outP * 900;
  const blur = (1 - inP) * 24 + outP * 30;
  return (
    <AbsoluteFill
      style={{
        translate: `${x}px 0px`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        opacity: Math.min(1, inP * 1.4) * (1 - outP * 0.4),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// Slow camera push used inside scenes (the reference never sits still).
export const CameraPush: React.FC<{
  children: React.ReactNode;
  from?: number;
  to?: number;
  originY?: string;
}> = ({ children, from = 1, to = 1.06, originY = "45%" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], [from, to], clamp);
  return (
    <AbsoluteFill style={{ scale: `${s}`, transformOrigin: `50% ${originY}` }}>
      {children}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- pin card ---
// Deckle-edged paper card, pinned with a red push-pin, landing with a spring.
const deckle = (() => {
  // Deterministic irregular edge as a polygon (percent coordinates).
  const pts: string[] = [];
  const jag = (i: number) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
  const n = 26;
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${jag(i) * 1.2}%`);
  for (let i = 0; i <= n; i++) pts.push(`${100 - jag(i + 40) * 1.4}% ${(i / n) * 100}%`);
  for (let i = n; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - jag(i + 80) * 1.2}%`);
  for (let i = n; i >= 0; i--) pts.push(`${jag(i + 120) * 1.4}% ${(i / n) * 100}%`);
  return `polygon(${pts.join(",")})`;
})();

// Shared deckle (torn paper) edge, also used by the SAM XPLAINS series kit.
export const DECKLE = deckle;

export const PushPin: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: `radial-gradient(circle at 35% 30%, #ff8a8a 0%, ${paper.pin} 45%, #8e0f13 100%)`,
      boxShadow: "4px 10px 10px rgba(0,0,0,0.35)",
    }}
  />
);

export const PinnedCard: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  delay?: number;
  rotate?: number;
  from?: "top" | "left" | "right" | "bottom";
  image?: string; // public path
  imagePosition?: string;
  children?: React.ReactNode;
  pin?: boolean;
  padding?: number;
  zoomTo?: number; // slow push-in of the image inside the card
}> = ({
  x,
  y,
  width,
  height,
  delay = 0,
  rotate = -3,
  from = "top",
  image,
  imagePosition = "50% 0%",
  children,
  pin = true,
  padding = 18,
  zoomTo = 1.04,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 16, mass: 0.9 } });
  const off = (1 - s) * 1400;
  const dx = from === "left" ? -off : from === "right" ? off : 0;
  const dy = from === "top" ? -off : from === "bottom" ? off : 0;
  const sway = Math.sin((frame - delay) / 40) * 0.6;
  const zoom = interpolate(frame, [delay, durationInFrames], [1, zoomTo], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        translate: `${dx}px ${dy}px`,
        rotate: `${rotate * (0.4 + 0.6 * s) + sway}deg`,
        filter: "drop-shadow(0 28px 30px rgba(0,0,0,0.30)) drop-shadow(0 6px 8px rgba(0,0,0,0.2))",
        opacity: s > 0.01 ? 1 : 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: deckle,
          background: `linear-gradient(160deg, #fbf6e8, ${paper.cream} 60%, ${paper.creamEdge})`,
          padding,
          boxSizing: "border-box",
        }}
      >
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
          {image ? (
            <Img
              src={staticFile(image)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: imagePosition,
                scale: `${zoom}`,
                transformOrigin: imagePosition,
              }}
            />
          ) : null}
          {children}
        </div>
      </div>
      {pin ? (
        <div style={{ position: "absolute", left: width / 2 - 17, top: -8 }}>
          <PushPin />
        </div>
      ) : null}
    </div>
  );
};

// ------------------------------------------------------------ torn label ---
// White torn-paper strip with bold black text (headings, topic labels).
export const TornLabel: React.FC<{
  text: string;
  delay?: number;
  fontSize?: number;
  rotate?: number;
  color?: string;
  background?: string;
  from?: "left" | "right";
  font?: string;
}> = ({
  text,
  delay = 0,
  fontSize = 64,
  rotate = -2,
  color = paper.ink,
  background = "#ffffff",
  from = "left",
  font = paper.marathi,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 15 } });
  const reveal = interpolate(frame, [delay, delay + 12], [0, 100], { ...clamp, easing: EASE });
  return (
    <div
      style={{
        display: "inline-block",
        rotate: `${rotate}deg`,
        translate: `${(1 - s) * (from === "left" ? -200 : 200)}px 0px`,
        opacity: s > 0.01 ? 1 : 0,
        filter: "drop-shadow(0 10px 12px rgba(0,0,0,0.22))",
      }}
    >
      <div
        style={{
          clipPath: `${deckle}`,
          background,
          padding: `${fontSize * 0.18}px ${fontSize * 0.45}px ${fontSize * 0.26}px`,
          maskImage: `linear-gradient(90deg, black ${reveal}%, transparent ${reveal + 6}%)`,
          fontFamily: font,
          fontWeight: 800,
          fontSize,
          lineHeight: 1.2,
          color,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// --------------------------------------------------------- kinetic title ---
// Black bold line + overlapping turquoise script word (reference: "While
// others LOOK plain"). Letters of the bold line rise in; the script word
// writes on with a left-to-right mask.
export const KineticTitle: React.FC<{
  bold: string;
  script?: string;
  delay?: number;
  boldSize?: number;
  scriptSize?: number;
  boldFont?: string;
  scriptFont?: string;
  align?: "left" | "center" | "right";
  scriptOffset?: [number, number];
  color?: string;
}> = ({
  bold,
  script,
  delay = 0,
  boldSize = 110,
  scriptSize = 120,
  boldFont = paper.sans,
  scriptFont = paper.script,
  align = "center",
  scriptOffset = [60, -30],
  color = paper.ink,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chars = [...bold];
  const write = interpolate(frame, [delay + 10, delay + 28], [0, 105], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "relative", textAlign: align, width: "100%" }}>
      <div
        style={{
          fontFamily: boldFont,
          fontWeight: 900,
          fontSize: boldSize,
          lineHeight: 1.05,
          letterSpacing: boldFont === paper.sans ? -2 : 0,
          color,
          whiteSpace: "pre-wrap",
        }}
      >
        {boldFont === paper.sans
          ? chars.map((c, i) => {
              const s = spring({ frame: frame - delay - i * 1.2, fps, config: { damping: 14 } });
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    translate: `0px ${(1 - s) * 60}px`,
                    opacity: Math.min(1, s * 1.5),
                    filter: `blur(${(1 - s) * 6}px)`,
                  }}
                >
                  {c === " " ? " " : c}
                </span>
              );
            })
          : (() => {
              const s = spring({ frame: frame - delay, fps, config: { damping: 14 } });
              return (
                <span
                  style={{
                    display: "inline-block",
                    translate: `0px ${(1 - s) * 60}px`,
                    opacity: Math.min(1, s * 1.5),
                    filter: `blur(${(1 - s) * 6}px)`,
                  }}
                >
                  {bold}
                </span>
              );
            })()}
      </div>
      {script ? (
        <div
          style={{
            marginTop: scriptOffset[1],
            translate: `${scriptOffset[0]}px 0px`,
            fontFamily: scriptFont,
            fontWeight: scriptFont === paper.hand ? 700 : 400,
            fontSize: scriptSize,
            lineHeight: 1.1,
            color: paper.teal,
            textShadow: "0 4px 14px rgba(15,181,168,0.25)",
            maskImage: `linear-gradient(90deg, black ${write}%, transparent ${write + 8}%)`,
            whiteSpace: "nowrap",
          }}
        >
          {script}
        </div>
      ) : null}
    </div>
  );
};

// --------------------------------------------------------------- cutout ---
// Floating cutout object with a soft, offset shadow and gentle float.
export const Cutout: React.FC<{
  src: string;
  x: number;
  y: number;
  width: number;
  delay?: number;
  rotate?: number;
  rotateY?: number;
  floatAmp?: number;
  from?: "bottom" | "right" | "left" | "top" | "scale";
}> = ({ src, x, y, width, delay = 0, rotate = 0, rotateY = 0, floatAmp = 10, from = "scale" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 15, mass: 1.1 } });
  const off = (1 - s) * 1300;
  const dx = from === "left" ? -off : from === "right" ? off : 0;
  const dy = from === "bottom" ? off : from === "top" ? -off : 0;
  const sc = from === "scale" ? 0.6 + 0.4 * s : 1;
  const float = Math.sin((frame - delay) / 22) * floatAmp;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        translate: `${dx}px ${dy + float}px`,
        scale: `${sc}`,
        rotate: `${rotate * s}deg`,
        transform: `perspective(1600px) rotateY(${rotateY * s}deg)`,
        opacity: Math.min(1, s * 1.6),
        filter: `drop-shadow(${20 + float}px ${40 - float}px 30px rgba(0,0,0,0.35)) blur(${(1 - s) * 10}px)`,
      }}
    >
      <Img src={staticFile(src)} style={{ width: "100%", display: "block", borderRadius: 4 }} />
    </div>
  );
};

// --------------------------------------------------------------- puzzle ---
// A big number / word assembled from four puzzle quadrants flying in
// (reference: turquoise "A" from puzzle pieces).
export const PuzzleWord: React.FC<{
  text: string;
  delay?: number;
  fontSize?: number;
  width: number;
  height: number;
}> = ({ text, delay = 0, fontSize = 520, width, height }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const quads = [
    { clip: "inset(0 50% 50% 0)", from: [-900, -700], rot: -40 },
    { clip: "inset(0 0 50% 50%)", from: [900, -500], rot: 35 },
    { clip: "inset(50% 50% 0 0)", from: [-800, 800], rot: 30 },
    { clip: "inset(50% 0 0 50%)", from: [900, 900], rot: -30 },
  ];
  return (
    <div style={{ position: "relative", width, height }}>
      {quads.map((q, i) => {
        const s = spring({ frame: frame - delay - i * 4, fps, config: { damping: 13, mass: 0.9 } });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              clipPath: q.clip,
              translate: `${(1 - s) * q.from[0]}px ${(1 - s) * q.from[1]}px`,
              rotate: `${(1 - s) * q.rot}deg`,
              filter: `drop-shadow(10px 22px 18px rgba(0,0,0,0.35)) blur(${(1 - s) * 8}px)`,
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: "#151515",
                borderRadius: 26,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: paper.sans,
                fontWeight: 900,
                fontSize,
                letterSpacing: -20,
                color: paper.teal,
                lineHeight: 1,
              }}
            >
              {text}
            </div>
            {/* Seams between pieces. */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                boxShadow: "inset 0 0 0 4px rgba(236,236,236,0.9)",
                borderRadius: 26,
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------- dotted connector ---
export const DottedLine: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delay?: number;
  duration?: number;
  color?: string;
}> = ({ x1, y1, x2, y2, delay = 0, duration = 16, color = "#3a3a3a" }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + duration], [0, 1], { ...clamp, easing: EASE });
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width="100%" height="100%">
      <line
        x1={x1}
        y1={y1}
        x2={x1 + (x2 - x1) * p}
        y2={y1 + (y2 - y1) * p}
        stroke={color}
        strokeWidth={3}
        strokeDasharray="14 12"
        strokeLinecap="round"
        opacity={0.7}
      />
    </svg>
  );
};

// ------------------------------------------------------- negative flash ---
// Two-frame negative/invert flash (reference at 7.0 s and 16.0 s).
export const NegativeFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 2, 5], [0, 1, 0], clamp);
  return (
    <AbsoluteFill
      style={{
        backdropFilter: `invert(${o}) contrast(${1 + o * 0.4})`,
        pointerEvents: "none",
      }}
    />
  );
};

// Typewriter text (reference: "EXPEN..." typing in).
export const Typewriter: React.FC<{
  text: string;
  delay?: number;
  perChar?: number;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, perChar = 1.5, style }) => {
  const frame = useCurrentFrame();
  // Split into grapheme clusters so Devanagari conjuncts never break apart.
  type Seg = { segment(t: string): Iterable<{ segment: string }> };
  const Segmenter = (Intl as unknown as {
    Segmenter: new (l: string, o: { granularity: "grapheme" }) => Seg;
  }).Segmenter;
  const chars = [...new Segmenter("mr", { granularity: "grapheme" }).segment(text)].map(
    (s) => s.segment,
  );
  const n = Math.max(0, Math.min(chars.length, Math.floor((frame - delay) / perChar)));
  return <div style={style}>{chars.slice(0, n).join("")}</div>;
};
