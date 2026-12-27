import Link from "next/link";
import { Skyline } from "@/components/site/Art";

export default function NotFound() {
  return (
    <div className="relative grid min-h-[80svh] place-items-center text-center">
      <div className="relative z-10 px-5">
        <h1 className="text-5xl font-extrabold">Ez az utca nincs a térképen</h1>
        <p className="mt-4 text-mist">A keresett oldal nem létezik (404).</p>
        <Link href="/" className="btn btn-solid mt-8">Vissza a főoldalra</Link>
      </div>
      <Skyline className="absolute inset-x-0 bottom-0 h-48 w-full" />
    </div>
  );
}
