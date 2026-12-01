import { Audio, Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { assertNotReference } from "../workflow/media";
import { segmentsOf, srcToOut } from "../series/edl";
import type { Mode } from "./data";
import { CSN03 } from "./data03";
import { C, Card3D, clamp, EASE, Furniture, Grain, Kinetic, LogoCoin, PaperCanvas, useSpr } from "./kit";

// CSN Academy explainer 05 — "पुणे सार्वजनिक सभा" (MPSC history).
// Same editorial-3D language as explainer 04 (reference: paper grid,
// condensed/wide/didone type, blur-in transitions, white flash) with POP
// IMAGES cropped from Sam's own infographic (portraits, Pune scenes).
// Every fact on screen is one Sam SAYS in the video; nothing is added.
const D = CSN03;
const at = (sec: number) => srcToOut(D.edl, sec);
const END = D.edl.keptFrames;
const OUTRO = 90;
export const CSN05_DURATION = END + OUTRO;
const IMG = "images/csn/sabha/";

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
// Indoor room footage: warm skin a touch, cool the teal curtain slightly,
// gentle contrast and clarity; no skin smoothing.
const Grade: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="csn05-grade" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1.04 0 0 0 0.006  0 1.0 0 0 0.0  0 0 0.94 0 0.008  0 0 0 1 0" />
      <feConvolveMatrix order="3" kernelMatrix="0 -0.15 0  -0.15 1.6 -0.15  0 -0.15 0" preserveAlpha="true" />
    </filter>
  </svg>
);
const GRADE = "url(#csn05-grade) contrast(1.1) saturate(1.06) brightness(1.03)";

// Presenter's ORIGINAL footage — whole face, full-screen or a large card.
const FaceLayer: React.FC = () => {
  assertNotReference(D.rawVideo, "FaceLayer");
  const frame = useCurrentFrame();
  const r = rectAt(frame);
  const scale = Math.max(r.w / D.source.width, r.h / D.source.height);
  const bw = D.source.width * scale;
  const bh = D.source.height * scale;
  const left = Math.min(0, Math.max(r.w - bw, r.w / 2 - D.source.faceX * bw));
  const top = Math.min(0, Math.max(r.h - bh, r.h * 0.3 - D.source.faceY * bh));
  const out = interpolate(frame, [END - 6, END + 6], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, overflow: "hidden", boxShadow: r.r > 1 ? C.shadow : undefined, opacity: out, backgroundColor: "#222" }}>
      <Grade />
      {segmentsOf(D.edl).map((s, i) => (
        <Sequence key={s.srcStart} from={s.outStart} durationInFrames={s.srcEnd - s.srcStart} name={`Cut ${i + 1}`}>
          <div style={{ position: "absolute", left, top, width: bw, height: bh, scale: i % 2 ? "1.07" : "1", transformOrigin: `${D.source.faceX * 100}% ${D.source.faceY * 100}%` }}>
            <Video name="Presenter (original)" src={staticFile(D.rawVideo)} trimBefore={s.srcStart} muted objectFit="cover" style={{ width: "100%", height: "100%", filter: GRADE }} />
          </div>
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.32) 100%)" }} />
      <AbsoluteFill style={{ opacity: r.r < 1 ? 1 : 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.55) 100%)" }} />
    </div>
  );
};

