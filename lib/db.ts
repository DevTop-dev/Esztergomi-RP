import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Status } from "./applications";

export type Application = {
  id: string; code: string; type: string; status: Status; discord: string;
  data: Record<string, string>; notified: boolean; createdAt: string;
};
type NewApplication = Pick<Application, "code" | "type" | "discord" | "data">;

export class StorageNotConfigured extends Error {}

const url = process.env.SUPABASE_URL;
// Titkos (service_role) kulcs: csak a szerveren él, a böngészőbe soha nem jut el.
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
// Fájlos tárolás csak fejlesztéshez; élesben a szerver nélküli tárhelyek törlik a fájlokat.
const fileAllowed = process.env.NODE_ENV !== "production" || process.env.STORAGE === "file";

let client: SupabaseClient | undefined;
function db() {
  if (!url || !key) return null;
  client ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(8000) }) },
  });
  return client;
}

function ok<T>({ data, error }: { data: T; error: { message: string } | null }): T {
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data;
}

const file = path.join(process.cwd(), ".data", "store.json");
type Store = { applications: Application[]; rate: { key: string; at: number }[] };
let queue: Promise<unknown> = Promise.resolve();

function withFile<T>(fn: (s: Store) => T, write = false): Promise<T> {
  if (!fileAllowed) throw new StorageNotConfigured("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY hiányzik");
  const run = queue.then(async () => {
    let store: Store = { applications: [], rate: [] };
    try { store = JSON.parse(await fs.readFile(file, "utf8")); }
    catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
    const out = fn(store);
    if (write) {
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file + ".tmp", JSON.stringify(store));
      await fs.rename(file + ".tmp", file);
    }
    return out;
  });
  queue = run.catch(() => {});
  return run;
}

const columns = "id, code, type, status, discord, data, notified, createdAt:created_at";

/** Rögzít egy eseményt, és hamisat ad, ha a kulcs túllépte a keretet. */
export async function allow(key: string, max: number, windowSec: number): Promise<boolean> {
  const sb = db();
  if (sb) return ok(await sb.rpc("allow_event", { p_key: key, p_max: max, p_window: windowSec })) === true;
  return withFile((s) => {
    const now = Date.now();
    s.rate = s.rate.filter((r) => now - r.at < 86_400_000);
    if (s.rate.filter((r) => r.key === key && now - r.at < windowSec * 1000).length >= max) return false;
    s.rate.push({ key, at: now });
    return true;
  }, true);
}

export async function createApplication(a: NewApplication): Promise<string> {
  const id = randomUUID();
  const sb = db();
  if (sb) ok(await sb.from("applications").insert({ id, ...a }));
  else await withFile((s) => {
    s.applications.unshift({ ...a, id, status: "new", notified: false, createdAt: new Date().toISOString() });
  }, true);
  return id;
}

export async function markNotified(id: string) {
  const sb = db();
  if (sb) ok(await sb.from("applications").update({ notified: true }).eq("id", id));
  else await withFile((s) => { const a = s.applications.find((x) => x.id === id); if (a) a.notified = true; }, true);
}

export async function listApplications(): Promise<Application[]> {
  const sb = db();
  if (sb) return ok(await sb.from("applications").select(columns).order("created_at", { ascending: false }).limit(500)) as unknown as Application[];
  return withFile((s) => s.applications.slice(0, 500));
}

export async function setStatus(id: string, status: Status) {
  const sb = db();
  if (sb) return (ok(await sb.from("applications").update({ status }).eq("id", id).select("id")) ?? []).length > 0;
  return withFile((s) => { const a = s.applications.find((x) => x.id === id); if (a) a.status = status; return !!a; }, true);
}

export async function deleteApplication(id: string) {
  const sb = db();
  if (sb) return (ok(await sb.from("applications").delete().eq("id", id).select("id")) ?? []).length > 0;
  return withFile((s) => {
    const n = s.applications.length;
    s.applications = s.applications.filter((x) => x.id !== id);
    return n !== s.applications.length;
  }, true);
}
