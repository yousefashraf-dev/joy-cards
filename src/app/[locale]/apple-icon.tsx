import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 180,
          height: 180,
          borderRadius: 40,
          background: "linear-gradient(145deg, #2A2A2D 0%, #101012 45%, #000000 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        <span
          style={{
            fontSize: 36,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: 1.5,
          }}
        >
          GO TAP
        </span>
      </div>
    ),
    { ...size },
  );
}
