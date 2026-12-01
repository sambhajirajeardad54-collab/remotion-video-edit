import { Audio, Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { assertNotReference } from "../workflow/media";
import { segmentsOf, srcToOut } from "../series/edl";
import { CSN01, type Beat, type Mode } from "./data";
import { Book3D, C, Card3D, clamp, EASE, Furniture, Grain, Kinetic, LogoCoin, PaperCanvas, Phone3D, useSpr } from "./kit";

const D = CSN01;
const at = (sec: number) => srcToOut(D.edl, sec); // source s → output frame
const END = D.edl.keptFrames;
const OUTRO = 90;
export const CSN_DURATION = END + OUTRO;

// ------------------------------------------------------------ layout ---
type Rect = { x: number; y: number; w: number; h: number; r: number };
// "full": whole face, full width, below a 330 px headline band (no graphic
// ever covers the face).
const FULL: Rect = { x: 0, y: 330, w: 1080, h: 1590, r: 0 };
const SPLIT: Rect = { x: 60, y: 790, w: 960, h: 1070, r: 36 };
const RECT: Record<Mode, Rect> = { full: FULL, split: SPLIT };
const G = { x: 60, y: 160, w: 960, h: 600 }; // graphics area in split mode
const starts = D.beats.map((b) => at(b.from));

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
// Natural skin, slightly warm mids, gentle contrast; no smoothing.
const Grade: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="csn-grade" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1.03 0 0 0 0.004  0 1.0 0 0 0.002  0 0 0.95 0 0  0 0 0 1 0" />
      <feConvolveMatrix order="3" kernelMatrix="0 -0.15 0  -0.15 1.6 -0.15  0 -0.15 0" preserveAlpha="true" />
    </filter>
  </svg>
);
const GRADE = "url(#csn-grade) contrast(1.08) saturate(1.06) brightness(1.04)";

// Sam's ORIGINAL footage: whole face, full-screen or large card.
const FaceLayer: React.FC = () => {
  assertNotReference(D.rawVideo, "FaceLayer");
  const frame = useCurrentFrame();
  const r = rectAt(frame);
  const scale = Math.max(r.w / D.source.width, r.h / D.source.height);
  const bw = D.source.width * scale;
  const bh = D.source.height * scale;
  const left = (r.w - bw) / 2;
  const top = Math.min(0, Math.max(r.h - bh, r.h * 0.36 - D.source.faceY * bh));
  const out = interpolate(frame, [END - 6, END + 6], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, overflow: "hidden", boxShadow: r.r > 1 ? C.shadow : undefined, opacity: out, backgroundColor: "#222" }}>
      <Grade />
      {segmentsOf(D.edl).map((s, i) => (
        <Sequence key={s.srcStart} from={s.outStart} durationInFrames={s.srcEnd - s.srcStart} name={`Cut ${i + 1}`}>
          <div style={{ position: "absolute", left, top, width: bw, height: bh, scale: i % 2 ? "1.08" : "1", transformOrigin: `${D.source.faceX * 100}% ${D.source.faceY * 100}%` }}>
            <Video name="Sam (original)" src={staticFile(D.rawVideo)} trimBefore={s.srcStart} muted objectFit="cover" style={{ width: "100%", height: "100%", filter: GRADE }} />
          </div>
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.35) 100%)" }} />
      {/* full mode: darken top for graphics + bottom for captions */}
      <AbsoluteFill style={{ opacity: r.r < 1 ? 1 : 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.55) 100%)" }} />
    </div>
  );
};

