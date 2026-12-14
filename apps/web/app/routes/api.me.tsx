import { json } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { createClient } from "@supabase/supabase-js";
import { getAuthIdFromRequest } from "~/lib/chat-auth.server";

/**
 * GET /api/me: who is calling, and (for clients) who their coach is.
 * Works with the web cookie or a mobile `Authorization: Bearer` token.
 */
export async function loader({ request }: LoaderFunctionArgs) {
  const authId = await getAuthIdFromRequest(request);
  if (!authId) {
    return json({ error: "Not authenticated" }, { status: 401 });
  }

  // Untyped client: a few of these columns aren't in the generated Database type yet.
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  const { data: user, error } = await supabase
    .from("users")
    .select(
      "id, name, email, role, avatar_url, font_size, access_status, chat_bubble_color, starting_weight, current_weight, goal, workout_split, created_at, coach_id, status, email_notifications, app_notifications, weekly_summary"
    )
    .eq("auth_id", authId)
    .single();

  if (error || !user) {
    return json({ error: "Profile not found" }, { status: 404 });
  }

  let coach: { id: string; name: string; avatar_url: string | null } | null = null;
  if (user.role === "client" && user.coach_id) {
    const { data } = await supabase
      .from("users")
      .select("id, name, avatar_url")
      .eq("id", user.coach_id)
      .eq("role", "coach")
      .single();
    coach = data ?? null;
  }

  return json({ user, coach });
}
