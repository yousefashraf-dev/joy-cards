import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 7,
          background: "linear-gradient(145deg, #2A2A2D 0%, #101012 45%, #000000 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Inter, system-ui, sans-serif",
          lineHeight: 0.95,
        }}
      >
        <span
          style={{
            fontSize: 10,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: 0.6,
          }}
        >
          GO
        </span>
        <span
          style={{
            fontSize: 10,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: 0.6,
          }}
        >
          TAP
        </span>
      </div>
    ),
    { ...size },
  );
}
