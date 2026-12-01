import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { paper } from "../../components/polity/fonts";
import {
  CameraPush,
  Cutout,
  DottedLine,
  KineticTitle,
  PinnedCard,
  PuzzleWord,
  TornLabel,
  Typewriter,
} from "../../components/polity/PaperKit";

// Scenes for the Indian Polity Reel (1080×1920). Graphics stay inside
// y 150–1150; captions sit at y≈1235; the face cam is bottom-right.
// All facts shown are standard Laxmikanth (Indian Polity) content and match
// Sam's PDF pages in public/images/polity/.

export const IMG = {
  cover: "images/polity/laxmikanth-7e-cover.jpg",
  history: "images/polity/pdf-historical-background.jpg",
  making: "images/polity/pdf-making-of-constitution.jpg",
  sources: "images/polity/pdf-sources-of-constitution.jpg",
  preamble: "images/polity/pdf-preamble.jpg",
  union: "images/polity/pdf-union-territory.jpg",
  citizenship: "images/polity/pdf-citizenship.jpg",
};
const PAGE_RATIO = 1220 / 1480; // PDF pages, width / height after cropping

const useSpring = (delay: number, damping = 15) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

const GhostText: React.FC<{ text: string; x: number; y: number; size: number; delay?: number }> = ({
  text,
  x,
  y,
  size,
  delay = 0,
}) => {
  const s = useSpring(delay, 20);
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        fontFamily: paper.sans,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 0.9,
        letterSpacing: -size * 0.04,
        color: "rgba(20,20,20,0.13)",
        translate: `${(1 - s) * 200 - frame * 0.3}px 0px`,
        opacity: s,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// ------------------------------------------------- 0.0–2.7 s · Intro ---
export const IntroScene: React.FC = () => (
  <CameraPush to={1.05}>
    <GhostText text="POLITY" x={-40} y={120} size={300} delay={0} />
    <Cutout src={IMG.cover} x={300} y={180} width={480} delay={2} rotate={-6} rotateY={-14} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 860 }}>
      <KineticTitle bold="INDIAN POLITY" script="M. Laxmikanth" delay={8} boldSize={118} scriptSize={124} />
    </div>
  </CameraPush>
);

// --------------------------------- 2.7–7.2 s · 800 pages, 7–8 months ---
export const BookReveal: React.FC = () => {
  const months = useSpring(64);
  return (
    <CameraPush from={1.02} to={1.08}>
      <GhostText text="800" x={-30} y={130} size={560} delay={0} />
      <Cutout src={IMG.cover} x={540} y={300} width={400} delay={0} rotate={7} rotateY={18} from="right" />
      <div style={{ position: "absolute", left: 70, top: 300, width: 460 }}>
        <KineticTitle
          bold="800"
          script="पेजेस"
          scriptFont={paper.hand}
          boldSize={220}
          scriptSize={120}
          align="left"
          scriptOffset={[120, -40]}
          delay={6}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 820,
          opacity: months,
          translate: `0px ${(1 - months) * 60}px`,
        }}
      >
        <TornLabel text="कव्हर करायला" delay={64} fontSize={60} rotate={-2} />
        <div style={{ height: 12 }} />
        <TornLabel
          text="७–८ महिने"
          delay={74}
          fontSize={110}
          rotate={1.5}
          background="#151515"
          color={paper.teal}
        />
      </div>
    </CameraPush>
  );
};

// ------------------------------------ 7.2–11.0 s · PDF of only 14 pages ---
export const FourteenPages: React.FC = () => {
  return (
    <CameraPush to={1.05}>
      <div style={{ position: "absolute", left: 70, top: 170, width: 940 }}>
        <KineticTitle bold="माझी PDF" boldFont={paper.marathi} boldSize={96} align="left" delay={2} />
      </div>
      {/* Pages land as the number assembles. */}
      <PinnedCard x={90} y={420} width={330} height={330 / PAGE_RATIO} image={IMG.history} rotate={-8} delay={8} from="left" />
      <PinnedCard x={660} y={440} width={330} height={330 / PAGE_RATIO} image={IMG.making} rotate={7} delay={16} from="right" />
      <div style={{ position: "absolute", left: 260, top: 360 }}>
        <PuzzleWord text="14" width={560} height={520} fontSize={420} delay={56} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center" }}>
        <TornLabel text="फक्त 14 पेजेस" delay={84} fontSize={92} rotate={-1.5} />
      </div>
    </CameraPush>
  );
};

