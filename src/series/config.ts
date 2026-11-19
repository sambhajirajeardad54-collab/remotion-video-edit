// SAM XPLAINS — 100-episode series: one visual identity for every episode.
// Change an episode by editing only its file in src/series/episodes/.
export const SERIES = {
  brand: "SAM XPLAINS",
  totalEpisodes: 100,
  fps: 30,
  width: 1080,
  height: 1920,
  introFrames: 75, // 2.5 s opening
  outroFrames: 105, // 3.5 s end card
  colors: {
    // Paper-desk identity (reference: graph-paper desk, pinned paper,
    // black bold type, turquoise handwritten accents).
    bg: "#ececec",
    grid: "rgba(60,60,60,0.16)",
    ink: "#111111",
    inkSoft: "#3a3a3a",
    card: "#fbf6e8", // cream paper
    accent: "#0fb5a8", // turquoise
    accentSoft: "rgba(25,211,197,0.18)",
    gold: "#facc15", // highlights only
  },
  font: {
    ui: "Montserrat, Mukta, sans-serif",
    marathi: "Mukta, Montserrat, sans-serif",
    hand: "Kalam, Mukta, cursive", // turquoise Marathi accents
    script: '"Great Vibes", Kalam, cursive', // turquoise English accents
  },
  shadow: "0 28px 50px rgba(0,0,0,0.22), 0 6px 14px rgba(0,0,0,0.16)",
} as const;

// Layout of every episode (1080×1920): graphics on top, captions in the
// middle band, Sam's video card at the bottom.
export const LAYOUT = {
  margin: 60,
  graphicsTop: 150,
  graphicsBottom: 720,
  captionY: 785,
  card: { x: 60, y: 860, w: 960, h: 960, radius: 40 },
} as const;

export const pad2 = (n: number) => String(n).padStart(2, "0");