// ------------------------------------------------------------ helpers ---
type Rel = (sec: number) => number;
const Lead: React.FC<{ t: string; at: number; size?: number }> = ({ t, at: a, size = 40 }) => (
  <Kinetic words={[{ t, at: a }]} style={{ fontFamily: C.sans, fontStyle: "italic", fontWeight: 700, fontSize: size, color: C.ink }} />
);
const Wide: React.FC<{ t: string; at: number; size?: number; color?: string; outline?: boolean }> = ({ t, at: a, size = 74, color = C.ink, outline }) => {
  const frame = useCurrentFrame();
  const track = interpolate(frame, [a, a + 20], [40, 6], { ...clamp, easing: EASE });
  const p = interpolate(frame, [a, a + 10], [0, 1], clamp);
  return <div style={{ fontFamily: C.wide, fontWeight: outline ? 300 : 900, fontSize: size, letterSpacing: track, color: outline ? "transparent" : color, WebkitTextStroke: outline ? `2px ${color}` : undefined, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, whiteSpace: "nowrap", textAlign: "center" }}>{t}</div>;
};
const Didone: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 150, color = C.ink }) => {
  const s = useSpr(a, 14);
  return <div style={{ fontFamily: C.didone, fontStyle: "italic", fontWeight: 800, fontSize: size, lineHeight: 0.95, color, scale: `${0.7 + 0.3 * s}`, opacity: Math.min(1, s * 1.5), letterSpacing: -2, textAlign: "center", whiteSpace: "nowrap" }}>{t}</div>;
};
const Big: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 230, color = C.ink }) => {
  const s = useSpr(a, 12);
  return <div style={{ fontFamily: C.condensed, fontSize: size, lineHeight: 0.9, color, scale: `${1.4 - 0.4 * s}`, opacity: Math.min(1, s * 1.6), filter: s < 0.9 ? `blur(${(1 - s) * 14}px)` : undefined, textAlign: "center", whiteSpace: "nowrap" }}>{t}</div>;
};
const Mr: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 50, color = C.ink }) => (
  <Kinetic words={[{ t, at: a, style: { fontFamily: C.mr, fontWeight: 800, fontSize: size, color, lineHeight: 1.25 } }]} />
);
const Box: React.FC<{ x?: number; y: number; w?: number; children: React.ReactNode }> = ({ x = G.x, y, w = G.w, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>{children}</div>
);
const Chip: React.FC<{ t: string; at: number; color: string; size?: number; mr?: boolean }> = ({ t, at: a, color, size = 26, mr }) => {
  const s = useSpr(a, 11);
  return <div style={{ padding: "12px 24px", borderRadius: 999, backgroundColor: color, color: "#fff", fontFamily: mr ? C.mr : C.wide, fontWeight: mr ? 800 : 700, fontSize: size, scale: `${s}`, boxShadow: C.shadow, whiteSpace: "nowrap" }}>{t}</div>;
};
const Check: React.FC<{ label: string; at: number; x?: number; y: number; w?: number; dark?: boolean; n?: string; size?: number }> = ({ label, at: a, x = 130, y, w = 820, dark, n = "✓", size = 42 }) => (
  <Card3D x={x} y={y} w={w} h={112} at={a} dark={dark} rot={-4}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, height: "100%", padding: "0 26px" }}>
      <div style={{ width: 64, height: 64, flex: "none", borderRadius: "50%", backgroundColor: C.saffron, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: C.wide, fontSize: 32, fontWeight: 900 }}>{n}</div>
      <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: size, color: dark ? "#fff" : C.ink, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  </Card3D>
);

// POP IMAGE — springs in with overshoot, tilts, floats. White-bordered
// print with tape and an optional Marathi caption strip.
const Pop: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; rot?: number; tag?: string }> = ({ src, x, y, w, h, at: a, rot = -6, tag }) => {
  const frame = useCurrentFrame();
  const s = useSpr(a, 9);
  const fl = Math.sin((frame - a) / 22) * 6;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, scale: `${0.15 + 0.85 * s}`, rotate: `${rot * s + (1 - s) * 25}deg`, opacity: Math.min(1, s * 2.2), translate: `0px ${fl}px`, padding: 12, paddingBottom: tag ? 58 : 12, backgroundColor: "#fff", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.32), 0 6px 14px rgba(0,0,0,0.18)", boxSizing: "border-box" }}>
      <Img src={staticFile(IMG + src)} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 3, filter: "contrast(1.05) saturate(1.05)" }} />
      {tag ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center", fontFamily: C.mr, fontWeight: 800, fontSize: 30, color: C.ink, whiteSpace: "nowrap" }}>{tag}</div> : null}
      <div style={{ position: "absolute", left: "50%", top: -16, width: 120, height: 34, translate: "-50% 0px", rotate: "-4deg", backgroundColor: "rgba(243,156,18,0.55)" }} />
    </div>
  );
};