// ------------------------------------------------------------ helpers ---
type Rel = (sec: number) => number;
const Lead: React.FC<{ t: string; at: number; light?: boolean }> = ({ t, at: a, light }) => (
  <Kinetic words={[{ t, at: a }]} style={{ fontFamily: C.sans, fontStyle: "italic", fontWeight: 700, fontSize: 40, color: light ? "#fff" : C.ink }} />
);
const Wide: React.FC<{ t: string; at: number; size?: number; color?: string; outline?: boolean }> = ({ t, at: a, size = 74, color = C.ink, outline }) => {
  const frame = useCurrentFrame();
  const track = interpolate(frame, [a, a + 20], [40, 6], { ...clamp, easing: EASE });
  const p = interpolate(frame, [a, a + 10], [0, 1], clamp);
  return (
    <div style={{ fontFamily: C.wide, fontWeight: outline ? 300 : 900, fontSize: size, letterSpacing: track, color: outline ? "transparent" : color, WebkitTextStroke: outline ? `2px ${color}` : undefined, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, whiteSpace: "nowrap", textAlign: "center" }}>{t}</div>
  );
};
const Didone: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 150, color = C.ink }) => {
  const s = useSpr(a, 14);
  return <div style={{ fontFamily: C.didone, fontStyle: "italic", fontWeight: 800, fontSize: size, lineHeight: 0.95, color, scale: `${0.7 + 0.3 * s}`, opacity: Math.min(1, s * 1.5), letterSpacing: -2, textAlign: "center", textShadow: color === "#fff" ? "0 8px 30px rgba(0,0,0,0.5)" : undefined }}>{t}</div>;
};
const Big: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 230, color = C.ink }) => {
  const s = useSpr(a, 12);
  return <div style={{ fontFamily: C.condensed, fontSize: size, lineHeight: 0.9, color, scale: `${1.4 - 0.4 * s}`, opacity: Math.min(1, s * 1.6), filter: s < 0.9 ? `blur(${(1 - s) * 14}px)` : undefined, textAlign: "center", textShadow: color === "#fff" ? "0 10px 40px rgba(0,0,0,0.6)" : undefined }}>{t}</div>;
};
const Box: React.FC<{ x?: number; y: number; w?: number; children: React.ReactNode }> = ({ x = G.x, y, w = G.w, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>{children}</div>
);
const Check: React.FC<{ label: string; sub: string; at: number; y: number; dark?: boolean }> = ({ label, sub, at: a, y, dark }) => (
  <Card3D x={130} y={y} w={820} h={150} at={a} dark={dark}>
    <div style={{ display: "flex", alignItems: "center", gap: 26, height: "100%", padding: "0 34px" }}>
      <div style={{ width: 78, height: 78, borderRadius: "50%", backgroundColor: C.saffron, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 46, fontWeight: 900 }}>✓</div>
      <div>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 40, color: dark ? "#fff" : C.ink, letterSpacing: 2 }}>{label}</div>
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 34, color: dark ? C.saffron : C.inkSoft }}>{sub}</div>
      </div>
    </div>
  </Card3D>
);

// ------------------------------------------------------------- beats ---
const Problem: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Box y={G.y}>
      <Lead t="कधी वाचलंच नाही?" at={rel(1.2)} />
    </Box>
    <Book3D title="Polity" color="#13254a" x={110} y={G.y + 120} at={rel(1.56)} struck={rel(2.0)} rotY={-30} />
    <Book3D title="Econo-mics" color="#7a1f1f" x={425} y={G.y + 150} at={rel(2.62)} struck={rel(3.12)} rotY={-10} />
    <Book3D title="Maths & Reason" color="#0f5b4a" x={740} y={G.y + 120} at={rel(3.66)} rotY={18} />
  </>
);

const Brand: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const shrink = interpolate(frame, [rel(10.9), rel(11.3)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Box y={G.y - 10}>
        <Lead t="अशा विद्यार्थ्यांसाठी" at={rel(6.4)} />
      </Box>
      <div style={{ position: "absolute", inset: 0, translate: `${-shrink * 250}px ${-shrink * 40}px`, scale: `${1 - 0.45 * shrink}`, transformOrigin: "540px 470px" }}>
        <LogoCoin x={540} y={470} d={500} at={rel(8.09)} />
      </div>
      <Box x={420} y={G.y + 170} w={600}>
        <Wide t="DEDICATED" at={rel(10.69)} size={48} outline />
        <Big t="MPSC" at={rel(11.35)} size={170} />
        <Wide t="GROUP C" at={rel(11.87)} size={58} color={C.saffronDeep} />
      </Box>
    </>
  );
};

