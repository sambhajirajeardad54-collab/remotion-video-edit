import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { pad2, SERIES } from "../config";
import type { Beat2 } from "../episodes/ep02";
import { EP02 } from "../episodes/ep02";
import { clamp, Counter, DocImage, DocTitle, Dust, EASE, GlassCard, LightSweep, useSpring } from "./DocKit";
import { DOC, STAGE } from "./theme";

type Rel = (sec: number) => number;
const IMG = EP02.images;
const AI = "प्रतीकात्मक चित्र · AI";
const PHOTO = "ऐतिहासिक छायाचित्र";
const S = STAGE;

// ---------------------------------------------------------------- stats ---
const StatCard: React.FC<{ label: string; icon: string; x: number; at: number; value: number; to?: number; toAt?: number }> = ({ label, icon, x, at, value, to, toAt }) => {
  const frame = useCurrentFrame();
  const changed = to !== undefined && toAt !== undefined && frame >= toAt;
  const flash = toAt !== undefined ? interpolate(frame, [toAt, toAt + 6, toAt + 24], [0, 1, 0], clamp) : 0;
  return (
    <GlassCard x={x} y={S.y + 560} w={300} h={260} delay={at} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, boxShadow: `${DOC.shadow}, 0 0 ${40 * flash}px rgba(255,200,100,${0.8 * flash})` }}>
      <div style={{ fontSize: 46 }}>{icon}</div>
      <div style={{ fontFamily: DOC.sans, fontWeight: 800, fontSize: 36, color: DOC.textSoft }}>{label}</div>
      {changed ? <Counter from={value} to={to!} at={toAt!} size={96} /> : <Counter to={value} at={at} size={96} color={DOC.text} />}
    </GlassCard>
  );
};

const Stats: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const days = Math.round(interpolate(frame, [rel(0.7), rel(2.6)], [0, 18], { ...clamp, easing: EASE }));
  const amend = interpolate(frame, [rel(13.6), rel(14.3)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <DocImage src={IMG.constitutionDark} x={S.x} y={S.y} w={S.w} h={520} focus={[38, 55]} zoom={[1.0, 1.3]} tilt={[10, -12]} label={AI} sweepAt={rel(3.96)} />
      <div style={{ position: "absolute", left: S.x, top: S.y + 30, width: S.w, textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "baseline", gap: 18, padding: "14px 30px", borderRadius: 18, backgroundColor: "rgba(5,11,28,0.72)", border: `2px solid ${DOC.gold}` }}>
          <Counter to={2} at={rel(0.62)} dur={8} size={88} /> <span style={{ fontFamily: DOC.serif, fontSize: 40, color: "#fff", fontWeight: 700 }}>वर्षे</span>
          <Counter to={11} at={rel(1.1)} dur={12} size={88} /> <span style={{ fontFamily: DOC.serif, fontSize: 40, color: "#fff", fontWeight: 700 }}>महिने</span>
          <span style={{ fontFamily: DOC.ui, fontWeight: 900, fontSize: 88, color: DOC.goldBright }}>{days}</span> <span style={{ fontFamily: DOC.serif, fontSize: 40, color: "#fff", fontWeight: 700 }}>दिवस</span>
        </div>
      </div>
      <StatCard label="Article · कलमे" icon="📜" x={S.x} at={rel(6.9)} value={395} to={448} toAt={rel(16.79)} />
      <StatCard label="Part · भाग" icon="📚" x={S.x + 340} at={rel(9.1)} value={22} to={25} toAt={rel(18.5)} />
      <StatCard label="Schedule · अनुसूची" icon="🗂" x={S.x + 680} at={rel(11.4)} value={8} to={12} toAt={rel(20.92)} />
      <div style={{ position: "absolute", left: S.x, top: S.y + 840, width: S.w, textAlign: "center", opacity: amend }}>
        <span style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 44, color: DOC.goldBright }}>संविधानिक संशोधनांनंतर (सध्या)</span>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- ident ---
