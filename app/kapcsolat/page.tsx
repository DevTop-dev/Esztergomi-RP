import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare, Shield } from "lucide-react";
import DiscordPanel from "@/components/site/DiscordPanel";
import { PageHead } from "@/components/site/Page";
import { getSettings } from "@/lib/content";
import { getDiscord } from "@/lib/discord";

export const metadata: Metadata = { title: "Kapcsolat", description: "Lépj kapcsolatba az Esztergomi RP vezetőségével.", alternates: { canonical: "/kapcsolat" } };
export const revalidate = 60;

export default async function Page() {
  const mail = (await getSettings()).contactEmail || process.env.CONTACT_EMAIL;
  const items = [
    { icon: MessageSquare, title: "Üzenj a vezetőségnek", text: "Kérdés, észrevétel vagy együttműködés az űrlapon keresztül.", href: "/jelentkezes?tipus=kerdes", cta: "Üzenet írása" },
    { icon: Shield, title: "Segítenél a staffban?", text: "A jelentkezés ugyanitt, néhány perc alatt beadható.", href: "/jelentkezes?tipus=staff", cta: "Staff jelentkezés" },
    ...(mail ? [{ icon: Mail, title: "E-mail", text: mail, href: `mailto:${mail}`, cta: "Levél írása" }] : []),
  ];
  return (
    <>
      <PageHead title="Kapcsolat" vehicle="sedan" lead="A leggyorsabban a Discord-szerveren érsz el minket." />
      <DiscordPanel initial={await getDiscord()} />
      <section className="wrap grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]">
        {items.map((i) => (
          <article key={i.title} className="spot glass relative rounded-2xl p-8">
            <i.icon aria-hidden className="size-8" />
            <h2 className="mt-5 text-2xl font-bold">{i.title}</h2>
            <p className="mt-2 text-mist">{i.text}</p>
            <Link href={i.href} className="btn btn-ghost mt-6">{i.cta}</Link>
          </article>
        ))}
      </section>
    </>
  );
}
