import { storageReady, store } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id) || !storageReady()) return new Response(null, { status: 404 });
  const m = await store().get("media", id).catch(() => null);
  if (!m) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(Buffer.from(m.base64, "base64")), {
    headers: { "Content-Type": m.mime, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
