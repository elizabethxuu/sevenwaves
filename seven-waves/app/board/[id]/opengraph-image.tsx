import { ImageResponse } from "next/og";
import { getPublicRitual } from "../../../lib/store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const clean = (s: string) => s.replace(/\s*[—–]\s*/g, " ").replace(/\s+/g, " ").trim();

export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await getPublicRitual(id);
  const b = r?.board;
  const waves = b?.waves ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#FBF4EC",
          backgroundImage: "radial-gradient(circle at 15% 25%, #BFE8E4, rgba(251,244,236,0) 45%), radial-gradient(circle at 85% 20%, #F9C4B2, rgba(251,244,236,0) 45%), radial-gradient(circle at 60% 90%, #DDF3F0, rgba(251,244,236,0) 50%)",
          padding: 64,
          color: "#12232F",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30 }}>
            <div style={{ width: 40, height: 40, borderRadius: 40, background: "linear-gradient(135deg,#7FD6D0,#F7C9B2,#F2856D)" }} />
            Seven Waves
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 170, lineHeight: 0.9 }}>{r?.year ?? ""}</div>
            <div style={{ display: "flex", fontSize: 32, fontStyle: "italic", marginTop: 22, lineHeight: 1.25 }}>
              {b ? clean(b.intention) : "Seven waves. Seven wishes."}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 16, letterSpacing: 4, color: "#6F7A82" }}>COMPOSED BY CLAUDE</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, width: 470, marginLeft: 42, alignContent: "center" }}>
          {waves.slice(0, 6).map((w, i) => (
            <div
              key={w.wave}
              style={{
                width: 148,
                height: i % 2 ? 150 : 210,
                borderRadius: 22,
                display: "flex",
                background: `linear-gradient(${40 + i * 50}deg, ${w.palette[0]}, ${w.palette[1] ?? w.palette[0]}, ${w.palette[2] ?? w.palette[0]})`,
              }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
