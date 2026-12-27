import { getEvents } from "@/lib/content";
import { budapestToDate } from "@/lib/schema";

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

/** Naptárfájl egy eseményhez (Google, Apple, Outlook). */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ev = (await getEvents()).find((x) => x.id === id);
  if (!ev) return new Response(null, { status: 404 });
  const start = budapestToDate(ev.start);
  const end = ev.end ? budapestToDate(ev.end) : new Date(start.getTime() + 3_600_000);
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Esztergomi RP//HU", "BEGIN:VEVENT", `UID:${ev.id}@esztergomi-rp`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${esc(ev.title)}`, `LOCATION:${esc(ev.location ?? "")}`, `DESCRIPTION:${esc(ev.description ?? "")}`, "END:VEVENT", "END:VCALENDAR"];
  return new Response(lines.join("\r\n"), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="esemeny.ics"` } });
}