// ---------------- 11.0–14.3 s · proper visual representation (timeline) ---
const YEARS = [1773, 1784, 1813, 1833, 1853, 1858, 1861, 1892, 1909, 1919, 1935, 1947];
const KEY: Record<number, string> = { 1773: "रेग्युलेटिंग ॲक्ट", 1935: "भारत सरकार कायदा" };

export const HistoricalTimeline: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <CameraPush to={1.04}>
      <div style={{ position: "absolute", left: 60, top: 150, width: 960 }}>
        <KineticTitle bold="VISUAL" script="Representation" boldSize={120} scriptSize={110} align="left" scriptOffset={[160, -36]} />
      </div>
      <PinnedCard x={70} y={430} width={420} height={420 / PAGE_RATIO} image={IMG.history} rotate={-4} delay={6} zoomTo={1.12} imagePosition="20% 20%" />
      {/* Years drop one by one along a dotted rail. */}
      <DottedLine x1={600} y1={420} x2={600} y2={1130} delay={10} duration={40} />
      {YEARS.map((y, i) => {
        const d = 14 + i * 5;
        const p = interpolate(frame, [d, d + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const key = KEY[y];
        return (
          <div
            key={y}
            style={{
              position: "absolute",
              left: 570,
              top: 410 + i * 59,
              display: "flex",
              alignItems: "center",
              gap: 16,
              opacity: p,
              translate: `${(1 - p) * 80}px 0px`,
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                backgroundColor: key ? paper.teal : paper.ink,
                border: "4px solid #fff",
                boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
              }}
            />
            <div
              style={{
                fontFamily: paper.sans,
                fontWeight: 900,
                fontSize: key ? 50 : 40,
                color: key ? paper.tealDeep : paper.ink,
              }}
            >
              {y}
            </div>
            {key ? (
              <div style={{ fontFamily: paper.marathi, fontWeight: 800, fontSize: 36, color: paper.ink }}>
                {key}
              </div>
            ) : null}
          </div>
        );
      })}
    </CameraPush>
  );
};

// -------------------------- 14.3–16.1 s · making of the constitution ---
const DateCard: React.FC<{ date: string; text: string; delay: number; y: number; rotate: number }> = ({
  date,
  text,
  delay,
  y,
  rotate,
}) => (
  <PinnedCard x={110} y={y} width={860} height={220} delay={delay} rotate={rotate} from="right" padding={0}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 30, padding: "0 46px" }}>
      <div style={{ fontFamily: paper.hand, fontWeight: 700, fontSize: 64, color: paper.tealDeep, whiteSpace: "nowrap" }}>
        {date}
      </div>
      <div style={{ fontFamily: paper.marathi, fontWeight: 800, fontSize: 50, color: paper.ink, lineHeight: 1.15 }}>
        {text}
      </div>
    </div>
  </PinnedCard>
);

export const ConstitutionMaking: React.FC = () => (
  <CameraPush to={1.04}>
    <div style={{ position: "absolute", left: 60, top: 160, width: 960 }}>
      <KineticTitle bold="संविधानाची" script="निर्मिती" boldFont={paper.marathi} scriptFont={paper.hand} boldSize={104} scriptSize={120} align="left" scriptOffset={[300, -40]} />
    </div>
    <DateCard date="26 नोव्हें 1949" text="संविधान स्वीकारले" delay={4} y={540} rotate={-2} />
    <DateCard date="26 जाने 1950" text="संविधान अंमलात" delay={14} y={810} rotate={1.5} />
  </CameraPush>
);

