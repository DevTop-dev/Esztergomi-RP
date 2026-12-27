"use client";
import { Search } from "lucide-react";
import { useState } from "react";
import type { RuleSection } from "@/content/rules";

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export default function Rules({ sections }: { sections: RuleSection[] }) {
  const [q, setQ] = useState("");
  const needle = fold(q.trim());
  const found = sections.map((s, i) => ({
    ...s, n: i + 1,
    items: s.rules.map((text, j) => ({ text, n: `${i + 1}.${j + 1}` })).filter((r) => !needle || fold(s.title + " " + r.text).includes(needle)),
  })).filter((s) => !needle || s.items.length);
  return (
    <div className="grid gap-10 lg:grid-cols-[17rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <label className="relative block">
          <span className="sr-only">Keresés a szabályzatban</span>
          <Search aria-hidden className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mist" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keresés a szabályok közt" className="input !pl-10" />
        </label>
        <nav aria-label="Fejezetek" className="mt-4 max-lg:hidden">
          {found.map((s) => <a key={s.id} href={`#${s.id}`} className="block border-l border-white/10 py-2 pl-4 text-sm text-mist hover:border-bone hover:text-bone">{s.n}. {s.title}</a>)}
        </nav>
      </aside>
      <div aria-live="polite">
        {!found.length && <p className="lead">Nincs találat erre: „{q}”. Próbálj rövidebb kifejezést.</p>}
        {found.map((s) => (
          <section key={s.id} id={s.id} className="mb-14 scroll-mt-28">
            <h2 className="text-2xl font-bold sm:text-3xl">{s.n}. {s.title}</h2>
            {s.intro && <p className="lead mt-3">{s.intro}</p>}
            <ol className="mt-6 space-y-2">
              {s.items.map((r) => (
                <li key={r.n} id={`p${r.n}`} className="glass spot relative flex gap-4 rounded-xl p-5">
                  <a href={`#p${r.n}`} className="w-10 shrink-0 font-display font-bold text-mist tabular-nums">{r.n}</a>
                  <p className="max-w-[70ch] leading-relaxed">{r.text}</p>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
