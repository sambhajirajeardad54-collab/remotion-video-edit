import React from "react";
import { Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { DECKLE, PushPin } from "../../components/polity/PaperKit";
import { SERIES } from "../config";

// Animated illustration for narration beats (never a static picture):
// - 3D camera: perspective tilt that settles while the camera pushes in
// - slow cinematic push-in (Ken Burns) toward a focus point
// - parallax: a blurred, enlarged back plate drifts against the sharp image;
//   dust particles in front drift faster
// - lighting: warm light pool + one soft light sweep
// - animated highlight: a rounded frame that draws around a region on cue
// - text overlay: kicker + title lower third
// - mask reveal in, zoom-blur out handled by the beat shell
const C = SERIES.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

export type Highlight = { x: number; y: number; w: number; h: number; at: number; label?: string }; // % of the card

export const CinematicImage: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  focus?: [number, number]; // % focus point of the image (push-in target)
  zoomFrom?: number;
  zoomTo?: number;
  tilt?: [number, number]; // starting rotateX / rotateY in degrees
  delay?: number;
  highlight?: Highlight;
  kicker?: string;
  title?: string; // *word* = accent
  titleAt?: number;
  label?: string;
  warm?: boolean;
  particles?: number;
}> = ({
  src,
  x,
  y,
  w,
  h,
  focus = [50, 40],
  zoomFrom = 1.06,
  zoomTo = 1.22,
  tilt = [6, -8],
  delay = 0,
  highlight,
  kicker,
  title,
  titleAt = 12,
  label = "प्रतीकात्मक चित्र · AI",
  warm = true,
  particles = 22,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = frame - delay;
  const life = Math.max(1, durationInFrames - delay);
  const p = interpolate(t, [0, life], [0, 1], clamp);
  const settle = interpolate(t, [0, 40], [0, 1], { ...clamp, easing: ease });
  const reveal = interpolate(t, [0, 18], [0, 1], { ...clamp, easing: ease });

  const zoom = zoomFrom + (zoomTo - zoomFrom) * p;
  const rotX = tilt[0] * (1 - settle) + Math.sin(t / 70) * 0.6;
  const rotY = tilt[1] * (1 - settle) + Math.cos(t / 80) * 0.8;
  const drift = (p - 0.5) * 24; // foreground image drift (px)

  const sweep = interpolate(t, [10, 55], [-0.4, 1.4], clamp);
  const lightPulse = 0.85 + 0.15 * Math.sin(t / 22);

  const mount = 14; // cream paper border
  const land = interpolate(t, [0, 22], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1400 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotate(${(1 - land) * -5 - 1}deg) translateY(${(1 - land) * -60}px)`,
          opacity: Math.min(1, land * 2),
          filter: "drop-shadow(0 28px 28px rgba(0,0,0,0.30)) drop-shadow(0 6px 8px rgba(0,0,0,0.18))",
        }}
      >
      <div style={{ position: "absolute", inset: 0, clipPath: DECKLE, background: "linear-gradient(160deg, #fffaf0, #f4ecd8 60%, #e2d6b8)" }} />
      <div
        style={{
          position: "absolute",
          inset: mount,
          borderRadius: 6,
          overflow: "hidden",
          clipPath: `inset(${(1 - reveal) * 50}% 0 ${(1 - reveal) * 50}% 0)`,
          backgroundColor: "#111",
        }}
      >
        {/* Back plate (parallax): blurred, larger, drifting the other way. */}
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            inset: -60,
            width: "calc(100% + 120px)",
            height: "calc(100% + 120px)",
            objectFit: "cover",
            objectPosition: `${focus[0]}% ${focus[1]}%`,
            filter: "blur(18px) brightness(0.7)",
            translate: `${-drift * 1.6}px ${drift * 0.6}px`,
            scale: `${1.1 + 0.05 * p}`,
          }}
        />
        {/* Main image: push-in toward the focus point. */}
        <Img
          src={staticFile(src)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${focus[0]}% ${focus[1]}%`,
            scale: `${zoom}`,
            transformOrigin: `${focus[0]}% ${focus[1]}%`,
            translate: `${drift}px ${-drift * 0.4}px`,
          }}
        />
        {/* Lighting: warm pool + vignette. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: warm
              ? `radial-gradient(ellipse at ${focus[0]}% ${Math.max(10, focus[1] - 15)}%, rgba(255,214,150,${0.22 * lightPulse}) 0%, rgba(255,214,150,0) 55%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.45) 100%)`
              : "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.45) 100%)",
            mixBlendMode: "normal",
          }}
        />
        {/* One soft light sweep after the reveal. */}
        <div
          style={{
            position: "absolute",
            top: "-20%",
            height: "140%",
            width: "28%",
            left: `${sweep * 100}%`,
            rotate: "16deg",
            background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.28), rgba(255,255,255,0))",
            filter: "blur(10px)",
            mixBlendMode: "screen",
          }}
        />
        {/* Foreground particles (dust in the light), faster parallax. */}
        {Array.from({ length: particles }, (_, i) => {
          const px = random(`px${i}${src}`) * 100;
          const py0 = random(`py${i}${src}`) * 100;
          const sp = 0.05 + random(`sp${i}${src}`) * 0.12;
          const r = 1.5 + random(`r${i}${src}`) * 3;
          const py = ((py0 - t * sp) % 100 + 100) % 100;
          const tw = 0.35 + 0.65 * Math.abs(Math.sin(t / 15 + i));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${px + drift * 0.15}%`,
                top: `${py}%`,
                width: r * 2,
                height: r * 2,
                borderRadius: "50%",
                backgroundColor: "rgba(255,236,200,0.9)",
                boxShadow: "0 0 8px rgba(255,220,160,0.9)",
                opacity: tw * 0.6 * reveal,
              }}
            />
          );
        })}
        {highlight ? <HighlightFrame hl={highlight} t={t} /> : null}
        {/* Text overlay (lower third). */}
        {title ? <TitleOverlay kicker={kicker} title={title} t={t - titleAt} /> : null}
        {label ? (
          <div
            style={{
              position: "absolute",
              right: 14,
              top: 14,
              padding: "3px 10px 5px",
              borderRadius: 8,
              backgroundColor: "rgba(20,20,22,0.55)",
              color: "rgba(255,255,255,0.9)",
              fontFamily: SERIES.font.marathi,
              fontSize: 18,
              fontWeight: 600,
              opacity: reveal,
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: "50%", top: -10, translate: "-50% 0px" }}>
        <PushPin size={38} />
      </div>
      </div>
    </div>
  );
};

const HighlightFrame: React.FC<{ hl: Highlight; t: number }> = ({ hl, t }) => {
  const draw = interpolate(t, [hl.at, hl.at + 18], [0, 1], { ...clamp, easing: ease });
  const glow = interpolate(t, [hl.at + 10, hl.at + 22, hl.at + 50], [0, 1, 0.5], clamp);
  return (
    <div style={{ position: "absolute", left: `${hl.x}%`, top: `${hl.y}%`, width: `${hl.w}%`, height: `${hl.h}%`, opacity: draw > 0 ? 1 : 0 }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <rect
          x={2}
          y={2}
          width="calc(100% - 4px)"
          height="calc(100% - 4px)"
          rx={18}
          fill="none"
          stroke={C.gold}
          strokeWidth={5}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
          style={{ filter: `drop-shadow(0 0 ${10 * glow}px rgba(245,158,11,0.9))` }}
        />
      </svg>
      {hl.label ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: -52,
            translate: "-50% 0px",
            padding: "6px 18px 8px",
            borderRadius: 999,
            backgroundColor: C.gold,
            color: "#1c1c1e",
            fontFamily: SERIES.font.marathi,
            fontWeight: 800,
            fontSize: 30,
            whiteSpace: "nowrap",
            opacity: draw,
            scale: `${0.8 + 0.2 * draw}`,
          }}
        >
          {hl.label}
        </div>
      ) : null}
    </div>
  );
};

const TitleOverlay: React.FC<{ kicker?: string; title: string; t: number }> = ({ kicker, title, t }) => {
  const p = interpolate(t, [0, 14], [0, 1], { ...clamp, easing: ease });
  const bar = interpolate(t, [4, 20], [0, 1], { ...clamp, easing: ease });
  const parts = title.split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        padding: "70px 36px 30px",
        background: "linear-gradient(180deg, rgba(10,10,14,0) 0%, rgba(10,10,14,0.78) 70%)",
        opacity: p,
      }}
    >
      {kicker ? (
        <div style={{ fontFamily: SERIES.font.ui, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: "rgba(255,255,255,0.8)", textTransform: "uppercase", translate: `${(1 - p) * -30}px 0px` }}>
          {kicker}
        </div>
      ) : null}
      <div style={{ height: 5, width: 120 * bar, backgroundColor: C.gold, borderRadius: 3, margin: "10px 0 12px" }} />
      <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 800, fontSize: 58, lineHeight: 1.15, color: "#fff", translate: `0px ${(1 - p) * 24}px` }}>
        {parts.map((s, i) =>
          s.startsWith("*") ? (
            <span key={i} style={{ color: "#fcd34d" }}>
              {s.replace(/\*/g, "")}
            </span>
          ) : (
            <span key={i}>{s}</span>
          ),
        )}
      </div>
    </div>
  );
};
