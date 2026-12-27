import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Entry } from "./schema";

export class StorageNotConfigured extends Error {}

export interface Store {
  list(col: string): Promise<Entry[]>;
  get(col: string, id: string): Promise<Entry | null>;
  create(col: string, id: string, data: object): Promise<void>;
  patch(col: string, id: string, data: object): Promise<boolean>;
  remove(col: string, id: string): Promise<boolean>;
  /** Rögzít egy eseményt, és hamisat ad, ha a kulcs túllépte a keretet. */
  allow(key: string, max: number, windowSec: number): Promise<boolean>;
}

const LIMIT = 500;
const notFound = (e: unknown) => (e as { code?: number }).code === 5;

/** Cloud Firestore, kizárólag szerveroldalról, szolgáltatásfiókkal. */
export function firestoreStore(db: Firestore): Store {
  const entry = (id: string, d: object) => ({ ...d, id }) as Entry;
  return {
    async list(col) {
      const s = await db.collection(col).orderBy("createdAt", "desc").limit(LIMIT).get();
      return s.docs.map((d) => entry(d.id, d.data()));
    },
    async get(col, id) {
      const d = await db.collection(col).doc(id).get();
      return d.exists ? entry(d.id, d.data()!) : null;
    },
    async create(col, id, data) { await db.collection(col).doc(id).create(data); },
    async patch(col, id, data) {
      try { await db.collection(col).doc(id).update(data as Record<string, any>); return true; }
      catch (e) { if (notFound(e)) return false; throw e; }
    },
    async remove(col, id) {
      const ref = db.collection(col).doc(id);
      if (!(await ref.get()).exists) return false;
      await ref.delete();
      return true;
    },
    allow(key, max, windowSec) {
      const ref = db.collection("rate").doc(createHash("sha256").update(key).digest("hex"));
      return db.runTransaction(async (tx) => {
        const now = Date.now();
        const hits: number[] = ((await tx.get(ref)).data()?.hits ?? []).filter((t: number) => now - t < windowSec * 1000);
        if (hits.length >= max) return false;
        tx.set(ref, { hits: [...hits, now], at: now });
        return true;
      });
    },
  };
}

/** Fejlesztéshez (és saját szerverhez STORAGE=file mellett): egyetlen JSON fájl. */
function fileStore(): Store {
  const file = path.join(process.cwd(), ".data", "store.json");
  type Data = { cols: Record<string, Entry[]>; rate: { key: string; at: number }[] };
  let queue: Promise<unknown> = Promise.resolve();
  function run<T>(fn: (d: Data) => T, write = false): Promise<T> {
    const next = queue.then(async () => {
      let data: Data = { cols: {}, rate: [] };
      try { data = JSON.parse(await fs.readFile(file, "utf8")); }
      catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
      const out = fn(data);
      if (write) {
        await fs.mkdir(path.dirname(file), { recursive: true });
        await fs.writeFile(file + ".tmp", JSON.stringify(data));
        await fs.rename(file + ".tmp", file);
      }
      return out;
    });
    queue = next.catch(() => {});
    return next;
  }
  const col = (d: Data, c: string) => (d.cols[c] ??= []);
  return {
    list: (c) => run((d) => [...col(d, c)].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, LIMIT)),
    get: (c, id) => run((d) => col(d, c).find((x) => x.id === id) ?? null),
    create: (c, id, data) => run((d) => { col(d, c).push({ ...data, id } as Entry); }, true),
    patch: (c, id, data) => run((d) => { const x = col(d, c).find((e) => e.id === id); if (x) Object.assign(x, data); return !!x; }, true),
    remove: (c, id) => run((d) => { const n = col(d, c).length; d.cols[c] = col(d, c).filter((e) => e.id !== id); return n !== d.cols[c].length; }, true),
    allow: (key, max, windowSec) => run((d) => {
      const now = Date.now();
      d.rate = d.rate.filter((r) => now - r.at < 86_400_000);
      if (d.rate.filter((r) => r.key === key && now - r.at < windowSec * 1000).length >= max) return false;
      d.rate.push({ key, at: now });
      return true;
    }, true),
  };
}

/** A szolgáltatásfiók JSON-ja, nyersen vagy base64 kódolva. */
export function parseServiceAccount(raw: string) {
  const text = raw.trim().startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
  const j = JSON.parse(text);
  return { projectId: j.project_id, clientEmail: j.client_email, privateKey: String(j.private_key).replace(/\\n/g, "\n") };
}

const g = globalThis as unknown as { erpStore?: Store };
const fileAllowed = () => process.env.NODE_ENV !== "production" || process.env.STORAGE === "file";
export const storageReady = () => Boolean(process.env.FIREBASE_SERVICE_ACCOUNT) || fileAllowed();

export function store(): Store {
  if (g.erpStore) return g.erpStore;
  const account = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (account) {
    const app = getApps()[0] ?? initializeApp({ credential: cert(parseServiceAccount(account)) });
    return (g.erpStore = firestoreStore(getFirestore(app)));
  }
  if (fileAllowed()) return (g.erpStore = fileStore());
  throw new StorageNotConfigured("FIREBASE_SERVICE_ACCOUNT hiányzik");
}
