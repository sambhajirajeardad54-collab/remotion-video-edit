import { Audio } from "@remotion/media";
import { interpolate, staticFile, Track, useVideoConfig } from "remotion";
import { assertNotReference } from "../../workflow/media";

// Audio for every episode.
// - Voice: Sam's ORIGINAL narration, already cut by the EDL and enhanced by
//   scripts/workflow/edit-voice.py (noise reduction, EQ, compression,
//   -16 LUFS). Never replaced, never AI.
// - Music: the project's original underscore; louder in the intro/outro,
//   ducked well under the voice while Sam speaks.
// - SFX: original synthesized effects, placed on visual events.
export type Sfx = { name: string; at: number; volume?: number; frames?: number };

export const AudioEnhancement: React.FC<{
  voice: string;
  voiceFrom: number;
  voiceFrames: number;
  sfx: Sfx[];
}> = ({ voice, voiceFrom, voiceFrames, sfx }) => {
  assertNotReference(voice, "AudioEnhancement voice");
  const { durationInFrames } = useVideoConfig();
  const music = (f: number) => {
    const under = interpolate(f, [voiceFrom - 6, voiceFrom + 6, voiceFrom + voiceFrames - 4, voiceFrom + voiceFrames + 8], [0.16, 0.055, 0.055, 0.15], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const fade = interpolate(f, [0, 10, durationInFrames - 30, durationInFrames], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return under * fade;
  };
  return (
    <>
      <Track name="Voice (Sam, original, enhanced)">
        <Audio name="Sam voice (edited)" src={staticFile(voice)} from={voiceFrom} />
      </Track>
      <Track name="Music (ducked)">
        <Audio name="Background music" src={staticFile("audio/music/background-music.mp3")} loop volume={music} />
      </Track>
      <Track name="SFX">
        {sfx.map((s, i) => (
          <Audio key={`${s.name}-${s.at}-${i}`} name={`${s.name} @${s.at}`} src={staticFile(`audio/sfx/${s.name}.mp3`)} from={Math.max(0, s.at)} durationInFrames={s.frames ?? 30} volume={s.volume ?? 0.2} />
        ))}
      </Track>
    </>
  );
};
