import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "Esztergomi Roleplay";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = (f: string) => readFile(path.join(process.cwd(), "assets", f));
  const [latin, ext] = await Promise.all([font("archivo-latin.ttf"), font("archivo-latin-ext.ttf")]);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#050607", color: "#eef0f2", fontFamily: "a, b" }}>
      <div style={{ display: "flex", fontSize: 104 }}>ESZTERGOMI</div>
      <div style={{ display: "flex", fontSize: 104 }}>ROLEPLAY</div>
      <div style={{ display: "flex", width: 520, height: 3, marginTop: 30, background: "linear-gradient(90deg,#3d7bff,#050607,#ff3b4a)" }} />
      <div style={{ display: "flex", fontSize: 32, marginTop: 30, color: "#98a1ae" }}>Éld át a valódi szerepjáték élményét!</div>
    </div>,
    { ...size, fonts: [{ name: "a", data: latin, weight: 800 }, { name: "b", data: ext, weight: 800 }] },
  );
}