// ------------------- 16.1–17.5 s · parts & schedules (original constitution) ---
const Stat: React.FC<{ value: number; label: string; delay: number }> = ({ value, label, delay }) => {
  const frame = useCurrentFrame();
  const s = useSpring(delay, 14);
  const n = Math.round(interpolate(frame, [delay, delay + 12], [0, value], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", scale: `${0.5 + 0.5 * s}`, opacity: Math.min(1, s * 1.5) }}>
      <div style={{ fontFamily: paper.sans, fontWeight: 900, fontSize: 150, color: paper.ink, lineHeight: 1 }}>{n}</div>
      <div style={{ fontFamily: paper.hand, fontWeight: 700, fontSize: 64, color: paper.tealDeep }}>{label}</div>
    </div>
  );
};

export const PartsSchedules: React.FC = () => (
  <CameraPush to={1.05}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center" }}>
      <TornLabel text="मूळ संविधान" delay={0} fontSize={84} />
    </div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 520, display: "flex", justifyContent: "space-around" }}>
      <Stat value={395} label="कलमे" delay={2} />
      <Stat value={22} label="भाग" delay={6} />
      <Stat value={8} label="परिशिष्टे" delay={10} />
    </div>
  </CameraPush>
);

// --------------------------- 17.5–19.3 s · sources of the constitution ---
type FlagId = "uk" | "usa" | "ireland" | "canada" | "australia" | "france" | "germany" | "ussr" | "sa" | "japan";
const COUNTRIES: { name: string; flag: FlagId }[] = [
  { name: "ब्रिटन", flag: "uk" },
  { name: "अमेरिका", flag: "usa" },
  { name: "आयर्लंड", flag: "ireland" },
  { name: "कॅनडा", flag: "canada" },
  { name: "ऑस्ट्रेलिया", flag: "australia" },
  { name: "फ्रान्स", flag: "france" },
  { name: "जर्मनी", flag: "germany" },
  { name: "USSR", flag: "ussr" },
  { name: "द. आफ्रिका", flag: "sa" },
  { name: "जपान", flag: "japan" },
];

// Simplified flags (60×40 viewBox), recognisable at chip size.
const UnionJack: React.FC = () => (
  <g>
    <rect width={60} height={40} fill="#012169" />
    <path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth={8} />
    <path d="M0 0 L60 40 M60 0 L0 40" stroke="#c8102e" strokeWidth={3} />
    <path d="M30 0 V40 M0 20 H60" stroke="#fff" strokeWidth={12} />
    <path d="M30 0 V40 M0 20 H60" stroke="#c8102e" strokeWidth={7} />
  </g>
);

const Flag: React.FC<{ id: FlagId }> = ({ id }) => (
  <svg width={60} height={40} viewBox="0 0 60 40" style={{ borderRadius: 3, boxShadow: "0 0 0 1px rgba(0,0,0,0.18)" }}>
    {id === "uk" ? <UnionJack /> : null}
    {id === "usa" ? (
      <g>
        {Array.from({ length: 7 }, (_, i) => (
          <rect key={i} y={(i * 40) / 7} width={60} height={40 / 7} fill={i % 2 ? "#fff" : "#b22234"} />
        ))}
        <rect width={26} height={22} fill="#3c3b6e" />
      </g>
    ) : null}
    {id === "ireland" ? (
      <g>
        <rect width={20} height={40} fill="#169b62" />
        <rect x={20} width={20} height={40} fill="#fff" />
        <rect x={40} width={20} height={40} fill="#ff883e" />
      </g>
    ) : null}
    {id === "canada" ? (
      <g>
        <rect width={60} height={40} fill="#fff" />
        <rect width={15} height={40} fill="#d52b1e" />
        <rect x={45} width={15} height={40} fill="#d52b1e" />
        <path d="M30 9 L33 16 L38 14 L36 22 L40 24 L32 26 L31 32 H29 L28 26 L20 24 L24 22 L22 14 L27 16 Z" fill="#d52b1e" />
      </g>
    ) : null}
    {id === "australia" ? (
      <g>
        <rect width={60} height={40} fill="#012169" />
        <g transform="scale(0.5)">
          <UnionJack />
        </g>
        <circle cx={15} cy={31} r={3.5} fill="#fff" />
        <circle cx={46} cy={10} r={2} fill="#fff" />
        <circle cx={52} cy={20} r={2} fill="#fff" />
        <circle cx={44} cy={30} r={2} fill="#fff" />
      </g>
    ) : null}
    {id === "france" ? (
      <g>
        <rect width={20} height={40} fill="#0055a4" />
        <rect x={20} width={20} height={40} fill="#fff" />
        <rect x={40} width={20} height={40} fill="#ef4135" />
      </g>
    ) : null}
    {id === "germany" ? (
      <g>
        <rect width={60} height={14} fill="#000" />
        <rect y={13} width={60} height={14} fill="#dd0000" />
        <rect y={26} width={60} height={14} fill="#ffce00" />
      </g>
    ) : null}
    {id === "ussr" ? (
      <g>
        <rect width={60} height={40} fill="#cc0000" />
        <path d="M10 5 L11.2 8.6 L15 8.6 L12 10.8 L13 14.4 L10 12.2 L7 14.4 L8 10.8 L5 8.6 L8.8 8.6 Z" fill="#ffd700" />
        <path d="M7 22 Q11 26 15 22 M9 19 L14 25" stroke="#ffd700" strokeWidth={1.8} fill="none" />
      </g>
    ) : null}
    {id === "sa" ? (
      <g>
        <rect width={60} height={20} fill="#e03c31" />
        <rect y={20} width={60} height={20} fill="#001489" />
        <path d="M0 0 L26 20 L0 40 Z M26 20 H60" stroke="#fff" strokeWidth={13} fill="none" />
        <path d="M0 0 L26 20 L0 40 M26 20 H60" stroke="#007749" strokeWidth={8} fill="none" />
        <path d="M0 6 L18 20 L0 34 Z" fill="#ffb81c" />
        <path d="M0 10 L14 20 L0 30 Z" fill="#000" />
      </g>
    ) : null}
    {id === "japan" ? (
      <g>
        <rect width={60} height={40} fill="#fff" />
        <circle cx={30} cy={20} r={12} fill="#bc002d" />
      </g>
    ) : null}
  </svg>
);

