import { ImageResponse } from "next/og";
import { getRitual, ROMAN } from "../../../lib/store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await getRitual(id);
  const b = r?.board;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f7f4ee",
          color: "#0e1b2c",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 18, letterSpacing: 6, color: "#6b7380" }}>
          SEVEN WAVES · {r ? `${r.name.toUpperCase()} · ${r.year}` : ""}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, lineHeight: 1 }}>{b?.title ?? "Seven Waves"}</div>
          <div style={{ fontSize: 32, fontStyle: "italic", marginTop: 24, maxWidth: 900 }}>
            {b?.intention ?? "Seven waves. Seven wishes."}
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {(b?.waves ?? []).map((w) => (
            <div key={w.wave} style={{ display: "flex", flexDirection: "column", flex: 1, gap: 10 }}>
              <div style={{ display: "flex", height: 40 }}>
                {w.palette.map((c) => (
                  <div key={c} style={{ flex: 1, background: c }} />
                ))}
              </div>
              <div style={{ fontSize: 20 }}>{ROMAN[w.wave]}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
