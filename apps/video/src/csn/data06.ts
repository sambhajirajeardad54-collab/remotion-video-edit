import type { Edl } from "../series/edl";
import edl from "../series/episodes/csn06.edl.json";
import type { Beat, Cap } from "./data";
import type { ExplainerData } from "./explainerKit";

// CSN Academy explainer 08 — only two months left for MPSC Group C.
// Raw: 2026-12-05_explainer-08 (CapCut end card after 37.8 s is cut).
// Transcript: Whisper large-v3 + Marathi fine-tune (whisper-large-v2-marathi),
// reconstructed by meaning. "…" = not heard reliably (never guessed).
// check: true = please confirm. Times are SOURCE seconds.
export const CSN06: ExplainerData = {
  rawVideo: "videos/raw-video/2026-12-05_explainer-08.mp4",
  voice: "audio/csn-06/voice-edited.mp3",
  edl: edl as Edl,
  source: { width: 1072, height: 1920, faceX: 0.45, faceY: 0.48 },
  captions: [
    { text: "मित्रांनो, *MPSC ग्रुप C* ला फक्त *दोन महिने* राहिले आहेत,", from: 0.0, to: 2.85, check: true },
    { text: "आणि तुमचा *अभ्यास* …", from: 2.9, to: 4.0, check: true },
    { text: "तर *घाबरू नका*!", from: 4.0, to: 4.75 },
    { text: "*CSN करिअर अकॅडमी* तुमच्यासाठी घेऊन येतेय एकदम प्रॉपर", from: 4.75, to: 7.9 },
    { text: "*स्ट्रॅटेजी*, एकदम प्रॉपर *रोडमॅप*,", from: 8.14, to: 9.6 },
    { text: "आणि प्रॉपर *PYQ चं ॲनालिसिस* केल्यानंतर, जे", from: 9.6, to: 12.1 },
    { text: "सब्जेक्टचे *इम्पॉर्टंट टॉपिक* आहेत ते,", from: 12.4, to: 14.4 },
    { text: "मित्रांनो, याच्यामध्ये तुमचा *प्रॉपर सराव* होणार आहे,", from: 14.45, to: 17.0 },
    { text: "*प्रॉपर अभ्यास* होणार आहे,", from: 17.0, to: 18.05, check: true },
    { text: "आणि *प्रॉपर टेस्ट सिरीज* सॉल्व्ह होणार आहे.", from: 18.05, to: 19.45 },
    { text: "तर मित्रांनो, यासाठी *करायचं काय?*", from: 19.45, to: 21.15 },
    { text: "तुम्हाला *यूट्यूबवर* जायचं, *CSN Career Academy* सर्च करायचं,", from: 21.15, to: 23.95 },
    { text: "किंवा तुम्ही खाली कमेंटमध्ये *“लिंक”* असं टाइप करू शकता,", from: 23.95, to: 26.55 },
    { text: "ज्याने करून ही यूट्यूबची लिंक तुमच्या *DM मध्ये डायरेक्टली* … जाईल.", from: 26.55, to: 29.65, check: true },
    { text: "तर मित्रांनो,", from: 30.14, to: 30.62 },
    { text: "जे *नर्सिंगचे विद्यार्थी* आहेत, त्यांनी *CSN करिअर अकॅडमीमध्ये* एनरोल व्हा,", from: 31.3, to: 34.6 },
    { text: "आणि तुमचं *प्रिलिम्समध्ये* एक *स्थान निश्चित* करा.", from: 34.6, to: 37.6 },
  ] as Cap[],
  beats: [
    { kind: "countdown", from: 0.0, mode: "split" },
    { kind: "worry", from: 4.0, mode: "full" },
    { kind: "brand", from: 4.75, mode: "split" },
    { kind: "plan", from: 8.14, mode: "split" },
    { kind: "topics", from: 12.4, mode: "split" },
    { kind: "practice", from: 14.45, mode: "split" },
    { kind: "how", from: 19.45, mode: "full" },
    { kind: "youtube", from: 21.15, mode: "split" },
    { kind: "enroll", from: 30.14, mode: "split" },
  ] as Beat[],
};
