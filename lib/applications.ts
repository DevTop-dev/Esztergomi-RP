import { z } from "zod";
import { factions } from "@/content/factions";

export type Field = {
  name: string; label: string; hint?: string;
  kind: "text" | "textarea" | "select";
  options?: string[]; min?: number; max: number; optional?: boolean;
};

export type ApplicationType = { id: string; title: string; text: string; fields: Field[] };

const recruiting = factions.filter((f) => f.recruiting !== false).map((f) => f.name);

/** A jelentkezési lehetőségek és kérdéseik. Itt szabadon módosíthatók. */
export const applicationTypes: ApplicationType[] = [
  {
    id: "frakcio", title: "Frakció", text: "Csatlakozz egy frakcióhoz, és vállalj szerepet a városban.",
    fields: [
      recruiting.length
        ? { name: "faction", label: "Melyik frakcióba jelentkezel?", kind: "select", options: recruiting, max: 80 }
        : { name: "faction", label: "Melyik frakcióba jelentkezel?", hint: "Írd be a nevét úgy, ahogy a Discordon szerepel.", kind: "text", min: 2, max: 80 },
      { name: "experience", label: "Milyen roleplay tapasztalatod van?", kind: "textarea", min: 30, max: 800 },
      { name: "motivation", label: "Miért ezt a frakciót választod?", kind: "textarea", min: 50, max: 1000 },
    ],
  },
  {
    id: "staff", title: "Staff", text: "Segíts rendben tartani a közösséget a csapat tagjaként.",
    fields: [
      { name: "availability", label: "Hetente mennyit tudsz aktív lenni?", kind: "select", options: ["5 óránál kevesebbet", "5–10 órát", "10–20 órát", "20 óránál többet"], max: 40 },
      { name: "experience", label: "Voltál már staff valahol? Mit csináltál?", kind: "textarea", min: 20, max: 800 },
      { name: "motivation", label: "Miért szeretnél a staff csapat tagja lenni?", kind: "textarea", min: 50, max: 1000 },
      { name: "scenario", label: "Két játékos vitatkozik, és mindkettő a másikat hibáztatja. Mit teszel?", kind: "textarea", min: 50, max: 1000 },
    ],
  },
  {
    id: "kerdes", title: "Kérdés vagy megkeresés", text: "Észrevétel, együttműködés vagy bármi, amit a vezetőségnek üzennél.",
    fields: [
      { name: "subject", label: "Tárgy", kind: "text", min: 3, max: 100 },
      { name: "message", label: "Üzenet", kind: "textarea", min: 20, max: 1500 },
    ],
  },
];

export const ageGroups = ["13–15 év", "16–17 év", "18 év vagy idősebb"];

export const baseFields: Field[] = [
  { name: "discord", label: "Discord-felhasználóneved", hint: "A kisbetűs név, nem a becenév.", kind: "text", min: 2, max: 32 },
  { name: "roblox", label: "Roblox-felhasználóneved", kind: "text", min: 3, max: 20 },
  { name: "age", label: "Korosztály", kind: "select", options: ageGroups, max: 30 },
];

export function fieldSchema(f: Field) {
  if (f.kind === "select") return z.string().refine((v) => !!f.options?.includes(v), "Válassz a lehetőségek közül.");
  let s = z.string().trim().max(f.max, `Legfeljebb ${f.max} karakter lehet.`);
  s = s.min(f.min ?? 1, f.min ? `Legalább ${f.min} karaktert írj.` : "Ezt a mezőt töltsd ki.");
  if (f.name === "discord") return s.regex(/^@?[a-z0-9_.]+(#\d{4})?$/i, "Csak betű, szám, pont és aláhúzás lehet benne.");
  if (f.name === "roblox") return s.regex(/^[A-Za-z0-9_]+$/, "Csak angol betű, szám és aláhúzás lehet benne.");
  return f.optional ? z.string().trim().max(f.max) : s;
}

export function validate(fields: Field[], values: Record<string, unknown>) {
  const errors: Record<string, string> = {};
  const data: Record<string, string> = {};
  for (const f of fields) {
    const r = fieldSchema(f).safeParse(typeof values[f.name] === "string" ? values[f.name] : "");
    if (r.success) data[f.name] = r.data;
    else errors[f.name] = r.error.issues[0].message;
  }
  return { errors, data };
}

export const statuses = { new: "Új", review: "Folyamatban", accepted: "Elfogadva", rejected: "Elutasítva" } as const;
export type Status = keyof typeof statuses;
