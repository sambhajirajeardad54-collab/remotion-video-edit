import { loadFont } from "@remotion/fonts";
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
import "../components/fonts"; // Mukta (Marathi)
import "../components/polity/fonts"; // Montserrat

// Type system decoded from the editorial reference (all SIL OFL fonts):
// - Anton:          ultra-condensed black caps ("HIM?", "JAN KOUM")
// - Unbounded:      wide extended display caps, tracked ("BUILDING,")
// - Playfair Disp.: condensed italic Didone for emotional words ("fame")
// - Montserrat:     small italic lead-ins + UI furniture
// - Mukta:          Marathi
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2212";
export const csnFonts = Promise.all([
  loadFont({ family: "Anton", url: staticFile("fonts/anton/anton-latin-400-normal.woff2"), weight: "400", unicodeRange: LATIN }),
  ...(["300", "700", "900"] as const).map((w) =>
    loadFont({ family: "Unbounded", url: staticFile(`fonts/unbounded/unbounded-latin-${w}-normal.woff2`), weight: w, unicodeRange: LATIN }),
  ),
  ...(["600", "800"] as const).map((w) =>
    loadFont({ family: "Playfair Display", url: staticFile(`fonts/playfair-display/playfair-display-latin-${w}-italic.woff2`), weight: w, style: "italic", unicodeRange: LATIN }),
  ),
]);

export const C = {
  paper: "#efeeea",
  ink: "#121212",
  inkSoft: "#4a4a4a",
  navy: "#13254a",
  saffron: "#f39c12",
  saffronDeep: "#d9770a",
  white: "#ffffff",
  condensed: "Anton, Mukta, sans-serif",
  wide: "Unbounded, Mukta, sans-serif",
  didone: '"Playfair Display", serif',
  sans: "Montserrat, Mukta, sans-serif",
  mr: "Mukta, sans-serif",
  shadow: "0 30px 50px rgba(0,0,0,0.30), 0 8px 14px rgba(0,0,0,0.18)",
} as const;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);

export const useSpr = (delay = 0, damping = 15, mass = 1) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, mass } });
};

// --------------------------------------------------------------- canvas ---
// Off-white paper, fine grid, drifting leaf-shadow gobo, heavy vignette.
export const PaperCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.paper, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(0,0,0,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.07) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          backgroundPosition: `${-frame * 0.12}px 0px`,
        }}
      />
      {/* leaf gobo */}
      <AbsoluteFill style={{ filter: "blur(22px)", opacity: 0.22, translate: `${Math.sin(frame / 70) * 30}px ${Math.cos(frame / 90) * 20}px` }}>
        {[
          [820, 120, 360, 200, 30],
          [900, 330, 260, 140, -20],
          [-80, 1400, 420, 220, 15],
          [60, 1620, 300, 160, -35],
        ].map(([x, y, w, h, r], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: "50%", backgroundColor: "#3c3c3c", rotate: `${r}deg` }} />
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,0.28) 100%)" }} />
    </AbsoluteFill>
  );
};

// Film grain (whole frame): a pre-made noise tile, re-positioned every 2
// frames (same look as live SVG noise at a fraction of the render cost).
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const frame = useCurrentFrame();
  const k = Math.floor(frame / 2);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        mixBlendMode: "overlay",
        backgroundImage: `url(${staticFile("images/csn/grain.png")})`,
        backgroundSize: "256px 256px",
        backgroundPosition: `${Math.floor(random(`gx${k}`) * 256)}px ${Math.floor(random(`gy${k}`) * 256)}px`,
      }}
    />
  );
};

