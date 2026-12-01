import { z } from "zod";
import { Audio, Video } from "@remotion/media";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  staticFile,
  Track,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CircularPresenter } from "../../components/CircularPresenter";
import { DocBackground } from "../../components/history/DocBackground";
import { DocTitle } from "../../components/history/DocTitle";
import { ArchivalImage, ImagePlaceholder } from "../../components/history/ImagePlaceholder";
import { SourceReference } from "../../components/history/SourceReference";
import { IndiaMap } from "../../components/maps/IndiaMap";
import { EASE_OUT, progress } from "../../components/motion";
import { WordSubtitles } from "../../components/subtitles/WordSubtitles";
import { theme } from "../../components/theme";
import { WhipFlash } from "../../components/Transitions";
import {
  MPSC_HISTORY_CAPTIONS,
  MPSC_HISTORY_CAPTIONS_HOOK,
} from "../../data/mpscHistory";

// MPSC इतिहास — 16:9 documentary edit (PREVIEW, 1920×1080, 43 s).
//
// Same original recording and voice as the approved vertical Reel; the
// vertical final is untouched. Historical images and map data are the ones
// Sam approved (credits in public/images/history/credits.json and
// public/maps/SOURCES.md); the book cover is still a placeholder.
// Every on-screen statement comes from Sam's own words in the recording.

export const DOC_WIDTH = 1920;
export const DOC_HEIGHT = 1080;
export const DOC_DURATION = 1290;

const SOURCE = "videos/mpsc-history/source.mp4";
const CUTOUT = "videos/mpsc-history/presenter-cutout.webm";
const VOICE = "audio/mpsc-history/voice.mp3";
const MUSIC = "audio/music/background-music.mp3";

// Section boundaries (frames), taken from the transcript timings.
const CUTS = [144, 378, 468, 540, 732, 894, 1066];

// Face-cam circle, bottom-right. Same face framing as the approved Reel
// (head centre 420,744 in the 864×1920 source), scaled to a 300 px circle.
const DIAMETER = 300;
const CIRCLE = {
  diameter: DIAMETER,
  centerX: DOC_WIDTH - 70 - DIAMETER / 2,
  centerY: DOC_HEIGHT - 70 - DIAMETER / 2,
  sourceWidth: 864,
  sourceHeight: 1920,
  faceX: 420 / 864,
  faceY: 744 / 1920,
  faceAt: 0.5,
  scale: 0.42 * (DIAMETER / 420),
  fadeBottomFrom: 0.9,
  ringWidth: 8,
};

// Content stays left of the circle; subtitles sit under the content.
const CONTENT_LEFT = 110;
const CONTENT_RIGHT = CIRCLE.centerX - DIAMETER / 2 - 60;
const CONTENT_WIDTH = CONTENT_RIGHT - CONTENT_LEFT;

export const mpscDocumentarySchema = z.object({ cutoutFound: z.boolean() });

// Fades a section's graphics in and out (the background and voice continue).
const Section: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = interpolate(
    frame,
    [0, 10, durationInFrames - 10, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const Content: React.FC<{
  top?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ top = 150, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: CONTENT_LEFT,
      top,
      width: CONTENT_WIDTH,
      ...style,
    }}
  >
    {children}
  </div>
);

const FadeIn: React.FC<{
  at: number;
  style: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at, style, children }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, at, 16);
  return (
    <div style={{ ...style, opacity: p, translate: `0px ${(1 - p) * 16}px` }}>
      {children}
    </div>
  );
};

const Pill: React.FC<{
  at: number;
  icon: "✕" | "✓" | "→";
  text: string;
}> = ({ at, icon, text }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, at, 16, EASE_OUT);
  const color = icon === "✕" ? theme.red : theme.accent;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 22,
        padding: "16px 34px 18px 20px",
        borderRadius: 14,
        backgroundColor: "rgba(13,27,54,0.85)",
        borderLeft: `6px solid ${color}`,
        boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
        fontFamily: theme.fontFamily,
        fontSize: 44,
        fontWeight: 700,
        color: theme.text,
        opacity: p,
        translate: `${(1 - p) * -60}px 0px`,
      }}
    >
      <span
        style={{
          width: 58,
          height: 58,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: color,
          color: "#05080f",
          fontSize: 34,
          fontWeight: 800,
        }}
      >
        {icon}
      </span>
      {text}
    </div>
  );
};

