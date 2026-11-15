import { Img, staticFile, useCurrentFrame } from "remotion";
import { progress } from "../motion";
import { theme } from "../theme";
import { SourceReference } from "./SourceReference";
import type { Provenance } from "./types";

// Archival photo frame (cream mount, slow Ken Burns push-in).
//
// - With `src`: shows the approved image (public path). Record every image in
//   public/images/history/credits.json and pass its credit as `source`.
// - Without `src`: a neutral silhouette, never a guessed portrait.
//   kind "placeholder" → "चित्र मान्यतेसाठी प्रलंबित" (waiting for approval);
//   otherwise          → "चित्र उपलब्ध नाही" (no authentic image exists).
export const ArchivalImage: React.FC<
  Provenance & {
    width: number;
    height: number;
    caption: string;
    src?: string;
    objectPosition?: string; // which part of the image stays in frame
    shape?: "portrait" | "document";
    delay?: number;
    showSource?: boolean;
    zoomPerFrame?: number;
  }
> = ({
  width,
  height,
  caption,
  src,
  objectPosition = "50% 30%",
  shape = "portrait",
  delay = 0,
  showSource = true,
  zoomPerFrame = 0.0006,
  ...provenance
}) => {
  const frame = useCurrentFrame();
  const p = progress(frame, delay, 20);
  const zoom = 1 + Math.max(0, frame - delay) * zoomPerFrame;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        opacity: p,
        translate: `0px ${(1 - p) * 30}px`,
        rotate: `${(1 - p) * -2}deg`,
      }}
    >
      <div
        style={{
          width,
          height,
          padding: 12,
          backgroundColor: "#e9dfc6",
          boxShadow: "0 30px 70px rgba(0,0,0,0.6)",
          borderRadius: 4,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            overflow: "hidden",
            background:
              "radial-gradient(circle at 50% 35%, #8b8070 0%, #4a443b 60%, #2a2620 100%)",
          }}
        >
          {src ? (
            <Img
              src={staticFile(src)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition,
                scale: `${zoom}`,
                transformOrigin: objectPosition,
                // Warm archival tone.
                filter: "sepia(0.35) contrast(1.05)",
              }}
            />
          ) : (
            <>
              <svg
                viewBox="0 0 100 120"
                preserveAspectRatio="xMidYMax meet"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  scale: `${zoom}`,
                  opacity: 0.55,
                }}
              >
                {shape === "portrait" ? (
                  <>
                    <circle cx="50" cy="45" r="18" fill="#1d1a16" />
                    <path
                      d="M14 120 C16 86 32 72 50 72 C68 72 84 86 86 120 Z"
                      fill="#1d1a16"
                    />
                  </>
                ) : (
                  <>
                    <rect x="20" y="20" width="60" height="80" fill="#1d1a16" />
                    {[32, 42, 52, 62, 72, 82].map((y) => (
                      <rect key={y} x="28" y={y} width="44" height="3" fill="#4a443b" />
                    ))}
                  </>
                )}
              </svg>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 16,
                  textAlign: "center",
                  fontFamily: theme.fontFamily,
                  fontSize: 24,
                  fontWeight: 700,
                  color: "#f5ecd6",
                  textShadow: "0 2px 6px rgba(0,0,0,0.8)",
                }}
              >
                {provenance.kind === "placeholder"
                  ? "चित्र मान्यतेसाठी प्रलंबित"
                  : "चित्र उपलब्ध नाही"}
              </div>
            </>
          )}
          {/* Inner vignette, like an old print. */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxShadow: "inset 0 0 40px rgba(40,30,15,0.55)",
            }}
          />
        </div>
      </div>
      <div
        style={{
          fontFamily: theme.fontFamily,
          fontSize: 30,
          fontWeight: 700,
          color: theme.text,
          textShadow: "0 3px 10px rgba(0,0,0,0.8)",
          whiteSpace: "nowrap",
        }}
      >
        {caption}
      </div>
      {showSource ? <SourceReference {...provenance} fontSize={18} /> : null}
    </div>
  );
};

// Kept for existing code: a frame with no image yet.
export const ImagePlaceholder = ArchivalImage;