export const SourcesOfConstitution: React.FC = () => {
  const cx = 540;
  const cy = 700;
  return (
    <CameraPush to={1.04}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150 }}>
        <KineticTitle bold="SOURCES" script="of the Constitution" boldSize={112} scriptSize={86} scriptOffset={[80, -26]} />
      </div>
      {COUNTRIES.map((c, i) => {
        const a = (i / COUNTRIES.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * 390;
        const y = cy + Math.sin(a) * 300;
        return <DottedLine key={`l${c.name}`} x1={cx} y1={cy} x2={x} y2={y} delay={2 + i * 2} duration={10} />;
      })}
      <div style={{ position: "absolute", left: cx - 150, top: cy - 70 }}>
        <TornLabel text="संविधान" delay={0} fontSize={76} background="#151515" color={paper.teal} />
      </div>
      {COUNTRIES.map((c, i) => {
        const a = (i / COUNTRIES.length) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * 390;
        const y = cy + Math.sin(a) * 300;
        return <CountryChip key={c.name} {...c} x={x} y={y} delay={6 + i * 2} />;
      })}
    </CameraPush>
  );
};

const CountryChip: React.FC<{ name: string; flag: FlagId; x: number; y: number; delay: number }> = ({
  name,
  flag,
  x,
  y,
  delay,
}) => {
  const s = useSpring(delay, 13);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        scale: `${s}`,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 20px 12px 12px",
        backgroundColor: "#ffffff",
        borderRadius: 12,
        boxShadow: "0 10px 22px rgba(0,0,0,0.22)",
        whiteSpace: "nowrap",
      }}
    >
      <Flag id={flag} />
      <div style={{ fontFamily: paper.marathi, fontWeight: 800, fontSize: 40, color: paper.ink }}>{name}</div>
    </div>
  );
};

// ------- 19.3–24.0 s · Union & territory (Art. 1–4) + rights, duties, DPSP ---
const ARTICLES = [
  ["कलम 1", "संघराज्याचे नाव व क्षेत्र"],
  ["कलम 2", "नवीन राज्यांचा प्रवेश / स्थापना"],
  ["कलम 3", "राज्यांची निर्मिती व बदल"],
  ["कलम 4", "कलम 2 व 3 खालील कायदे"],
];

