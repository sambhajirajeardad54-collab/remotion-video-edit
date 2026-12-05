import { Audio, Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { assertNotReference } from "../workflow/media";
import { type Edl, segmentsOf, srcToOut } from "../series/edl";
import type { Beat, Cap, Mode } from "./data";
import { C, Card3D, clamp, EASE, Furniture, Grain, Kinetic, LogoCoin, PaperCanvas, useSpr } from "./kit";

// CSN Academy house style (explainer 05), shared by explainers 06–08:
// paper grid, grain, furniture bar, Sam's WHOLE face (full / large card),
// grade + vignette, punch-in on alternate cuts, blur-in/blur-zoom-out beats,
// white flash on mode change, word-by-word Marathi captions, POP IMAGES with
// a pop SFX, ducked music, light SFX, logo-coin outro.

export type ExplainerData = {
  rawVideo: string;
  voice: string;
  edl: Edl;
  source: { width: number; height: number; faceX: number; faceY: number };
  captions: Cap[];
  beats: Beat[];
};
export type Rel = (sec: number) => number;
export type Sfx = [name: string, frame: number, volume: number, dur?: number];

type Rect = { x: number; y: number; w: number; h: number; r: number };
const FULL: Rect = { x: 0, y: 330, w: 1080, h: 1590, r: 0 };
const SPLIT: Rect = { x: 60, y: 790, w: 960, h: 1070, r: 36 };
const RECT: Record<Mode, Rect> = { full: FULL, split: SPLIT };
export const G = { x: 60, y: 160, w: 960, h: 600 };
const OUTRO = 90;

export const timeline = (D: ExplainerData) => {
  const at = (sec: number) => srcToOut(D.edl, sec);
  const END = D.edl.keptFrames;
  const starts = D.beats.map((b) => at(b.from));
  const modeChanges = starts.filter((s, i) => i > 0 && D.beats[i].mode !== D.beats[i - 1].mode);
  return { at, END, starts, modeChanges, duration: END + OUTRO };
};

// ------------------------------------------------------------- grade ---
// Bright white room, warm beige shirt: warm skin a touch, gentle contrast
// and clarity; no skin smoothing.
const Grade: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="csn-grade" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1.04 0 0 0 0.004  0 1.0 0 0 0.0  0 0 0.95 0 0.006  0 0 0 1 0" />
      <feConvolveMatrix order="3" kernelMatrix="0 -0.15 0  -0.15 1.6 -0.15  0 -0.15 0" preserveAlpha="true" />
    </filter>
  </svg>
);
const GRADE = "url(#csn-grade) contrast(1.08) saturate(1.06) brightness(1.0)";

const FaceLayer: React.FC<{ D: ExplainerData }> = ({ D }) => {
  assertNotReference(D.rawVideo, "FaceLayer");
  const frame = useCurrentFrame();
  const { END, starts } = timeline(D);
  let i = starts.filter((s) => frame >= s).length - 1;
  if (i < 0) i = 0;
  const cur = RECT[D.beats[i].mode];
  const prev = i > 0 ? RECT[D.beats[i - 1].mode] : cur;
  const p = interpolate(frame, [starts[i], starts[i] + 14], [0, 1], { ...clamp, easing: EASE });
  const l = (a: number, b: number) => a + (b - a) * p;
  const r = { x: l(prev.x, cur.x), y: l(prev.y, cur.y), w: l(prev.w, cur.w), h: l(prev.h, cur.h), r: l(prev.r, cur.r) };
  const scale = Math.max(r.w / D.source.width, r.h / D.source.height);
  const bw = D.source.width * scale;
  const bh = D.source.height * scale;
  const left = Math.min(0, Math.max(r.w - bw, r.w / 2 - D.source.faceX * bw));
  const top = Math.min(0, Math.max(r.h - bh, r.h * 0.3 - D.source.faceY * bh));
  const out = interpolate(frame, [END - 6, END + 6], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, overflow: "hidden", boxShadow: r.r > 1 ? C.shadow : undefined, opacity: out, backgroundColor: "#222" }}>
      <Grade />
      {segmentsOf(D.edl).map((s, k) => (
        <Sequence key={s.srcStart} from={s.outStart} durationInFrames={s.srcEnd - s.srcStart} name={`Cut ${k + 1}`}>
          <div style={{ position: "absolute", left, top, width: bw, height: bh, scale: k % 2 ? "1.07" : "1", transformOrigin: `${D.source.faceX * 100}% ${D.source.faceY * 100}%` }}>
            <Video name="Presenter (original)" src={staticFile(D.rawVideo)} trimBefore={s.srcStart} muted objectFit="cover" style={{ width: "100%", height: "100%", filter: GRADE }} />
          </div>
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.30) 100%)" }} />
      <AbsoluteFill style={{ opacity: r.r < 1 ? 1 : 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.55) 100%)" }} />
    </div>
  );
};

