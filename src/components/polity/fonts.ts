import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";
import "../fonts"; // Mukta (Marathi body / captions)

// Paper-desk look (all SIL Open Font License 1.1, licences in public/fonts/):
// - Montserrat: black bold English headings ("INDIAN POLITY")
// - Great Vibes: turquoise script accents in English ("Laxmikanth")
// - Kalam: turquoise handwritten accents in Marathi
const DEVANAGARI =
  "U+0900-097F,U+1CD0-1CF9,U+200C-200D,U+20A8,U+20B9,U+20F0,U+25CC,U+A830-A839,U+A8E0-A8FF,U+11B00-11B09";
const LATIN =
  "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";

export const polityFontsLoaded = Promise.all([
  ...(["700", "800", "900"] as const).map((weight) =>
    loadFont({
      family: "Montserrat",
      url: staticFile(`fonts/montserrat/montserrat-latin-${weight}-normal.woff2`),
      weight,
      unicodeRange: LATIN,
    }),
  ),
  loadFont({
    family: "Great Vibes",
    url: staticFile("fonts/great-vibes/great-vibes-latin-400-normal.woff2"),
    weight: "400",
    unicodeRange: LATIN,
  }),
  loadFont({
    family: "Kalam",
    url: staticFile("fonts/kalam/kalam-devanagari-700-normal.woff2"),
    weight: "700",
    unicodeRange: DEVANAGARI,
  }),
  loadFont({
    family: "Kalam",
    url: staticFile("fonts/kalam/kalam-latin-700-normal.woff2"),
    weight: "700",
    unicodeRange: LATIN,
  }),
]);

export const paper = {
  desk: "#ececec",
  grid: "rgba(60,60,60,0.16)",
  ink: "#111111",
  inkSoft: "#3a3a3a",
  teal: "#19d3c5",
  tealDeep: "#0fb5a8",
  cream: "#f4ecd8",
  creamEdge: "#e2d6b8",
  pin: "#d6262b",
  sans: "Montserrat, Mukta, sans-serif",
  marathi: "Mukta, sans-serif",
  script: '"Great Vibes", Kalam, cursive',
  hand: "Kalam, Mukta, cursive",
  shadow: "0 30px 60px rgba(0,0,0,0.28), 0 8px 18px rgba(0,0,0,0.18)",
} as const;
