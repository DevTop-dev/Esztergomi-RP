"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig, useScroll } from "motion/react";
import { Menu } from "lucide-react";
import { SiDiscord } from "react-icons/si";
import { useEffect, useRef, useState } from "react";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { nav, site } from "@/content/site";
import { Mark } from "./Art";

/** Sima görgetés, egérfény a kártyákon és finom kurzorgyűrű (csak egérrel). */
export function Effects({ children }: { children: React.ReactNode }) {
  const ring = useRef<HTMLDivElement>(null);
  const lenis = useRef<Lenis | null>(null);
  const path = usePathname();
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    // Egy közös órajel: a sima görgetés és a GSAP nem csúszhat el egymáshoz képest.
    const l = new Lenis({ lerp: 0.11, anchors: true });
    l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    lenis.current = l;
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis.current = null; };
  }, []);
  useEffect(() => { lenis.current?.resize(); ScrollTrigger.refresh(); }, [path]);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pulled: HTMLElement | null = null;
    const move = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      const card = t.closest<HTMLElement>(".spot");
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      // A gombok finoman az egér felé húznak.
      const btn = reduce ? null : t.closest<HTMLElement>(".btn");
      if (pulled && pulled !== btn) pulled.style.translate = "";
      pulled = btn;
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.12}px ${(e.clientY - r.top - r.height / 2) * 0.2}px`;
      }
      const el = ring.current;
      if (!el || reduce) return;
      const hot = !!t.closest("a,button,summary,select,label");
      el.style.opacity = "1";
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%) scale(${hot ? 1.7 : 1})`;
    };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <div ref={ring} aria-hidden className="pointer-events-none fixed top-0 left-0 z-[90] size-7 rounded-full border border-white/50 opacity-0 mix-blend-difference transition-[transform] duration-150 ease-out" />
    </MotionConfig>
  );
}

export function Intro() {
  return (
    <div className="intro pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-void" aria-hidden>
      <div className="grid justify-items-center gap-5">
        <Mark draw className="size-24" />
        <span className="font-display text-lg font-bold [font-stretch:125%]">{site.name}</span>
        <span className="h-px w-40 origin-left bg-bone [animation:fill_1.6s_ease_both]" />
      </div>
    </div>
  );
}

export function Header({ invite }: { invite: string | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setSolid(scrollY > 24);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid ? "bg-void/80 backdrop-blur-xl" : ""}`}>
      <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Mark className="size-9" />
          <span className="font-display font-extrabold [font-stretch:125%]">{site.name}</span>
        </Link>
        <nav aria-label="Főmenü" className="hidden items-center xl:flex" onMouseLeave={() => setHover(null)}>
          {nav.map((n) => {
            const active = path === n.href;
            return (
              <Link key={n.href} href={n.href} onMouseEnter={() => setHover(n.href)} aria-current={active ? "page" : undefined} className={`relative px-3.5 py-2 text-sm font-semibold transition-colors ${active ? "text-bone" : "text-mist hover:text-bone"}`}>
                {hover === n.href && <motion.span layoutId="nav-hover" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-0 rounded bg-white/8" />}
                <span className="relative">{n.label}</span>
                {active && <motion.span layoutId="nav" className="absolute inset-x-3.5 -bottom-0.5 h-px bg-bone shadow-[0_0_12px_2px_rgb(255_255_255/.5)]" />}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <a href={invite ?? "/kapcsolat"} {...(invite ? { target: "_blank", rel: "noreferrer" } : {})} className="btn btn-ghost !min-h-10 !px-4 !py-2 max-sm:!hidden">
            <SiDiscord aria-hidden /> Discord
          </a>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger className="grid size-11 place-items-center rounded border border-white/15 xl:hidden" aria-label="Menü megnyitása"><Menu size={20} /></SheetTrigger>
            <SheetContent title="Menü">
              <nav aria-label="Mobilmenü">
                {nav.map((n, i) => (
                  <motion.div key={n.href} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05 }}>
                    <SheetClose asChild>
                      <Link href={n.href} className={`block border-b border-white/8 py-4 font-display text-2xl font-bold [font-stretch:120%] ${path === n.href ? "text-bone" : "text-mist"}`}>{n.label}</Link>
                    </SheetClose>
                  </motion.div>
                ))}
              </nav>
              <a href={invite ?? "/kapcsolat"} className="btn btn-solid mt-8 w-full shrink-0"><SiDiscord aria-hidden /> Csatlakozás a Discordhoz</a>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <motion.div style={{ scaleX: scrollYProgress }} className="h-px origin-left bg-bone/50" />
    </header>
  );
}

export function Footer({ invite }: { invite: string | null }) {
  return (
    <footer className="relative mt-32">
      <div className="lightbar" />
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Mark className="size-12" />
          <p className="mt-4 font-display text-xl font-bold [font-stretch:125%]">{site.title}</p>
          <p className="mt-2 text-mist">{site.slogan}</p>
        </div>
        <nav aria-label="Lábléc" className="grid grid-cols-2 content-start gap-x-6 gap-y-2 text-sm">
          {nav.map((n) => <Link key={n.href} href={n.href} className="text-mist hover:text-bone">{n.label}</Link>)}
          <Link href="/adatkezeles" className="text-mist hover:text-bone">Adatkezelés</Link>
        </nav>
        <div className="text-sm text-mist">
          {invite && <a href={invite} target="_blank" rel="noreferrer" className="mb-3 inline-flex items-center gap-2 text-bone hover:underline"><SiDiscord aria-hidden /> Discord-szerver</a>}
          <p>Rajongói közösségi oldal. Nem áll kapcsolatban a Roblox Corporationnel és az Emergency Hamburg fejlesztőivel.</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-white/8 px-5 py-4 text-xs text-mist">
        <span>Powered by DevTop</span>
        <a href="https://devtopmainsite.vercel.app/" target="_blank" rel="noreferrer" className="text-bone hover:underline">Go to our page</a>
      </div>
    </footer>
  );
}
