import type { Caption } from "../components/Subtitles";

// INDIAN POLITY (M. Laxmikanth) — Sam's narration
// Source: public/videos/raw-video/2026-11-15_indian-polity-laxmikanth.mp4
// Voice:  public/audio/indian-polity/voice.mp3 (level-corrected, 52.8 s)
//
// DRAFT TRANSCRIPT: Whisper large-v3 + Marathi fine-tune cross-check,
// reconstructed by meaning. Lines with `check` contain words Sam must
// confirm before publishing (the machine output was unclear there).
export type PolityLine = { startSec: number; endSec: number; text: string; check?: string };

export const POLITY_TRANSCRIPT: PolityLine[] = [
  { startSec: 0.0, endSec: 2.68, text: "मित्रांनो, हे आहे Indian Polity चं बुक, M. Laxmikanth." },
  {
    startSec: 2.68,
    endSec: 7.2,
    text: "जवळपास 800 पेजेसचं हे बुक… तुम्हाला हे कव्हर करण्यासाठी सात-आठ महिने लागू शकतात.",
    check: "4.0–4.6 s: words after 'हे बुक' unclear",
  },
  {
    startSec: 7.2,
    endSec: 11.0,
    text: "पण याच M. Laxmikanth वर मी अशी एक PDF बनवली, की ज्यामध्ये फक्त 14 पेजेस,",
  },
  {
    startSec: 11.0,
    endSec: 16.1,
    text: "प्रॉपर visual representation… यामध्ये काय दिलेलं आहे, तर प्रॉपर संविधानाची निर्मिती कशी झाली,",
    check: "12.6–13.2 s and 14.1–14.9 s unclear",
  },
  { startSec: 16.1, endSec: 19.26, text: "त्यानंतर त्याचे parts, schedules, sources of the constitution," },
  {
    startSec: 19.26,
    endSec: 23.96,
    text: "त्यानंतर Union and its territory, citizenship, fundamental rights, fundamental duties, DPSP,",
  },
  {
    startSec: 23.96,
    endSec: 28.36,
    text: "Union executive, parliament कशी वर्क करते, judiciary, पंचायत राज सिस्टीम,",
    check: "24.0–25.4 s: 'Union executive' unclear",
  },
  {
    startSec: 28.36,
    endSec: 33.14,
    text: "त्यानंतर constitutional आणि non-constitutional… त्यावर जास्त questions…",
    check: "28.4–33.1 s: only partly clear (two machine decodes disagree)",
  },
  {
    startSec: 33.14,
    endSec: 36.79,
    text: "cooperative society कशी वर्क करते, सगळं या PDF मध्ये दिलेलं.",
  },
  {
    startSec: 36.79,
    endSec: 44.04,
    text: "मित्रांनो, ही PDF तुमच्या एकदम दहा दिवसात कव्हर होऊ शकते, प्रॉपर अभ्यास करता, आणि त्यानंतर तुम्ही प्रॉपर टेस्ट देऊ शकता.",
    check: "'दहा दिवसात', 'करता', 'टेस्ट देऊ शकता' reconstructed from two decodes",
  },
  {
    startSec: 44.04,
    endSec: 48.68,
    text: "तर तुम्हाला ही PDF पाहिजे असेल, कमेंटमध्ये PDF असं टाइप करा, ही PDF डायरेक्ट तुमच्या DM मध्ये देईन.",
    check: "last word unclear",
  },
  {
    startSec: 48.68,
    endSec: 52.8,
    text: "हां, तुम्ही Sam Xplains चॅनलला फॉलो केलं पाहिजे, तरच PDF तुमच्या DM मध्ये येईल.",
    check: "last words unclear",
  },
];

// Caption chunks (short lines for mobile). Keywords in *asterisks*.
export const POLITY_CAPTIONS: Caption[] = [
  { text: "मित्रांनो, हे आहे", startMs: 0, endMs: 1000 },
  { text: "*Indian Polity* चं बुक,", startMs: 1000, endMs: 1900 },
  { text: "*M. Laxmikanth*", startMs: 1900, endMs: 2680 },
  { text: "जवळपास *800 पेजेस*चं हे बुक", startMs: 2680, endMs: 4500 },
  { text: "कव्हर करण्यासाठी", startMs: 4600, endMs: 5600 },
  { text: "*सात-आठ महिने* लागू शकतात.", startMs: 5600, endMs: 7000 },
  { text: "पण याच *M. Laxmikanth* वर", startMs: 7200, endMs: 8560 },
  { text: "मी अशी एक *PDF* बनवली,", startMs: 8560, endMs: 9640 },
  { text: "की ज्यामध्ये फक्त *14 पेजेस*,", startMs: 9640, endMs: 10900 },
  { text: "प्रॉपर *visual representation*", startMs: 11020, endMs: 12600 },
  { text: "यामध्ये काय दिलेलं आहे,", startMs: 13200, endMs: 14100 },
  { text: "*संविधानाची निर्मिती* कशी झाली,", startMs: 14900, endMs: 16000 },
  { text: "त्याचे *parts, schedules*,", startMs: 16110, endMs: 17500 },
  { text: "*sources of the constitution*,", startMs: 17570, endMs: 19200 },
  { text: "*Union and its territory*,", startMs: 19260, endMs: 21000 },
  { text: "*citizenship*,", startMs: 21000, endMs: 21550 },
  { text: "*fundamental rights*,", startMs: 21550, endMs: 22300 },
  { text: "*fundamental duties*, *DPSP*,", startMs: 22300, endMs: 23900 },
  { text: "*parliament* कशी वर्क करते,", startMs: 25400, endMs: 26550 },
  { text: "*judiciary*, *पंचायत राज* सिस्टीम,", startMs: 26550, endMs: 28300 },
  { text: "त्यानंतर *constitutional* आणि", startMs: 28560, endMs: 29700 },
  { text: "*non-constitutional*…", startMs: 29700, endMs: 30650 },
  { text: "त्यावर जास्त *questions*…", startMs: 30700, endMs: 32900 },
  { text: "*cooperative society* कशी वर्क करते,", startMs: 33140, endMs: 34900 },
  { text: "सगळं या *PDF* मध्ये दिलेलं.", startMs: 34900, endMs: 36700 },
  { text: "मित्रांनो, ही *PDF* तुमच्या एकदम", startMs: 36790, endMs: 39160 },
  { text: "*दहा दिवसात* कव्हर होऊ शकते,", startMs: 39320, endMs: 40500 },
  { text: "प्रॉपर *अभ्यास* करता,", startMs: 40500, endMs: 41400 },
  { text: "आणि त्यानंतर तुम्ही", startMs: 41540, endMs: 42500 },
  { text: "प्रॉपर *टेस्ट* देऊ शकता.", startMs: 42500, endMs: 43850 },
  { text: "तुम्हाला ही *PDF* पाहिजे असेल,", startMs: 44040, endMs: 45500 },
  { text: "कमेंटमध्ये *PDF* असं टाइप करा,", startMs: 45500, endMs: 46850 },
  { text: "ही PDF *डायरेक्ट तुमच्या DM* मध्ये", startMs: 46850, endMs: 48600 },
  { text: "तुम्ही *Sam Xplains* चॅनलला", startMs: 48680, endMs: 50200 },
  { text: "*फॉलो* केलं पाहिजे,", startMs: 50200, endMs: 50800 },
  { text: "तरच *PDF* तुमच्या *DM* मध्ये…", startMs: 50800, endMs: 52800 },
];
