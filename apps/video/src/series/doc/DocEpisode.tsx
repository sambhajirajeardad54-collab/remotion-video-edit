import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, Track, useCurrentFrame, useVideoConfig } from "remotion";
import { assertNotReference } from "../../workflow/media";
import { pad2, SERIES } from "../config";
import { srcToOut } from "../edl";
import { EP02 } from "../episodes/ep02";
import { GraphPaperDesk } from "../../components/polity/PaperKit";
import { clamp, DocTitle, EASE, LightSweep, useSpring } from "./DocKit";
import { DocCaptions, DocFaceCam, DocFacts } from "./DocPresenter";
import { DocBeatView } from "./DocScenes";
import { DOC } from "./theme";

type Ep = typeof EP02;
const OUTRO = 105;

export const docEpisodeDuration = (ep: Ep) => ep.edl.keptFrames + OUTRO;

// Scene shell: 3D camera transition — push in from depth with blur, settle,
// then pull forward and blur out (graph-editor easing, motion blur feel).
const Shell: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const frame = useCurrentFrame();
  const i = interpolate(frame, [0, 12], [0, 1], { ...clamp, easing: EASE });
  const o = interpolate(frame, [dur - 8, dur], [0, 1], { ...clamp, easing: (t) => t * t });
  const blur = (1 - i) * 16 + o * 18;
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, i * 1.3) * (1 - o),
        scale: `${0.92 + 0.08 * i + 0.1 * o}`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        transformOrigin: "50% 32%",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// Reusable: when a caption contains "colour grading" (English or Marathi),
// show the animated COLOUR GRADING title. (Not spoken in Episode 02.)
const COLOUR_RE = /colou?r grading|कलर ग्रेडिंग/i;
const ColourGradingTitle: React.FC = () => {
  const frame = useCurrentFrame();
  const track = interpolate(frame, [0, 26], [40, 6], { ...clamp, easing: EASE });
  const p = interpolate(frame, [0, 10, 50, 60], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 520, opacity: p }}>
      <div style={{ position: "relative", overflow: "hidden", padding: "10px 30px", fontFamily: DOC.ui, fontWeight: 900, fontSize: 92, letterSpacing: track, color: DOC.goldBright, textShadow: "0 0 40px rgba(255,200,100,0.5)" }}>
        COLOUR GRADING
        <LightSweep at={8} dur={24} strength={0.7} />
      </div>
    </AbsoluteFill>
  );
};