const Lectures: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const prog = interpolate(frame, [rel(13.7), rel(16.3)], [0.05, 0.8], clamp);
  return (
    <>
      <Phone3D x={110} y={G.y - 10} w={290} at={rel(12.9)} tilt={24}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #13254a, #0b1630)" }}>
          <div style={{ position: "absolute", left: 18, right: 18, top: 80, height: 170, borderRadius: 12, background: "#1f3a6e", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 0, height: 0, borderTop: "28px solid transparent", borderBottom: "28px solid transparent", borderLeft: `46px solid ${C.saffron}`, marginLeft: 10 }} />
          </div>
          <div style={{ position: "absolute", left: 18, right: 18, top: 268, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.2)" }}>
            <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 4, background: C.saffron }} />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: "absolute", left: 18, right: 18, top: 310 + i * 70, height: 54, borderRadius: 10, background: "rgba(255,255,255,0.1)" }} />
          ))}
        </div>
      </Phone3D>
      <Box x={430} y={G.y + 40} w={590}>
        <Lead t="एकदम प्रॉपर" at={rel(13.29)} />
        <Big t="VIDEO" at={rel(14.51)} size={150} />
        <Wide t="LECTURES" at={rel(14.87)} size={50} outline />
        <div style={{ display: "flex", gap: 18, marginTop: 24 }}>
          {[
            ["● LIVE", 15.27, "#e11d2e"],
            ["▶ RECORDED", 15.55, C.navy],
          ].map(([t, a, col]) => (
            <Chip key={t as string} t={t as string} at={rel(a as number)} color={col as string} />
          ))}
        </div>
      </Box>
    </>
  );
};
const Chip: React.FC<{ t: string; at: number; color: string }> = ({ t, at: a, color }) => {
  const s = useSpr(a, 12);
  return <div style={{ padding: "12px 24px", borderRadius: 999, backgroundColor: color, color: "#fff", fontFamily: C.wide, fontWeight: 700, fontSize: 26, scale: `${s}`, boxShadow: C.shadow }}>{t}</div>;
};

const Benefits: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Box y={G.y - 10}>
      <Lead t="यामध्ये सगळं भेटणार" at={rel(16.6)} />
    </Box>
    <Check label="LIVE TEST" sub="लाइव्ह टेस्ट" at={rel(18.63)} y={G.y + 70} />
    <Check label="MENTORSHIP" sub="योग्य मार्गदर्शन" at={rel(20.15)} y={G.y + 250} />
    <Check label="GUIDANCE" sub="गाइडन्स" at={rel(21.61)} y={G.y + 430} dark />
  </>
);

const Strategy: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const lens = interpolate(frame, [rel(24.74), rel(25.4)], [0, 1], { ...clamp, easing: EASE });
  const target = useSpr(rel(27.1), 11);
  return (
    <>
      <Box y={G.y - 10}>
        <Lead t="प्रत्येक सब्जेक्ट टॅकल कसं करायचं" at={rel(22.9)} />
      </Box>
      {/* micro detailing: magnifier over lines */}
      <Card3D x={80} y={G.y + 80} w={420} h={300} at={rel(24.6)} from="left" rot={8}>
        <div style={{ padding: 26 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} style={{ height: 10, marginBottom: 20, width: `${90 - (i % 3) * 15}%`, borderRadius: 5, backgroundColor: i === 3 ? C.saffron : "#d8d8d8" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 150 + lens * 60, top: 90, width: 150, height: 150, borderRadius: "50%", border: `12px solid ${C.ink}`, backgroundColor: "rgba(243,156,18,0.12)", scale: `${lens}`, boxShadow: C.shadow }} />
      </Card3D>
      <div style={{ position: "absolute", left: 90, top: G.y + 400 }}>
        <Wide t="MICRO DETAILING" at={rel(24.74)} size={34} />
      </div>
      <div style={{ position: "absolute", left: 560, top: G.y + 70, width: 420, textAlign: "center", rotate: "-6deg" }}>
        <div style={{ display: "inline-block", border: `10px solid ${C.saffronDeep}`, borderRadius: 18, padding: "0 26px" }}>
          <Big t="PYQ" at={rel(25.6)} size={170} color={C.saffronDeep} />
        </div>
      </div>
      {/* focus topic: target */}
      <div style={{ position: "absolute", left: 640, top: G.y + 320, width: 260, height: 260, scale: `${target}`, opacity: Math.min(1, target * 1.5) }}>
        {[1, 0.7, 0.4].map((k, i) => (
          <div key={k} style={{ position: "absolute", inset: `${(1 - k) * 50}%`, borderRadius: "50%", backgroundColor: i % 2 ? "#fff" : i === 2 ? C.saffron : C.ink, boxShadow: i === 0 ? C.shadow : undefined }} />
        ))}
        <div style={{ position: "absolute", left: -60, top: 120, width: 200, height: 8, backgroundColor: C.ink, rotate: "20deg", translate: `${(1 - target) * -300}px 0px` }} />
      </div>
      <div style={{ position: "absolute", left: 560, top: G.y + 595, width: 420, textAlign: "center" }}>
        <Kinetic words={[{ t: "जास्त भर", at: rel(27.6), style: { fontFamily: C.mr, fontWeight: 800, fontSize: 44, color: C.ink } }]} />
      </div>
    </>
  );
};

