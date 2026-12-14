/**
 * Response shapes for the JSON API, shared by the web app (server side) and
 * the mobile app (client side). Add a type here whenever a screen starts
 * using an endpoint, so both ends agree on it.
 */

export interface MeUser {
  id: string;
  name: string;
  email: string;
  role: "coach" | "client";
  avatar_url: string | null;
  font_size: string | null;
  access_status: string | null;
  chat_bubble_color: string | null;
  starting_weight: number | null;
  current_weight: number | null;
  goal: string | null;
  workout_split: string | null;
  created_at: string;
  coach_id: string | null;
  status: string | null;
  email_notifications: boolean | null;
  app_notifications: boolean | null;
  weekly_summary: boolean | null;
}

export interface MeCoach {
  id: string;
  name: string;
  avatar_url: string | null;
}

/** GET /api/me */
export interface MeResponse {
  user: MeUser;
  coach: MeCoach | null;
}

export type DevicePlatform = "ios" | "android";

/** POST /api/register-device */
export interface RegisterDeviceRequest {
  token: string;
  platform: DevicePlatform;
  deviceName?: string;
}
