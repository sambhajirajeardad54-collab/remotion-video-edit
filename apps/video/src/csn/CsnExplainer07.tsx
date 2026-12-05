import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CSN05 } from "./data05";
import {
  Arrow, Big, Box, C, Card3D, ChannelCard, Check, Chip, clamp, CommentTyping, CsnExplainer, Didone, EASE, G, Lead, LogoCoin, Mr, Pop, type Rel, type Sfx, timeline, Wide,
} from "./explainerKit";

// CSN Academy explainer 07 — live + recorded GS batch for nursing students.
// Every point on screen is one Sam SAYS; nothing is added.
const D = CSN05;
const { at, duration } = timeline(D);
export const CSN07_DURATION = duration;
const P = "images/csn/pop/";

const Hello: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <LogoCoin x={260} y={G.y + 230} d={380} at={rel(0.7)} />
    <Box x={480} y={G.y + 80} w={540}>
      <Lead t="नमस्कार मित्रांनो" at={rel(0.1)} />
      <Wide t="CSN" at={rel(0.8)} size={90} color={C.navy} />
      <Wide t="CAREER ACADEMY" at={rel(1.1)} size={34} color={C.saffronDeep} />
    </Box>
  </>
);

const Nursing: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src={P + "stethoscope.png"} x={80} y={G.y + 30} w={320} h={360} at={rel(2.8)} rot={-8} contain />
    <Box x={430} y={G.y + 10} w={590}>
      <Lead t="स्पेशली" at={rel(2.6)} />
      <Mr t="नर्सिंगच्या विद्यार्थ्यांसाठी" at={rel(2.9)} size={48} color="#8b1a1a" />
      <div style={{ display: "flex", gap: 16, marginTop: 20 }}>
        <Chip t="● LIVE" at={rel(4.4)} color="#e11d2e" size={30} />
        <Chip t="▶ RECORDED" at={rel(5.4)} color={C.navy} size={30} />
      </div>
      <div style={{ marginTop: 10 }}><Wide t="BATCH" at={rel(5.9)} size={56} color={C.ink} /></div>
      <div style={{ marginTop: 10 }}><Chip t="GS च्या आधारावर" at={rel(6.8)} color={C.saffronDeep} size={36} mr /></div>
    </Box>
  </>
);

const Months: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={70}>
    <Lead t="दोन महिन्यात तुम्ही" at={rel(7.8)} size={36} />
    <Big t="किती वाचणार?" at={rel(8.8)} size={110} color={C.saffronDeep} />
  </Box>
);

const Revise: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const a1 = interpolate(frame, [rel(10.3), rel(10.8)], [0, 1], { ...clamp, easing: EASE });
  const a2 = interpolate(frame, [rel(11.2), rel(11.7)], [0, 1], { ...clamp, easing: EASE });
  const step = (t: string, a: number, x: number, dark?: boolean) => (
    <Card3D x={x} y={G.y + 140} w={250} h={200} at={a} dark={dark} rot={-5} from="up">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontFamily: C.mr, fontWeight: 800, fontSize: 42, color: dark ? "#fff" : C.ink, textAlign: "center", lineHeight: 1.2 }}>{t}</div>
    </Card3D>
  );
  return (
    <>
      <Box y={G.y - 10}>
        <Wide t="READ · REVISE · TEST" at={rel(9.6)} size={40} color={C.navy} />
      </Box>
      {step("वाचलेलं", rel(9.9), 60)}
      <Arrow x={312} y={G.y + 200} w={90} p={a1} />
      {step("रिवाइज", rel(10.4), 410)}
      <Arrow x={662} y={G.y + 200} w={90} p={a2} />
      {step("टेस्ट सिरीज", rel(11.6), 760, true)}
      <Pop src={P + "notebook.jpg"} x={330} y={G.y + 400} w={420} h={190} at={rel(10.0)} rot={3} />
    </>
  );
};

const Dont: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={80}>
    <Lead t="तर मित्रांनो" at={rel(12.5)} />
    <Mr t="घाबरू नका!" at={rel(13.1)} size={100} color={C.navy} />
  </Box>
);

