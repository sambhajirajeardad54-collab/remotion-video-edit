import { Video } from "@remotion/media";
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { assertNotReference } from "../../workflow/media";

// Sam's ORIGINAL footage in a perfect circle (no fake face, no background
// removal: a clean circular crop). Thin white border + soft shadow.
// `sizeKeys` animates the diameter so the face cam can shrink while a big
// graphic is on screen and grow again afterwards.
export type SizeKey = { frame: number; diameter: number };

export const CircularFaceCamera: React.FC<{
  src: string; // public path of Sam's raw video
  sourceWidth: number;
  sourceHeight: number;
  faceX: number; // face centre in the source (0-1)
  faceY: number;
  headHeight: number; // hair-top to chin, fraction of source height
  centerX: number;
  centerY: number;
  sizeKeys: SizeKey[];
  headFill?: number; // head height as a fraction of the circle diameter
  border?: number;
  enterDelay?: number;
}> = ({
  src,
  sourceWidth,
  sourceHeight,
  faceX,
  faceY,
  headHeight,
  centerX,
  centerY,
  sizeKeys,
  headFill = 0.62,
  border = 6,
  enterDelay = 0,
}) => {
  assertNotReference(src, "CircularFaceCamera");
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const d = interpolate(
    frame,
    sizeKeys.map((k) => k.frame),
    sizeKeys.map((k) => k.diameter),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // Zoom so the head fills `headFill` of the circle, but never less than
  // needed to cover the whole circle (no empty edges).
  const scale = Math.max(
    (d * headFill) / (headHeight * sourceHeight),
    d / sourceWidth,
    d / sourceHeight,
  );
  const boxW = sourceWidth * scale;
  const boxH = sourceHeight * scale;
  const left = Math.min(0, Math.max(d - boxW, d / 2 - faceX * boxW));
  const top = Math.min(0, Math.max(d - boxH, d * 0.5 - faceY * boxH));
  const enter = spring({ frame: frame - enterDelay, fps, config: { damping: 14 } });
  const outer = d + border * 2;
  return (
    <div
      style={{
        position: "absolute",
        left: centerX - outer / 2,
        top: centerY - outer / 2,
        width: outer,
        height: outer,
        borderRadius: "50%",
        padding: border,
        backgroundColor: "#ffffff",
        boxShadow: "0 22px 50px rgba(0,0,0,0.30), 0 4px 12px rgba(0,0,0,0.2)",
        scale: `${0.6 + 0.4 * enter}`,
        opacity: Math.min(1, enter * 1.5),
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
          <Video
            name="Face cam (Sam's original footage)"
            src={staticFile(src)}
            muted
            objectFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        </div>
      </div>
    </div>
  );
};
