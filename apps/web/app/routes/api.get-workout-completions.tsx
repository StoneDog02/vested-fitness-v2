import { json } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "~/lib/supabase";
import { Buffer } from "buffer";
import {
  WORKOUT_COMPLETION_SELECT,
  isRestCompletion,
} from "@kava/shared";
import { verifyAccessToken } from "~/lib/verifyJwt.server";
import { getRequestCookies } from "~/lib/request-auth.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  try {
    // Get user from auth cookie
    const cookies = getRequestCookies(request);
    const supabaseAuthCookieKey = Object.keys(cookies).find(
      (key) => key.startsWith("sb-") && key.endsWith("-auth-token")
    );
    
    let accessToken;
    if (supabaseAuthCookieKey) {
      try {
        const decoded = Buffer.from(
          cookies[supabaseAuthCookieKey],
          "base64"
        ).toString("utf-8");
        const [access] = JSON.parse(JSON.parse(decoded));
        accessToken = access;
      } catch (e) {
        accessToken = undefined;
      }
    }

    let authId: string | undefined;
    if (accessToken) {
      try {
        const decoded = await verifyAccessToken(accessToken) as Record<string, unknown> | null;
        authId =
          decoded && typeof decoded === "object" && "sub" in decoded
            ? (decoded.sub as string)
            : undefined;
      } catch (e) {
        authId = undefined;
      }
    }

    if (!authId) {
      return json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createClient<Database>(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_KEY!
    );

    // Get user ID from auth_id
    const { data: user } = await supabase
      .from("users")
      .select("id")
      .eq("auth_id", authId)
      .single();

    if (!user) {
      return json({ error: "User not found" }, { status: 404 });
    }

    const url = new URL(request.url);
    const userId = url.searchParams.get("userId") || user.id; // Allow querying other users (for coaches)
    const date = url.searchParams.get("date");
    const start = url.searchParams.get("start");
    const end = url.searchParams.get("end");

    if (date) {
      const { data: completions } = await supabase
        .from("workout_completions")
        .select(`id, user_id, ${WORKOUT_COMPLETION_SELECT}`)
        .eq("user_id", userId)
        .eq("completed_at", date);

      const completion = (completions || [])[0];
      const completedGroupIds = Array.isArray(completion?.completed_groups)
        ? completion.completed_groups
        : [];

      return json({
        hasCompletion: (completions || []).length > 0,
        completions: completions || [],
        completedGroupIds,
        isRest: isRestCompletion(completion),
      });
    } else if (start && end) {
      const { data: completions } = await supabase
        .from("workout_completions")
        .select(`id, user_id, ${WORKOUT_COMPLETION_SELECT}`)
        .eq("user_id", userId)
        .gte("completed_at", start)
        .lte("completed_at", end);

      const completionsByDate: Record<string, any[]> = {};
      (completions || []).forEach((completion) => {
        const dateKey = completion.completed_at;
        if (!completionsByDate[dateKey]) {
          completionsByDate[dateKey] = [];
        }
        completionsByDate[dateKey].push(completion);
      });

      return json({
        completionsByDate,
        completions: completions || [],
      });
    } else {
      return json({ error: "date or start/end parameters required" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error in get workout completions API:", error);
    return json({ error: "Internal server error" }, { status: 500 });
  }
}; 