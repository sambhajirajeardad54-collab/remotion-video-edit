import type { Edl } from "../series/edl";
import edl from "../series/episodes/csn01.edl.json";

// CSN Career Academy — MPSC Group C app pre-registration promo.
// Transcript: Whisper large-v3 + Marathi fine-tune, reconstructed by meaning.
// "…" = a word that could not be heard reliably (never guessed).
// Times are SOURCE seconds (mapped through the EDL).
export type Cap = { text: string; from: number; to: number; check?: boolean };
export type Mode = "full" | "split";
export type Beat = { kind: string; from: number; mode: Mode };

export const CSN01 = {
  rawVideo: "videos/raw-video/2026-11-29_explainer-03.mp4",
  voice: "audio/csn-01/voice-edited.mp3",
  edl: edl as Edl,
  source: { width: 576, height: 1024, faceX: 0.5, faceY: 0.40 },
  captions: [
    { text: "जे नर्सिंगचे विद्यार्थी आहेत,", from: 0.0, to: 1.1, check: true },
    { text: "त्यांनी कधी *पॉलिटी* वाचली नाही,", from: 1.12, to: 2.4 },
    { text: "कधी *इकॉनॉमिक्स* वाचलं नाही,", from: 2.44, to: 3.62 },
    { text: "कधी *मॅथ्स, रिझनिंग*…", from: 3.66, to: 4.34 },
    { text: "… त्यांच्या *समस्या*.", from: 4.36, to: 5.84, check: true },
    { text: "मित्रांनो, अशा विद्यार्थ्यांसाठी आम्ही घेऊन येतोय,", from: 6.05, to: 8.05 },
    { text: "*छत्रपती संभाजीनगर करिअर अकॅडमी*", from: 8.09, to: 10.15 },
    { text: "घेऊन येतेय, एक *डेडिकेटेड MPSC ग्रुप C*", from: 10.19, to: 12.41 },
    { text: "… एकदम *प्रॉपर व्हिडिओ लेक्चर*,", from: 12.67, to: 15.22, check: true },
    { text: "*लाइव्ह*, *रेकॉर्डेड* लेक्चर.", from: 15.27, to: 16.34 },
    { text: "यामध्ये सगळं भेटणार आहे मित्रांनो तुम्हाला,", from: 16.52, to: 18.43 },
    { text: "*लाइव्ह टेस्ट* भेटणार आहे,", from: 18.63, to: 19.8 },
    { text: "तुम्हाला *योग्य मार्गदर्शन* भेटणार आहे,", from: 19.83, to: 21.35 },
    { text: "*गाइडन्स* भेटणार आहे.", from: 21.37, to: 22.41 },
    { text: "*प्रत्येक सब्जेक्ट*ला टॅकल कसं करायचं,", from: 22.7, to: 24.55 },
    { text: "त्याचं *मायक्रो डिटेलिंग*,", from: 24.58, to: 25.58 },
    { text: "*PYQ* ची … कशी करायची,", from: 25.6, to: 26.64, check: true },
    { text: "आणि कोणत्या *टॉपिकवर जास्त भर* द्यायचा,", from: 26.66, to: 28.34 },
    { text: "हे सगळं सगळं मित्रांनो आम्ही शिकवणार आहोत तुम्हाला", from: 28.56, to: 30.85 },
    { text: "*छत्रपती संभाजीनगर करिअर अकॅडमी* या *ॲपवर*.", from: 30.88, to: 33.22 },
    { text: "मित्रांनो, हे ॲप *लवकरच Play Store वर* लाँच होणार आहे.", from: 33.42, to: 36.2 },
    { text: "यासाठी तुम्ही *प्री-रजिस्ट्रेशन आत्ताच* करू शकता.", from: 36.38, to: 38.55 },
    { text: "मित्रांनो, यामध्ये एकदम *तज्ज्ञ लोक* आहेत,", from: 38.58, to: 40.52 },
    { text: "MPSC चा ज्यांना *प्रदीर्घ काळापासून अनुभव* आहे,", from: 40.79, to: 43.48 },
    { text: "ज्यांनी MPSC चे *खूप सारे exam* दिले आहेत,", from: 43.72, to: 45.8 },
    { text: "*प्री* असू द्या, *मेन्स* असू द्या, ते *क्वालिफाय* केलेले आहेत,", from: 45.82, to: 47.88 },
    { text: "असे *टीचर्स* तुम्हाला शिकवणार आहेत.", from: 48.9, to: 50.75 },
    { text: "मित्रांनो, यासाठी", from: 50.77, to: 51.73 },
    { text: "नक्की तुम्ही *छत्रपती संभाजीनगर करिअर अकॅडमी*", from: 51.96, to: 54.7 },
    { text: "यासाठी *प्री-रजिस्ट्रेशन* करून ठेवा.", from: 54.74, to: 56.63 },
    { text: "कारण प्री-रजिस्ट्रेशन केलं तर तुम्हाला डायरेक्ट", from: 56.88, to: 59.05 },
    { text: "*फिफ्टी परसेंट ऑफ* भेटू शकतो.", from: 59.26, to: 60.82 },
    { text: "हे *50% ऑफ* फक्त *पहिल्या 100 विद्यार्थ्यांसाठी* असणार आहे.", from: 61.03, to: 64.18 },
    { text: "तर *हरी अप*, and do the", from: 64.42, to: 65.86 },
    { text: "*प्री-रजिस्ट्रेशन* ऑफ छत्रपती संभाजीनगर करिअर अकॅडमी.", from: 66.06, to: 69.25 },
  ] as Cap[],
  beats: [
    { kind: "problem", from: 0.0, mode: "split" },
    { kind: "brand", from: 6.0, mode: "split" },
    { kind: "lectures", from: 12.6, mode: "split" },
    { kind: "benefits", from: 16.45, mode: "split" },
    { kind: "strategy", from: 22.65, mode: "split" },
    { kind: "app", from: 28.5, mode: "split" },
    { kind: "launch", from: 33.38, mode: "full" },
    { kind: "prereg", from: 36.33, mode: "split" },
    { kind: "experts", from: 38.55, mode: "split" },
    { kind: "teachers", from: 48.9, mode: "full" },
    { kind: "cta", from: 50.75, mode: "split" },
    { kind: "offer", from: 56.85, mode: "split" },
    { kind: "hurry", from: 64.4, mode: "full" },
  ] as Beat[],
};
