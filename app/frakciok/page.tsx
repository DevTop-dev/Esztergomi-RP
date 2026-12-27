import type { Metadata } from "next";
import Factions from "@/components/site/Factions";
import { JoinButton, PageHead } from "@/components/site/Page";
import { factions } from "@/content/factions";
import { inviteUrl } from "@/lib/discord";

export const metadata: Metadata = { title: "Frakciók", description: "Az Esztergomi RP frakciói és a jelentkezés módja.", alternates: { canonical: "/frakciok" } };
export const revalidate = 60;

export default function Page() {
  return (
    <>
      <PageHead title="Frakciók" lead="A frakció adja a szerepedet a városban: egyenruhát, feladatot és csapattársakat." />
      <section className="wrap pt-24"><Factions items={factions} /></section>
      <div className="mt-16 flex justify-center"><JoinButton invite={inviteUrl()} /></div>
    </>
  );
}
