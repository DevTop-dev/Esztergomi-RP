import type { Metadata } from "next";
import ApplyForm from "@/components/apply/ApplyForm";
import { PageHead } from "@/components/site/Page";

export const metadata: Metadata = { title: "Jelentkezés", description: "Jelentkezz az Esztergomi RP frakcióiba vagy staff csapatába.", alternates: { canonical: "/jelentkezes" } };

export default function Page() {
  return (
    <>
      <PageHead title="Jelentkezés" lead="Négy rövid lépés. A válaszaidat csak a vezetőség látja." />
      <section className="wrap pt-20"><ApplyForm /></section>
    </>
  );
}
