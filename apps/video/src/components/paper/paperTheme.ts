import { loadFont } from "@remotion/fonts";
import { Easing, interpolate, spring, staticFile } from "remotion";
import { fontsLoaded as muktaLoaded } from "../fonts";

// "Paper" look, matched to the Sam Xplains Indian Polity reference reel:
// light grid-paper background, black heavy headlines, teal accents in a
// hand-written / script face, white cards that pop in with a red pin.
export const paper = {
  bg: "#eef0ef",
  grid: "rgba(40,60,60,0.07)",
  ink: "#111414",
  inkSoft: "#3b4242",
  teal: "#16b8a8",
  tealDeep: "#0e8c80",
  yellow: "#f5c518",
  red: "#e23b3b",
  card: "#ffffff",
  cream: "#f6efdc",
  shadow: "0 18px 40px rgba(20,30,30,0.18), 0 4px 10px rgba(20,30,30,0.12)",
  font: "Mukta, Helvetica, Arial, sans-serif",
  hand: "Kalam, Mukta, sans-serif", // Marathi + English hand-written accent
  script: "'Great Vibes', cursive", // English script accent
} as const;

const DEV =
  "U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF,U+11B00-11B09";
const LAT =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";

// Kalam and Great Vibes: SIL Open Font License 1.1 (see public/fonts/*/OFL-LICENSE.txt).
export const paperFontsLoaded = Promise.all([
  muktaLoaded,
  loadFont({
    family: "Kalam",
    url: staticFile("fonts/kalam/kalam-devanagari-700-normal.woff2"),
    weight: "700",
    unicodeRange: DEV,
  }),
  loadFont({
    family: "Kalam",
    url: staticFile("fonts/kalam/kalam-latin-700-normal.woff2"),
    weight: "700",
    unicodeRange: LAT,
  }),
  loadFont({
    family: "Great Vibes",
    url: staticFile("fonts/great-vibes/great-vibes-latin-400-normal.woff2"),
    weight: "400",
  }),
]);

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

// Springy "pop" (overshoots a little), 0 -> 1.
export const pop = (frame: number, fps: number, delay = 0) =>
  spring({
    frame: frame - delay,
    fps,
    config: { damping: 11, stiffness: 170, mass: 0.7 },
  });

// Fade/shrink out over the last frames of an element's life.
export const outro = (frame: number, end: number, len = 8) =>
  interpolate(frame, [end - len, end], [1, 0], {
    ...clamp,
    easing: Easing.in(Easing.cubic),
  });

export const ease = (frame: number, range: [number, number]) =>
  interpolate(frame, range, [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
