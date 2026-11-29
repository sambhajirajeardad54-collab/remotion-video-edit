import { Audio } from "@remotion/media";
import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CardStack,
  Checklist,
  FollowCard,
  GridBackground,
  Headline,
  PaperCaptions,
  PaperPresenter,
  TapeLabel,
  VersusCards,
} from "../../components/paper/PaperKit";
import { paper, pop, outro } from "../../components/paper/paperTheme";
import { paperFontsLoaded } from "../../components/paper/paperTheme";
void paperFontsLoaded;
import { assertNotReference, rawVideoPath } from "../../workflow/media";
import { SANDHI_CAPTIONS, SANDHI } from "./data";

// "संधी → सुवर्णसंधी · 24 जानेवारी" reel.
// Style copied from the Sam Xplains Indian Polity reference (analysis only):
// light grid paper, presenter in a teal-ringed circle, white caption pills,
// pop-in pinned cards, black number boxes, typed comment box, follow button.
// Footage and voice come ONLY from Sam's raw recording.
export const SANDHI_DURATION = SANDHI.durationInFrames;

const S = (sec: number) => Math.round(sec * 30);

export const SandhiReel: React.FC = () => {
  const raw = rawVideoPath(SANDHI.rawVideo);
  return (
    <AbsoluteFill style={{ backgroundColor: paper.bg }}>
      <GridBackground />

      {/* 1. Hook: संधी -> सुवर्णसंधी (0.0-5.0 s) */}
      <Seq from={0} to={S(5.0)} name="Hook: संधी vs सुवर्णसंधी">
        <VersusCards
          dur={S(5.0)}
          heading="जीवनात खूप संधी"
          left={{ icon: "star", title: "संधी", sub: "खूप येतात", tilt: -2 }}
          right={{
            icon: "trophy",
            title: "सुवर्णसंधी",
            sub: "कन्व्हर्ट करणं",
            tilt: 2,
            tone: "black",
          }}
          mid="↓"
        />
      </Seq>

      {/* 2. खूप कमी लोकांना जमतं (5.0-6.3 s) */}
      <Seq from={S(5.0)} to={S(6.35)} name="खूप कमी लोक">
        <Headline dur={S(1.35)} title="खूप कमी लोकांना" accent="जमतं!" size={104} top={330} />
      </Seq>

      {/* 3. एक दिवस -> 24 जानेवारी (6.3-13.0 s) */}
      <Seq from={S(6.35)} to={S(9.05)} name="एक दिवस">
        <Headline dur={S(2.7)} title="तुमच्या जीवनात" accent="एक दिवस..." size={110} top={330} />
      </Seq>
      <Seq from={S(9.05)} to={S(12.95)} name="Calendar 24 जानेवारी">
        <CalendarPop dur={S(3.9)} day="24" month="जानेवारी" stampAt={S(11.9) - S(9.05)} />
      </Seq>

      {/* 4. संधीचं सुवर्णसंधीत रूपांतर (13.0-15.4 s) */}
      <Seq from={S(12.95)} to={S(15.4)} name="Convert">
        <ConvertCard dur={S(2.45)} />
      </Seq>

      {/* 5. एकदम unbeatable बना (15.4-17.4 s) */}
      <Seq from={S(15.4)} to={S(17.4)} name="Unbeatable">
        <Headline
          dur={S(2.0)}
          title="UNBEATABLE"
          accent="बना!"
          size={128}
          top={330}
          ghost="UNBEATABLE"
        />
      </Seq>

      {/* 6. 24 पैकी 12 तास अभ्यास (17.4-22.5 s) */}
      <Seq from={S(17.4)} to={S(22.55)} name="12 तास clock">
        <HoursClock dur={S(5.15)} fillAt={S(19.6) - S(17.4)} />
      </Seq>

      {/* 7. सोशल लाइफ ✗ / स्टडी ✓ (22.5-26.3 s) */}
      <Seq from={S(22.55)} to={S(26.35)} name="Social vs study">
        <CardStack
          dur={S(3.8)}
          heading="या काळात"
          cards={[
            { icon: "phone", title: "सोशल लाइफ", sub: "सगळी बाजूला", tilt: -2 },
            { icon: "target", title: "स्टडीवर फोकस", tilt: 1.5, tone: "black" },
          ]}
          stagger={S(25.1) - S(22.55) - 6}
          top={260}
        />
      </Seq>
      <Seq from={S(22.55) + 6 + 14} to={S(26.35)} name="Social strike">
        <StrikeMark dur={S(3.8) - 20} />
      </Seq>

      {/* 8. No regret (26.4-31.4 s) */}
      <Seq from={S(26.35)} to={S(31.4)} name="No regret">
        <Headline
          dur={S(5.05)}
          title="REGRET"
          accent="नाही झाला पाहिजे!"
          size={150}
          top={300}
          strikeAt={S(28.4) - S(26.35)}
        />
        <Sequence from={S(26.7) - S(26.35)} durationInFrames={S(29.0) - S(26.7)}>
          <DateTag dur={S(29.0) - S(26.7)} text="25 जानेवारी" />
        </Sequence>
        <Sequence from={S(29.0) - S(26.35)}>
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 720 }}>
            <RegretNote dur={S(31.4) - S(29.0)} />
          </AbsoluteFill>
        </Sequence>
      </Seq>

      {/* 9. Strategy / syllabus / analysis (31.4-36.8 s) */}
      <Seq from={S(31.4)} to={S(36.75)} name="Checklist">
        <Checklist
          dur={S(5.35)}
          title="त्यासाठी पाहिजे..."
          items={["Proper Strategy", "Syllabus माहिती", "Analysis"]}
          at={[S(32.3) - S(31.4), S(33.5) - S(31.4), S(34.85) - S(31.4)]}
          top={260}
        />
      </Seq>

      {/* 10. Follow Sam Xplains (36.8-end) */}
      <Seq from={S(36.75)} to={SANDHI.durationInFrames} name="Follow CTA">
        <FollowCard
          dur={SANDHI.durationInFrames - S(36.75) + 10}
          top={240}
          tagline="Learn Smart, Understand Deeply."
        />
      </Seq>

      <PaperCaptions captions={SANDHI_CAPTIONS} y={1135} />

      <PaperPresenter
        src={raw}
        diameter={380}
        centerX={790}
        centerY={1490}
        sourceWidth={SANDHI.sourceWidth}
        sourceHeight={SANDHI.sourceHeight}
        faceX={SANDHI.headX}
        faceY={SANDHI.headY}
        faceAt={0.47}
        fill={1.12}
      />

      <ReelAudio />
    </AbsoluteFill>
  );
};

