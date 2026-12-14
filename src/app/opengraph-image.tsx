import { ImageResponse } from "next/og";

export const alt = "SESGO PERFUM — Perfumería árabe y de diseñador";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#080808",
          border: "1px solid #c6a15b",
          padding: "64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 18,
            letterSpacing: 5,
            color: "#c6a15b",
            textTransform: "uppercase",
          }}
        >
          <span>Perfumería</span>
          <span>Venezuela · USD</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 132,
              letterSpacing: 20,
              color: "#f4efe6",
              fontFamily: "serif",
              lineHeight: 1,
            }}
          >
            SESGO
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 14,
              fontSize: 20,
              letterSpacing: 10,
              color: "#c6a15b",
              textTransform: "uppercase",
            }}
          >
            Perfumería árabe y de diseñador
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 18,
            color: "#a49a8b",
          }}
        >
          <span>El aroma es el mensaje.</span>
          <span>sesgoperfum.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