const Ident: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const s = useSpring(rel(23.96), 13);
  const line = interpolate(frame, [rel(24.0), rel(24.6)], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: S.x, top: S.y + 120, width: S.w }}>
        <DocTitle kicker="SAM XPLAINS · CONSTITUTION SERIES" text="नमस्कार *मित्रांनो*" size={78} delay={0} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: S.y + 420, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, scale: `${0.6 + 0.4 * s}`, opacity: Math.min(1, s * 1.4) }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, fontFamily: DOC.ui, color: DOC.text }}>
          <span style={{ fontSize: 70, fontWeight: 700, color: DOC.gold }}>EP</span>
          <span style={{ fontSize: 230, fontWeight: 900, lineHeight: 0.9, color: DOC.goldBright, textShadow: "0 0 50px rgba(255,200,100,0.4)" }}>{pad2(EP02.number)}</span>
        </div>
        <div style={{ width: 520, height: 5, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.15)", overflow: "hidden" }}>
          <div style={{ width: `${line * (EP02.number / SERIES.totalEpisodes) * 100}%`, minWidth: line * 24, height: "100%", backgroundColor: DOC.goldBright }} />
        </div>
        <div style={{ fontFamily: DOC.ui, fontWeight: 700, fontSize: 38, letterSpacing: 6, color: DOC.textSoft }}>
          {pad2(EP02.number)} / {SERIES.totalEpisodes} · <span style={{ fontFamily: DOC.serif, letterSpacing: 0, color: DOC.text }}>{EP02.title}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// -------------------------------------------------------------- origins ---
// Timeline with a moving indicator; nodes light up as they are spoken.
const NODES = [
  { year: "1934", label: "एम. एन. रॉय", sub: "संकल्पना", at: 27.37 },
  { year: "", label: "काँग्रेस", sub: "मागणी स्वीकारली", at: 28.91 },
  { year: "1940", label: "ऑगस्ट ऑफर", sub: "ब्रिटिश प्लॅन", at: 34.34 },
  { year: "1942", label: "क्रिप्स मिशन", sub: "", at: 35.6 },
  { year: "1946", label: "कॅबिनेट मिशन", sub: "", at: 37.34 },
];

const Origins: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const top = S.y + 250;
  const gap = 640 / (NODES.length - 1);
  const ticks = NODES.map((n) => rel(n.at));
  const idx = ticks.filter((t) => frame >= t).length - 1;
  const indicatorY = interpolate(frame, ticks, NODES.map((_, i) => top + i * gap), { ...clamp, easing: EASE });
  const lineP = interpolate(frame, [0, 24], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <div style={{ position: "absolute", left: S.x, top: S.y, width: S.w }}>
        <DocTitle kicker="Constituent Assembly" text="*संविधान सभेची* मूळ संकल्पना" size={64} delay={rel(25.5)} />
      </div>
      <DocImage src={IMG.mnRoy} x={S.x} y={S.y + 250} w={460} h={340} focus={[45, 40]} zoom={[1.05, 1.18]} tilt={[0, 8]} label="चित्र: Sam यांनी पुरवलेले" delay={rel(26.83)} grade="sepia(0.3)" />
      <div style={{ position: "absolute", left: S.x + 20, top: S.y + 610, opacity: interpolate(frame, [rel(27.37), rel(27.8)], [0, 1], clamp) }}>
        <div style={{ padding: "6px 18px 8px", borderRadius: 10, backgroundColor: DOC.gold, color: DOC.navyDeep, fontFamily: DOC.serif, fontWeight: 800, fontSize: 32 }}>एम. एन. रॉय</div>
      </div>
      {/* vertical timeline on the right */}
      <div style={{ position: "absolute", left: 560, top: top - 10, width: 6, height: 660 * lineP, borderRadius: 3, background: `linear-gradient(180deg, ${DOC.goldBright}, rgba(231,181,73,0.2))` }} />
      <div style={{ position: "absolute", left: 563 - 18, top: indicatorY - 18, width: 36, height: 36, borderRadius: "50%", backgroundColor: DOC.goldBright, boxShadow: "0 0 30px rgba(255,210,122,0.95)", opacity: idx >= 0 ? 1 : 0 }} />
      {NODES.map((n, i) => {
        const on = interpolate(frame, [ticks[i], ticks[i] + 8], [0, 1], clamp);
        return (
          <div key={n.label} style={{ position: "absolute", left: 610, top: top + i * gap - 30, width: 420, display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap", opacity: 0.25 + 0.75 * on, translate: `${(1 - on) * 30}px 0px` }}>
            <span style={{ fontFamily: DOC.ui, fontWeight: 900, fontSize: 38, color: DOC.goldBright }}>{n.year || "•"}</span>
            <span style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 40, color: DOC.text, lineHeight: 1.4 }}>{n.label}</span>
            {n.sub ? <div style={{ width: "100%", fontFamily: DOC.sans, fontWeight: 600, fontSize: 26, color: DOC.textSoft, marginTop: -6 }}>{n.sub}</div> : null}
          </div>
        );
      })}
    </>
  );
};

