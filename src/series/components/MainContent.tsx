import { Video } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { assertNotReference } from "../../workflow/media";
import { LAYOUT, SERIES } from "../config";
import { segmentsOf, srcToOut, type Edl } from "../edl";
import type { Beat } from "../episodes/ep01";
import { DECKLE, PuzzleWord, PushPin } from "../../components/polity/PaperKit";
import { Headline } from "./KineticTypography";
import { CinematicImage } from "./CinematicImage";
import { Chip, Connector, Icon, IconNode, useEnter, Card } from "./MotionGraphics";

const C = SERIES.colors;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const G = { x: LAYOUT.margin, y: LAYOUT.graphicsTop, w: 1080 - LAYOUT.margin * 2, h: LAYOUT.graphicsBottom - LAYOUT.graphicsTop };

// ------------------------------------------------------------ video card ---
// Colour grade (applied to Sam's real footage, non-destructive): slight
// contrast and depth, a touch cooler to keep skin natural (not orange), no
// skin smoothing or sharpening.
const GRADE = "url(#ep-grade) contrast(1.07) saturate(1.05) brightness(1.02)";

const GradeFilter: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="ep-grade" colorInterpolationFilters="sRGB">
      <feColorMatrix
        type="matrix"
        values="0.985 0 0 0 0
                0 1 0 0 0
                0 0 1.025 0 0.004
                0 0 0 1 0"
      />
    </filter>
  </svg>
);

export const VideoCard: React.FC<{
  src: string;
  edl: Edl;
  offset: number;
  source: { width: number; height: number; faceX: number; faceY: number };
}> = ({ src, edl, offset, source }) => {
  assertNotReference(src, "VideoCard");
  const frame = useCurrentFrame();
  const { x, y, w, h, radius } = LAYOUT.card;
  const enter = interpolate(frame, [offset - 8, offset + 6], [0, 1], clamp);
  // Fit the card's width; place the face at 34 % of the card height.
  const scale = w / source.width;
  const boxH = source.height * scale;
  const top = Math.min(0, Math.max(h - boxH, h * 0.34 - source.faceY * boxH));
  return (
    <div
      style={{
        position: "absolute",
        left: x - 14,
        top: y - 14,
        width: w + 28,
        height: h + 28,
        opacity: enter,
        translate: `0px ${(1 - enter) * 80}px`,
        rotate: "-0.6deg",
        filter: "drop-shadow(0 26px 26px rgba(0,0,0,0.28)) drop-shadow(0 6px 8px rgba(0,0,0,0.16))",
      }}
    >
      <div style={{ position: "absolute", inset: 0, clipPath: DECKLE, background: "linear-gradient(160deg, #fffaf0, #f4ecd8 60%, #e2d6b8)" }} />
      <div style={{ position: "absolute", left: "50%", top: -12, translate: "-50% 0px", zIndex: 2 }}>
        <PushPin size={40} />
      </div>
    <div
      style={{
        position: "absolute",
        left: 14,
        top: 14,
        width: w,
        height: h,
        borderRadius: radius * 0.25,
        overflow: "hidden",
        backgroundColor: "#ddd",
      }}
    >
      <GradeFilter />
      {segmentsOf(edl).map((s, i) => {
        // Alternate a subtle punch-in on every jump cut so cuts feel intentional.
        const punch = i % 2 === 0 ? 1 : 1.08;
        return (
          <Sequence key={s.srcStart} from={offset + s.outStart} durationInFrames={s.srcEnd - s.srcStart} name={`Cut ${i + 1} (src ${s.srcStart}–${s.srcEnd})`}>
            <div
              style={{
                position: "absolute",
                left: 0,
                top,
                width: w,
                height: boxH,
                scale: `${punch}`,
                transformOrigin: `${source.faceX * 100}% ${source.faceY * 100}%`,
              }}
            >
              <Video name="Sam (original footage)" src={staticFile(src)} trimBefore={s.srcStart} muted objectFit="cover" style={{ width: "100%", height: "100%", filter: GRADE }} />
            </div>
          </Sequence>
        );
      })}
      {/* Gentle cinematic vignette for depth. */}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 120px rgba(0,0,0,0.22)", pointerEvents: "none" }} />
    </div>
    </div>
  );
};