const DocOutro: React.FC<{ episode: number }> = ({ episode }) => {
  const frame = useCurrentFrame();
  const s = useSpring(30, 14);
  const tick = interpolate(frame, [14, 30], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <DocTitle text="SAM *XPLAINS*" size={96} onLight />
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width={62} height={62} viewBox="0 0 64 64">
            <circle cx={32} cy={32} r={29} fill={DOC.goldBright} />
            <path d="M18 33 L28 43 L47 22" fill="none" stroke={DOC.navyDeep} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
          </svg>
          <div style={{ fontFamily: DOC.ui, fontWeight: 800, fontSize: 46, letterSpacing: 2, color: DOC.ink }}>EPISODE {pad2(episode)} COMPLETE</div>
        </div>
        <div style={{ marginTop: 20, padding: "20px 46px", borderRadius: 999, backgroundColor: DOC.goldBright, color: DOC.navyDeep, fontFamily: DOC.ui, fontWeight: 900, fontSize: 40, scale: `${s}` }}>
          {episode >= SERIES.totalEpisodes ? "Thank you for watching" : `Follow for Episode ${pad2(episode + 1)}`}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const DocEpisode: React.FC<{ ep: Ep }> = ({ ep }) => {
  const { edl } = ep;
  const starts = ep.beats.map((b) => srcToOut(edl, b.from));
  const asmIdx = ep.beats.findIndex((b) => b.kind === "assembly");
  const hidden = asmIdx >= 0 ? [{ from: starts[asmIdx], to: starts[asmIdx + 1] }] : [];
  const colourAt = ep.captions.filter((c) => COLOUR_RE.test(c.text)).map((c) => srcToOut(edl, c.from));
  const end = edl.keptFrames;
  return (
    <AbsoluteFill>
      {/* LOCKED background layer: the original light-grey grid desk,
          unchanged. Everything below is drawn as separate layers on top. */}
      <GraphPaperDesk />
      {ep.beats.map((b, i) => {
        const from = starts[i];
        const to = i + 1 < starts.length ? starts[i + 1] : end;
        const rel = (sec: number) => srcToOut(edl, sec) - from;
        return (
          <Sequence key={b.kind} name={`Scene · ${b.kind}`} from={from} durationInFrames={to - from}>
            <Shell dur={to - from}>
              <DocBeatView beat={b} rel={rel} />
            </Shell>
          </Sequence>
        );
      })}
      <DocFacts facts={ep.facts} edl={edl} offset={0} hidden={hidden} />
      <DocFaceCam src={ep.rawVideo} edl={edl} offset={0} source={ep.source} hidden={[...hidden, { from: end - 2, to: end + 100000 }]} />
      <DocCaptions captions={ep.captions} edl={edl} offset={0} />
      {colourAt.map((f) => (
        <Sequence key={f} from={f} durationInFrames={60} name="COLOUR GRADING title">
          <ColourGradingTitle />
        </Sequence>
      ))}
      <Sequence name="Outro" from={end}>
        <DocOutro episode={ep.number} />
      </Sequence>
      <DocAudio ep={ep} starts={starts} />
    </AbsoluteFill>
  );
};

const DocAudio: React.FC<{ ep: Ep; starts: number[] }> = ({ ep, starts }) => {
  assertNotReference(ep.voice, "DocAudio");
  const { durationInFrames } = useVideoConfig();
  const end = ep.edl.keptFrames;
  const at = (sec: number) => srcToOut(ep.edl, sec);
  const music = (f: number) => {
    const level = interpolate(f, [0, 10, end - 6, end + 10], [0.12, 0.055, 0.055, 0.15], clamp);
    const fade = interpolate(f, [0, 8, durationInFrames - 30, durationInFrames], [0, 1, 1, 0], clamp);
    return level * fade;
  };
  const kind = (k: string) => starts[ep.beats.findIndex((b) => b.kind === k)];
  const sfx: { name: string; at: number; v: number; f?: number }[] = [
    ...starts.slice(1).map((s) => ({ name: "whoosh", at: s - 10, v: 0.12 })),
    { name: "impact-soft", at: at(6.9), v: 0.2, f: 45 }, // 395
    { name: "impact-soft", at: kind("ident") + 66, v: 0.24, f: 45 }, // EP 02
    ...[27.37, 28.91, 34.34, 35.6, 37.34].map((s) => ({ name: "tick", at: at(s), v: 0.22, f: 8 })),
    { name: "riser", at: kind("assembly") - 28, v: 0.18 },
    { name: "impact-soft", at: kind("assembly") + 2, v: 0.28, f: 45 },
    ...Array.from({ length: 7 }, (_, i) => ({ name: "tick", at: at(49.15) + i * 3, v: 0.15, f: 6 })),
    { name: "impact-soft", at: at(51.9), v: 0.2, f: 45 }, // Ambedkar
    { name: "impact-soft", at: at(72.18), v: 0.24, f: 45 }, // 26 Nov 1949
    { name: "impact-soft", at: at(77.49), v: 0.24, f: 45 }, // 26 Jan 1950
    { name: "impact-soft", at: at(98.01), v: 0.24, f: 45 }, // पूर्ण स्वराज्य
    { name: "riser", at: kind("closing") - 28, v: 0.16 },
    { name: "tick", at: at(121.68), v: 0.25, f: 8 },
    { name: "impact-soft", at: end + 14, v: 0.24, f: 45 },
  ];
  return (
    <>
      <Track name="Voice (Sam, original, enhanced)">
        <Audio name="Sam voice (edited)" src={staticFile(ep.voice)} />
      </Track>
      <Track name="Music (ducked)">
        <Audio name="Background music" src={staticFile("audio/music/background-music.mp3")} loop volume={music} />
      </Track>
      <Track name="SFX">
        {sfx.map((s, i) => (
          <Audio key={`${s.name}${s.at}${i}`} name={`${s.name} @${s.at}`} src={staticFile(`audio/sfx/${s.name}.mp3`)} from={Math.max(0, s.at)} durationInFrames={s.f ?? 30} volume={s.v} />
        ))}
      </Track>
    </>
  );
};

export const Episode02: React.FC = () => <DocEpisode ep={EP02} />;
