import { AbsoluteFill, Sequence } from "remotion";
import { LAYOUT } from "../config";
import { srcToOut, type Edl } from "../edl";
import type { Cap } from "../episodes/ep01";
import { KineticLine } from "./KineticTypography";

// Episode subtitles: one line at a time in the band between the graphics and
// Sam's video card, timed through the EDL so they stay on the words after
// every cut. `offset` = frame where the content starts (after the intro).
export const EpisodeSubtitles: React.FC<{ captions: Cap[]; edl: Edl; offset: number }> = ({
  captions,
  edl,
  offset,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {captions.map((c) => {
      const from = srcToOut(edl, c.from);
      const to = Math.max(from + 8, srcToOut(edl, c.to));
      return (
        <Sequence key={`${c.from}`} from={offset + from} durationInFrames={to - from} name={`Sub: ${c.text.slice(0, 24)}`}>
          <div
            style={{
              position: "absolute",
              left: LAYOUT.margin,
              width: 1080 - LAYOUT.margin * 2,
              top: LAYOUT.captionY,
              translate: "0px -50%",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <KineticLine text={c.text} span={Math.min(to - from, 60)} fontSize={50} width={1080 - LAYOUT.margin * 2} exitAt={to - from - 5} />
          </div>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
