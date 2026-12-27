import type { Metadata } from "next";
import { PageHead } from "@/components/site/Page";
import { getEvents, getFactions, getNews, getPartners, getStaff } from "@/lib/content";
import { getDiscord, snapshot } from "@/lib/discord";
import { storageReady, store } from "@/lib/store";

export const metadata: Metadata = { title: "Statisztikák", description: "Az Esztergomi RP közösség aktuális számai.", alternates: { canonical: "/statisztikak" } };
export const revalidate = 300;

async function history() {
  if (!storageReady()) return [];
  try { return (await store().list("stats")).slice(0, 60).reverse() as unknown as { id: string; members: number }[]; }
  catch (e) { console.error(e); return []; }
}

export default async function Page() {
  const d = await getDiscord();
  await snapshot(d);
  const [days, f, s, e, n, p] = await Promise.all([history(), getFactions(), getStaff(), getEvents(), getNews(), getPartners()]);
  const numbers: [string, number | null][] = [
    ["Discord-tag", d.members], ["Most online", d.online], ["Frakció", f.length || null], ["Staff tag", s.length || null],
    ["Meghirdetett esemény", e.length || null], ["Közzétett hír", n.length || null], ["Partner", p.length || null],
  ];
  const shown = numbers.filter((x): x is [string, number] => x[1] != null);
  const min = Math.min(...days.map((x) => x.members)), max = Math.max(...days.map((x) => x.members));
  const pts = days.map((x, i) => `${(i / Math.max(1, days.length - 1)) * 600},${180 - ((x.members - min) / Math.max(1, max - min)) * 150}`).join(" ");
  return (
    <>
      <PageHead title="Statisztikák" lead="Csak valós adatok: a Discord nyilvános számai és az oldalra felvitt tartalom." />
      <section className="wrap pt-16">
        {shown.length ? (
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {shown.map(([label, v]) => <div key={label} className="glass rounded-2xl p-6"><dd className="font-display text-4xl font-extrabold tabular-nums sm:text-6xl">{v.toLocaleString("hu-HU")}</dd><dt className="mt-2 text-mist">{label}</dt></div>)}
          </dl>
        ) : <p className="lead">Jelenleg nincs megjeleníthető adat. A számok a Discord-meghívó beállítása és a tartalom feltöltése után jelennek meg.</p>}
        {days.length > 1 && (
          <figure className="glass mt-8 rounded-2xl p-6">
            <figcaption className="flex flex-wrap justify-between gap-2"><b>Discord-taglétszám alakulása</b><span className="text-sm text-mist">{days[0].id} – {days.at(-1)!.id}</span></figcaption>
            <svg viewBox="-4 0 608 190" role="img" aria-label={`A taglétszám ${days[0].members} és ${days.at(-1)!.members} között változott`} className="mt-4 w-full"><polyline points={pts} fill="none" stroke="#3d7bff" strokeWidth="3" strokeLinejoin="round" /></svg>
            <p className="flex justify-between text-sm text-mist tabular-nums"><span>Legkevesebb: {min}</span><span>Legtöbb: {max}</span></p>
          </figure>
        )}
      </section>
    </>
  );
}
