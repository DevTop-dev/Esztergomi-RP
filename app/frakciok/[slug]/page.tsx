/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { Emblem, FactionGrid, huDate, lines } from "@/components/site/Cards";
import { Skyline } from "@/components/site/Art";
import { getEvents, getFactions } from "@/lib/content";
import { accentColor } from "@/lib/schema";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await getFactions()).find((f) => f.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = await find((await params).slug);
  return f ? { title: f.name, description: (f.tagline || f.description).slice(0, 160), alternates: { canonical: `/frakciok/${f.slug}` } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const all = await getFactions();
  const f = all.find((x) => x.slug === slug);
  if (!f) notFound();
  const c = accentColor[f.accent] ?? accentColor.Kék;
  const events = (await getEvents()).filter((e) => e.faction && e.faction.toLowerCase() === f.name.toLowerCase() && e.start >= new Date().toISOString().slice(0, 10)).slice(0, 4);
  const others = all.filter((x) => x.id !== f.id).slice(0, 3);
  const list = (title: string, items: string[]) => items.length > 0 && (
    <section className="glass rounded-2xl p-6 sm:p-8">
      <h2 className="text-2xl font-bold">{title}</h2>
      <ul className="mt-4 space-y-3">{items.map((t, i) => <li key={i} className="flex gap-3 text-bone/85"><Check size={18} aria-hidden className="mt-1 shrink-0" style={{ color: c }} />{t}</li>)}</ul>
    </section>
  );
  return (
    <>
      <div className="relative flex min-h-[70svh] items-end overflow-hidden">
        {f.cover ? <img src={f.cover} alt="" className="absolute inset-0 size-full object-cover" />
          : <><div className="absolute inset-0 opacity-35" style={{ background: `radial-gradient(70% 70% at 75% 20%, ${c}, transparent)` }} /><Skyline className="absolute inset-x-0 bottom-20 w-full opacity-40" /></>}
        <div className="absolute inset-0 bg-gradient-to-t from-void via-void/60 to-void/30" />
        <div className="wrap relative pt-36 pb-10">
          <Emblem faction={f} className="size-28 sm:size-36" />
          <h1 className="mt-6 text-[clamp(2.4rem,7vw,5.5rem)] leading-[.98] font-extrabold break-words">{f.name}</h1>
          {f.tagline && <p className="mt-4 max-w-2xl text-xl text-bone/85">{f.tagline}</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            {f.recruiting ? <Link href={`/jelentkezes?tipus=frakcio&frakcio=${encodeURIComponent(f.name)}`} className="btn btn-solid">Jelentkezés ebbe a frakcióba</Link>
              : <span className="btn btn-ghost !cursor-default">A jelentkezés most zárva van</span>}
            <Link href="/frakciok" className="btn btn-ghost">Összes frakció</Link>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-0.5" style={{ background: c }} />
      </div>
      <div className="wrap grid gap-6 pt-16 lg:grid-cols-2 lg:items-start">
        <section className="lg:col-span-2">
          <h2 className="h2">Bemutatkozás</h2>
          <p className="prose-lines lead mt-5 !max-w-[75ch]">{f.description}</p>
          {f.leader && <p className="mt-5">Frakcióvezető: <b>{f.leader}</b></p>}
        </section>
        {list("Feladatok", lines(f.duties))}
        {list("Felvételi feltételek", lines(f.requirements))}
      </div>
      {events.length > 0 && (
        <section className="wrap pt-16">
          <h2 className="text-3xl font-bold">A frakció közelgő eseményei</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">{events.map((e) => <li key={e.id}><Link href="/esemenyek" className="glass block rounded-xl p-5"><span className="text-sm text-mist">{huDate(e.start)}, {e.start.slice(11)}</span><span className="mt-1 block text-lg font-bold">{e.title}</span></Link></li>)}</ul>
        </section>
      )}
      {others.length > 0 && <section className="wrap pt-20"><h2 className="mb-6 text-3xl font-bold">További frakciók</h2><FactionGrid items={others} /></section>}
    </>
  );
}
