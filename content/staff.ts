/**
 * STAFF. Csak valós adatokat vegyél fel. A kép a public/staff mappába kerüljön;
 * ha nincs kép, a monogram jelenik meg.
 *
 * Példa a formára:
 * { name: "Megjelenített név", rank: "Rang a Discordon", group: "Vezetőség",
 *   bio: "Rövid bemutatkozás.", avatar: "/staff/nev.jpg", discord: "felhasznalonev" }
 */
export type StaffMember = {
  name: string; rank: string; group: string; bio?: string; avatar?: string; discord?: string;
};

export const staff: StaffMember[] = [];
