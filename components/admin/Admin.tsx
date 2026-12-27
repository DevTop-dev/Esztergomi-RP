"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { applicationTypes, baseFields, statuses, type Status } from "@/lib/applications";
import type { Application } from "@/lib/db";

const send = (url: string, method: string, body?: object) =>
  fetch(url, { method, headers: { "content-type": "application/json" }, body: body && JSON.stringify(body) });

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
        setError((await r.json()).error);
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

export function Dashboard({ items }: { items: Application[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Status | "">("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const shown = items.filter((a) => (!filter || a.status === filter) && `${a.discord} ${a.code} ${a.data.roblox}`.toLowerCase().includes(q.toLowerCase()));
  async function change(method: string, body: object) {
    setError("");
    const r = await send("/api/admin/applications", method, body).catch(() => null);
    if (!r?.ok) setError(r?.status === 401 ? "A munkamenet lejárt, lépj be újra." : "A módosítás nem sikerült.");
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
        <button className="btn btn-ghost ml-auto" onClick={async () => { await send("/api/admin/session", "DELETE"); router.refresh(); }}>Kilépés</button>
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
                  <div className="mt-5 flex flex-wrap gap-3">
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
