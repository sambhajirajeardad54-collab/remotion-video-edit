import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DECKLE, GraphPaperDesk, PushPin } from "../../components/polity/PaperKit";
import { SERIES } from "../config";

// Minimal explainer kit (reference: off-white canvas, charcoal type, black
// circular icon nodes joined by thin lines, soft-shadow white cards).
const C = SERIES.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export const useEnter = (delay = 0, damping = 16) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

// Off-white canvas with a subtle grid and a slow drift (parallax depth).
export const SeriesBackground: React.FC = () => <GraphPaperDesk />;

// (previous minimal off-white canvas, kept for reference / other series)
export const MinimalBackground: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.grid} 1.5px, transparent 1.5px), linear-gradient(90deg, ${C.grid} 1.5px, transparent 1.5px)`,
          backgroundSize: "90px 90px",
          backgroundPosition: `${-frame * 0.15}px ${-frame * 0.1}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 60%, rgba(0,0,0,0.04) 100%)" }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ icons ---
export type IconName =
  | "people"
  | "scales"
  | "parliament"
  | "village"
  | "book"
  | "star"
  | "shield"
  | "compass"
  | "calendar"
  | "graph"
  | "hands";

export const Icon: React.FC<{ name: IconName; size?: number; color?: string }> = ({ name, size = 56, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    {name === "people" && (
      <>
        <circle cx={24} cy={15} r={6} />
        <path d="M13 38c0-7 5-11 11-11s11 4 11 11" />
        <circle cx={10} cy={19} r={4} />
        <circle cx={38} cy={19} r={4} />
        <path d="M3 36c0-5 3-8 7-8M45 36c0-5-3-8-7-8" />
      </>
    )}
    {name === "scales" && (
      <>
        <path d="M24 6v34M14 42h20M8 12h32" />
        <path d="M8 12l-5 12h10zM40 12l-5 12h10z" />
      </>
    )}
    {name === "parliament" && (
      <>
        <path d="M6 22a18 10 0 0 1 36 0z" />
        <path d="M10 22v14M17 22v14M24 22v14M31 22v14M38 22v14M5 40h38" />
        <path d="M24 6v6" />
      </>
    )}
    {name === "village" && (
      <>
        <path d="M4 24L16 13l12 11M8 22v16h16V22" />
        <path d="M26 24l9-8 9 8M30 22v16h10V22" />
        <path d="M14 38v-8h4v8" />
      </>
    )}
    {name === "book" && (
      <>
        <path d="M6 9h14a4 4 0 0 1 4 4v27a3 3 0 0 0-3-3H6z" />
        <path d="M42 9H28a4 4 0 0 0-4 4v27a3 3 0 0 1 3-3h15z" />
      </>
    )}
    {name === "star" && <path d="M24 5l5.6 11.6 12.7 1.8-9.2 9 2.2 12.6L24 34l-11.3 6 2.2-12.6-9.2-9 12.7-1.8z" />}
    {name === "shield" && (
      <>
        <path d="M24 4l16 6v12c0 10-7 17-16 21C15 39 8 32 8 22V10z" />
        <path d="M17 24l5 5 9-10" />
      </>
    )}
    {name === "compass" && (
      <>
        <circle cx={24} cy={24} r={18} />
        <path d="M31 17l-4 10-10 4 4-10z" />
      </>
    )}
    {name === "calendar" && (
      <>
        <rect x={6} y={10} width={36} height={32} rx={4} />
        <path d="M6 19h36M15 5v9M33 5v9" />
      </>
    )}
    {name === "graph" && (
      <>
        <circle cx={24} cy={10} r={5} />
        <circle cx={10} cy={36} r={5} />
        <circle cx={38} cy={36} r={5} />
        <path d="M21 14l-8 17M27 14l8 17M15 36h18" />
      </>
    )}
    {name === "hands" && (
      <>
        <path d="M24 42s-16-9-16-21a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 12-16 21-16 21z" />
      </>
    )}
  </svg>
);

// Black circular icon node with a label (reference: model nodes on a hub).
export const IconNode: React.FC<{
  icon: IconName;
  label?: string;
  x: number;
  y: number;
  delay: number;
  size?: number;
  active?: number; // 0..1 accent highlight
}> = ({ icon, label, x, y, delay, size = 130, active = 0 }) => {
  const s = useEnter(delay, 13);
  return (
    <div style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          backgroundColor: active > 0.01 ? C.accent : C.ink,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: `${s * (1 + 0.08 * active)}`,
          boxShadow: `${SERIES.shadow}${active > 0.01 ? `, 0 0 0 ${10 * active}px ${C.accentSoft}` : ""}`,
        }}
      >
        <Icon name={icon} size={size * 0.48} />
      </div>
      {label ? (
        <div
          style={{
            fontFamily: SERIES.font.marathi,
            fontWeight: 800,
            fontSize: 34,
            color: active > 0.01 ? C.accent : C.ink,
            opacity: Math.min(1, s * 1.4),
            whiteSpace: "nowrap",
            backgroundColor: "rgba(243,243,241,0.92)",
            padding: "0 10px",
            borderRadius: 8,
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

// Thin connector that draws in (reference: lines between nodes).
export const Connector: React.FC<{ d: string; delay: number; duration?: number; color?: string }> = ({
  d,
  delay,
  duration = 16,
  color = C.ink,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + duration], [0, 1], { ...clamp, easing: easeOut });
  return (
    <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width={1080} height={1920}>
      <path d={d} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.85} />
    </svg>
  );
};

// White card with soft shadow that slides/scales in.
export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h?: number;
  delay?: number;
  from?: "up" | "left" | "right" | "scale";
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ x, y, w, h, delay = 0, from = "up", children, style }) => {
  const s = useEnter(delay, 16);
  const off = (1 - s) * 120;
  const t = from === "left" ? `${-off}px 0px` : from === "right" ? `${off}px 0px` : from === "up" ? `0px ${off}px` : "0px 0px";
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        translate: t,
        scale: from === "scale" ? `${0.85 + 0.15 * s}` : undefined,
        opacity: Math.min(1, s * 1.5),
        rotate: `${(1 - s) * -4 - 0.8}deg`,
        filter: "drop-shadow(0 22px 24px rgba(0,0,0,0.26)) drop-shadow(0 5px 6px rgba(0,0,0,0.16))",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: DECKLE,
          background: `linear-gradient(160deg, #fffaf0, ${C.card} 60%, #e9dfc4)`,
        }}
      />
      <div style={{ position: "relative", width: "100%", height: "100%", boxSizing: "border-box", ...style }}>{children}</div>
      <div style={{ position: "absolute", left: "50%", top: -10, translate: "-50% 0px" }}>
        <PushPin />
      </div>
    </div>
  );
};