// -------------------------------------------------------------- cabinet ---
const MEMBERS = [
  { name: "Lord Pethick-Lawrence", role: "Secretary of State for India" },
  { name: "Sir Stafford Cripps", role: "President, Board of Trade" },
  { name: "A. V. Alexander", role: "First Lord of the Admiralty" },
];

const Cabinet: React.FC<{ rel: Rel }> = () => {
  const hub = { x: 540, y: S.y + 260 };
  return (
    <>
      <div style={{ position: "absolute", left: S.x, top: S.y + 40, width: S.w }}>
        <DocTitle kicker="1946" text="*कॅबिनेट मिशन*" size={84} delay={2} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {MEMBERS.map((_, i) => {
          const y = S.y + 420 + i * 170;
          return <DrawLine key={i} d={`M ${hub.x} ${hub.y} C ${hub.x} ${y - 60}, 180 ${y - 60}, 180 ${y}`} at={10 + i * 8} />;
        })}
      </svg>
      {MEMBERS.map((m, i) => (
        <GlassCard key={m.name} x={140} y={S.y + 370 + i * 170} w={820} h={130} delay={14 + i * 8} from="right" style={{ display: "flex", alignItems: "center", gap: 26, padding: "0 30px" }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", border: `3px solid ${DOC.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DOC.ui, fontWeight: 900, fontSize: 38, color: DOC.goldBright }}>{i + 1}</div>
          <div>
            <div style={{ fontFamily: DOC.ui, fontWeight: 800, fontSize: 38, color: DOC.text }}>{m.name}</div>
            <div style={{ fontFamily: DOC.ui, fontWeight: 600, fontSize: 26, color: DOC.textSoft }}>{m.role}</div>
          </div>
        </GlassCard>
      ))}
    </>
  );
};

const DrawLine: React.FC<{ d: string; at: number }> = ({ d, at }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 14], [0, 1], { ...clamp, easing: EASE });
  return <path d={d} fill="none" stroke={DOC.gold} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.8} />;
};

