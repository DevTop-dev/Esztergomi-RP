"use client";
import { ChevronDown, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Entry } from "@/lib/schema";

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Rules({ sections }: { sections: Entry[] }) {
  const categories = [...new Set(sections.map((s) => s.category as string))];
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string[]>(sections[0] ? [sections[0].id] : []);
  const needle = fold(q.trim());

  const found = categories.flatMap((c, ci) => sections.filter((s) => s.category === c).map((s, si) => {
    const n = `${ci + 1}.${si + 1}`;
    const items = String(s.points).split("\n").map((t) => t.trim()).filter(Boolean).map((text, j) => ({ text, n: `${n}.${j + 1}` }))
      .filter((r) => !needle || fold(`${s.category} ${s.title} ${r.text}`).includes(needle));
    return { id: s.id, category: c, title: s.title as string, n, items };
  })).filter((s) => (!cat || s.category === cat) && (!needle || s.items.length));

  // A megosztott #szakasz hivatkozás kinyitja a célt.
  useEffect(() => {
    const id = location.hash.slice(1);
    if (sections.some((s) => s.id === id)) { setOpen([id]); setTimeout(() => document.getElementById(id)?.scrollIntoView(), 100); }
  }, [sections]);

  const chip = (label: string, value: string) => (
    <button key={label} onClick={() => setCat(value)} aria-pressed={cat === value} className={`shrink-0 cursor-pointer rounded-lg border px-4 py-2.5 text-left text-sm font-bold transition-colors ${cat === value ? "border-bone bg-bone text-void" : "border-white/12 text-mist hover:border-white/40 hover:text-bone"}`}>{label}</button>
  );
  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <label className="relative block">
          <span className="sr-only">Keresés a szabályzatban</span>
          <Search aria-hidden className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mist" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keresés a szabályok közt" className="input !pl-10" />
        </label>
        <div role="group" aria-label="Kategóriák" className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:flex-col">
          {chip("Minden kategória", "")}{categories.map((c) => chip(c, c))}
        </div>
        <button onClick={() => setOpen(open.length ? [] : found.map((f) => f.id))} className="mt-3 cursor-pointer text-sm underline">{open.length ? "Mind bezárása" : "Mind kinyitása"}</button>
      </aside>
      <div aria-live="polite" className="space-y-3">
        {!found.length && <p className="lead">Nincs találat erre: „{q}”. Próbálj rövidebb kifejezést.</p>}
        {found.map((s) => {
          const on = !!needle || open.includes(s.id);
          return (
            <section key={s.id} id={s.id} className="glass scroll-mt-28 overflow-hidden rounded-2xl">
              <h2>
                <button aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== s.id) : [...open, s.id])} className="flex w-full cursor-pointer items-center gap-4 p-5 text-left sm:p-6">
                  <span className="font-display text-lg font-bold text-mist tabular-nums">{s.n}</span>
                  <span className="min-w-0 flex-1"><span className="block text-lg font-bold sm:text-xl">{s.title}</span><span className="block font-sans text-xs font-normal tracking-normal text-mist">{s.category}, {s.items.length} pont</span></span>
                  <ChevronDown aria-hidden className={`shrink-0 transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
                </button>
              </h2>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.ol initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                    {s.items.map((r) => (
                      <li key={r.n} className="flex gap-4 border-t border-white/8 px-5 py-4 sm:px-6">
                        <span className="w-12 shrink-0 text-sm font-bold text-mist tabular-nums">{r.n}</span>
                        <p className="max-w-[70ch] leading-relaxed break-words">{r.text}</p>
                      </li>
                    ))}
                  </motion.ol>
                )}
              </AnimatePresence>
            </section>
          );
        })}
      </div>
    </div>
  );
}
