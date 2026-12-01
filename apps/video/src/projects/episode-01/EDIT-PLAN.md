# SAM XPLAINS · Episode 01 — editing plan and cut report

| | |
|---|---|
| Composition | `Episode01` (Studio folder "Series") |
| Raw source | `public/videos/raw-video/2026-11-19_episode-01-constitution.mp4` (73.2 s, 576×1280; never modified, not in Git) |
| Reference | `public/videos/reference-video/2026-11-19_reference-minimal-explainer.mp4` (style only; never footage or audio) |
| Edited voice | `public/audio/episode-01/voice-edited.mp3` (from `scripts/workflow/edit-voice.py`) |
| EDL | `src/series/episodes/ep01.edl.json` (drives BOTH picture and voice) |
| Episode data | `src/series/episodes/ep01.ts` (captions + beats, in source seconds) |
| Final | `out/final-video/2026-11-19_SamXplains_Episode01_1080x1920.mp4` |

## 1. Analysis

**Reference (style only):** off-white canvas, charcoal type, words appearing one
by one with bold emphasis, black circular icon nodes joined by thin lines,
soft-shadow white cards, UI mockups, gentle blur/scale transitions.

**Raw:** single take, Sam to camera, good exposure (luma p1–p99 13–209, no
clipping), near-neutral white balance, skin slightly warm. Loudness −21.9 LUFS.

## 2. Stumbles / retakes — result

Two independent transcriptions (Whisper large-v3 and a Marathi fine-tune) plus
an energy map were checked for restarts, repeats and broken sentences.

| Time | Suspect | Verdict |
|---|---|---|
| 66.9–68.3 s | 1.4 s of speech skipped by Whisper | **Not a stumble**: "हे जर तुम्हाला आवडलं असेल, तर" — kept |
| 27.6–29.1 s | "…एवढा मोठा देश, एवढ्या मोठ्या देशाची" | **Not a stumble**: "मित्रांनो, एवढा मोठा देश…" (rhetorical) — kept |
| 44.4 s | "सगळं सगळं" | Deliberate emphasis — kept |

**No genuine stumbles, retakes or broken sentences were found, so no words
were cut.** (Rule: if a correction cannot be reconstructed confidently, keep the
original.)

## 3. Cuts made (silence only)

| Removed | Why |
|---|---|
| 0.00–1.12 s | dead air before the first word |
| middle of 11 pauses ≥ 0.43 s at 8.6, 16.0, 25.1, 27.4, 34.1, 42.0, 46.1, 53.3, 59.4, 65.3, 66.1 s | each shortened to 0.28 s for pace (breath kept) |
| after 70.35 s | 2.9 s of silence at the end |

73.2 s raw → 67.07 s narration (12 kept segments). Every join is inside a
pause, with 15 ms fades; on screen each jump cut alternates a subtle 8 %
punch-in so it reads as intentional.

## 4. Audio enhancement

High-pass 75 Hz · FFT noise reduction · −2 dB @ 250 Hz (mud) · +2 dB @ 3.5 kHz
(presence) · −2 dB @ 7 kHz (soft de-ess) · 3:1 compression · two-pass loudnorm
−16 LUFS / −1.5 dBTP. Music: the project's original underscore, ducked under
the voice. SFX: original synthesized whoosh / tick / impact / swipe on visual
events.

## 5. Colour grade (non-destructive, on the real footage)

contrast 1.07 · saturation 1.05 · brightness 1.02 · red −1.5 % / blue +2.5 %
(keeps skin natural, not orange) · soft vignette. No smoothing or sharpening.

## 6. Structure (edited timeline)

Intro 2.5 s (SAM XPLAINS · Presents · EP 01 · 01/100) → 12 narration beats →
outro 3.5 s (EPISODE 01 COMPLETE · Follow for Episode 02). Total 73.07 s.

| Beat (source s) | Graphic |
|---|---|
| 1.1 motto | Ambedkar illustration + "शिका / संघटित व्हा / संघर्ष करा" |
| 6.3 constitution | Constitution illustration + "मूलमंत्राचा गाभा → आपलं संविधान" |
| 9.1 values | स्वाभिमानाने · अभिमानाने · पाठ ताठ करून |
| 13.6 people | citizens illustration + जनसामान्यांपर्यंत · तळागाळातील लोकांपर्यंत |
| 20.9 series | 100-dot grid filling to 100, EP 01 highlighted |
| 25.4 Mother of Democracy | Parliament illustration + title card |
| 27.7 framework | hub: Complex Democracy → पंचायत राज · संसद · न्यायपालिका (light up on the words) |
| 39.0 rights | Fundamental Rights · Fundamental Duties · DPSP · "सगळं या सिरीजमध्ये" |
| 46.4 assembly | Constituent Assembly illustration + "संविधान सभेची निर्मिती" |
| 49.6 exam | MPSC गट-क पूर्व परीक्षा · 24 जानेवारी · Polity ≈ 15/15 |
| 61.1 follow | profile card, Follow → Following |
| 65.6 share | share sheet: 2 friends, send |

All illustrations are AI images supplied by Sam and carry a visible
"प्रतीकात्मक चित्र · AI" tag (never presented as photos or archive material).
Not used: the four collage images (duplicates, and some contain garbled or
inaccurate text).

## 7. For Sam to confirm before publishing

- Caption lines marked `check: true` in `ep01.ts` (13.6–22 s, 22.4 s
  "घेऊन येतोय", 37.4 s, 42.5 s "मूलभूत कर्तव्ये", 66.5 s).
- Exam date "24 जानेवारी" and "Polity ≈ 15 marks" are shown as you said them.

## 8. Making episode N (reuse)

1. Put the raw recording in `public/videos/raw-video/`, transcribe, write
   `src/series/episodes/epNN.edl.json` (kept ranges) and `epNN.ts`
   (number, title, captions, beats).
2. `python3 scripts/workflow/edit-voice.py <raw> <edl> public/audio/episode-NN/voice-edited.mp3`
3. Register `<Episode ep={EPNN} />` in `Root.tsx`; intro, episode number,
   outro, layout, colours and audio chain come from `src/series/` unchanged.
