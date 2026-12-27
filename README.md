# Esztergomi RP weboldal

Next.js, TypeScript, Tailwind CSS, shadcn/ui, Three.js (React Three Fiber, Drei, Postprocessing), GSAP ScrollTrigger, Motion, Lenis, Lucide, Supabase. Node.js 22 vagy újabb kell hozzá.

## Kipróbálás a saját gépen
```bash
npm install
cp .env.example .env.local   # majd töltsd ki
npm run dev                  # http://localhost:3000
```
## 3D
- A modellek (`public/models/*.glb`) saját készítésűek: `scripts/build-models.mjs`, újragenerálás: `npm run models`. Saját, licencelt GLB-vel cserélhetők (kerekek: `wheel_*` csomópont, villogók: `beacon_a` / `beacon_b` anyag; az autó az X tengely felé nézzen).
- A kamera állomásai: `components/three/CityScene.tsx`, `SHOTS`. A feliratok: `components/home/Hero.tsx`, `stops`.
- Mobilon nincs tükröződés, árnyék és utómunka, kevesebb az autó. Gyengébb asztali gépen ezek maguktól kikapcsolnak.

Fejlesztés közben adatbázis nélkül is működik: a jelentkezések a `.data/store.json` fájlba kerülnek.

## Élesítés (Vercel)
1. Töltsd fel a mappát egy GitHub-repóba, majd importáld a Vercelen.
2. Hozz létre egy Supabase-projektet, és futtasd le a `supabase/migrations/0001_init.sql` fájlt az SQL Editorban.
3. Állítsd be a környezeti változókat (lent), majd indíts új deployt.

| Változó | Mire való | Kötelező |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Saját domain esetén a végleges cím (SEO, megosztási kép). Vercelen enélkül a projekt címét használja. | nem |
| `SUPABASE_URL` | A Supabase-projekt címe. | igen |
| `SUPABASE_SERVICE_ROLE_KEY` | Titkos szerverkulcs (service_role vagy `sb_secret_…`). Nélküle élesben nem fogad beküldést. | igen |
| `ADMIN_PASSWORD` | Az `/admin` jelszava, legalább 12 karakter. | igen |
| `SESSION_SECRET` | Legalább 32 véletlen karakter (`openssl rand -hex 32`). | igen |
| `DISCORD_INVITE` | Állandó (soha le nem járó) meghívó. | ajánlott |
| `DISCORD_WEBHOOK_URL` | Értesítés minden jelentkezésről. | ajánlott |
| `DISCORD_GUILD_ID` | Online tagok listája. | nem |
| `CONTACT_EMAIL` | E-mail a Kapcsolat oldalon. | nem |

Saját szerveren, Supabase nélkül: `STORAGE=file`, tartós lemezzel és egyetlen példányban.
Az IP alapú korlát megbízható proxyt feltételez (Vercelen adott). Saját szerveren a proxy írja felül az `x-real-ip` fejlécet.

## Discord beállítása
- **Meghívó:** Meghívás > a linknél „Soha ne járjon le”, korlátlan használat. Ebből jön a szerver neve, ikonja, tag- és online száma. Bot nem kell.
- **Webhook:** zárt staff-csatorna > Csatorna szerkesztése > Integrációk > Webhookok. A linket kezeld titokként.
- **Online lista:** Szerverbeállítások > Widget > bekapcsolás, majd a szerver azonosítója a `DISCORD_GUILD_ID`-be. Figyelem: ez az online tagok nevét és képét nyilvánosan megjeleníti.

## Tartalom szerkesztése
| Fájl | Tartalom |
|---|---|
| `content/factions.ts` | Frakciók (képek: `public/factions/`) |
| `content/rules.ts` | Szabályzat (tartalomjegyzék és kereső automatikus) |
| `content/staff.ts` | Staff (képek: `public/staff/`) |
| `content/site.ts` | Név, jelmondat, menü |
| `lib/applications.ts` | Jelentkezési típusok és kérdések |

Minden fájl tetején ott a kitöltési minta. Mentés és feltöltés után az oldal frissül.
A frakciók felvétele után a jelentkezési űrlapon legördülő listaként is megjelennek.

## Admin felület
`/admin` (nincs a menüben): keresés, állapot (új, folyamatban, elfogadva, elutasítva), törlés. A legfrissebb 500 jelentkezést mutatja.

## Élesítés előtt ellenőrizd
- A Rólunk, a Főoldal kártyái és az `adatkezeles` oldal szövege általános megfogalmazás. Igazítsd a közösség valódi gyakorlatához.
- Küldj egy próbajelentkezést, és nézd meg, megérkezik-e a Discordra és az `/admin` alá.
