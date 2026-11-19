#!/usr/bin/env python3
"""Cut and enhance YOUR voice from an edit decision list (EDL).

Usage:
  python3 scripts/workflow/edit-voice.py <raw-video> <edl.json> <out.mp3>

- Keeps only the EDL's source-frame ranges, in order (same list the Remotion
  composition uses for the picture, so sound and picture stay in sync).
- 15 ms fades at every join (no clicks); joins sit inside pauses.
- Enhancement: high-pass 75 Hz, gentle FFT noise reduction, de-mud EQ
  (-2 dB @ 250 Hz), presence (+2 dB @ 3.5 kHz), soft de-ess (-2 dB @ 7 kHz),
  3:1 compression, then two-pass loudnorm to -16 LUFS / -1.5 dBTP.
- The raw file is never modified. Reference videos are refused.
"""
import json
import subprocess
import sys

raw, edl_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
if "reference-video" in raw:
    sys.exit("Refusing: a reference video is never used as the voice.")
edl = json.load(open(edl_path))
fps = edl["fps"]

parts = []
for i, (a, b) in enumerate(edl["keep"]):
    s, e = a / fps, b / fps
    d = e - s
    parts.append(
        f"[0:a]atrim=start={s:.4f}:end={e:.4f},asetpts=PTS-STARTPTS,"
        f"afade=t=in:d=0.015,afade=t=out:st={max(0, d - 0.015):.4f}:d=0.015[s{i}]"
    )
concat = "".join(f"[s{i}]" for i in range(len(edl["keep"])))
chain = (
    "highpass=f=75,afftdn=nr=10:nf=-40,"
    "equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3500:t=q:w=1.0:g=2,"
    "equalizer=f=7000:t=q:w=2:g=-2,"
    "acompressor=threshold=-20dB:ratio=3:attack=8:release=160:makeup=2"
)
graph = ";".join(parts) + f";{concat}concat=n={len(edl['keep'])}:v=0:a=1,{chain}"

# Pass 1: measure loudness of the enhanced, cut voice.
m = subprocess.run(
    ["ffmpeg", "-hide_banner", "-i", raw, "-filter_complex",
     graph + ",loudnorm=I=-16:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"],
    capture_output=True, text=True,
).stderr
j = json.loads(m[m.rindex("{"): m.rindex("}") + 1])
ln = (
    f"loudnorm=I=-16:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
    f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
)
subprocess.run(
    ["ffmpeg", "-v", "error", "-y", "-i", raw, "-filter_complex", graph + "," + ln,
     "-ar", "48000", "-ac", "2", "-b:a", "256k", out],
    check=True,
)
kept = sum(b - a for a, b in edl["keep"]) / fps
print(f"Voice written to {out} ({kept:.2f} s kept from {len(edl['keep'])} segments)")