// Illustration card with a slow push-in, a mask reveal and a mandatory label
// (AI illustrations are never presented as photographs or archive material).
export const ImageCard: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  delay?: number;
  position?: string;
  label?: string;
  zoom?: number;
}> = ({ src, x, y, w, h, delay = 0, position = "50% 40%", label = "प्रतीकात्मक चित्र · AI", zoom = 0.0009 }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [delay, delay + 16], [0, 1], { ...clamp, easing: easeOut });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 28,
        overflow: "hidden",
        boxShadow: SERIES.shadow,
        clipPath: `inset(${(1 - reveal) * 50}% 0 ${(1 - reveal) * 50}% 0 round 28px)`,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: position,
          scale: `${1.04 + Math.max(0, frame - delay) * zoom}`,
          transformOrigin: position,
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 16,
          bottom: 14,
          padding: "4px 12px 6px",
          borderRadius: 8,
          backgroundColor: "rgba(20,20,22,0.62)",
          color: "rgba(255,255,255,0.92)",
          fontFamily: SERIES.font.marathi,
          fontSize: 20,
          fontWeight: 600,
          opacity: reveal,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// Keyword chip (icon + text) that pops in on its word.
export const Chip: React.FC<{ icon?: IconName; text: string; delay: number; accent?: boolean }> = ({ icon, text, delay, accent = false }) => {
  const s = useEnter(delay, 14);
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16,
        padding: icon ? "14px 34px 16px 16px" : "16px 34px",
        clipPath: DECKLE,
        backgroundColor: accent ? "#151515" : "#ffffff",
        filter: "drop-shadow(0 10px 12px rgba(0,0,0,0.22))",
        rotate: `${accent ? 1.5 : -1.5}deg`,
        scale: `${0.7 + 0.3 * s}`,
        opacity: Math.min(1, s * 1.5),
        translate: `${(1 - s) * -160}px 0px`,
      }}
    >
      {icon ? (
        <div style={{ width: 76, height: 76, borderRadius: "50%", backgroundColor: accent ? C.accent : C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name={icon} size={42} color="#fff" />
        </div>
      ) : null}
      <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 800, fontSize: 48, color: accent ? "#19d3c5" : C.ink, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};
