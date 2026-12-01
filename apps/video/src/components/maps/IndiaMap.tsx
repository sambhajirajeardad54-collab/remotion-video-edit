import { geoMercator, geoPath } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { useEffect, useState } from "react";
import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { EASE_IN_OUT, progress } from "../motion";
import { theme } from "../theme";
import { SourceReference } from "../history/SourceReference";

// Present-day India with one state highlighted, drawn from the approved
// DataMeet data in public/maps/ (see public/maps/SOURCES.md):
// - outline: india-composite (CC0), per the Survey of India official boundary
// - states:  DataMeet Admin2 (CC BY 4.0)
// Never hand-draw or approximate boundaries; only use these files.

type Props = { ST_NM?: string };
type FC = FeatureCollection<Geometry, Props>;

const useGeo = (file: string): FC | null => {
  const [data, setData] = useState<FC | null>(null);
  const [handle] = useState(() => delayRender(`Loading map ${file}`));
  useEffect(() => {
    fetch(staticFile(file))
      .then((r) => {
        if (!r.ok) throw new Error(`Map file missing: public/${file}`);
        return r.json();
      })
      .then((json: FC) => {
        setData(json);
        continueRender(handle);
      })
      .catch((err) => cancelRender(err));
  }, [file, handle]);
  return data;
};

export const IndiaMap: React.FC<{
  width: number;
  height: number;
  highlight: string; // ST_NM value, e.g. "Maharashtra"
  caption: string;
  delay?: number;
}> = ({ width, height, highlight, caption, delay = 0 }) => {
  const frame = useCurrentFrame();
  const outline = useGeo("maps/india-outline.geojson");
  const states = useGeo("maps/india-states.geojson");
  if (!outline || !states) return null;

  const projection = geoMercator().fitExtent(
    [
      [10, 10],
      [width - 10, height - 10],
    ],
    outline,
  );
  const path = geoPath(projection);
  const target = states.features.filter((f) => f.properties.ST_NM === highlight);

  const appear = progress(frame, delay, 18);
  const draw = progress(frame, delay + 6, 36, EASE_IN_OUT);
  const fill = progress(frame, delay + 30, 20);
  const pulse = 0.5 + 0.5 * Math.sin((frame - delay) / 8);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: appear }}>
      <svg width={width} height={height} style={{ overflow: "visible" }}>
        {/* Faint internal state borders. */}
        {states.features.map((f, i) => (
          <path
            key={i}
            d={path(f) ?? undefined}
            fill="rgba(36,71,127,0.35)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth={0.8}
          />
        ))}
        {/* National outline, drawn on. */}
        {outline.features.map((f, i) => (
          <path
            key={`o${i}`}
            d={path(f) ?? undefined}
            fill="none"
            stroke="rgba(233,223,198,0.9)"
            strokeWidth={1.6}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
        ))}
        {/* Highlighted state. */}
        {target.map((f, i) => (
          <path
            key={`h${i}`}
            d={path(f) ?? undefined}
            fill={`rgba(250,204,21,${0.75 * fill})`}
            stroke={theme.accent}
            strokeWidth={2 + pulse * fill}
            style={{ filter: `drop-shadow(0 0 ${10 * fill}px rgba(250,204,21,0.8))` }}
          />
        ))}
      </svg>
      <div
        style={{
          fontFamily: theme.fontFamily,
          fontSize: 30,
          fontWeight: 700,
          color: theme.text,
          whiteSpace: "nowrap",
        }}
      >
        {caption}
      </div>
      <SourceReference
        kind="verified"
        source="DataMeet · SOI सीमेनुसार (CC0 / CC BY 4.0)"
        fontSize={18}
      />
    </div>
  );
};
