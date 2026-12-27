"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { SiDiscord } from "react-icons/si";
import type { DiscordInfo } from "@/lib/discord";
import { JoinButton } from "./Page";

/** Élő szerveradatok: 60 másodpercenként frissül, csak a valós értékeket mutatja. */
export default function DiscordPanel({ initial }: { initial: DiscordInfo }) {
  const [d, setD] = useState(initial);
  useEffect(() => {
    const load = () => {
      if (document.hidden) return;
      fetch("/api/discord").then((r) => (r.ok ? r.json() : null)).then((n) => n && setD(n)).catch(() => {});
    };
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, []);
  return (
    <section aria-labelledby="discord-cim" className="wrap py-28">
      <div className="glass spot relative overflow-hidden rounded-3xl p-7 sm:p-12">
        <SiDiscord aria-hidden className="absolute -top-10 -right-8 size-80 rotate-12 text-white/[.04]" />
        <div className="relative grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div>
            <div className="flex items-center gap-4">
              {d.icon ? <img src={d.icon} alt="" width={64} height={64} className="rounded-2xl" /> : <span className="grid size-16 place-items-center rounded-2xl bg-white/8"><SiDiscord className="size-8" aria-hidden /></span>}
              <p className="font-display text-xl font-bold">{d.name ?? "Esztergomi RP"}</p>
            </div>
            <h2 id="discord-cim" className="h2 mt-8">A város kapuja a Discord</h2>
            <p className="lead mt-4">{d.description ?? "Bejelentések, frakciók, egyeztetés és segítség egy helyen. Itt indul minden szolgálat."}</p>
            <div className="mt-8"><JoinButton invite={d.inviteUrl} /></div>
            {!d.inviteUrl && <p className="mt-3 text-sm text-mist">A meghívó linkjét kérd a közösség egyik tagjától.</p>}
          </div>
          {d.members != null || d.online != null ? (
            <div aria-live="polite">
              <dl className="grid grid-cols-2 gap-3">
                {([["Tag", d.members], ["Most online", d.online]] as const).map(([label, v]) => v != null && (
                  <div key={label} className="rounded-2xl border border-white/10 bg-black/40 p-5">
                    <dd className="font-display text-4xl font-extrabold tabular-nums sm:text-5xl">{v.toLocaleString("hu-HU")}</dd>
                    <dt className="mt-1 text-sm text-mist">{label}</dt>
                  </div>
                ))}
              </dl>
              {d.onlineMembers.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-2">
                  {d.onlineMembers.map((m, i) => <li key={i} title={m.name}><img src={m.avatar} alt={m.name} width={38} height={38} loading="lazy" className="rounded-full border border-white/20" /></li>)}
                </ul>
              )}
            </div>
          ) : (
            <SiDiscord aria-hidden className="mx-auto size-40 text-white/15 max-lg:hidden" />
          )}
        </div>
      </div>
    </section>
  );
}
