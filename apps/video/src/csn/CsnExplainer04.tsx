import { Audio, Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { assertNotReference } from "../workflow/media";
import { segmentsOf, srcToOut } from "../series/edl";
import type { Mode } from "./data";
import { CSN02 } from "./data02";
import { Book3D, C, Card3D, clamp, EASE, Furniture, Grain, Kinetic, LogoCoin, PaperCanvas, Phone3D, useSpr } from "./kit";

// CSN Academy explainer 04 — "Nursing → MPSC Group C". Same editorial-3D
// language as the CSN promo (reference: paper grid, condensed/wide/didone
// type, blur-in transitions, white flash), plus POP IMAGES: photo cut-outs
// with a white border and a soft shadow that spring in on the spoken word.
const D = CSN02;
const at = (sec: number) => srcToOut(D.edl, sec);
const END = D.edl.keptFrames;
const OUTRO = 90;
export const CSN04_DURATION = END + OUTRO;

// ------------------------------------------------------------ layout ---
type Rect = { x: number; y: number; w: number; h: number; r: number };
const FULL: Rect = { x: 0, y: 330, w: 1080, h: 1590, r: 0 };
const SPLIT: Rect = { x: 60, y: 790, w: 960, h: 1070, r: 36 };
const RECT: Record<Mode, Rect> = { full: FULL, split: SPLIT };
const G = { x: 60, y: 160, w: 960, h: 600 };
const starts = D.beats.map((b) => at(b.from));
const modeChanges = starts.filter((s, i) => i > 0 && D.beats[i].mode !== D.beats[i - 1].mode);

const rectAt = (f: number): Rect => {
  let i = starts.filter((s) => f >= s).length - 1;
  if (i < 0) i = 0;
  const cur = RECT[D.beats[i].mode];
  const prev = i > 0 ? RECT[D.beats[i - 1].mode] : cur;
  const p = interpolate(f, [starts[i], starts[i] + 14], [0, 1], { ...clamp, easing: EASE });
  const l = (a: number, b: number) => a + (b - a) * p;
  return { x: l(prev.x, cur.x), y: l(prev.y, cur.y), w: l(prev.w, cur.w), h: l(prev.h, cur.h), r: l(prev.r, cur.r) };
};

// ------------------------------------------------------------- grade ---
// Bright room footage: lift mids slightly, gentle warmth on skin, a touch
// of contrast and clarity; whites kept clean. No skin smoothing.
const Grade: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="csn04-grade" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1.03 0 0 0 0.004  0 1.0 0 0 0.0  0 0 0.95 0 0.006  0 0 0 1 0" />
      <feConvolveMatrix order="3" kernelMatrix="0 -0.15 0  -0.15 1.6 -0.15  0 -0.15 0" preserveAlpha="true" />
    </filter>
  </svg>
);
const GRADE = "url(#csn04-grade) contrast(1.1) saturate(1.08) brightness(1.02)";

// Presenter's ORIGINAL footage — whole face, full-screen or a large card.
const FaceLayer: React.FC = () => {
  assertNotReference(D.rawVideo, "FaceLayer");
  const frame = useCurrentFrame();
  const r = rectAt(frame);
  const scale = Math.max(r.w / D.source.width, r.h / D.source.height);
  const bw = D.source.width * scale;
  const bh = D.source.height * scale;
  const left = Math.min(0, Math.max(r.w - bw, r.w / 2 - D.source.faceX * bw));
  const top = Math.min(0, Math.max(r.h - bh, r.h * 0.34 - D.source.faceY * bh));
  const out = interpolate(frame, [END - 6, END + 6], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, overflow: "hidden", boxShadow: r.r > 1 ? C.shadow : undefined, opacity: out, backgroundColor: "#222" }}>
      <Grade />
      {segmentsOf(D.edl).map((s, i) => (
        <Sequence key={s.srcStart} from={s.outStart} durationInFrames={s.srcEnd - s.srcStart} name={`Cut ${i + 1}`}>
          <div style={{ position: "absolute", left, top, width: bw, height: bh, scale: i % 2 ? "1.08" : "1", transformOrigin: `${D.source.faceX * 100}% ${D.source.faceY * 100}%` }}>
            <Video name="Presenter (original)" src={staticFile(D.rawVideo)} trimBefore={s.srcStart} muted objectFit="cover" style={{ width: "100%", height: "100%", filter: GRADE }} />
          </div>
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.32) 100%)" }} />
      <AbsoluteFill style={{ opacity: r.r < 1 ? 1 : 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.55) 100%)" }} />
    </div>
  );
};

