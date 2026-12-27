/**
 * SZABÁLYZAT. Másold be a Discord szabályzat-csatornájának hivatalos szövegét.
 * A tartalomjegyzék, a számozás és a kereső magától elkészül.
 *
 * Példa a formára:
 * { id: "altalanos", title: "A fejezet címe", rules: ["Első pont szövege.", "Második pont szövege."] }
 */
export type RuleSection = { id: string; title: string; intro?: string; rules: string[] };

export const rulesUpdated = ""; // pl. "2026. december 27."
export const rules: RuleSection[] = [];
