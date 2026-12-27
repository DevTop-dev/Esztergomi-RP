import "server-only";
import { slugify, type CollectionName, type Entry } from "./schema";
import { storageReady, store } from "./store";

/** Nyilvános oldalak olvasója: hiba esetén üres listát ad, hogy az oldal sose omoljon össze. */
async function safe(col: CollectionName): Promise<Entry[]> {
  if (!storageReady()) return [];
  try { return await store().list(col); }
  catch (e) { console.error(col, e); return []; }
}
const byOrder = (a: Entry, b: Entry) => (a.order ?? 0) - (b.order ?? 0) || String(a.name ?? a.title).localeCompare(String(b.name ?? b.title), "hu");

export const getFactions = async () => (await safe("factions")).sort(byOrder).map((f) => ({ ...f, slug: f.slug || slugify(f.name) }) as Entry);
export const getStaff = async () => (await safe("staff")).sort(byOrder);
export const getRules = async () => (await safe("rules")).sort(byOrder);
export const getPartners = async () => (await safe("partners")).sort(byOrder);
export const getNews = async () => (await safe("news")).sort((a, b) => Number(b.pinned) - Number(a.pinned) || String(b.date).localeCompare(String(a.date)) || b.createdAt.localeCompare(a.createdAt));
export const getEvents = async () => (await safe("events")).sort((a, b) => String(a.start).localeCompare(String(b.start)));
export const getSettings = async () => (await safe("settings")).find((s) => s.id === "site") ?? ({ id: "site", createdAt: "" } as Entry);
