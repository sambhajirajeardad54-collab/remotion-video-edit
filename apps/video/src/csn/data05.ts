import type { Edl } from "../series/edl";
import edl from "../series/episodes/csn05.edl.json";
import type { Beat, Cap } from "./data";
import type { ExplainerData } from "./explainerKit";

// CSN Academy explainer 07 — live + recorded GS batch for nursing students.
// Raw: 2026-12-05_explainer-07.
// Transcript: Whisper large-v3 + Marathi fine-tune (whisper-large-v2-marathi),
// reconstructed by meaning. "…" = not heard reliably (never guessed).
// check: true = please confirm. Times are SOURCE seconds.
export const CSN05: ExplainerData = {
  rawVideo: "videos/raw-video/2026-12-05_explainer-07.mp4",
  voice: "audio/csn-05/voice-edited.mp3",
  edl: edl as Edl,
  source: { width: 1072, height: 1920, faceX: 0.45, faceY: 0.48 },
  captions: [
    { text: "नमस्कार मित्रांनो, *CSN करिअर अकॅडमी* तुमच्यासाठी", from: 0.0, to: 2.24, check: true },
    { text: "स्पेशली *नर्सिंगच्या विद्यार्थ्यांसाठी* घेऊन येतेय", from: 2.57, to: 4.35 },
    { text: "*लाईव्ह* आणि *रेकॉर्डेड बॅच*,", from: 4.35, to: 6.15 },
    { text: "… *GS च्या आधारावर*.", from: 6.15, to: 7.75, check: true },
    { text: "मित्रांनो, *दोन महिन्यात* तुम्ही किती वाचणार?", from: 7.75, to: 9.45, check: true },
    { text: "आणि ते वाचलेलं *रिवाइज* करून त्यावर तुम्हाला *टेस्ट सिरीज* द्यायची आहे.", from: 9.6, to: 12.45 },
    { text: "तर मित्रांनो, *घाबरू नका*.", from: 12.45, to: 13.85 },
    { text: "यासाठी *CSN करिअर अकॅडमी* घेऊन येतेय", from: 13.85, to: 16.0 },
    { text: "तुमच्यासाठी *GS चा प्रॉपर वेल-स्ट्रक्चर्ड फॉरमॅट*.", from: 16.0, to: 19.25 },
    { text: "यामध्ये *इम्पॉर्टंट टॉपिक* दिलेले,", from: 19.46, to: 21.0 },
    { text: "*PYQ चं मायक्रो ॲनालिसिस* दिलेलं,", from: 21.0, to: 22.65 },
    { text: "आणि *प्रॉपर टेस्ट सिरीज* फ्रेम केलेली आहे.", from: 22.65, to: 24.3, check: true },
    { text: "या *प्रॉपर स्ट्रॅटेजी* यूज करून तुम्ही *प्रिलिम्स* इझीली *क्रॅक* करू शकता.", from: 24.5, to: 28.2 },
    { text: "तर *धन्यवाद* मित्रांनो.", from: 28.3, to: 29.45 },
    { text: "आणि तुम्हाला *CSN Career Academy* ची यूट्यूब लिंक पाहिजे असेल तर", from: 29.45, to: 32.7 },
    { text: "कमेंटमध्ये *“लिंक”* असं टाइप करा,", from: 32.7, to: 34.25 },
    { text: "आणि ही लिंक तुमच्या *DM मध्ये* … जाईल.", from: 34.25, to: 35.55, check: true },
  ] as Cap[],
  beats: [
    { kind: "hello", from: 0.0, mode: "split" },
    { kind: "nursing", from: 2.57, mode: "split" },
    { kind: "months", from: 7.75, mode: "full" },
    { kind: "revise", from: 9.6, mode: "split" },
    { kind: "dont", from: 12.45, mode: "full" },
    { kind: "brand", from: 13.85, mode: "split" },
    { kind: "includes", from: 19.46, mode: "split" },
    { kind: "crack", from: 24.5, mode: "split" },
    { kind: "thanks", from: 28.3, mode: "full" },
    { kind: "cta", from: 29.45, mode: "split" },
  ] as Beat[],
};
