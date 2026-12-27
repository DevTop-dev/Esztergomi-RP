import type { Metadata } from "next";
import { Dashboard, Login } from "@/components/admin/Admin";
import { listApplications, type Application } from "@/lib/inbox";
import { collections, type CollectionName, type Entry } from "@/lib/schema";
import { adminReady, isAdmin } from "@/lib/security";
import { storageReady, store } from "@/lib/store";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function load() {
  const names = Object.keys(collections) as CollectionName[];
  const [apps, ...lists] = await Promise.all([listApplications(), ...names.map((n) => store().list(n))]);
  return { apps: apps as Application[], content: Object.fromEntries(names.map((n, i) => [n, lists[i]])) as Record<CollectionName, Entry[]> };
}

export default async function Page() {
  let content: React.ReactNode;
  if (!adminReady()) content = <p className="lead">Állítsd be az ADMIN_PASSWORD (legalább 12 karakter) és a SESSION_SECRET (legalább 32 karakter) változót a Vercelen. Részletek a README fájlban.</p>;
  else if (!(await isAdmin())) content = <Login />;
  else if (!storageReady()) content = <p className="lead">Hiányzik a FIREBASE_SERVICE_ACCOUNT változó. A README leírja, honnan szerzed be.</p>;
  else {
    let data: Awaited<ReturnType<typeof load>> | null = null;
    try { data = await load(); } catch (e) { console.error(e); }
    content = data ? <Dashboard {...data} /> : <p className="lead">A Firestore nem érhető el. Ellenőrizd a szolgáltatásfiókot, és hogy a Firebase-projektben létre van-e hozva a Firestore adatbázis.</p>;
  }
  return <div className="wrap min-h-[70vh] pt-28"><h1 className="mb-8 text-3xl font-extrabold sm:text-4xl">Vezérlőpult</h1>{content}</div>;
}
