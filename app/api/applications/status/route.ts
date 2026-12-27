import { listApplications } from "@/lib/inbox";
import { clientKey, sameOrigin } from "@/lib/security";
import { store } from "@/lib/store";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Tiltott kérés." }, { status: 403 });
  const { code } = await req.json().catch(() => ({ code: "" }));
  if (typeof code !== "string" || !/^ERP-[0-9A-F]{8}$/i.test(code.trim()))
    return Response.json({ error: "Az azonosító formája: ERP- és nyolc karakter." }, { status: 422 });
  try {
    if (!(await store().allow(`status:${clientKey(req)}`, 20, 600))) return Response.json({ error: "Túl sok lekérdezés. Várj pár percet." }, { status: 429 });
    const a = (await listApplications()).find((x) => x.code === code.trim().toUpperCase());
    if (!a) return Response.json({ error: "Nincs ilyen azonosítójú jelentkezés." }, { status: 404 });
    // Csak az állapot és a jelentkezőnek szánt üzenet jut ki, személyes adat és belső jegyzet nem.
    return Response.json({ type: a.type, status: a.status, createdAt: a.createdAt, reply: a.reply ?? "" });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "A lekérdezés most nem elérhető." }, { status: 503 });
  }
}