// ----------------------------------------------------------------- beats ---
type Rel = (sec: number) => number; // source seconds → frame inside the beat

const Motto: React.FC<{ rel: Rel; image: string }> = ({ rel, image }) => {
  const words = [
    { t: "शिका", at: rel(1.28) },
    { t: "संघटित व्हा", at: rel(1.8) },
    { t: "संघर्ष करा", at: rel(2.54) },
  ];
  const by = useEnter(rel(4.28), 16);
  return (
    <>
      <CinematicImage src={image} x={G.x} y={G.y} w={390} h={G.h} focus={[50, 30]} zoomFrom={1.05} zoomTo={1.2} tilt={[4, 10]} title="डॉ. *बाबासाहेब* आंबेडकर" titleAt={rel(3.9)} particles={16} />
      <div style={{ position: "absolute", left: 480, top: G.y + 40, width: 540, display: "flex", flexDirection: "column", gap: 22 }}>
        {words.map((w) => (
          <MottoWord key={w.t} text={w.t} at={w.at} />
        ))}
        <div style={{ marginTop: 26, fontFamily: SERIES.font.marathi, fontWeight: 700, fontSize: 36, color: C.inkSoft, opacity: by, translate: `0px ${(1 - by) * 20}px` }}>
          — मूलमंत्र
        </div>
      </div>
    </>
  );
};

