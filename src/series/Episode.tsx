import { AbsoluteFill, Sequence } from "remotion";
import "../components/polity/fonts";
import { NegativeFlash } from "../components/polity/PaperKit";
import { AudioEnhancement, type Sfx } from "./components/AudioEnhancement";
import { EpisodeOutro } from "./components/EpisodeOutro";
import { IntroAnimation } from "./components/IntroAnimation";
import { MainContent } from "./components/MainContent";
import { SeriesBackground } from "./components/MotionGraphics";
import { EpisodeSubtitles } from "./components/Subtitles";
import { SERIES } from "./config";
import { srcToOut } from "./edl";
import { EP01 } from "./episodes/ep01";

// One SAM XPLAINS episode: intro (2.5 s) → content (Sam's edited video,
// graphics, subtitles) → outro (3.5 s). To make episode N: add
// src/series/episodes/epNN.ts (+ its EDL) and register it in Root.tsx.
export type EpisodeData = typeof EP01;

export const episodeDuration = (ep: EpisodeData) => SERIES.introFrames + ep.edl.keptFrames + SERIES.outroFrames;

export const Episode: React.FC<{ ep: EpisodeData }> = ({ ep }) => {
  const offset = SERIES.introFrames;
  const contentEnd = offset + ep.edl.keptFrames;
  const beatStarts = ep.beats.map((b) => offset + srcToOut(ep.edl, b.from));
  const sfx: Sfx[] = [
    { name: "tick", at: 4, volume: 0.25, frames: 8 },
    { name: "impact-soft", at: 18, volume: 0.28, frames: 45 },
    { name: "swipe", at: 24, volume: 0.2, frames: 14 },
    { name: "whoosh", at: offset - 12, volume: 0.22 },
    ...beatStarts.slice(1).map((f) => ({ name: "whoosh", at: f - 10, volume: 0.13 })),
    { name: "whoosh", at: contentEnd - 10, volume: 0.2 },
    ...beatStarts.map((f) => ({ name: "paper-slide", at: f + 2, volume: 0.3, frames: 18 })),
    ...beatStarts.map((f) => ({ name: "pin-tap", at: f + 14, volume: 0.22, frames: 6 })),
    { name: "impact-soft", at: contentEnd + 14, volume: 0.24, frames: 45 },
    { name: "tick", at: contentEnd + 36, volume: 0.22, frames: 8 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: SERIES.colors.bg }}>
      <SeriesBackground />
      <MainContent rawVideo={ep.rawVideo} edl={ep.edl} beats={ep.beats} offset={offset} source={ep.source} />
      <EpisodeSubtitles captions={ep.captions} edl={ep.edl} offset={offset} />
      <Sequence name="Intro · SAM XPLAINS presents" durationInFrames={offset}>
        <IntroAnimation episode={ep.number} title={ep.title} />
      </Sequence>
      <Sequence name="Outro · episode complete" from={contentEnd}>
        <EpisodeOutro episode={ep.number} />
      </Sequence>
      {/* Reference-style negative flash on the two big moments. */}
      {ep.beats
        .filter((b) => b.kind === "series100" || b.kind === "assembly")
        .map((b) => (
          <Sequence key={`flash-${b.kind}`} name="Negative flash" from={offset + srcToOut(ep.edl, b.from) - 2} durationInFrames={6}>
            <NegativeFlash />
          </Sequence>
        ))}
      <AudioEnhancement voice={ep.voice} voiceFrom={offset} voiceFrames={ep.edl.keptFrames} sfx={sfx} />
    </AbsoluteFill>
  );
};

export const Episode01: React.FC = () => <Episode ep={EP01} />;
