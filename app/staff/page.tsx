/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { SiDiscord } from "react-icons/si";
import { Mark } from "@/components/site/Art";
import { PageHead } from "@/components/site/Page";
import { staff } from "@/content/staff";

export const metadata: Metadata = { title: "Staff Team", description: "Az Esztergomi RP vezetősége és staff csapata.", alternates: { canonical: "/staff" } };

export default function Page() {
  const groups = [...new Set(staff.map((s) => s.group))];
  return (
    <>
      <PageHead title="Staff Team" lead="Ők felelnek azért, hogy a város működjön, és a játék mindenkinek élvezhető maradjon." />
      <div className="wrap pt-20">
        {groups.map((g) => (
          <section key={g} className="mb-16">
            <h2 className="mb-6 text-3xl font-bold">{g}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {staff.filter((s) => s.group === g).map((s) => (
                <li key={s.name} className="group spot glass relative rounded-2xl p-6 transition-transform duration-500 hover:-translate-y-1">
                  <div className="arch relative h-40 w-32 overflow-hidden border border-white/20 bg-slate">
                    {s.avatar ? <img src={s.avatar} alt={s.name} loading="lazy" className="size-full object-cover grayscale-[.4] transition duration-700 group-hover:scale-105 group-hover:grayscale-0" />
                      : <span className="grid size-full place-items-center font-display text-4xl font-black text-white/60">{s.name.slice(0, 2).toUpperCase()}</span>}
                  </div>
                  <h3 className="mt-5 text-xl font-bold">{s.name}</h3>
                  <p className="text-sm font-bold text-bone/70">{s.rank}</p>
                  {s.bio && <p className="mt-3 text-sm leading-relaxed text-mist">{s.bio}</p>}
                  {s.discord && <p className="mt-4 flex items-center gap-2 text-sm text-mist"><SiDiscord aria-hidden /> {s.discord}</p>}
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!staff.length && (
          <div className="grid justify-items-center text-center">
            <div className="arch glass grid h-64 w-48 place-items-center"><Mark className="size-20 text-white/30" /></div>
            <h2 className="mt-8 text-2xl font-bold">A csapat bemutatkozása hamarosan érkezik</h2>
            <p className="mt-2 max-w-md text-mist">Szívesen csatlakoznál hozzájuk?</p>
          </div>
        )}
        <div className="mt-10 flex justify-center"><Link href="/jelentkezes?tipus=staff" className="btn btn-ghost">Jelentkezés a staff csapatba</Link></div>
      </div>
    </>
  );
}
