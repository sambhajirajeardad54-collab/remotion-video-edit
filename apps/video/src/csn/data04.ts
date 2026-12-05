import type { Edl } from "../series/edl";
import edl from "../series/episodes/csn04.edl.json";
import type { Beat, Cap } from "./data";
import type { ExplainerData } from "./explainerKit";

// CSN Academy explainer 06 — nursing students → MPSC Group C (YouTube
// micro-detailing). Raw: 2026-12-05_explainer-06.
// Transcript: Whisper large-v3 + Marathi fine-tune (whisper-large-v2-marathi),
// reconstructed by meaning. "…" = not heard reliably (never guessed).
// check: true = please confirm. Times are SOURCE seconds.
export const CSN04: ExplainerData = {
  rawVideo: "videos/raw-video/2026-12-05_explainer-06.mp4",
  voice: "audio/csn-04/voice-edited.mp3",
  edl: edl as Edl,
  source: { width: 1072, height: 1920, faceX: 0.45, faceY: 0.48 },
  captions: [
    { text: "मित्रांनो, तुम्ही *नर्सिंग* केलं आहे,", from: 0.0, to: 1.75 },
    { text: "पण नर्सिंग करून तुम्हाला *MPSC ग्रुप C* चा पेपर द्यायचा आहे.", from: 1.75, to: 4.45 },
    { text: "त्यामध्ये सब्जेक्ट प्रमुख … *पॉलिटी, जिओग्राफी, हिस्ट्री*.", from: 4.45, to: 7.05, check: true },
    { text: "मित्रांनो, हे सब्जेक्ट तुम्ही *कधी वाचले नाहीत*.", from: 7.05, to: 9.3 },
    { text: "आणि या सब्जेक्टला *टॅकल* करण्यासाठी", from: 9.45, to: 11.22 },
    { text: "*CSN करिअर अकॅडमी* घेऊन येतेय तुमच्यासाठी एकदम", from: 12.34, to: 14.95 },
    { text: "*प्रॉपर रोडमॅप*, *प्रॉपर स्ट्रॅटेजी*,", from: 15.1, to: 16.95 },
    { text: "तुम्हाला कसं *दोन महिन्यातच*", from: 17.0, to: 18.3, check: true },
    { text: "हे सब्जेक्ट कसे *कव्हर* करायचे,", from: 19.46, to: 20.58 },
    { text: "*इम्पॉर्टंट टॉपिक वाईज* आम्ही …", from: 20.6, to: 22.6, check: true },
    { text: "*यूट्यूबवर* आम्ही याच चॅनलवर पूर्ण *मायक्रो डिटेलिंग* चालू केलेलं आहे.", from: 24.36, to: 27.45 },
    { text: "आणि या चॅनलची *यूट्यूब लिंक* पाहिजे असेल तर कमेंटमध्ये जा,", from: 27.45, to: 30.75 },
    { text: "आणि *“लिंक”* असं टाइप करा,", from: 30.75, to: 32.35 },
    { text: "ही यूट्यूब लिंक तुम्हाला … जाईल.", from: 32.35, to: 34.45, check: true },
    { text: "मित्रांनो, *प्रत्येक विषयाचं मायक्रो डिटेलिंग* या व्हिडिओमध्ये केलेलं आहे.", from: 34.5, to: 38.2 },
    { text: "तर *“लिंक”* असं टाइप करा,", from: 38.38, to: 39.75 },
    { text: "आणि ही *यूट्यूबची लिंक* तुमच्या *DM मध्ये* … जाईल.", from: 39.75, to: 42.4, check: true },
  ] as Cap[],
  beats: [
    { kind: "hook", from: 0.0, mode: "split" },
    { kind: "subjects", from: 4.45, mode: "split" },
    { kind: "tackle", from: 9.45, mode: "full" },
    { kind: "brand", from: 12.34, mode: "split" },
    { kind: "plan", from: 15.1, mode: "split" },
    { kind: "cover", from: 17.0, mode: "split" },
    { kind: "youtube", from: 24.36, mode: "full" },
    { kind: "link", from: 27.45, mode: "split" },
    { kind: "every", from: 34.5, mode: "full" },
    { kind: "cta", from: 38.38, mode: "split" },
  ] as Beat[],
};
