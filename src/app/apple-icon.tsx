import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** PNG touch icon (iOS does not use SVG favicons). Mirrors app/icon.svg. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#070708",
          color: "#f5f5f5",
          fontSize: 92,
          fontWeight: 700,
          letterSpacing: -6,
        }}
      >
        J<span style={{ color: "#d4d4d8", fontStyle: "italic" }}>K</span>
      </div>
    ),
    size,
  );
}
