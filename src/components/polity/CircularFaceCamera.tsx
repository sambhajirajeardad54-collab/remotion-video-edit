import { Video } from "@remotion/media";
import {
  Freeze,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { assertNotReference } from "../../workflow/media";
import { paper } from "./fonts";

// Sam's ORIGINAL footage in a premium dotted circle (clean circular crop of
// the real video: no fake face, no background removal, uniform scaling so the
// face keeps its natural proportions).
//
// Layers, inside → out:
//   1. circular video mask with a clean white border
//   2. thick teal ring carrying evenly spaced white dots (rotates slowly)
//   3. thin dotted orbit (rotates the other way) with a soft pulsing teal
//      glow, and a yellow swoosh around the lower-right that strokes in.
// Entrance: scales 85% → 100%.
export type SizeKey = { frame: number; diameter: number };

const YELLOW = "#facc15";

export const CircularFaceCamera: React.FC<{
  src: string; // public path of Sam's raw video
  sourceWidth: number;
  sourceHeight: number;
  faceX: number; // face centre in the source (0-1)
  faceY: number;
  headHeight: number; // hair-top to chin, fraction of source height
  centerX: number;
  centerY: number;
  diameter: number; // video circle diameter (px)
  headFill?: number; // head height as a fraction of the video circle
  border?: number; // white border
  ring?: number; // teal ring thickness
  dots?: number; // white dots on the teal ring
  enterDelay?: number;
  freezeFrom?: number; // hold this frame from here on (e.g. before an end card)
}> = ({
  src,
  sourceWidth,
  sourceHeight,
  faceX,
  faceY,
  headHeight,
  centerX,
  centerY,
  diameter: d,
  headFill = 0.62,
  border = 8,
  ring = 24,
  dots = 56,
  enterDelay = 0,
  freezeFrom,
}) => {
  assertNotReference(src, "CircularFaceCamera");
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Uniform zoom: the head fills `headFill` of the circle, never less than
  // needed to cover the whole circle.
  const scale = Math.max(
    (d * headFill) / (headHeight * sourceHeight),
    d / sourceWidth,
    d / sourceHeight,
  );
  const boxW = sourceWidth * scale;
  const boxH = sourceHeight * scale;
  const left = Math.min(0, Math.max(d - boxW, d / 2 - faceX * boxW));
  const top = Math.min(0, Math.max(d - boxH, d * 0.5 - faceY * boxH));

  const enter = spring({ frame: frame - enterDelay, fps, config: { damping: 18, mass: 0.9 } });
  const grow = 0.85 + 0.15 * enter;

  // Geometry of the rings (radii from the centre).
  const rVideo = d / 2;
  const rBorder = rVideo + border;
  const rRing = rBorder + ring / 2; // centre line of the teal ring
  const rOrbit = rBorder + ring + 16;
  const rSwoosh = rOrbit + 12;
  const size = (rSwoosh + 14) * 2;
  const c = size / 2;

  const spin = (frame * 0.6) % 360; // one turn per 20 s
  const counter = -(frame * 0.4) % 360; // opposite direction, 30 s per turn
  const pulse = 0.5 + 0.5 * Math.sin(frame / 18);
  const swoosh = interpolate(frame - enterDelay, [10, 38], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Swoosh arc: lower-right quarter, from -15° (right) to 105° (bottom).
  const arc = (r: number, a0: number, a1: number) => {
    const p = (a: number) => [c + r * Math.cos((a * Math.PI) / 180), c + r * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1}`;
  };

  const video = (
    <Video
      name="Face cam (Sam's original footage)"
      src={staticFile(src)}
      muted
      objectFit="cover"
      style={{ width: "100%", height: "100%" }}
    />
  );

  return (
    <div
      style={{
        position: "absolute",
        left: centerX - c,
        top: centerY - c,
        width: size,
        height: size,
        scale: `${grow}`,
        opacity: Math.min(1, enter * 1.6),
      }}
    >
      {/* Soft teal glow (pulses subtly). */}
      <div
        style={{
          position: "absolute",
          left: c - rOrbit,
          top: c - rOrbit,
          width: rOrbit * 2,
          height: rOrbit * 2,
          borderRadius: "50%",
          boxShadow: `0 0 ${40 + 22 * pulse}px ${6 + 6 * pulse}px rgba(25,211,197,${0.28 + 0.14 * pulse}), 0 26px 60px rgba(0,0,0,0.30)`,
        }}
      />

      {/* Outer layer: thin dotted orbit (counter-rotating) + yellow swoosh. */}
      <svg width={size} height={size} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`rotate(${counter} ${c} ${c})`}>
          <circle
            cx={c}
            cy={c}
            r={rOrbit}
            fill="none"
            stroke={paper.teal}
            strokeWidth={3}
            strokeDasharray="1 11"
            strokeLinecap="round"
            opacity={0.9}
          />
          {/* Three yellow beads ride the orbit so its counter-rotation shows. */}
          {[0, 120, 240].map((deg) => (
            <circle
              key={deg}
              cx={c + rOrbit * Math.cos((deg * Math.PI) / 180)}
              cy={c + rOrbit * Math.sin((deg * Math.PI) / 180)}
              r={5}
              fill={YELLOW}
            />
          ))}
        </g>
        <path
          d={arc(rSwoosh, -15, 105)}
          fill="none"
          stroke={YELLOW}
          strokeWidth={9}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - swoosh}
          style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.25))" }}
        />
        <path
          d={arc(rSwoosh + 9, 5, 70)}
          fill="none"
          stroke={YELLOW}
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.75}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - swoosh}
        />
      </svg>

      {/* Middle layer: thick teal ring with evenly spaced white dots. */}
      <svg width={size} height={size} style={{ position: "absolute", inset: 0 }}>
        <circle cx={c} cy={c} r={rRing} fill="none" stroke={paper.tealDeep} strokeWidth={ring} />
        <g transform={`rotate(${spin} ${c} ${c})`}>
          {Array.from({ length: dots }, (_, i) => {
            const a = (i / dots) * Math.PI * 2;
            // Every 14th dot is yellow: four markers make the rotation visible
            // while all dots keep the same size and spacing.
            return (
              <circle
                key={i}
                cx={c + rRing * Math.cos(a)}
                cy={c + rRing * Math.sin(a)}
                r={3.6}
                fill={i % 14 === 0 ? YELLOW : "#ffffff"}
              />
            );
          })}
        </g>
      </svg>

      {/* Inner layer: white border + perfect circular video mask. */}
      <div
        style={{
          position: "absolute",
          left: c - rBorder,
          top: c - rBorder,
          width: rBorder * 2,
          height: rBorder * 2,
          borderRadius: "50%",
          backgroundColor: "#ffffff",
          padding: border,
          boxSizing: "border-box",
          boxShadow: "0 6px 18px rgba(0,0,0,0.25)",
        }}
      >
        <div
          style={{
            position: "relative",
            width: d,
            height: d,
            borderRadius: "50%",
            overflow: "hidden",
            clipPath: "circle(50% at 50% 50%)",
            backgroundColor: "#222",
          }}
        >
          <div style={{ position: "absolute", left, top, width: boxW, height: boxH }}>
            {freezeFrom !== undefined && frame >= freezeFrom ? (
              <Freeze frame={freezeFrom - 1}>{video}</Freeze>
            ) : (
              video
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Same component under the name used in the design brief.
export const DottedFaceCamera = CircularFaceCamera;