// ------------------------------------------------------------- assembly ---
// FULL-SCREEN cinematic reveal (face cam hidden), then committees overlay.
const Assembly: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const committees = interpolate(frame, [rel(42.73), rel(43.2)], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill>
      <DocImage src={IMG.assemblyHall} x={0} y={0} w={1080} h={1920} focus={[30, 45]} zoom={[1.0, 1.16]} tilt={[0, 0]} frameStyle="none" label={PHOTO} sweepAt={rel(40.13)} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,28,0.55) 0%, rgba(5,11,28,0) 30%, rgba(5,11,28,0) 55%, rgba(5,11,28,0.85) 100%)" }} />
      <div style={{ position: "absolute", left: 50, top: 240, width: 980 }}>
        <DocTitle kicker="Constituent Assembly" text="*संविधान सभेची* निर्मिती" size={86} delay={rel(39.9)} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", justifyContent: "center", gap: 20, opacity: committees, translate: `0px ${(1 - committees) * 40}px` }}>
        {["विविध कमिट्या", "समित्या"].map((t) => (
          <div key={t} style={{ padding: "12px 28px", borderRadius: 999, border: `2px solid ${DOC.gold}`, backgroundColor: "rgba(5,11,28,0.7)", fontFamily: DOC.serif, fontWeight: 800, fontSize: 40, color: DOC.goldBright }}>{t}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------- drafting ---
const Drafting: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const hi = interpolate(frame, [rel(47.11), rel(47.6)], [0, 1], clamp);
  const seven = rel(49.15);
  const root = { x: 540, y: S.y + 330 };
  const kids = [
    { x: 220, label: "केंद्रीय संविधान समिती", sub: "Union Constitution" },
    { x: 540, label: "मसुदा समिती", sub: "Drafting Committee", key: true },
    { x: 860, label: "प्रांतीय संविधान समिती", sub: "Provincial Constitution" },
  ];
  return (
    <>
      <div style={{ position: "absolute", left: S.x, top: S.y, width: S.w }}>
        <DocTitle text="*सगळ्यात महत्त्वाची* समिती" size={64} delay={rel(45.6)} />
      </div>
      <GlassCard x={340} y={root.y - 60} w={400} h={110} delay={rel(44.8)} style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 40, color: DOC.text }}>संविधान सभा</div>
      </GlassCard>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {kids.map((k, i) => (
          <DrawLine key={k.label} d={`M ${root.x} ${root.y + 50} C ${root.x} ${root.y + 130}, ${k.x} ${root.y + 100}, ${k.x} ${root.y + 190}`} at={rel(45.4) + i * 4} />
        ))}
      </svg>
      {kids.map((k, i) => (
        <GlassCard
          key={k.label}
          x={k.x - 150}
          y={root.y + 190}
          w={300}
          h={170}
          delay={rel(45.8) + i * 4}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: 12,
            opacity: k.key ? 1 : 1 - 0.5 * hi,
            borderColor: k.key ? DOC.goldBright : "rgba(231,181,73,0.55)",
            boxShadow: k.key ? `${DOC.shadow}, 0 0 ${50 * hi}px rgba(255,210,122,0.8)` : DOC.shadow,
            scale: k.key ? `${1 + 0.1 * hi}` : "1",
          }}
        >
          <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 34, color: k.key ? DOC.goldBright : DOC.text, lineHeight: 1.2 }}>{k.label}</div>
          <div style={{ fontFamily: DOC.ui, fontWeight: 600, fontSize: 22, color: DOC.textSoft, marginTop: 6 }}>{k.sub}</div>
        </GlassCard>
      ))}
      {/* "seven members": seven seats light up one by one */}
      <div style={{ position: "absolute", left: 0, right: 0, top: S.y + 760, display: "flex", justifyContent: "center", gap: 22 }}>
        {Array.from({ length: 7 }, (_, i) => {
          const p = interpolate(frame, [seven + i * 3, seven + i * 3 + 8], [0, 1], { ...clamp, easing: EASE });
          return (
            <div key={i} style={{ width: 92, height: 92, borderRadius: "50%", border: `3px solid ${DOC.gold}`, backgroundColor: `rgba(231,181,73,${0.85 * p})`, scale: `${0.6 + 0.4 * p}`, opacity: 0.25 + 0.75 * p, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DOC.ui, fontWeight: 900, fontSize: 36, color: DOC.navyDeep }}>
              {i + 1}
            </div>
          );
        })}
      </div>
    </>
  );
};

// ------------------------------------------------------------- ambedkar ---
const Ambedkar: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const plate = interpolate(frame, [rel(51.88), rel(52.4)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <DocImage src={IMG.ambedkarWriting} x={S.x} y={S.y} w={S.w} h={S.h} focus={[45, 38]} zoom={[1.02, 1.2]} tilt={[6, 10]} label={AI} sweepAt={rel(51.9)} />
      <div style={{ position: "absolute", left: S.x + 40, top: S.y + S.h - 230, width: S.w - 80, opacity: plate, translate: `${(1 - plate) * -60}px 0px` }}>
        <div style={{ display: "inline-block", padding: "18px 30px 22px", borderRadius: 16, backgroundColor: "rgba(5,11,28,0.82)", borderLeft: `8px solid ${DOC.goldBright}`, position: "relative", overflow: "hidden" }}>
          <div style={{ fontFamily: DOC.ui, fontWeight: 700, fontSize: 24, letterSpacing: 4, color: DOC.gold }}>CHAIRMAN · DRAFTING COMMITTEE</div>
          <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 58, color: DOC.text }}>डॉ. बाबासाहेब आंबेडकर</div>
          <div style={{ fontFamily: DOC.sans, fontWeight: 700, fontSize: 32, color: DOC.goldBright }}>अध्यक्ष, मसुदा समिती</div>
          <LightSweep at={rel(52.2)} />
        </div>
      </div>
    </>
  );
};

