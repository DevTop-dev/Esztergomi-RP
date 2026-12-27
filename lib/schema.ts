/** A szerkeszthető tartalomtípusok leírása. Ebből épül az admin űrlap és a szerveroldali ellenőrzés is. */
export type FieldDef = {
  name: string; label: string; hint?: string;
  kind: "text" | "textarea" | "lines" | "select" | "boolean" | "number" | "datetime" | "date" | "image" | "url";
  options?: string[]; required?: boolean; max?: number; default?: string | boolean | number;
};
export type CollectionDef = { label: string; one: string; title: string; fields: FieldDef[] };

export const accents = ["Kék", "Piros", "Fehér", "Arany", "Zöld"];
export const accentColor: Record<string, string> = { Kék: "#3d7bff", Piros: "#ff3b4a", Fehér: "#eef0f2", Arany: "#d9b25f", Zöld: "#3fcf8e" };
export const staffSections = ["Vezetőség", "Moderátorok", "Segítők"];

export const collections = {
  factions: {
    label: "Frakciók", one: "frakció", title: "name",
    fields: [
      { name: "name", label: "Név", kind: "text", required: true, max: 60, hint: "Pontosan úgy, ahogy a Discordon szerepel." },
      { name: "tagline", label: "Rövid jelmondat", kind: "text", max: 140 },
      { name: "description", label: "Bemutatkozás", kind: "textarea", required: true, max: 3000 },
      { name: "duties", label: "Feladatok", kind: "lines", max: 1500, hint: "Soronként egy." },
      { name: "requirements", label: "Felvételi feltételek", kind: "lines", max: 1500, hint: "Soronként egy." },
      { name: "leader", label: "Frakcióvezető", kind: "text", max: 60 },
      { name: "accent", label: "Kiemelőszín", kind: "select", options: accents, default: "Kék" },
      { name: "emblem", label: "Embléma", kind: "image", hint: "Négyzetes, átlátszó hátterű kép a legjobb." },
      { name: "cover", label: "Borítókép", kind: "image", hint: "Fekvő kép, például játékbeli felvétel." },
      { name: "recruiting", label: "Jelenleg lehet jelentkezni", kind: "boolean", default: true },
      { name: "order", label: "Sorrend", kind: "number", default: 10 },
    ],
  },
  staff: {
    label: "Staff", one: "staff tag", title: "name",
    fields: [
      { name: "name", label: "Név", kind: "text", required: true, max: 60 },
      { name: "rank", label: "Rang", kind: "text", required: true, max: 60 },
      { name: "section", label: "Szekció", kind: "select", options: staffSections, required: true, default: "Moderátorok" },
      { name: "bio", label: "Bemutatkozás", kind: "textarea", max: 600 },
      { name: "discord", label: "Discord-név", kind: "text", max: 40 },
      { name: "avatar", label: "Profilkép", kind: "image" },
      { name: "order", label: "Sorrend", kind: "number", default: 10 },
    ],
  },
  rules: {
    label: "Szabályzat", one: "szabályrész", title: "title",
    fields: [
      { name: "category", label: "Kategória", kind: "text", required: true, max: 60, hint: "Az azonos nevű részek egy kategóriába kerülnek." },
      { name: "title", label: "A rész címe", kind: "text", required: true, max: 100 },
      { name: "points", label: "Szabálypontok", kind: "lines", required: true, max: 8000, hint: "Soronként egy pont; a számozás automatikus." },
      { name: "order", label: "Sorrend", kind: "number", default: 10 },
    ],
  },
  news: {
    label: "Hírek", one: "hír", title: "title",
    fields: [
      { name: "title", label: "Cím", kind: "text", required: true, max: 120 },
      { name: "category", label: "Típus", kind: "select", options: ["Hír", "Közlemény", "Frissítés"], required: true, default: "Hír" },
      { name: "summary", label: "Rövid összefoglaló", kind: "textarea", required: true, max: 280 },
      { name: "body", label: "Teljes szöveg", kind: "textarea", max: 8000 },
      { name: "date", label: "Dátum", kind: "date", required: true },
      { name: "cover", label: "Borítókép", kind: "image" },
      { name: "pinned", label: "Kiemelt", kind: "boolean", default: false },
      { name: "toDiscord", label: "Küldje ki a Discordra is (csak létrehozáskor)", kind: "boolean", default: false },
    ],
  },
  events: {
    label: "Események", one: "esemény", title: "title",
    fields: [
      { name: "title", label: "Cím", kind: "text", required: true, max: 120 },
      { name: "start", label: "Kezdés (magyar idő)", kind: "datetime", required: true },
      { name: "end", label: "Befejezés (magyar idő)", kind: "datetime" },
      { name: "location", label: "Helyszín", kind: "text", max: 100 },
      { name: "faction", label: "Szervező frakció", kind: "text", max: 60 },
      { name: "description", label: "Leírás", kind: "textarea", max: 2000 },
      { name: "cover", label: "Borítókép", kind: "image" },
    ],
  },
  partners: {
    label: "Partnerek", one: "partner", title: "name",
    fields: [
      { name: "name", label: "Név", kind: "text", required: true, max: 80 },
      { name: "description", label: "Leírás", kind: "textarea", max: 500 },
      { name: "url", label: "Hivatkozás", kind: "url", max: 300 },
      { name: "logo", label: "Logó", kind: "image" },
      { name: "order", label: "Sorrend", kind: "number", default: 10 },
    ],
  },
  settings: {
    label: "Beállítások", one: "beállítás", title: "id",
    fields: [
      { name: "discordInvite", label: "Discord-meghívó", kind: "url", max: 120, hint: "https://discord.gg/… Állandó, le nem járó meghívó." },
      { name: "about", label: "Bemutatkozás a Rólunk oldalon", kind: "textarea", max: 3000 },
      { name: "contactEmail", label: "Kapcsolati e-mail", kind: "text", max: 120 },
    ],
  },
} satisfies Record<string, CollectionDef>;

