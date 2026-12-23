import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content/site";

export const alt = `${profile.name}, ${profile.role}: Engineering Intelligent Experiences`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Static asset: read once at module scope (per Next.js guidance).
const portrait = await readFile(join(process.cwd(), "public/images/jaseena-k-portrait.jpg"), "base64");
const portraitSrc = `data:image/jpeg;base64,${portrait}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "radial-gradient(60% 80% at 85% 20%, rgba(255,255,255,0.16), transparent 70%), #070708",
          color: "#f5f5f5",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, paddingRight: 48 }}>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#d4d4d8", textTransform: "uppercase" }}>
            {profile.role} · {profile.location}
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 76, lineHeight: 1.02, letterSpacing: -3, fontWeight: 600 }}>
            <span>Engineering</span>
            <span style={{ color: "#d4d4d8", fontStyle: "italic" }}>Intelligent</span>
            <span>Experiences.</span>
          </div>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 600 }}>{profile.name}</div>
        </div>
        <img
          src={portraitSrc}
          alt=""
          width={392}
          height={502}
          style={{ objectFit: "cover", borderRadius: 28, border: "1px solid rgba(255,255,255,0.12)" }}
        />
      </div>
    ),
    size,
  );
}