const ArticleCard: React.FC<{ n: string; t: string; delay: number; x: number; y: number; rot: number }> = ({
  n,
  t,
  delay,
  x,
  y,
  rot,
}) => {
  const s = useSpring(delay, 14);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 440,
        height: 170,
        rotate: `${rot}deg`,
        translate: `${(1 - s) * 900}px 0px`,
        backgroundColor: "#ffffff",
        borderRadius: 14,
        boxShadow: paper.shadow,
        padding: "18px 24px",
        boxSizing: "border-box",
        borderLeft: `14px solid ${paper.teal}`,
      }}
    >
      <div style={{ fontFamily: paper.marathi, fontWeight: 800, fontSize: 46, color: paper.tealDeep }}>{n}</div>
      <div style={{ fontFamily: paper.marathi, fontWeight: 700, fontSize: 36, color: paper.ink, lineHeight: 1.2 }}>{t}</div>
    </div>
  );
};

const TOPICS: { text: string; at: number }[] = [
  { text: "नागरिकत्व", at: 52 }, // 21.08 s
  { text: "मूलभूत हक्क", at: 69 }, // 21.6 s
  { text: "मूलभूत कर्तव्ये", at: 92 }, // 22.34 s
  { text: "मार्गदर्शक तत्त्वे (DPSP)", at: 115 }, // 23.16 s
];

export const UnionTerritory: React.FC = () => (
  <CameraPush to={1.03}>
    <div style={{ position: "absolute", left: 60, top: 140 }}>
      <TornLabel text="संघराज्य व त्याचे क्षेत्र" delay={4} fontSize={66} />
    </div>
    {ARTICLES.map(([n, t], i) => (
      <ArticleCard key={n} n={n} t={t} delay={10 + i * 5} x={i % 2 === 0 ? 70 : 570} y={290 + Math.floor(i / 2) * 200} rot={i % 2 === 0 ? -1.5 : 1.2} />
    ))}
    <div style={{ position: "absolute", left: 70, top: 720, display: "flex", flexWrap: "wrap", gap: 22, width: 940 }}>
      {TOPICS.map((t, i) => (
        <TornLabel key={t.text} text={t.text} delay={t.at} fontSize={58} rotate={i % 2 ? 1.5 : -1.5} background={i % 2 ? "#151515" : "#ffffff"} color={i % 2 ? paper.teal : paper.ink} from={i % 2 ? "right" : "left"} />
      ))}
    </div>
  </CameraPush>
);

// --------------- 24.0–28.4 s · parliament, judiciary, panchayat raj ---
const Icon: React.FC<{ kind: "parliament" | "judiciary" | "panchayat" }> = ({ kind }) => (
  <svg width={150} height={130} viewBox="0 0 150 130">
    {kind === "parliament" ? (
      <g fill={paper.ink}>
        <path d="M20 70 A55 40 0 0 1 130 70 Z" />
        {[30, 48, 66, 84, 102, 120].map((x) => (
          <rect key={x} x={x - 4} y={74} width={9} height={36} />
        ))}
        <rect x={12} y={110} width={126} height={10} />
        <rect x={72} y={14} width={4} height={18} />
        <path d="M76 14 L96 19 L76 24 Z" fill={paper.teal} />
      </g>
    ) : kind === "judiciary" ? (
      <g fill="none" stroke={paper.ink} strokeWidth={7} strokeLinecap="round">
        <line x1={75} y1={14} x2={75} y2={112} />
        <line x1={28} y1={34} x2={122} y2={34} />
        <path d="M28 34 L12 74 H44 Z" fill={paper.teal} />
        <path d="M122 34 L106 74 H138 Z" fill={paper.teal} />
        <line x1={45} y1={116} x2={105} y2={116} />
      </g>
    ) : (
      <g fill={paper.ink}>
        <path d="M14 66 L50 34 L86 66 Z" />
        <rect x={22} y={66} width={56} height={46} />
        <rect x={42} y={84} width={16} height={28} fill={paper.teal} />
        <path d="M74 72 L108 42 L142 72 Z" />
        <rect x={82} y={72} width={52} height={40} />
        <circle cx={118} cy={20} r={10} fill={paper.teal} />
      </g>
    )}
  </svg>
);

