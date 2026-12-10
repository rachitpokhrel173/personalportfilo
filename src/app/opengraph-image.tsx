import { ImageResponse } from "next/og";
import { PROFILE } from "@/data/profile";
import { SITE } from "@/lib/site";

export const alt = `${PROFILE.name}, ${PROFILE.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "radial-gradient(ellipse 80% 70% at 70% 40%, #1c1c1c 0%, #000000 70%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 26, color: "#ffffff" }}>
          <div
            style={{
              display: "flex",
              width: 56,
              height: 56,
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid #3d3d3d",
              borderRadius: 10,
              color: "#ffffff",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            {PROFILE.initials}
          </div>
          {SITE.url.replace(/^https?:\/\//, "")}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>{PROFILE.name}</div>
          <div style={{ fontSize: 40, color: "#ffffff", marginTop: 18 }}>{PROFILE.title}</div>
          <div style={{ display: "flex", fontSize: 28, color: "#a0a0a0", marginTop: 28, maxWidth: 900, lineHeight: 1.35 }}>
            {`Business websites, admin systems and full-stack web applications. Based in ${PROFILE.location}.`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
