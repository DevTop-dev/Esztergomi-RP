import { SiDiscord } from "react-icons/si";
import VehicleStage from "../three/VehicleStage";
import type { VehicleKind } from "../three/Vehicle";
import { Skyline } from "./Art";

export function PageHead({ title, lead, vehicle }: { title: string; lead: string; vehicle?: VehicleKind }) {
  return (
    <div className="relative overflow-hidden pt-32 pb-14 sm:pt-44 sm:pb-20">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_90%_at_80%_100%,rgb(61_123_255/.16),transparent),radial-gradient(45%_70%_at_10%_100%,rgb(255_59_74/.1),transparent)]" />
      <Skyline className="absolute inset-x-0 bottom-0 h-44 w-full opacity-50 [mask-image:linear-gradient(to_right,transparent_10%,#000_70%)]" />
      {vehicle && <div className="absolute top-24 right-0 bottom-0 w-[46%] max-lg:hidden"><VehicleStage kind={vehicle} /></div>}
      <div className="wrap pointer-events-none relative">
        <h1 className="text-[clamp(2.5rem,7vw,5.6rem)] leading-[.98] font-extrabold break-words lg:max-w-[62%]">{title}</h1>
        <p className="lead mt-6">{lead}</p>
      </div>
      <div className="lightbar absolute inset-x-0 bottom-0" />
    </div>
  );
}

/** Üres állapot: elmondja, mi a helyzet, és ad egy valódi következő lépést. */
export function Empty({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="glass mx-auto max-w-2xl rounded-2xl p-8 text-center sm:p-10">
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-mist">{text}</p>
      {children && <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function JoinButton({ invite, label = "Csatlakozás a Discordhoz", className = "btn btn-solid" }: { invite: string | null; label?: string; className?: string }) {
  return (
    <a className={className} href={invite ?? "/kapcsolat"} {...(invite ? { target: "_blank", rel: "noreferrer" } : {})}>
      <SiDiscord aria-hidden className="size-5" /> {label}
    </a>
  );
}