const GovCard: React.FC<{ kind: "parliament" | "judiciary" | "panchayat"; label: string; delay: number; y: number; rot: number }> = ({
  kind,
  label,
  delay,
  y,
  rot,
}) => (
  <PinnedCard x={150} y={y} width={780} height={250} delay={delay} rotate={rot} from={rot < 0 ? "left" : "right"} padding={0}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 40, padding: "0 60px" }}>
      <Icon kind={kind} />
      <div style={{ fontFamily: paper.marathi, fontWeight: 800, fontSize: 76, color: paper.ink }}>{label}</div>
    </div>
  </PinnedCard>
);

export const Governance: React.FC = () => (
  <CameraPush to={1.04}>
    <div style={{ position: "absolute", left: 60, top: 150, width: 960 }}>
      <KineticTitle bold="कसे काम करते?" boldFont={paper.marathi} boldSize={92} align="left" delay={6} />
    </div>
    <GovCard kind="parliament" label="संसद" delay={44} y={330} rot={-2} />
    <GovCard kind="judiciary" label="न्यायव्यवस्था" delay={79} y={600} rot={1.5} />
    <GovCard kind="panchayat" label="पंचायत राज" delay={94} y={870} rot={-1.2} />
  </CameraPush>
);

// ---------------- 28.4–33.1 s · the PDF pages (narration unclear here) ---
const PAGES = [IMG.history, IMG.making, IMG.sources, IMG.preamble, IMG.union, IMG.citizenship];

export const PdfShowcase: React.FC = () => (
  <CameraPush from={1} to={1.1}>
    {PAGES.map((p, i) => (
      <PinnedCard
        key={p}
        x={70 + (i % 3) * 320}
        y={190 + Math.floor(i / 3) * 470}
        width={300}
        height={300 / PAGE_RATIO}
        image={p}
        rotate={[-5, 3, -2, 4, -3, 2][i]}
        delay={4 + i * 6}
        from={i % 2 ? "right" : "left"}
      />
    ))}
  </CameraPush>
);

// --------------- 33.1–36.8 s · cooperative society · all in this PDF ---
export const CooperativeAllInPdf: React.FC = () => (
  <CameraPush to={1.05}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}>
      <TornLabel text="सहकारी संस्था" delay={0} fontSize={92} rotate={-2} />
    </div>
    {PAGES.map((p, i) => {
      const spread = (i - 2.5) * 11;
      return (
        <div key={p} style={{ position: "absolute", left: 360, top: 470, width: 360, height: 360 / PAGE_RATIO, rotate: `${spread}deg`, transformOrigin: "50% 120%" }}>
          <PinnedCard x={0} y={0} width={360} height={360 / PAGE_RATIO} image={p} rotate={0} delay={44 + i * 3} from="bottom" pin={i === 5} />
        </div>
      );
    })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 960 }}>
      <KineticTitle bold="सगळं" script="या PDF मध्ये" boldFont={paper.marathi} scriptFont={paper.hand} boldSize={92} scriptSize={100} delay={54} scriptOffset={[120, -30]} />
    </div>
  </CameraPush>
);

// -------------------------- 36.8–44.0 s · Preamble (from the PDF) ---
const NATURE = ["सार्वभौम", "समाजवादी", "धर्मनिरपेक्ष", "लोकशाही", "गणराज्य"];
const VALUES = ["न्याय", "स्वातंत्र्य", "समता", "बंधुता"];

