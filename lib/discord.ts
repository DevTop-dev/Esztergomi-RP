import "server-only";
import { getSettings } from "./content";
import { storageReady, store } from "./store";

export type DiscordInfo = {
  inviteUrl: string | null;
  name: string | null; description: string | null; icon: string | null;
  members: number | null; online: number | null;
  onlineMembers: { name: string; avatar: string; status: string }[];
};
export type Announcement = { id: string; author: string; text: string; date: string; image: string | null };

export function parseInvite(raw?: string | null) {
  if (!raw?.trim()) return null;
  const code = raw.trim().replace(/\/+$/, "").split("/").pop()!.split("?")[0];
  return /^[A-Za-z0-9-]{2,32}$/.test(code) ? code : null;
}
/** Az admin felületen megadott meghívó elsőbbséget élvez a környezeti változóval szemben. */
export async function inviteCode() {
  return parseInvite((await getSettings()).discordInvite) ?? parseInvite(process.env.DISCORD_INVITE);
}
export async function inviteUrl() { const c = await inviteCode(); return c ? `https://discord.gg/${c}` : null; }

async function json(url: string, headers?: Record<string, string>, revalidate = 60) {
  try {
    const r = await fetch(url, { headers, next: { revalidate }, signal: AbortSignal.timeout(4000) });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

/** Valós adatok a Discord nyilvános API-jából; bot token nem kell hozzá. */
export async function getDiscord(): Promise<DiscordInfo> {
  const code = await inviteCode();
  const guild = /^\d{15,22}$/.test(process.env.DISCORD_GUILD_ID ?? "") ? process.env.DISCORD_GUILD_ID : null;
  const [inv, widget] = await Promise.all([
    code ? json(`https://discord.com/api/v10/invites/${code}?with_counts=true`) : null,
    guild ? json(`https://discord.com/api/guilds/${guild}/widget.json`) : null,
  ]);
  const g = inv?.guild;
  return {
    inviteUrl: code ? `https://discord.gg/${code}` : null,
    name: g?.name ?? widget?.name ?? null,
    description: g?.description ?? null,
    icon: g?.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=256` : null,
    members: inv?.approximate_member_count ?? null,
    online: inv?.approximate_presence_count ?? widget?.presence_count ?? null,
    onlineMembers: (widget?.members ?? []).slice(0, 18).map((m: { username: string; avatar_url: string; status: string }) =>
      ({ name: m.username, avatar: m.avatar_url, status: m.status })),
  };
}

/** Naponta egy pillanatkép a taglétszámról; ebből rajzolódik a növekedési grafikon. */
export async function snapshot(d: DiscordInfo) {
  if (d.members == null || !storageReady()) return;
  const day = new Date().toISOString().slice(0, 10);
  try {
    if (!(await store().get("stats", day))) await store().create("stats", day, { createdAt: day, members: d.members, online: d.online ?? 0 });
  } catch (e) { console.error("stats", e); }
}

/** A bejelentés-csatorna legutóbbi üzenetei. Bot token és csatornaazonosító kell hozzá. */
export async function getAnnouncements(): Promise<Announcement[]> {
  const token = process.env.DISCORD_BOT_TOKEN;
  const channel = process.env.DISCORD_ANNOUNCEMENT_CHANNEL_ID;
  if (!token || !/^\d{15,22}$/.test(channel ?? "")) return [];
  const list = await json(`https://discord.com/api/v10/channels/${channel}/messages?limit=8`, { Authorization: `Bot ${token}` }, 120);
  if (!Array.isArray(list)) return [];
  return list.map((m: any) => ({
    id: m.id, author: m.author?.global_name ?? m.author?.username ?? "",
    text: cleanMessage(m.content || m.embeds?.[0]?.description || m.embeds?.[0]?.title || ""),
    date: m.timestamp,
    image: m.attachments?.find((a: any) => a.content_type?.startsWith("image/") && a.url.startsWith("https://cdn.discordapp.com/"))?.url ?? null,
  })).filter((a) => a.text || a.image).slice(0, 5);
}
export const cleanMessage = (s: string) => s.replace(/<a?:(\w+):\d+>/g, "").replace(/<[@#][!&]?\d+>/g, "").replace(/@(everyone|here)/g, "").replace(/[*_~`>|#]+/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, 700);

async function webhook(url: string | undefined, embed: object) {
  if (!url) return false;
  try {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(5000), body: JSON.stringify({ allowed_mentions: { parse: [] }, embeds: [embed] }) });
    return r.ok;
  } catch { return false; }
}

export function notifyStaff(title: string, code: string, fields: [string, string][]) {
  let budget = 5000;
  return webhook(process.env.DISCORD_WEBHOOK_URL, {
    title: `Új jelentkezés: ${title}`, color: 0xeef0f2, footer: { text: `Azonosító: ${code}` }, timestamp: new Date().toISOString(),
    fields: fields.slice(0, 20).map(([name, value]) => {
      const v = value.slice(0, Math.max(0, Math.min(1000, budget))) || "…";
      budget -= v.length + name.length;
      return { name: name.slice(0, 250), value: v };
    }),
  });
}
export const publishNews = (title: string, summary: string, url: string) =>
  webhook(process.env.DISCORD_NEWS_WEBHOOK_URL, { title: title.slice(0, 250), description: summary.slice(0, 2000), url, color: 0x3d7bff, timestamp: new Date().toISOString() });
