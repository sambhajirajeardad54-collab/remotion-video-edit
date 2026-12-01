import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  Track,
  useVideoConfig,
} from "remotion";
import { CircularFaceCamera } from "../../components/polity/CircularFaceCamera";
import "../../components/polity/fonts";
import { MarathiCaptions } from "../../components/polity/MarathiCaptions";
import { GraphPaperDesk, NegativeFlash, SceneShell } from "../../components/polity/PaperKit";
import { SamXplainsOutro } from "../../components/polity/SamXplainsOutro";
import { POLITY_CAPTIONS } from "../../data/indianPolity";
import { rawVideoPath } from "../../workflow/media";
import {
  BookReveal,
  CommentCta,
  ConstitutionalBodies,
  ConstitutionMaking,
  CooperativeAllInPdf,
  FollowCta,
  FourteenPages,
  Governance,
  HistoricalTimeline,
  IntroScene,
  PartsSchedules,
  SourcesOfConstitution,
  TenDays,
  UnionTerritory,
} from "./PolityScenes";

// SAM XPLAINS · Indian Polity (M. Laxmikanth) — 1080×1920, 30 fps, 55.5 s.
// Sam's original voice plays as ONE continuous track (no cuts, no speed
// change); every scene boundary sits on a phrase of the narration.
export const POLITY_DURATION = 1647; // 54.9 s
const RAW = rawVideoPath("2026-11-15_indian-polity-laxmikanth.mp4");
const VOICE = "audio/indian-polity/voice.mp3";
const MUSIC = "audio/music/background-music.mp3";

// [from, to, component, name] — frames at 30 fps, from the word timestamps.
const SCENES: [number, number, React.FC, string][] = [
  [0, 80, IntroScene, "Intro · Indian Polity"],
  [80, 216, BookReveal, "800 pages · 7–8 months"],
  [216, 330, FourteenPages, "PDF · only 14 pages"],
  [330, 430, HistoricalTimeline, "Visual representation · timeline"],
  [430, 483, ConstitutionMaking, "Making of the constitution"],
  [483, 525, PartsSchedules, "Parts · schedules"],
  [525, 579, SourcesOfConstitution, "Sources of the constitution"],
  [579, 718, UnionTerritory, "Union & territory · rights · DPSP"],
  [718, 852, Governance, "Parliament · judiciary · panchayat raj"],
  [852, 993, ConstitutionalBodies, "Constitutional & non-constitutional bodies"],
  [993, 1104, CooperativeAllInPdf, "Cooperative society · all in PDF"],
  [1104, 1320, TenDays, "10 days · then proper tests"],
  [1320, 1461, CommentCta, "Comment PDF"],
  [1461, 1584, FollowCta, "Follow Sam Xplains"],
];
const OUTRO_FROM = 1584;

// Dotted face cam: 360 px video circle (≈424 px with border and teal ring,
// ≈490 px with orbit and swoosh), bottom-right with safe margins, below the
// caption strip. The recording ends in a CapCut card at 52.85 s, so the face
// holds its last real frame from there on.
const FACE = { diameter: 360, centerX: 1080 - 40 - 245, centerY: 1500 };
const CAPTION_Y = 1190;
const FACE_FREEZE = 1584;

// Negative flash on the two big contrasts (800 → 14, and the PDF reveal).
const FLASHES = [216, 993];

export const IndianPolityReel: React.FC = () => {
  return (
    <AbsoluteFill>
      <GraphPaperDesk />
      {SCENES.map(([from, to, Scene, name], i) => (
        <Sequence key={name} name={name} from={from} durationInFrames={to - from}>
          <SceneShell noEnter={i === 0}>
            <Scene />
          </SceneShell>
        </Sequence>
      ))}
      <Sequence name="Outro · Sam Xplains" from={OUTRO_FROM}>
        <SceneShell noExit>
          <SamXplainsOutro />
        </SceneShell>
      </Sequence>
      {FLASHES.map((f) => (
        <Sequence key={f} name="Negative flash" from={f - 2} durationInFrames={6}>
          <NegativeFlash />
        </Sequence>
      ))}
      <MarathiCaptions captions={POLITY_CAPTIONS} centerY={CAPTION_Y} />
      <Sequence name="Face cam (dotted)">
        <CircularFaceCamera
          src={RAW}
          sourceWidth={480}
          sourceHeight={1068}
          faceX={0.5}
          faceY={0.375}
          headHeight={0.33}
          centerX={FACE.centerX}
          centerY={FACE.centerY}
          diameter={FACE.diameter}
          headFill={0.62}
          enterDelay={2}
          freezeFrom={FACE_FREEZE}
        />
      </Sequence>
      <PolityAudio />
    </AbsoluteFill>
  );
};

// Speech windows (s) for automatic music ducking.
const SPEECH: [number, number][] = [
  [0, 6.97],
  [7.45, 10.79],
  [11.26, 15.9],
  [16.32, 19.08],
  [19.45, 23.78],
  [24.18, 28.16],
  [28.56, 32.9],
  [33.38, 36.6],
  [36.98, 38.4],
  [38.81, 39.16],
  [39.47, 41.37],
  [41.71, 43.83],
  [44.24, 48.47],
  [48.88, 52.8],
];

const PolityAudio: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const music = (f: number) => {
    const t = f / fps;
    const speaking = Math.max(
      ...SPEECH.map(([s, e]) =>
        Math.min(
          interpolate(t, [s - 0.2, s], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          interpolate(t, [e, e + 0.3], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        ),
      ),
    );
    const level = 0.07 + 0.08 * (1 - speaking);
    const fade = interpolate(f, [0, fps, durationInFrames - 1.5 * fps, durationInFrames], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    // Rise a little for the outro once the voice has finished.
    const outro = interpolate(t, [52.9, 53.6], [1, 1.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return level * fade * outro;
  };
  const sfx = (name: string, at: number, volume: number, dur = 30) => (
    <Audio key={`${name}${at}`} name={`${name} @${at}`} src={staticFile(`audio/sfx/${name}.mp3`)} from={at} durationInFrames={dur} volume={volume} />
  );
  return (
    <>
      <Track name="Voice (Sam, original)">
        <Audio name="Sam voice" src={staticFile(VOICE)} />
      </Track>
      <Track name="Music (auto-ducked)">
        <Audio name="Background music" src={staticFile(MUSIC)} loop volume={music} />
      </Track>
      <Track name="SFX">
        {SCENES.slice(1).map(([from]) => sfx("whoosh", from - 10, 0.16))}
        {[90, 246, 335, 440, 618, 762, 860, 1000].map((f) => sfx("paper-slide", f, 0.35, 18))}
        {[256, 336, 444, 454, 610, 762, 797, 812].map((f) => sfx("pin-tap", f, 0.3, 6))}
        {[294, 1104 + 82, OUTRO_FROM + 6].map((f) => sfx("impact-soft", f, 0.22, 45))}
        {[1104 + 62, 1104 + 175, 1104 + 183, 1104 + 191].map((f) => sfx("tick", f, 0.25, 8))}
        {[852 + 18, 852 + 40].map((f) => sfx("paper-slide", f, 0.35, 18))}
        {sfx("paper-flip", 1037, 0.3, 14)}
      </Track>
    </>
  );
};