// ------------------------------------------------------------- readings ---
const READINGS = [
  { n: "1", t: "First Reading", d: "जनरल डिस्कशन", at: 56.54 },
  { n: "2", t: "Second Reading", d: "क्लॉज बाय क्लॉज", at: 56.98 },
  { n: "3", t: "Third Reading", d: "", at: 57.38 },
];
const Readings: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const active = frame >= rel(60.39) ? 1 : frame >= rel(58.56) ? 0 : -1;
  return (
    <>
      <DocImage src={IMG.assemblySpeech} x={S.x} y={S.y} w={S.w} h={S.h} focus={[60, 50]} zoom={[1.0, 1.12]} tilt={[0, -8]} label={AI} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,28,0.2), rgba(5,11,28,0.75) 60%)", left: S.x, top: S.y, width: S.w, height: S.h, borderRadius: 22 }} />
      <div style={{ position: "absolute", left: S.x, top: S.y + 40, width: S.w }}>
        <DocTitle kicker="Drafting the Constitution" text="*तीन* रीडिंग" size={80} delay={rel(57.82)} />
      </div>
      {READINGS.map((r, i) => {
        const s = interpolate(frame, [rel(r.at), rel(r.at) + 10], [0, 1], { ...clamp, easing: EASE });
        const on = active === i ? 1 : 0;
        const desc = i === 0 ? interpolate(frame, [rel(59.22), rel(59.6)], [0, 1], clamp) : i === 1 ? interpolate(frame, [rel(61.15), rel(61.5)], [0, 1], clamp) : 0;
        return (
          <div key={r.n} style={{ position: "absolute", left: S.x + 40, top: S.y + 330 + i * 180, width: S.w - 80, height: 150, display: "flex", alignItems: "center", gap: 28, padding: "0 30px", boxSizing: "border-box", borderRadius: 20, backgroundColor: on ? "rgba(231,181,73,0.22)" : "rgba(5,11,28,0.72)", border: `2px solid ${on ? DOC.goldBright : "rgba(231,181,73,0.5)"}`, opacity: s, translate: `${(1 - s) * 120}px 0px`, boxShadow: on ? "0 0 40px rgba(255,210,122,0.5)" : undefined }}>
            <div style={{ width: 96, height: 96, borderRadius: "50%", backgroundColor: on ? DOC.goldBright : "transparent", border: `3px solid ${DOC.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DOC.ui, fontWeight: 900, fontSize: 52, color: on ? DOC.navyDeep : DOC.goldBright }}>{r.n}</div>
            <div>
              <div style={{ fontFamily: DOC.ui, fontWeight: 800, fontSize: 44, color: DOC.text }}>{r.t}</div>
              {r.d ? <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 38, color: DOC.goldBright, opacity: desc }}>{r.d}</div> : null}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------ proposals ---
const Proposals: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const bar = interpolate(frame, [rel(68.46), rel(69.3)], [0, 2500 / 7500], { ...clamp, easing: EASE });
  return (
    <>
      <DocImage src={IMG.assemblySession} x={S.x} y={S.y} w={S.w} h={420} focus={[50, 50]} zoom={[1.05, 1.2]} tilt={[6, 0]} label={PHOTO} grade="sepia(0.25)" />
      <GlassCard x={S.x} y={S.y + 460} w={S.w} h={440} delay={rel(65.9)} style={{ padding: "34px 44px" }}>
        <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 40, color: DOC.textSoft }}>प्रस्ताव (प्रपोजल)</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 6 }}>
          <span style={{ fontFamily: DOC.ui, fontWeight: 900, fontSize: 60, color: DOC.goldBright }}>≈</span>
          <Counter to={7500} at={rel(66.12)} dur={22} size={130} />
        </div>
        <div style={{ marginTop: 26, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${bar * 100}%`, background: `linear-gradient(90deg, ${DOC.gold}, ${DOC.goldBright})`, boxShadow: "0 0 20px rgba(255,210,122,0.8)" }} />
        </div>
        <div style={{ marginTop: 14, fontFamily: DOC.serif, fontWeight: 800, fontSize: 38, color: DOC.text, opacity: bar > 0.01 ? 1 : 0 }}>
          ≈ <span style={{ color: DOC.goldBright }}>2,500</span> संविधानात आणले
        </div>
      </GlassCard>
    </>
  );
};

// -------------------------------------------------------------- adopted ---
// The ORIGINAL Constitution page: slow push toward the closing lines and a
// gold underline on "twenty-sixth day of November, 1949" and "HEREBY ADOPT".
const Adopted: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <DocImage
      src={IMG.preamble}
      x={S.x}
      y={S.y}
      w={S.w}
      h={S.h}
      focus={[50, 72]}
      zoom={[1.0, 1.35]}
      tilt={[8, 0]}
      label="मूळ संविधान · उद्देशिका"
      highlights={[
        { x: 22.2, y: 67.6, w: 29.5, h: 4.4, at: rel(72.18) - rel(70.7), underline: true },
        { x: 52, y: 67.4, w: 26.5, h: 4.8, at: rel(73.72) - rel(70.7) },
      ]}
      sweepAt={6}
    />
    <div style={{ position: "absolute", left: S.x, top: S.y + 20, width: S.w }}>
      <DocTitle text="*26 नोव्हेंबर 1949*" size={76} delay={rel(71.48)} />
    </div>
  </>
);

// ------------------------------------------------------------- enforced ---
const Enforced: React.FC<{ rel: Rel }> = ({ rel }) => {
  const s = useSpring(rel(77.49), 13);
  return (
    <>
      <DocImage src={IMG.constitutionCream} x={S.x} y={S.y} w={S.w} h={S.h} focus={[45, 45]} zoom={[1.05, 1.28]} tilt={[12, -14]} label={AI} sweepAt={rel(77.0)} />
      <div style={{ position: "absolute", left: 0, right: 0, top: S.y + 600, display: "flex", justifyContent: "center", scale: `${0.7 + 0.3 * s}`, opacity: Math.min(1, s * 1.4) }}>
        <div style={{ textAlign: "center", padding: "22px 44px", borderRadius: 22, backgroundColor: "rgba(5,11,28,0.86)", border: `3px solid ${DOC.goldBright}`, boxShadow: DOC.shadow }}>
          <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 84, color: DOC.goldBright }}>26 जानेवारी 1950</div>
          <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 44, color: DOC.text }}>संविधान देशात लागू</div>
        </div>
      </div>
    </>
  );
};