const Brand: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <LogoCoin x={240} y={G.y + 200} d={340} at={rel(15.0)} />
    <Box x={450} y={G.y + 20} w={570}>
      <Wide t="CSN CAREER ACADEMY" at={rel(15.0)} size={32} color={C.navy} />
      <Lead t="घेऊन येतेय तुमच्यासाठी" at={rel(15.7)} size={34} />
    </Box>
    <Card3D x={460} y={G.y + 170} w={550} h={240} at={rel(16.9)} dark rot={6}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 4 }}>
        <div style={{ fontFamily: C.condensed, fontSize: 100, color: C.saffron, lineHeight: 1 }}>GS</div>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 24, letterSpacing: 2, color: "#fff", whiteSpace: "nowrap" }}>WELL-STRUCTURED FORMAT</div>
      </div>
    </Card3D>
    <Box x={450} y={G.y + 450} w={570}>
      <Chip t="प्रॉपर वेल-स्ट्रक्चर्ड फॉरमॅट" at={rel(18.0)} color={C.saffronDeep} size={32} mr />
    </Box>
  </>
);

const Includes: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Box y={G.y - 20}>
      <Lead t="यामध्ये" at={rel(19.5)} />
    </Box>
    <Check label="इम्पॉर्टंट टॉपिक" at={rel(20.0)} x={70} y={G.y + 60} w={620} n="1" />
    <Check label="PYQ चं मायक्रो ॲनालिसिस" at={rel(21.0)} x={70} y={G.y + 200} w={620} n="2" size={38} />
    <Check label="प्रॉपर टेस्ट सिरीज" at={rel(23.0)} x={70} y={G.y + 340} w={620} n="3" dark />
    <Pop src={P + "books.jpg"} x={730} y={G.y + 80} w={270} h={300} at={rel(20.3)} rot={7} />
  </>
);

const Crack: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src={P + "exam-hall.jpg"} x={70} y={G.y + 40} w={440} h={330} at={rel(26.3)} rot={-5} />
    <Box x={540} y={G.y + 20} w={480}>
      <Mr t="प्रॉपर स्ट्रॅटेजी" at={rel(24.6)} size={48} color={C.navy} />
      <Wide t="PRELIMS" at={rel(26.5)} size={54} color={C.ink} />
      <Didone t="easily" at={rel(27.0)} size={90} color={C.saffronDeep} />
      <Big t="CRACK!" at={rel(27.5)} size={120} color="#8b1a1a" />
    </Box>
  </>
);

const Thanks: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={110}>
    <Big t="THANK YOU!" at={rel(28.6)} size={130} />
  </Box>
);

const Cta: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <ChannelCard x={70} y={G.y + 10} at={rel(30.2)} w={480} />
    <Box x={580} y={G.y + 40} w={440}>
      <Mr t="यूट्यूब लिंक" at={rel(31.6)} size={52} color="#8b1a1a" />
      <Mr t="पाहिजे असेल तर" at={rel(32.2)} size={40} />
    </Box>
    <CommentTyping x={90} y={G.y + 360} at={rel(32.9)} word="LINK" />
    <div style={{ position: "absolute", left: 60, top: G.y + 470, width: 960, display: "flex", justifyContent: "center" }}>
      <Chip t="📩 लिंक तुमच्या DM मध्ये" at={rel(34.8)} color={C.navy} size={36} mr />
    </div>
  </>
);

const VIEWS: Record<string, React.FC<{ rel: Rel }>> = {
  hello: Hello, nursing: Nursing, months: Months, revise: Revise, dont: Dont, brand: Brand, includes: Includes, crack: Crack, thanks: Thanks, cta: Cta,
};

const SFX: Sfx[] = [
  ["impact-soft", at(0.7), 0.22, 40],
  ...[4.4, 5.4, 6.8].map((s): Sfx => ["tick", at(s), 0.2, 8]),
  ["impact-soft", at(8.8), 0.26, 45],
  ...[9.9, 10.4, 11.6].map((s): Sfx => ["paper-slide", at(s), 0.22, 18]),
  ["impact-soft", at(13.1), 0.22, 40],
  ["paper-slide", at(16.9), 0.26, 18],
  ...[20.0, 21.0, 23.0].map((s): Sfx => ["tick", at(s), 0.22, 8]),
  ["impact-soft", at(27.5), 0.28, 45],
  ["impact-soft", at(28.6), 0.22, 40],
  ["paper-slide", at(30.2), 0.24, 18],
  ["tick", at(32.9) + 8, 0.2, 8],
];

export const CsnExplainer07: React.FC = () => (
  <CsnExplainer D={D} index="00005" outroLine="कमेंट करा: LINK" views={VIEWS} sfx={SFX} />
);