// 3D desk calendar that flips its page on the spoken date.
const Calendar: React.FC<{ x: number; y: number; at: number; day: string; month: string; year: string }> = ({ x, y, at: a, day, month, year }) => {
  const s = useSpr(a, 11);
  const frame = useCurrentFrame();
  const flip = interpolate(frame, [a + 4, a + 18], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 360, height: 400, perspective: 1200, scale: `${0.3 + 0.7 * s}`, opacity: Math.min(1, s * 2) }}>
      <div style={{ position: "absolute", inset: 0, transform: "rotateY(-18deg) rotateX(8deg)", transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 22, backgroundColor: "#fff", boxShadow: C.shadow, overflow: "hidden" }}>
          <div style={{ height: 96, backgroundColor: "#8b1a1a", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: C.wide, fontWeight: 900, fontSize: 46, letterSpacing: 6 }}>{month}</div>
          <div style={{ fontFamily: C.condensed, fontSize: 210, lineHeight: 1.05, textAlign: "center", color: C.ink }}>{day}</div>
          <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 52, textAlign: "center", color: C.saffronDeep, letterSpacing: 4 }}>{year}</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "100%", transformOrigin: "50% 0%", transform: `rotateX(${flip * 115}deg)`, opacity: flip < 0.98 ? 1 : 0, borderRadius: 22, backgroundColor: "#f3efe6", boxShadow: "0 10px 20px rgba(0,0,0,0.15)", backfaceVisibility: "hidden" }} />
        {[0.25, 0.5, 0.75].map((p) => <div key={p} style={{ position: "absolute", left: `${p * 100}%`, top: -18, width: 14, height: 40, translate: "-7px 0px", borderRadius: 7, backgroundColor: "#555" }} />)}
      </div>
    </div>
  );
};

// ------------------------------------------------------------- beats ---
const Hook: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Box x={60} y={G.y + 10} w={560}>
      <Wide t="MPSC" at={rel(0.1)} size={110} color={C.navy} />
      <Lead t="परीक्षेमध्ये प्रश्न" at={rel(0.74)} />
      <div style={{ marginTop: 20 }}><Mr t="महाराष्ट्रातील" at={rel(1.26)} size={52} /></div>
      <Mr t="राजकीय संस्थांचा" at={rel(2.18)} size={52} color={C.saffronDeep} />
      <Didone t="History." at={rel(3.22)} size={110} />
    </Box>
    <Pop src="fort.jpg" x={640} y={G.y + 30} w={350} h={260} at={rel(1.3)} rot={6} />
    <div style={{ position: "absolute", left: 650, top: G.y + 360, width: 340, display: "flex", justifyContent: "center" }}>
      <Chip t="?  प्रश्न विचारले जातात" at={rel(3.9)} color={C.ink} size={30} mr />
    </div>
  </>
);

const Title: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={70}>
    <Lead t="एक महत्त्वाची संस्था" at={rel(5.61)} size={34} />
    <Mr t="पुणे सार्वजनिक सभा" at={rel(7.13)} size={92} color="#8b1a1a" />
    <Wide t="POONA SARVAJANIK SABHA" at={rel(7.6)} size={34} color={C.navy} />
  </Box>
);

const Explore: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={90}>
    <Lead t="चला तर जाणून घेऊया" at={rel(8.61)} size={40} />
    <Didone t="its History." at={rel(10.17)} size={120} color={C.saffronDeep} />
  </Box>
);

