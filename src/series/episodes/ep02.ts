import type { Edl } from "../edl";
import edl from "./ep02.edl.json";

// EPISODE 02 — संविधान सभा (the Constituent Assembly).
// Transcript: Whisper large-v3 + Marathi fine-tune, reconstructed by meaning.
// "…" marks a word that could not be heard reliably (never guessed).
// `check: true` lines need Sam's confirmation before publishing.
// All times are SOURCE seconds in the raw recording (mapped via the EDL).
export type Cap2 = { text: string; from: number; to: number; check?: boolean };

export type Beat2 =
  | { kind: "stats"; from: number }
  | { kind: "ident"; from: number }
  | { kind: "origins"; from: number }
  | { kind: "cabinet"; from: number }
  | { kind: "assembly"; from: number }
  | { kind: "drafting"; from: number }
  | { kind: "ambedkar"; from: number }
  | { kind: "readings"; from: number }
  | { kind: "proposals"; from: number }
  | { kind: "adopted"; from: number }
  | { kind: "enforced"; from: number }
  | { kind: "days"; from: number }
  | { kind: "lahore"; from: number }
  | { kind: "closing"; from: number }
  | { kind: "share"; from: number }
  | { kind: "follow"; from: number };

// Key fact shown beside the face-cam (verified facts only).
export type Fact = { from: number; big: string; small: string };

