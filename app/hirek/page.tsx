/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Announcements from "@/components/site/Announcements";
import { NewsGrid } from "@/components/site/Cards";
import { Empty, JoinButton, PageHead } from "@/components/site/Page";
import { getNews } from "@/lib/content";
import { getAnnouncements, inviteUrl } from "@/lib/discord";

export const metadata: Metadata = { title: "Hírek és közlemények", description: "Az Esztergomi RP hírei, közleményei és Discord-bejelentései.", alternates: { canonical: "/hirek" } };
export const revalidate = 60;

export default async function Page() {
  const [news, discord] = await Promise.all([getNews(), getAnnouncements()]);
  return (
    <>
      <PageHead title="Hírek" lead="Közlemények, frissítések és minden, ami a városban történik." />
      <section className="wrap pt-16">
        {news.length ? <NewsGrid items={news} /> : !discord.length && (
          <Empty title="A legfrissebb bejelentések a Discordon vannak" text="Az oldalon még nem jelent meg hír."><JoinButton invite={await inviteUrl()} /></Empty>
        )}
      </section>
      <Announcements items={discord} />
    </>
  );
}
