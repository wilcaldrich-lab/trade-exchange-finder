"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          backgroundColor: "#040810",
          backgroundImage:
            "linear-gradient(rgba(95, 216, 232, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(95, 216, 232, 0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          color: "#e9f1f8",
          fontFamily: '"Avenir Next", "Segoe UI", sans-serif',
        }}
      >
        <div style={{ maxWidth: 560, margin: "0 auto", padding: "4rem 1rem" }}>
          <p
            style={{
              margin: 0,
              color: "#c58bff",
              fontFamily: "ui-monospace, monospace",
              fontSize: "0.7rem",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
            }}
          >
            [ System ]
          </p>
          <h1 style={{ fontSize: "2.5rem", lineHeight: 1.15, margin: "0.5rem 0 0" }}>Something went wrong</h1>
          <p style={{ marginTop: "0.75rem", color: "#b9c7d6" }}>The page did not finish loading. Try it again.</p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              height: "3rem",
              border: "1px solid #ffe9ae",
              borderRadius: "2px",
              background: "#f4c95d",
              color: "#1a1203",
              fontFamily: "ui-monospace, monospace",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              padding: "0 1rem",
              boxShadow: "0 0 16px rgba(244, 201, 93, 0.38)",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
