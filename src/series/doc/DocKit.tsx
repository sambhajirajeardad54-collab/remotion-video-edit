import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DOC } from "./theme";

// After Effects-style building blocks for the navy/gold documentary look.
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EASE = Easing.bezier(0.22, 1, 0.36, 1); // graph-editor "ease out"
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

export const useSpring = (delay = 0, damping = 16) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

// ------------------------------------------------------------ background ---
// Deep navy with drifting light rays, a faint gold engraving grid and dust.
export const NavyBackground: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: DOC.navyDeep, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, #18305f 0%, ${DOC.navy} 45%, ${DOC.navyDeep} 100%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(231,181,73,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(231,181,73,0.05) 1px, transparent 1px)",
          backgroundSize: "120px 120px",
          backgroundPosition: `${-frame * 0.2}px ${-frame * 0.12}px`,
        }}
      />
      {/* Light rays from the top-left. */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 80 + i * 210,
            top: -300,
            width: 120 + i * 30,
            height: 2400,
            rotate: `${-24 + Math.sin(frame / 120 + i) * 2}deg`,
            transformOrigin: "50% 0%",
            background: "linear-gradient(180deg, rgba(255,214,140,0.10), rgba(255,214,140,0) 70%)",
            filter: "blur(24px)",
          }}
        />
      ))}
      <Dust count={40} seed="bg" speed={0.08} opacity={0.45} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 80px rgba(0,0,0,0.65)" }} />
    </AbsoluteFill>
  );
};