// ------------------------------------------------------------ helpers ---
type Rel = (sec: number) => number;
const Lead: React.FC<{ t: string; at: number; size?: number; light?: boolean }> = ({ t, at: a, size = 40, light }) => (
  <Kinetic words={[{ t, at: a }]} style={{ fontFamily: C.sans, fontStyle: "italic", fontWeight: 700, fontSize: size, color: light ? "#fff" : C.ink }} />
);
const Wide: React.FC<{ t: string; at: number; size?: number; color?: string; outline?: boolean }> = ({ t, at: a, size = 74, color = C.ink, outline }) => {
  const frame = useCurrentFrame();
  const track = interpolate(frame, [a, a + 20], [40, 6], { ...clamp, easing: EASE });
  const p = interpolate(frame, [a, a + 10], [0, 1], clamp);
  return <div style={{ fontFamily: C.wide, fontWeight: outline ? 300 : 900, fontSize: size, letterSpacing: track, color: outline ? "transparent" : color, WebkitTextStroke: outline ? `2px ${color}` : undefined, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, whiteSpace: "nowrap", textAlign: "center" }}>{t}</div>;
};
const Didone: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 150, color = C.ink }) => {
  const s = useSpr(a, 14);
  return <div style={{ fontFamily: C.didone, fontStyle: "italic", fontWeight: 800, fontSize: size, lineHeight: 0.95, color, scale: `${0.7 + 0.3 * s}`, opacity: Math.min(1, s * 1.5), letterSpacing: -2, textAlign: "center", whiteSpace: "nowrap", textShadow: color === "#fff" ? "0 8px 30px rgba(0,0,0,0.5)" : undefined }}>{t}</div>;
};
const Big: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 230, color = C.ink }) => {
  const s = useSpr(a, 12);
  return <div style={{ fontFamily: C.condensed, fontSize: size, lineHeight: 0.9, color, scale: `${1.4 - 0.4 * s}`, opacity: Math.min(1, s * 1.6), filter: s < 0.9 ? `blur(${(1 - s) * 14}px)` : undefined, textAlign: "center", whiteSpace: "nowrap", textShadow: color === "#fff" ? "0 10px 40px rgba(0,0,0,0.6)" : undefined }}>{t}</div>;
};
const Mr: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 50, color = C.ink }) => (
  <Kinetic words={[{ t, at: a, style: { fontFamily: C.mr, fontWeight: 800, fontSize: size, color } }]} />
);
const Box: React.FC<{ x?: number; y: number; w?: number; children: React.ReactNode }> = ({ x = G.x, y, w = G.w, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>{children}</div>
);
const Chip: React.FC<{ t: string; at: number; color: string; size?: number; mr?: boolean }> = ({ t, at: a, color, size = 26, mr }) => {
  const s = useSpr(a, 11);
  return <div style={{ padding: "12px 24px", borderRadius: 999, backgroundColor: color, color: "#fff", fontFamily: mr ? C.mr : C.wide, fontWeight: mr ? 800 : 700, fontSize: size, scale: `${s}`, boxShadow: C.shadow, whiteSpace: "nowrap" }}>{t}</div>;
};
const Check: React.FC<{ label: string; at: number; x?: number; y: number; w?: number; dark?: boolean; n?: string }> = ({ label, at: a, x = 130, y, w = 820, dark, n = "✓" }) => (
  <Card3D x={x} y={y} w={w} h={112} at={a} dark={dark} rot={-4}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, height: "100%", padding: "0 26px" }}>
      <div style={{ width: 64, height: 64, flex: "none", borderRadius: "50%", backgroundColor: C.saffron, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: C.wide, fontSize: 32, fontWeight: 900 }}>{n}</div>
      <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 42, color: dark ? "#fff" : C.ink, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  </Card3D>
);

