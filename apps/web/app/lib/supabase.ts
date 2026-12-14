// Types now live in @kava/shared so the mobile app can use them. Re-exported here so existing imports keep working.
export type { UserRole, User, Database } from "@kava/shared";

// Replace mock resetPassword with real implementation
import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { verifyAccessToken } from "~/lib/verifyJwt.server";

export const resetPassword = async (
  email: string,
  redirectTo?: string
): Promise<{ error: Error | null }> => {
  const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    ...(redirectTo ? { redirectTo } : {}),
  });
  return { error };
};

export const validateAndRefreshToken = async (accessToken: string, refreshToken: string) => {
  try {
    // Decode the access token to check expiration
    const decoded = await verifyAccessToken(accessToken) as Record<string, unknown> | null;
    if (!decoded || typeof decoded !== "object") {
      return { valid: false, reason: "Invalid token structure" };
    }

    // Check if token is expired (with 5 minute buffer)
    if ("exp" in decoded && typeof decoded.exp === "number") {
      const exp = decoded.exp as number;
      const now = Math.floor(Date.now() / 1000);
      const buffer = 5 * 60; // 5 minutes
      
      if (now >= (exp - buffer)) {
        // Token is expired or will expire soon, try to refresh
        const supabase = createClient(
          process.env.SUPABASE_URL!,
          process.env.SUPABASE_ANON_KEY!
        );
        
        const { data, error } = await supabase.auth.refreshSession({
          refresh_token: refreshToken,
        });
        
        if (error || !data.session) {
          return { valid: false, reason: "Token refresh failed", error };
        }
        
        return { 
          valid: true, 
          newAccessToken: data.session.access_token,
          newRefreshToken: data.session.refresh_token
        };
      }
    }
    
    return { valid: true };
  } catch (error) {
    return { valid: false, reason: "Token validation error", error };
  }
};

/**
 * Get the Supabase auth cookie name dynamically from SUPABASE_URL
 * The cookie name format is: sb-{project-ref}-auth-token
 * where project-ref is extracted from SUPABASE_URL (e.g., https://ckwcxmxbfffkknrnkdtk.supabase.co)
 * 
 * For local Supabase instances, it tries to read from supabase/.temp/project-ref file
 */
export const getSupabaseCookieName = (): string => {
  const supabaseUrl = process.env.SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error("SUPABASE_URL environment variable is not set");
  }
  
  try {
    const url = new URL(supabaseUrl);
    const hostname = url.hostname;
    
    // For production Supabase URLs: https://{project-ref}.supabase.co
    const match = hostname.match(/^([^.]+)\.supabase\.co$/);
    if (match && match[1]) {
      return `sb-${match[1]}-auth-token`;
    }
    
    // For local Supabase instances (localhost or 127.0.0.1)
    if (hostname === "localhost" || hostname === "127.0.0.1" || hostname.includes("localhost")) {
      // Try to read from supabase/.temp/project-ref file (created by Supabase CLI)
      try {
        const projectRefPath = path.join(process.cwd(), "supabase", ".temp", "project-ref");
        if (fs.existsSync(projectRefPath)) {
          const projectRef = fs.readFileSync(projectRefPath, "utf-8").trim();
          if (projectRef) {
            return `sb-${projectRef}-auth-token`;
          }
        }
      } catch (fileError) {
        // File reading failed, continue to other fallbacks
        console.warn("Could not read project-ref file:", fileError);
      }
      
      // Try to extract from URL path if available
      const pathParts = url.pathname.split("/").filter(Boolean);
      if (pathParts.length > 0 && pathParts[0].length > 10) {
        // Assume it's a project ref if it looks like one (long alphanumeric string)
        return `sb-${pathParts[0]}-auth-token`;
      }
      
      // Final fallback: extract from existing cookies if available
      // This will be handled by extractAuthFromCookie which finds any matching cookie
      // But we need a name for setting cookies, so use a default
      console.warn("Could not determine project ref for local Supabase, using default");
      return "sb-localhost-auth-token";
    }
    
    // Fallback: use hostname as project ref (for custom domains)
    const projectRef = hostname.split('.')[0];
    return `sb-${projectRef}-auth-token`;
  } catch (e) {
    console.error("Error parsing SUPABASE_URL:", e);
    throw new Error("Invalid SUPABASE_URL format");
  }
};

export const extractAuthFromCookie = (cookies: Record<string, string>) => {
  const supabaseAuthCookieKey = Object.keys(cookies).find(
    (key) => key.startsWith("sb-") && key.endsWith("-auth-token")
  );
  
  if (!supabaseAuthCookieKey) {
    return { accessToken: null, refreshToken: null };
  }
  
  try {
    const rawValue = cookies[supabaseAuthCookieKey];
    const decodedURIComponent = (() => {
      try { return decodeURIComponent(rawValue); } catch { return rawValue; }
    })();

    // Attempt 1: parse as JSON directly (after URL decode)
    const tryDirect = () => {
      const value = JSON.parse(decodedURIComponent);
      return typeof value === "string" ? JSON.parse(value) : value;
    };

    // Attempt 2: parse as base64(JSON or base64(JSON string)) after URL decode
    const tryBase64 = () => {
      const base64Decoded = Buffer.from(decodedURIComponent, "base64").toString("utf-8");
      const value = JSON.parse(base64Decoded);
      return typeof value === "string" ? JSON.parse(value) : value;
    };

    let tokens: unknown;
    try {
      tokens = tryDirect();
    } catch {
      tokens = tryBase64();
    }

    if (Array.isArray(tokens) && typeof tokens[0] === "string" && typeof tokens[1] === "string") {
      return { accessToken: tokens[0], refreshToken: tokens[1] };
    }
    return { accessToken: null, refreshToken: null };
  } catch (e) {
    console.error("Failed to extract auth from cookie:", e);
    return { accessToken: null, refreshToken: null };
  }
};
