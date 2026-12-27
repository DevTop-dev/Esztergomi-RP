import type { Metadata } from "next";
import ApplyForm from "@/components/apply/ApplyForm";
import StatusCheck from "@/components/apply/StatusCheck";
import { PageHead } from "@/components/site/Page";
import { getFactions } from "@/lib/content";

export const metadata: Metadata = { title: "Jelentkezés", description: "Jelentkezz az Esztergomi RP frakcióiba vagy staff csapatába.", alternates: { canonical: "/jelentkezes" } };

export const revalidate = 60;

export default async function Page() {
  const recruiting = (await getFactions()).filter((f) => f.recruiting).map((f) => f.name as string);
  return (
    <>
      <PageHead title="Jelentkezés" lead="Négy rövid lépés. A válaszaidat csak a vezetőség látja." />
      <section className="wrap pt-20"><ApplyForm recruiting={recruiting} /></section>
      <section className="wrap pt-12"><StatusCheck /></section>
    </>
  );
}