const Seq: React.FC<{
  from: number;
  to: number;
  name: string;
  children: React.ReactNode;
}> = ({ from, to, name, children }) => (
  <Sequence from={from} durationInFrames={to - from} name={name}>
    {children}
  </Sequence>
);

// ----------------------------------------------------------- scene pieces

const CalendarPop: React.FC<{
  dur: number;
  day: string;
  month: string;
  stampAt: number;
}> = ({ dur, day, month, stampAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0);
  const st = pop(frame, fps, stampAt);
  const out = outro(frame, dur);
  const shake = frame > 12 && frame < 24 ? Math.sin(frame * 2.2) * 3 : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 250, opacity: out }}>
      <div
        style={{
          position: "relative",
          width: 560,
          borderRadius: 28,
          background: "white",
          boxShadow: "0 30px 70px rgba(0,0,0,0.25)",
          overflow: "hidden",
          scale: `${p}`,
          rotate: `${(1 - p) * -14 + shake - 2}deg`,
          fontFamily: paper.font,
          textAlign: "center",
        }}
      >
        <div
          style={{
            background: paper.red,
            color: "white",
            fontWeight: 800,
            fontSize: 70,
            padding: "22px 0 10px",
          }}
        >
          {month}
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: 300,
            lineHeight: 1,
            color: paper.ink,
            padding: "40px 0 10px",
          }}
        >
          {day}
        </div>
        {/* binder rings */}
        {[150, 410].map((x) => (
          <div
            key={x}
            style={{
              position: "absolute",
              top: 10,
              left: x - 14,
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "#7a0f0f",
            }}
          />
        ))}
      </div>
      {frame >= stampAt ? (
        <div
          style={{
            marginTop: -24,
            padding: "14px 40px 6px",
            background: paper.yellow,
            color: paper.ink,
            fontFamily: paper.hand,
            fontWeight: 700,
            fontSize: 84,
            rotate: "-6deg",
            boxShadow: paper.shadow,
            scale: `${0.4 + 0.6 * st}`,
            opacity: Math.min(1, st * 2),
          }}
        >
          मोठी सुवर्णसंधी!
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const ConvertCard: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = outro(frame, dur);
  const a = pop(frame, fps, 0);
  const b = pop(frame, fps, 30);
  const arrow = interpolate(frame, [10, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const chip = (text: string, gold: boolean, s: number) => (
    <div
      style={{
        padding: "26px 46px 16px",
        borderRadius: 20,
        background: gold
          ? "linear-gradient(135deg, #fff3b0, #f5c518 45%, #c99400)"
          : "white",
        boxShadow: paper.shadow,
        fontFamily: paper.font,
        fontWeight: 800,
        fontSize: 86,
        color: paper.ink,
        scale: `${s}`,
      }}
    >
      {text}
    </div>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 230, opacity: out }}>
      {chip("संधी", false, a)}
      <svg width={120} height={170} viewBox="0 0 120 170">
        <path
          d="M60 10 V140 M25 110 L60 150 L95 110"
          fill="none"
          stroke={paper.teal}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={260}
          strokeDashoffset={260 * (1 - arrow)}
        />
      </svg>
      {chip("सुवर्णसंधी", true, b)}
      <div
        style={{
          marginTop: 26,
          fontFamily: paper.hand,
          fontWeight: 700,
          fontSize: 72,
          color: paper.teal,
          opacity: b,
        }}
      >
        कन्व्हर्ट करा!
      </div>
    </AbsoluteFill>
  );
};

const HoursClock: React.FC<{ dur: number; fillAt: number }> = ({ dur, fillAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = outro(frame, dur);
  const p = pop(frame, fps, 0);
  const fill = interpolate(frame, [fillAt - 6, fillAt + 14], [0, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const n = pop(frame, fps, fillAt);
  const R = 200;
  const C = 2 * Math.PI * R;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 210, opacity: out }}>
      <TapeLabel text="24 तासांपैकी" scale={p} />
      <div style={{ position: "relative", marginTop: 40, width: 480, height: 480, scale: `${p}` }}>
        <svg width={480} height={480} viewBox="0 0 480 480">
          <circle cx={240} cy={240} r={230} fill={paper.ink} />
          <circle
            cx={240}
            cy={240}
            r={R}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={34}
          />
          <circle
            cx={240}
            cy={240}
            r={R}
            fill="none"
            stroke={paper.teal}
            strokeWidth={34}
            strokeDasharray={`${C * fill} ${C}`}
            transform="rotate(-90 240 240)"
          />
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={i}
              x1={240}
              y1={62}
              x2={240}
              y2={80}
              stroke="rgba(255,255,255,0.5)"
              strokeWidth={5}
              transform={`rotate(${i * 30} 240 240)`}
            />
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: paper.font,
          }}
        >
          <div
            style={{
              fontWeight: 800,
              fontSize: 190,
              lineHeight: 1,
              color: paper.teal,
              marginTop: 30,
              scale: `${frame >= fillAt ? n : 0}`,
            }}
          >
            12
          </div>
          <div style={{ fontWeight: 800, fontSize: 60, color: "white", opacity: frame >= fillAt ? 1 : 0 }}>
            तास
          </div>
        </div>
      </div>
      <div
        style={{
          marginTop: 24,
          fontFamily: paper.hand,
          fontWeight: 700,
          fontSize: 78,
          color: paper.teal,
          scale: `${frame >= fillAt + 10 ? pop(frame, fps, fillAt + 10) : 0}`,
        }}
      >
        फक्त अभ्यास!
      </div>
    </AbsoluteFill>
  );
};

