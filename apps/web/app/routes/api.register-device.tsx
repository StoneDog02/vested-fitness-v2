import { json } from "@remix-run/node";
import type { ActionFunctionArgs } from "@remix-run/node";
import {
  createServiceClient,
  getChatUserFromRequest,
} from "~/lib/chat-auth.server";

// Expo push tokens look like ExponentPushToken[xxxx] (or ExpoPushToken[xxxx]).
const EXPO_TOKEN = /^Expo(nent)?PushToken\[[^\]\s]+\]$/;

/**
 * POST   /api/register-device  { token, platform, deviceName? }  -> save this phone for push
 * DELETE /api/register-device  { token }                         -> forget it (on logout)
 */
export async function action({ request }: ActionFunctionArgs) {
  const user = await getChatUserFromRequest(request);
  if (!user) {
    return json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: { token?: unknown; platform?: unknown; deviceName?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token : "";
  if (!EXPO_TOKEN.test(token)) {
    return json({ error: "Invalid push token" }, { status: 400 });
  }

  const supabase = createServiceClient();

  if (request.method === "DELETE") {
    // Scoped to the caller so nobody can unregister someone else's device.
    const { error } = await supabase
      .from("device_tokens")
      .delete()
      .eq("expo_push_token", token)
      .eq("user_id", user.id);
    if (error) {
      console.error("Failed to delete device token:", error);
      return json({ error: "Failed to unregister device" }, { status: 500 });
    }
    return json({ success: true });
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  const platform = body.platform;
  if (platform !== "ios" && platform !== "android") {
    return json({ error: "platform must be 'ios' or 'android'" }, { status: 400 });
  }
  const deviceName =
    typeof body.deviceName === "string" ? body.deviceName.slice(0, 100) : null;

  // Upsert on the token: if this phone was last used by someone else, it moves
  // to the current user instead of failing on the unique constraint.
  const { error } = await supabase.from("device_tokens").upsert(
    {
      user_id: user.id,
      expo_push_token: token,
      platform,
      device_name: deviceName,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "expo_push_token" }
  );
  if (error) {
    console.error("Failed to save device token:", error);
    return json({ error: "Failed to register device" }, { status: 500 });
  }
  return json({ success: true });
}