export const Dust: React.FC<{ count: number; seed: string; speed?: number; opacity?: number }> = ({ count, seed, speed = 0.1, opacity = 0.6 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const x = random(`${seed}x${i}`) * 100;
        const y0 = random(`${seed}y${i}`) * 100;
        const sp = speed * (0.4 + random(`${seed}s${i}`));
        const r = 1 + random(`${seed}r${i}`) * 2.6;
        const y = (((y0 - frame * sp) % 100) + 100) % 100;
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame / 18 + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x + Math.sin(frame / 60 + i) * 0.6}%`,
              top: `${y}%`,
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              backgroundColor: "rgba(255,226,170,0.95)",
              boxShadow: "0 0 8px rgba(255,210,140,0.9)",
              opacity: tw * opacity,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

// One gold light sweep across a box (cover reveal, titles).
export const LightSweep: React.FC<{ at: number; dur?: number; angle?: number; strength?: number }> = ({ at, dur = 28, angle = 18, strength = 0.45 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [at, at + dur], [-0.5, 1.5], { ...clamp, easing: EASE_IO });
  if (frame < at || frame > at + dur) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: "-30%",
        height: "160%",
        width: "30%",
        left: `${t * 100}%`,
        rotate: `${angle}deg`,
        background: `linear-gradient(90deg, rgba(255,214,122,0), rgba(255,226,160,${strength}), rgba(255,214,122,0))`,
        filter: "blur(12px)",
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};

// ---------------------------------------------------------------- image ---
export type Hl = { x: number; y: number; w: number; h: number; at: number; label?: string; underline?: boolean };

// 2.5D image: blurred back plate (parallax), sharp image pushing in toward a
// focus point with a 3D tilt that settles, light pool + sweep, dust, gold
// highlights / underlines on cue, caption label. Never static.
export const DocImage: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  delay?: number;
  focus?: [number, number];
  zoom?: [number, number];
  tilt?: [number, number];
  fit?: "cover" | "contain";
  label?: string; // e.g. "प्रतीकात्मक चित्र · AI" or "ऐतिहासिक छायाचित्र"
  highlights?: Hl[];
  sweepAt?: number;
  frameStyle?: "gold" | "none";
  grade?: string; // CSS filter for the image (e.g. sepia for archive)
}> = ({
  src,
  x,
  y,
  w,
  h,
  delay = 0,
  focus = [50, 45],
  zoom = [1.05, 1.2],
  tilt = [6, -8],
  fit = "cover",
  label,
  highlights = [],
  sweepAt,
  frameStyle = "gold",
  grade,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame - delay;
  const p = interpolate(t, [0, Math.max(1, durationInFrames - delay)], [0, 1], clamp);
  const settle = interpolate(t, [0, 36], [0, 1], { ...clamp, easing: EASE });
  const reveal = interpolate(t, [0, 20], [0, 1], { ...clamp, easing: EASE });
  const z = zoom[0] + (zoom[1] - zoom[0]) * p;
  const drift = (p - 0.5) * 26;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1600 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          borderRadius: frameStyle === "gold" ? 22 : 0,
          transform: `rotateX(${tilt[0] * (1 - settle)}deg) rotateY(${tilt[1] * (1 - settle)}deg)`,
          clipPath: `inset(${(1 - reveal) * 50}% 0 ${(1 - reveal) * 50}% 0 round ${frameStyle === "gold" ? 22 : 0}px)`,
          boxShadow: frameStyle === "gold" ? `${DOC.shadow}, inset 0 0 0 3px ${DOC.gold}` : undefined,
          backgroundColor: "#000",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            inset: -70,
            width: "calc(100% + 140px)",
            height: "calc(100% + 140px)",
            objectFit: "cover",
            filter: `blur(22px) brightness(0.55) ${grade ?? ""}`,
            translate: `${-drift * 1.5}px ${drift * 0.5}px`,
          }}
        />
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: fit,
            objectPosition: `${focus[0]}% ${focus[1]}%`,
            scale: `${z}`,
            transformOrigin: `${focus[0]}% ${focus[1]}%`,
            translate: `${drift}px ${-drift * 0.35}px`,
            filter: grade,
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse at ${focus[0]}% ${Math.max(10, focus[1] - 12)}%, rgba(255,214,150,${0.16 + 0.05 * Math.sin(t / 20)}) 0%, rgba(255,214,150,0) 55%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)`,
          }}
        />
        <LightSweep at={delay + (sweepAt ?? 12)} />
        <Dust count={18} seed={src} speed={0.12} opacity={0.55 * reveal} />
        {/* Highlights live in the same transformed layer as the image, so
            they stay on their words while the camera pushes in. */}
        <div style={{ position: "absolute", inset: 0, scale: `${z}`, transformOrigin: `${focus[0]}% ${focus[1]}%`, translate: `${drift}px ${-drift * 0.35}px` }}>
          {highlights.map((hl, i) => (
            <GoldHighlight key={i} hl={hl} t={t} />
          ))}
        </div>
        {label ? (
          <div
            style={{
              position: "absolute",
              right: 14,
              top: 14,
              padding: "3px 12px 5px",
              borderRadius: 8,
              backgroundColor: "rgba(5,11,28,0.65)",
              color: "rgba(255,255,255,0.92)",
              fontFamily: DOC.sans,
              fontSize: 20,
              fontWeight: 600,
              opacity: reveal,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    </div>
  );
};

const GoldHighlight: React.FC<{ hl: Hl; t: number }> = ({ hl, t }) => {
  const d = interpolate(t, [hl.at, hl.at + 16], [0, 1], { ...clamp, easing: EASE });
  const glow = interpolate(t, [hl.at + 8, hl.at + 20, hl.at + 50], [0, 1, 0.45], clamp);
  if (d <= 0) return null;
  return (
    <div style={{ position: "absolute", left: `${hl.x}%`, top: `${hl.y}%`, width: `${hl.w}%`, height: `${hl.h}%` }}>
      {hl.underline ? (
        <div style={{ position: "absolute", left: 0, bottom: -4, height: 7, width: `${d * 100}%`, borderRadius: 4, backgroundColor: DOC.goldBright, boxShadow: `0 0 ${14 * glow}px rgba(255,210,122,0.9)` }} />
      ) : (
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <rect x={2} y={2} width="calc(100% - 4px)" height="calc(100% - 4px)" rx={14} fill={`rgba(255,210,122,${0.12 * glow})`} stroke={DOC.goldBright} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} style={{ filter: `drop-shadow(0 0 ${10 * glow}px rgba(255,210,122,0.9))` }} />
        </svg>
      )}
      {hl.label ? (
        <div style={{ position: "absolute", left: "50%", top: -54, translate: "-50% 0px", padding: "6px 18px 8px", borderRadius: 999, backgroundColor: DOC.gold, color: DOC.navyDeep, fontFamily: DOC.sans, fontWeight: 800, fontSize: 30, whiteSpace: "nowrap", opacity: d, scale: `${0.8 + 0.2 * d}` }}>
          {hl.label}
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- titles ---
// Serif title: tracking animation (letters close up), gold keywords
// (*word*), a light sweep, and a gold rule that draws in.
export const DocTitle: React.FC<{
  text: string;
  kicker?: string;
  delay?: number;
  size?: number;
  align?: "center" | "left";
  width?: number;
  onLight?: boolean; // placed directly on the light grid desk
}> = ({ text, kicker, delay = 0, size = 84, align = "center", width = 980, onLight = false }) => {
  const frame = useCurrentFrame();
  const t = frame - delay;
  const p = interpolate(t, [0, 18], [0, 1], { ...clamp, easing: EASE });
  const track = interpolate(t, [0, 30], [size * 0.18, 0], { ...clamp, easing: EASE });
  const rule = interpolate(t, [6, 26], [0, 1], { ...clamp, easing: EASE });
  const parts = text.split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <div style={{ width, textAlign: align, position: "relative" }}>
      {kicker ? (
        <div style={{ fontFamily: DOC.ui, fontWeight: 700, fontSize: size * 0.3, letterSpacing: 6, color: onLight ? DOC.goldDeep : DOC.gold, opacity: p, textTransform: "uppercase", marginBottom: 10 }}>{kicker}</div>
      ) : null}
      <div
        style={{
          position: "relative",
          display: "inline-block",
          fontFamily: DOC.serif,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.25,
          color: onLight ? DOC.ink : DOC.text,
          letterSpacing: track,
          opacity: p,
          translate: `0px ${(1 - p) * 30}px`,
          filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
          textShadow: onLight ? "none" : "0 6px 26px rgba(0,0,0,0.6)",
          overflow: "hidden",
          padding: "0.18em 6px 0.12em",
        }}
      >
        {parts.map((s, i) =>
          s.startsWith("*") ? (
            <span key={i} style={{ color: onLight ? DOC.goldDeep : DOC.goldBright }}>
              {s.replace(/\*/g, "")}
            </span>
          ) : (
            <span key={i}>{s}</span>
          ),
        )}
        <LightSweep at={delay + 14} dur={22} strength={0.55} />
      </div>
      <div style={{ height: 5, width: 220 * rule, margin: align === "center" ? "14px auto 0" : "14px 0 0", borderRadius: 3, background: `linear-gradient(90deg, ${DOC.saffron}, ${DOC.goldBright}, ${DOC.green})` }} />
    </div>
  );
};

// Animated number (counter roll) with a label.
export const Counter: React.FC<{ from?: number; to: number; at: number; dur?: number; size?: number; color?: string }> = ({ from = 0, to, at, dur = 18, size = 120, color = DOC.goldBright }) => {
  const frame = useCurrentFrame();
  const v = Math.round(interpolate(frame, [at, at + dur], [from, to], { ...clamp, easing: EASE }));
  return <span style={{ fontFamily: DOC.ui, fontWeight: 900, fontSize: size, color, lineHeight: 1, textShadow: "0 0 30px rgba(255,200,100,0.35)" }}>{v}</span>;
};

// Navy glass card with gold edge.
export const GlassCard: React.FC<{ x: number; y: number; w: number; h?: number; delay: number; from?: "left" | "right" | "up"; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, delay, from = "up", children, style }) => {
  const s = useSpring(delay, 15);
  const off = (1 - s) * 140;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        translate: from === "left" ? `${-off}px 0px` : from === "right" ? `${off}px 0px` : `0px ${off}px`,
        opacity: Math.min(1, s * 1.5),
        borderRadius: 22,
        backgroundColor: DOC.navyCard,
        border: "2px solid rgba(231,181,73,0.55)",
        boxShadow: DOC.shadow,
        backdropFilter: "blur(6px)",
        boxSizing: "border-box",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
