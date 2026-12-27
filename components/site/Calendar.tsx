"use client";
/* eslint-disable @next/next/no-img-element */
import { CalendarPlus, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { budapestToDate, type Entry } from "@/lib/schema";
import { huDate } from "./Cards";

const months = ["január", "február", "március", "április", "május", "június", "július", "augusztus", "szeptember", "október", "november", "december"];
const pad = (n: number) => String(n).padStart(2, "0");

export default function Calendar({ events }: { events: Entry[] }) {
  const [now, setNow] = useState<Date | null>(null);
  const [month, setMonth] = useState<[number, number] | null>(null);
  const [day, setDay] = useState<string | null>(null);
  useEffect(() => { const d = new Date(); setNow(d); setMonth([d.getFullYear(), d.getMonth()]); }, []);
  if (!now || !month) return <div className="h-[30rem]" />;
  const [y, m] = month;
  const first = (new Date(y, m, 1).getDay() + 6) % 7;
  const count = new Date(y, m + 1, 0).getDate();
  const key = (d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const on = (k: string) => events.filter((e) => e.start.slice(0, 10) <= k && (e.end || e.start).slice(0, 10) >= k);
  const move = (by: number) => { const d = new Date(y, m + by, 1); setMonth([d.getFullYear(), d.getMonth()]); setDay(null); };
  const over = (e: Entry) => budapestToDate(e.end || e.start).getTime() < now.getTime();
  const list = day ? on(day) : events.filter((e) => !over(e));
  const past = day ? [] : events.filter(over).reverse().slice(0, 6);

  const card = (e: Entry) => (
    <motion.li layout key={e.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass overflow-hidden rounded-2xl">
      {e.cover && <img src={e.cover} alt="" loading="lazy" className="h-36 w-full object-cover" />}
      <div className="p-5">
        <p className="text-sm font-bold text-patrol">{huDate(e.start, { month: "long", day: "numeric", weekday: "long" })}, {e.start.slice(11)}{e.end ? `–${e.end.slice(11)}` : ""}</p>
        <h3 className="mt-1 text-xl font-bold">{e.title}</h3>
        {(e.location || e.faction) && <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-mist">{e.location && <><MapPin size={14} aria-hidden /> {e.location}</>}{e.faction && <span>Szervező: {e.faction}</span>}</p>}
        {e.description && <p className="prose-lines mt-3 text-sm text-mist">{e.description}</p>}
        {!over(e) && <a href={`/api/events/${e.id}`} className="btn btn-ghost mt-4 !min-h-10 !py-2"><CalendarPlus size={16} aria-hidden /> Naptárba</a>}
      </div>
    </motion.li>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
      <div className="glass rounded-3xl p-4 sm:p-6 lg:sticky lg:top-24">
        <div className="flex items-center justify-between">
          <button onClick={() => move(-1)} aria-label="Előző hónap" className="grid size-11 cursor-pointer place-items-center rounded-lg border border-white/15 hover:border-white/50"><ChevronLeft /></button>
          <h2 aria-live="polite" className="text-xl font-bold sm:text-2xl">{y}. {months[m]}</h2>
          <button onClick={() => move(1)} aria-label="Következő hónap" className="grid size-11 cursor-pointer place-items-center rounded-lg border border-white/15 hover:border-white/50"><ChevronRight /></button>
        </div>
        <div className="mt-5 grid grid-cols-7 gap-1 text-center text-xs text-mist">{["H", "K", "Sze", "Cs", "P", "Szo", "V"].map((d) => <span key={d}>{d}</span>)}</div>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {Array.from({ length: first }, (_, i) => <span key={`x${i}`} />)}
          {Array.from({ length: count }, (_, i) => {
            const k = key(i + 1), n = on(k).length;
            const today = k === `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
            return (
              <button key={k} onClick={() => setDay(day === k ? null : k)} aria-pressed={day === k} aria-label={`${i + 1}. nap, ${n} esemény`}
                className={`aspect-square cursor-pointer rounded-lg border text-sm transition-colors ${day === k ? "border-bone bg-bone text-void" : today ? "border-patrol" : "border-transparent hover:border-white/30"} ${n ? "bg-white/10 font-bold" : "text-mist"}`}>
                {i + 1}
                <span className="mt-0.5 flex h-1 justify-center gap-0.5">{Array.from({ length: Math.min(n, 3) }, (_, j) => <i key={j} className={`size-1 rounded-full ${j % 2 ? "bg-siren" : "bg-patrol"}`} />)}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">{day ? huDate(day) : "Közelgő események"}</h2>
          {day && <button onClick={() => setDay(null)} className="cursor-pointer text-sm underline">Összes közelgő</button>}
        </div>
        <ul className="space-y-4"><AnimatePresence mode="popLayout">{list.map(card)}</AnimatePresence></ul>
        {!list.length && <p className="lead">{day ? "Erre a napra nincs esemény." : "Most nincs meghirdetett esemény. Az új időpontok itt és a Discordon jelennek meg."}</p>}
        {past.length > 0 && <><h2 className="mt-10 mb-4 text-xl font-bold text-mist">Korábbiak</h2><ul className="space-y-4 opacity-70">{past.map(card)}</ul></>}
      </div>
    </div>
  );
}
