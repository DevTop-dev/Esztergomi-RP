"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { VehicleKind } from "./Vehicle";

const Vehicle = dynamic(() => import("./Vehicle"), { ssr: false });

/** Csak nagy kijelzőn és WebGL2 mellett töltődik be, telefonon nem viszi az adatot. */
export default function VehicleStage({ kind }: { kind: VehicleKind }) {
  const [mode, setMode] = useState<null | { still: boolean }>(null);
  useEffect(() => {
    if (innerWidth < 1024 || !document.createElement("canvas").getContext("webgl2")) return;
    setMode({ still: matchMedia("(prefers-reduced-motion: reduce)").matches });
  }, []);
  return <div aria-hidden className="h-full w-full">{mode && <Vehicle kind={kind} still={mode.still} />}</div>;
}
