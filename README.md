# Esztergomi RP weboldal

Next.js, TypeScript, Tailwind CSS, Three.js (React Three Fiber, Drei, Postprocessing), GSAP ScrollTrigger, Motion, Lenis, Firebase (Cloud Firestore). Node.js 22 vagy újabb kell hozzá.

## Kipróbálás a saját gépen
```bash
npm install
cp .env.example .env.local   # majd töltsd ki
npm run dev                  # http://localhost:3000
```
Fejlesztés közben Firebase nélkül is működik: az adatok a `.data/store.json` fájlba kerülnek.

## Firebase bekapcsolása
1. https://console.firebase.google.com → új projekt (az ingyenes Spark csomag elég).
2. **Build → Firestore Database → Create database**, éles (production) módban, európai régióban.
3. A **Rules** fülre másold be a `firestore.rules` tartalmát (minden közvetlen hozzáférés tiltva, az oldal a szerverről éri el).
4. **Project settings → Service accounts → Generate new private key.** A letöltött JSON titkos.
5. Vercel → a projekt → **Settings → Environment Variables**:

| Változó | Érték | Kötelező |
|---|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | a JSON fájl teljes tartalma | igen |
| `ADMIN_PASSWORD` | saját jelszó, legalább 12 karakter | igen |
| `SESSION_SECRET` | legalább 32 véletlen karakter | igen |

6. **Deployments → Redeploy.** Ezután a `/admin` oldalon be tudsz lépni.

A többi (opcionális) változó a `.env.example` fájlban van.

Képekhez nem kell Firebase Storage (az fizetős csomagot igényelne): a böngésző feltöltés előtt kicsinyíti őket, és a Firestore-ba kerülnek.

## Tartalom feltöltése (`/admin`)
Frakciók (embléma, borítókép, leírás), staff (profilkép, rang, szekció), szabályzat (kategóriák), hírek, események, partnerek, beállítások (Discord-meghívó, bemutatkozás, e-mail). A jelentkezéseknél állapot, belső jegyzet és a jelentkezőnek szánt üzenet adható meg.

## Discord
- **Meghívó:** állandó, le nem járó link; az Admin → Beállítások alatt vagy a `DISCORD_INVITE` változóban. Ebből jön a tag- és online szám, bot nélkül.
- **Online lista:** widget bekapcsolása + `DISCORD_GUILD_ID` (az online tagok neve és képe nyilvánosan látszik).
- **Jelentkezés-értesítés:** `DISCORD_WEBHOOK_URL` (zárt staff-csatorna).
- **Hírek kiküldése:** `DISCORD_NEWS_WEBHOOK_URL`.
- **Bejelentések megjelenítése:** `DISCORD_BOT_TOKEN` és `DISCORD_ANNOUNCEMENT_CHANNEL_ID`. A botnak a Message Content Intent, valamint a csatorna olvasása és az üzenetelőzmények jogosultsága kell.

A taglétszám-grafikon napi egy mérésből épül (a főoldal vagy a statisztika oldal látogatásakor), ezért két nap után jelenik meg.

## 3D
- A modellek (`public/models/*.glb`) saját készítésűek: `scripts/build-models.mjs`, `npm run models`.
- A kamera állomásai: `components/three/CityScene.tsx`, `SHOTS`. A feliratok: `components/home/Hero.tsx`.
- Telefonon nincs tükröződés, árnyék és utómunka; gyengébb gépen ezek maguktól kikapcsolnak.
