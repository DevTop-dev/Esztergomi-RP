"use client";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

const steps = [
  { title: "Lépj be a Discordra", text: "Itt élnek a bejelentések, a csatornák és a csapatok.", href: "/kapcsolat", link: "Elérhetőségek" },
  { title: "Olvasd el a szabályzatot", text: "Mielőtt szolgálatba állsz, ismerd meg, mit várunk a játékosoktól.", href: "/szabalyzat", link: "Szabályzat megnyitása" },
  { title: "Add be a jelentkezésed", text: "Frakcióba vagy a staff csapatba, néhány perc alatt, az oldalon.", href: "/jelentkezes", link: "Jelentkezés indítása" },
];

/** Valódi sorrend, ezért számozott; a hídívek görgetés közben mélységben mozdulnak el. */
export default function Join() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const far = useTransform(scrollYProgress, [0, 1], ["8%", "-8%"]);
  const near = useTransform(scrollYProgress, [0, 1], ["-14%", "14%"]);
  const arches = (o: number) => (
    <svg viewBox="0 0 1600 200" preserveAspectRatio="none" className="h-full w-full" fill="none" stroke="currentColor" strokeOpacity={o}>
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${i * 320 - 80} 200Q${i * 320 + 80} -40 ${i * 320 + 240} 200`} strokeWidth="2" />)}
      <path d="M0 80H1600" strokeWidth="3" />
    </svg>
  );
  return (
    <section ref={ref} className="relative overflow-hidden border-y border-white/8 bg-graphite py-28">
      <motion.div aria-hidden style={{ x: far }} className="absolute -inset-x-40 bottom-0 h-72">{arches(0.07)}</motion.div>
      <motion.div aria-hidden style={{ x: near }} className="absolute -inset-x-60 -bottom-10 h-48">{arches(0.14)}</motion.div>
      <div className="wrap relative">
        <h2 className="h2">Így kezdj neki</h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="border-l border-white/20 pl-6">
              <span className="font-display text-6xl font-black text-white/20 [font-stretch:125%]">{i + 1}</span>
              <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-mist">{s.text}</p>
              <Link href={s.href} className="mt-4 inline-block text-sm font-bold underline decoration-white/30 underline-offset-4 hover:decoration-white">{s.link}</Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