// ------------------------------------------------------------ helpers ---
export const Lead: React.FC<{ t: string; at: number; size?: number }> = ({ t, at: a, size = 40 }) => (
  <Kinetic words={[{ t, at: a }]} style={{ fontFamily: C.sans, fontStyle: "italic", fontWeight: 700, fontSize: size, color: C.ink }} />
);
export const Wide: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 74, color = C.ink }) => {
  const frame = useCurrentFrame();
  const track = interpolate(frame, [a, a + 20], [40, 6], { ...clamp, easing: EASE });
  const p = interpolate(frame, [a, a + 10], [0, 1], clamp);
  return <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: size, letterSpacing: track, color, opacity: p, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, whiteSpace: "nowrap", textAlign: "center" }}>{t}</div>;
};
export const Didone: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 150, color = C.ink }) => {
  const s = useSpr(a, 14);
  return <div style={{ fontFamily: C.didone, fontStyle: "italic", fontWeight: 800, fontSize: size, lineHeight: 0.95, color, scale: `${0.7 + 0.3 * s}`, opacity: Math.min(1, s * 1.5), letterSpacing: -2, textAlign: "center", whiteSpace: "nowrap" }}>{t}</div>;
};
export const Big: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 230, color = C.ink }) => {
  const s = useSpr(a, 12);
  return <div style={{ fontFamily: C.condensed, fontSize: size, lineHeight: 0.9, color, scale: `${1.4 - 0.4 * s}`, opacity: Math.min(1, s * 1.6), filter: s < 0.9 ? `blur(${(1 - s) * 14}px)` : undefined, textAlign: "center", whiteSpace: "nowrap" }}>{t}</div>;
};
export const Mr: React.FC<{ t: string; at: number; size?: number; color?: string }> = ({ t, at: a, size = 50, color = C.ink }) => (
  <Kinetic words={[{ t, at: a, style: { fontFamily: C.mr, fontWeight: 800, fontSize: size, color, lineHeight: 1.25 } }]} />
);
export const Box: React.FC<{ x?: number; y: number; w?: number; children: React.ReactNode }> = ({ x = G.x, y, w = G.w, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>{children}</div>
);
export const Chip: React.FC<{ t: string; at: number; color: string; size?: number; mr?: boolean }> = ({ t, at: a, color, size = 26, mr }) => {
  const s = useSpr(a, 11);
  return <div style={{ padding: "12px 24px", borderRadius: 999, backgroundColor: color, color: "#fff", fontFamily: mr ? C.mr : C.wide, fontWeight: mr ? 800 : 700, fontSize: size, scale: `${s}`, boxShadow: C.shadow, whiteSpace: "nowrap" }}>{t}</div>;
};
export const Check: React.FC<{ label: string; at: number; x?: number; y: number; w?: number; dark?: boolean; n?: string; size?: number }> = ({ label, at: a, x = 130, y, w = 820, dark, n = "✓", size = 42 }) => (
  <Card3D x={x} y={y} w={w} h={112} at={a} dark={dark} rot={-4}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, height: "100%", padding: "0 26px" }}>
      <div style={{ width: 64, height: 64, flex: "none", borderRadius: "50%", backgroundColor: C.saffron, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: C.wide, fontSize: 32, fontWeight: 900 }}>{n}</div>
      <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: size, color: dark ? "#fff" : C.ink, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  </Card3D>
);
export const Arrow: React.FC<{ x: number; y: number; w?: number; p: number; color?: string }> = ({ x, y, w = 120, p, color = C.saffronDeep }) => (
  <svg width={w} height={80} style={{ position: "absolute", left: x, top: y }}>
    <path d={`M6 40 L${w - 30} 40`} stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" />
    <path d={`M${w - 50} 16 L${w - 18} 40 L${w - 50} 64`} stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={p > 0.9 ? 1 : 0} />
  </svg>
);

