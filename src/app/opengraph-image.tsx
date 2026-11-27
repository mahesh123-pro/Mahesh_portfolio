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
        background: "#181818",
        color: "#f5f5ef",
        padding: "64px",
        fontFamily: "sans-serif",
        border: "1px solid #313131",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 20,
          color: "#b0b0a7",
        }}
      >
        <span>BAKKI MAHESH</span>
        <span>HYDERABAD, INDIA ↗</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 60,
          letterSpacing: "-3px",
          lineHeight: 1.08,
        }}
      >
        <span>Thoughtful interfaces.</span>
        <span style={{ color: "#c4d99b" }}>Purposeful engineering.</span>
      </div>
      <div
        style={{
          display: "flex",
          paddingTop: 24,
          fontSize: 18,
          color: "#b0b0a7",
        }}
      >
        WEB DEVELOPER & ASPIRING CLOUD ENGINEER · maheshkumar.tech
      </div>
    </div>,
    size,
  );
}
