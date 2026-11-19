import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { assertNotReference } from "../../workflow/media";
import { segmentsOf, srcToOut, type Edl } from "../edl";
import { clamp, EASE, LightSweep, useSpring } from "./DocKit";
import { CAPTION_Y, DOC, FACE, FACT } from "./theme";

// --------------------------------------------------------- colour grade ---
// Warm documentary grade on Sam's REAL footage: exposure +, contrast up,
// gentle warmth (red +2 %, blue −4 %), mild clarity (unsharp kernel), no skin
// smoothing, no heavy saturation.
export const DocGrade: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="doc-grade" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1.02 0 0 0 0.006  0 1 0 0 0.003  0 0 0.96 0 0  0 0 0 1 0" />
      <feConvolveMatrix order="3" kernelMatrix="0 -0.18 0  -0.18 1.72 -0.18  0 -0.18 0" preserveAlpha="true" />
    </filter>
  </svg>
);
const GRADE = "url(#doc-grade) contrast(1.08) saturate(1.04) brightness(1.03)";

// ------------------------------------------------------------ face cam ---
// Circular face cam, bottom-right, 480 px (reference ≈ 405 px +18 %).
// Gold ring with a thin tricolour arc, soft shadow. Cut per the EDL; every
// other jump cut punches in to 107 % around the face.
export const DocFaceCam: React.FC<{
  src: string;
  edl: Edl;
  offset: number;
  source: { width: number; height: number; faceX: number; faceY: number };
  hidden: { from: number; to: number }[]; // edited-timeline frames where it hides
}> = ({ src, edl, offset, source, hidden }) => {
  assertNotReference(src, "DocFaceCam");
  const frame = useCurrentFrame();
  const d = FACE.d;
  // visibility: enter at content start, exit/enter around hidden ranges
  let vis = interpolate(frame, [offset - 10, offset + 6], [0, 1], { ...clamp, easing: EASE });
  for (const h of hidden) {
    const a = offset + h.from;
    const b = offset + h.to;
    vis = Math.min(vis, interpolate(frame, [a - 8, a, b, b + 10], [1, 0, 0, 1], clamp));
  }
  // fit the source so the face sits in the circle: head ≈ 62 % of diameter
  const scale = Math.max(d / source.width, (d * 0.62) / (source.height * 0.3));
  const boxW = source.width * scale;
  const boxH = source.height * scale;
  const left = Math.min(0, Math.max(d - boxW, d / 2 - source.faceX * boxW));
  const top = Math.min(0, Math.max(d - boxH, d * 0.47 - source.faceY * boxH));
  const ring = 9;
  const spin = frame * 0.25;
  return (
    <div
      style={{
        position: "absolute",
        left: FACE.cx - d / 2 - ring,
        top: FACE.cy - d / 2 - ring,
        width: d + ring * 2,
        height: d + ring * 2,
        opacity: vis,
        scale: `${0.82 + 0.18 * vis}`,
        filter: "drop-shadow(0 26px 40px rgba(0,0,0,0.55))",
      }}
    >
      <svg width={d + ring * 2} height={d + ring * 2} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="gold-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff1c9" />
            <stop offset="35%" stopColor={DOC.gold} />
            <stop offset="70%" stopColor="#9a6a1b" />
            <stop offset="100%" stopColor={DOC.goldBright} />
          </linearGradient>
        </defs>
        <circle cx={d / 2 + ring} cy={d / 2 + ring} r={d / 2 + ring / 2} fill="none" stroke="url(#gold-ring)" strokeWidth={ring} />
        <g transform={`rotate(${spin} ${d / 2 + ring} ${d / 2 + ring})`}>
          <circle cx={d / 2 + ring} cy={d / 2 + ring} r={d / 2 + ring / 2} fill="none" stroke={DOC.saffron} strokeWidth={3} strokeDasharray={`${Math.PI * d * 0.08} ${Math.PI * d}`} />
          <circle cx={d / 2 + ring} cy={d / 2 + ring} r={d / 2 + ring / 2} fill="none" stroke="#ffffff" strokeWidth={3} strokeDasharray={`${Math.PI * d * 0.08} ${Math.PI * d}`} strokeDashoffset={-Math.PI * d * 0.09} />
          <circle cx={d / 2 + ring} cy={d / 2 + ring} r={d / 2 + ring / 2} fill="none" stroke={DOC.green} strokeWidth={3} strokeDasharray={`${Math.PI * d * 0.08} ${Math.PI * d}`} strokeDashoffset={-Math.PI * d * 0.18} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: ring, top: ring, width: d, height: d, borderRadius: "50%", overflow: "hidden", clipPath: "circle(50% at 50% 50%)", backgroundColor: "#1a1a1a" }}>
        <DocGrade />
        {segmentsOf(edl).map((s, i) => (
          <Sequence key={s.srcStart} from={offset + s.outStart} durationInFrames={s.srcEnd - s.srcStart} name={`Cut ${i + 1}`}>
            <div style={{ position: "absolute", left, top, width: boxW, height: boxH, scale: i % 2 ? "1.07" : "1", transformOrigin: `${source.faceX * 100}% ${source.faceY * 100}%` }}>
              <Video name="Sam (original)" src={staticFile(src)} trimBefore={s.srcStart} muted objectFit="cover" style={{ width: "100%", height: "100%", filter: GRADE }} />
            </div>
          </Sequence>
        ))}
        <AbsoluteFill style={{ boxShadow: "inset 0 0 50px rgba(0,0,0,0.35)", borderRadius: "50%" }} />
      </div>
    </div>
  );
};

