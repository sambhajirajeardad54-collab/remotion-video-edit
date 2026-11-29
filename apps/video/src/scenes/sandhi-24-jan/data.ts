import type { PaperCaption } from "../../components/paper/PaperKit";

// Project: raw recording 2026-11-29 (41 s, 1080×1920, 30 fps).
// Captions were rebuilt from the Whisper machine transcript
// (out/analysis/raw_2026-11-29_raw/transcript.json) with word timings.
// Lines marked UNCONFIRMED are best guesses: Sam must check them.
export const SANDHI = {
  rawVideo: "2026-11-29_raw.mp4", // public/videos/raw-video/ (never modified)
  voice: "audio/2026-11-29_raw/voice.mp3", // −16 LUFS copy of the raw audio
  durationInFrames: 1229,
  sourceWidth: 1080,
  sourceHeight: 1920,
  headX: 0.54, // measured from a frame at 14 s
  headY: 0.355,
  sfx: [
    { at: 0, file: "whoosh.mp3", volume: 0.35 },
    { at: 150, file: "tick.mp3", volume: 0.4 },
    { at: 272, file: "impact-soft.mp3", volume: 0.5 },
    { at: 357, file: "swipe.mp3", volume: 0.35 },
    { at: 419, file: "swipe.mp3", volume: 0.35 },
    { at: 462, file: "impact-soft.mp3", volume: 0.45 },
    { at: 522, file: "whoosh.mp3", volume: 0.35 },
    { at: 588, file: "tick.mp3", volume: 0.45 },
    { at: 677, file: "whoosh.mp3", volume: 0.35 },
    { at: 791, file: "impact-soft.mp3", volume: 0.45 },
    { at: 969, file: "tick.mp3", volume: 0.4 },
    { at: 1005, file: "tick.mp3", volume: 0.4 },
    { at: 1046, file: "tick.mp3", volume: 0.4 },
    { at: 1103, file: "whoosh.mp3", volume: 0.35 },
    { at: 1137, file: "tick.mp3", volume: 0.5 },
  ],
} as const;

const s = (t: number) => Math.round(t * 30);
const c = (from: number, to: number, text: string): PaperCaption => ({
  from: s(from),
  to: s(to),
  text,
});

// *word* = teal keyword.
export const SANDHI_CAPTIONS: PaperCaption[] = [
  c(0.0, 2.1, "आपल्या जीवनात खूप *संधी* येतात,"),
  c(2.1, 4.5, "पण त्या संधीचं *सुवर्णसंधीत* कन्व्हर्ट करणं"),
  c(4.5, 6.2, "खूप *कमी लोकांना* जमतं."),
  c(6.2, 8.45, "तर असाच तुमच्या जीवनात"),
  c(8.45, 10.65, "एक दिवस आहे, *24 जानेवारी!*"),
  c(10.65, 12.95, "तुमच्या जीवनातली खूप मोठी *सुवर्णसंधी*"),
  c(12.95, 15.4, "ही संधी *सुवर्णसंधीत* कन्व्हर्ट करा,"),
  c(15.4, 17.4, "मित्रांनो, एकदम *unbeatable* बना!"), // UNCONFIRMED: "unbeatable"
  c(17.4, 19.55, "या काळात 24 तासांमधले"),
  c(19.55, 22.5, "*12 तास* स्टडीवर फोकस करा,"),
  c(23.15, 24.95, "*सोशल लाइफ* सगळी destroy करा"), // 21.4-23.1 unclear, left out
  c(24.95, 26.35, "आणि *स्टडीवर फोकस* करा."),
  c(26.35, 28.95, "कारण नंतर *regret* नाही झाला पाहिजे"), // date said here UNCONFIRMED
  c(28.95, 31.4, "की *24 जानेवारीपर्यंत* मी काही अभ्यास केला नाही."),
  c(31.4, 33.4, "त्यासाठी proper *strategy* पाहिजे,"),
  c(33.4, 34.85, "*syllabus* माहिती असला पाहिजे,"),
  c(34.85, 36.75, "*analysis* झाला पाहिजे."),
  c(36.75, 38.85, "त्यासाठी *Sam Xplains* चॅनलला follow करा!"),
  // 38.9-41.0 unclear in the transcript: no caption until Sam confirms.
];