// POP IMAGE — springs in (overshoot), tilts, floats; photo = white-bordered
// print with shadow, cut-out PNG = white sticker outline + shadow.
const Pop: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; rot?: number; cutout?: boolean; tag?: string }> = ({ src, x, y, w, h, at: a, rot = -6, cutout, tag }) => {
  const frame = useCurrentFrame();
  const s = useSpr(a, 9);
  const fl = Math.sin((frame - a) / 22) * 6;
  const common: React.CSSProperties = { position: "absolute", left: x, top: y, width: w, height: h, scale: `${0.15 + 0.85 * s}`, rotate: `${rot * s + (1 - s) * 25}deg`, opacity: Math.min(1, s * 2.2), translate: `0px ${fl}px` };
  if (cutout) {
    const o = "#fff";
    return (
      <div style={common}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain", filter: `drop-shadow(5px 0 0 ${o}) drop-shadow(-5px 0 0 ${o}) drop-shadow(0 5px 0 ${o}) drop-shadow(0 -5px 0 ${o}) drop-shadow(0 22px 26px rgba(0,0,0,0.35))` }} />
      </div>
    );
  }
  return (
    <div style={{ ...common, padding: 12, paddingBottom: tag ? 54 : 12, backgroundColor: "#fff", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.32), 0 6px 14px rgba(0,0,0,0.18)", boxSizing: "border-box" }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 3, filter: "contrast(1.05) saturate(1.05)" }} />
      {tag ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center", fontFamily: C.mr, fontWeight: 800, fontSize: 30, color: C.ink }}>{tag}</div> : null}
      <div style={{ position: "absolute", left: "50%", top: -16, width: 120, height: 34, translate: "-50% 0px", rotate: "-4deg", backgroundColor: "rgba(243,156,18,0.55)" }} />
    </div>
  );
};

const PdfIcon: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at: a }) => {
  const s = useSpr(a, 9);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 230, height: 290, scale: `${0.2 + 0.8 * s}`, rotate: `${8 * s + (1 - s) * -30}deg`, opacity: Math.min(1, s * 2), perspective: 1000 }}>
      <div style={{ position: "absolute", inset: 0, transform: `rotateY(${(1 - s) * 180 - 12}deg)`, backgroundColor: "#fff", borderRadius: 14, boxShadow: C.shadow, clipPath: "polygon(0 0, 72% 0, 100% 22%, 100% 100%, 0 100%)" }}>
        <div style={{ position: "absolute", right: 0, top: 0, width: "28%", height: "22%", background: "linear-gradient(225deg, transparent 50%, #e5e5e5 50%)" }} />
        {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 26, right: 40, top: 60 + i * 26, height: 10, borderRadius: 5, backgroundColor: "#e2e2e2" }} />)}
        <div style={{ position: "absolute", left: -10, right: 30, top: 150, height: 80, borderRadius: 10, backgroundColor: "#e11d2e", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: C.condensed, fontSize: 70, color: "#fff", letterSpacing: 4 }}>PDF</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------- beats ---
const Hook: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const arrow = interpolate(frame, [rel(1.36), rel(2.0)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Pop src="images/csn/pop/stethoscope.png" x={70} y={G.y + 30} w={300} h={360} at={rel(0.3)} rot={-10} cutout />
      <div style={{ position: "absolute", left: 90, top: G.y + 420, width: 260 }}><Wide t="NURSING" at={rel(0.4)} size={40} /></div>
      <svg width={180} height={80} style={{ position: "absolute", left: 360, top: G.y + 200 }}>
        <path d="M6 40 L150 40" stroke={C.saffronDeep} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} fill="none" />
        <path d="M128 16 L160 40 L128 64" stroke={C.saffronDeep} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={arrow > 0.9 ? 1 : 0} />
      </svg>
      <Pop src="images/csn/pop/mantralaya.jpg" x={560} y={G.y + 20} w={430} h={330} at={rel(1.4)} rot={5} tag="सरकारी नोकरी" />
      <Box x={540} y={G.y + 400} w={480}>
        <Didone t="the Dream." at={rel(2.34)} size={96} />
      </Box>
    </>
  );
};

const Hello: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={100}>
    <Mr t="नमस्कार मित्रांनो" at={rel(5.6)} size={52} />
    <div style={{ display: "flex", gap: 16, marginTop: 6 }}>
      <Chip t="NURSING KNOWLEDGE ✓" at={rel(7.9)} color={C.navy} size={30} />
    </div>
  </Box>
);

