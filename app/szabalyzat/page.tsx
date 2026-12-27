import type { Metadata } from "next";
import Rules from "@/components/site/Rules";
import { Empty, JoinButton, PageHead } from "@/components/site/Page";
import { getRules } from "@/lib/content";
import { inviteUrl } from "@/lib/discord";

export const metadata: Metadata = { title: "Szabályzat", description: "Az Esztergomi RP közösség szabályzata, kategóriák szerint, kereséssel.", alternates: { canonical: "/szabalyzat" } };
export const revalidate = 60;

export default async function Page() {
  const rules = await getRules();
  return (
    <>
      <PageHead title="Szabályzat" lead="A játék addig jó, amíg mindenki ugyanazok szerint játszik." />
      <section className="wrap pt-16">
        {rules.length ? <Rules sections={rules} /> : (
          <Empty title="Az érvényes szabályokat a Discordon olvasd" text="Az oldalra még nem került fel a szabályzat. A hivatalos változat a szerver szabályzat csatornájában van.">
            <JoinButton invite={await inviteUrl()} label="Szabályzat a Discordon" />
          </Empty>
        )}
      </section>
    </>
  );
}
