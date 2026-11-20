import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Campus360, smarter campuses and happier communities";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#000000",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              border: "2px solid #313131",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                border: "4px solid #FFFFFF",
              }}
            />
          </div>
          <div style={{ fontSize: 34, fontWeight: 600 }}>Campus360</div>
        </div>
        <div
          style={{
            marginTop: 48,
            display: "flex",
            flexDirection: "column",
            fontSize: 72,
            fontWeight: 600,
            lineHeight: 1.1,
          }}
        >
          <span>Smarter Campuses.</span>
          <span>Happier Communities.</span>
        </div>
        <div style={{ marginTop: 32, fontSize: 28, color: "#9B9B9B" }}>
          One workspace for campus maintenance.
        </div>
      </div>
    ),
    size
  );
}
