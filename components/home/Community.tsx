import { Reveal } from "../site/Reveal";

const Card = ({ title, text, className, children }: { title: string; text: string; className: string; children: React.ReactNode }) => (
  <article className={`group spot glass relative flex min-h-72 flex-col justify-between overflow-hidden rounded-2xl p-7 transition-[border-color,translate] duration-500 hover:-translate-y-1 hover:border-white/25 ${className}`}>
    <div aria-hidden className="relative grid flex-1 place-items-center pb-6">{children}</div>
    <div className="relative">
      <h3 className="text-2xl font-bold">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-mist">{text}</p>
    </div>
  </article>
);

const nodes = [[20, 60], [65, 18], [110, 72], [160, 30], [205, 62]];

export default function Community() {
  return (
    <section className="wrap py-28">
      <Reveal>
        <h2 className="h2 max-w-3xl">Egy város, amit a játékosai töltenek meg élettel</h2>
        <p className="lead mt-5">Az Esztergomi RP az Emergency Hamburg utcáin játszik. Ez fogad, ha csatlakozol.</p>
      </Reveal>
      <div className="mt-14 grid gap-4 md:grid-cols-6">
        <Card className="md:col-span-4" title="Aktív közösség" text="A Discordon mindig van kivel egyeztetni, csapatot szervezni és megbeszélni a következő szolgálatot.">
          <div className="flex h-28 w-full items-center justify-center gap-1.5">
            {Array.from({ length: 36 }, (_, i) => <span key={i} className="h-full w-1.5 rounded-full bg-gradient-to-t from-white/10 via-white/70 to-white/10 [animation:eq_2.4s_ease-in-out_infinite] group-hover:[animation-duration:1s]" style={{ animationDelay: `${-((i * 7) % 23) / 10}s` }} />)}
          </div>
        </Card>
        <Card className="md:col-span-2" title="Komoly Roleplay" text="Karakterben maradunk, és a helyzeteket végigjátsszuk, nem csak végigrohanunk rajtuk.">
          <div className="relative h-32 w-48 overflow-hidden rounded-lg border border-white/15 bg-black/40 p-3">
            <div className="flex gap-3"><div className="size-14 rounded bg-white/10" /><div className="flex-1 space-y-2 pt-1"><div className="h-2 rounded bg-white/25" /><div className="h-2 w-3/4 rounded bg-white/15" /><div className="h-2 w-1/2 rounded bg-white/15" /></div></div>
            <div className="mt-4 space-y-2"><div className="h-2 rounded bg-white/10" /><div className="h-2 w-2/3 rounded bg-white/10" /></div>
            <div className="absolute inset-x-0 h-px bg-patrol shadow-[0_0_14px_3px_var(--color-patrol)] [animation:scan_3.5s_ease-in-out_infinite]" />
          </div>
        </Card>
        <Card className="md:col-span-2" title="Saját frakciók" text="Válassz oldalt, és építs karriert egy csapat tagjaként.">
          <div className="relative h-32 w-32 [perspective:600px]">
            {[0, 1, 2].map((i) => <div key={i} className="absolute inset-x-2 h-16 rounded-lg border border-white/25 bg-gradient-to-br from-white/15 to-black/60 transition-transform duration-700 [transform:translateY(calc(var(--i)*14px))_rotateX(55deg)] group-hover:[transform:translateY(calc(var(--i)*34px-14px))_rotateX(55deg)]" style={{ "--i": i, top: 18 } as React.CSSProperties} />)}
          </div>
        </Card>
        <Card className="md:col-span-2" title="Professzionális staff csapat" text="Ha vita vagy gond van, a staff meghallgatja a feleket, és dönt.">
          <div className="relative grid size-32 place-items-center">
            <div className="absolute inset-0 rounded-full border border-dashed border-white/25 [animation:spin-slow_22s_linear_infinite]" />
            <div className="absolute inset-4 rounded-full border border-transparent border-t-patrol border-b-siren [animation:spin-slow_4s_linear_infinite]" />
            <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 3 4.5 6v5.500c0 4.600 3.200 8 7.500 9.500 4.300-1.500 7.500-4.900 7.500-9.500V6Z" /><path d="m8.500 12 2.500 2.500 4.500-5" /></svg>
          </div>
        </Card>
        <Card className="md:col-span-2" title="Rendszeres események" text="Közös akciók és meghirdetett helyzetek, amelyekre előre lehet készülni.">
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 28 }, (_, i) => <span key={i} className="size-4 rounded-[3px] bg-white/10 transition-colors group-hover:bg-white/15" style={[4, 11, 19, 25].includes(i) ? { background: "#eef0f2", animation: `blink 3s ${[4, 11, 19, 25].indexOf(i) * 0.75}s infinite` } : undefined} />)}
          </div>
        </Card>
        <Card className="md:col-span-6 md:!min-h-56" title="Közösségi programok" text="A játékon kívül is együtt vagyunk: beszélgetések, közös programok a szerveren.">
          <svg viewBox="0 0 226 92" className="h-28 w-full max-w-xl" fill="none">
            <path d="M20 60 65 18l45 54 50-42 45 32M65 18l95 12M20 60l90 12 95-10" stroke="rgb(255 255 255 / .35)" strokeWidth=".7" strokeDasharray="5 7" className="[animation:dash_1.6s_linear_infinite]" />
            {nodes.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="11" fill="#0e1115" stroke="rgb(255 255 255 / .4)" strokeWidth=".8" /><circle cx={x} cy={y} r="3.500" fill="#eef0f2" style={{ animation: `blink 2.5s ${i * 0.4}s infinite` }} /></g>)}
          </svg>
        </Card>
      </div>
    </section>
  );
}
