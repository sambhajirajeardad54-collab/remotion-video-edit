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
    bg: "#f3f3f1", // off-white
    grid: "rgba(28,28,30,0.055)",
    ink: "#1c1c1e", // charcoal
    inkSoft: "#5f6066",
    card: "#ffffff",
    accent: "#2563eb", // series blue
    accentSoft: "rgba(37,99,235,0.10)",
    gold: "#f59e0b", // numbers and dates only
  },
  font: {
    ui: "Montserrat, Mukta, sans-serif",
    marathi: "Mukta, Montserrat, sans-serif",
  },
  shadow: "0 18px 40px rgba(20,20,30,0.12), 0 3px 10px rgba(20,20,30,0.08)",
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
