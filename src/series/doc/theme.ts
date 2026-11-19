import "../../components/fonts"; // Mukta + Noto Serif Devanagari
import "../../components/polity/fonts"; // Montserrat

// SAM XPLAINS documentary theme (Episode 02 onwards): dark navy, warm gold,
// cream document textures, thin tricolour accents.
export const DOC = {
  navy: "#0a1530",
  navyDeep: "#050b1c",
  navyCard: "rgba(16,32,68,0.82)",
  gold: "#e7b549",
  goldBright: "#ffd27a",
  cream: "#f4ecd8",
  text: "#ffffff",
  textSoft: "rgba(255,255,255,0.78)",
  saffron: "#ff9933",
  green: "#138808",
  serif: '"Noto Serif Devanagari", Mukta, serif',
  sans: "Mukta, Montserrat, sans-serif",
  ui: "Montserrat, Mukta, sans-serif",
  // On the light-grey grid desk (locked background layer):
  ink: "#111111",
  inkSoft: "#3a3a3a",
  goldDeep: "#a8700f",
  shadow: "0 30px 70px rgba(0,0,0,0.55), 0 8px 20px rgba(0,0,0,0.35)",
} as const;

// 1080×1920 layout: graphics stage on top, captions band, face-cam circle
// bottom-right (reference circle ≈ 405 px at 1080 wide, +18 % → 480 px),
// key-fact panel to the left of the circle.
export const STAGE = { x: 50, y: 130, w: 980, h: 930 } as const;
export const CAPTION_Y = 1150;
export const FACE = { d: 480, cx: 1080 - 48 - 240, cy: 1920 - 170 - 240 } as const;
export const FACT = { x: 50, y: 1290, w: 470, h: 420 } as const;
