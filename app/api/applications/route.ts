import { randomBytes } from "node:crypto";
import { baseFields, getApplicationTypes, validate } from "@/lib/applications";
import { getFactions } from "@/lib/content";
import { notifyStaff } from "@/lib/discord";
import { createApplication } from "@/lib/inbox";
import { clientKey, sameOrigin } from "@/lib/security";
import { StorageNotConfigured, store } from "@/lib/store";

const fail = (status: number, error: string, fields?: Record<string, string>) => Response.json({ error, fields }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail(403, "A kérés nem erről az oldalról érkezett.");
  const raw = await req.text();
  if (raw.length > 20_000) return fail(413, "Túl hosszú beküldés.");
  let body: { type?: string; values?: Record<string, unknown>; consent?: boolean; website?: string };
  try { body = JSON.parse(raw); } catch { return fail(400, "Hibás kérés."); }
  if (!body || typeof body !== "object") return fail(400, "Hibás kérés.");
  if (body.website) return fail(400, "A beküldést a spamszűrő elutasította.");
  const recruiting = (await getFactions()).filter((f) => f.recruiting).map((f) => f.name as string);
  const type = getApplicationTypes(recruiting).find((t) => t.id === body.type);
  if (!type) return fail(400, "Ismeretlen jelentkezési típus.");
  if (body.consent !== true) return fail(422, "Az adatkezelés elfogadása nélkül nem küldhető be.");
  const fields = [...baseFields, ...type.fields];
  const { errors, data } = validate(fields, body.values ?? {});
  if (Object.keys(errors).length) return fail(422, "Néhány mező javításra szorul.", errors);

  try {
    if (!(await store().allow(`apply:${clientKey(req)}`, 5, 3600)))
      return fail(429, "Egy órán belül legfeljebb 5 beküldés lehetséges. Próbáld később.");
    const code = "ERP-" + randomBytes(4).toString("hex").toUpperCase();
    const discord = data.discord.replace(/^@/, "");
    const id = await createApplication({ code, type: type.id, discord, data });
    if (await notifyStaff(type.title, code, fields.map((f) => [f.label, data[f.name]])))
      await store().patch("applications", id, { notified: true }).catch(console.error);
    return Response.json({ code }, { status: 201 });
  } catch (e) {
    console.error(e);
    if (e instanceof StorageNotConfigured) return fail(503, "A jelentkezés még nincs bekapcsolva. Jelezd a vezetőségnek a Discordon.");
    return fail(500, "A mentés nem sikerült. A válaszaid megmaradtak, próbáld újra pár perc múlva.");
  }
}
