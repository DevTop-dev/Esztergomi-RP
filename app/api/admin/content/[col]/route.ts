import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { publishNews } from "@/lib/discord";
import { collections, slugify, validateEntry, type CollectionName } from "@/lib/schema";
import { isAdmin, sameOrigin } from "@/lib/security";
import { store } from "@/lib/store";

const fail = (status: number, error: string, fields?: object) => Response.json({ error, fields }, { status });

async function handle(req: Request, params: Promise<{ col: string }>, run: (col: CollectionName, body: any) => Promise<Response>) {
  if (!sameOrigin(req) || !(await isAdmin())) return fail(401, "Jelentkezz be újra.");
  const { col } = await params;
  if (!Object.hasOwn(collections, col)) return fail(404, "Nincs ilyen tartalomtípus.");
  const raw = await req.text();
  if (raw.length > 60_000) return fail(413, "Túl hosszú tartalom.");
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return fail(400, "Hibás kérés."); }
  if (!body || typeof body !== "object") return fail(400, "Hibás kérés.");
  try {
    const res = await run(col as CollectionName, body);
    if (res.ok) revalidatePath("/", "layout");
    return res;
  } catch (e) { console.error(e); return fail(500, "A mentés nem sikerült."); }
}
const validId = (id: unknown): id is string => typeof id === "string" && /^(site|[0-9a-f-]{36})$/.test(id);

export const POST = (req: Request, { params }: { params: Promise<{ col: string }> }) =>
  handle(req, params, async (col, body) => {
    const { errors, data } = validateEntry(col, body.data ?? {});
    if (Object.keys(errors).length) return fail(422, "Javítsd a jelölt mezőket.", errors);
    if (col === "settings") {
      if (!(await store().patch(col, "site", data))) await store().create(col, "site", { ...data, createdAt: new Date().toISOString() });
      return Response.json({ id: "site" });
    }
    const id = randomUUID();
    const toDiscord = data.toDiscord === true;
    delete data.toDiscord;
    const slug = col === "factions" || col === "news" ? `${slugify(String(data.name ?? data.title))}-${id.slice(0, 4)}` : undefined;
    await store().create(col, id, { ...data, ...(slug ? { slug } : {}), createdAt: new Date().toISOString() });
    const sent = toDiscord ? await publishNews(String(data.title), String(data.summary), new URL(`/hirek/${slug}`, req.headers.get("origin")!).href) : undefined;
    return Response.json({ id, sent }, { status: 201 });
  });

export const PUT = (req: Request, { params }: { params: Promise<{ col: string }> }) =>
  handle(req, params, async (col, body) => {
    if (!validId(body.id)) return fail(400, "Hibás kérés.");
    const { errors, data } = validateEntry(col, body.data ?? {});
    if (Object.keys(errors).length) return fail(422, "Javítsd a jelölt mezőket.", errors);
    delete data.toDiscord;
    return (await store().patch(col, body.id, data)) ? Response.json({ id: body.id }) : fail(404, "Már nem létezik.");
  });

export const DELETE = (req: Request, { params }: { params: Promise<{ col: string }> }) =>
  handle(req, params, async (col, body) => {
    if (!validId(body.id)) return fail(400, "Hibás kérés.");
    return (await store().remove(col, body.id)) ? Response.json({ ok: true }) : fail(404, "Már nem létezik.");
  });