// ----------------------------------------------------------------- days ---
const DayCard: React.FC<{ x: number; at: number; day: string; month: string; title: string; sub: string; tricolour?: boolean }> = ({ x, at, day, month, title, sub, tricolour }) => (
  <GlassCard x={x} y={S.y + 380} w={450} h={470} delay={at} style={{ overflow: "hidden", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: "100%", height: 70, background: tricolour ? `linear-gradient(180deg, ${DOC.saffron} 0 33%, #fff 33% 66%, ${DOC.green} 66%)` : DOC.gold, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DOC.serif, fontWeight: 800, fontSize: 36, color: DOC.navyDeep }}>{tricolour ? "" : month}</div>
    <div style={{ fontFamily: DOC.ui, fontWeight: 900, fontSize: 170, color: DOC.goldBright, lineHeight: 1.05, marginTop: 10 }}>{day}</div>
    <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 36, color: DOC.textSoft }}>{tricolour ? month : ""}</div>
    <div style={{ fontFamily: DOC.serif, fontWeight: 800, fontSize: 48, color: DOC.text, marginTop: 6 }}>{title}</div>
    <div style={{ fontFamily: DOC.sans, fontWeight: 700, fontSize: 28, color: DOC.textSoft }}>{sub}</div>
  </GlassCard>
);

