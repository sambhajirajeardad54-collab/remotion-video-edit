// Edit decision list helpers. An EDL is the list of SOURCE frame ranges kept,
// in order. Captions and graphics are written in source seconds and mapped
// to the edited timeline here, so they always stay on the spoken words.
export type Edl = { fps: number; keep: number[][]; keptFrames: number };

export type Segment = { srcStart: number; srcEnd: number; outStart: number };

export const segmentsOf = (edl: Edl): Segment[] => {
  let out = 0;
  return edl.keep.map(([a, b]) => {
    const s = { srcStart: a, srcEnd: b, outStart: out };
    out += b - a;
    return s;
  });
};

// Source seconds → edited-timeline frame (relative to the content start).
// A time inside a removed gap snaps to the start of the next kept segment.
export const srcToOut = (edl: Edl, sec: number): number => {
  const f = Math.round(sec * edl.fps);
  for (const s of segmentsOf(edl)) {
    if (f < s.srcStart) return s.outStart;
    if (f <= s.srcEnd) return s.outStart + (f - s.srcStart);
  }
  return edl.keptFrames;
};
