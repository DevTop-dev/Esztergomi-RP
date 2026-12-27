import type { Metadata } from "next";
import Community from "@/components/home/Community";
import Join from "@/components/home/Join";
import { PageHead } from "@/components/site/Page";
import { Reveal } from "@/components/site/Reveal";

export const metadata: Metadata = { title: "Rólunk", description: "Ismerd meg az Esztergomi RP Emergency Hamburg roleplay közösséget.", alternates: { canonical: "/rolunk" } };

const values = [
  ["A történet az első", "Egy jó szolgálat nem attól jó, hogy ki nyer. Attól, hogy a végén mindenkinek van mit mesélnie."],
  ["Minden szerep számít", "A járőr, a mentős és a civil is ugyanannak a városnak a része. Egyik sem háttérdíszlet a másiknak."],
  ["Tisztelet a karakteren kívül is", "A konfliktus a játékban maradhat. A játékosok egymással rendesen bánnak."],
];

export default function About() {
  return (
    <>
      <PageHead title="Rólunk" lead="Magyar roleplay közösség a Roblox Emergency Hamburg játékban, esztergomi névvel és saját várossal a fejünkben." />
      <section className="wrap py-24">
        {values.map(([t, x], i) => (
          <Reveal key={t} delay={i * 0.05} className="grid gap-4 border-b border-white/10 py-12 md:grid-cols-[1.2fr_1fr] md:items-center">
            <h2 className="text-[clamp(1.8rem,4vw,3.2rem)] leading-tight font-extrabold">{t}</h2>
            <p className="lead">{x}</p>
          </Reveal>
        ))}
      </section>
      <Community />
      <Join />
    </>
  );
}