// Sam Xplains brand bug (top-left) and chapter tag (top-right).
const Branding: React.FC = () => {
  const frame = useCurrentFrame();
  const p = progress(frame, 0, 20);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: p }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 46,
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: theme.fontFamily,
        }}
      >
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 10,
            background: `linear-gradient(140deg, #fff7d1, ${theme.accent} 40%, #b7791f)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            fontWeight: 800,
            color: "#05080f",
          }}
        >
          S
        </div>
        <div
          style={{
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: 3,
            color: theme.text,
          }}
        >
          SAM <span style={{ color: theme.accent }}>XPLAINS</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 60,
          top: 50,
          padding: "6px 20px 8px",
          border: `1.5px solid rgba(250,204,21,0.6)`,
          borderRadius: 999,
          fontFamily: theme.headlineFontFamily,
          fontSize: 26,
          fontWeight: 700,
          color: theme.accent,
          backgroundColor: "rgba(4,7,15,0.6)",
        }}
      >
        MPSC गट-क · इतिहास
      </div>
    </AbsoluteFill>
  );
};

const BigNumber: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, at, 30, EASE_OUT);
  const a = Math.round(12 * p);
  const b = Math.round(13 * p);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, opacity: progress(frame, at, 10) }}>
      <div
        style={{
          fontFamily: theme.headlineFontFamily,
          fontSize: 150,
          fontWeight: 800,
          lineHeight: 1.1,
          color: theme.accent,
          textShadow: "0 0 40px rgba(250,204,21,0.35)",
        }}
      >
        {a}–{b}
      </div>
      <div
        style={{
          fontFamily: theme.fontFamily,
          fontSize: 44,
          fontWeight: 700,
          color: theme.text,
        }}
      >
        प्रश्न इतिहास विभागात (जवळपास)
      </div>
      <SourceReference
        kind="verified"
        source="Sam Xplains — व्हिडिओतील माहिती"
        fontSize={18}
        style={{ alignSelf: "flex-start" }}
      />
    </div>
  );
};

export const MpscDocumentaryVideo: React.FC<
  z.infer<typeof mpscDocumentarySchema>
> = ({ cutoutFound }) => {
  const circle = cutoutFound
    ? { ...CIRCLE, src: CUTOUT }
    : {
        ...CIRCLE,
        src: SOURCE,
        scale: undefined,
        fill: 1.05,
        fadeBottomFrom: undefined,
      };

  return (
    <AbsoluteFill style={{ backgroundColor: "#05080f" }}>
      <DocBackground />

      {/* A · 0–4.8 s · "MPSC ग्रुप C… जवळपास 12 ते 13 क्वेश्चन असतात" */}
      <Sequence name="A · Title" durationInFrames={144}>
        <Section>
          <Content top={190}>
            <DocTitle
              kicker="MPSC गट-क परीक्षा"
              text="*इतिहास* विभाग"
              fontSize={124}
            />
            <div style={{ height: 50 }} />
            <BigNumber at={70} />
          </Content>
        </Section>
      </Sequence>

      {/* B · 4.8–12.6 s · one book; not online, no Telegram link */}
      <Sequence name="B · One book" from={144} durationInFrames={234}>
        <Section>
          <Content top={170}>
            <div style={{ display: "flex", gap: 70, alignItems: "flex-start" }}>
              <ImagePlaceholder
                width={330}
                height={430}
                shape="document"
                caption="पुस्तकाचे मुखपृष्ठ"
                kind="placeholder"
                source="Sam यांचे पुस्तक-छायाचित्र हवे"
                delay={8}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 34, flex: 1 }}>
                <DocTitle
                  kicker="12–13 प्रश्न"
                  text="*एकाच* पुस्तकातून"
                  fontSize={92}
                  delay={4}
                />
                <FadeIn
                  at={80}
                  style={{
                    fontFamily: theme.headlineFontFamily,
                    fontSize: 46,
                    fontWeight: 700,
                    color: theme.text,
                  }}
                >
                  ओल्ड महाराष्ट्र स्टेट बोर्डचं पुस्तक
                </FadeIn>
                <Pill at={152} icon="✕" text="नेटवर उपलब्ध नाही" />
                <Pill at={190} icon="✕" text="टेलिग्रामवर लिंक मिळत नाही" />
              </div>
            </div>
          </Content>
        </Section>
      </Sequence>

      {/* C · 12.6–15.6 s · Sam's own footage of the book page */}
      <Sequence name="C · Book page (own footage)" from={378} durationInFrames={90}>
        <Section>
          <BookPageCutaway />
        </Section>
      </Sequence>

      {/* D · 15.6–18 s · comment PDF → DM */}
      <Sequence name="D · PDF in DM" from={468} durationInFrames={72}>
        <Section>
          <Content top={240}>
            <DocTitle kicker="पुस्तक हवे आहे?" text="कमेंटमध्ये *PDF* टाइप करा" fontSize={88} />
            <div style={{ height: 40 }} />
            <Pill at={14} icon="→" text="पुस्तक थेट तुमच्या DM मध्ये" />
          </Content>
        </Section>
      </Sequence>

      {/* E · 18–24.4 s · what the book covers (placeholders for visuals) */}
      <Sequence name="E · Syllabus" from={540} durationInFrames={192}>
        <Section>
          <SyllabusScene />
        </Section>
      </Sequence>

      {/* F · 24.4–29.8 s · follow to get the PDF */}
      <Sequence name="F · Follow for PDF" from={732} durationInFrames={162}>
        <Section>
          <Content top={210}>
            <DocTitle kicker="PDF कशी मिळेल?" text="*Sam Xplains* ला फॉलो करा" fontSize={88} />
            <div style={{ height: 50 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
              <Pill at={40} icon="✓" text="चॅनल फॉलो करा" />
              <Pill at={80} icon="→" text="तरच PDF मिळेल DM मध्ये" />
            </div>
          </Content>
        </Section>
      </Sequence>

      {/* G · 29.8–35.5 s · history is high scoring */}
      <Sequence name="G · High scoring" from={894} durationInFrames={172}>
        <Section>
          <Content top={250}>
            <DocTitle kicker="मित्रांनो" text="इतिहास — *हाय स्कोरिंग* विषय" fontSize={100} />
            <div style={{ height: 50 }} />
            <Pill at={80} icon="✓" text="एक पुस्तक रेफर करा → हाय स्कोर" />
          </Content>
        </Section>
      </Sequence>

      {/* H · 35.5–43 s · feedback + follow end card */}
      <Sequence name="H · Outro" from={1066} durationInFrames={224}>
        <Section>
          <Content top={230}>
            <DocTitle kicker="तुमचे मत" text="ही माहिती *कशी वाटली?*" fontSize={100} />
            <div style={{ height: 50 }} />
            <Pill at={40} icon="→" text="कमेंटमध्ये नक्की सांगा" />
            <div style={{ height: 24 }} />
            <Pill at={120} icon="✓" text="Sam Xplains — फॉलो करायला विसरू नका" />
          </Content>
        </Section>
      </Sequence>

      <Branding />

      {/* Face cam: hidden while Sam's footage shows the book page (C). */}
      <Sequence name="Face cam" durationInFrames={378}>
        <CircularPresenter {...circle} exitAt={368} />
      </Sequence>
      <Sequence name="Face cam (2)" from={468} durationInFrames={822}>
        <CircularPresenter {...circle} trimBeforeFrames={468} />
      </Sequence>

      <WordSubtitles
        captions={[...MPSC_HISTORY_CAPTIONS_HOOK, ...MPSC_HISTORY_CAPTIONS]}
        centerX={CONTENT_LEFT + CONTENT_WIDTH / 2}
        bottom={56}
        maxWidth={CONTENT_WIDTH + 80}
        fontSize={46}
      />

      {CUTS.map((cut) => (
        <Sequence key={cut} name={`Transition ${cut}`} from={cut - 8} durationInFrames={16}>
          <WhipFlash />
        </Sequence>
      ))}

      <DocumentaryAudio />
    </AbsoluteFill>
  );
};

const BookPageCutaway: React.FC = () => {
  const frame = useCurrentFrame();
  const p = progress(frame, 0, 18);
  const H = 800;
  const W = (H * 864) / 1920;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 1010,
          top: 140,
          width: W,
          height: H,
          padding: 10,
          borderRadius: 18,
          backgroundColor: "#e9dfc6",
          boxShadow: "0 40px 90px rgba(0,0,0,0.7)",
          opacity: p,
          rotate: `${(1 - p) * 3 + 1.5}deg`,
        }}
      >
        <Video
          name="Book page (Sam's footage)"
          src={staticFile(SOURCE)}
          trimBefore={378}
          muted
          objectFit="cover"
          style={{ width: "100%", height: "100%", borderRadius: 10 }}
        />
      </div>
      <Content top={300} style={{ width: 760 }}>
        <DocTitle kicker="पुस्तकातील एक पान" text="*इतिहास* — मूळ पुस्तक" fontSize={84} />
        <div style={{ height: 30 }} />
        <SourceReference kind="verified" source="Sam Xplains — मूळ रेकॉर्डिंग" />
      </Content>
    </AbsoluteFill>
  );
};

// "समाजसुधारक, ब्रिटिशकालीन भारत, महाराष्ट्रातील चळवळी" — each topic appears
// on its spoken word (19.55 s, 20.45 s, 22.05 s) with an approved visual:
// public-domain portraits and 1909 map (public/images/history/credits.json),
// and today's Maharashtra from DataMeet data (public/maps/SOURCES.md).
const SyllabusScene: React.FC = () => {
  const COL = (CONTENT_WIDTH - 2 * 40) / 3;
  const head = (at: number, text: string) => (
    <FadeIn
      at={at}
      style={{
        fontFamily: theme.headlineFontFamily,
        fontSize: 44,
        fontWeight: 800,
        color: theme.accent,
        marginBottom: 18,
      }}
    >
      {text}
    </FadeIn>
  );
  return (
    <Content top={130}>
      <DocTitle kicker="या पुस्तकात काय आहे?" text="*संपूर्ण* इतिहास अभ्यासक्रम" fontSize={64} />
      <div style={{ display: "flex", gap: 40, marginTop: 34 }}>
        <div style={{ width: COL }}>
          {head(47, "समाजसुधारक")}
          <div style={{ display: "flex", gap: 18, justifyContent: "center" }}>
            <ArchivalImage
              src="images/history/jagannath-shankarshet-1863-iln.jpg"
              objectPosition="52% 14%"
              width={(COL - 18) / 2}
              height={300}
              caption="जगन्नाथ शंकरशेट"
              kind="verified"
              source="ILN 1863"
              showSource={false}
              delay={50}
            />
            <ArchivalImage
              src="images/history/dadoba-pandurang-1882-iln.jpg"
              objectPosition="50% 30%"
              width={(COL - 18) / 2}
              height={300}
              caption="दादोबा पांडुरंग"
              kind="verified"
              source="ILN 1882"
              showSource={false}
              delay={58}
            />
          </div>
          <FadeIn at={62} style={{ marginTop: 12, display: "flex", justifyContent: "center" }}>
            <SourceReference
              kind="verified"
              source="Illustrated London News 1863, 1882 · Wikimedia Commons"
              fontSize={16}
            />
          </FadeIn>
        </div>
        <div style={{ width: COL }}>
          {head(74, "ब्रिटिशकालीन भारत")}
          <ArchivalImage
            src="images/history/british-indian-empire-1909-imperial-gazetteer.jpg"
            objectPosition="45% 55%"
            width={COL}
            height={(COL * 1223) / 1498}
            caption="ब्रिटिश भारत — नकाशा, 1909"
            kind="verified"
            source="Imperial Gazetteer of India, 1909 · Wikimedia Commons"
            delay={76}
            zoomPerFrame={0.0012}
          />
        </div>
        <div style={{ width: COL }}>
          {head(122, "महाराष्ट्रातील चळवळी")}
          <IndiaMap
            width={COL}
            height={COL * 0.82}
            highlight="Maharashtra"
            caption="महाराष्ट्र (आजच्या सीमा)"
            delay={124}
          />
        </div>
      </div>
    </Content>
  );
};

// One continuous original voice + background music that ducks automatically
// under speech (transcript windows) and swells in the pauses.
const SPEECH = [
  [0.0, 4.6],
  [4.8, 9.7],
  [9.9, 17.9],
  [18.1, 24.4],
  [24.4, 29.5],
  [29.8, 35.2],
  [35.6, 41.4],
];
const MUSIC_UNDER_VOICE = 0.08;
const MUSIC_IN_PAUSE = 0.16;

const musicVolumeAt = (frame: number, fps: number, total: number) => {
  const t = frame / fps;
  // Distance (s) into the nearest speech window, smoothed over 0.25 s.
  const inSpeech = Math.max(
    ...SPEECH.map(([s, e]) =>
      Math.min(
        interpolate(t, [s - 0.25, s], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        interpolate(t, [e, e + 0.35], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      ),
    ),
  );
  const level = MUSIC_UNDER_VOICE + (MUSIC_IN_PAUSE - MUSIC_UNDER_VOICE) * (1 - inSpeech);
  const fade = interpolate(frame, [0, fps, total - fps, total], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return level * fade;
};

const DocumentaryAudio: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      <Track name="Voice (original)">
        <Audio name="Sam voice" src={staticFile(VOICE)} />
      </Track>
      <Track name="Music (auto-ducked)">
        <Audio
          name="Background music"
          src={staticFile(MUSIC)}
          loop
          volume={(f) => musicVolumeAt(f, fps, durationInFrames)}
        />
      </Track>
      <Track name="SFX - Transitions">
        {CUTS.map((cut) => (
          <Audio
            key={cut}
            name={`Whoosh ${cut}`}
            src={staticFile("audio/sfx/whoosh.mp3")}
            from={cut - 12}
            durationInFrames={30}
            volume={0.22}
          />
        ))}
      </Track>
    </>
  );
};
