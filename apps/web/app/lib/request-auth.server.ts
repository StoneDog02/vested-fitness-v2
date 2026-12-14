import { Buffer } from "node:buffer";
import { parse } from "cookie";

/**
 * Returns the request's cookies, plus mobile support.
 *
 * The web app keeps the Supabase session in a browser cookie, and ~60 API
 * routes read it from there via extractAuthFromCookie(). A native app has no
 * cookie jar, so it sends the same session as headers instead:
 *
 *   Authorization: Bearer <access token>
 *   X-Refresh-Token: <refresh token>
 *
 * When there's no Supabase cookie but a Bearer header, we synthesize a cookie
 * entry in the exact format extractAuthFromCookie() already understands. That
 * lets every existing route accept mobile requests without being rewritten.
 *
 * Nothing here is trusted: the token is still signature-checked by
 * verifyAccessToken() in each route, exactly as for a real cookie.
 */
export function getRequestCookies(request: Request): Record<string, string> {
  const cookies = parse(request.headers.get("cookie") || "");

  const hasSupabaseCookie = Object.keys(cookies).some(
    (key) => key.startsWith("sb-") && key.endsWith("-auth-token")
  );
  if (hasSupabaseCookie) return cookies;

  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return cookies;

  const accessToken = authHeader.slice(7).trim();
  if (!accessToken) return cookies;
  const refreshToken = request.headers.get("x-refresh-token")?.trim() || "";

  // Same encoding the web login writes (see api.set-supabase-session): base64
  // of a JSON string that itself holds [access, refresh]. Some routes parse
  // the cookie inline and only understand this exact form.
  const value = Buffer.from(
    JSON.stringify(JSON.stringify([accessToken, refreshToken]))
  ).toString("base64");

  return { ...cookies, "sb-mobile-auth-token": value };
}