// POP IMAGE — springs in with overshoot, tilts, floats; white-bordered
// print with tape. Plays its own "pop" SFX on entry (always in sync).
export const Pop: React.FC<{ src: string; x: number; y: number; w: number; h: number; at: number; rot?: number; tag?: string; contain?: boolean }> = ({ src, x, y, w, h, at: a, rot = -6, tag, contain }) => {
  const frame = useCurrentFrame();
  const s = useSpr(a, 9);
  const fl = Math.sin((frame - a) / 22) * 6;
  return (
    <>
      <Sequence from={Math.max(0, a)} durationInFrames={14} name="SFX · pop" layout="none">
        <Audio name="pop" src={staticFile("audio/sfx/pop.mp3")} volume={0.5} />
      </Sequence>
      <Sequence from={Math.max(0, a + 5)} durationInFrames={12} name="SFX · tape" layout="none">
        <Audio name="pin-tap" src={staticFile("audio/sfx/pin-tap.mp3")} volume={0.18} />
      </Sequence>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, scale: `${0.15 + 0.85 * s}`, rotate: `${rot * s + (1 - s) * 25}deg`, opacity: Math.min(1, s * 2.2), translate: `0px ${fl}px`, padding: 12, paddingBottom: tag ? 58 : 12, backgroundColor: "#fff", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.32), 0 6px 14px rgba(0,0,0,0.18)", boxSizing: "border-box" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: contain ? "contain" : "cover", borderRadius: 3, backgroundColor: "#fff", filter: "contrast(1.05) saturate(1.05)" }} />
        {tag ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, textAlign: "center", fontFamily: C.mr, fontWeight: 800, fontSize: 30, color: C.ink, whiteSpace: "nowrap" }}>{tag}</div> : null}
        <div style={{ position: "absolute", left: "50%", top: -16, width: 120, height: 34, translate: "-50% 0px", rotate: "-4deg", backgroundColor: "rgba(243,156,18,0.55)" }} />
      </div>
    </>
  );
};

