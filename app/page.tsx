import Link from "next/link";
import Community from "@/components/home/Community";
import Hero from "@/components/home/Hero";
import Join from "@/components/home/Join";
import Announcements from "@/components/site/Announcements";
import { FactionGrid, huDate, NewsGrid } from "@/components/site/Cards";
import DiscordPanel from "@/components/site/DiscordPanel";
import { getEvents, getFactions, getNews } from "@/lib/content";
import { getAnnouncements, getDiscord, snapshot } from "@/lib/discord";

export const revalidate = 60;

function Head({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <h2 className="h2">{title}</h2>
      <Link href={href} className="btn btn-ghost">{label}</Link>
    </div>
  );
}

export default async function Home() {
  const [d, factions, news, events, posts] = await Promise.all([getDiscord(), getFactions(), getNews(), getEvents(), getAnnouncements()]);
  await snapshot(d);
  const today = new Date().toISOString().slice(0, 10);
  const next = events.filter((e) => (e.end || e.start).slice(0, 10) >= today).slice(0, 3);
  return (
    <>
      <Hero invite={d.inviteUrl} members={d.members} online={d.online} />
      {news.length > 0 && <section className="wrap pt-20"><Head title="Friss hírek" href="/hirek" label="Minden hír" /><NewsGrid items={news.slice(0, 3)} /></section>}
      <Community />
      {factions.length > 0 && <section className="wrap pt-28"><Head title="Frakciók" href="/frakciok" label="Összes frakció" /><FactionGrid items={factions.slice(0, 6)} /></section>}
      {next.length > 0 && (
        <section className="wrap pt-28">
          <Head title="Következő események" href="/esemenyek" label="Teljes naptár" />
          <ul className="border-t border-white/10">
            {next.map((e) => (
              <li key={e.id} className="border-b border-white/10">
                <Link href="/esemenyek" className="grid gap-1 py-6 transition-[padding] hover:pl-3 sm:grid-cols-[14rem_1fr_auto] sm:items-center">
                  <span className="font-display font-bold text-patrol">{huDate(e.start, { month: "long", day: "numeric" })}, {e.start.slice(11)}</span>
                  <span className="text-2xl font-bold">{e.title}</span>
                  <span className="text-mist">{e.location}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Join />
      <DiscordPanel initial={d} />
      <Announcements items={posts.slice(0, 3)} />
    </>
  );
}
