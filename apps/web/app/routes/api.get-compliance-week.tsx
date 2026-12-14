import { json } from "@remix-run/node";
import { getChatUserFromRequest, canAccessClientData } from "~/lib/chat-auth.server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "~/lib/supabase";
import dayjs from "dayjs";
import { USER_TIMEZONE, toUserTimezone } from "@kava/shared";
import {
  WORKOUT_COMPLETION_SELECT,
  completionComplianceValue,
} from "@kava/shared";
import { buildLiftHistory, exerciseKey, type LiftHistoryMap } from "@kava/shared";

export const loader = async ({ request }: { request: Request }) => {
  const url = new URL(request.url);
  const weekStartParam = url.searchParams.get("weekStart");
  const clientId = url.searchParams.get("clientId");

  if (!weekStartParam || !clientId) {
    return json({ error: "Missing required parameters" }, { status: 400 });
  }

  const caller = await getChatUserFromRequest(request);
  if (!caller) {
    return json({ error: "Not authenticated" }, { status: 401 });
  }
  if (!(await canAccessClientData(caller, clientId))) {
    return json({ error: "Access denied" }, { status: 403 });
  }

  const supabase = createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  // Parse the date string as if it's in the user's timezone, not UTC
  // The weekStartParam is in YYYY-MM-DD format, so we need to parse it as local date
  const weekStart = dayjs.tz(weekStartParam + "T00:00:00", USER_TIMEZONE).startOf("day");
  const weekEnd = weekStart.add(7, "day");
  


  // Fetch workout plans for the client to check activation dates
  const { data: workoutPlans } = await supabase
    .from("workout_plans")
    .select("id, activated_at, created_at, is_active")
    .eq("user_id", clientId)
    .eq("is_template", false);

  // Check if there's an active workout plan
  const hasActivePlan = workoutPlans?.some(plan => plan.is_active);

  // Fetch workout completions for this client for the week
  const { data: completions } = await supabase
    .from("workout_completions")
    .select(WORKOUT_COMPLETION_SELECT)
    .eq("user_id", clientId)
    .gte("completed_at", weekStart.format("YYYY-MM-DD"))
    .lt("completed_at", weekEnd.format("YYYY-MM-DD"));

  // Build complianceData: for each day, check if there's a completion
  const complianceData: number[] = [];
  
  for (let i = 0; i < 7; i++) {
    const day = weekStart.add(i, "day");
    const dayStr = day.format("YYYY-MM-DD");
    
    // If there's no active plan, return -1 for all days
    if (!hasActivePlan) {
      complianceData.push(-1);
      continue;
    }
    
    // Check if this is the activation day for the currently active workout plan
    const activePlan = workoutPlans?.find(plan => {
      if (!plan.activated_at || !plan.is_active) return false;
      // Convert activation date to user timezone for comparison
      const activatedDate = toUserTimezone(plan.activated_at);
      const activatedStr = activatedDate.format("YYYY-MM-DD");
      return activatedStr === dayStr;
    });
    
    // Only show NABadge if this is the currently active plan's activation day
    if (activePlan && activePlan.is_active) {
      // Return -1 to indicate N/A for activation day of currently active plan
      complianceData.push(-1);
      continue;
    }
    
    // Check for workout completion (not rest day)
    const completion = (completions || []).find((c: any) => c.completed_at === dayStr);
    complianceData.push(completion ? completionComplianceValue(completion) : 0);
  }

  const liftHistory = await fetchClientLiftHistory(
    supabase,
    clientId,
    weekStart.format("YYYY-MM-DD"),
    weekEnd.format("YYYY-MM-DD")
  );

  return json({ complianceData, completions, liftHistory });
};

async function fetchClientLiftHistory(
  supabase: ReturnType<typeof createClient<Database>>,
  clientId: string,
  weekStart: string,
  weekEnd: string
): Promise<LiftHistoryMap> {
  const { data: activePlan } = await supabase
    .from("workout_plans")
    .select("id")
    .eq("user_id", clientId)
    .eq("is_active", true)
    .eq("is_template", false)
    .limit(1)
    .maybeSingle();

  if (!activePlan) return {};

  const { data: days } = await supabase
    .from("workout_days")
    .select("id")
    .eq("workout_plan_id", activePlan.id);

  const dayIds = (days || []).map((day) => day.id);
  if (dayIds.length === 0) return {};

  const { data: exercises } = await supabase
    .from("workout_exercises")
    .select("exercise_name")
    .in("workout_day_id", dayIds);

  const keys = Array.from(
    new Set(
      (exercises || [])
        .map((exercise) => exerciseKey(exercise.exercise_name || ""))
        .filter(Boolean)
    )
  );
  if (keys.length === 0) return {};

  const { data, error } = await supabase
    .from("workout_set_logs")
    .select("exercise_key, set_number, weight, reps, performed_on")
    .eq("user_id", clientId)
    .in("exercise_key", keys)
    .order("performed_on", { ascending: true })
    .limit(10000);

  if (error || !data) {
    console.error("Error loading client lift history:", error);
    return {};
  }

  return buildLiftHistory(data, weekStart, weekEnd);
} 