import { ImageResponse } from "next/og";
export const alt = "Bakki Mahesh — Web Developer & Aspiring Cloud Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#08090d",
        color: "#f5f7fa",
        padding: "64px",
        fontFamily: "sans-serif",
        border: "1px solid #292d39",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 21,
          color: "#a1a8b8",
        }}
      >
        <span>BAKKI MAHESH</span>
        <span>HYDERABAD, INDIA ↗</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 69,
          letterSpacing: "-3px",
          lineHeight: 1.08,
        }}
      >
        <span>Building digital experiences,</span>
        <span style={{ color: "#8b9dff" }}>from interface</span>
        <span style={{ color: "#8b9dff" }}>to infrastructure.</span>
      </div>
      <div
        style={{
          display: "flex",
          borderTop: "1px solid #292d39",
          paddingTop: 22,
          fontSize: 19,
          color: "#a1a8b8",
        }}
      >
        WEB DEVELOPER & ASPIRING CLOUD ENGINEER · maheshkumar.tech
      </div>
    </div>,
    size,
  );
}
