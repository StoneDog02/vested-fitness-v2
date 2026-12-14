import { json, createCookie } from "@remix-run/node";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseCookieName } from "~/lib/supabase";
import { verifyAccessToken } from "~/lib/verifyJwt.server";

export const action = async ({ request }: { request: Request }) => {
  // Refuse requests that browsers flag as coming from another site, so a
  // malicious page can't make a visitor's browser adopt someone else's session.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { access_token, refresh_token } = await request.json();
    if (!access_token || !refresh_token) {
      return json({ error: "Missing tokens" }, { status: 400 });
    }

    // Only store tokens that Supabase really issued.
    const claims = await verifyAccessToken(access_token);
    if (!claims?.sub) {
      return json({ error: "Invalid token" }, { status: 401 });
    }

    // Set the HTTP-only cookie for the session (same as in auth.login.tsx)
    const cookieName = getSupabaseCookieName();
    const supabaseSession = createCookie(cookieName, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
    });
    const setCookie = await supabaseSession.serialize(
      JSON.stringify([access_token, refresh_token])
    );
    return new Response(null, {
      status: 200,
      headers: { "Set-Cookie": setCookie },
    });
  } catch (e) {
    return json({ error: "Invalid request" }, { status: 400 });
  }
}; 