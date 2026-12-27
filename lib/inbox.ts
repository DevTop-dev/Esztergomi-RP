import "server-only";
import { randomUUID } from "node:crypto";
import type { Status } from "./applications";
import { store } from "./store";

export type Application = {
  id: string; code: string; type: string; status: Status; discord: string;
  data: Record<string, string>; notified: boolean; createdAt: string;
  note?: string; reply?: string;
};

export async function createApplication(a: Pick<Application, "code" | "type" | "discord" | "data">) {
  const id = randomUUID();
  await store().create("applications", id, { ...a, status: "new", notified: false, note: "", reply: "", createdAt: new Date().toISOString() });
  return id;
}
export const listApplications = async () => (await store().list("applications")) as unknown as Application[];
