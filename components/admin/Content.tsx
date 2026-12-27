"use client";
/* eslint-disable @next/next/no-img-element */
import { useRouter } from "next/navigation";
import { LoaderCircle, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { collections, type CollectionName, type Entry, type FieldDef } from "@/lib/schema";
import { send, shrink } from "./shared";

type Values = Record<string, any>;
const blank = (fields: FieldDef[]): Values => Object.fromEntries(fields.map((f) => [f.name, f.default ?? (f.kind === "boolean" ? false : "")]));

function ImageField({ f, value, set, onBusy }: { f: FieldDef; value: string; set: (v: string) => void; onBusy: (b: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function pick(file?: File) {
    if (!file) return;
    setBusy(true); onBusy(true); setError("");
    try {
      const r = await send("/api/admin/media", "POST", { dataUrl: await shrink(file, f.name === "cover" ? 1600 : 512) });
      if (r.ok) set(r.url!); else setError(r.error ?? "A feltöltés nem sikerült.");
    } catch { setError("Ezt a fájlt nem tudom képként megnyitni."); }
    setBusy(false); onBusy(false);
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && <img src={value} alt="Feltöltött kép" className="h-20 max-w-40 rounded-lg border border-white/15 object-contain" />}
      <label className="btn btn-ghost !min-h-10 cursor-pointer !py-2">
        {busy ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : <Upload size={16} aria-hidden />} {value ? "Csere" : "Kép kiválasztása"}
        <input id={`a-${f.name}`} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {value && <button type="button" onClick={() => set("")} className="cursor-pointer text-sm underline">Kép eltávolítása</button>}
      {error && <p role="alert" className="w-full text-sm text-siren">{error}</p>}
    </div>
  );
}

function Editor({ col, entry, done }: { col: CollectionName; entry: Entry | null; done: (msg?: string) => void }) {
  const fields = (collections[col].fields as FieldDef[]).filter((f) => !(entry && col === "news" && f.name === "toDiscord"));
  const [v, setV] = useState<Values>(() => ({ ...blank(fields), ...entry }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(0);
  const update = col === "settings" ? false : !!entry;

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setErrors({});
    const r = await send(`/api/admin/content/${col}`, update ? "PUT" : "POST", { id: entry?.id, data: v });
    setBusy(false);
    if (!r.ok) { setErrors(r.fields ?? {}); return setError(r.error ?? "A mentés nem sikerült."); }
    done(r.sent === false ? "Elmentve, de a Discordra nem ment ki (ellenőrizd a DISCORD_NEWS_WEBHOOK_URL változót)." : "Elmentve. Az oldalon legkésőbb egy percen belül látszik.");
  }

  return (
    <form noValidate onSubmit={save} className="glass space-y-5 rounded-2xl p-5 sm:p-8">
      {col !== "settings" && <h3 className="text-xl font-bold">{entry ? "Szerkesztés" : `Új ${collections[col].one}`}</h3>}
      {fields.map((f) => {
        const id = `a-${f.name}`;
        const set = (x: any) => setV((p) => ({ ...p, [f.name]: x }));
        const common = { id, value: v[f.name] ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(e.target.value), "aria-invalid": !!errors[f.name], className: "input" };
        if (f.kind === "boolean")
          return <label key={f.name} className="flex cursor-pointer items-center gap-3"><input type="checkbox" checked={!!v[f.name]} onChange={(e) => set(e.target.checked)} className="size-5 accent-white" /> {f.label}</label>;
        return (
          <div key={f.name}>
            <label htmlFor={id} className="mb-2 block text-sm font-bold">{f.label}{f.required ? " *" : ""}</label>
            {f.kind === "textarea" || f.kind === "lines" ? <textarea {...common} rows={f.kind === "lines" ? 7 : 5} maxLength={f.max} />
              : f.kind === "select" ? <select {...common}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>
              : f.kind === "image" ? <ImageField f={f} value={v[f.name]} set={set} onBusy={(b) => setUploading((n) => n + (b ? 1 : -1))} />
              : <input {...common} maxLength={f.max} type={f.kind === "datetime" ? "datetime-local" : f.kind === "date" ? "date" : f.kind === "number" ? "number" : "text"} />}
            {errors[f.name] ? <p role="alert" className="mt-1 text-xs text-siren">{errors[f.name]}</p> : f.hint && <p className="mt-1 text-xs text-mist">{f.hint}</p>}
          </div>
        );
      })}
      {error && <p role="alert" className="text-sm text-siren">{error}</p>}
      <div className="flex gap-3">
        <button className="btn btn-solid" disabled={busy || uploading > 0}>{busy ? "Mentés folyamatban" : "Mentés"}</button>
        {col !== "settings" && <button type="button" className="btn btn-ghost" onClick={() => done()}>Mégse</button>}
      </div>
    </form>
  );
}

export default function Content({ col, items }: { col: CollectionName; items: Entry[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Entry | null | undefined>(undefined);
  const [msg, setMsg] = useState("");
  const def = collections[col];
  const done = (m?: string) => { setEditing(undefined); setMsg(m ?? ""); if (m) router.refresh(); };

  if (col === "settings")
    return <div className="max-w-2xl">{msg && <p role="status" className="mb-4">{msg}</p>}<Editor key={JSON.stringify(items[0] ?? {})} col={col} entry={items[0] ?? null} done={done} /></div>;

  return (
    <div className="max-w-3xl">
      {msg && <p role="status" className="mb-4 rounded-lg border border-white/20 p-3 text-sm">{msg}</p>}
      {editing !== undefined ? <Editor key={editing?.id ?? "new"} col={col} entry={editing} done={done} /> : (
        <>
          <button className="btn btn-solid" onClick={() => { setMsg(""); setEditing(null); }}><Plus size={16} aria-hidden /> Új {def.one}</button>
          {!items.length && <p className="mt-5 text-mist">Még nincs bejegyzés. Amit itt felveszel, az jelenik meg a nyilvános oldalon.</p>}
          <ul className="mt-5 space-y-3">
            {items.map((it) => (
              <li key={it.id} className="glass flex flex-wrap items-center gap-3 rounded-xl p-4">
                <span className="min-w-0 flex-1"><b className="block break-words">{it[def.title]}</b><span className="text-sm text-mist">{it.category || it.section || it.rank || it.start?.replace("T", " ") || it.tagline}</span></span>
                <Button variant="outline" onClick={() => { setMsg(""); setEditing(it); }}><Pencil size={15} aria-hidden /> Szerkesztés</Button>
                <ConfirmDialog trigger={<Button variant="outline" aria-label={`${it[def.title]} törlése`}><Trash2 size={15} aria-hidden /></Button>} title="Törlés" text={`Véglegesen törlöd: ${it[def.title]}? Ez nem vonható vissza.`} confirm="Törlés"
                  onConfirm={async () => { const r = await send(`/api/admin/content/${col}`, "DELETE", { id: it.id }); setMsg(r.ok ? "Törölve." : r.error ?? "A törlés nem sikerült."); router.refresh(); }} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
