import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { compactVerify, createRemoteJWKSet, decodeProtectedHeader } from "jose";

/**
 * Verifies a Supabase access token's signature and returns its payload, or
 * null if the token is forged, malformed, or we can't verify it.
 *
 * Use this instead of jwt.decode(): decode() only *reads* a token and will
 * happily accept one that anybody made up.
 *
 * Supabase can sign tokens two ways, and a project may have both in play
 * (e.g. after rotating keys), so we support both:
 *  - ES256/RS256 (asymmetric): checked against the project's public keys
 *    (JWKS), fetched once and cached.
 *  - HS256 (legacy shared secret): checked against SUPABASE_JWT_SECRET.
 * Anything else, including alg "none", is rejected.
 *
 * NOTE: expiry is intentionally not enforced yet. The app's existing
 * cookie/refresh flow relies on expired-but-genuine tokens still being read,
 * so enforcing it is a separate follow-up.
 */

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;
let jwksUrl: string | null = null;

function getJwks() {
  const base = process.env.SUPABASE_URL;
  if (!base) return null;
  const url = `${base.replace(/\/$/, "")}/auth/v1/.well-known/jwks.json`;
  if (!jwks || jwksUrl !== url) {
    jwks = createRemoteJWKSet(new URL(url));
    jwksUrl = url;
  }
  return jwks;
}

export async function verifyAccessToken(
  token: string | null | undefined
): Promise<JwtPayload | null> {
  if (!token) return null;

  try {
    const { alg } = decodeProtectedHeader(token);

    if (alg === "HS256") {
      const secret = process.env.SUPABASE_JWT_SECRET;
      if (!secret) {
        // Fail closed: without the secret we can't tell real tokens from fake ones.
        console.error("SUPABASE_JWT_SECRET is not set; rejecting HS256 token");
        return null;
      }
      const payload = jwt.verify(token, secret, {
        algorithms: ["HS256"],
        ignoreExpiration: true,
      });
      return typeof payload === "object" && payload !== null
        ? (payload as JwtPayload)
        : null;
    }

    if (alg === "ES256" || alg === "RS256") {
      const keys = getJwks();
      if (!keys) {
        console.error("SUPABASE_URL is not set; rejecting asymmetric token");
        return null;
      }
      // compactVerify checks the signature only (no expiry), matching the
      // HS256 branch above.
      const { payload } = await compactVerify(token, keys, {
        algorithms: ["ES256", "RS256"],
      });
      const parsed = JSON.parse(new TextDecoder().decode(payload));
      return typeof parsed === "object" && parsed !== null
        ? (parsed as JwtPayload)
        : null;
    }

    return null; // "none" or any unexpected algorithm
  } catch {
    return null;
  }
}
