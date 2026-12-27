import type { Metadata } from "next";
import Rules from "@/components/site/Rules";
import { JoinButton, PageHead } from "@/components/site/Page";
import { rules, rulesUpdated } from "@/content/rules";
import { inviteUrl } from "@/lib/discord";

export const metadata: Metadata = { title: "Szabályzat", description: "Az Esztergomi RP közösség szabályzata.", alternates: { canonical: "/szabalyzat" } };
export const revalidate = 60;

export default function Page() {
  return (
    <>
      <PageHead title="Szabályzat" lead={rulesUpdated ? `Utoljára frissítve: ${rulesUpdated}` : "A játék addig jó, amíg mindenki ugyanazok szerint játszik."} />
      <section className="wrap pt-20">
        {rules.length ? <Rules sections={rules} /> : (
          <div className="glass mx-auto max-w-2xl rounded-2xl p-10 text-center">
            <h2 className="text-2xl font-bold">A szabályzat feltöltés alatt áll</h2>
            <p className="mx-auto mt-3 max-w-md text-mist">Az érvényes, hivatalos szabályokat addig a Discord-szerveren olvashatod.</p>
            <div className="mt-7"><JoinButton invite={inviteUrl()} label="Szabályzat a Discordon" /></div>
          </div>
        )}
      </section>
    </>
  );
}
