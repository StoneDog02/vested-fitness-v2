import { json } from "@remix-run/node";
import type { ActionFunctionArgs } from "@remix-run/node";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "~/lib/supabase";
import { Buffer } from "buffer";
import { exerciseKey } from "@kava/shared";
import { verifyAccessToken } from "~/lib/verifyJwt.server";
import { getRequestCookies } from "~/lib/request-auth.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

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

    // Parse request body
    const body = await request.json();
    const { completedGroups, completedAt, isRest, totalGroups, workoutDayId, sets } = body;
    const parsedSets = parsePerformedSets(sets);
    if ("error" in parsedSets) {
      return json({ error: parsedSets.error }, { status: 400 });
    }

    if (!completedAt) {
      return json({ error: "completedAt is required" }, { status: 400 });
    }

    // Parse completedGroups if it's a JSON string (from fetcher)
    let parsedCompletedGroups = completedGroups;
    if (typeof completedGroups === 'string') {
      try {
        parsedCompletedGroups = JSON.parse(completedGroups);
      } catch (e) {
        return json({ error: "Invalid completedGroups format" }, { status: 400 });
      }
    }

    const parsedIsRest =
      isRest === true || isRest === "true" || isRest === 1 || isRest === "1";

    let parsedTotalGroups =
      typeof totalGroups === "string" ? Number(totalGroups) : totalGroups;
    if (!Number.isFinite(parsedTotalGroups) || parsedTotalGroups < 0) {
      parsedTotalGroups = parsedIsRest
        ? 0
        : Array.isArray(parsedCompletedGroups)
          ? parsedCompletedGroups.length
          : 0;
    }

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const parsedWorkoutDayId =
      typeof workoutDayId === "string" && uuidPattern.test(workoutDayId)
        ? workoutDayId
        : null;

    // Delete any existing completion for this user and date
    await supabase
      .from("workout_completions")
      .delete()
      .eq("user_id", user.id)
      .eq("completed_at", completedAt);

    const { error: insertError } = await supabase
      .from("workout_completions")
      .insert({
        user_id: user.id,
        completed_groups: parsedCompletedGroups || [],
        completed_at: completedAt,
        is_rest: parsedIsRest,
        total_groups: parsedTotalGroups,
        workout_day_id: parsedWorkoutDayId,
      });

    if (insertError) {
      console.error("Error inserting workout completion:", insertError);
      return json({ error: "Failed to save workout completion" }, { status: 500 });
    }

    const { error: deleteLogsError } = await supabase
      .from("workout_set_logs")
      .delete()
      .eq("user_id", user.id)
      .eq("performed_on", completedAt);

    if (deleteLogsError) {
      console.error("Error replacing workout set logs:", deleteLogsError);
      return json({ error: "Failed to save workout sets" }, { status: 500 });
    }

    if (parsedSets.sets.length > 0) {
      const { error: insertLogsError } = await supabase
        .from("workout_set_logs")
        .insert(
          parsedSets.sets.map((set) => ({
            user_id: user.id,
            exercise_name: set.exerciseName,
            exercise_key: exerciseKey(set.exerciseName),
            set_number: set.setNumber,
            weight: set.weight,
            reps: set.reps,
            performed_on: completedAt,
          }))
        );

      if (insertLogsError) {
        console.error("Error inserting workout set logs:", insertLogsError);
        return json({ error: "Failed to save workout sets" }, { status: 500 });
      }
    }

    return json({ success: true });
  } catch (error) {
    console.error("Error in workout completion API:", error);
    return json({ error: "Internal server error" }, { status: 500 });
  }
};

type ParsedSet = {
  exerciseName: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
};

function parsePerformedSets(
  raw: unknown
): { sets: ParsedSet[] } | { error: string } {
  if (raw == null) return { sets: [] };
  if (!Array.isArray(raw)) return { error: "Invalid sets" };

  const sets: ParsedSet[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const exerciseName =
      typeof record.exerciseName === "string" ? record.exerciseName.trim() : "";
    const setNumber = Number(record.setNumber);
    if (!exerciseName || !Number.isInteger(setNumber) || setNumber < 1) continue;

    const weight =
      record.weight == null || record.weight === "" ? null : Number(record.weight);
    const repsValue =
      record.reps == null || record.reps === "" ? null : Number(record.reps);
    const reps = repsValue == null ? null : Math.round(repsValue);
    const weightOk = weight == null || (Number.isFinite(weight) && weight >= 0);
    const repsOk = reps == null || (Number.isInteger(reps) && reps >= 0);
    if (!weightOk || !repsOk || (weight == null && reps == null)) continue;

    sets.push({ exerciseName, setNumber, weight, reps });
  }

  return { sets };
} 