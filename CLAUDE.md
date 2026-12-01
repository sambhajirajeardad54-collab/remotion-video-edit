# Project instructions (Sam Xplains / CSN Academy)

## CSN Academy videos — ALWAYS use the house style

Whenever Sam sends a raw talking-head video for **CSN Academy / CSN Career
Academy**, build it in the same style as `src/csn/CsnExplainer05.tsx`
(Poona Sarvajanik Sabha) and `src/csn/CsnExplainer04.tsx`. Copy that file as
the starting point; data lives in a `src/csn/dataNN.ts` + EDL JSON.

Style (from the reference analysis, approved by Sam):
- Paper-grid canvas (`PaperCanvas`), grain (`Grain`), top furniture bar
  ("CSN ACADEMY" + index number).
- Sam's **whole face** always visible: full-screen mode or a large rounded
  card in the lower half (split mode). **Never a circle face-cam.**
- Colour grade on the face footage (warm skin, gentle contrast/clarity, no
  skin smoothing), subtle vignette; alternate cuts punch in ~1.07×.
- Graphics area above the face: condensed (Big), wide-tracked (Wide),
  italic Didone and Marathi (Mukta) type; navy / saffron / deep-red palette.
- Concepts appear as 3D motion graphics **in sync with the spoken word**
  (Card3D, Book3D, calendars, checklists, bridges/arrows, 3D "?").
- **Pop images** whenever useful: white-bordered prints with tape and a
  spring/overshoot pop-in, floating (use Sam's own images first; credit any
  CC images; never another institute's branded material).
- Transitions: blur-in / blur-zoom-out per beat, white flash on mode change.
- Word-by-word Marathi captions at the bottom, keywords in saffron.
- Audio: Sam's voice cut by the EDL and enhanced to −16 LUFS, ducked
  background music, light SFX (whoosh, swipe, pin-tap, tick, impact).
- Outro: CSN logo coin + "FOLLOW & SUBSCRIBE / CSN CAREER ACADEMY".
- Logo: `public/images/csn/csn-career-academy-logo.jpg`.

## Workflow rules (Sam's standing instructions)
- Speech first: cut only real stumbles/restarts and long pauses; never drop
  meaningful sentences. Cross-check with two transcripts (Whisper large-v3 +
  Marathi fine-tune); never invent words — mark unclear ones "…" and ask.
- Never invent historical facts, dates or sources; only show what Sam says.
- Never use reference-video audio as the voiceover.
- Render a 540p preview first; full render only after Sam approves.
- Do not push to GitHub or merge without Sam's explicit approval.
- Keep raw/reference/exported videos out of git.
