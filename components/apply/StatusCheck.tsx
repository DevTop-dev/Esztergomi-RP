"use client";
import { useState } from "react";
import { statuses, type Status } from "@/lib/applications";

type Result = { status: Status; createdAt: string; reply: string };

export default function StatusCheck() {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  return (
    <div className="glass mx-auto max-w-3xl rounded-3xl p-6 sm:p-10">
      <h2 className="text-2xl font-bold">Hol tart a jelentkezésem?</h2>
      <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setError(""); setResult(null);
        try {
          const r = await fetch("/api/applications/status", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) });
          const j = await r.json();
          if (r.ok) setResult(j); else setError(j.error);
        } catch { setError("A szerver nem érhető el."); }
        setBusy(false);
      }}>
        <label htmlFor="code" className="sr-only">Azonosító</label>
        <input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ERP-1A2B3C4D" autoComplete="off" className="input uppercase" />
        <button className="btn btn-ghost shrink-0" disabled={busy || !code.trim()}>Lekérdezés</button>
      </form>
      <div aria-live="polite">
        {error && <p className="mt-3 text-sm text-siren">{error}</p>}
        {result && (
          <div className="mt-5 rounded-xl border border-white/15 p-5">
            <p className="text-2xl font-bold">{statuses[result.status]}</p>
            <p className="text-sm text-mist">Beküldve: {new Date(result.createdAt).toLocaleDateString("hu-HU", { timeZone: "Europe/Budapest" })}</p>
            {result.reply && <p className="prose-lines mt-3">{result.reply}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
