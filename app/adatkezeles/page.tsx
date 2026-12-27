import type { Metadata } from "next";
import { PageHead } from "@/components/site/Page";

export const metadata: Metadata = { title: "Adatkezelés", alternates: { canonical: "/adatkezeles" } };

const parts = [
  ["Mit kérünk", "A Discord- és Roblox-felhasználónevedet, a korosztályodat és az űrlapon adott válaszaidat. Valódi nevet, címet, telefonszámot vagy jelszót nem kérünk, és ne is írj be ilyet."],
  ["Mire használjuk", "Kizárólag a jelentkezések és megkeresések elbírálására. Nem adjuk el, és hirdetésre nem használjuk."],
  ["Hol tároljuk, ki látja", "A weboldal Google Firebase (Cloud Firestore) adatbázisában és a staff zárt Discord-csatornájában. A vezetőség erre jogosult tagjai látják. A túlterhelés elleni védelemhez az IP-címedből képzett, vissza nem fejthető azonosítót tárolunk. Ehhez a legutóbbi próbálkozások időpontját jegyezzük fel, más célra nem használjuk."],
  ["Piszkozat a saját eszközödön", "Az űrlap kitöltés közben a böngésződ tárhelyére menti a válaszaidat, hogy ne vesszenek el. Ez nem jut el hozzánk a beküldésig, és a Piszkozat törlése gombbal bármikor eltávolíthatod."],
  ["Törlés kérése", "A Discord-szerveren jelezd a vezetőségnek, hogy töröljék a jelentkezésedet. Add meg az azonosítót, amit a beküldéskor kaptál."],
  ["13 éven aluliak", "A Discord használata legalább 13 éves kortól engedélyezett, ezért ennél fiatalabbtól nem fogadunk jelentkezést."],
];

export default function Page() {
  return (
    <>
      <PageHead title="Adatkezelés" lead="Röviden arról, mi történik a jelentkezésed során megadott adatokkal." />
      <div className="wrap !max-w-3xl pt-16">
        {parts.map(([t, x]) => <section key={t} className="mb-10"><h2 className="text-2xl font-bold">{t}</h2><p className="mt-3 leading-relaxed text-mist">{x}</p></section>)}
      </div>
    </>
  );
}
