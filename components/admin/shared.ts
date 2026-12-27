export async function send(url: string, method: string, body?: object) {
  try {
    const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body && JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, ...j } as { ok: boolean; error?: string; fields?: Record<string, string>; url?: string; sent?: boolean };
  } catch {
    return { ok: false, error: "A szerver nem érhető el." } as { ok: boolean; error?: string; fields?: Record<string, string>; url?: string; sent?: boolean };
  }
}

/** A képet a böngészőben kicsinyíti és tömöríti, hogy beférjen egy adatbázis-dokumentumba. */
export async function shrink(file: File, max: number) {
  const bmp = await createImageBitmap(file);
  let scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  for (let q = 0.86; ; q -= 0.1, scale *= 0.85) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(bmp.width * scale));
    c.height = Math.max(1, Math.round(bmp.height * scale));
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const url = c.toDataURL("image/webp", q);
    if (url.length < 700_000 || q < 0.35) return url;
  }
}
