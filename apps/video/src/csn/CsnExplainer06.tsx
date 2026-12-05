import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CSN04 } from "./data04";
import { Book3D } from "./kit";
import {
  Arrow, Big, Box, C, Calendar, Card3D, ChannelCard, Check, Chip, clamp, CommentTyping, CsnExplainer, Didone, EASE, G, Lead, LogoCoin, Mr, Pop, type Rel, type Sfx, timeline, Wide,
} from "./explainerKit";

// CSN Academy explainer 06 — nursing → MPSC Group C; YouTube micro-detailing.
// Every point on screen is one Sam SAYS; nothing is added.
const D = CSN04;
const { at, duration } = timeline(D);
export const CSN06_DURATION = duration;
const P = "images/csn/pop/";

const Hook: React.FC<{ rel: Rel }> = ({ rel }) => {
  const frame = useCurrentFrame();
  const arrow = interpolate(frame, [rel(2.2), rel(2.9)], [0, 1], { ...clamp, easing: EASE });
  return (
    <>
      <Pop src={P + "stethoscope.png"} x={80} y={G.y + 40} w={320} h={360} at={rel(0.5)} rot={-8} tag="नर्सिंग" contain />
      <Arrow x={420} y={G.y + 190} w={150} p={arrow} />
      <Box x={580} y={G.y + 60} w={440}>
        <Lead t="नर्सिंग करून" at={rel(1.75)} />
        <Wide t="MPSC" at={rel(2.3)} size={96} color={C.navy} />
        <Big t="GROUP C" at={rel(2.8)} size={120} color={C.saffronDeep} />
        <Mr t="चा पेपर" at={rel(3.4)} size={46} />
      </Box>
    </>
  );
};

const Subjects: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Box y={G.y - 20}>
      <Lead t="प्रमुख सब्जेक्ट" at={rel(4.8)} />
    </Box>
    <Book3D title="POLITY" color={C.navy} x={90} y={G.y + 80} at={rel(5.9)} struck={rel(8.5)} scale={0.95} />
    <Book3D title="GEOGRAPHY" color="#1f7a4d" x={410} y={G.y + 80} at={rel(6.3)} struck={rel(8.6)} scale={0.95} rotY={-14} />
    <Book3D title="HISTORY" color="#8b1a1a" x={730} y={G.y + 80} at={rel(6.8)} struck={rel(8.7)} scale={0.95} rotY={-34} />
    <Box y={G.y + 470}>
      <Mr t="कधी वाचले नाहीत?" at={rel(8.5)} size={52} color="#e11d2e" />
    </Box>
  </>
);

const Tackle: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={80}>
    <Lead t="या सब्जेक्टला" at={rel(9.6)} />
    <Big t="TACKLE" at={rel(10.6)} size={150} color={C.navy} />
  </Box>
);

const Brand: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <LogoCoin x={260} y={G.y + 230} d={380} at={rel(12.4)} />
    <Box x={480} y={G.y + 90} w={540}>
      <Wide t="CSN" at={rel(12.4)} size={90} color={C.navy} />
      <Wide t="CAREER ACADEMY" at={rel(12.7)} size={34} color={C.saffronDeep} />
      <div style={{ marginTop: 18 }}><Lead t="घेऊन येतेय तुमच्यासाठी" at={rel(13.4)} size={36} /></div>
    </Box>
  </>
);

const Plan: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Check label="प्रॉपर रोडमॅप" at={rel(15.1)} x={70} y={G.y + 60} w={580} n="1" />
    <Check label="प्रॉपर स्ट्रॅटेजी" at={rel(16.1)} x={70} y={G.y + 230} w={580} n="2" dark />
    <Pop src={P + "compass.jpg"} x={690} y={G.y + 40} w={310} h={300} at={rel(15.4)} rot={6} />
  </>
);

const Cover: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Calendar x={70} y={G.y + 40} at={rel(17.6)} top="ONLY" big="2" bottom="महिन्यातच" />
    <Box x={470} y={G.y + 30} w={550}>
      <Mr t="हे सब्जेक्ट कसे" at={rel(19.46)} size={46} />
      <Wide t="COVER" at={rel(19.9)} size={80} color={C.navy} />
      <div style={{ marginTop: 16 }}><Chip t="इम्पॉर्टंट टॉपिक वाईज" at={rel(20.7)} color={C.saffronDeep} size={38} mr /></div>
    </Box>
    <Pop src={P + "notebook.jpg"} x={560} y={G.y + 330} w={360} h={230} at={rel(21.3)} rot={-5} />
  </>
);

const Youtube: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={70}>
    <Lead t="याच चॅनलवर" at={rel(24.4)} size={36} />
    <Wide t="MICRO" at={rel(26.0)} size={70} color={C.navy} />
    <Didone t="detailing." at={rel(26.4)} size={92} color={C.saffronDeep} />
  </Box>
);

const Link: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <ChannelCard x={70} y={G.y + 20} at={rel(27.6)} w={480} />
    <Box x={580} y={G.y + 40} w={440}>
      <Mr t="यूट्यूब लिंक" at={rel(28.9)} size={52} color="#8b1a1a" />
      <Mr t="पाहिजे असेल तर" at={rel(29.6)} size={40} />
      <div style={{ marginTop: 14 }}><Chip t="💬 कमेंट करा" at={rel(30.2)} color={C.navy} size={36} mr /></div>
    </Box>
    <CommentTyping x={90} y={G.y + 400} at={rel(31.3)} word="LINK" />
  </>
);

const Every: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={70}>
    <Mr t="प्रत्येक विषयाचं" at={rel(34.8)} size={56} color={C.navy} />
    <Didone t="micro detailing." at={rel(36.0)} size={84} color={C.saffronDeep} />
  </Box>
);

const Cta: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Box y={G.y}>
      <Wide t="COMMENT" at={rel(38.4)} size={60} color={C.navy} />
    </Box>
    <CommentTyping x={90} y={G.y + 110} at={rel(38.6)} word="LINK" />
    <Card3D x={250} y={G.y + 270} w={580} h={200} at={rel(41.3)} dark rot={-5} from="up">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 6 }}>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 56, color: C.saffron }}>📩 DM</div>
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 40, color: "#fff" }}>यूट्यूबची लिंक</div>
      </div>
    </Card3D>
  </>
);

const VIEWS: Record<string, React.FC<{ rel: Rel }>> = {
  hook: Hook, subjects: Subjects, tackle: Tackle, brand: Brand, plan: Plan, cover: Cover, youtube: Youtube, link: Link, every: Every, cta: Cta,
};

const SFX: Sfx[] = [
  ...[5.9, 6.3, 6.8].map((s): Sfx => ["paper-slide", at(s), 0.24, 18]),
  ["impact-soft", at(8.5), 0.22, 40],
  ["impact-soft", at(10.6), 0.26, 45],
  ["riser", at(11.6), 0.12],
  ["impact-soft", at(12.4), 0.24, 45],
  ...[15.1, 16.1].map((s): Sfx => ["tick", at(s), 0.22, 8]),
  ["paper-flip", at(17.6), 0.26, 18],
  ["tick", at(20.7), 0.2, 8],
  ["paper-slide", at(27.6), 0.24, 18],
  ...[31.3, 38.6].map((s): Sfx => ["tick", at(s) + 8, 0.2, 8]),
  ["impact-soft", at(41.3), 0.22, 40],
];

export const CsnExplainer06: React.FC = () => (
  <CsnExplainer D={D} index="00004" outroLine="कमेंट करा: LINK" views={VIEWS} sfx={SFX} />
);
