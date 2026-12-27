import { cookies } from "next/headers";
import { adminReady, clientKey, COOKIE, newSession, passwordMatches, sameOrigin } from "@/lib/security";
import { store } from "@/lib/store";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Tiltott kérés." }, { status: 403 });
  if (!adminReady()) return Response.json({ error: "Az admin felület nincs beállítva." }, { status: 503 });
  try {
    if (!(await store().allow(`login:${clientKey(req)}`, 8, 900)))
      return Response.json({ error: "Túl sok próbálkozás. Várj 15 percet." }, { status: 429 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "Az adattár nem érhető el." }, { status: 503 });
  }
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (typeof password !== "string" || !passwordMatches(password))
    return Response.json({ error: "Hibás jelszó." }, { status: 401 });
  const s = newSession();
  (await cookies()).set(COOKIE, s.value, {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: s.maxAge,
    secure: new URL(req.headers.get("origin")!).protocol === "https:",
  });
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Tiltott kérés." }, { status: 403 });
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