const AppScene: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const splash = interpolate(frame, [rel(30.88), rel(31.3)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Phone3D x={380} y={G.y - 20} w={310} at={rel(28.7)} tilt={-18}>
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <div style={{ width: 200, height: 200, borderRadius: "50%", overflow: "hidden", scale: `${0.5 + 0.5 * splash}`, opacity: splash }}>
            <Img src={staticFile("images/csn/csn-career-academy-logo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 20, color: C.navy, opacity: splash }}>MPSC GROUP C</div>
        </div>
      </Phone3D>
      <div style={{ position: "absolute", left: 60, top: G.y + 80, width: 300 }}>
        <Lead t="आम्ही शिकवणार" at={rel(29.98)} />
      </div>
      <div style={{ position: "absolute", left: 720, top: G.y + 250 }}>
        <Big t="APP" at={rel(32.8)} size={180} color={C.navy} />
      </div>
    </>
  );
};

const Launch: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [rel(34.36), rel(36.2)], [0, 1], { ...clamp, easing: (t) => t * t });
  return (
    <>
      <Box y={104}>
        <Wide t="COMING SOON" at={rel(34.06)} size={34} />
        <Didone t="Play Store" at={rel(34.86)} size={88} />
        <Lead t="वर लवकरच लाँच" at={rel(35.58)} />
      </Box>
      <div style={{ position: "absolute", left: 900, top: 260 - rise * 200, fontSize: 90, rotate: "-35deg", filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.35))" }}>🚀</div>
    </>
  );
};

const Prereg: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const typed = Math.round(interpolate(frame, [rel(36.9), rel(37.8)], [0, 12], clamp));
  const press = rel(37.84);
  const done = frame >= press + 4;
  return (
    <>
      <Box y={G.y - 10}>
        <Wide t="PRE-REGISTRATION" at={rel(37.16)} size={52} />
      </Box>
      <Card3D x={190} y={G.y + 90} w={700} h={440} at={rel(36.5)} rot={-10}>
        <div style={{ padding: 34, display: "flex", flexDirection: "column", gap: 20 }}>
          {["नाव", "मोबाईल"].map((l, i) => (
            <div key={l}>
              <div style={{ fontFamily: C.mr, fontWeight: 700, fontSize: 28, color: C.inkSoft }}>{l}</div>
              <div style={{ height: 66, borderRadius: 12, border: "2px solid #d0d0d0", display: "flex", alignItems: "center", padding: "0 18px", fontFamily: C.sans, fontWeight: 700, fontSize: 30, color: C.ink }}>
                {i === 0 ? "MPSC Aspirant".slice(0, typed) : "".padEnd(Math.max(0, typed - 4), "•")}
              </div>
            </div>
          ))}
          <div style={{ height: 80, borderRadius: 16, backgroundColor: done ? "#1f9d55" : C.saffron, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: C.wide, fontWeight: 900, fontSize: 30, color: "#fff", scale: frame >= press && frame < press + 5 ? "0.95" : "1" }}>
            {done ? "✓ REGISTERED" : "PRE-REGISTER NOW"}
          </div>
        </div>
      </Card3D>
    </>
  );
};

