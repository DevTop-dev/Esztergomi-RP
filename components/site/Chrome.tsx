"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, MotionConfig, useScroll } from "motion/react";
import { CalendarDays, FilePen, House, Menu, Shield, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { SiDiscord } from "react-icons/si";
import { useEffect, useRef, useState } from "react";
import { allNav, nav, site } from "@/content/site";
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
        <span className="font-display text-lg font-bold [font-stretch:115%]">{site.name}</span>
        <span className="h-px w-40 origin-left bg-bone [animation:fill_1.6s_ease_both]" />
      </div>
    </div>
  );
}

const dock = [
  { href: "/", label: "Főoldal", icon: House },
  { href: "/frakciok", label: "Frakciók", icon: Shield },
  { href: "/jelentkezes", label: "Jelentkezés", icon: FilePen },
  { href: "/esemenyek", label: "Események", icon: CalendarDays },
];

/** Lebegő "villogóhíd" navigáció, teljes képernyős menüvel; telefonon alsó dokkal. */
export function Header({ invite }: { invite: string | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const is = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setSolid(scrollY > 24);
    on(); addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50">
        <div className={`wrap pointer-events-auto relative flex h-16 items-center justify-between gap-3 overflow-hidden rounded-2xl border px-3 transition-colors duration-500 sm:px-4 ${solid ? "border-white/12 bg-void/85 backdrop-blur-xl" : "border-white/8 bg-void/45 backdrop-blur-md"}`}>
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <Mark className="size-9" />
            <span className="font-display font-extrabold [font-stretch:115%] max-[23rem]:hidden">{site.name}</span>
          </Link>
          <nav aria-label="Főmenü" className="hidden items-center xl:flex" onMouseLeave={() => setHover(null)}>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onMouseEnter={() => setHover(n.href)} aria-current={is(n.href) ? "page" : undefined} className={`relative px-3 py-2 text-sm font-semibold transition-colors ${is(n.href) ? "text-bone" : "text-mist hover:text-bone"}`}>
                {hover === n.href && <motion.span layoutId="nav-hover" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="absolute inset-0 rounded-lg bg-white/8" />}
                <span className="relative">{n.label}</span>
                {is(n.href) && <motion.span layoutId="nav" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-[linear-gradient(90deg,var(--color-patrol)_50%,var(--color-siren)_50%)]" />}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href={invite ?? "/kapcsolat"} {...(invite ? { target: "_blank", rel: "noreferrer" } : {})} className="btn btn-solid !min-h-10 !px-4 !py-2 max-sm:!hidden">
              <SiDiscord aria-hidden /> Discord
            </a>
            <Dialog.Trigger className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-white/15 px-3 text-sm font-bold hover:border-white/50"><Menu size={18} aria-hidden /> Menü</Dialog.Trigger>
          </div>
          <motion.div aria-hidden style={{ scaleX: scrollYProgress }} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[linear-gradient(90deg,var(--color-patrol),#fff,var(--color-siren))]" />
        </div>
      </header>

      <nav aria-label="Alsó menü" className="fixed inset-x-3 bottom-3 z-50 grid grid-cols-4 rounded-2xl border border-white/12 bg-void/90 p-1 pb-[max(.25rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
        {dock.map((d) => (
          <Link key={d.href} href={d.href} aria-current={is(d.href) ? "page" : undefined} className={`relative grid justify-items-center gap-0.5 rounded-xl py-2 text-[11px] font-bold ${is(d.href) ? "text-bone" : "text-mist"}`}>
            {is(d.href) && <motion.span layoutId="dock" className="absolute inset-0 rounded-xl bg-white/10" />}
            <d.icon size={19} aria-hidden className="relative" /><span className="relative">{d.label}</span>
          </Link>
        ))}
      </nav>

      <Dialog.Portal>
        <Dialog.Overlay className="fade fixed inset-0 z-[60] bg-void/95 backdrop-blur-2xl" />
        <Dialog.Content data-lenis-prevent aria-describedby={undefined} className="fade fixed inset-0 z-[61] overflow-y-auto">
          <div className="wrap flex min-h-full flex-col py-6">
            <div className="flex items-center justify-between">
              <Dialog.Title className="flex items-center gap-3 font-display font-extrabold"><Mark className="size-9" /> {site.name}</Dialog.Title>
              <Dialog.Close className="grid size-11 cursor-pointer place-items-center rounded-lg border border-white/20" aria-label="Menü bezárása"><X size={20} /></Dialog.Close>
            </div>
            <div className="lightbar mt-5" />
            <nav aria-label="Teljes menü" className="my-auto grid gap-x-12 py-8 md:grid-cols-2">
              {allNav.map((n, i) => (
                <motion.div key={n.href} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                  <Dialog.Close asChild>
                    <Link href={n.href} aria-current={is(n.href) ? "page" : undefined} className={`group flex items-center justify-between border-b border-white/8 py-3 font-display text-[clamp(1.6rem,5vw,3rem)] font-extrabold [font-stretch:115%] transition-[color,padding] hover:pl-3 hover:text-bone ${is(n.href) ? "text-bone" : "text-mist"}`}>
                      {n.label}
                      <span aria-hidden className="h-1 w-0 rounded bg-[linear-gradient(90deg,var(--color-patrol)_50%,var(--color-siren)_50%)] transition-all duration-500 group-hover:w-16 group-aria-[current=page]:w-16" />
                    </Link>
                  </Dialog.Close>
                </motion.div>
              ))}
            </nav>
            <a href={invite ?? "/kapcsolat"} className="btn btn-solid mb-2 self-start max-sm:w-full"><SiDiscord aria-hidden /> Csatlakozás a Discordhoz</a>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Footer({ invite }: { invite: string | null }) {
  return (
    <footer className="relative mt-32">
      <div className="lightbar" />
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Mark className="size-12" />
          <p className="mt-4 font-display text-xl font-bold [font-stretch:115%]">{site.title}</p>
          <p className="mt-2 text-mist">{site.slogan}</p>
        </div>
        <nav aria-label="Lábléc" className="grid grid-cols-2 content-start gap-x-6 gap-y-2 text-sm">
          {allNav.map((n) => <Link key={n.href} href={n.href} className="text-mist hover:text-bone">{n.label}</Link>)}
          <Link href="/adatkezeles" className="text-mist hover:text-bone">Adatkezelés</Link>
        </nav>
        <div className="text-sm text-mist">
          {invite && <a href={invite} target="_blank" rel="noreferrer" className="mb-3 inline-flex items-center gap-2 text-bone hover:underline"><SiDiscord aria-hidden /> Discord-szerver</a>}
          <p>Rajongói közösségi oldal. Nem áll kapcsolatban a Roblox Corporationnel és az Emergency Hamburg fejlesztőivel.</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-white/8 px-5 py-4 text-xs text-mist max-lg:pb-24">
        <span>Powered by DevTop</span>
        <a href="https://devtopmainsite.vercel.app/" target="_blank" rel="noreferrer" className="text-bone hover:underline">Go to our page</a>
      </div>
    </footer>
  );
}
