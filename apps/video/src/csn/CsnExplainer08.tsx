import React from "react";
import { CSN06 } from "./data06";
import {
  Big, Box, C, Calendar, Card3D, ChannelCard, Check, Chip, CommentTyping, CsnExplainer, Didone, G, Lead, LogoCoin, Mr, Pop, type Rel, type Sfx, timeline, Wide,
} from "./explainerKit";

// CSN Academy explainer 08 — only two months left for MPSC Group C.
// Every point on screen is one Sam SAYS; nothing is added.
const D = CSN06;
const { at, duration } = timeline(D);
export const CSN08_DURATION = duration;
const P = "images/csn/pop/";

const Countdown: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Calendar x={80} y={G.y + 40} at={rel(1.7)} top="GROUP C" big="2" bottom="महिने" />
    <Box x={490} y={G.y + 40} w={530}>
      <Wide t="MPSC" at={rel(0.7)} size={90} color={C.navy} />
      <Wide t="GROUP C" at={rel(1.1)} size={44} color={C.saffronDeep} />
      <div style={{ marginTop: 20 }}><Lead t="फक्त" at={rel(1.7)} /></div>
      <Mr t="दोन महिने राहिले" at={rel(2.1)} size={54} color="#8b1a1a" />
    </Box>
  </>
);

const Worry: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={80}>
    <Wide t="DON'T WORRY" at={rel(4.0)} size={44} color={C.saffronDeep} />
    <Mr t="घाबरू नका!" at={rel(4.4)} size={100} color={C.navy} />
  </Box>
);

const Brand: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <LogoCoin x={260} y={G.y + 230} d={380} at={rel(4.9)} />
    <Box x={480} y={G.y + 90} w={540}>
      <Wide t="CSN" at={rel(4.9)} size={90} color={C.navy} />
      <Wide t="CAREER ACADEMY" at={rel(5.3)} size={34} color={C.saffronDeep} />
      <div style={{ marginTop: 18 }}><Lead t="घेऊन येतेय तुमच्यासाठी" at={rel(5.9)} size={36} /></div>
      <div style={{ marginTop: 8 }}><Didone t="proper." at={rel(7.3)} size={90} color={C.ink} /></div>
    </Box>
  </>
);

const Plan: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Check label="प्रॉपर स्ट्रॅटेजी" at={rel(8.2)} x={70} y={G.y + 20} w={600} n="1" />
    <Check label="प्रॉपर रोडमॅप" at={rel(9.2)} x={70} y={G.y + 160} w={600} n="2" />
    <Check label="PYQ चं ॲनालिसिस" at={rel(10.3)} x={70} y={G.y + 300} w={600} n="3" dark />
    <Pop src={P + "compass.jpg"} x={710} y={G.y + 40} w={290} h={290} at={rel(9.3)} rot={6} />
  </>
);

const Topics: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src={P + "notebook.jpg"} x={70} y={G.y + 50} w={430} h={300} at={rel(12.5)} rot={-5} />
    <Box x={530} y={G.y + 60} w={490}>
      <Lead t="सब्जेक्टचे" at={rel(12.4)} />
      <Wide t="IMPORTANT" at={rel(13.4)} size={50} color={C.navy} />
      <Mr t="टॉपिक" at={rel(13.8)} size={70} color={C.saffronDeep} />
    </Box>
  </>
);

const Practice: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Box y={G.y - 20}>
      <Lead t="याच्यामध्ये" at={rel(15.2)} />
    </Box>
    <Check label="प्रॉपर सराव" at={rel(16.3)} x={70} y={G.y + 60} w={600} n="✓" />
    <Check label="प्रॉपर अभ्यास" at={rel(17.2)} x={70} y={G.y + 200} w={600} n="✓" />
    <Check label="टेस्ट सिरीज सॉल्व्ह" at={rel(18.4)} x={70} y={G.y + 340} w={600} n="✓" dark />
    <Pop src={P + "books.jpg"} x={720} y={G.y + 70} w={280} h={300} at={rel(17.2)} rot={7} />
  </>
);

