import { statuses } from "@/lib/applications";
import { isAdmin, sameOrigin } from "@/lib/security";
import { store } from "@/lib/store";

const uuid = /^[0-9a-f-]{36}$/;
async function guard(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return null;
  return ((await req.json().catch(() => null)) ?? {}) as { id?: string; status?: string; note?: string; reply?: string };
}
const denied = () => Response.json({ error: "Jelentkezz be újra." }, { status: 401 });
const bad = () => Response.json({ error: "Hibás kérés." }, { status: 400 });
const done = (ok: boolean) => Response.json({ ok }, { status: ok ? 200 : 404 });

export async function PATCH(req: Request) {
  const b = await guard(req);
  if (!b) return denied();
  if (!b.id || !uuid.test(b.id)) return bad();
  const patch: Record<string, string> = {};
  if (b.status !== undefined) { if (!Object.hasOwn(statuses, b.status)) return bad(); patch.status = b.status; }
  if (typeof b.note === "string") patch.note = b.note.slice(0, 1000);
  if (typeof b.reply === "string") patch.reply = b.reply.slice(0, 500);
  if (!Object.keys(patch).length) return bad();
  return done(await store().patch("applications", b.id, patch));
}
export async function DELETE(req: Request) {
  const b = await guard(req);
  if (!b) return denied();
  if (!b.id || !uuid.test(b.id)) return bad();
  return done(await store().remove("applications", b.id));
}