// 3D desk calendar showing a big number (e.g. "2 months left").
export const Calendar: React.FC<{ x: number; y: number; at: number; top: string; big: string; bottom: string }> = ({ x, y, at: a, top, big, bottom }) => {
  const s = useSpr(a, 11);
  const frame = useCurrentFrame();
  const flip = interpolate(frame, [a + 4, a + 18], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 360, height: 400, perspective: 1200, scale: `${0.3 + 0.7 * s}`, opacity: Math.min(1, s * 2) }}>
      <div style={{ position: "absolute", inset: 0, transform: "rotateY(-18deg) rotateX(8deg)", transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 22, backgroundColor: "#fff", boxShadow: C.shadow, overflow: "hidden" }}>
          <div style={{ height: 96, backgroundColor: "#8b1a1a", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: C.wide, fontWeight: 900, fontSize: 40, letterSpacing: 6 }}>{top}</div>
          <div style={{ fontFamily: C.condensed, fontSize: 210, lineHeight: 1.05, textAlign: "center", color: C.ink }}>{big}</div>
          <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 46, textAlign: "center", color: C.saffronDeep }}>{bottom}</div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "100%", transformOrigin: "50% 0%", transform: `rotateX(${flip * 115}deg)`, opacity: flip < 0.98 ? 1 : 0, borderRadius: 22, backgroundColor: "#f3efe6", boxShadow: "0 10px 20px rgba(0,0,0,0.15)", backfaceVisibility: "hidden" }} />
        {[0.25, 0.5, 0.75].map((q) => <div key={q} style={{ position: "absolute", left: `${q * 100}%`, top: -18, width: 14, height: 40, translate: "-7px 0px", borderRadius: 7, backgroundColor: "#555" }} />)}
      </div>
    </div>
  );
};

