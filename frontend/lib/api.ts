import { DEMO_MESSAGE, demoData, enterDemo, isDemo } from "./demo";
import type { Health, Job, JobSummary } from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function demoFallback(path: string): Promise<unknown> {
  if (path === "/api/jobs") return demoData.jobs();
  if (path === "/api/health") return { ok: false, version: "demo", docker: false, llm: false, github: false };
  const match = /^\/api\/jobs\/([^/]+)$/.exec(path);
  return match?.[1] ? demoData.job(decodeURIComponent(match[1])) : null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
      cache: "no-store",
    });
  } catch {
    // Read-only requests fall back to the recorded demo; actions explain why they can't run.
    if (!init?.method || init.method === "GET") {
      const fallback = await demoFallback(path);
      if (fallback !== null) {
        enterDemo();
        return fallback as T;
      }
    }
    throw new ApiError(0, "unreachable", isDemo() ? DEMO_MESSAGE : "The crypt is sealed: can't reach the Necromancer API.");
  }
  if (!response.ok) {
    let code = "error";
    let message = `Request failed (${response.status})`;
    try {
      const body: unknown = await response.json();
      if (body && typeof body === "object") {
        const b = body as Record<string, unknown>;
        if (typeof b.code === "string") code = b.code;
        if (typeof b.message === "string") message = b.message;
        else if (Array.isArray(b.detail)) message = "That doesn't look like a GitHub repository URL.";
      }
    } catch {
      /* non-JSON error body */
    }
    throw new ApiError(response.status, code, message);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  health: () => request<Health>("/api/health"),
  summon: (url: string) => request<Job>("/api/summon", { method: "POST", body: JSON.stringify({ url }) }),
  jobs: () => request<JobSummary[]>("/api/jobs"),
  job: (id: string) => request<Job>(`/api/jobs/${encodeURIComponent(id)}`),
  /** The job plus the event sequence number the snapshot reflects. */
  jobWithSeq: async (id: string): Promise<{ job: Job; seq: number }> => {
    let response: Response;
    try {
      response = await fetch(`${API_URL}/api/jobs/${encodeURIComponent(id)}`, { cache: "no-store" });
    } catch {
      const recorded = await demoData.job(id);
      if (recorded) {
        enterDemo();
        return { job: recorded, seq: 0 };
      }
      throw new ApiError(0, "unreachable", "The crypt is sealed: can't reach the Necromancer API.");
    }
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { code?: string; message?: string };
      throw new ApiError(response.status, body.code ?? "error", body.message ?? `Request failed (${response.status})`);
    }
    return { job: (await response.json()) as Job, seq: Number(response.headers.get("X-Event-Seq")) || 0 };
  },
  resurrect: (id: string) =>
    request<Job>(`/api/jobs/${encodeURIComponent(id)}/resurrect`, { method: "POST" }),
  bury: (id: string) => request<void>(`/api/jobs/${encodeURIComponent(id)}`, { method: "DELETE" }),
  patchUrl: (id: string) =>
    isDemo() ? demoData.patchUrl(id) : `${API_URL}/api/jobs/${encodeURIComponent(id)}/patch`,
  eventsUrl: (id: string) => `${API_URL}/api/jobs/${encodeURIComponent(id)}/events`,
};