const MottoWord: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const s = useEnter(at, 15);
  const frame = useCurrentFrame();
  const line = interpolate(frame, [at + 4, at + 16], [0, 1], clamp);
  return (
    <div style={{ opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * 60}px 0px` }}>
      <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 800, fontSize: 84, color: C.ink, lineHeight: 1.1 }}>{text}</div>
      <div style={{ height: 6, width: `${line * 70}%`, backgroundColor: C.accent, borderRadius: 3 }} />
    </div>
  );
};

const Constitution: React.FC<{ rel: Rel; image: string }> = ({ rel, image }) => (
  <>
    <CinematicImage
      src={image}
      x={G.x}
      y={G.y}
      w={G.w}
      h={G.h}
      focus={[46, 56]}
      zoomFrom={1.0}
      zoomTo={1.16}
      tilt={[8, -6]}
      kicker="खरा गाभा"
      title="*आपलं संविधान*"
      titleAt={rel(7.68)}
    />
  </>
);

const Values: React.FC<{ rel: Rel; image: string }> = ({ rel, image }) => (
  <>
    <CinematicImage src={image} x={G.x} y={G.y} w={G.w} h={G.h} focus={[50, 50]} zoomFrom={1.02} zoomTo={1.12} tilt={[-6, 6]} title="संविधान *जगायला शिकवते*" titleAt={rel(12.96)} particles={26} />
    <div style={{ position: "absolute", left: G.x + 28, top: G.y + 250, display: "flex", flexDirection: "row", flexWrap: "wrap", width: 1000, alignItems: "flex-start", gap: 16, scale: "0.82", transformOrigin: "0% 0%" }}>
      <Chip icon="shield" text="स्वाभिमानाने" delay={rel(10.36)} />
      <Chip icon="star" text="अभिमानाने" delay={rel(11.06)} />
      <Chip icon="people" text="पाठ ताठ करून" delay={rel(11.74)} accent />
    </div>
  </>
);

const People: React.FC<{ rel: Rel; image: string }> = ({ rel, image }) => (
  <>
    <CinematicImage src={image} x={G.x} y={G.y} w={G.w} h={G.h} focus={[50, 58]} zoomFrom={1.04} zoomTo={1.18} tilt={[6, 8]} highlight={{ x: 4, y: 40, w: 92, h: 52, at: rel(17.21) }} />
    <div style={{ position: "absolute", left: G.x + 30, top: G.y + 30, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18 }}>
      <Chip icon="people" text="जनसामान्यांपर्यंत" delay={rel(14.86)} />
      <Chip icon="village" text="तळागाळातील लोकांपर्यंत" delay={rel(17.21)} accent />
    </div>
  </>
);

const Series100: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const fill = Math.round(interpolate(frame, [rel(22.4), rel(23.6)], [1, 100], clamp));
  const s = useEnter(0, 16);
  return (
    <>
      <div style={{ position: "absolute", left: G.x, top: G.y, width: G.w }}>
        <Headline text="संविधानावर *100 एपिसोडची* सिरीज" size={62} delay={rel(22.36)} />
      </div>
      <div style={{ position: "absolute", left: 540 - 250, top: G.y + 130, width: 380, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 8, scale: `${0.9 + 0.1 * s}`, opacity: s }}>
        {Array.from({ length: 100 }, (_, i) => (
          <div
            key={i}
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              backgroundColor: i === 0 ? C.accent : i < fill ? C.ink : "rgba(28,28,30,0.1)",
              boxShadow: i === 0 ? `0 0 0 6px ${C.accentSoft}` : undefined,
            }}
          />
        ))}
      </div>
      <div style={{ position: "absolute", left: 540 + 120, top: G.y + 130 }}>
        <PuzzleWord text="100" width={300} height={250} fontSize={150} delay={rel(23.3)} />
      </div>
      <div style={{ position: "absolute", left: 540 + 150, top: G.y + 400, fontFamily: SERIES.font.hand, fontWeight: 700, fontSize: 44, color: C.accent }}>
        एपिसोड · {fill}
      </div>
    </>
  );
};

const MotherOfDemocracy: React.FC<{ rel: Rel; image: string }> = ({ rel, image }) => (
  <>
    <CinematicImage src={image} x={G.x} y={G.y} w={G.w} h={G.h} focus={[50, 20]} zoomFrom={1.12} zoomTo={1.32} tilt={[-8, -6]} kicker="भारत" title="Mother of *Democracy*" titleAt={rel(26.2)} />
  </>
);

const JudiciaryZoom: React.FC<{ image: string; at: number; fromX: number; fromY: number }> = ({ image, at, fromX, fromY }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 14], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  if (frame < at) return null;
  const cx = fromX + (540 - fromX) * p;
  const cy = fromY + (G.y + G.h / 2 - fromY) * p;
  return (
    <div
      style={{
        position: "absolute",
        left: cx - (G.w / 2) * (0.12 + 0.88 * p),
        top: cy - (G.h / 2) * (0.12 + 0.88 * p),
        width: G.w * (0.12 + 0.88 * p),
        height: G.h * (0.12 + 0.88 * p),
        borderRadius: 30 + 200 * (1 - p),
        overflow: "hidden",
      }}
    >
      <Sequence from={at} layout="none">
        <CinematicImage src={image} x={0} y={0} w={G.w} h={G.h} focus={[50, 30]} zoomFrom={1.15} zoomTo={1.3} tilt={[0, 0]} kicker="Judiciary" title="*सर्वोच्च* न्यायालय" titleAt={6} particles={14} />
      </Sequence>
    </div>
  );
};

const Framework: React.FC<{ rel: Rel; at: { panchayat: number; parliament: number; judiciary: number }; judiciaryImage?: string }> = ({ rel, at, judiciaryImage }) => {
  const frame = useCurrentFrame();
  const hub = { x: 540, y: G.y + 215 };
  const nodes = [
    { icon: "village" as const, label: "पंचायत राज", x: 210, y: G.y + 445, t: at.panchayat },
    { icon: "parliament" as const, label: "संसद", x: 540, y: G.y + 460, t: at.parliament },
    { icon: "scales" as const, label: "न्यायपालिका", x: 870, y: G.y + 445, t: at.judiciary },
  ];
  const lines = rel(32.76);
  return (
    <>
      <div style={{ position: "absolute", left: G.x, top: G.y - 10, width: G.w, opacity: 1 - interpolate(frame, [lines - 6, lines + 4], [0, 1], clamp) }}>
        <Headline text="एवढा मोठा देश, *complex democracy*" size={60} delay={rel(28.1)} />
      </div>
      <IconNode icon="graph" label="Complex Democracy" x={hub.x} y={hub.y} delay={rel(29.0)} size={140} />
      {nodes.map((n, i) => (
        <Connector key={n.label} d={`M ${hub.x} ${hub.y + 75} C ${hub.x} ${hub.y + 170}, ${n.x} ${n.y - 170}, ${n.x} ${n.y - 66}`} delay={lines + i * 4} />
      ))}
      {nodes.map((n, i) => {
        const on = interpolate(frame, [rel(n.t), rel(n.t) + 8], [0, 1], clamp);
        return <IconNode key={n.label} icon={n.icon} label={n.label} x={n.x} y={n.y} delay={lines + 8 + i * 4} active={on} size={124} />;
      })}
      <div style={{ position: "absolute", left: G.x, top: G.y - 6, width: G.w, textAlign: "center", fontFamily: SERIES.font.ui, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.inkSoft, opacity: interpolate(frame, [lines, lines + 10], [0, 1], clamp) }}>
        ADMINISTRATIVE FRAMEWORK
      </div>
      {/* "judiciary": zoom through the न्यायपालिका node into the Supreme Court. */}
      {judiciaryImage ? <JudiciaryZoom image={judiciaryImage} at={rel(at.judiciary) + 6} fromX={870} fromY={G.y + 445} /> : null}
    </>
  );
};

const Rights: React.FC<{ rel: Rel; at: number[] }> = ({ rel, at }) => (
  <>
    <div style={{ position: "absolute", left: G.x, top: G.y + 10, width: G.w, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <Chip icon="shield" text="मूलभूत हक्क · Fundamental Rights" delay={rel(at[0])} />
      <Chip icon="hands" text="मूलभूत कर्तव्ये · Fundamental Duties" delay={rel(at[1])} />
      <Chip icon="compass" text="मार्गदर्शक तत्त्वे · DPSP" delay={rel(at[2])} />
    </div>
    <div style={{ position: "absolute", left: G.x, top: G.y + 430, width: G.w }}>
      <Headline text="सगळं या *सिरीजमध्ये*" size={64} delay={rel(44.45)} />
    </div>
  </>
);

const Assembly: React.FC<{ rel: Rel; image: string }> = ({ rel, image }) => (
  <>
    <CinematicImage src={image} x={G.x} y={G.y} w={G.w} h={G.h} focus={[62, 42]} zoomFrom={1.02} zoomTo={1.2} tilt={[6, -10]} highlight={{ x: 58, y: 18, w: 38, h: 46, at: rel(46.9), label: "मसुदा" }} kicker="Constituent Assembly" title="*संविधान सभेची* निर्मिती" titleAt={rel(47.0)} />
  </>
);

const Exam: React.FC<{ rel: Rel; marksAt: number }> = ({ rel, marksAt }) => {
  const frame = useCurrentFrame();
  const m = rel(marksAt);
  const marks = Math.round(interpolate(frame, [m, m + 14], [0, 15], clamp));
  const full = interpolate(frame, [rel(58.52), rel(58.52) + 10], [0, 1], clamp);
  return (
    <>
      <Card x={G.x} y={G.y} w={G.w} h={250} delay={rel(50.71)} style={{ display: "flex", alignItems: "center", gap: 34, padding: "0 40px", boxSizing: "border-box" }}>
        <div style={{ width: 150, height: 160, borderRadius: 22, overflow: "hidden", boxShadow: SERIES.shadow, flexShrink: 0 }}>
          <div style={{ height: 46, backgroundColor: C.accent, color: "#fff", fontFamily: SERIES.font.marathi, fontWeight: 800, fontSize: 28, textAlign: "center", lineHeight: "46px" }}>जानेवारी</div>
          <div style={{ height: 114, backgroundColor: "#fff", fontFamily: SERIES.font.ui, fontWeight: 900, fontSize: 80, color: C.ink, textAlign: "center", lineHeight: "114px" }}>24</div>
        </div>
        <div>
          <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 800, fontSize: 56, color: C.ink }}>MPSC गट-क</div>
          <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 700, fontSize: 40, color: C.inkSoft }}>पूर्व परीक्षा</div>
        </div>
      </Card>
      <Card x={G.x} y={G.y + 290} w={G.w} h={260} delay={m - 4} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 50px", boxSizing: "border-box" }}>
        <div>
          <div style={{ fontFamily: SERIES.font.ui, fontWeight: 900, fontSize: 52, color: C.ink }}>Polity</div>
          <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 700, fontSize: 36, color: C.inkSoft }}>जवळपास गुण</div>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, fontFamily: SERIES.font.ui, fontWeight: 900, color: full > 0.5 ? C.accent : C.ink }}>
          <span style={{ fontSize: 150, lineHeight: 1 }}>{marks}</span>
          <span style={{ fontSize: 60, opacity: full }}>/ 15</span>
        </div>
      </Card>
    </>
  );
};

const Follow: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const press = rel(64.29);
  const pressed = frame >= press && frame < press + 6;
  const done = frame >= press + 4;
  return (
    <>
      <div style={{ position: "absolute", left: G.x, top: G.y, width: G.w }}>
        <Headline text="अशाच *दर्जेदार content* साठी" size={58} delay={rel(61.65)} />
      </div>
      <Card x={140} y={G.y + 150} w={800} h={330} delay={rel(63.4)} from="scale" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 96, height: 96, borderRadius: "50%", backgroundColor: C.ink, color: "#fff", fontFamily: SERIES.font.ui, fontWeight: 900, fontSize: 50, display: "flex", alignItems: "center", justifyContent: "center" }}>S</div>
          <div style={{ fontFamily: SERIES.font.ui, fontWeight: 900, fontSize: 52, color: C.ink }}>Sam Xplains</div>
        </div>
        <div
          style={{
            width: 520,
            height: 92,
            borderRadius: 18,
            backgroundColor: done ? "#e8e8ea" : C.accent,
            color: done ? C.ink : "#fff",
            fontFamily: SERIES.font.ui,
            fontWeight: 800,
            fontSize: 40,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            scale: pressed ? "0.94" : "1",
          }}
        >
          {done ? "Following ✓" : "Follow"}
        </div>
      </Card>
    </>
  );
};

const Share: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const send = rel(68.85);
  const fly = interpolate(frame, [rel(69.21), rel(69.21) + 14], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: G.x, top: G.y, width: G.w }}>
        <Headline text="आवडलं असेल तर *शेअर करा*" size={60} delay={rel(66.6)} />
      </div>
      <Card x={140} y={G.y + 150} w={800} h={340} delay={rel(66.52)} style={{ padding: "34px 40px", boxSizing: "border-box" }}>
        <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 700, fontSize: 34, color: C.inkSoft, marginBottom: 26 }}>पाठवा…</div>
        <div style={{ display: "flex", gap: 46, alignItems: "center" }}>
          {["मित्र 1", "मित्र 2"].map((n, i) => (
            <FriendAvatar key={n} name={n} delay={send + i * 4} />
          ))}
          <div style={{ marginLeft: "auto", width: 110, height: 110, borderRadius: "50%", backgroundColor: C.accent, display: "flex", alignItems: "center", justifyContent: "center", translate: `${fly * 40}px ${-fly * 30}px`, rotate: `${fly * -12}deg` }}>
            <svg width={56} height={56} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinejoin="round">
              <path d="M5 23L43 6 33 43 23 27z M23 27L43 6" />
            </svg>
          </div>
        </div>
      </Card>
    </>
  );
};

const FriendAvatar: React.FC<{ name: string; delay: number }> = ({ name, delay }) => {
  const s = useEnter(delay, 12);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <div style={{ width: 120, height: 120, borderRadius: "50%", backgroundColor: s > 0.5 ? C.accent : "#e8e8ea", display: "flex", alignItems: "center", justifyContent: "center", scale: `${1 + 0.08 * s}`, boxShadow: s > 0.5 ? `0 0 0 8px ${C.accentSoft}` : undefined }}>
        <Icon name="people" size={60} color={s > 0.5 ? "#fff" : C.inkSoft} />
      </div>
      <div style={{ fontFamily: SERIES.font.marathi, fontWeight: 700, fontSize: 30, color: C.ink }}>{name}</div>
    </div>
  );
};

const BeatView: React.FC<{ beat: Beat; rel: Rel }> = ({ beat, rel }) => {
  switch (beat.kind) {
    case "motto":
      return <Motto rel={rel} image={beat.image} />;
    case "constitution":
      return <Constitution rel={rel} image={beat.image} />;
    case "values":
      return <Values rel={rel} image={beat.image} />;
    case "people":
      return <People rel={rel} image={beat.image} />;
    case "series100":
      return <Series100 rel={rel} />;
    case "motherOfDemocracy":
      return <MotherOfDemocracy rel={rel} image={beat.image} />;
    case "framework":
      return <Framework rel={rel} at={beat.at} judiciaryImage={beat.image} />;
    case "rights":
      return <Rights rel={rel} at={beat.at} />;
    case "assembly":
      return <Assembly rel={rel} image={beat.image} />;
    case "exam":
      return <Exam rel={rel} marksAt={beat.marksAt} />;
    case "follow":
      return <Follow rel={rel} />;
    case "share":
      return <Share rel={rel} />;
  }
};

// Beat container: zoom-blur transition in and a short blur-out at the end.
const BeatShell: React.FC<{ duration: number; children: React.ReactNode }> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  // Reference whip pan: in from the right, out to the left, motion blur.
  const inP = interpolate(frame, [0, 10], [0, 1], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const outP = interpolate(frame, [duration - 8, duration], [0, 1], { ...clamp, easing: (t) => t * t * t });
  const blur = (1 - inP) * 24 + outP * 30;
  return (
    <AbsoluteFill
      style={{
        opacity: Math.min(1, inP * 1.4) * (1 - outP * 0.5),
        translate: `${(1 - inP) * 700 - outP * 900}px 0px`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const BeatTrack: React.FC<{ beats: Beat[]; edl: Edl; offset: number }> = ({ beats, edl, offset }) => (
  <>
    {beats.map((b, i) => {
      const from = srcToOut(edl, b.from);
      const to = i + 1 < beats.length ? srcToOut(edl, beats[i + 1].from) : edl.keptFrames;
      const rel: Rel = (sec) => srcToOut(edl, sec) - from;
      return (
        <Sequence key={b.kind} name={`Beat · ${b.kind}`} from={offset + from} durationInFrames={to - from}>
          <BeatShell duration={to - from}>
            <BeatView beat={b} rel={rel} />
          </BeatShell>
        </Sequence>
      );
    })}
  </>
);

export const MainContent: React.FC<{
  rawVideo: string;
  edl: Edl;
  beats: Beat[];
  offset: number;
  source: { width: number; height: number; faceX: number; faceY: number };
}> = ({ rawVideo, edl, beats, offset, source }) => (
  <>
    <BeatTrack beats={beats} edl={edl} offset={offset} />
    <Sequence name="Sam video card" from={offset - 8} durationInFrames={edl.keptFrames + 8}>
      <VideoCardWrapper rawVideo={rawVideo} edl={edl} source={source} />
    </Sequence>
  </>
);

// Inside the wrapper Sequence, frame 8 = content start.
const VideoCardWrapper: React.FC<{ rawVideo: string; edl: Edl; source: { width: number; height: number; faceX: number; faceY: number } }> = ({ rawVideo, edl, source }) => (
  <VideoCard src={rawVideo} edl={edl} offset={8} source={source} />
);
