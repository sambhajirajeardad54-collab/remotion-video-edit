import type { Edl } from "../edl";
import edl from "./ep01.edl.json";

// EPISODE 01 — the series announcement: Ambedkar's motto → the Constitution →
// a 100-episode series → what it covers → MPSC Group C prelims → follow/share.
//
// TRANSCRIPT: Whisper large-v3 + Marathi fine-tune cross-check, reconstructed
// by meaning. Lines with `check` need Sam's confirmation before publishing.
// All times are SOURCE seconds in the raw recording (mapped through the EDL).
export type Cap = { text: string; from: number; to: number; check?: boolean };

export type Beat =
  | { kind: "motto"; from: number; image: string }
  | { kind: "constitution"; from: number; image: string }
  | { kind: "values"; from: number; image: string }
  | { kind: "people"; from: number; image: string }
  | { kind: "series100"; from: number }
  | { kind: "motherOfDemocracy"; from: number; image: string }
  | { kind: "framework"; from: number; image?: string; at: { panchayat: number; parliament: number; judiciary: number } }
  | { kind: "rights"; from: number; at: number[] }
  | { kind: "assembly"; from: number; image: string }
  | { kind: "exam"; from: number; marksAt: number }
  | { kind: "follow"; from: number }
  | { kind: "share"; from: number };

export const EP01 = {
  number: 1,
  title: "भारतीय संविधान",
  subtitle: "100 भागांची सिरीज",
  rawVideo: "videos/raw-video/2026-11-19_episode-01-constitution.mp4",
  voice: "audio/episode-01/voice-edited.mp3",
  edl: edl as Edl,
  // Measured from the footage (576×1280): face centre, for card framing.
  source: { width: 576, height: 1280, faceX: 0.5, faceY: 0.27 },
  captions: [
    { text: "*शिका*, *संघटित व्हा* आणि *संघर्ष करा*", from: 1.26, to: 3.2 },
    { text: "मित्रांनो, हा *मूलमंत्र* डॉ. बाबासाहेब आंबेडकरांनी आपल्याला दिला,", from: 3.2, to: 6.3 },
    { text: "पण या मूलमंत्राचा खरा गाभा म्हणजे *आपलं संविधान*.", from: 6.3, to: 8.6 },
    { text: "मित्रांनो, ते संविधान जे आपल्याला", from: 9.06, to: 10.36 },
    { text: "*स्वाभिमानाने*, *अभिमानाने*", from: 10.36, to: 11.74 },
    { text: "आणि पाठ ताठ करून *जगायला शिकवते*.", from: 11.74, to: 13.42 },
    { text: "ते संविधान आज *जनसामान्यांपर्यंत* पोहोचावं,", from: 13.6, to: 16.02, check: true },
    { text: "समाजातील *तळागाळातील लोकांपर्यंत*", from: 16.55, to: 18.3, check: true },
    { text: "याचा *awareness* जावा, आणि तेही *स्वाभिमानाने* जगायला लागतील,", from: 18.3, to: 20.9, check: true },
    { text: "मित्रांनो, त्या अनुषंगाने", from: 20.9, to: 22.05 },
    { text: "या संविधानावर पूर्ण *100 एपिसोडची* सिरीज घेऊन येतोय.", from: 22.36, to: 25.07, check: true },
    { text: "मित्रांनो, आपल्या भारताला *Mother of Democracy* म्हणतात.", from: 25.5, to: 27.43 },
    { text: "मित्रांनो, एवढा मोठा देश,", from: 27.86, to: 29.4 },
    { text: "एवढ्या मोठ्या देशाची ही *complex democracy* कशी work करते,", from: 29.4, to: 32.55 },
    { text: "त्याचं *administrative framework* काय आहे,", from: 32.55, to: 34.1 },
    { text: "याची *पंचायत राज* सिस्टीम कशी work करते,", from: 34.59, to: 36.1 },
    { text: "याची *parliament* कशी work करते,", from: 36.1, to: 37.4 },
    { text: "याची *judiciary* कशी work करते,", from: 37.4, to: 38.72, check: true },
    { text: "मित्रांनो, या संविधानात दिलेले आपले", from: 39.06, to: 40.2 },
    { text: "*fundamental rights*, *fundamental duties*,", from: 40.2, to: 42.01 },
    { text: "त्याचबरोबर *DPSP*, मूलभूत कर्तव्ये,", from: 42.51, to: 44.4, check: true },
    { text: "ते सगळं सगळं आपण या *सिरीजमध्ये* बघणार.", from: 44.4, to: 46.11 },
    { text: "*संविधान सभेची निर्मिती* कशी झाली,", from: 46.55, to: 47.95 },
    { text: "यापासून सगळं बघणार आहोत.", from: 47.95, to: 49.27 },
    { text: "मित्रांनो, ही सिरीज तुमच्या *MPSC गट-क*", from: 49.67, to: 51.85 },
    { text: "जी upcoming *24 जानेवारीला* पूर्व परीक्षा,", from: 51.85, to: 54.46 },
    { text: "त्या अनुषंगाने खूप *important* राहणार आहे.", from: 54.46, to: 56.3 },
    { text: "*Polity* चे जवळपास *15 मार्क्स* असतात,", from: 56.3, to: 58.0 },
    { text: "*15 पैकी 15* ही तुमचे solve होतील या सिरीजमधून.", from: 58.0, to: 61.1 },
    { text: "तर मित्रांनो, अशाच *दर्जेदार content* साठी", from: 61.1, to: 63.4 },
    { text: "*Sam Xplains* चॅनलला *follow* करायला विसरू नका.", from: 63.4, to: 65.27 },
    { text: "आणि हां,", from: 65.71, to: 66.09 },
    { text: "हे जर तुम्हाला आवडलं असेल, तर", from: 66.52, to: 68.3, check: true },
    { text: "हा व्हिडिओ तुमच्या *दोन मित्रांना* पाठवायला विसरू नका.", from: 68.3, to: 70.1 },
  ] as Cap[],
  beats: [
    { kind: "motto", from: 1.12, image: "images/episode-01/ambedkar-writing.jpg" },
    { kind: "constitution", from: 6.3, image: "images/episode-01/constitution-parliament-vertical.jpg" },
    { kind: "values", from: 9.06, image: "images/episode-01/preamble-page.jpg" },
    { kind: "people", from: 13.6, image: "images/episode-01/citizens-parliament.jpg" },
    { kind: "series100", from: 20.9 },
    { kind: "motherOfDemocracy", from: 25.36, image: "images/episode-01/constitution-parliament-vertical.jpg" },
    { kind: "framework", from: 27.72, image: "images/episode-01/supreme-court.jpg", at: { panchayat: 34.69, parliament: 36.33, judiciary: 37.57 } },
    { kind: "rights", from: 38.95, at: [40.24, 40.96, 42.75, 43.19] },
    { kind: "assembly", from: 46.41, image: "images/episode-01/constituent-assembly.jpg" },
    { kind: "exam", from: 49.55, marksAt: 56.78 },
    { kind: "follow", from: 61.1 },
    { kind: "share", from: 65.57 },
  ] as Beat[],
};
