import { ImageResponse } from "next/og";

export const alt = "Trade Exchange Finder, a directory of business barter exchanges";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#040810",
          backgroundImage:
            "linear-gradient(rgba(95, 216, 232, 0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(95, 216, 232, 0.09) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          color: "#e9f1f8",
          padding: "72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 64,
              height: 64,
              border: "3px solid #f4c95d",
              color: "#f4c95d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
            }}
          >
            Bx
          </div>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: "#5fd8e8" }}>
            Trade exchange finder
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 3, textTransform: "uppercase", color: "#c58bff" }}>
            [ Trade floor ]
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.05, maxWidth: 980, color: "#e9f1f8" }}>Find a business barter exchange</div>
          <div style={{ fontSize: 30, color: "#b9c7d6" }}>Published fees only. Missing figures stay blank.</div>
        </div>
        <div style={{ fontSize: 26, color: "#f4c95d" }}>barterexchanges.org</div>
      </div>
    ),
    { ...size },
  );
}
