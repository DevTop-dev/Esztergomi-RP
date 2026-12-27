"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import HeroScene from "../three/HeroScene";
import { JoinButton } from "../site/Page";
import { site } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

const rise = (delay: number) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.9, ease: [0.2, 0.8, 0.2, 1] as const } });

const stops = [
  { title: "Járőrszolgálat", text: "Kék fény a nedves aszfalton: a város sosem alszik teljesen." },
  { title: "Riasztás", text: "Amikor jön a hívás, minden perc számít." },
  { title: "Át a Dunán", text: "A konvoj a zöld ívek alatt halad a bazilika felé." },
  { title: "Ez a te városod", text: "Válassz szerepet, és írd tovább a történetét.", href: "/jelentkezes", cta: "Jelentkezés indítása" },
];

export default function Hero({ invite, members, online }: { invite: string | null; members: number | null; online: number | null }) {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  useEffect(() => {
    const mm = gsap.matchMedia(root);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Egy időegység egy kameraállás; a feliratok a kamerával együtt váltanak.
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.4, onUpdate: (s) => { progress.current = s.progress; } },
      });
      tl.to(".hero-intro", { autoAlpha: 0, y: -60, duration: 0.45 }, 0);
      gsap.utils.toArray<HTMLElement>(".hero-stop").forEach((el, i, all) => {
        tl.fromTo(el, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.3 }, i + 0.6);
        if (i < all.length - 1) tl.to(el, { autoAlpha: 0, y: -40, duration: 0.3 }, i + 1.3);
      });
      tl.set({}, {}, stops.length);
    });
    return () => { mm.revert(); progress.current = 0; };
  }, []);
  return (
    <section ref={root} className="relative h-[520svh] motion-reduce:h-[max(100svh,40rem)]">
      <div className="sticky top-0 h-[max(100svh,36rem)] overflow-hidden motion-reduce:relative">
        <HeroScene progress={progress} />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(5_6_7/.85),rgb(5_6_7/.3)_22%,transparent_34%,transparent_72%,rgb(5_6_7/.85)_90%,#050607)]" />
        <div className="hero-intro pointer-events-none absolute inset-0 flex flex-col justify-between">
          <div className="wrap pt-24 text-center sm:pt-28">
            <motion.h1 {...rise(1.8)} className="text-[clamp(2.3rem,9vw,4rem)] leading-[.95] font-black [font-stretch:125%] drop-shadow-[0_8px_30px_rgb(0_0_0/.9)] lg:text-[clamp(3rem,4.7vw,5.4rem)]">
              <span className="block lg:inline">ESZTERGOMI</span> <span className="block lg:inline">ROLEPLAY</span>
            </motion.h1>
            <motion.p {...rise(1.95)} className="mt-4 text-lg text-bone/85 sm:text-xl">{site.slogan}</motion.p>
          </div>
          <motion.div {...rise(2.1)} className="pointer-events-auto wrap pb-24 text-center lg:pb-10">
            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <JoinButton invite={invite} label="CSATLAKOZÁS A DISCORDHOZ" />
              <Link href="/rolunk" className="btn btn-ghost">ISMERD MEG A KÖZÖSSÉGET</Link>
            </div>
            {members != null && (
              <p className="mt-4 flex justify-center gap-6 text-sm text-mist">
                <span><b className="text-bone">{members}</b> tag a Discordon</span>
                {online != null && <span className="inline-flex items-center gap-2"><i className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" /><b className="text-bone">{online}</b> online</span>}
              </p>
            )}
          </motion.div>
        </div>
        {stops.map((s) => (
          <div key={s.title} className="hero-stop invisible absolute inset-x-0 bottom-24 opacity-0 lg:bottom-10 motion-reduce:hidden">
            <div className="wrap">
              <div className="glass max-w-md rounded-2xl !bg-void/80 p-7">
                <h2 className="text-3xl font-extrabold">{s.title}</h2>
                <p className="mt-2 text-bone/80">{s.text}</p>
                {s.href && <Link href={s.href} className="btn btn-solid mt-5">{s.cta}</Link>}
              </div>
            </div>
          </div>
        ))}
        <div className="lightbar absolute inset-x-0 bottom-0" />
      </div>
    </section>
  );
}
