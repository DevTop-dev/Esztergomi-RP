"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, LoaderCircle, MessageSquare, Shield, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { baseFields, getApplicationTypes, validate, type Field } from "@/lib/applications";

const icons: Record<string, typeof Users> = { frakcio: Users, staff: Shield, kerdes: MessageSquare };
const steps = ["Lehetőség", "Rólad", "Kérdések", "Ellenőrzés"];
const KEY = "erp-jelentkezes";

export default function ApplyForm({ recruiting }: { recruiting: string[] }) {
  const applicationTypes = getApplicationTypes(recruiting);
  const [saved, setSaved] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [type, setType] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<{ busy?: boolean; error?: string; code?: string }>({});
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const current = applicationTypes.find((t) => t.id === type);
  const all = [...baseFields, ...(current?.fields ?? [])];

  useEffect(() => {
    let draft: { type?: string; values?: Record<string, string> } | null = null;
    try { draft = JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch {}
    const params = new URLSearchParams(location.search);
    const q = params.get("tipus"), faction = params.get("frakcio");
    const v = { ...draft?.values };
    if (faction && recruiting.includes(faction)) v.faction = faction;
    setValues(v);
    setType(applicationTypes.some((t) => t.id === q) ? q! : draft?.type ?? "");
    setReady(true);
  }, []);
  // Automatikus mentés a böngészőbe: bezárás után is folytatható.
  useEffect(() => {
    if (!ready || (!type && !Object.values(values).some(Boolean))) return;
    const t = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify({ type, values })); setSaved(new Date().toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" })); } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [type, values, ready]);
  const clear = () => {
    try { localStorage.removeItem(KEY); } catch {}
    setValues({}); setType(""); setErrors({}); setSaved(null); setConsent(false); go(0);
  };

  const go = (n: number) => { moved.current = true; setState({}); setStep(n); };
  function next() {
    if (step === 0) return current ? go(1) : setErrors({ type: "Válassz egy lehetőséget." });
    const fields = step === 1 ? baseFields : current!.fields;
    const e = validate(fields, values).errors;
    setErrors(e);
    if (Object.keys(e).length) return void document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
    go(step + 1);
  }
  async function send() {
    if (!consent) return setState({ error: "A beküldéshez fogadd el az adatkezelési tájékoztatót." });
    setState({ busy: true });
    try {
      const r = await fetch("/api/applications", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type, values, consent, website }) });
      const j = await r.json();
      if (r.ok) {
        try { localStorage.removeItem(KEY); } catch {}
        setReady(false);
        return setState({ code: j.code });
      }
      if (j.fields) {
        setErrors(j.fields);
        setStep(baseFields.some((f) => j.fields[f.name]) ? 1 : 2);
      }
      setState({ error: j.error });
    } catch {
      setState({ error: "Nem sikerült elérni a szervert. Ellenőrizd a kapcsolatot, majd küldd el újra." });
    }
  }

  const input = (f: Field) => {
    const id = `f-${f.name}`;
    const v = values[f.name] ?? "";
    const set = (x: string) => { setValues((p) => ({ ...p, [f.name]: x })); setErrors((p) => { const { [f.name]: _, ...rest } = p; return rest; }); };
    const common = { id, name: f.name, value: v, "aria-invalid": !!errors[f.name], "aria-describedby": `${id}-h` };
    return (
      <div key={f.name}>
        <label htmlFor={id} className="mb-2 block text-sm font-bold">{f.label}</label>
        {f.kind === "textarea" ? <Textarea {...common} rows={5} maxLength={f.max} onChange={(e) => set(e.target.value)} />
          : f.kind === "select" ? (
            <Select value={v} onValueChange={(x) => x && set(x)}>
              <SelectTrigger id={id} aria-invalid={!!errors[f.name]} aria-describedby={`${id}-h`}><SelectValue placeholder="Válassz…" /></SelectTrigger>
              <SelectContent>{f.options!.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
            </Select>
          ) : <Input {...common} maxLength={f.max} autoComplete="off" onChange={(e) => set(e.target.value)} />}
        <div id={`${id}-h`} className="mt-1.5 flex justify-between gap-4 text-xs">
          {errors[f.name] ? <motion.span role="alert" initial={{ x: -8 }} animate={{ x: 0 }} className="text-siren">{errors[f.name]}</motion.span> : <span className="text-mist">{f.hint}</span>}
          {f.kind === "textarea" && <span className="shrink-0 text-mist tabular-nums">{v.trim().length}/{f.max}{f.min && v.trim().length < f.min ? `, legalább ${f.min}` : ""}</span>}
        </div>
      </div>
    );
  };

  if (state.code)
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} role="status" className="glass mx-auto max-w-xl rounded-3xl p-10 text-center">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }} className="mx-auto grid size-20 place-items-center rounded-full bg-bone text-void"><Check size={36} /></motion.span>
        <h2 className="mt-6 text-3xl font-bold">Jelentkezés elküldve</h2>
        <p className="mt-3 text-mist">A vezetőség megkapta. Jegyezd fel az azonosítót: lentebb ezzel nézheted meg, hol tart az elbírálás.</p>
        <button onClick={() => navigator.clipboard.writeText(state.code!).then(() => setCopied(true)).catch(() => {})} className="btn btn-ghost mt-6 !text-lg tabular-nums">{state.code} <Copy size={18} aria-hidden /></button>
        <p aria-live="polite" className="mt-2 h-5 text-sm text-mist">{copied ? "Kimásolva" : ""}</p>
        <Link href="/" className="btn btn-solid mt-4">Vissza a főoldalra</Link>
      </motion.div>
    );

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (step < 3) next(); else void send(); }} className="glass mx-auto max-w-3xl rounded-3xl p-5 sm:p-10">
      <ol className="grid grid-cols-4 gap-2" aria-label="Lépések">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <div className="h-1 overflow-hidden rounded bg-white/10"><motion.div className="h-full origin-left bg-bone" animate={{ scaleX: i <= step ? 1 : 0 }} initial={false} /></div>
            <button type="button" disabled={i >= step} onClick={() => go(i)} className={`mt-2 text-xs font-bold ${i === step ? "text-bone" : "text-mist"} ${i !== step ? "max-sm:sr-only" : ""}`}>{i + 1}. {s}</button>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex min-h-5 justify-between gap-3 text-xs text-mist">
        <span aria-live="polite">{saved ? `Piszkozat mentve ezen az eszközön, ${saved}` : ""}</span>
        {saved && <button type="button" onClick={clear} className="cursor-pointer underline">Piszkozat törlése</button>}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} ref={panel} tabIndex={-1} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
          onAnimationComplete={() => moved.current && panel.current?.focus({ preventScroll: true })} className="mt-4 outline-none">
          {step === 0 && (
            <fieldset>
              <legend className="mb-5 font-display text-2xl font-bold">Mire jelentkezel?</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {applicationTypes.map((t) => {
                  const Icon = icons[t.id] ?? MessageSquare;
                  return (
                    <label key={t.id} className="spot relative cursor-pointer rounded-2xl border border-white/12 bg-black/30 p-5 transition has-checked:border-bone has-checked:bg-white/10 has-focus-visible:outline-2 has-focus-visible:outline-patrol">
                      <input type="radio" name="tipus" className="sr-only" checked={type === t.id} onChange={() => { setType(t.id); setErrors({}); }} />
                      <Icon aria-hidden className="size-7" />
                      <span className="mt-4 block font-display font-bold">{t.title}</span>
                      <span className="mt-1 block text-sm text-mist">{t.text}</span>
                    </label>
                  );
                })}
              </div>
              {errors.type && <p role="alert" className="mt-3 text-sm text-siren">{errors.type}</p>}
            </fieldset>
          )}
          {step === 1 && <div className="space-y-5"><h2 className="text-2xl font-bold">Rólad</h2>{baseFields.map(input)}</div>}
          {step === 2 && current && <div className="space-y-5"><h2 className="text-2xl font-bold">{current.title}</h2>{current.fields.map(input)}</div>}
          {step === 3 && current && (
            <div>
              <h2 className="text-2xl font-bold">Ellenőrzés</h2>
              <dl className="mt-5 divide-y divide-white/10">
                <div className="py-3"><dt className="text-xs text-mist">Lehetőség</dt><dd>{current.title}</dd></div>
                {all.map((f) => <div key={f.name} className="py-3"><dt className="text-xs text-mist">{f.label}</dt><dd className="break-words whitespace-pre-wrap">{values[f.name]}</dd></div>)}
              </dl>
              <label className="mt-4 flex cursor-pointer gap-3 text-sm">
                <Checkbox checked={consent} onCheckedChange={(c) => { setConsent(c === true); setState({}); }} />
                <span>Elolvastam és elfogadom az <Link href="/adatkezeles" target="_blank" className="underline">adatkezelési tájékoztatót</Link>.</span>
              </label>
              <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      {state.error && <p role="alert" className="mt-5 rounded-lg border border-siren/50 bg-siren/10 p-4 text-sm">{state.error}</p>}
      <div className="mt-8 flex justify-between gap-3">
        {step > 0 ? <Button type="button" variant="outline" onClick={() => go(step - 1)}>Vissza</Button> : <span />}
        <Button type="submit" disabled={state.busy || !ready}>
          {state.busy && <LoaderCircle aria-hidden className="size-4 animate-spin" />}
          {step < 3 ? "Tovább" : state.busy ? "Küldés folyamatban" : "Jelentkezés elküldése"}
        </Button>
      </div>
    </form>
  );
}
