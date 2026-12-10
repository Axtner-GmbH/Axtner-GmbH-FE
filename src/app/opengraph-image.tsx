import { ImageResponse } from "next/og";

export const alt = "Axtner GmbH – Heizung & Bad in Bad Wörishofen, seit 1975";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default social preview (used when a page has no own image). Typographic only – no photos or logos of third parties. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#070604", color: "#ffffff", padding: 80 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, fontWeight: 800, letterSpacing: -1 }}>
          <div style={{ width: 22, height: 22, borderRadius: 11, background: "#cb241e" }} />
          AXTNER GmbH
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3 }}>Heizung &amp; Bad</div>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3, color: "#cb241e" }}>seit 1975.</div>
          <div style={{ marginTop: 28, fontSize: 30, color: "rgba(255,255,255,.7)" }}>Ihr Fachbetrieb aus Bad Wörishofen</div>
        </div>
      </div>
    ),
    size,
  );
}