// Editorial furniture from the reference: header label + number, tiny
// text blocks, crosshairs, footer tags and a barcode.
export const Furniture: React.FC<{ label: string; index: string; dark?: boolean }> = ({ label, index, dark = false }) => {
  const col = dark ? "rgba(255,255,255,0.85)" : C.ink;
  const soft = dark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.45)";
  const lines = (n: number, w: number) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ height: 4, width: w - (i % 2) * 30, backgroundColor: soft, borderRadius: 2 }} />
      ))}
    </div>
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 56, top: 64, fontFamily: C.sans, fontWeight: 800, fontSize: 30, color: col, letterSpacing: 1 }}>{label}</div>
      <div style={{ position: "absolute", left: 56, top: 108 }}>{lines(2, 170)}</div>
      <div style={{ position: "absolute", left: 420, top: 70 }}>{lines(4, 230)}</div>
      <div style={{ position: "absolute", right: 56, top: 62, fontFamily: C.sans, fontStyle: "italic", fontWeight: 800, fontSize: 34, color: col }}>{index}</div>
      {[
        [150, 330],
        [930, 560],
        [140, 1180],
      ].map(([x, y]) => (
        <div key={`${x}${y}`} style={{ position: "absolute", left: x, top: y, fontFamily: C.sans, fontSize: 34, color: soft, fontWeight: 300 }}>+</div>
      ))}
      <div style={{ position: "absolute", left: 56, bottom: 60, display: "flex", gap: 2 }}>
        {Array.from({ length: 28 }, (_, i) => (
          <div key={i} style={{ width: random(`b${i}`) > 0.5 ? 4 : 2, height: 34, backgroundColor: col, marginRight: random(`g${i}`) > 0.6 ? 3 : 1 }} />
        ))}
      </div>
      <div style={{ position: "absolute", right: 56, bottom: 62, fontFamily: C.sans, fontWeight: 700, fontSize: 18, color: soft, textAlign: "right", lineHeight: 1.4 }}>
        MPSC · GROUP C
        <br />
        CSN CAREER ACADEMY
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- 3D props ---
// A 3D book (front cover + spine + page block) that flies in and spins.
export const Book3D: React.FC<{ title: string; color: string; x: number; y: number; at: number; rotY?: number; struck?: number; scale?: number }> = ({ title, color, x, y, at, rotY = -28, struck = -1, scale = 1 }) => {
  const frame = useCurrentFrame();
  const s = useSpr(at, 13);
  const W = 230 * scale;
  const H = 310 * scale;
  const D = 46 * scale;
  const spin = rotY + (1 - s) * -120 + Math.sin((frame - at) / 30) * 6;
  const strike = struck >= 0 ? interpolate(frame, [struck, struck + 10], [0, 1], { ...clamp, easing: EASE }) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: H, perspective: 1200, translate: `0px ${(1 - s) * 400}px`, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(10deg) rotateY(${spin}deg)` }}>
        {/* cover */}
        <div style={{ position: "absolute", inset: 0, transform: `translateZ(${D / 2}px)`, background: `linear-gradient(145deg, ${color}, #000 160%)`, borderRadius: 6, boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.25)", display: "flex", alignItems: "flex-end", padding: 18, boxSizing: "border-box" }}>
          <div style={{ fontFamily: C.condensed, fontSize: 52 * scale, color: "#fff", lineHeight: 0.95, textTransform: "uppercase" }}>{title}</div>
        </div>
        {/* pages */}
        <div style={{ position: "absolute", top: 6, bottom: 6, left: W - D / 2 - 4, width: D - 4, transform: `rotateY(90deg) translateZ(${0}px)`, background: "repeating-linear-gradient(90deg, #f4f1e8 0 3px, #ddd8c8 3px 4px)" }} />
        {/* spine */}
        <div style={{ position: "absolute", top: 0, bottom: 0, left: -D / 2, width: D, transform: "rotateY(-90deg)", backgroundColor: color, filter: "brightness(0.7)" }} />
        {/* back */}
        <div style={{ position: "absolute", inset: 0, transform: `translateZ(${-D / 2}px) rotateY(180deg)`, backgroundColor: color, filter: "brightness(0.6)", borderRadius: 6 }} />
      </div>
      {/* "never read" strike */}
      <div style={{ position: "absolute", left: -20, right: -20, top: "48%", height: 12, backgroundColor: "#e11d2e", rotate: "-12deg", transformOrigin: "0% 50%", scale: `${strike} 1`, borderRadius: 6, boxShadow: "0 4px 10px rgba(0,0,0,0.3)" }} />
      <div style={{ position: "absolute", left: "10%", right: "10%", bottom: -40, height: 30, borderRadius: "50%", backgroundColor: "rgba(0,0,0,0.25)", filter: "blur(12px)" }} />
    </div>
  );
};