const Experts: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const stamp = useSpr(rel(47.06), 10);
  return (
    <>
      <Box y={G.y - 20}>
        <Lead t="एकदम तज्ज्ञ लोक" at={rel(39.46)} />
        <Didone t="Experts" at={rel(39.82)} size={130} />
      </Box>
      <Check label="EXPERIENCE" sub="प्रदीर्घ काळापासून अनुभव" at={rel(41.87)} y={G.y + 220} />
      <Card3D x={130} y={G.y + 400} w={820} h={150} at={rel(45.18)} dark>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", height: "100%" }}>
          {[
            ["PRE", 45.82],
            ["MAINS", 46.3],
          ].map(([t, a]) => (
            <div key={t as string} style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 44, color: "#fff", opacity: interpolate(frame, [rel(a as number), rel(a as number) + 6], [0.25, 1], clamp) }}>
              {t} <span style={{ color: C.saffron }}>✓</span>
            </div>
          ))}
        </div>
      </Card3D>
      <div style={{ position: "absolute", left: 700, top: G.y + 540, rotate: "-10deg", scale: `${1.8 - 0.8 * stamp}`, opacity: Math.min(1, stamp * 1.4), border: "8px solid #1f9d55", borderRadius: 14, padding: "4px 18px", fontFamily: C.condensed, fontSize: 64, color: "#1f9d55", backgroundColor: "rgba(255,255,255,0.9)" }}>QUALIFIED</div>
    </>
  );
};

const Teachers: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={110}>
    <Lead t="असे" at={rel(49.0)} />
    <Didone t="Teachers." at={rel(49.4)} size={130} />
    <Lead t="तुम्हाला शिकवणार" at={rel(50.07)} />
  </Box>
);

const Cta: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <LogoCoin x={250} y={G.y + 280} d={360} at={rel(52.82)} />
    <Box x={450} y={G.y + 120} w={580}>
      <Lead t="नक्की करून ठेवा" at={rel(55.0)} />
      <Wide t="PRE-" at={rel(55.44)} size={90} />
      <Wide t="REGISTER" at={rel(55.7)} size={70} color={C.saffronDeep} />
    </Box>
  </>
);

const Offer: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const coin = useSpr(rel(59.26), 11);
  const seats = rel(62.73);
  return (
    <>
      <div style={{ position: "absolute", left: 90, top: G.y + 10, width: 400, height: 400, perspective: 1400, scale: `${0.4 + 0.6 * coin}`, opacity: Math.min(1, coin * 1.6) }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", transform: `rotateY(${(1 - coin) * 720 + Math.sin((frame - seats) / 20) * 10}deg)`, background: `radial-gradient(circle at 35% 30%, #ffd27a, ${C.saffron} 55%, ${C.saffronDeep})`, boxShadow: `${C.shadow}, inset 0 0 0 14px rgba(255,255,255,0.35)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: C.condensed, fontSize: 190, color: "#fff", lineHeight: 0.9, textShadow: "0 6px 0 rgba(0,0,0,0.15)" }}>50%</div>
          <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 52, color: "#fff" }}>OFF</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 90, top: G.y + 160, width: 400, opacity: interpolate(frame, [rel(59.0), rel(59.3)], [1, 0], clamp) }}>
        <Kinetic words={[{ t: "प्री-रजिस्ट्रेशन", at: rel(57.26), style: { fontFamily: C.mr, fontWeight: 800, fontSize: 52, color: C.ink } }, { t: "केलं तर…", at: rel(58.06), style: { fontFamily: C.sans, fontStyle: "italic", fontWeight: 700, fontSize: 40, color: C.inkSoft } }]} />
      </div>
      <Box x={520} y={G.y + 30} w={480}>
        <Lead t="फक्त पहिल्या" at={rel(61.99)} />
        <Big t="100" at={rel(62.73)} size={200} color={C.navy} />
        <Lead t="विद्यार्थ्यांसाठी" at={rel(62.93)} />
      </Box>
      <div style={{ position: "absolute", left: 560, top: G.y + 400, width: 400, display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 4 }}>
        {Array.from({ length: 100 }, (_, i) => {
          const p = interpolate(frame, [seats + i * 0.4, seats + i * 0.4 + 4], [0, 1], clamp);
          return <div key={i} style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: p > 0.5 ? C.saffron : "rgba(0,0,0,0.12)", scale: `${0.6 + 0.4 * p}` }} />;
        })}
      </div>
    </>
  );
};

