import { Audio, Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { assertNotReference } from "../workflow/media";
import { segmentsOf, srcToOut } from "../series/edl";
import type { Mode } from "./data";
import { CSN04 } from "./data04";
import { C, Card3D, clamp, EASE, Furniture, Grain, Kinetic, LogoCoin, PaperCanvas, Phone3D, useSpr } from "./kit";

// CSN Academy explainer 06 — "Nursing cut-off" (MPSC Group C nursing).
// House style (see CLAUDE.md): paper grid, condensed/wide/didone type,
// blur-in transitions, white flash, full-face presenter, POP IMAGES that
// spring in on the spoken word. Only what Sam SAYS is shown on screen.
const D = CSN04;
const at = (sec: number) => srcToOut(D.edl, sec);
const END = D.edl.keptFrames;
const OUTRO = 90;
export const CSN06_DURATION = END + OUTRO;
const IMG = "images/csn/";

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
    <filter id="csn06-grade" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1.04 0 0 0 0.006  0 1.0 0 0 0.0  0 0 0.94 0 0.008  0 0 0 1 0" />
      <feConvolveMatrix order="3" kernelMatrix="0 -0.15 0  -0.15 1.6 -0.15  0 -0.15 0" preserveAlpha="true" />
    </filter>
  </svg>
);
const GRADE = "url(#csn06-grade) contrast(1.1) saturate(1.06) brightness(1.03)";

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

// POP IMAGE — springs in with overshoot, tilts, floats. Photo = white-bordered
// print with tape (+ optional Marathi caption); cut-out PNG = white sticker
// outline + shadow.
const Pop: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; rot?: number; tag?: string; cutout?: boolean }> = ({ src, x, y, w, h, at: a, rot = -6, tag, cutout }) => {
  const frame = useCurrentFrame();
  const s = useSpr(a, 9);
  const fl = Math.sin((frame - a) / 22) * 6;
  const common: React.CSSProperties = { position: "absolute", left: x, top: y, width: w, height: h, scale: `${0.15 + 0.85 * s}`, rotate: `${rot * s + (1 - s) * 25}deg`, opacity: Math.min(1, s * 2.2), translate: `0px ${fl}px` };
  if (cutout) {
    const o = "#fff";
    return (
      <div style={common}>
        <Img src={staticFile(IMG + src)} style={{ width: "100%", height: "100%", objectFit: "contain", filter: `drop-shadow(5px 0 0 ${o}) drop-shadow(-5px 0 0 ${o}) drop-shadow(0 5px 0 ${o}) drop-shadow(0 -5px 0 ${o}) drop-shadow(0 22px 26px rgba(0,0,0,0.35))` }} />
      </div>
    );
  }
  return (
    <div style={{ ...common, padding: 12, paddingBottom: tag ? 58 : 12, backgroundColor: "#fff", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.32), 0 6px 14px rgba(0,0,0,0.18)", boxSizing: "border-box" }}>
      <Img src={staticFile(IMG + src)} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 3, filter: "contrast(1.05) saturate(1.05)" }} />
      {tag ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center", fontFamily: C.mr, fontWeight: 800, fontSize: 30, color: C.ink, whiteSpace: "nowrap" }}>{tag}</div> : null}
      <div style={{ position: "absolute", left: "50%", top: -16, width: 120, height: 34, translate: "-50% 0px", rotate: "-4deg", backgroundColor: "rgba(243,156,18,0.55)" }} />
    </div>
  );
};

// ------------------------------------------------------------- beats ---
const Hook: React.FC<{ rel: Rel }> = ({ rel }) => {
  const q = useSpr(rel(2.4), 9);
  return (
    <>
      <Pop src="pop/stethoscope.png" x={70} y={G.y + 20} w={280} h={330} at={rel(0.42)} rot={-10} cutout />
      <div style={{ position: "absolute", left: 80, top: G.y + 400, width: 270 }}><Wide t="NURSING" at={rel(0.42)} size={40} color={C.navy} /></div>
      <Box x={360} y={G.y + 60} w={420}>
        <Lead t="नर्सिंग संवर्गाचा" at={rel(0.84)} />
        <Big t="CUT-OFF" at={rel(1.7)} size={130} color={C.saffronDeep} />
        <Mr t="वेगळा लागणार!" at={rel(2.2)} size={50} color="#8b1a1a" />
      </Box>
      <div style={{ position: "absolute", left: 790, top: G.y + 150, width: 220, scale: `${0.3 + 0.7 * q}`, opacity: Math.min(1, q * 2), rotate: `${-12 + (1 - q) * 40}deg` }}>
        <div style={{ border: `6px solid #e11d2e`, borderRadius: 14, padding: "10px 6px", textAlign: "center", fontFamily: C.wide, fontWeight: 900, fontSize: 34, color: "#e11d2e", letterSpacing: 2, backgroundColor: "rgba(255,255,255,0.7)" }}>SEPARATE</div>
      </div>
    </>
  );
};