// ------------------------------------------------------------- captions ---
// White bold Mukta, gold keywords, translucent navy strip, word-by-word
// reveal with upward motion and a small scale; max two lines.
export type Cap = { text: string; from: number; to: number };

const CaptionLine: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  let on = false;
  const words = text.split(/\s+/).filter(Boolean).map((raw) => {
    if (raw.startsWith("*")) on = true;
    const w = { t: raw.replace(/\*/g, ""), key: on };
    if (/\*[,.?!।…]*$/.test(raw)) on = false;
    return w;
  });
  const weights = words.map((w) => Math.max(2, [...w.t].length));
  const total = weights.reduce((a, b) => a + b, 0);
  const span = Math.min(dur * 0.85, 54);
  const out = interpolate(frame, [dur - 5, dur], [1, 0], clamp);
  const box = interpolate(frame, [0, 6], [0, 1], { ...clamp, easing: EASE });
  let acc = 0;
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: 15,
        rowGap: 0,
        maxWidth: 960,
        padding: "10px 26px 14px",
        borderRadius: 16,
        backgroundColor: `rgba(5,11,28,${0.62 * box})`,
        boxShadow: `0 10px 30px rgba(0,0,0,${0.35 * box})`,
        opacity: out,
        fontFamily: DOC.sans,
        fontWeight: 800,
        fontSize: 54,
        lineHeight: 1.28,
      }}
    >
      {words.map((w, i) => {
        const at = (acc / total) * span;
        acc += weights[i];
        const p = interpolate(frame, [at - 1, at + 6], [0, 1], { ...clamp, easing: EASE });
        return (
          <span
            key={`${w.t}-${i}`}
            style={{
              display: "inline-block",
              color: w.key ? DOC.goldBright : DOC.text,
              opacity: p,
              translate: `0px ${(1 - p) * 18}px`,
              scale: `${0.9 + 0.1 * p}`,
              textShadow: "0 3px 10px rgba(0,0,0,0.7)",
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

export const DocCaptions: React.FC<{ captions: Cap[]; edl: Edl; offset: number }> = ({ captions, edl, offset }) => (
  <>
    {captions.map((c) => {
      const from = srcToOut(edl, c.from);
      const to = Math.max(from + 8, srcToOut(edl, c.to));
      return (
        <Sequence key={c.from} from={offset + from} durationInFrames={to - from} name={`Caption ${c.text.slice(0, 20)}`}>
          <div style={{ position: "absolute", left: 40, right: 40, top: CAPTION_Y, translate: "0px -50%", display: "flex", justifyContent: "center" }}>
            <CaptionLine text={c.text} dur={to - from} />
          </div>
        </Sequence>
      );
    })}
  </>
);

// ----------------------------------------------------------- key facts ---
// Panel to the left of the face cam: the current verified key fact.
export type Fact = { from: number; big: string; small: string };

const FactCard: React.FC<{ fact: Fact; dur: number }> = ({ fact, dur }) => {
  const frame = useCurrentFrame();
  const s = useSpring(0, 15);
  const out = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  const bar = interpolate(frame, [4, 22], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", left: FACT.x, top: FACT.y, width: FACT.w, height: FACT.h, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14, opacity: Math.min(s * 1.4, out), translate: `${(1 - s) * -80}px 0px` }}>
      <div style={{ height: 5, width: 160 * bar, borderRadius: 3, background: `linear-gradient(90deg, ${DOC.saffron}, #fff, ${DOC.green})` }} />
      <div style={{ position: "relative", overflow: "hidden", padding: "14px 4px 10px", fontFamily: DOC.serif, fontWeight: 800, fontSize: [...fact.big].length > 14 ? 52 : 74, lineHeight: 1.5, color: DOC.goldBright, textShadow: "0 0 24px rgba(255,200,100,0.35)" }}>
        {fact.big}
        <LightSweep at={10} dur={20} />
      </div>
      <div style={{ fontFamily: DOC.sans, fontWeight: 700, fontSize: 34, color: DOC.textSoft, lineHeight: 1.25 }}>{fact.small}</div>
    </div>
  );
};

export const DocFacts: React.FC<{ facts: Fact[]; edl: Edl; offset: number; hidden: { from: number; to: number }[] }> = ({ facts, edl, offset, hidden }) => (
  <>
    {facts.map((f, i) => {
      let from = srcToOut(edl, f.from);
      const to = i + 1 < facts.length ? srcToOut(edl, facts[i + 1].from) : edl.keptFrames;
      for (const h of hidden) if (from >= h.from && from < h.to) from = h.to;
      if (to - from < 10) return null;
      return (
        <Sequence key={f.from} from={offset + from} durationInFrames={to - from} name={`Fact ${f.big}`}>
          <FactCard fact={f} dur={to - from} />
        </Sequence>
      );
    })}
  </>
);