const Hurry: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const shake = frame < rel(64.68) + 10 && frame >= rel(64.68) ? Math.sin(frame * 3) * 8 : 0;
  return (
    <Box y={120}>
      <div style={{ translate: `${shake}px 0px` }}>
        <Big t="HURRY UP!" at={rel(64.68)} size={150} />
      </div>
      <div style={{ marginTop: 6 }}>
        <Wide t="PRE-REGISTER NOW" at={rel(66.2)} size={38} color={C.saffronDeep} />
      </div>
    </Box>
  );
};

const VIEWS: Record<string, React.FC<{ rel: Rel }>> = {
  problem: Problem,
  brand: Brand,
  lectures: Lectures,
  benefits: Benefits,
  strategy: Strategy,
  app: AppScene,
  launch: Launch,
  prereg: Prereg,
  experts: Experts,
  teachers: Teachers,
  cta: Cta,
  offer: Offer,
  hurry: Hurry,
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
const CaptionLine: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const frame = useCurrentFrame();
  let on = false;
  const ws = text.split(/\s+/).filter(Boolean).map((raw) => {
    const opens = raw.startsWith("*");
    if (opens) on = true;
    const w = { t: raw.replace(/\*/g, ""), k: on };
    if (raw.slice(opens ? 1 : 0).includes("*")) on = false; // "*word*" or "*word*ला"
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

// --------------------------------------------------------------- outro ---
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [20, 34], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <PaperCanvas />
      <LogoCoin x={540} y={760} d={620} at={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: t, translate: `0px ${(1 - t) * 30}px` }}>
        <div style={{ fontFamily: C.sans, fontWeight: 600, fontSize: 30, letterSpacing: 14, color: C.inkSoft }}>PRE-REGISTER NOW</div>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 54, color: C.navy }}>“CSN CAREER ACADEMY”</div>
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 40, color: C.saffronDeep }}>पहिल्या 100 विद्यार्थ्यांना 50% सूट</div>
      </div>
      <Furniture label="CSN" index="00001" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- audio ---
const PromoAudio: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const music = (f: number) => interpolate(f, [0, 8, END - 8, END + 10, durationInFrames - 20, durationInFrames], [0, 0.06, 0.06, 0.16, 0.16, 0], clamp);
  const modeChanges = starts.filter((s, i) => i > 0 && D.beats[i].mode !== D.beats[i - 1].mode);
  const sfx: [string, number, number, number?][] = [
    ...starts.slice(1).map((s) => ["whoosh", s - 10, 0.12] as [string, number, number]),
    ...modeChanges.map((s) => ["swipe", s - 2, 0.2, 14] as [string, number, number, number]),
    ["paper-slide", at(1.56), 0.3, 18],
    ["paper-slide", at(2.62), 0.3, 18],
    ["paper-slide", at(3.66), 0.3, 18],
    ["impact-soft", at(8.09), 0.26, 45],
    ["impact-soft", at(11.35), 0.22, 45],
    ...[18.63, 20.15, 21.61].map((s) => ["tick", at(s), 0.22, 8] as [string, number, number, number]),
    ["impact-soft", at(25.6), 0.22, 45],
    ["riser", at(33.6), 0.16],
    ["tick", at(37.84), 0.25, 8],
    ["impact-soft", at(47.06), 0.24, 45],
    ["impact-soft", at(59.26), 0.28, 45],
    ["impact-soft", at(64.68), 0.28, 45],
    ["impact-soft", END + 4, 0.24, 45],
  ];
  return (
    <>
      <Track name="Voice (Sam, original, enhanced)">
        <Audio name="Sam voice (edited)" src={staticFile(D.voice)} />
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

export const CsnPromo: React.FC = () => {
  const modeChanges = starts.filter((s, i) => i > 0 && D.beats[i].mode !== D.beats[i - 1].mode);
  return (
    <AbsoluteFill>
      <PaperCanvas />
      <Furniture label="CSN CAREER ACADEMY" index="00001" />
      <FaceLayer />
      {D.beats.map((b: Beat, i) => {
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
      <PromoAudio />
    </AbsoluteFill>
  );
};