const British: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const cross = interpolate(frame, [rel(15.5), rel(16.0)], [0, 1], { ...clamp, easing: EASE });
  const arrow = interpolate(frame, [rel(17.9), rel(19.0)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Box x={60} y={G.y} w={960}>
        <Wide t="BRITISH RAJ" at={rel(11.5)} size={64} color="#8b1a1a" />
        <Lead t="भारतीय जनतेला प्रशासनात" at={rel(12.66)} />
      </Box>
      <div style={{ position: "absolute", left: 230, top: G.y + 175, width: 620, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative" }}>
          <Chip t="पुरेसे प्रतिनिधित्व" at={rel(14.42)} color={C.navy} size={44} mr />
          <svg width={460} height={90} style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", overflow: "visible" }}>
            <path d="M10 70 L450 20" stroke="#e11d2e" strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cross} fill="none" />
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: G.y + 320, width: 960, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 30px", boxSizing: "border-box" }}>
        <Chip t="जनतेच्या समस्या" at={rel(16.85)} color={C.ink} size={34} mr />
        <svg width={200} height={60}>
          <path d="M6 30 L170 30" stroke={C.saffronDeep} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} fill="none" />
          <path d="M150 10 L180 30 L150 50" stroke={C.saffronDeep} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={arrow > 0.9 ? 1 : 0} />
        </svg>
        <Chip t="सरकार" at={rel(17.93)} color="#8b1a1a" size={34} mr />
      </div>
      <Box y={G.y + 450}>
        <Mr t="विविध राजकीय संस्था कार्यरत" at={rel(19.17)} size={46} color={C.navy} />
      </Box>
    </>
  );
};

const Founded: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Calendar x={80} y={G.y + 40} at={rel(22.51)} day="2" month="APRIL" year="1870" />
    <Pop src="building.jpg" x={540} y={G.y + 10} w={440} h={330} at={rel(24.47)} rot={5} />
    <Box x={500} y={G.y + 400} w={520}>
      <Lead t="पुणे येथे" at={rel(24.47)} />
      <Wide t="ESTABLISHED" at={rel(26.37)} size={44} color={C.saffronDeep} />
    </Box>
  </>
);

const Founder: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src="joshi.jpg" x={80} y={G.y + 10} w={360} h={390} at={rel(D.founderFrom)} rot={-5} />
    <Box x={470} y={G.y + 20} w={550}>
      <Wide t="FOUNDER" at={rel(D.founderFrom + 0.1)} size={48} color={C.saffronDeep} />
      <Mr t="प्रमुख संस्थापक" at={rel(28.26)} size={40} color={C.navy} />
      <div style={{ marginTop: 10 }}><Mr t="गणेश वासुदेव जोशी" at={rel(29.84)} size={56} /></div>
      <Lead t="ज्यांना आपण ओळखतो" at={rel(31.2)} />
      <div style={{ marginTop: 14 }}><Chip t="“सार्वजनिक काका”" at={rel(31.54)} color="#8b1a1a" size={44} mr /></div>
    </Box>
  </>
);

const President: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src="aundh.jpg" x={640} y={G.y + 10} w={350} h={380} at={rel(35.3)} rot={5} />
    <Box x={60} y={G.y + 20} w={560}>
      <Wide t="1ST PRESIDENT" at={rel(35.06)} size={44} color={C.navy} />
      <Mr t="पहिले अध्यक्ष" at={rel(35.06)} size={40} color={C.saffronDeep} />
      <div style={{ marginTop: 14 }}><Chip t="औंध संस्थान" at={rel(35.8)} color={C.ink} size={36} mr /></div>
      <div style={{ marginTop: 10 }}><Mr t="श्रीनिवासराव" at={rel(37.34)} size={56} /></div>
      <Mr t="पंतप्रतिनिधी" at={rel(38.18)} size={56} color="#8b1a1a" />
    </Box>
  </>
);

const Note: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const hit = rel(40.26);
  const shake = frame >= hit && frame < hit + 10 ? Math.sin(frame * 3) * 8 : 0;
  return (
    <Box y={80}>
      <Lead t="मित्रांनो, लक्षात घ्या" at={rel(39.02)} />
      <div style={{ translate: `${shake}px 0px` }}>
        <Big t="IMPORTANT!" at={hit} size={140} color={C.saffronDeep} />
      </div>
    </Box>
  );
};

