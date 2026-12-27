import "server-only";

export type DiscordInfo = {
  inviteUrl: string | null;
  name: string | null; description: string | null; icon: string | null;
  members: number | null; online: number | null;
  onlineMembers: { name: string; avatar: string; status: string }[];
};

export function inviteCode() {
  const raw = process.env.DISCORD_INVITE?.trim();
  if (!raw) return null;
  const code = raw.replace(/\/+$/, "").split("/").pop()!.split("?")[0];
  return /^[A-Za-z0-9-]{2,32}$/.test(code) ? code : null;
}
export const inviteUrl = () => (inviteCode() ? `https://discord.gg/${inviteCode()}` : null);

async function json(url: string) {
  try {
    const r = await fetch(url, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

/** Valós adatok a Discord nyilvános API-jából; bot token nem kell hozzá. */
export async function getDiscord(): Promise<DiscordInfo> {
  const code = inviteCode();
  const guild = /^\d{15,22}$/.test(process.env.DISCORD_GUILD_ID ?? "") ? process.env.DISCORD_GUILD_ID : null;
  const [inv, widget] = await Promise.all([
    code ? json(`https://discord.com/api/v10/invites/${code}?with_counts=true`) : null,
    guild ? json(`https://discord.com/api/guilds/${guild}/widget.json`) : null,
  ]);
  const g = inv?.guild;
  return {
    inviteUrl: inviteUrl(),
    name: g?.name ?? widget?.name ?? null,
    description: g?.description ?? null,
    icon: g?.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=256` : null,
    members: inv?.approximate_member_count ?? null,
    online: inv?.approximate_presence_count ?? widget?.presence_count ?? null,
    onlineMembers: (widget?.members ?? []).slice(0, 18).map((m: { username: string; avatar_url: string; status: string }) =>
      ({ name: m.username, avatar: m.avatar_url, status: m.status })),
  };
}

export async function notifyStaff(title: string, code: string, fields: [string, string][]) {
  const hook = process.env.DISCORD_WEBHOOK_URL;
  if (!hook) return false;
  let budget = 5000;
  const embedFields = fields.slice(0, 20).map(([name, value]) => {
    const v = value.slice(0, Math.max(0, Math.min(1000, budget))) || "…";
    budget -= v.length + name.length;
    return { name: name.slice(0, 250), value: v };
  });
  try {
    const r = await fetch(hook, {
      method: "POST", headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        allowed_mentions: { parse: [] },
        embeds: [{ title: `Új jelentkezés: ${title}`, color: 0xeef0f2, fields: embedFields, footer: { text: `Azonosító: ${code}` }, timestamp: new Date().toISOString() }],
      }),
    });
    return r.ok;
  } catch { return false; }
}