export const PreambleScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <CameraPush to={1.04}>
      <PinnedCard x={640} y={170} width={360} height={360 / PAGE_RATIO} image={IMG.preamble} rotate={4} delay={2} from="right" />
      <div style={{ position: "absolute", left: 60, top: 170, width: 560 }}>
        <KineticTitle bold="उद्देशिका" script="Preamble" boldFont={paper.marathi} boldSize={104} scriptSize={96} align="left" scriptOffset={[90, -30]} delay={4} />
      </div>
      <div style={{ position: "absolute", left: 60, top: 470, display: "flex", flexDirection: "column", gap: 6 }}>
        {NATURE.map((w, i) => {
          const d = 30 + i * 16;
          const p = interpolate(frame, [d, d + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div key={w} style={{ fontFamily: paper.marathi, fontWeight: 800, fontSize: 64, color: paper.ink, opacity: p, translate: `${(1 - p) * -60}px 0px`, lineHeight: 1.15 }}>
              {w}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 940, display: "flex", justifyContent: "space-between" }}>
        {VALUES.map((w, i) => {
          const d = 125 + i * 14;
          const s = spring({ frame: frame - d, fps: 30, config: { damping: 12 } });
          const glow = interpolate(frame, [d + 6, d + 16, d + 40], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div
              key={w}
              style={{
                fontFamily: paper.hand,
                fontWeight: 700,
                fontSize: 72,
                color: paper.tealDeep,
                scale: `${s}`,
                textShadow: `0 0 ${24 * glow}px rgba(25,211,197,${0.8 * glow})`,
              }}
            >
              {w}
            </div>
          );
        })}
      </div>
    </CameraPush>
  );
};

// -------------------------- 44.0–48.7 s · comment "PDF" ---
export const CommentCta: React.FC = () => {
  const box = useSpring(4);
  const dm = useSpring(84);
  return (
    <CameraPush to={1.04}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170 }}>
        <KineticTitle bold="कमेंट करा" script="PDF" boldFont={paper.marathi} scriptFont={paper.hand} boldSize={110} scriptSize={150} scriptOffset={[160, -30]} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 600,
          width: 860,
          height: 150,
          borderRadius: 75,
          backgroundColor: "#ffffff",
          boxShadow: paper.shadow,
          display: "flex",
          alignItems: "center",
          padding: "0 50px",
          boxSizing: "border-box",
          scale: `${box}`,
          gap: 20,
        }}
      >
        <Typewriter text="PDF" delay={30} perChar={6} style={{ fontFamily: paper.sans, fontWeight: 900, fontSize: 80, color: paper.ink }} />
        <div style={{ width: 4, height: 70, backgroundColor: paper.teal, opacity: Math.round(useCurrentFrame() / 8) % 2 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", scale: `${dm}` }}>
        <TornLabel text="थेट तुमच्या DM मध्ये" delay={84} fontSize={72} background="#151515" color={paper.teal} />
      </div>
    </CameraPush>
  );
};

// -------------------------- 48.7–52.8 s · follow Sam Xplains ---
export const FollowCta: React.FC = () => {
  const frame = useCurrentFrame();
  const btn = useSpring(40);
  const pressed = frame > 52 && frame < 60;
  const followed = frame >= 56;
  return (
    <CameraPush to={1.04}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200 }}>
        <KineticTitle bold="SAM XPLAINS" script="follow करा" scriptFont={paper.hand} boldSize={120} scriptSize={110} scriptOffset={[140, -26]} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 240,
          top: 640,
          width: 600,
          height: 140,
          borderRadius: 24,
          backgroundColor: followed ? "#ffffff" : paper.teal,
          border: followed ? `5px solid ${paper.ink}` : "5px solid transparent",
          boxShadow: paper.shadow,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: paper.sans,
          fontWeight: 900,
          fontSize: 58,
          color: paper.ink,
          whiteSpace: "nowrap",
          scale: `${btn * (pressed ? 0.92 : 1)}`,
        }}
      >
        {followed ? "FOLLOWING" : "FOLLOW"}
      </div>
      <Sequence from={70} layout="none">
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center" }}>
          <TornLabel text="तरच PDF → DM मध्ये" delay={0} fontSize={70} />
        </div>
      </Sequence>
    </CameraPush>
  );
};

export const Blank: React.FC = () => <AbsoluteFill />;

// ------- 28.4–33.1 s · constitutional & non-constitutional bodies ---
const BodyCard: React.FC<{ title: string; sub: string; delay: number; y: number; rot: number; dark?: boolean }> = ({
  title,
  sub,
  delay,
  y,
  rot,
  dark = false,
}) => {
  const s = useSpring(delay, 14);
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        top: y,
        width: 900,
        height: 230,
        rotate: `${rot}deg`,
        translate: `${(1 - s) * (rot < 0 ? -1000 : 1000)}px 0px`,
        backgroundColor: dark ? "#151515" : "#ffffff",
        borderRadius: 18,
        boxShadow: paper.shadow,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 56px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontFamily: paper.marathi, fontWeight: 800, fontSize: 74, color: dark ? paper.teal : paper.ink, lineHeight: 1.15 }}>
        {title}
      </div>
      <div style={{ fontFamily: paper.sans, fontWeight: 800, fontSize: 38, color: dark ? "#ffffff" : paper.inkSoft }}>{sub}</div>
    </div>
  );
};

