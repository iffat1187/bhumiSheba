import { ImageResponse } from "next/og";

export const alt = "VumiSheba by FERBEX. Land guidance for Bangladesh.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0c5148",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", fontSize: 38 }}>VumiSheba · FERBEX</div>
        <div
          style={{
            display: "flex",
            fontSize: 90,
            letterSpacing: -4,
            maxWidth: 900,
          }}
        >
          Land guidance for Bangladesh
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#cbe7d5" }}>
          Citizen guides · Public sources · Voice assistance
        </div>
      </div>
    ),
    size,
  );
}
