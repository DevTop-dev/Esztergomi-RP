"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { baseFields, getApplicationTypes, statuses, type Status } from "@/lib/applications";
import type { Application } from "@/lib/inbox";
import { collections, type CollectionName, type Entry } from "@/lib/schema";
import Content from "./Content";
import { send } from "./shared";

export function Login() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="glass mx-auto max-w-sm rounded-2xl p-8" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError("");
      try {
        const r = await send("/api/admin/session", "POST", { password });
        if (r.ok) return router.refresh();
        setError(r.error ?? "A belépés nem sikerült.");
      } catch { setError("A szerver nem érhető el."); }
      setBusy(false);
    }}>
      <label htmlFor="pw" className="mb-2 block font-bold">Admin jelszó</label>
      <input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
      {error && <p role="alert" className="mt-2 text-sm text-siren">{error}</p>}
      <button className="btn btn-solid mt-5 w-full" disabled={busy}>Belépés</button>
    </form>
  );
}

function Inbox({ items }: { items: Application[] }) {
  const applicationTypes = getApplicationTypes();
  const router = useRouter();
  const [filter, setFilter] = useState<Status | "">("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const shown = items.filter((a) => (!filter || a.status === filter) && `${a.discord} ${a.code} ${a.data.roblox}`.toLowerCase().includes(q.toLowerCase()));
  async function change(method: string, body: object) {
    setError("");
    const r = await send("/api/admin/applications", method, body);
    if (!r.ok) setError(r.error ?? "A módosítás nem sikerült.");
    router.refresh();
  }
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <input aria-label="Keresés" placeholder="Név vagy azonosító" value={q} onChange={(e) => setQ(e.target.value)} className="input !w-64" />
        <select aria-label="Állapot szűrő" value={filter} onChange={(e) => setFilter(e.target.value as Status | "")} className="input !w-48">
          <option value="">Minden állapot</option>
          {Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <button className="btn btn-ghost" onClick={() => router.refresh()}>Frissítés</button>
      </div>
      {error && <p role="alert" className="mt-4 text-siren">{error}</p>}
      <p className="mt-5 text-sm text-mist">{shown.length} jelentkezés</p>
      <ul className="mt-3 space-y-3">
        {shown.map((a) => {
          const type = applicationTypes.find((t) => t.id === a.type);
          const fields = [...baseFields, ...(type?.fields ?? [])];
          return (
            <li key={a.id} className="glass rounded-xl">
              <details>
                <summary className="flex cursor-pointer flex-wrap items-center gap-x-5 gap-y-1 p-5">
                  <b>{a.discord}</b><span>{type?.title ?? a.type}</span>
                  <span className="text-sm text-mist">{new Date(a.createdAt).toLocaleString("hu-HU", { timeZone: "Europe/Budapest" })}</span>
                  <span className="ml-auto rounded border border-white/20 px-2 py-0.5 text-xs">{statuses[a.status]}</span>
                </summary>
                <div className="border-t border-white/10 p-5">
                  <p className="text-sm text-mist">{a.code}{!a.notified && " (Discord-értesítés nem ment ki)"}</p>
                  <dl className="mt-3 space-y-3">{fields.filter((f) => a.data[f.name]).map((f) => <div key={f.name}><dt className="text-xs text-mist">{f.label}</dt><dd className="break-words whitespace-pre-wrap">{a.data[f.name]}</dd></div>)}</dl>
                  <form key={`${a.note}|${a.reply}`} className="mt-5 grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); void change("PATCH", { id: a.id, note: f.get("note"), reply: f.get("reply") }); }}>
                    <label className="text-xs text-mist">Belső jegyzet (csak a staff látja)<textarea name="note" rows={3} maxLength={1000} defaultValue={a.note} className="input mt-1" /></label>
                    <label className="text-xs text-mist">Üzenet a jelentkezőnek (az azonosítóval lekérdezhető)<textarea name="reply" rows={3} maxLength={500} defaultValue={a.reply} className="input mt-1" /></label>
                    <Button type="submit" variant="outline" className="justify-self-start">Jegyzet és üzenet mentése</Button>
                  </form>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <select aria-label="Állapot módosítása" value={a.status} onChange={(e) => change("PATCH", { id: a.id, status: e.target.value })} className="input !w-48">
                      {Object.entries(statuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <ConfirmDialog trigger={<Button variant="outline">Törlés</Button>} title="Jelentkezés törlése" text={`Véglegesen törlöd ${a.discord} jelentkezését? Ez nem vonható vissza.`} confirm="Törlés" onConfirm={() => change("DELETE", { id: a.id })} />
                  </div>
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type Props = { apps: Application[]; content: Record<CollectionName, Entry[]> };

export function Dashboard({ apps, content }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<"overview" | "apps" | CollectionName>("overview");
  const tabs = [["overview", "Áttekintés"], ["apps", "Jelentkezések"], ...Object.entries(collections).map(([k, v]) => [k, v.label])] as [typeof tab, string][];
  const fresh = apps.filter((a) => a.status === "new").length;
  return (
    <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
      <nav aria-label="Admin menü" className="flex min-w-0 gap-2 overflow-x-auto pb-1 lg:flex-col lg:self-start">
        {tabs.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined} className={`shrink-0 cursor-pointer rounded-lg px-4 py-2.5 text-left text-sm font-bold ${tab === k ? "bg-bone text-void" : "text-mist hover:bg-white/8 hover:text-bone"}`}>
            {label}{k === "apps" && fresh > 0 ? ` (${fresh})` : ""}
          </button>
        ))}
        <button className="shrink-0 cursor-pointer rounded-lg border border-white/15 px-4 py-2.5 text-sm font-bold" onClick={async () => { await send("/api/admin/session", "DELETE"); router.refresh(); }}>Kilépés</button>
      </nav>
      <div className="min-w-0">
        {tab === "overview" ? (
          <div>
            <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {([["Új jelentkezés", fresh, "apps"], ["Folyamatban", apps.filter((a) => a.status === "review").length, "apps"], ["Frakció", content.factions.length, "factions"], ["Staff tag", content.staff.length, "staff"], ["Szabályrész", content.rules.length, "rules"], ["Hír", content.news.length, "news"], ["Esemény", content.events.length, "events"], ["Partner", content.partners.length, "partners"]] as const).map(([label, n, to]) => (
                <button key={label} onClick={() => setTab(to)} className="glass cursor-pointer rounded-xl p-5 text-left hover:border-white/40"><dd className="font-display text-4xl font-extrabold tabular-nums">{n}</dd><dt className="text-sm text-mist">{label}</dt></button>
              ))}
            </dl>
            <p className="mt-6 max-w-[60ch] text-sm text-mist">A frakciókat, a staffot, a szabályzatot, a híreket, az eseményeket és a partnereket itt tudod feltölteni. A Discord-meghívót a Beállítások alatt adhatod meg.</p>
          </div>
        ) : tab === "apps" ? <Inbox items={apps} /> : <Content key={tab} col={tab} items={content[tab]} />}
      </div>
    </div>
  );
}
