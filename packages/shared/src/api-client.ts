import type {
  DevicePlatform,
  MeResponse,
} from "./api-types";

/** The login session the API needs. The mobile app reads this from Supabase. */
export interface ApiSession {
  accessToken: string;
  refreshToken: string;
}

export interface ApiClientOptions {
  /** e.g. "https://kavatraining.com" (no trailing slash needed) */
  baseUrl: string;
  /** Called before every request. Return null when logged out. */
  getSession: () => Promise<ApiSession | null> | ApiSession | null;
  /** Called when the server says the session is no longer valid (401). */
  onUnauthorized?: () => void;
  /** Override for tests; defaults to global fetch. */
  fetchImpl?: typeof fetch;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Small typed wrapper around the app's JSON API. It attaches the login
 * session as headers (the server also accepts these in place of the web
 * cookie), turns error responses into ApiError, and parses JSON.
 */
export function createApiClient(options: ApiClientOptions) {
  const doFetch = options.fetchImpl ?? fetch;
  const baseUrl = options.baseUrl.replace(/\/+$/, "");

  async function request<T>(
    path: string,
    init: { method?: string; body?: unknown; query?: Record<string, string | number | undefined> } = {}
  ): Promise<T> {
    const session = await options.getSession();
    const headers: Record<string, string> = { Accept: "application/json" };
    if (session) {
      headers.Authorization = `Bearer ${session.accessToken}`;
      headers["X-Refresh-Token"] = session.refreshToken;
    }
    if (init.body !== undefined) headers["Content-Type"] = "application/json";

    let url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
    if (init.query) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(init.query)) {
        if (value !== undefined) params.set(key, String(value));
      }
      const qs = params.toString();
      if (qs) url += `?${qs}`;
    }

    const res = await doFetch(url, {
      method: init.method ?? "GET",
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    });

    const text = await res.text();
    let data: unknown = undefined;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }

    if (!res.ok) {
      if (res.status === 401) options.onUnauthorized?.();
      const message =
        data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
          ? (data as { error: string }).error
          : `Request failed (${res.status})`;
      throw new ApiError(res.status, message, data);
    }
    return data as T;
  }

  return {
    /** Escape hatch for endpoints that don't have a typed method yet. */
    get: <T>(path: string, query?: Record<string, string | number | undefined>) =>
      request<T>(path, { query }),
    post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body }),

    /** Who am I (and who is my coach)? */
    me: () => request<MeResponse>("/api/me"),

    /** Save this phone's push token for the logged-in user. */
    registerDevice: (token: string, platform: DevicePlatform, deviceName?: string) =>
      request<{ success: true }>("/api/register-device", {
        method: "POST",
        body: { token, platform, deviceName },
      }),

    /** Forget this phone's push token (call on logout). */
    unregisterDevice: (token: string) =>
      request<{ success: true }>("/api/register-device", {
        method: "DELETE",
        body: { token },
      }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
