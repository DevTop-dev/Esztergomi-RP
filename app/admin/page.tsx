import type { Metadata } from "next";
import { Dashboard, Login } from "@/components/admin/Admin";
import { listApplications, type Application } from "@/lib/db";
import { adminReady, isAdmin } from "@/lib/security";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Page() {
  let content: React.ReactNode;
  if (!adminReady()) content = <p className="lead">Állítsd be az ADMIN_PASSWORD (legalább 12 karakter) és a SESSION_SECRET (legalább 32 karakter) változót. Részletek a README fájlban.</p>;
  else if (!(await isAdmin())) content = <Login />;
  else {
    let items: Application[] | null = null;
    try { items = await listApplications(); } catch (e) { console.error(e); }
    content = items ? <Dashboard items={items} /> : <p className="lead">Az adatbázis nem érhető el. Ellenőrizd a Supabase beállításait, és hogy lefutott-e az SQL migráció.</p>;
  }
  return <div className="wrap min-h-[70vh] pt-32"><h1 className="mb-8 text-3xl sm:text-4xl font-extrabold">Jelentkezések</h1>{content}</div>;
}