const Compete: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const cross = interpolate(frame, [rel(5.5), rel(5.9)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Pop src="pop/exam-hall.jpg" x={70} y={G.y - 10} w={420} h={290} at={rel(4.3)} rot={-5} />
      <Box x={60} y={G.y + 320} w={460}>
        <Lead t="तुमचं कॉम्पिटिशन" at={rel(3.02)} />
        <div style={{ position: "relative" }}>
          <Big t={D.formsLabel} at={rel(4.3)} size={96} color={C.ink} />
          <svg width={440} height={110} style={{ position: "absolute", left: "50%", top: "50%", translate: "-50% -50%", overflow: "visible" }}>
            <path d="M10 90 L430 20" stroke="#e11d2e" strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cross} fill="none" />
          </svg>
        </div>
        <Mr t="फॉर्मसोबत नाही" at={rel(5.5)} size={40} color="#e11d2e" />
      </Box>
      <Pop src="ep06/corrigendum.jpg" x={540} y={G.y + 10} w={470} h={250} at={rel(6.04)} rot={4} tag="शुद्धीपत्रक" />
      <Box x={530} y={G.y + 330} w={490}>
        <Lead t="फक्त" at={rel(6.56)} />
        <Big t={D.rivalsLabel} at={rel(7.26)} size={96} color={C.navy} />
        <Mr t="विद्यार्थ्यांसोबत" at={rel(8.74)} size={40} color={C.saffronDeep} />
      </Box>
    </>
  );
};

// Score meter: a 3D gauge whose needle swings into the spoken cut-off band.
const Cutoff: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const s = useSpr(rel(10.2), 12);
  const needle = interpolate(frame, [rel(11.0), rel(12.5), rel(14.6), rel(15.6)], [-80, 24, 24, -8], { ...clamp, easing: EASE });
  const band = (from: number, to: number, color: string, a: number) => {
    const o = interpolate(frame, [rel(a), rel(a) + 8], [0, 1], clamp);
    const r = 170;
    const p = (v: number) => { const t = Math.PI * (1 - v / 50); return `${200 + r * Math.cos(t)} ${210 - r * Math.sin(t)}`; };
    return <path d={`M${p(from)} A${r} ${r} 0 0 1 ${p(to)}`} stroke={color} strokeWidth={34} fill="none" opacity={o} />;
  };
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: G.y + 20, width: 400, height: 300, scale: `${0.4 + 0.6 * s}`, opacity: Math.min(1, s * 2), perspective: 1000 }}>
        <div style={{ position: "absolute", inset: 0, transform: "rotateX(14deg) rotateY(14deg)" }}>
          <svg width={400} height={260}>
            <path d="M30 210 A170 170 0 0 1 370 210" stroke="#e4e1da" strokeWidth={34} fill="none" />
            {band(25, D.minBandTop, C.saffron, 14.8)}
            {band(30, 35, C.navy, 11.22)}
            {[0, 10, 20, 30, 40, 50].map((v) => { const t = Math.PI * (1 - v / 50); return <text key={v} x={200 + 120 * Math.cos(t)} y={215 - 120 * Math.sin(t)} textAnchor="middle" fontFamily="Anton" fontSize={26} fill={C.inkSoft}>{v}</text>; })}
            <g transform={`rotate(${needle} 200 210)`}><path d="M196 210 L200 60 L204 210 Z" fill="#e11d2e" /></g>
            <circle cx={200} cy={210} r={16} fill={C.ink} />
          </svg>
        </div>
      </div>
      <Pop src="pop/notebook.jpg" x={70} y={G.y + 340} w={330} h={200} at={rel(10.44)} rot={-6} />
      <Check label="जास्तीत जास्त : 30 – 35" at={rel(10.7)} x={480} y={G.y + 40} w={530} n="↑" size={40} dark />
      <Check label={`कमीत कमी : ${D.minLabel}`} at={rel(14.2)} x={480} y={G.y + 190} w={530} n="↓" size={40} />
      <Box x={480} y={G.y + 350} w={530}>
        <Wide t="CUT-OFF RANGE" at={rel(16.48)} size={40} color={C.saffronDeep} />
      </Box>
    </>
  );
};

