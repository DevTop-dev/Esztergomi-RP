import { randomUUID } from "node:crypto";
import { isAdmin, sameOrigin } from "@/lib/security";
import { store } from "@/lib/store";

const signatures: Record<string, (b: Buffer) => boolean> = {
  "image/webp": (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
  "image/png": (b) => b.subarray(1, 4).toString() === "PNG",
  "image/jpeg": (b) => b[0] === 0xff && b[1] === 0xd8,
};

export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return Response.json({ error: "Jelentkezz be újra." }, { status: 401 });
  const { dataUrl } = (await req.json().catch(() => null)) ?? {};
  const m = typeof dataUrl === "string" ? /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl) : null;
  if (!m) return Response.json({ error: "Csak PNG, JPG vagy WebP kép tölthető fel." }, { status: 422 });
  const bytes = Buffer.from(m[2], "base64");
  // A Firestore egy dokumentuma legfeljebb 1 MB lehet.
  if (bytes.length > 600_000) return Response.json({ error: "A kép túl nagy a tömörítés után is." }, { status: 413 });
  if (!signatures[m[1]](bytes)) return Response.json({ error: "A fájl tartalma nem egyezik a típusával." }, { status: 422 });
  const id = randomUUID();
  try { await store().create("media", id, { mime: m[1], base64: m[2], createdAt: new Date().toISOString() }); }
  catch (e) { console.error(e); return Response.json({ error: "A kép mentése nem sikerült." }, { status: 500 }); }
  return Response.json({ url: `/api/media/${id}` }, { status: 201 });
}
