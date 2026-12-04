/**
 * Recorded-demo fallback. When the live API can't be reached, the UI serves real recorded runs
 * of the three demo repositories from /public/demo, and says so with a banner.
 */
import type { Job, JobSummary } from "./types";

const EVENT = "necromancer:demo";
let active = false;

export function isDemo(): boolean {
  return active;
}

export function enterDemo(): void {
  if (active) return;
  active = true;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

export function onDemo(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}

export const DEMO_MESSAGE =
  "The live API is offline, so this is a recorded run. Summoning new repositories needs the backend: it runs locally in about five minutes (see the README).";

async function load<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(path, { cache: "force-cache" });
    return response.ok ? ((await response.json()) as T) : null;
  } catch {
    return null;
  }
}

export const demoData = {
  jobs: () => load<JobSummary[]>("/demo/jobs.json"),
  job: (id: string) => (/^[a-f0-9]{6,32}$/.test(id) ? load<Job>(`/demo/${id}.json`) : Promise.resolve(null)),
  patchUrl: (id: string) => `/demo/${encodeURIComponent(id)}.patch`,
};
