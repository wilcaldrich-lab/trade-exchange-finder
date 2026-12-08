import { ImageResponse } from "next/og";
import { resolveExchange } from "@/lib/catalog";
import { NOT_PUBLISHED } from "@/lib/format";
import { locationLine } from "@/lib/places";

export const alt = "Business barter exchange";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const runtime = "nodejs";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { exchange } = await resolveExchange(slug);
  const name = exchange?.name || "Exchange not listed";
  const place = exchange ? locationLine(exchange) : "";
  const line = place && place !== NOT_PUBLISHED ? place : "Business barter exchange";
  const titleSize = name.length > 42 ? 56 : 72;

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
            [ Listing ]
          </div>
          <div style={{ fontSize: titleSize, lineHeight: 1.05, maxWidth: 1000, color: "#e9f1f8" }}>{name}</div>
          <div style={{ fontSize: 30, color: "#b9c7d6" }}>{line}</div>
        </div>
        <div style={{ fontSize: 26, color: "#f4c95d" }}>barterexchanges.org</div>
      </div>
    ),
    { ...size },
  );
}