const Relax: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={90}>
    <Didone t="Relax." at={rel(17.36)} size={130} />
    <Mr t="घाबरून जाऊ नका" at={rel(17.74)} size={46} color={C.saffronDeep} />
  </Box>
);

const Strategy: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src="pop/books.jpg" x={680} y={G.y} w={320} h={300} at={rel(19.36)} rot={6} />
    <Box x={60} y={G.y + 20} w={600}>
      <Lead t="योग्य" at={rel(19.72)} />
      <Big t="STRATEGY" at={rel(20.28)} size={140} color={C.navy} />
    </Box>
    <div style={{ position: "absolute", left: 60, top: G.y + 340, width: 960, display: "flex", gap: 22, justifyContent: "center" }}>
      <Chip t="25" at={rel(20.88)} color={C.saffronDeep} size={60} />
      <Chip t="30" at={rel(21.4)} color={C.ink} size={60} />
      <Chip t="35" at={rel(21.68)} color={C.navy} size={60} />
      <Chip t="मार्क" at={rel(22.1)} color="#8b1a1a" size={44} mr />
    </div>
  </>
);

const Csn: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <LogoCoin x={260} y={G.y + 270} d={400} at={rel(23.58)} />
    <Box x={500} y={G.y + 70} w={520}>
      <Wide t="CSN CAREER ACADEMY" at={rel(23.58)} size={30} color={C.navy} />
      <div style={{ marginTop: 20 }}><Chip t="● REC" at={rel(25.82)} color="#e11d2e" size={34} /></div>
      <Mr t="रेकॉर्डेड व्हिडिओ" at={rel(25.82)} size={52} color={C.saffronDeep} />
    </Box>
  </>
);