export type CollectionName = keyof typeof collections;
export type Entry = { id: string; createdAt: string; [k: string]: any };

/** "2027-01-05T19:00" magyar helyi időt UTC időponttá alakít. */
export function budapestToDate(local: string) {
  const asUtc = new Date(local + ":00Z");
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(asUtc).map((p) => [p.type, p.value]));
  const shown = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(asUtc.getTime() - (shown - asUtc.getTime()));
}

export const slugify = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "elem";

export function validateEntry(name: CollectionName, input: Record<string, unknown>) {
  const errors: Record<string, string> = {};
  const data: Record<string, string | number | boolean> = {};
  for (const f of collections[name].fields as FieldDef[]) {
    const raw = input[f.name];
    if (f.kind === "boolean") { data[f.name] = raw === true; continue; }
    if (f.kind === "number") { const n = Number(raw ?? f.default ?? 0); data[f.name] = Number.isFinite(n) ? Math.max(-9999, Math.min(9999, Math.round(n))) : 0; continue; }
    const v = typeof raw === "string" ? raw.trim() : "";
    if (!v) { if (f.required) errors[f.name] = "Kötelező mező."; data[f.name] = ""; continue; }
    if (v.length > (f.max ?? 300)) errors[f.name] = `Legfeljebb ${f.max} karakter.`;
    else if (f.kind === "select" && !f.options!.includes(v)) errors[f.name] = "Érvénytelen választás.";
    else if (f.kind === "url" && !/^https:\/\/[^\s]+$/i.test(v)) errors[f.name] = "https:// kezdetű címet adj meg.";
    else if (f.kind === "image" && !/^\/api\/media\/[0-9a-f-]{36}$/.test(v)) errors[f.name] = "Töltsd fel a képet újra.";
    else if (f.kind === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(v)) errors[f.name] = "Érvénytelen dátum.";
    else if (f.kind === "datetime" && (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) || isNaN(budapestToDate(v).getTime()))) errors[f.name] = "Érvénytelen időpont.";
    data[f.name] = v;
  }
  if (name === "events" && data.end && data.end < data.start) errors.end = "A befejezés nem lehet a kezdés előtt.";
  return { errors, data };
}
