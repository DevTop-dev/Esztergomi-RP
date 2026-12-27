import { statuses, type Status } from "@/lib/applications";
import { deleteApplication, setStatus } from "@/lib/db";
import { isAdmin, sameOrigin } from "@/lib/security";

const uuid = /^[0-9a-f-]{36}$/;
async function guard(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return null;
  return (await req.json().catch(() => ({}))) as { id?: string; status?: string };
}
const denied = () => Response.json({ error: "Jelentkezz be újra." }, { status: 401 });
const bad = () => Response.json({ error: "Hibás kérés." }, { status: 400 });
const done = (ok: boolean) => Response.json({ ok }, { status: ok ? 200 : 404 });

export async function PATCH(req: Request) {
  const b = await guard(req);
  if (!b) return denied();
  if (!b.id || !uuid.test(b.id) || !b.status || !Object.hasOwn(statuses, b.status)) return bad();
  return done(await setStatus(b.id, b.status as Status));
}
export async function DELETE(req: Request) {
  const b = await guard(req);
  if (!b) return denied();
  if (!b.id || !uuid.test(b.id)) return bad();
  return done(await deleteApplication(b.id));
}
