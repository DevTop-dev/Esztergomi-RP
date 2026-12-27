/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { huDate, NewsGrid } from "@/components/site/Cards";
import { getNews } from "@/lib/content";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const n = (await getNews()).find((x) => x.slug === slug);
  return n ? { title: n.title, description: n.summary, alternates: { canonical: `/hirek/${n.slug}` } } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const all = await getNews();
  const n = all.find((x) => x.slug === slug);
  if (!n) notFound();
  const more = all.filter((x) => x.id !== n.id).slice(0, 2);
  return (
    <>
      <article className="wrap !max-w-3xl pt-32 sm:pt-40">
        <p className="text-sm text-mist">{n.category}, {huDate(n.date)}</p>
        <h1 className="mt-3 text-[clamp(2.2rem,6vw,3.8rem)] leading-tight font-extrabold break-words">{n.title}</h1>
        <p className="mt-5 text-xl leading-relaxed text-bone/85">{n.summary}</p>
        <div className="lightbar mt-8" />
        {n.cover && <img src={n.cover} alt="" className="mt-8 w-full rounded-2xl" />}
        {n.body && <div className="prose-lines mt-8 text-lg">{n.body}</div>}
        <Link href="/hirek" className="btn btn-ghost mt-10">Vissza a hírekhez</Link>
      </article>
      {more.length > 0 && <section className="wrap pt-20"><h2 className="mb-6 text-2xl font-bold">További hírek</h2><NewsGrid items={more} /></section>}
    </>
  );
}