// Generic video-channel card (drawn; not any platform's logo).
export const ChannelCard: React.FC<{ x: number; y: number; at: number; w?: number }> = ({ x, y, at: a, w = 520 }) => (
  <Card3D x={x} y={y} w={w} h={300} at={a} rot={-6}>
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div style={{ flex: 1, background: `linear-gradient(135deg, ${C.navy}, #24427f)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 110, height: 110, borderRadius: "50%", backgroundColor: "rgba(255,255,255,0.95)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
          <div style={{ width: 0, height: 0, borderTop: "26px solid transparent", borderBottom: "26px solid transparent", borderLeft: `42px solid ${C.saffronDeep}`, marginLeft: 10 }} />
        </div>
      </div>
      <div style={{ height: 90, display: "flex", alignItems: "center", gap: 16, padding: "0 20px" }}>
        <div style={{ width: 58, height: 58, borderRadius: "50%", overflow: "hidden", flex: "none" }}>
          <Img src={staticFile("images/csn/csn-career-academy-logo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 24, color: C.ink, whiteSpace: "nowrap" }}>CSN CAREER ACADEMY</div>
      </div>
    </div>
  </Card3D>
);

// Comment box that types a word, then a "DM" bubble flies in.
export const CommentTyping: React.FC<{ x: number; y: number; at: number; word: string; w?: number; label?: string }> = ({ x, y, at: a, word, w = 900, label = "💬 Comment:" }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [a, a + 8], [0, 1], clamp);
  const n = Math.round(interpolate(frame, [a + 6, a + 6 + Math.min(30, [...word].length * 2)], [0, [...word].length], clamp));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 80, borderRadius: 40, backgroundColor: "#fff", boxShadow: C.shadow, display: "flex", alignItems: "center", padding: "0 30px", boxSizing: "border-box", fontFamily: C.mr, fontWeight: 800, fontSize: 36, color: C.ink, opacity: o, translate: `0px ${(1 - o) * 30}px`, gap: 14 }}>
      <span style={{ color: C.inkSoft, fontSize: 30, whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ color: C.saffronDeep, fontFamily: C.wide, fontWeight: 900, fontSize: 34, letterSpacing: 3, whiteSpace: "nowrap" }}>{[...word].slice(0, n).join("")}</span>
      <span style={{ opacity: Math.floor(frame / 8) % 2 ? 1 : 0, color: C.saffron }}>|</span>
    </div>
  );
};

export const Btn: React.FC<{ t: string; done: string; a: number; color: string }> = ({ t, done, a, color }) => {
  const frame = useCurrentFrame();
  const s = useSpr(a - 6, 12);
  const on = frame >= a + 3;
  return <div style={{ padding: "16px 24px", borderRadius: 16, backgroundColor: on ? "#1f9d55" : color, color: "#fff", fontFamily: C.wide, fontWeight: 900, fontSize: 26, boxShadow: C.shadow, scale: `${s * (frame >= a && frame < a + 4 ? 0.92 : 1)}`, whiteSpace: "nowrap" }}>{on ? done : t}</div>;
};

export { C, Card3D, clamp, EASE, LogoCoin, useSpr };

// ------------------------------------------------------- transitions ---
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

// --------------------------------------------------------------- outro ---
const Outro: React.FC<{ index: string; line: string }> = ({ index, line }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [20, 34], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <PaperCanvas />
      <LogoCoin x={540} y={760} d={620} at={2} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: t, translate: `0px ${(1 - t) * 30}px` }}>
        <div style={{ fontFamily: C.sans, fontWeight: 600, fontSize: 30, letterSpacing: 14, color: C.inkSoft }}>FOLLOW &amp; SUBSCRIBE</div>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 56, color: C.navy }}>CSN CAREER ACADEMY</div>
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 40, color: C.saffronDeep }}>{line}</div>
      </div>
      <Furniture label="CSN" index={index} />
    </AbsoluteFill>
  );
};

// --------------------------------------------------------- composition ---
export const CsnExplainer: React.FC<{
  D: ExplainerData;
  index: string;
  outroLine: string;
  views: Record<string, React.FC<{ rel: Rel }>>;
  sfx: Sfx[];
}> = ({ D, index, outroLine, views, sfx }) => {
  assertNotReference(D.voice, "CsnExplainer voice");
  const { at, END, starts, modeChanges } = timeline(D);
  const { durationInFrames } = useVideoConfig();
  const music = (f: number) => interpolate(f, [0, 8, END - 8, END + 10, durationInFrames - 20, durationInFrames], [0, 0.06, 0.06, 0.16, 0.16, 0], clamp);
  const allSfx: Sfx[] = [
    ...starts.slice(1).map((s): Sfx => ["whoosh", s - 10, 0.12]),
    ...modeChanges.map((s): Sfx => ["swipe", s - 2, 0.2, 14]),
    ...sfx,
    ["impact-soft", END + 4, 0.24, 45],
  ];
  return (
    <AbsoluteFill>
      <PaperCanvas />
      <Furniture label="CSN ACADEMY" index={index} />
      <FaceLayer D={D} />
      {D.beats.map((b, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : END;
        const rel: Rel = (sec) => at(sec) - from;
        const View = views[b.kind];
        return (
          <Sequence key={b.kind} name={`Beat · ${b.kind}`} from={from} durationInFrames={to - from}>
            <Shell dur={to - from}>
              <View rel={rel} />
            </Shell>
          </Sequence>
        );
      })}
      {D.captions.map((c) => {
        const from = at(c.from);
        const to = Math.max(from + 8, at(c.to));
        return (
          <Sequence key={c.from} from={from} durationInFrames={to - from} name={`Cap ${c.text.slice(0, 18)}`}>
            <CaptionLine text={c.text} dur={to - from} />
          </Sequence>
        );
      })}
      {modeChanges.map((f) => (
        <Sequence key={f} from={f - 4} durationInFrames={14} name="White flash">
          <WhiteFlash />
        </Sequence>
      ))}
      <Sequence name="Outro" from={END}>
        <Outro index={index} line={outroLine} />
      </Sequence>
      <Grain />
      <Track name="Voice (presenter, original, enhanced)">
        <Audio name="Voice (edited)" src={staticFile(D.voice)} />
      </Track>
      <Track name="Music (ducked)">
        <Audio name="Background music" src={staticFile("audio/music/background-music.mp3")} loop volume={music} />
      </Track>
      <Track name="SFX">
        {allSfx.map(([n, f, v, d], i) => (
          <Audio key={`${n}${f}${i}`} name={`${n} @${f}`} src={staticFile(`audio/sfx/${n}.mp3`)} from={Math.max(0, f)} durationInFrames={d ?? 30} volume={v * 0.7} />
        ))}
      </Track>
    </AbsoluteFill>
  );
};