export const ConstitutionalBodies: React.FC = () => (
  <CameraPush to={1.04}>
    <BodyCard title="घटनात्मक संस्था" sub="Constitutional Bodies" delay={18} y={220} rot={-1.5} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 480, textAlign: "center", fontFamily: paper.hand, fontWeight: 700, fontSize: 80, color: paper.tealDeep }}>
      आणि
    </div>
    <BodyCard title="घटनाबाह्य संस्था" sub="Non-Constitutional Bodies" delay={40} y={600} rot={1.5} dark />
    <div style={{ position: "absolute", left: 0, right: 0, top: 920, textAlign: "center" }}>
      <TornLabel text="जास्त प्रश्न इथे!" delay={70} fontSize={76} rotate={-2} background="#ffffff" />
    </div>
  </CameraPush>
);

// ---------- 36.8–44.0 s · 7–8 months → 10 days, then proper tests ---
export const TenDays: React.FC = () => {
  const frame = useCurrentFrame();
  const strike = interpolate(frame, [62, 74], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const testIn = useSpring(150, 14);
  const ticks = [0, 1, 2].map((i) => interpolate(frame, [175 + i * 8, 183 + i * 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <CameraPush to={1.05}>
      <div style={{ position: "absolute", left: 80, top: 170 }}>
        <div style={{ position: "relative", display: "inline-block" }}>
          <TornLabel text="७–८ महिने" delay={4} fontSize={84} rotate={-2} />
          <div
            style={{
              position: "absolute",
              left: 20,
              top: "52%",
              height: 10,
              width: `${strike * 92}%`,
              backgroundColor: "#d6262b",
              rotate: "-4deg",
              borderRadius: 5,
            }}
          />
        </div>
      </div>
      {/* "ही PDF…": the pages, cleared just before the 10 assembles. */}
      <div style={{ position: "absolute", inset: 0, opacity: interpolate(frame, [58, 68], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        <PinnedCard x={110} y={380} width={380} height={380 / PAGE_RATIO} image={IMG.making} rotate={-5} delay={6} from="left" />
        <PinnedCard x={590} y={400} width={380} height={380 / PAGE_RATIO} image={IMG.union} rotate={4} delay={12} from="right" />
      </div>
      <div style={{ position: "absolute", left: 300, top: 340 }}>
        <PuzzleWord text="10" width={480} height={420} fontSize={340} delay={70} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 780, textAlign: "center" }}>
        <KineticTitle bold="दिवसात" script="कव्हर!" boldFont={paper.marathi} scriptFont={paper.hand} boldSize={100} scriptSize={96} delay={86} scriptOffset={[180, -40]} />
      </div>
      {/* "…त्यानंतर तुम्ही प्रॉपर टेस्ट देऊ शकता" */}
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 330,
          width: 840,
          height: 640,
          backgroundColor: "#ffffff",
          borderRadius: 16,
          boxShadow: paper.shadow,
          translate: `${(1 - testIn) * 1100}px 0px`,
          rotate: "2deg",
          padding: "40px 56px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontFamily: paper.sans, fontWeight: 900, fontSize: 64, color: paper.ink }}>TEST</div>
        {["Q1", "Q2", "Q3"].map((q, i) => (
          <div key={q} style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 44 }}>
            <div style={{ width: 66, height: 66, borderRadius: 12, border: `5px solid ${paper.ink}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={50} height={50} viewBox="0 0 50 50">
                <path d="M8 26 L20 38 L42 12" fill="none" stroke={paper.tealDeep} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ticks[i]} />
              </svg>
            </div>
            <div style={{ height: 18, width: 520 - i * 90, borderRadius: 9, backgroundColor: "rgba(0,0,0,0.12)" }} />
          </div>
        ))}
      </div>
    </CameraPush>
  );
};
