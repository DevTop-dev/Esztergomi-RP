"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Faction } from "@/content/factions";
import { Mark, Skyline } from "./Art";

export default function Factions({ items }: { items: Faction[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  if (!items.length)
    return (
      <div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3" aria-hidden>
          {["#3d7bff", "#eef0f2", "#ff3b4a"].map((c, i) => (
            <div key={c} className={`arch spot glass relative h-80 overflow-hidden ${i === 1 ? "sm:-translate-y-6" : "max-sm:hidden"}`}>
              <div className="absolute inset-0 opacity-25" style={{ background: `radial-gradient(80% 60% at 50% 100%, ${c}, transparent)` }} />
              <Mark className="absolute top-20 left-1/2 size-20 -translate-x-1/2 text-white/25" />
              <Skyline className="absolute inset-x-0 bottom-0 h-28 w-full opacity-50" />
            </div>
          ))}
        </div>
        <p className="mt-6 text-center font-display text-2xl font-bold">A frakciók bemutatása hamarosan érkezik</p>
        <p className="mx-auto mt-2 max-w-md text-center text-mist">Addig a Discord-szerveren találod meg őket.</p>
      </div>
    );
  return (
    <div className="flex flex-col gap-3 lg:h-[34rem] lg:flex-row">
      {items.map((f) => {
        const on = open === f.id;
        const accent = f.accent ?? "#3d7bff";
        return (
          <motion.article layout key={f.id} onMouseEnter={() => matchMedia("(pointer: fine) and (min-width: 1024px)").matches && setOpen(f.id)}
            className={`spot relative min-h-28 overflow-hidden rounded-2xl border border-white/12 bg-graphite ${on ? "lg:flex-[5]" : "lg:flex-1"}`}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}>
            {f.image ? <img src={f.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
              : <><div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(90% 70% at 70% 0%, ${accent}, transparent)` }} /><Skyline className="absolute inset-x-0 top-10 h-40 w-full opacity-40" /></>}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
            <div className="relative flex h-full flex-col justify-end p-6">
              <h3 className="text-xl font-bold lg:text-2xl">
                <button onClick={() => setOpen(on ? null : f.id)} onFocus={() => setOpen(f.id)} aria-expanded={on} className="flex w-full items-center justify-between gap-3 text-left after:absolute after:inset-0">
                  {f.name}<ChevronDown aria-hidden className={`size-5 shrink-0 transition-transform lg:hidden ${on ? "rotate-180" : ""}`} />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="relative overflow-hidden">
                    <p className="pt-3 font-semibold">{f.summary}</p>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-mist">{f.description}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">{f.details.map((d) => <li key={d} className="rounded border border-white/15 bg-black/40 px-3 py-1 text-xs">{d}</li>)}</ul>
                    {f.recruiting !== false && <Link href="/jelentkezes?tipus=frakcio" className="btn btn-solid relative z-10 mt-5">Jelentkezés a frakcióba</Link>}
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="mt-4 h-0.5 w-12" style={{ background: accent }} />
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