// Red cross over the first card of the social-vs-study stack.
const StrikeMark: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const out = outro(frame, dur);
  const t = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path
          d="M170 560 L900 440"
          stroke={paper.red}
          strokeWidth={16}
          strokeLinecap="round"
          strokeDasharray={760}
          strokeDashoffset={760 * (1 - t)}
        />
      </svg>
    </AbsoluteFill>
  );
};

const DateTag: React.FC<{ dur: number; text: string }> = ({ dur, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 720, opacity: outro(frame, dur) }}>
      <TapeLabel text={text} scale={pop(frame, fps, 0)} />
    </AbsoluteFill>
  );
};

const RegretNote: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, fps, 0);
  const out = outro(frame, dur);
  return (
    <div
      style={{
        width: 820,
        padding: "34px 40px 24px",
        background: paper.cream,
        boxShadow: paper.shadow,
        rotate: `${-3 + (1 - p) * 10}deg`,
        scale: `${p}`,
        opacity: out,
        fontFamily: paper.hand,
        fontWeight: 700,
        fontSize: 58,
        lineHeight: 1.3,
        color: paper.ink,
        textAlign: "center",
      }}
    >
      “24 जानेवारीपर्यंत मी
      <br />
      काही <span style={{ color: paper.red }}>अभ्यास केला नाही</span>...”
    </div>
  );
};

// ----------------------------------------------------------------- audio
const ReelAudio: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const voice = SANDHI.voice;
  assertNotReference(voice, "Voiceover");
  const fade = interpolate(
    frame,
    [0, 30, durationInFrames - 30, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <>
      <Audio name="Sam voice" src={staticFile(voice)} />
      <Audio
        name="Background music"
        src={staticFile("audio/music/background-music.mp3")}
        loop
        volume={0.07 * fade}
      />
      {SANDHI.sfx.map((s, i) => (
        <Sequence key={i} from={s.at} durationInFrames={45} name={`SFX ${s.file}`}>
          <Audio src={staticFile(`audio/sfx/${s.file}`)} volume={s.volume} />
        </Sequence>
      ))}
    </>
  );
};
