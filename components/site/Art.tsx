/** Saját arculati elemek: kupola a hídívek felett. */
export function Mark({ className = "", draw = false }: { className?: string; draw?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={`${draw ? "draw" : ""} ${className}`} aria-hidden>
      <path pathLength={1} d="M24 3v7M21 5.5h6" />
      <path pathLength={1} d="M20.5 13.5v-2.8h7v2.8" />
      <path pathLength={1} d="M11 27c0-8 5.800-13.500 13-13.500S37 19 37 27" />
      <path pathLength={1} d="M13 27v7M19 27v7M29 27v7M35 27v7M9 27h30M9 34h30" />
      <path pathLength={1} d="M3 45c0-4 3-7 7-7s7 3 7 7c0-4 3-7 7-7s7 3 7 7c0-4 3-7 7-7s7 3 7 7" />
    </svg>
  );
}

export function Skyline({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" fill="none" stroke="currentColor" strokeWidth="1" className={`text-bone/40 ${className}`} aria-hidden>
      <path d="M0 190h120v-50h40v50h30v-80h55v80h35v-45h60v45h90v-22h40v-70h30v70h20v-30h10c0-44 26-72 60-76v-16h-8 16-8v-8 8c34 4 60 32 60 76h10v30h20v-70h30v70h40v22h70v-60h55v60h40v-95h45v95h30v-40h70v40h122" />
      <path d="M0 214q75-44 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0M0 214h1200" />
    </svg>
  );
}
