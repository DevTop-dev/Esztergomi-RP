/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Handshake } from "lucide-react";
import { initials } from "@/components/site/Cards";
import { PageHead } from "@/components/site/Page";
import { getPartners } from "@/lib/content";

export const metadata: Metadata = { title: "Partnerek", description: "Az Esztergomi RP partnerközösségei.", alternates: { canonical: "/partnerek" } };
export const revalidate = 60;

export default async function Page() {
  const partners = await getPartners();
  return (
    <>
      <PageHead title="Partnerek" lead="Közösségek, akikkel együtt dolgozunk." />
      <section className="wrap pt-16">
        {partners.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {partners.map((p) => (
              <li key={p.id} className="spot glass relative flex flex-col rounded-2xl p-7">
                {p.logo ? <img src={p.logo} alt="" className="size-20 rounded-2xl object-contain" /> : <span aria-hidden className="grid size-20 place-items-center rounded-2xl bg-white/8 font-display text-2xl font-black">{initials(p.name)}</span>}
                <h2 className="mt-5 text-xl font-bold">{p.name}</h2>
                {p.description && <p className="prose-lines mt-2 flex-1 text-sm text-mist">{p.description}</p>}
                {p.url && <a href={p.url} target="_blank" rel="noreferrer" className="btn btn-ghost mt-5 self-start">Megnyitás <ExternalLink size={15} aria-hidden /></a>}
              </li>
            ))}
          </ul>
        )}
        <div className="glass mt-10 grid gap-6 rounded-3xl p-8 sm:grid-cols-[auto_1fr_auto] sm:items-center">
          <Handshake aria-hidden className="size-10" />
          <div><h2 className="text-2xl font-bold">Legyetek a partnerünk</h2><p className="mt-1 text-mist">Írjátok le, milyen közösség vagytok, és mit terveztek velünk.</p></div>
          <Link href="/jelentkezes?tipus=kerdes" className="btn btn-solid">Megkeresés küldése</Link>
        </div>
      </section>
    </>
  );
}
