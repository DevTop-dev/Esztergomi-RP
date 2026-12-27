import { SiDiscord } from "react-icons/si";
import { Skyline } from "./Art";

export function PageHead({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="relative overflow-hidden pt-36 pb-14 sm:pt-48 sm:pb-20">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_90%_at_75%_100%,rgb(61_123_255/.11),transparent),radial-gradient(50%_70%_at_20%_100%,rgb(255_184_103/.07),transparent)]" />
      <Skyline className="absolute inset-x-0 bottom-0 h-44 w-full opacity-60 [mask-image:linear-gradient(to_right,transparent_10%,#000_70%)]" />
      <div className="wrap relative">
        <h1 className="text-[clamp(2.6rem,8vw,6.5rem)] leading-[.95] font-extrabold">{title}</h1>
        <p className="lead mt-6">{lead}</p>
      </div>
      <div className="lightbar absolute inset-x-0 bottom-0" />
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