const Days: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const q = interpolate(frame, [rel(89.26), rel(89.5)], [0, 1], clamp);
  return (
    <>
      <DocImage src={IMG.citizens} x={S.x} y={S.y} w={S.w} h={S.h} focus={[50, 45]} zoom={[1.05, 1.15]} tilt={[0, 0]} label={AI} grade="brightness(0.55)" />
      <div style={{ position: "absolute", left: S.x, top: S.y + 50, width: S.w }}>
        <DocTitle text="आपण *साजरा* करतो" size={70} delay={rel(84.9)} />
      </div>
      <DayCard x={S.x + 20} at={rel(83.8)} day="26" month="नोव्हेंबर" title="संविधान दिन" sub="1949 · स्वीकार" />
      <DayCard x={S.x + 510} at={rel(86.66)} day="26" month="जानेवारी" title="प्रजासत्ताक दिन" sub="1950 · अंमल" tricolour />
      <div style={{ position: "absolute", left: 0, right: 0, top: S.y + 880, textAlign: "center", fontFamily: DOC.serif, fontWeight: 800, fontSize: 64, color: DOC.goldBright, opacity: q, scale: `${0.8 + 0.2 * q}` }}>असं का?</div>
    </>
  );
};

// --------------------------------------------------------------- lahore ---
const Lahore: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const swaraj = useSpring(rel(98.01), 12);
  const jan = interpolate(frame, [rel(100.73), rel(101.2)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <div style={{ position: "absolute", left: S.x, top: S.y + 20, width: S.w }}>
        <DocTitle kicker="Indian National Congress · 1929" text="*लाहोर* अधिवेशन" size={86} delay={rel(93.1)} />
      </div>
      <DocImage src={IMG.assemblySession} x={S.x + 140} y={S.y + 300} w={S.w - 280} h={320} focus={[50, 50]} zoom={[1.1, 1.25]} tilt={[0, 10]} label={PHOTO} grade="sepia(0.6) brightness(0.8)" delay={rel(94.0)} />
      <div style={{ position: "absolute", left: 0, right: 0, top: S.y + 660, textAlign: "center", scale: `${0.5 + 0.5 * swaraj}`, opacity: Math.min(1, swaraj * 1.5) }}>
        <div style={{ position: "relative", display: "inline-block", overflow: "hidden", fontFamily: DOC.serif, fontWeight: 800, fontSize: 112, color: DOC.goldBright, textShadow: "0 0 40px rgba(255,200,100,0.45)", padding: "0 10px" }}>
          पूर्ण स्वराज्य
          <LightSweep at={rel(98.4)} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: S.y + 830, textAlign: "center", opacity: jan, translate: `0px ${(1 - jan) * 30}px` }}>
        <span style={{ padding: "10px 30px", borderRadius: 999, backgroundColor: "rgba(5,11,28,0.8)", border: `2px solid ${DOC.gold}`, fontFamily: DOC.serif, fontWeight: 800, fontSize: 44, color: DOC.text }}>
          26 जानेवारी <span style={{ color: DOC.goldBright }}>1930</span>
        </span>
      </div>
    </>
  );
};

// -------------------------------------------------------------- closing ---
const Closing: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const wave = interpolate(frame, [0, 40], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <DocImage src={IMG.lionCapital} x={S.x} y={S.y} w={S.w} h={S.h} focus={[62, 45]} zoom={[1.15, 1.35]} tilt={[0, 12]} label={AI} sweepAt={rel(103.19)} />
      <svg width={S.w} height={140} style={{ position: "absolute", left: S.x, top: S.y + S.h - 160, opacity: 0.9 }}>
        {[DOC.saffron, "#ffffff", DOC.green].map((c, i) => (
          <path key={c} d={`M 0 ${40 + i * 26} C ${S.w * 0.3} ${10 + i * 26 + Math.sin(frame / 14) * 10}, ${S.w * 0.6} ${80 + i * 26}, ${S.w} ${40 + i * 26}`} fill="none" stroke={c} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - wave} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: S.x, top: S.y + 40, width: S.w }}>
        <DocTitle kicker="Republic Day" text="*प्रजासत्ताक दिन* · 26 जानेवारी" size={64} delay={rel(103.19)} />
      </div>
    </>
  );
};

