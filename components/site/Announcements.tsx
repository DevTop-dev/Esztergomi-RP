/* eslint-disable @next/next/no-img-element */
import { SiDiscord } from "react-icons/si";
import type { Announcement } from "@/lib/discord";

export default function Announcements({ items }: { items: Announcement[] }) {
  if (!items.length) return null;
  return (
    <section className="wrap pt-20">
      <h2 className="h2 mb-8">Discord-bejelentések</h2>
      <ul className="space-y-4">
        {items.map((a) => (
          <li key={a.id} className="glass flex gap-4 rounded-2xl p-5 sm:p-6">
            <SiDiscord aria-hidden className="mt-1 size-6 shrink-0 text-mist" />
            <div className="min-w-0">
              <p className="text-sm text-mist"><b className="text-bone">{a.author}</b>, {new Date(a.date).toLocaleString("hu-HU", { timeZone: "Europe/Budapest", dateStyle: "long", timeStyle: "short" })}</p>
              {a.text && <p className="prose-lines mt-2">{a.text}</p>}
              {a.image && <img src={a.image} alt="" loading="lazy" className="mt-4 max-h-80 rounded-xl" />}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
