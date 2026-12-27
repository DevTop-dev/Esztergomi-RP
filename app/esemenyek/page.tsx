import type { Metadata } from "next";
import Calendar from "@/components/site/Calendar";
import { PageHead } from "@/components/site/Page";
import { getEvents } from "@/lib/content";

export const metadata: Metadata = { title: "Eseménynaptár", description: "Az Esztergomi RP meghirdetett eseményei naptárban.", alternates: { canonical: "/esemenyek" } };
export const revalidate = 60;

export default async function Page() {
  return (
    <>
      <PageHead title="Események" lead="Közös akciók és meghirdetett helyzetek. Az időpontok magyar idő szerint értendők." />
      <section className="wrap pt-16"><Calendar events={await getEvents()} /></section>
    </>
  );
}
