import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";

/**
 * Verifies a Supabase access token's signature and returns its payload, or
 * null if the token is forged, malformed, or we can't verify it.
 *
 * Use this instead of jwt.decode(): decode() only *reads* a token and will
 * happily accept one that anybody made up. This checks the signature against
 * the project's JWT secret (SUPABASE_JWT_SECRET), so only tokens that Supabase
 * itself issued are accepted.
 *
 * NOTE: expiry is intentionally not enforced yet. The app's existing
 * cookie/refresh flow relies on expired-but-genuine tokens still being read,
 * so enforcing it is a separate follow-up.
 */
export function verifyAccessToken(
  token: string | null | undefined
): JwtPayload | null {
  if (!token) return null;

  const secret = process.env.SUPABASE_JWT_SECRET;
  if (!secret) {
    // Fail closed: without the secret we can't tell real tokens from fake ones.
    console.error("SUPABASE_JWT_SECRET is not set; rejecting token");
    return null;
  }

  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      ignoreExpiration: true,
    });
    return typeof payload === "object" && payload !== null
      ? (payload as JwtPayload)
      : null;
  } catch {
    return null;
  }
}