export const EP02 = {
  number: 2,
  title: "संविधान सभा",
  rawVideo: "videos/raw-video/2026-11-19_episode-02-constituent-assembly.mp4",
  voice: "audio/episode-02/voice-edited.mp3",
  edl: edl as Edl,
  source: { width: 576, height: 1280, faceX: 0.5, faceY: 0.22 },
  images: {
    constitutionDark: "images/episode-01/constitution-parliament-vertical.jpg", // AI
    constitutionCream: "images/episode-02/constitution-cream-book.jpg", // AI
    mnRoy: "images/episode-02/portrait-mn-roy.jpg", // supplied portrait (identity to confirm)
    assemblyHall: "images/episode-02/assembly-hall-photo.jpg", // historical photograph
    assemblySession: "images/episode-02/assembly-session-photo.jpg", // historical photograph
    signing: "images/episode-02/signing-illustration.jpg", // AI-looking, shown as illustrative
    ambedkarWriting: "images/episode-01/ambedkar-writing.jpg", // AI
    assemblySpeech: "images/episode-01/constituent-assembly.jpg", // AI
    preamble: "images/episode-02/preamble-original-manuscript.jpg", // original Constitution page
    citizens: "images/episode-01/citizens-parliament.jpg", // AI
    lionCapital: "images/episode-01/constitution-book-parliament.jpg", // AI
  },
  captions: [
    { text: "*दोन वर्ष, अकरा महिने आणि अठरा दिवस*", from: 0.62, to: 2.7 },
    { text: "एवढा कालावधी लागला होता", from: 2.74, to: 3.92 },
    { text: "आपलं *संविधान* बनवण्यासाठी.", from: 3.96, to: 5.05 },
    { text: "मित्रांनो, जेव्हा आपलं संविधान बनलं,", from: 5.08, to: 6.46 },
    { text: "त्यामध्ये होते *395 आर्टिकल*,", from: 6.5, to: 8.32 },
    { text: "ते टोटल *22 पार्ट*मध्ये डिव्हाइड होते", from: 8.57, to: 10.38 },
    { text: "आणि त्यामध्ये टोटल *8 शेड्यूल*.", from: 10.41, to: 12.06 },
    { text: "कालांतराने आपल्या संविधानामध्ये", from: 12.11, to: 13.55 },
    { text: "काही *संविधानिक संशोधनं* झाली.", from: 13.59, to: 15.09 },
    { text: "आता आपल्या संविधानामध्ये *448 आर्टिकल*,", from: 15.33, to: 18.1 },
    { text: "ते *25 पार्ट*मध्ये डिव्हाइडेड आहेत", from: 18.3, to: 19.86 },
    { text: "आणि त्यामध्ये टोटल *12 शेड्यूल* आहेत.", from: 19.9, to: 21.62, check: true },
    { text: "नमस्कार मित्रांनो,", from: 21.68, to: 22.4 },
    { text: "आपल्या *संविधान सिरीज*मधला *एपिसोड नंबर 2*.", from: 22.42, to: 24.72 },
    { text: "मित्रांनो, *संविधान सभेची* मूळ संकल्पना", from: 24.97, to: 26.8 },
    { text: "मांडली होती *एम. एन. रॉय* यांनी.", from: 26.83, to: 28.21 },
    { text: "त्यानंतर *काँग्रेसने* ती … एक्सेप्ट केली,", from: 28.41, to: 30.15, check: true },
    { text: "ब्रिटिश सरकारसमोर मांडली, आणि", from: 30.17, to: 31.66, check: true },
    { text: "ब्रिटिश सरकारने आपल्याला काही *प्लॅन्स* दिले.", from: 31.69, to: 33.34 },
    { text: "त्यामध्ये पहिली *ऑगस्ट ऑफर* … झाली,", from: 33.54, to: 35.45, check: true },
    { text: "*क्रिप्स मिशन*, तेही मिशन झालं,", from: 35.6, to: 36.86 },
    { text: "शेवटी आला *कॅबिनेट मिशन*.", from: 36.9, to: 38.04 },
    { text: "मित्रांनो, कॅबिनेट मिशननुसार", from: 38.27, to: 39.68 },
    { text: "आपल्या *संविधान सभेची निर्मिती* झाली,", from: 39.71, to: 41.3 },
    { text: "आणि या संविधान सभेमध्ये *विविध कमिट्या* होत्या, समित्या होत्या.", from: 41.33, to: 44.37 },
    { text: "आणि त्या सर्वांमध्ये *सगळ्यात महत्त्वाची* समिती", from: 44.63, to: 46.9 },
    { text: "म्हणजे *मसुदा समिती*, *ड्राफ्टिंग कमिटी*.", from: 46.93, to: 48.86 },
    { text: "*सेव्हन मेंबर*ची समिती होती.", from: 49.15, to: 50.49 },
    { text: "त्यामध्ये त्यांचे *अध्यक्ष* होते", from: 50.72, to: 51.86 },
    { text: "*डॉ. बाबासाहेब आंबेडकर*.", from: 51.88, to: 53.12 },
    { text: "मित्रांनो, जेव्हा हे संविधानाचा", from: 53.18, to: 55.2 },
    { text: "*ड्राफ्ट* बनवत होते, त्यामध्ये", from: 55.22, to: 56.35 },
    { text: "*फर्स्ट, सेकंड आणि थर्ड* असे *तीन रीडिंग* झाले.", from: 56.54, to: 58.5 },
    { text: "फर्स्ट रीडिंगमध्ये *जनरल डिस्कशन* झालं.", from: 58.56, to: 60.13 },
    { text: "सेकंड रीडिंगमध्ये *क्लॉज बाय क्लॉज* रीडिंग झालं,", from: 60.39, to: 62.45 },
    { text: "आणि त्यामध्ये विविध ड्राफ्टिंग कमिटीकडे *प्रपोजल* आले.", from: 62.51, to: 65.53 },
    { text: "जवळपास *साडे सात हजार प्रपोजल* आले होते,", from: 65.76, to: 67.98 },
    { text: "त्यामध्ये *अडीच हजार* प्रपोजल हे आपल्या संविधानामध्ये आणले गेले.", from: 68.04, to: 70.44, check: true },
    { text: "फायनली मित्रांनो, *26 नोव्हेंबर 1949* रोजी", from: 70.74, to: 73.3 },
    { text: "आपलं *संविधान निर्माण* झालं.", from: 73.32, to: 75.05 },
    { text: "फायनली ड्राफ्ट … मान्य झाला, आणि", from: 75.31, to: 76.8, check: true },
    { text: "फायनली *26 जानेवारी 1950* रोजी", from: 76.83, to: 79.59 },
    { text: "हे संविधान देशामध्ये *लागू* झालं.", from: 79.84, to: 81.4 },
    { text: "मित्रांनो, *26 नोव्हेंबर 1949*", from: 81.6, to: 83.76 },
    { text: "आपण *संविधान दिन* म्हणून साजरा करतो,", from: 83.8, to: 85.92 },
    { text: "आणि *26 जानेवारीला* आपण *प्रजासत्ताक दिन* म्हणून साजरा करतो.", from: 86.16, to: 89.24 },
    { text: "असं का?", from: 89.26, to: 89.86 },
    { text: "तर मित्रांनो, यामागे कारण आहे,", from: 90.06, to: 91.56 },
    { text: "म्हणजे काँग्रेसचे *लाहोर अधिवेशन*.", from: 91.58, to: 93.7 },
    { text: "जेव्हा लाहोर अधिवेशन चालू होतं,", from: 94.05, to: 95.66 },
    { text: "त्यांचा *मुख्य मुद्दा* होता", from: 95.69, to: 97.0 },
    { text: "इंग्रज सरकारकडून *पूर्ण स्वराज्य* मिळवायचं,", from: 97.21, to: 99.22 },
    { text: "आणि हा ठराव *26 जानेवारी* रोजी…", from: 99.45, to: 101.69, check: true },
    { text: "त्यामुळे आपण हा *प्रजासत्ताक दिन 26 जानेवारी*ला मानतो,", from: 101.97, to: 105.65 },
    { text: "आणि त्या दिवशी *संविधान लागू* झालं.", from: 105.95, to: 107.41 },
    { text: "मित्रांनो, ही सिरीज तुम्हाला…", from: 107.76, to: 109.6, check: true },
    { text: "जर आवडत असेल, तर हा व्हिडिओ", from: 109.87, to: 111.86 },
    { text: "तुमच्या *मित्रांना शेअर* करायला विसरू नका.", from: 111.89, to: 113.52 },
    { text: "आणि ही *सिरीज फॉलो* करा,", from: 113.73, to: 116.0 },
    { text: "तुमच्या *MPSC गट-क*च्या दृष्टीने खूप *important* आहे,", from: 116.18, to: 118.7, check: true },
    { text: "आणि अशाच *दर्जेदार कंटेंट*साठी", from: 118.74, to: 120.3 },
    { text: "*Sam Xplains* चॅनलला फॉलो करायला विसरू नका.", from: 120.58, to: 122.5 },
    { text: "थँक यू सो मच.", from: 122.62, to: 123.35 },
  ] as Cap2[],
  beats: [
    { kind: "stats", from: 0.62 },
    { kind: "ident", from: 21.68 },
    { kind: "origins", from: 24.97 },
    { kind: "cabinet", from: 37.2 },
    { kind: "assembly", from: 39.6 },
    { kind: "drafting", from: 44.63 },
    { kind: "ambedkar", from: 50.72 },
    { kind: "readings", from: 56.45 },
    { kind: "proposals", from: 65.7 },
    { kind: "adopted", from: 70.7 },
    { kind: "enforced", from: 75.25 },
    { kind: "days", from: 81.55 },
    { kind: "lahore", from: 90.0 },
    { kind: "closing", from: 101.9 },
    { kind: "share", from: 107.7 },
    { kind: "follow", from: 113.7 },
  ] as Beat2[],
  facts: [
    { from: 0.62, big: "2 वर्षे 11 महिने 18 दिवस", small: "संविधान निर्मितीचा कालावधी" },
    { from: 21.68, big: "EP 02", small: "संविधान सभा" },
    { from: 24.97, big: "1934", small: "एम. एन. रॉय · संकल्पना" },
    { from: 33.54, big: "1940 · 1942 · 1946", small: "ऑगस्ट ऑफर · क्रिप्स · कॅबिनेट मिशन" },
    { from: 39.6, big: "संविधान सभा", small: "कॅबिनेट मिशननुसार निर्मिती" },
    { from: 46.93, big: "मसुदा समिती", small: "Drafting Committee" },
    { from: 49.15, big: "7 सदस्य", small: "मसुदा समिती" },
    { from: 50.72, big: "अध्यक्ष", small: "डॉ. बाबासाहेब आंबेडकर" },
    { from: 56.45, big: "3 वाचने", small: "First · Second · Third reading" },
    { from: 65.7, big: "≈ 7,500", small: "प्रस्ताव (प्रपोजल)" },
    { from: 70.7, big: "26 नोव्हें 1949", small: "संविधान स्वीकारले" },
    { from: 75.25, big: "26 जाने 1950", small: "संविधान लागू" },
    { from: 90.0, big: "लाहोर 1929", small: "पूर्ण स्वराज्याचा ठराव" },
    { from: 107.7, big: "शेअर करा", small: "दोन मित्रांना पाठवा" },
    { from: 113.7, big: "Sam Xplains", small: "Follow · Constitution Series" },
  ] as Fact[],
};
