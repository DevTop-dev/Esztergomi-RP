import Link from "next/link";
import Community from "@/components/home/Community";
import Hero from "@/components/home/Hero";
import Join from "@/components/home/Join";
import DiscordPanel from "@/components/site/DiscordPanel";
import Factions from "@/components/site/Factions";
import { factions } from "@/content/factions";
import { getDiscord } from "@/lib/discord";

export const revalidate = 60;

export default async function Home() {
  const d = await getDiscord();
  return (
    <>
      <Hero invite={d.inviteUrl} members={d.members} online={d.online} />
      <Community />
      <Join />
      <section className="wrap pt-28">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
          <h2 className="h2">Frakciók</h2>
          <Link href="/frakciok" className="btn btn-ghost">Összes frakció</Link>
        </div>
        <Factions items={factions} />
      </section>
      <DiscordPanel initial={d} />
    </>
  );
}
