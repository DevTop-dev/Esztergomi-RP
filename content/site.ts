export const site = {
  name: "Esztergomi RP",
  title: "Esztergomi Roleplay",
  slogan: "Éld át a valódi szerepjáték élményét!",
  description: "Az Esztergomi RP magyar Roblox Emergency Hamburg roleplay közösség. Csatlakozz a Discord-szerverhez, és jelentkezz online.",
  url: process.env.NEXT_PUBLIC_SITE_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
};

export const nav = [
  { href: "/", label: "Főoldal" },
  { href: "/frakciok", label: "Frakciók" },
  { href: "/hirek", label: "Hírek" },
  { href: "/esemenyek", label: "Események" },
  { href: "/szabalyzat", label: "Szabályzat" },
  { href: "/staff", label: "Staff" },
  { href: "/jelentkezes", label: "Jelentkezés" },
];
export const moreNav = [
  { href: "/rolunk", label: "Rólunk" },
  { href: "/partnerek", label: "Partnerek" },
  { href: "/statisztikak", label: "Statisztikák" },
  { href: "/kapcsolat", label: "Kapcsolat" },
];
export const allNav = [...nav, ...moreNav];
