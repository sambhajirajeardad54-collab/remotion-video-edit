# SAM XPLAINS · Indian Polity (M. Laxmikanth) Reel

| | |
|---|---|
| Composition | `IndianPolityReel` (Studio folder "Indian-Polity") |
| Code | `src/scenes/indian-polity/` (timeline + scenes), `src/components/polity/` (reusable kit) |
| Format | 1080×1920, 30 fps, H.264, 55.5 s (1665 frames) |
| Narration | `public/videos/raw-video/2026-11-15_indian-polity-laxmikanth.mp4` (Sam's original, 480×1068; not in Git) |
| Voice | `public/audio/indian-polity/voice.mp3` (level-corrected copy, −16 LUFS, no cuts or speed change) |
| Motion reference | `public/videos/reference-video/2026-11-15_motion-reference-grace-studio57.mp4` (style analysis ONLY, never footage or audio; not in Git) |
| Transcript | `src/data/indianPolity.ts` (lines marked `check` need Sam's confirmation) |
| Images | `public/images/polity/` (see SOURCES.md there) |

## Where the brief's folder names live in this project

| Brief | This project |
|---|---|
| `public/assets/` | `public/images/polity/`, `public/audio/indian-polity/`, `public/videos/raw-video/` |
| `src/components/` | `src/components/polity/` (CircularFaceCamera, MarathiCaptions, SamXplainsOutro, PaperKit) |
| `src/scenes/` | `src/scenes/indian-polity/` (IntroScene, BookReveal, HistoricalTimeline, ConstitutionMaking, SourcesOfConstitution, PreambleScene, UnionTerritory, …) |
| `output/preview.mp4` | `out/PREVIEW-indian-polity-540p-v2.mp4` |
| `output/SamXplains_Indian_Polity_Final.mp4` | `out/final-video/2026-11-15_SamXplains_Indian_Polity_Final_1080x1920.mp4` |

Re-export: `npm run render:final -- IndianPolityReel SamXplains_Indian_Polity_Final 1080x1920`

## Reference decode (motion language reproduced)

Graph-paper desk under soft window light; no hard cuts — whip pans with heavy
motion blur (`SceneShell`); pinned deckle-edged paper cards with red push-pins
(`PinnedCard`); floating cutouts with soft shadows (`Cutout`); black bold sans +
turquoise script/handwriting (`KineticTitle`); giant ghost letters behind
objects; puzzle pieces assembling a word (`PuzzleWord`, used for "14" and
"10"); dotted connector lines (`DottedLine`); brief negative flashes
(`NegativeFlash`); typewriter text (`Typewriter`).

## Scenes (follow the narration)

| Time | Scene | Narration |
|---|---|---|
| 0–2.7 s | Intro | हे आहे Indian Polity चं बुक, M. Laxmikanth |
| 2.7–7.2 s | 800 pages · 7–8 months | जवळपास 800 पेजेस… सात-आठ महिने |
| 7.2–11 s | PDF · only 14 pages | मी अशी एक PDF बनवली… फक्त 14 पेजेस |
| 11–14.3 s | Visual representation · timeline 1773–1947 | प्रॉपर visual representation |
| 14.3–16.1 s | Making of the constitution (26 Nov 1949, 26 Jan 1950) | संविधानाची निर्मिती |
| 16.1–19.3 s | 395 / 22 / 8 · sources (10 countries) | parts, schedules, sources |
| 19.3–24 s | Articles 1–4 · citizenship · FR · FD · DPSP | Union and its territory… DPSP |
| 24–28.4 s | Parliament · judiciary · panchayat raj | parliament कशी वर्क करते… |
| 28.4–33.1 s | Constitutional / non-constitutional bodies | constitutional आणि non-constitutional… |
| 33.1–36.8 s | Cooperative society · all in the PDF | cooperative society… सगळं या PDF मध्ये |
| 36.8–44 s | 7–8 months → 10 days → tests | दहा दिवसात कव्हर… टेस्ट देऊ शकता |
| 44–48.7 s | Comment "PDF" → DM | कमेंटमध्ये PDF असं टाइप करा |
| 48.7–52.8 s | Follow Sam Xplains | चॅनलला फॉलो केलं पाहिजे |
| 52.8–55.5 s | Outro: Learn Smart. Understand Deeply. | — |

`PreambleScene` and `PdfShowcase` are built and reusable but not used here:
the narration does not mention the Preamble.

## Before publishing

- Confirm the transcript lines marked `check` in `src/data/indianPolity.ts`
  (especially 28.4–33.1 s and 36.8–44 s, and the last words of the CTA).
- Confirm that the six infographic pages are from Sam's own PDF.
