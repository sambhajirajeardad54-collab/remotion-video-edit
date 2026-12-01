# SAM XPLAINS · MPSC इतिहास — 16:9 documentary

Project record for the documentary edit of Sam's MPSC गट-क history video.

| | |
|---|---|
| Composition | `MpscHistoryDocumentary` (Studio folder "MPSC History") |
| Code | `src/scenes/mpsc-documentary/MpscDocumentaryVideo.tsx` |
| Format | 1920×1080, 30 fps, H.264 + AAC 320k, 43.0 s (1290 frames) |
| Recording | `public/videos/mpsc-history/source.mp4` (Sam's original; same as `public/videos/raw-video/2026-11-12_mpsc-group-c-history.mp4`) |
| Voice | `public/audio/mpsc-history/voice.mp3` (level-corrected copy of the original voice, never edited) |
| Face cam | `public/videos/mpsc-history/presenter-cutout.webm` (generated, not in Git), falls back to the original footage |
| Transcript | `src/data/mpscHistory.ts` (Whisper + Sam's corrections of 2026-11-15) |
| Images | `public/images/history/credits.json` (approved 2026-11-15) |
| Maps | `public/maps/SOURCES.md` (DataMeet, approved 2026-11-15) |

## Final export

- Approved by Sam on 2026-11-15 ("export now").
- File: `out/final-video/2026-11-15_mpsc-history-documentary_1920x1080.mp4`
  (101.3 MB, kept out of Git).
- SHA-256: `3f085395ba90e96d81dd086383bf14887fea5a4108294347db81bb3cfdc5a593`
- Checks: full decode OK, no black frames, −16.6 LUFS, peak −1.3 dBFS,
  voice offset vs. original 0.0 ms.
- Re-create: `npm run render:final -- MpscHistoryDocumentary mpsc-history-documentary 1920x1080`
  (the script refuses to overwrite an existing file).

## Content status

- Every on-screen statement comes from Sam's own words in the recording.
- Verified visuals: Jagannath Shankarshet (ILN 1863), Dadoba Pandurang
  (ILN 1882), Imperial Gazetteer map 1909, present-day India / Maharashtra
  (DataMeet). Showing Shankarshet and Dadoba as examples of समाजसुधारक is an
  editorial choice; the recording does not name them.
- Placeholder still on screen: book cover (4.8–12.6 s), tagged "प्लेसहोल्डर".
- Subtitle lines use the approved transcript timings; the timing of single
  words within a line is estimated (not forced-aligned).
- Map boundaries could not be checked against the Survey of India website
  from the build environment; compare with SOI's official political map
  before publishing.

## Scenes

| Time | Scene | Spoken content |
|---|---|---|
| 0–4.8 s | A · Title, 12–13 प्रश्न | "MPSC ग्रुप C… 12 ते 13 क्वेश्चन असतात" |
| 4.8–12.6 s | B · एकाच पुस्तकातून | old State Board book, not online, no Telegram link |
| 12.6–15.6 s | C · Book page (Sam's footage) | comment "PDF" |
| 15.6–18 s | D · PDF in DM | "DM मध्ये पाठवून देतो" |
| 18–24.4 s | E · Syllabus (images + maps) | समाजसुधारक, ब्रिटिशकालीन भारत, महाराष्ट्रातील चळवळी |
| 24.4–29.8 s | F · Follow for PDF | follow Sam Xplains |
| 29.8–35.5 s | G · High scoring | इतिहास हाय स्कोरिंग |
| 35.5–43 s | H · Outro | कशी वाटते? / फॉलो करायला विसरू नका |
