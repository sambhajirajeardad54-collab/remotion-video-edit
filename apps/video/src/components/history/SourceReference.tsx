import { theme } from "../theme";
import { KIND_LABEL, type Provenance } from "./types";

// Small source / status tag shown under every history graphic.
// Placeholders are red so they stand out in review.
export const SourceReference: React.FC<
  Provenance & { fontSize?: number; style?: React.CSSProperties }
> = ({ kind, source, fontSize = 22, style }) => {
  const color =
    kind === "placeholder"
      ? theme.red
      : kind === "illustrative"
        ? "#cbd5e1"
        : theme.accent;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "4px 14px 6px",
        borderRadius: 6,
        backgroundColor: "rgba(4,7,15,0.78)",
        border: `1.5px solid ${color}`,
        fontFamily: theme.fontFamily,
        fontSize,
        fontWeight: 600,
        color: theme.textMuted,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <span style={{ color, fontWeight: 800 }}>{KIND_LABEL[kind]}</span>
      <span>·</span>
      <span>{source}</span>
    </div>
  );
};