const Precursor: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const arrow = interpolate(frame, [rel(46.2), rel(47.0)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Box y={G.y - 10}>
        <Lead t="पूर्ववर्ती संस्था" at={rel(41.98)} />
      </Box>
      <Card3D x={70} y={G.y + 90} w={420} h={300} at={rel(43.83)} from="left" rot={-6}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 8 }}>
          <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 54, color: C.ink }}>पूना असोसिएशन</div>
          <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 20, letterSpacing: 3, color: C.inkSoft, whiteSpace: "nowrap" }}>POONA ASSOCIATION</div>
          <div style={{ fontFamily: C.condensed, fontSize: 110, color: C.saffronDeep, lineHeight: 1 }}>{D.precursorYear}</div>
        </div>
      </Card3D>
      <svg width={120} height={80} style={{ position: "absolute", left: 490, top: G.y + 200 }}>
        <path d="M6 40 L90 40" stroke={C.saffronDeep} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} fill="none" />
        <path d="M70 16 L102 40 L70 64" stroke={C.saffronDeep} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={arrow > 0.9 ? 1 : 0} />
      </svg>
      <Card3D x={610} y={G.y + 90} w={400} h={300} at={rel(46.4)} dark rot={6}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 8 }}>
          <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 46, color: "#fff", textAlign: "center", lineHeight: 1.2 }}>पुणे सार्वजनिक सभा</div>
          <div style={{ fontFamily: C.condensed, fontSize: 110, color: C.saffron, lineHeight: 1 }}>1870</div>
        </div>
      </Card3D>
    </>
  );
};

const Aim: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const bridge = interpolate(frame, [rel(51.07), rel(51.9)], [0, 1], { ...clamp, easing: EASE });
  const pulse = interpolate(frame, [rel(52.8), rel(55.1)], [0, 1], clamp);
  return (
    <>
      <Box y={G.y - 10}>
        <Wide t="MAIN AIM" at={rel(47.93)} size={56} color={C.navy} />
        <Lead t="मुख्य उद्देश" at={rel(48.35)} />
      </Box>
      <Card3D x={70} y={G.y + 170} w={300} h={180} at={rel(48.81)} from="left" rot={-6}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%" }}>
          <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 46, color: "#8b1a1a", textAlign: "center", lineHeight: 1.2 }}>ब्रिटिश सरकार</div>
        </div>
      </Card3D>
      <Card3D x={710} y={G.y + 170} w={300} h={180} at={rel(49.89)} rot={6}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%" }}>
          <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 46, color: C.navy, textAlign: "center", lineHeight: 1.2 }}>भारतीय जनता</div>
        </div>
      </Card3D>
      <div style={{ position: "absolute", left: 380, top: G.y + 250, width: 320 * bridge, height: 14, borderRadius: 7, backgroundColor: C.saffron, boxShadow: "0 0 18px rgba(243,156,18,0.6)" }} />
      <div style={{ position: "absolute", left: 380 + 300 * pulse - 14, top: G.y + 243, width: 28, height: 28, borderRadius: 14, backgroundColor: "#fff", border: `6px solid ${C.saffronDeep}`, boxSizing: "border-box", opacity: pulse > 0 && pulse < 1 ? 1 : 0 }} />
      <div style={{ position: "absolute", left: 380, top: G.y + 150, width: 320, display: "flex", justifyContent: "center" }}>
        <Chip t="दुवा" at={rel(51.31)} color={C.saffronDeep} size={48} mr />
      </div>
      <Box y={G.y + 420}>
        <Mr t="जनतेच्या समस्या → सरकारपर्यंत" at={rel(52.81)} size={44} color={C.ink} />
      </Box>
    </>
  );
};

const Work: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Check label="शेतकऱ्यांच्या समस्या" at={rel(56.29)} x={70} y={G.y - 10} w={560} n="1" size={38} />
    <Check label="जमीन महसूल" at={rel(57.71)} x={70} y={G.y + 120} w={560} n="2" size={38} />
    <Check label="दुष्काळ निवारण" at={rel(58.53)} x={70} y={G.y + 250} w={560} n="3" size={38} />
    <Check label="स्वदेशीचा प्रचार" at={rel(59.85)} x={70} y={G.y + 380} w={560} n="4" size={38} dark />
    <Pop src="meeting.jpg" x={670} y={G.y + 20} w={330} h={300} at={rel(55.73)} rot={6} />
    <div style={{ position: "absolute", left: 660, top: G.y + 400, width: 350 }}>
      <Mr t="महत्त्वपूर्ण कार्य" at={rel(61.05)} size={46} color={C.navy} />
    </div>
  </>
);

