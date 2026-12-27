/**
 * FRAKCIÓK. Csak a Discord-szerveren ténylegesen létező frakciókat vedd fel.
 * Amíg a lista üres, az oldal "Hamarosan" állapotot mutat.
 *
 * Példa (cseréld a sajátodra):
 * {
 *   id: "egyedi-azonosito",          // kisbetű, ékezet nélkül
 *   name: "A frakció neve",
 *   summary: "Egy mondat a kártyára.",
 *   description: "Hosszabb bemutatkozás.",
 *   details: ["Feladatkör", "Feltétel", "Vezető neve"],
 *   image: "/factions/egyedi-azonosito.jpg",  // opcionális, a public/factions mappába
 *   accent: "#3d7bff",
 *   recruiting: true,                // megjelenik a jelentkezési űrlapon
 * }
 */
export type Faction = {
  id: string; name: string; summary: string; description: string;
  details: string[]; image?: string; accent?: string; recruiting?: boolean;
};

export const factions: Faction[] = [];
