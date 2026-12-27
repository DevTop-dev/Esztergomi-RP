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
  { href: "/rolunk", label: "Rólunk" },
  { href: "/frakciok", label: "Frakciók" },
  { href: "/szabalyzat", label: "Szabályzat" },
  { href: "/staff", label: "Staff Team" },
  { href: "/jelentkezes", label: "Jelentkezés" },
  { href: "/kapcsolat", label: "Kapcsolat" },
];