const Ranade: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src="ranade.jpg" x={80} y={G.y + 10} w={360} h={390} at={rel(63.1)} rot={-5} />
    <Box x={470} y={G.y + 20} w={550}>
      <Lead t="विशेष म्हणजे" at={rel(62.42)} />
      <Wide t="JUSTICE" at={rel(63.1)} size={44} color={C.saffronDeep} />
      <Mr t="न्यायमूर्ती" at={rel(63.1)} size={44} />
      <Mr t="महादेव गोविंद रानडे" at={rel(63.6)} size={52} color="#8b1a1a" />
      <div style={{ marginTop: 16 }}><Chip t="महत्त्वपूर्ण योगदान" at={rel(66.28)} color={C.navy} size={38} mr /></div>
    </Box>
  </>
);

const Exam: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={70}>
    <Lead t="परीक्षेच्या दृष्टीने" at={rel(67.92)} />
    <Big t="3 POINTS" at={rel(68.98)} size={150} color={C.navy} />
  </Box>
);

const Three: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Box y={G.y - 20}>
      <Wide t="EXAM POINTS" at={rel(70.42)} size={46} color={C.saffronDeep} />
    </Box>
    <Check label="स्थापना : 2 एप्रिल 1870" at={rel(71.16)} x={70} y={G.y + 80} w={940} n="1" />
    <Check label="संस्थापक : सार्वजनिक काका" at={rel(73.89)} x={70} y={G.y + 220} w={940} n="2" />
    <Check label="पूर्वीची संस्था : पूना असोसिएशन" at={rel(77.69)} x={70} y={G.y + 360} w={940} n="3" dark />
  </>
);