const How: React.FC<{ rel: Rel }> = ({ rel }) => (
  <Box y={80}>
    <Lead t="यासाठी" at={rel(20.4)} />
    <Big t="करायचं काय?" at={rel(20.7)} size={110} color={C.saffronDeep} />
  </Box>
);

const Youtube: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <ChannelCard x={70} y={G.y - 10} at={rel(21.5)} w={460} />
    <Box x={560} y={G.y + 10} w={460}>
      <Lead t="यूट्यूबवर जा" at={rel(21.5)} />
      <Mr t="सर्च करा" at={rel(23.2)} size={48} color={C.navy} />
    </Box>
    <CommentTyping x={90} y={G.y + 320} at={rel(22.2)} word="CSN Career Academy" label="🔍" />
    <Box y={G.y + 410}>
      <Lead t="किंवा" at={rel(24.0)} size={34} />
    </Box>
    <CommentTyping x={90} y={G.y + 470} at={rel(25.4)} word="LINK" />
    <Card3D x={640} y={G.y + 120} w={360} h={170} at={rel(27.7)} dark rot={6} from="up">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 4 }}>
        <div style={{ fontFamily: C.wide, fontWeight: 900, fontSize: 46, color: C.saffron }}>📩 DM</div>
        <div style={{ fontFamily: C.mr, fontWeight: 800, fontSize: 32, color: "#fff" }}>डायरेक्टली लिंक</div>
      </div>
    </Card3D>
  </>
);

const Enroll: React.FC<{ rel: Rel }> = ({ rel }) => (
  <>
    <Pop src={P + "stethoscope.png"} x={80} y={G.y + 30} w={300} h={340} at={rel(31.5)} rot={-8} tag="नर्सिंग विद्यार्थी" contain />
    <Box x={410} y={G.y + 20} w={610}>
      <Mr t="नर्सिंगचे विद्यार्थी" at={rel(31.6)} size={48} color="#8b1a1a" />
      <Big t="ENROLL" at={rel(33.4)} size={120} color={C.navy} />
      <Wide t="CSN CAREER ACADEMY" at={rel(32.9)} size={28} color={C.saffronDeep} />
      <div style={{ marginTop: 18 }}><Chip t="प्रिलिम्समध्ये स्थान निश्चित!" at={rel(35.6)} color={C.saffronDeep} size={36} mr /></div>
    </Box>
  </>
);

const VIEWS: Record<string, React.FC<{ rel: Rel }>> = {
  countdown: Countdown, worry: Worry, brand: Brand, plan: Plan, topics: Topics, practice: Practice, how: How, youtube: Youtube, enroll: Enroll,
};

const SFX: Sfx[] = [
  ["paper-flip", at(1.7), 0.26, 18],
  ["impact-soft", at(2.1), 0.22, 40],
  ["impact-soft", at(4.4), 0.24, 40],
  ["impact-soft", at(4.9), 0.22, 40],
  ...[8.2, 9.2, 10.3, 16.3, 17.2, 18.4].map((s): Sfx => ["tick", at(s), 0.22, 8]),
  ["riser", at(19.6), 0.12],
  ["impact-soft", at(20.7), 0.26, 45],
  ["paper-slide", at(21.5), 0.24, 18],
  ["tick", at(25.4) + 8, 0.2, 8],
  ["paper-slide", at(27.7), 0.24, 18],
  ["impact-soft", at(33.4), 0.28, 45],
  ["tick", at(35.6), 0.22, 8],
];

export const CsnExplainer08: React.FC = () => (
  <CsnExplainer D={D} index="00006" outroLine="प्रिलिम्समध्ये स्थान निश्चित करा" views={VIEWS} sfx={SFX} />
);
