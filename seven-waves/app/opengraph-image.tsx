import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Seven Waves: seven waves, seven wishes. A vision board MCP server.";

export default async function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FBF4EC",
          backgroundImage: "radial-gradient(circle at 15% 25%, #BFE8E4, rgba(251,244,236,0) 45%), radial-gradient(circle at 85% 20%, #F9C4B2, rgba(251,244,236,0) 45%), radial-gradient(circle at 60% 90%, #DDF3F0, rgba(251,244,236,0) 50%)",
          color: "#12232F",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 18, letterSpacing: 6, color: "#6F7A82" }}>AN MCP FOR CLAUDE</div>
        <div style={{ display: "flex", fontSize: 118, lineHeight: 1, marginTop: 26 }}>Seven waves.</div>
        <div style={{ display: "flex", fontSize: 118, lineHeight: 1, fontStyle: "italic" }}>Seven wishes.</div>
        <div style={{ display: "flex", fontSize: 24, marginTop: 34, color: "#3C4A53" }}>
          A living vision board, art directed by your AI, with check-ins all year.
        </div>
      </div>
    ),
    size,
  );
}