const Quiz: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const q = useSpr(rel(81.47), 9);
  const spin = (1 - q) * 300 + Math.sin(frame / 18) * 14;
  const typed = Math.round(interpolate(frame, [rel(84.25), rel(85.4)], [0, 6], clamp));
  return (
    <>
      <Box x={60} y={G.y} w={600}>
        <Big t="QUIZ" at={rel(80.42)} size={130} color={C.saffronDeep} />
        <Mr t="पुणे सार्वजनिक सभेचे" at={rel(81.47)} size={44} />
        <Mr t="पहिले अध्यक्ष कोण?" at={rel(82.47)} size={56} color="#8b1a1a" />
      </Box>
      <div style={{ position: "absolute", left: 680, top: G.y - 20, width: 300, height: 400, perspective: 1200, scale: `${0.3 + 0.7 * q}`, opacity: Math.min(1, q * 2) }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${spin}deg)` }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ position: "absolute", inset: 0, transform: `translateZ(${i * 6 - 15}px)`, fontFamily: C.didone, fontStyle: "italic", fontWeight: 800, fontSize: 420, lineHeight: 0.95, textAlign: "center", color: i === 5 ? C.saffron : C.saffronDeep, filter: i < 5 ? "brightness(0.7)" : undefined }}>?</div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 90, top: G.y + 440, width: 900, height: 76, borderRadius: 38, backgroundColor: "#fff", boxShadow: C.shadow, display: "flex", alignItems: "center", padding: "0 30px", boxSizing: "border-box", fontFamily: C.mr, fontWeight: 800, fontSize: 34, color: C.inkSoft, opacity: interpolate(frame, [rel(84.0), rel(84.3)], [0, 1], clamp) }}>
        💬&nbsp; कमेंट बॉक्समध्ये उत्तर{".".repeat(Math.min(3, typed))}
        <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: C.saffron }}>|</span>
      </div>
    </>
  );
};

const Btn: React.FC<{ t: string; done: string; a: number; color: string }> = ({ t, done, a, color }) => {
  const frame = useCurrentFrame();
  const s = useSpr(a - 6, 12);
  const on = frame >= a + 3;
  return <div style={{ padding: "16px 24px", borderRadius: 16, backgroundColor: on ? "#1f9d55" : color, color: "#fff", fontFamily: C.wide, fontWeight: 900, fontSize: 26, boxShadow: C.shadow, scale: `${s * (frame >= a && frame < a + 4 ? 0.92 : 1)}`, whiteSpace: "nowrap" }}>{on ? done : t}</div>;
};

const Follow: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <LogoCoin x={250} y={G.y + 210} d={360} at={rel(89.12)} />
    <Box x={470} y={G.y} w={550}>
      <Lead t="अशाच दर्जेदार" at={rel(85.82)} />
      <Mr t="परीक्षाभिमुख इतिहास" at={rel(86.86)} size={50} color={C.navy} />
      <div style={{ marginTop: 10 }}><Wide t="CSN CAREER ACADEMY" at={rel(89.12)} size={30} color={C.saffronDeep} /></div>
    </Box>
    <div style={{ position: "absolute", left: 470, top: G.y + 300, width: 550, display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
      <div style={{ display: "flex", gap: 18 }}>
        <Btn t="FOLLOW" done="✓ FOLLOWING" a={rel(90.54)} color={C.navy} />
        <Btn t="▶ SUBSCRIBE" done="✓ DONE" a={rel(91.18)} color="#e11d2e" />
      </div>
      <Chip t="↗ मित्रांना शेअर करा" at={rel(93.36)} color={C.saffronDeep} size={36} mr />
    </div>
  </>
);

const Thanks: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={120}>
    <Big t="THANK YOU!" at={rel(95.3)} size={130} />
  </Box>
);

const VIEWS: Record<string, React.FC<{ rel: Rel }>> = {
  hook: Hook,
  title: Title,
  explore: Explore,
  british: British,
  founded: Founded,
  founder: Founder,
  president: President,
  note: Note,
  precursor: Precursor,
  aim: Aim,
  work: Work,
  ranade: Ranade,
  exam: Exam,
  three: Three,
  quiz: Quiz,
  follow: Follow,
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
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 56, color: C.navy }}>CSN CAREER ACADEMY</div>
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 40, color: C.saffronDeep }}>पहिले अध्यक्ष कोण? कमेंट करा</div>
      </div>
      <Furniture label="CSN" index="00003" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- audio ---
const ExplainerAudio: React.FC = () => {
  assertNotReference(D.voice, "ExplainerAudio");
  const { durationInFrames } = useVideoConfig();
  const music = (f: number) => interpolate(f, [0, 8, END - 8, END + 10, durationInFrames - 20, durationInFrames], [0, 0.06, 0.06, 0.16, 0.16, 0], clamp);
  const pops = [1.3, 24.47, D.founderFrom, 35.3, 55.73, 63.1];
  const sfx: [string, number, number, number?][] = [
    ...starts.slice(1).map((s) => ["whoosh", s - 10, 0.12] as [string, number, number]),
    ...modeChanges.map((s) => ["swipe", s - 2, 0.2, 14] as [string, number, number, number]),
    ...pops.map((p) => ["pin-tap", at(p), 0.3, 12] as [string, number, number, number]),
    ["paper-slide", at(22.51), 0.28, 18],
    ["tick", at(15.5), 0.22, 8],
    ...[56.29, 57.71, 58.53, 59.85, 71.16, 73.89, 77.69].map((s) => ["tick", at(s), 0.22, 8] as [string, number, number, number]),
    ["paper-slide", at(43.83), 0.26, 18],
    ["paper-slide", at(46.4), 0.26, 18],
    ["impact-soft", at(40.26), 0.26, 45],
    ["impact-soft", at(68.98), 0.24, 45],
    ["riser", at(79.66), 0.14],
    ["impact-soft", at(80.42), 0.26, 45],
    ["tick", at(90.54), 0.25, 8],
    ["tick", at(91.18), 0.25, 8],
    ["impact-soft", at(95.3), 0.24, 45],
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

export const CsnExplainer05: React.FC = () => (
  <AbsoluteFill>
    <PaperCanvas />
    <Furniture label="CSN ACADEMY" index="00003" />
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