// A 3D smartphone; children render on its screen.
export const Phone3D: React.FC<{ x: number; y: number; w: number; at: number; tilt?: number; children: React.ReactNode }> = ({ x, y, w, at, tilt = -22, children }) => {
  const frame = useCurrentFrame();
  const s = useSpr(at, 14);
  const h = w * 2.05;
  const ry = tilt * (0.4 + 0.6 * (1 - s)) + Math.sin((frame - at) / 40) * 5;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1400, opacity: Math.min(1, s * 1.5), translate: `0px ${(1 - s) * 500}px` }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${ry}deg) rotateX(8deg) rotateZ(${(1 - s) * -14}deg)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: w * 0.14, background: "linear-gradient(160deg, #3a3a3a, #0b0b0b)", boxShadow: `${C.shadow}, inset 0 0 0 3px #555` }} />
        <div style={{ position: "absolute", inset: w * 0.045, borderRadius: w * 0.11, overflow: "hidden", backgroundColor: "#fff", transform: "translateZ(1px)" }}>{children}</div>
        <div style={{ position: "absolute", left: "38%", width: "24%", top: w * 0.07, height: w * 0.06, borderRadius: 99, backgroundColor: "#0b0b0b", transform: "translateZ(2px)" }} />
        {/* glass reflection */}
        <div style={{ position: "absolute", inset: w * 0.045, borderRadius: w * 0.11, background: "linear-gradient(115deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 35%)", transform: "translateZ(3px)" }} />
      </div>
    </div>
  );
};

// Circular brand coin that flips in (3D) — the CSN logo.
export const LogoCoin: React.FC<{ x: number; y: number; d: number; at: number; spinOn?: boolean }> = ({ x, y, d, at, spinOn = true }) => {
  const frame = useCurrentFrame();
  const s = useSpr(at, 12);
  const flip = (1 - s) * 540 + (spinOn ? Math.sin((frame - at) / 25) * 8 : 0);
  return (
    <div style={{ position: "absolute", left: x - d / 2, top: y - d / 2, width: d, height: d, perspective: 1600, scale: `${0.3 + 0.7 * s}`, opacity: Math.min(1, s * 2) }}>
      <div style={{ position: "absolute", inset: 0, transform: `rotateY(${flip}deg)`, borderRadius: "50%", overflow: "hidden", boxShadow: `${C.shadow}, 0 0 0 8px #fff`, backgroundColor: "#fff" }}>
        <Img src={staticFile("images/csn/csn-career-academy-logo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", scale: "1.04" }} />
      </div>
    </div>
  );
};

// Tilted 3D card (glass/paper) with a soft shadow.
export const Card3D: React.FC<{ x: number; y: number; w: number; h: number; at: number; from?: "left" | "right" | "up"; rot?: number; dark?: boolean; children: React.ReactNode }> = ({ x, y, w, h, at, from = "right", rot = -6, dark = false, children }) => {
  const s = useSpr(at, 15);
  const off = (1 - s) * 700;
  const t = from === "left" ? `${-off}px 0px` : from === "right" ? `${off}px 0px` : `0px ${off}px`;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, perspective: 1200, translate: t, opacity: Math.min(1, s * 1.6) }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `rotateY(${rot * (1 - 0.5 * s) + (1 - s) * (from === "left" ? 50 : -50)}deg) rotateX(4deg)`,
          borderRadius: 22,
          backgroundColor: dark ? C.navy : "#ffffff",
          boxShadow: C.shadow,
          border: dark ? `2px solid ${C.saffron}` : "1px solid rgba(0,0,0,0.08)",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Word-by-word kinetic text in the reference manner (rise + unblur).
export const Kinetic: React.FC<{ words: { t: string; at: number; style?: React.CSSProperties }[]; style?: React.CSSProperties; exitAt?: number }> = ({ words, style, exitAt = 0 }) => {
  const frame = useCurrentFrame();
  const out = exitAt ? interpolate(frame, [exitAt, exitAt + 8], [1, 0], clamp) : 1;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "center", columnGap: 18, opacity: out, filter: out < 1 ? `blur(${(1 - out) * 10}px)` : undefined, ...style }}>
      {words.map((w, i) => {
        const p = interpolate(frame, [w.at, w.at + 8], [0, 1], { ...clamp, easing: EASE });
        return (
          <span key={i} style={{ display: "inline-block", opacity: p, translate: `0px ${(1 - p) * 24}px`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined, ...w.style }}>
            {w.t}
          </span>
        );
      })}
    </div>
  );
};