// ------------------------------------------------------- share & follow ---
const Share: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <div style={{ position: "absolute", left: S.x, top: S.y + 120, width: S.w }}>
      <DocTitle text="आवडलं असेल तर *शेअर करा*" size={74} delay={rel(110.17)} />
    </div>
    <GlassCard x={190} y={S.y + 420} w={700} h={300} delay={rel(111.71)} style={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
      {["मित्र 1", "मित्र 2"].map((m, i) => (
        <Friend key={m} name={m} at={rel(112.11) + i * 5} />
      ))}
      <div style={{ fontSize: 90 }}>➜</div>
    </GlassCard>
  </>
);
const Friend: React.FC<{ name: string; at: number }> = ({ name, at }) => {
  const s = useSpring(at, 12);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div style={{ width: 130, height: 130, borderRadius: "50%", backgroundColor: s > 0.5 ? DOC.goldBright : "rgba(255,255,255,0.12)", border: `3px solid ${DOC.gold}`, scale: `${0.8 + 0.2 * s}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64 }}>👤</div>
      <div style={{ fontFamily: DOC.sans, fontWeight: 800, fontSize: 32, color: DOC.text }}>{name}</div>
    </div>
  );
};

const Follow: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const press = rel(121.68);
  const done = frame >= press + 4;
  return (
    <>
      <Dust count={30} seed="follow" speed={0.15} opacity={0.6} />
      <div style={{ position: "absolute", left: S.x, top: S.y + 60, width: S.w }}>
        <DocTitle kicker="MPSC गट-क · Polity" text="*संविधान सिरीज* फॉलो करा" size={70} delay={rel(114.03)} />
      </div>
      <GlassCard x={170} y={S.y + 420} w={740} h={360} delay={rel(120.58)} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <div style={{ fontFamily: DOC.ui, fontWeight: 900, fontSize: 66, letterSpacing: 4, color: DOC.text }}>
          SAM <span style={{ color: DOC.goldBright }}>XPLAINS</span>
        </div>
        <div style={{ width: 480, height: 100, borderRadius: 20, backgroundColor: done ? "rgba(255,255,255,0.12)" : DOC.goldBright, border: `2px solid ${DOC.goldBright}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DOC.ui, fontWeight: 900, fontSize: 44, color: done ? DOC.goldBright : DOC.navyDeep, scale: frame >= press && frame < press + 6 ? "0.94" : "1" }}>
          {done ? "FOLLOWING ✓" : "FOLLOW"}
        </div>
      </GlassCard>
    </>
  );
};

export const DocBeatView: React.FC<{ beat: Beat2; rel: Rel }> = ({ beat, rel }) => {
  switch (beat.kind) {
    case "stats":
      return <Stats rel={rel} />;
    case "ident":
      return <Ident rel={rel} />;
    case "origins":
      return <Origins rel={rel} />;
    case "cabinet":
      return <Cabinet rel={rel} />;
    case "assembly":
      return <Assembly rel={rel} />;
    case "drafting":
      return <Drafting rel={rel} />;
    case "ambedkar":
      return <Ambedkar rel={rel} />;
    case "readings":
      return <Readings rel={rel} />;
    case "proposals":
      return <Proposals rel={rel} />;
    case "adopted":
      return <Adopted rel={rel} />;
    case "enforced":
      return <Enforced rel={rel} />;
    case "days":
      return <Days rel={rel} />;
    case "lahore":
      return <Lahore rel={rel} />;
    case "closing":
      return <Closing rel={rel} />;
    case "share":
      return <Share rel={rel} />;
    case "follow":
      return <Follow rel={rel} />;
  }
};
