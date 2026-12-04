import type { Edl } from "../series/edl";
import edl from "../series/episodes/csn04.edl.json";
import type { Beat, Cap } from "./data";

// CSN Academy — "Nursing cut-off" explainer (raw: 2026-12-04_explainer-06).
// Transcript: Whisper large-v3 + Marathi fine-tune, reconstructed by meaning.
// "…" = a word that could not be heard reliably (never guessed).
// check: true = please confirm the wording. Times are SOURCE seconds.
export const CSN04 = {
  rawVideo: "videos/raw-video/2026-12-04_explainer-06.mp4",
  voice: "audio/csn-04/voice-edited.mp3",
  edl: edl as Edl,
  source: { width: 720, height: 1280, faceX: 0.48, faceY: 0.52 },
  // Numbers shown on screen — only what Sam says.
  formsLabel: "17 लाख",
  rivalsLabel: "50 हजार",
  minLabel: "25 – …",
  minBandTop: 30,
  captions: [
    { text: "मित्रांनो, *नर्सिंग संवर्गाचा* जो *कट-ऑफ* आहे,", from: 0.1, to: 1.95 },
    { text: "तो *वेगळा लागणार* आहे.", from: 1.98, to: 2.9 },
    { text: "तुमचं *कॉम्पिटिशन* हे जे *17 लाख फॉर्म* आले,", from: 3.02, to: 5.05 },
    { text: "त्यांच्यासोबत *नाही*.", from: 5.08, to: 5.8 },
    { text: "तुमचं कॉम्पिटिशन *फक्त पन्नास हजार*", from: 5.82, to: 8.7, check: true },
    { text: "*विद्यार्थ्यांसोबत* आहे.", from: 8.74, to: 9.5 },
    { text: "मित्रांनो, आपला कट-ऑफ *मॅक्सिमम 30 ते 35*", from: 9.52, to: 12.4 },
    { text: "च्या आसपास राहणार आहे,", from: 12.5, to: 13.35 },
    { text: "आणि *कमीत कमी 25 ते …*", from: 13.4, to: 15.9, check: true },
    { text: "यामध्ये तुमचा *कट-ऑफ* लागणार आहे.", from: 15.94, to: 17.3 },
    { text: "मित्रांनो, *घाबरून जाऊ नका*.", from: 17.36, to: 18.95 },
    { text: "आणि ही *योग्य स्ट्रॅटेजी*,", from: 19.0, to: 20.85, check: true },
    { text: "जे *25, 30, 35 मार्क* …", from: 20.88, to: 23.25, check: true },
    { text: "… *CSN Career Academy* …", from: 23.3, to: 25.4, check: true },
    { text: "एकदम *रेकॉर्डेड व्हिडिओ* …", from: 25.5, to: 26.6, check: true },
    { text: "*YouTube चॅनलवर* व्हिडिओ *अपलोड* आहे,", from: 26.62, to: 28.85, check: true },
    { text: "त्यात *PYQ चं मायक्रो ॲनालिसिस* करून,", from: 28.9, to: 30.6 },
    { text: "*इम्पॉर्टंट टॉपिक* कोणते, हे आम्ही सांगितलं आहे.", from: 30.72, to: 33.0, check: true },
    { text: "आणि अशाच *दर्जेदार व्हिडिओसाठी*", from: 33.05, to: 35.45 },
    { text: "तुम्ही खाली *कमेंटमध्ये “LINK”* टाइप करा,", from: 35.54, to: 37.5 },
    { text: "*YouTube ची लिंक* डायरेक्ट तुमच्या *DM मध्ये* …", from: 37.58, to: 41.0, check: true },
  ] as Cap[],
  beats: [
    { kind: "hook", from: 0.1, mode: "split" },
    { kind: "compete", from: 3.02, mode: "split" },
    { kind: "cutoff", from: 9.52, mode: "split" },
    { kind: "relax", from: 17.36, mode: "full" },
    { kind: "strategy", from: 19.0, mode: "split" },
    { kind: "csn", from: 23.3, mode: "split" },
    { kind: "youtube", from: 26.62, mode: "split" },
    { kind: "comment", from: 33.05, mode: "split" },
  ] as Beat[],
};