const YouTube: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame, [rel(27.8), rel(32.8)], [0, 1], clamp);
  return (
    <>
      <Phone3D x={80} y={G.y - 30} w={300} at={rel(27.0)} tilt={22}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#0f0f0f", display: "flex", flexDirection: "column" }}>
          <div style={{ height: 70 }} />
          <div style={{ height: 180, margin: "0 10px", borderRadius: 10, background: `linear-gradient(135deg, ${C.navy}, #2c4a86)`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <div style={{ width: 70, height: 50, borderRadius: 14, backgroundColor: "#ff0000", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 0, height: 0, borderTop: "12px solid transparent", borderBottom: "12px solid transparent", borderLeft: "20px solid #fff", marginLeft: 4 }} />
            </div>
            <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${prog * 100}%`, backgroundColor: "#ff0000" }} />
          </div>
          <div style={{ padding: 14, fontFamily: C.wide, fontWeight: 900, fontSize: 16, color: "#fff" }}>PYQ MICRO ANALYSIS</div>
          <div style={{ padding: "0 14px", fontFamily: C.sans, fontSize: 13, color: "#aaa" }}>CSN Career Academy</div>
        </div>
      </Phone3D>
      <Box x={430} y={G.y - 10} w={590}>
        <Lead t="YouTube चॅनलवर" at={rel(27.0)} />
        <Wide t="PYQ" at={rel(29.2)} size={96} color="#e11d2e" />
        <Wide t="MICRO ANALYSIS" at={rel(29.68)} size={40} color={C.navy} />
      </Box>
      <Check label="इम्पॉर्टंट टॉपिक्स" at={rel(30.72)} x={440} y={G.y + 300} w={560} n="★" size={40} dark />
      <Check label="आम्ही सांगितले" at={rel(32.0)} x={440} y={G.y + 430} w={560} n="✓" size={40} />
    </>
  );
};

const Comment: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const typed = Math.round(interpolate(frame, [rel(36.82), rel(37.42)], [0, 4], clamp));
  const sent = frame >= rel(37.6);
  const dm = useSpr(rel(38.18), 9);
  return (
    <>
      <Box y={G.y - 10}>
        <Lead t="अशाच दर्जेदार व्हिडिओसाठी" at={rel(33.42)} />
      </Box>
      <Phone3D x={90} y={G.y + 50} w={280} at={rel(35.84)} tilt={20}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#f5f5f5", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 14, gap: 10 }}>
          <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 18, color: C.ink, position: "absolute", top: 50, left: 18 }}>Comments</div>
          {sent ? <div style={{ alignSelf: "flex-start", padding: "10px 16px", borderRadius: 16, backgroundColor: "#fff", boxShadow: "0 4px 10px rgba(0,0,0,0.1)", fontFamily: C.wide, fontWeight: 900, fontSize: 28, color: C.navy }}>LINK 🔗</div> : null}
          <div style={{ height: 54, borderRadius: 27, backgroundColor: "#fff", border: "2px solid #ddd", display: "flex", alignItems: "center", padding: "0 16px", fontFamily: C.wide, fontWeight: 900, fontSize: 24, color: C.ink }}>
            {sent ? "" : "LINK".slice(0, typed)}
            <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: C.saffron }}>|</span>
          </div>
        </div>
      </Phone3D>
      <Box x={420} y={G.y + 70} w={600}>
        <Lead t="कमेंटमध्ये टाइप करा" at={rel(36.16)} />
        <Big t="“LINK”" at={rel(36.82)} size={130} color={C.saffronDeep} />
      </Box>
      <div style={{ position: "absolute", left: 470, top: G.y + 330, width: 520, scale: `${dm}`, opacity: Math.min(1, dm * 2), rotate: "-3deg", padding: "22px 28px", borderRadius: 26, backgroundColor: C.navy, boxShadow: C.shadow, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 70, height: 70, flex: "none", borderRadius: 35, backgroundColor: "#ff0000", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 0, height: 0, borderTop: "13px solid transparent", borderBottom: "13px solid transparent", borderLeft: "22px solid #fff", marginLeft: 5 }} />
        </div>
        <div>
          <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 24, color: C.saffron, letterSpacing: 2 }}>DM ✉</div>
          <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 34, color: "#fff" }}>YouTube लिंक थेट तुम्हाला</div>
        </div>
      </div>
    </>
  );
};

const VIEWS: Record<string, React.FC<{ rel: Rel }>> = {
  hook: Hook,
  compete: Compete,
  cutoff: Cutoff,
  relax: Relax,
  strategy: Strategy,
  csn: Csn,
  youtube: YouTube,
  comment: Comment,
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
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 40, color: C.saffronDeep }}>कमेंटमध्ये लिहा: “LINK”</div>
      </div>
      <Furniture label="CSN" index="00004" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- audio ---
const ExplainerAudio: React.FC = () => {
  assertNotReference(D.voice, "ExplainerAudio");
  const { durationInFrames } = useVideoConfig();
  const music = (f: number) => interpolate(f, [0, 8, END - 8, END + 10, durationInFrames - 20, durationInFrames], [0, 0.06, 0.06, 0.16, 0.16, 0], clamp);
  const pops = [0.42, 4.3, 6.04, 10.44, 19.36];
  const sfx: [string, number, number, number?][] = [
    ...starts.slice(1).map((s) => ["whoosh", s - 10, 0.12] as [string, number, number]),
    ...modeChanges.map((s) => ["swipe", s - 2, 0.2, 14] as [string, number, number, number]),
    ...pops.map((p) => ["pin-tap", at(p), 0.3, 12] as [string, number, number, number]),
    ["impact-soft", at(1.7), 0.24, 45],
    ["tick", at(5.5), 0.22, 8],
    ["impact-soft", at(7.26), 0.22, 45],
    ["riser", at(10.2), 0.12],
    ["tick", at(10.7), 0.22, 8],
    ["tick", at(14.2), 0.22, 8],
    ...[20.88, 21.4, 21.68].map((s) => ["tick", at(s), 0.22, 8] as [string, number, number, number]),
    ["impact-soft", at(23.58), 0.24, 45],
    ["paper-slide", at(27.0), 0.26, 18],
    ["tick", at(30.72), 0.22, 8],
    ["tick", at(32.0), 0.22, 8],
    ["impact-soft", at(36.82), 0.24, 45],
    ["tick", at(37.6), 0.25, 8],
    ["pin-tap", at(38.18), 0.3, 12],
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

export const CsnExplainer06: React.FC = () => (
  <AbsoluteFill>
    <PaperCanvas />
    <Furniture label="CSN ACADEMY" index="00004" />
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
