import type { Metadata } from "next";
import { FactionGrid } from "@/components/site/Cards";
import { Empty, JoinButton, PageHead } from "@/components/site/Page";
import { getFactions } from "@/lib/content";
import { inviteUrl } from "@/lib/discord";

export const metadata: Metadata = { title: "Frakciók", description: "Az Esztergomi RP frakciói és a jelentkezés módja.", alternates: { canonical: "/frakciok" } };
export const revalidate = 60;

export default async function Page() {
  const factions = await getFactions();
  const invite = await inviteUrl();
  return (
    <>
      <PageHead title="Frakciók" vehicle="ambulance" lead="A frakció adja a szerepedet a városban: egyenruhát, feladatot és csapattársakat." />
      <section className="wrap pt-20">
        {factions.length ? <><FactionGrid items={factions} /><div className="mt-14 flex justify-center"><JoinButton invite={invite} /></div></> : (
          <Empty title="A frakciókat a Discordon találod" text="Még egy frakció adatlapja sem került fel az oldalra. Jelentkezni ettől függetlenül már most is tudsz, a frakció nevét te írod be.">
            <a href="/jelentkezes?tipus=frakcio" className="btn btn-ghost">Jelentkezés frakcióba</a><JoinButton invite={invite} />
          </Empty>
        )}
      </section>
    </>
  );
}
