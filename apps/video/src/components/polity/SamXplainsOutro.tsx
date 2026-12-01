import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { paper } from "./fonts";
import { KineticTitle } from "./PaperKit";

// Closing brand reveal: zoom-out of the desk, Sam Xplains wordmark, tagline.
export const SamXplainsOutro: React.FC<{ tagline?: string }> = ({
  tagline = "Learn Smart. Understand Deeply.",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mark = spring({ frame: frame - 4, fps, config: { damping: 12 } });
  const line = interpolate(frame, [22, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 26,
          translate: "0px -120px",
        }}
      >
        <div
          style={{
            width: 190,
            height: 190,
            borderRadius: 40,
            backgroundColor: "#151515",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: paper.sans,
            fontWeight: 900,
            fontSize: 140,
            color: paper.teal,
            scale: `${mark}`,
            rotate: `${(1 - mark) * -30}deg`,
            boxShadow: paper.shadow,
          }}
        >
          S
        </div>
        <KineticTitle bold="SAM XPLAINS" boldSize={120} delay={8} />
        <div
          style={{
            height: 6,
            width: 520 * line,
            backgroundColor: paper.teal,
            borderRadius: 3,
          }}
        />
        <div
          style={{
            fontFamily: paper.script,
            fontSize: 92,
            color: paper.tealDeep,
            opacity: line,
            whiteSpace: "nowrap",
          }}
        >
          {tagline}
        </div>
      </div>
    </AbsoluteFill>
  );
};