const Question: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const q = useSpr(rel(13.57), 9);
  const spin = (1 - q) * 300 + Math.sin(frame / 18) * 14;
  return (
    <>
      <Box x={60} y={G.y + 10} w={560}>
        <Wide t="MPSC" at={rel(9.73)} size={92} color={C.navy} />
        <Wide t="GS STUDY" at={rel(10.43)} size={40} outline />
        <div style={{ display: "flex", gap: 18, marginTop: 30 }}>
          <Chip t="कुठून?" at={rel(11.27)} color={C.ink} size={44} mr />
          <Chip t="कसा?" at={rel(12.19)} color={C.saffronDeep} size={44} mr />
        </div>
      </Box>
      <div style={{ position: "absolute", left: 650, top: G.y - 10, width: 330, height: 520, perspective: 1200, scale: `${0.3 + 0.7 * q}`, opacity: Math.min(1, q * 2) }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${spin}deg)` }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ position: "absolute", inset: 0, transform: `translateZ(${i * 6 - 15}px)`, fontFamily: C.didone, fontStyle: "italic", fontWeight: 800, fontSize: 520, lineHeight: 0.95, textAlign: "center", color: i === 5 ? C.saffron : C.saffronDeep, filter: i < 5 ? "brightness(0.7)" : undefined }}>?</div>
          ))}
        </div>
      </div>
    </>
  );
};

const Syllabus: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const panic = rel(21.09);
  const shake = frame >= panic && frame < panic + 14 ? Math.sin(frame * 2.6) * 10 : 0;
  return (
    <div style={{ position: "absolute", inset: 0, translate: `${shake}px 0px` }}>
      <Book3D title="इतिहास" color="#7a1f1f" x={80} y={G.y + 20} at={rel(15.24)} rotY={-30} scale={0.78} />
      <Book3D title="भूगोल" color="#0f5b4a" x={300} y={G.y + 40} at={rel(16.1)} rotY={-12} scale={0.78} />
      <Book3D title="राज्य-शास्त्र" color={C.navy} x={520} y={G.y + 20} at={rel(16.52)} rotY={10} scale={0.78} />
      <Pop src="images/csn/pop/books.jpg" x={760} y={G.y + 10} w={240} h={250} at={rel(19.89)} rot={8} />
      <div style={{ position: "absolute", left: 70, top: G.y + 340, width: 940, display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center" }}>
        <Chip t="MATHS" at={rel(17.57)} color={C.ink} />
        <Chip t="REASONING" at={rel(17.85)} color={C.saffronDeep} />
        <Chip t="SCIENCE" at={rel(18.43)} color="#0f5b4a" />
        <Chip t="CURRENT AFFAIRS" at={rel(18.97)} color="#7a1f1f" />
      </div>
      <Box y={G.y + 470}>
        <Kinetic words={[{ t: "एवढा मोठा अभ्यासक्रम", at: rel(19.49), style: { fontFamily: C.mr, fontWeight: 800, fontSize: 46, color: C.ink } }, { t: "= गोंधळ!", at: panic, style: { fontFamily: C.mr, fontWeight: 800, fontSize: 46, color: "#e11d2e" } }]} />
      </Box>
    </div>
  );
};

const Relax: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={96}>
    <Didone t="Relax." at={rel(21.95)} size={130} />
    <Mr t="काळजी करू नका" at={rel(22.15)} size={46} color={C.saffronDeep} />
  </Box>
);

const Batch: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const fast = rel(26.38);
  const lines = interpolate(frame, [fast - 2, fast + 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <LogoCoin x={230} y={G.y + 300} d={340} at={rel(23.4)} />
      <Box x={440} y={G.y + 50} w={580}>
        <Lead t="घेऊन येतेय" at={rel(24.28)} />
        <Wide t="MPSC GROUP C" at={rel(24.84)} size={46} color={C.navy} />
        <div style={{ position: "relative", marginTop: 20 }}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{ position: "absolute", right: "102%", top: 30 + i * 34, height: 8, width: 120 * lines * (1 - i * 0.18), borderRadius: 4, backgroundColor: i % 2 ? C.saffron : C.ink, opacity: 0.85 }} />
          ))}
          <div style={{ skewX: "-10deg" } as React.CSSProperties}>
            <Big t="FAST TRACK" at={fast} size={92} color={C.saffronDeep} />
          </div>
        </div>
        <Wide t="BATCH" at={rel(27.06)} size={62} />
      </Box>
    </>
  );
};

const Basics: React.FC<{ rel: Rel }> = ({ rel }) => {
  const steps = [
    { t: "BASIC", mr: "बेसिकपासून", a: 29.01 },
    { t: "SIMPLE", mr: "सोप्या पद्धतीने", a: 30.04 },
    { t: "EXAM FOCUS", mr: "परीक्षेच्या दृष्टीने", a: 30.94 },
  ];
  return (
    <>
      {steps.map((st, i) => <Step key={st.t} i={i} t={st.t} mr={st.mr} at={rel(st.a)} />)}
      <Pop src="images/csn/pop/exam-hall.jpg" x={720} y={G.y + 0} w={290} h={210} at={rel(31.2)} rot={6} />
      <Box x={600} y={G.y + 330} w={420}>
        <Lead t="योग्य ते" at={rel(32.26)} />
        <Didone t="Guidance" at={rel(33.08)} size={92} color={C.navy} />
      </Box>
    </>
  );
};
const Step: React.FC<{ i: number; t: string; mr: string; at: number }> = ({ i, t, mr, at: a }) => {
  const S = useSpr(a, 12);
  const top = i === 2;
  return (
    <div style={{ position: "absolute", left: 70 + i * 150, top: G.y + 400 - i * 130, width: 330, height: 120, perspective: 1000, opacity: Math.min(1, S * 2), translate: `0px ${(1 - S) * 200}px` }}>
      <div style={{ position: "absolute", inset: 0, transform: "rotateX(18deg) rotateY(-16deg)", borderRadius: 14, backgroundColor: top ? C.navy : "#fff", boxShadow: C.shadow, display: "flex", flexDirection: "column", justifyContent: "center", paddingLeft: 24, borderBottom: `10px solid ${top ? C.saffron : "#d9d9d9"}` }}>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 30, color: top ? "#fff" : C.ink, letterSpacing: 2 }}>{t}</div>
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 28, color: top ? C.saffron : C.inkSoft }}>{mr}</div>
      </div>
    </div>
  );
};

const Plan: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src="images/csn/pop/notebook.jpg" x={640} y={G.y - 10} w={360} h={250} at={rel(34.4)} rot={7} />
    <div style={{ position: "absolute", left: 640, top: G.y + 270, width: 360 }}>
      <Wide t="STUDY PLAN" at={rel(38.22)} size={40} color={C.saffronDeep} />
    </div>
    <Check label="कसा अभ्यास?" at={rel(34.64)} x={70} y={G.y + 0} w={540} n="1" />
    <Check label="काय वाचायचं?" at={rel(35.68)} x={70} y={G.y + 135} w={540} n="2" />
    <Check label="किती वाचायचं?" at={rel(36.72)} x={70} y={G.y + 270} w={540} n="3" />
    <Check label="नियोजन कसं?" at={rel(38.22)} x={70} y={G.y + 405} w={540} n="4" dark />
    <div style={{ position: "absolute", left: 640, top: G.y + 400, width: 360 }}>
      <Kinetic words={[{ t: "आम्ही सांगणार!", at: rel(40.71), style: { fontFamily: C.mr, fontWeight: 800, fontSize: 46, color: C.navy } }]} />
    </div>
  </>
);

const Challenge: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const hit = rel(43.53);
  const shake = frame >= hit && frame < hit + 10 ? Math.sin(frame * 3) * 8 : 0;
  return (
    <Box y={90}>
      <Lead t="एक छोटासा" at={rel(42.93)} />
      <div style={{ translate: `${shake}px 0px` }}>
        <Big t="CHALLENGE" at={hit} size={150} color={C.saffronDeep} />
      </div>
    </Box>
  );
};

const Comment: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const typed = Math.round(interpolate(frame, [rel(49.22), rel(49.7)], [0, 4], clamp));
  const sent = frame >= rel(50.08);
  return (
    <>
      <Phone3D x={90} y={G.y - 20} w={290} at={rel(48.6)} tilt={22}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#f5f5f5", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 14, gap: 10 }}>
          <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 18, color: C.ink, position: "absolute", top: 50, left: 18 }}>Comments</div>
          {sent ? (
            <div style={{ alignSelf: "flex-start", padding: "10px 16px", borderRadius: 16, backgroundColor: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.1)", fontFamily: C.wide, fontWeight: 900, fontSize: 28, color: C.navy }}>MPSC ❤️</div>
          ) : null}
          <div style={{ height: 54, borderRadius: 27, backgroundColor: "#fff", border: "2px solid #ddd", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: C.wide, fontWeight: 900, fontSize: 24, color: C.ink }}>
            {sent ? "" : "MPSC".slice(0, typed)}
            <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: C.saffron }}>|</span>
          </div>
        </div>
      </Phone3D>
      <Box x={420} y={G.y - 10} w={600}>
        <Chip t="नर्सिंग विद्यार्थी" at={rel(44.34)} color={C.navy} size={36} mr />
        <Chip t="+ इतर कोणतीही शाखा" at={rel(45.98)} color={C.ink} size={36} mr />
        <div style={{ marginTop: 16 }}>
          <Lead t="कमेंट करा" at={rel(48.8)} />
          <Big t="“MPSC”" at={rel(49.22)} size={118} color={C.saffronDeep} />
        </div>
      </Box>
      <div style={{ position: "absolute", left: 0, top: 0, scale: "0.78", transformOrigin: "0 0" }}><PdfIcon x={1100} y={G.y / 0.78 + 520} at={rel(51.26)} /></div>
      <div style={{ position: "absolute", left: 420, top: G.y + 500, width: 420 }}>
        <Kinetic words={[{ t: "PDF तुम्हाला!", at: rel(51.44), style: { fontFamily: C.mr, fontWeight: 800, fontSize: 44, color: C.ink } }]} />
      </div>
    </>
  );
};

const Tag: React.FC<{ rel: Rel }> = ({ rel }) => {
  const s = useSpr(rel(53.89), 10);
  return (
    <>
      <div style={{ position: "absolute", left: 80, top: G.y + 40, scale: `${s}`, opacity: Math.min(1, s * 2), rotate: "-5deg" }}>
        <div style={{ padding: "26px 40px", borderRadius: 30, backgroundColor: C.navy, boxShadow: C.shadow, fontFamily: C.wide, fontWeight: 900, fontSize: 64, color: "#fff" }}>
          <span style={{ color: C.saffron }}>@</span>मित्र
        </div>
        <div style={{ position: "absolute", left: 60, bottom: -26, width: 0, height: 0, borderLeft: "26px solid transparent", borderRight: "26px solid transparent", borderTop: `30px solid ${C.navy}` }} />
      </div>
      <div style={{ position: "absolute", left: 80, top: G.y + 230, width: 440 }}>
        <Wide t="TAG A FRIEND" at={rel(53.89)} size={40} />
      </div>
      <Pop src="images/csn/pop/mantralaya.jpg" x={560} y={G.y + 40} w={430} h={330} at={rel(55.95)} rot={-5} tag="सरकारी अधिकारी" />
      <Box x={60} y={G.y + 400} w={500}>
        <Lead t="ज्याला बघायचंय" at={rel(54.89)} />
        <Didone t="Officer." at={rel(56.41)} size={100} color={C.navy} />
      </Box>
    </>
  );
};

const Btn: React.FC<{ t: string; done: string; a: number; color: string }> = ({ t, done, a, color }) => {
  const frame = useCurrentFrame();
  const s = useSpr(a - 6, 12);
  const on = frame >= a + 3;
  return <div style={{ padding: "18px 36px", borderRadius: 16, backgroundColor: on ? "#1f9d55" : color, color: "#fff", fontFamily: C.wide, fontWeight: 900, fontSize: 34, boxShadow: C.shadow, scale: `${s * (frame >= a && frame < a + 4 ? 0.92 : 1)}`, whiteSpace: "nowrap" }}>{on ? done : t}</div>;
};

const Follow: React.FC<{ rel: Rel }> = ({ rel }) => {
  const f = rel(63.91);
  const sub = rel(64.71);
  return (
    <>
      <Check label="महत्त्वाचे अपडेट्स" at={rel(58.61)} x={70} y={G.y - 10} w={520} n="✓" />
      <Check label="अभ्यासाच्या टिप्स" at={rel(60.03)} x={70} y={G.y + 120} w={520} n="✓" />
      <Check label="परीक्षेचं मार्गदर्शन" at={rel(61.33)} x={70} y={G.y + 250} w={520} n="✓" dark />
      <LogoCoin x={800} y={G.y + 140} d={300} at={rel(62.09)} />
      <div style={{ position: "absolute", left: 60, top: G.y + 420, width: 960, display: "flex", gap: 24, justifyContent: "center" }}>
        <Btn t="FOLLOW" done="✓ FOLLOWING" a={f} color={C.navy} />
        <Btn t="▶ SUBSCRIBE" done="✓ SUBSCRIBED" a={sub} color="#e11d2e" />
      </div>
    </>
  );
};

const Share: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const one = useSpr(rel(67.2), 10);
  const needle = interpolate(frame, [rel(69.17), rel(69.9)], [-60, 20], { ...clamp, easing: EASE });
  return (
    <>
      <Box x={60} y={G.y} w={520}>
        <Lead t="लक्षात ठेवा" at={rel(66.06)} />
        <div style={{ scale: `${one}`, opacity: Math.min(1, one * 2), display: "flex", alignItems: "center", gap: 18, marginTop: 10 }}>
          <div style={{ width: 120, height: 120, borderRadius: "50%", backgroundColor: C.saffron, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: C.shadow }}>
            <svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" /></svg>
          </div>
          <div style={{ fontFamily: C.condensed, fontSize: 130, color: C.ink, lineHeight: 0.9 }}>1 SHARE</div>
        </div>
        <div style={{ marginTop: 30 }}>
          <Lead t="कोणाच्या तरी करिअरला" at={rel(68.07)} />
          <Didone t="New Direction" at={rel(69.17)} size={70} color={C.navy} />
        </div>
      </Box>
      <div style={{ position: "absolute", left: 620, top: G.y + 60, width: 380, height: 320 }}>
        <Pop src="images/csn/pop/compass.jpg" x={0} y={0} w={380} h={320} at={rel(68.67)} rot={6} />
        <div style={{ position: "absolute", left: 190, top: 170, width: 8, height: 120, translate: "-4px -120px", transformOrigin: "50% 100%", rotate: `${needle}deg`, backgroundColor: "#e11d2e", borderRadius: 4, opacity: interpolate(frame, [rel(69.0), rel(69.17)], [0, 1], clamp), boxShadow: "0 0 12px rgba(225,29,46,0.6)" }} />
      </div>
    </>
  );
};

const Brand: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <LogoCoin x={270} y={G.y + 280} d={420} at={rel(70.47)} />
    <Box x={500} y={G.y + 90} w={520}>
      <Wide t="CSN ACADEMY" at={rel(70.92)} size={46} color={C.navy} />
      <Lead t="म्हणजे" at={rel(71.16)} />
      <Didone t="Right" at={rel(73.8)} size={110} color={C.saffronDeep} />
      <Wide t="DIRECTION" at={rel(74.1)} size={52} />
    </Box>
  </>
);

const Thanks: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={120}>
    <Big t="THANK YOU!" at={rel(76.3)} size={116} />
    <Mr t="जास्तीत जास्त शेअर करा" at={rel(77.74)} size={42} color={C.saffronDeep} />
  </Box>
);

const VIEWS: Record<string, React.FC<{ rel: Rel }>> = {
  hook: Hook,
  hello: Hello,
  question: Question,
  syllabus: Syllabus,
  relax: Relax,
  batch: Batch,
  basics: Basics,
  plan: Plan,
  challenge: Challenge,
  comment: Comment,
  tag: Tag,
  follow: Follow,
  share: Share,
  brand: Brand,
  thanks: Thanks,
};

// Reference transitions: blur-in, blur/zoom-out; white flash on mode change.
const Shell: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const frame = useCurrentFrame();
  const i = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: EASE });
  const o = interpolate(frame, [dur - 7, dur], [0, 1], clamp);
  const blur = (1 - i) * 18 + o * 20;
  return <AbsoluteFill style={{ opacity: i * (1 - o), scale: `${1.06 - 0.06 * i + 0.08 * o}`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};
const WhiteFlash: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [0, 4, 12], [0, 0.85, 0], clamp);
  return <AbsoluteFill style={{ backgroundColor: "#fff", opacity: o, pointerEvents: "none" }} />;
};

// ----------------------------------------------------------- captions ---
const CaptionLine: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  let on = false;
  const ws = text.split(/\s+/).filter(Boolean).map((raw) => {
    const opens = raw.startsWith("*");
    if (opens) on = true;
    const w = { t: raw.replace(/\*/g, ""), k: on };
    if (raw.slice(opens ? 1 : 0).includes("*")) on = false;
    return w;
  });
  const wt = ws.map((w) => Math.max(2, [...w.t].length));
  const tot = wt.reduce((a, b) => a + b, 0);
  const span = Math.min(dur * 0.85, 50);
  const out = interpolate(frame, [dur - 4, dur], [1, 0], clamp);
  let acc = 0;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1640, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 14, opacity: out, fontFamily: C.mr, fontWeight: 800, fontSize: 56, lineHeight: 1.25 }}>
      {ws.map((w, i) => {
        const a = (acc / tot) * span;
        acc += wt[i];
        const p = interpolate(frame, [a - 1, a + 6], [0, 1], { ...clamp, easing: EASE });
        return (
          <span key={i} style={{ display: "inline-block", color: w.k ? C.saffron : "#fff", opacity: p, translate: `0px ${(1 - p) * 16}px`, scale: `${0.9 + 0.1 * p}`, textShadow: "0 3px 0 rgba(0,0,0,0.55), 0 0 18px rgba(0,0,0,0.6)", WebkitTextStroke: "1.5px rgba(0,0,0,0.6)" }}>
            {w.t}
          </span>
        );
      })}
    </div>
  );
};
const Captions: React.FC = () => (
  <>
    {D.captions.map((c) => {
      const from = at(c.from);
      const to = Math.max(from + 8, at(c.to));
      return (
        <Sequence key={c.from} from={from} durationInFrames={to - from} name={`Cap ${c.text.slice(0, 18)}`}>
          <CaptionLine text={c.text} dur={to - from} />
        </Sequence>
      );
    })}
  </>
);

// --------------------------------------------------------------- outro ---
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [20, 34], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <PaperCanvas />
      <LogoCoin x={540} y={760} d={620} at={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: t, translate: `0px ${(1 - t) * 30}px` }}>
        <div style={{ fontFamily: C.sans, fontWeight: 600, fontSize: 30, letterSpacing: 14, color: C.inkSoft }}>FOLLOW &amp; SUBSCRIBE</div>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 60, color: C.navy }}>CSN ACADEMY</div>
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 40, color: C.saffronDeep }}>कमेंटमध्ये लिहा: “MPSC”</div>
      </div>
      <Furniture label="CSN" index="00002" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- audio ---
const ExplainerAudio: React.FC = () => {
  assertNotReference(D.voice, "ExplainerAudio");
  const { durationInFrames } = useVideoConfig();
  const music = (f: number) => interpolate(f, [0, 8, END - 8, END + 10, durationInFrames - 20, durationInFrames], [0, 0.06, 0.06, 0.16, 0.16, 0], clamp);
  const pops = [0.3, 1.4, 19.89, 31.2, 34.4, 51.26, 55.95, 68.67];
  const sfx: [string, number, number, number?][] = [
    ...starts.slice(1).map((s) => ["whoosh", s - 10, 0.12] as [string, number, number]),
    ...modeChanges.map((s) => ["swipe", s - 2, 0.2, 14] as [string, number, number, number]),
    ...pops.map((p) => ["pin-tap", at(p), 0.3, 12] as [string, number, number, number]),
    ...[15.24, 16.1, 16.52].map((s) => ["paper-slide", at(s), 0.28, 18] as [string, number, number, number]),
    ["impact-soft", at(21.09), 0.22, 45],
    ["impact-soft", at(23.4), 0.26, 45],
    ["riser", at(25.4), 0.14],
    ["impact-soft", at(26.38), 0.26, 45],
    ...[34.64, 35.68, 36.72, 38.22].map((s) => ["tick", at(s), 0.22, 8] as [string, number, number, number]),
    ["impact-soft", at(43.53), 0.28, 45],
    ["tick", at(50.08), 0.25, 8],
    ["tick", at(63.91), 0.25, 8],
    ["tick", at(64.71), 0.25, 8],
    ["impact-soft", at(70.47), 0.24, 45],
    ["impact-soft", at(76.3), 0.24, 45],
    ["impact-soft", END + 4, 0.24, 45],
  ];
  return (
    <>
      <Track name="Voice (presenter, original, enhanced)">
        <Audio name="Voice (edited)" src={staticFile(D.voice)} />
      </Track>
      <Track name="Music (ducked)">
        <Audio name="Background music" src={staticFile("audio/music/background-music.mp3")} loop volume={music} />
      </Track>
      <Track name="SFX">
        {sfx.map(([n, f, v, d], i) => (
          <Audio key={`${n}${f}${i}`} name={`${n} @${f}`} src={staticFile(`audio/sfx/${n}.mp3`)} from={Math.max(0, f)} durationInFrames={d ?? 30} volume={v * 0.7} />
        ))}
      </Track>
    </>
  );
};

export const CsnExplainer04: React.FC = () => (
  <AbsoluteFill>
    <PaperCanvas />
    <Furniture label="CSN ACADEMY" index="00002" />
    <FaceLayer />
    {D.beats.map((b, i) => {
      const from = starts[i];
      const to = i + 1 < starts.length ? starts[i + 1] : END;
      const rel: Rel = (sec) => at(sec) - from;
      const View = VIEWS[b.kind];
      return (
        <Sequence key={b.kind} name={`Beat · ${b.kind}`} from={from} durationInFrames={to - from}>
          <Shell dur={to - from}>
            <View rel={rel} />
          </Shell>
        </Sequence>
      );
    })}
    <Captions />
    {modeChanges.map((f) => (
      <Sequence key={f} from={f - 4} durationInFrames={14} name="White flash">
        <WhiteFlash />
      </Sequence>
    ))}
    <Sequence name="Outro" from={END}>
      <Outro />
    </Sequence>
    <Grain />
    <ExplainerAudio />
  </AbsoluteFill>
);
