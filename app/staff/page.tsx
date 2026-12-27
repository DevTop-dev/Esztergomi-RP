/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { SiDiscord } from "react-icons/si";
import { initials } from "@/components/site/Cards";
import { Empty, PageHead } from "@/components/site/Page";
import { getStaff } from "@/lib/content";
import { staffSections, type Entry } from "@/lib/schema";

export const metadata: Metadata = { title: "Staff Team", description: "Az Esztergomi RP vezetősége, moderátorai és segítői.", alternates: { canonical: "/staff" } };
export const revalidate = 60;

function Person({ s, lead }: { s: Entry; lead: boolean }) {
  return (
    <li className={`group spot relative overflow-hidden rounded-3xl border bg-graphite p-6 text-center transition-transform duration-500 hover:-translate-y-1.5 ${lead ? "border-white/25 pt-10" : "border-white/10"}`}>
      {lead && <div className="lightbar absolute inset-x-0 top-0 !h-0.5" />}
      <div className={`mx-auto rounded-full p-1 ${lead ? "size-40 bg-[conic-gradient(var(--color-patrol),#fff,var(--color-siren),var(--color-patrol))]" : "size-28 bg-white/15"}`}>
        {s.avatar ? <img src={s.avatar} alt={s.name} loading="lazy" className="size-full rounded-full object-cover transition duration-700 group-hover:scale-105" />
          : <span className="grid size-full place-items-center rounded-full bg-slate font-display text-3xl font-black text-white/70">{initials(s.name)}</span>}
      </div>
      <h3 className={`mt-5 font-bold break-words ${lead ? "text-2xl" : "text-xl"}`}>{s.name}</h3>
      <p className="mt-2 inline-block rounded-md border border-white/20 px-3 py-1 text-sm font-bold">{s.rank}</p>
      {s.bio && <p className="prose-lines mt-4 text-sm text-mist">{s.bio}</p>}
      {s.discord && <p className="mt-4 flex items-center justify-center gap-2 text-sm text-mist"><SiDiscord aria-hidden /> {s.discord}</p>}
    </li>
  );
}

export default async function Page() {
  const staff = await getStaff();
  return (
    <>
      <PageHead title="Staff Team" vehicle="police" lead="Ők felelnek azért, hogy a város működjön, és a játék mindenkinek élvezhető maradjon." />
      <div className="wrap pt-20">
        {staffSections.map((section) => {
          const people = staff.filter((s) => s.section === section);
          const lead = section === "Vezetőség";
          return people.length > 0 && (
            <section key={section} className="mb-20">
              <h2 className="h2 mb-8 text-center">{section}</h2>
              <ul className="flex flex-wrap justify-center gap-5 *:w-full sm:*:w-[calc(50%-.625rem)] lg:*:w-[calc(25%-.94rem)]">
                {people.map((s) => <Person key={s.id} s={s} lead={lead} />)}
              </ul>
            </section>
          );
        })}
        {!staff.length && <Empty title="A csapatot a Discordon éred el" text="A staff tagok adatlapja még nem került fel az oldalra. Ha segítség kell, a Discordon a staff rangot viselő tagokat keresd." />}
        <div className="mt-10 flex justify-center"><Link href="/jelentkezes?tipus=staff" className="btn btn-ghost">Jelentkezés a staff csapatba</Link></div>
      </div>
    </>
  );
}
