/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { accentColor, type Entry } from "@/lib/schema";
import { Mark, Skyline } from "./Art";

export const huDate = (d: string, opts: Intl.DateTimeFormatOptions = { year: "numeric", month: "long", day: "numeric" }) =>
  new Intl.DateTimeFormat("hu-HU", { ...opts, timeZone: "UTC" }).format(new Date(d.length === 10 ? d + "T00:00:00Z" : d + ":00Z"));

export const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
export const lines = (s?: string) => (s ?? "").split("\n").map((l) => l.trim()).filter(Boolean);

export function Emblem({ faction, className = "size-20" }: { faction: Entry; className?: string }) {
  const c = accentColor[faction.accent] ?? accentColor.Kék;
  if (faction.emblem) return <img src={faction.emblem} alt={`${faction.name} emblémája`} className={`${className} object-contain drop-shadow-xl`} />;
  // Saját kép hiányában a névből készül pajzs.
  return (
    <span className={`${className} relative grid place-items-center`} aria-hidden>
      <svg viewBox="0 0 100 112" className="absolute inset-0 size-full"><path d="M50 3 95 19v38c0 27-19 43-45 52C24 100 5 84 5 57V19Z" fill="#0b0e13" stroke={c} strokeWidth="4" /></svg>
      <span className="relative font-display text-xl font-extrabold">{initials(faction.name)}</span>
    </span>
  );
}

export function FactionGrid({ items }: { items: Entry[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((f) => {
        const c = accentColor[f.accent] ?? accentColor.Kék;
        return (
          <li key={f.id} className="spot group relative flex min-h-[25rem] flex-col justify-end overflow-hidden rounded-3xl border border-white/10 bg-graphite transition-transform duration-500 hover:-translate-y-1.5">
            {f.cover ? <img src={f.cover} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-105" />
              : <><div className="absolute inset-0 opacity-35" style={{ background: `radial-gradient(90% 60% at 80% 0%, ${c}, transparent)` }} /><Skyline className="absolute inset-x-0 top-16 h-32 w-full opacity-40" /></>}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/75 to-transparent" />
            <div className="relative p-6">
              <Emblem faction={f} />
              <h3 className="mt-4 text-2xl font-bold"><Link href={`/frakciok/${f.slug}`} className="after:absolute after:inset-0">{f.name}</Link></h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-bone/75">{f.tagline || f.description}</p>
              <div className="mt-4 flex items-center gap-2 text-xs font-bold text-mist">
                <span className="size-2 rounded-full" style={{ background: f.recruiting ? "#34d399" : "#6b7280" }} />
                {f.recruiting ? "Jelentkezés nyitva" : "Jelentkezés zárva"}
              </div>
              <div className="mt-4 h-0.5 w-12 transition-all duration-500 group-hover:w-full" style={{ background: c }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function NewsGrid({ items }: { items: Entry[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((n, i) => (
        <li key={n.id} className={`spot glass group relative flex flex-col overflow-hidden rounded-2xl ${i === 0 && items.length > 2 ? "lg:col-span-2 lg:row-span-2" : ""}`}>
          {n.cover && <div className="overflow-hidden"><img src={n.cover} alt="" loading="lazy" className={`w-full object-cover transition duration-700 group-hover:scale-105 ${i === 0 && items.length > 2 ? "h-52 lg:h-80" : "h-44"}`} /></div>}
          <div className="flex flex-1 flex-col p-6">
            <p className="text-xs text-mist">{n.category}, {huDate(n.date)}{n.pinned ? ", kiemelt" : ""}</p>
            <h3 className="mt-2 text-xl font-bold"><Link href={`/hirek/${n.slug}`} className="after:absolute after:inset-0">{n.title}</Link></h3>
            <p className="mt-2 text-sm leading-relaxed text-mist">{n.summary}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
