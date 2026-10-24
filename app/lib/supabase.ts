// Define types for our user roles
export type UserRole = "coach" | "client";

// Define user type based on our database schema
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  coach_id?: string;
  starting_weight?: number;
  current_weight?: number;
  workout_split?: string;
  avatar_url?: string;
  created_at: string;
  created_by?: string;
  last_login?: string;
  auth_id: string;
  goal?: string;
  font_size?: string;
  email_notifications?: boolean;
  app_notifications?: boolean;
  weekly_summary?: boolean;
  status?: string;
  inactive_since?: string;
}

// Define the database schema
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          auth_id: string;
          email: string;
          name: string;
          role: UserRole;
          coach_id?: string;
          starting_weight?: number;
          current_weight?: number;
          workout_split?: string;
          avatar_url?: string;
          created_at: string;
          created_by?: string;
          last_login?: string;
          updated_at: string;
          goal?: string;
          font_size?: string;
          email_notifications?: boolean;
          app_notifications?: boolean;
          weekly_summary?: boolean;
          status?: string;
          inactive_since?: string;
        };
        Insert: {
          id?: string;
          auth_id: string;
          email: string;
          name: string;
          role: UserRole;
          coach_id?: string;
          starting_weight?: number;
          current_weight?: number;
          workout_split?: string;
          avatar_url?: string;
          created_at?: string;
          created_by?: string;
          last_login?: string;
          updated_at?: string;
          goal?: string;
          font_size?: string;
          email_notifications?: boolean;
          app_notifications?: boolean;
          weekly_summary?: boolean;
          status?: string;
          inactive_since?: string;
        };
        Update: {
          id?: string;
          auth_id?: string;
          email?: string;
          name?: string;
          role?: UserRole;
          coach_id?: string;
          starting_weight?: number;
          current_weight?: number;
          workout_split?: string;
          avatar_url?: string;
          created_at?: string;
          created_by?: string;
          last_login?: string;
          updated_at?: string;
          goal?: string;
          font_size?: string;
          email_notifications?: boolean;
          app_notifications?: boolean;
          weekly_summary?: boolean;
          status?: string;
          inactive_since?: string;
        };
      };
      coach_updates: {
        Row: {
          id: string;
          coach_id: string;
          client_id: string;
          message: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          coach_id: string;
          client_id: string;
          message: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          coach_id?: string;
          client_id?: string;
          message?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      check_in_forms: {
        Row: {
          id: string;
          coach_id: string;
          title: string;
          description?: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          coach_id: string;
          title: string;
          description?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          coach_id?: string;
          title?: string;
          description?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      check_in_form_questions: {
        Row: {
          id: string;
          form_id: string;
          question_text: string;
          question_type: 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'checkbox';
          is_required: boolean;
          options?: any;
          order_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          form_id: string;
          question_text: string;
          question_type: 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'checkbox';
          is_required?: boolean;
          options?: any;
          order_index: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          form_id?: string;
          question_text?: string;
          question_type?: 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'checkbox';
          is_required?: boolean;
          options?: any;
          order_index?: number;
          created_at?: string;
        };
      };
      check_in_form_instances: {
        Row: {
          id: string;
          form_id: string;
          client_id: string;
          coach_id: string;
          sent_at: string;
          completed_at?: string;
          status: 'sent' | 'completed' | 'expired';
          expires_at?: string;
          title?: string;
          description?: string;
        };
        Insert: {
          id?: string;
          form_id: string;
          client_id: string;
          coach_id: string;
          sent_at?: string;
          completed_at?: string;
          status?: 'sent' | 'completed' | 'expired';
          expires_at?: string;
          title?: string;
          description?: string;
        };
        Update: {
          id?: string;
          form_id?: string;
          client_id?: string;
          coach_id?: string;
          sent_at?: string;
          completed_at?: string;
          status?: 'sent' | 'completed' | 'expired';
          expires_at?: string;
          title?: string;
          description?: string;
        };
      };
      check_in_form_instance_questions: {
        Row: {
          id: string;
          instance_id: string;
          question_text: string;
          question_type: 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'checkbox';
          is_required: boolean;
          options?: any;
          order_index: number;
          source_question_id?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          instance_id: string;
          question_text: string;
          question_type: 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'checkbox';
          is_required?: boolean;
          options?: any;
          order_index: number;
          source_question_id?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          instance_id?: string;
          question_text?: string;
          question_type?: 'text' | 'textarea' | 'number' | 'select' | 'radio' | 'checkbox';
          is_required?: boolean;
          options?: any;
          order_index?: number;
          source_question_id?: string;
          created_at?: string;
        };
      };
      check_in_form_schedules: {
        Row: {
          id: string;
          coach_id: string;
          client_id: string;
          form_id: string;
          frequency: 'daily' | 'weekly' | 'monthly';
          day_of_week?: number | null;
          day_of_month?: number | null;
          time_of_day: string;
          timezone: string;
          expires_in_days: number;
          title: string;
          description?: string | null;
          questions_snapshot: any;
          is_active: boolean;
          last_sent_at?: string | null;
          next_send_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          coach_id: string;
          client_id: string;
          form_id: string;
          frequency: 'daily' | 'weekly' | 'monthly';
          day_of_week?: number | null;
          day_of_month?: number | null;
          time_of_day: string;
          timezone?: string;
          expires_in_days?: number;
          title: string;
          description?: string | null;
          questions_snapshot: any;
          is_active?: boolean;
          last_sent_at?: string | null;
          next_send_at: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          coach_id?: string;
          client_id?: string;
          form_id?: string;
          frequency?: 'daily' | 'weekly' | 'monthly';
          day_of_week?: number | null;
          day_of_month?: number | null;
          time_of_day?: string;
          timezone?: string;
          expires_in_days?: number;
          title?: string;
          description?: string | null;
          questions_snapshot?: any;
          is_active?: boolean;
          last_sent_at?: string | null;
          next_send_at?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      check_in_form_responses: {
        Row: {
          id: string;
          instance_id: string;
          question_id?: string;
          instance_question_id?: string;
          response_text?: string;
          response_number?: number;
          response_options?: any;
          created_at: string;
        };
        Insert: {
          id?: string;
          instance_id: string;
          question_id?: string;
          instance_question_id?: string;
          response_text?: string;
          response_number?: number;
          response_options?: any;
          created_at?: string;
        };
        Update: {
          id?: string;
          instance_id?: string;
          question_id?: string;
          instance_question_id?: string;
          response_text?: string;
          response_number?: number;
          response_options?: any;
          created_at?: string;
        };
      };
      supplements: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          dosage: string;
          frequency: string;
          instructions: string;
          created_at: string;
          active_from: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          dosage: string;
          frequency: string;
          instructions?: string;
          created_at?: string;
          active_from?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          dosage?: string;
          frequency?: string;
          instructions?: string;
          created_at?: string;
          active_from?: string;
        };
      };
      workout_plans: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description?: string;
          instructions?: string;
          is_active: boolean;
          is_template: boolean;
          template_id?: string;
          created_at: string;
          updated_at?: string;
          activated_at?: string;
          deactivated_at?: string;
          builder_mode: 'week' | 'day';
          workout_days_per_week: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description?: string;
          instructions?: string;
          is_active?: boolean;
          is_template?: boolean;
          template_id?: string;
          created_at?: string;
          updated_at?: string;
          activated_at?: string;
          deactivated_at?: string;
          builder_mode?: 'week' | 'day';
          workout_days_per_week?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string;
          instructions?: string;
          is_active?: boolean;
          is_template?: boolean;
          template_id?: string;
          created_at?: string;
          updated_at?: string;
          activated_at?: string;
          deactivated_at?: string;
          builder_mode?: 'week' | 'day';
          workout_days_per_week?: number;
        };
      };
      workout_days: {
        Row: {
          id: string;
          workout_plan_id: string;
          day_of_week: string;
          is_rest: boolean;
          workout_name?: string;
          workout_type?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_plan_id: string;
          day_of_week: string;
          is_rest: boolean;
          workout_name?: string;
          workout_type?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          workout_plan_id?: string;
          day_of_week?: string;
          is_rest?: boolean;
          workout_name?: string;
          workout_type?: string;
          created_at?: string;
        };
      };
      workout_exercises: {
        Row: {
          id: string;
          workout_day_id: string;
          group_type: string;
          sequence_order: number;
          exercise_name: string;
          exercise_description?: string;
          video_url?: string;
          sets_data: any;
          group_notes?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          workout_day_id: string;
          group_type: string;
          sequence_order: number;
          exercise_name: string;
          exercise_description?: string;
          video_url?: string;
          sets_data: any;
          group_notes?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          workout_day_id?: string;
          group_type?: string;
          sequence_order?: number;
          exercise_name?: string;
          exercise_description?: string;
          video_url?: string;
          sets_data?: any;
          group_notes?: string;
          created_at?: string;
        };
      };
      workout_completions: {
        Row: {
          id: string;
          user_id: string;
          workout_day_id: string | null;
          completed_at: string;
          created_at: string;
          completed_groups: string[] | null;
          is_rest: boolean;
          total_groups: number | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          workout_day_id?: string | null;
          completed_at: string;
          created_at?: string;
          completed_groups?: string[] | null;
          is_rest?: boolean;
          total_groups?: number | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          workout_day_id?: string | null;
          completed_at?: string;
          created_at?: string;
          completed_groups?: string[] | null;
          is_rest?: boolean;
          total_groups?: number | null;
        };
      };
      workout_set_logs: {
        Row: {
          id: string;
          user_id: string;
          exercise_name: string;
          exercise_key: string;
          set_number: number;
          weight: number | null;
          reps: number | null;
          performed_on: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          exercise_name: string;
          exercise_key: string;
          set_number: number;
          weight?: number | null;
          reps?: number | null;
          performed_on: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          exercise_name?: string;
          exercise_key?: string;
          set_number?: number;
          weight?: number | null;
          reps?: number | null;
          performed_on?: string;
          created_at?: string;
        };
      };
      habit_presets: {
        Row: {
          id: string;
          coach_id: string | null;
          name: string;
          description: string | null;
          preset_type: string;
          target_default: number | null;
          target_unit: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          coach_id?: string | null;
          name: string;
          description?: string | null;
          preset_type: string;
          target_default?: number | null;
          target_unit?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          coach_id?: string | null;
          name?: string;
          description?: string | null;
          preset_type?: string;
          target_default?: number | null;
          target_unit?: string | null;
          created_at?: string;
        };
      };
      client_habits: {
        Row: {
          id: string;
          client_id: string;
          habit_preset_id: string;
          coach_id: string;
          custom_name: string | null;
          custom_description: string | null;
          target_value: number | null;
          target_unit: string | null;
          frequency: string;
          times_per_week: number | null;
          schedule_days: number[] | null;
          assigned_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          habit_preset_id: string;
          coach_id: string;
          custom_name?: string | null;
          custom_description?: string | null;
          target_value?: number | null;
          target_unit?: string | null;
          frequency?: string;
          times_per_week?: number | null;
          schedule_days?: number[] | null;
          assigned_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          habit_preset_id?: string;
          coach_id?: string;
          custom_name?: string | null;
          custom_description?: string | null;
          target_value?: number | null;
          target_unit?: string | null;
          frequency?: string;
          times_per_week?: number | null;
          schedule_days?: number[] | null;
          assigned_at?: string;
          created_at?: string;
        };
      };
      habit_completions: {
        Row: {
          id: string;
          client_habit_id: string;
          completed_at: string;
          value: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_habit_id: string;
          completed_at: string;
          value?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_habit_id?: string;
          completed_at?: string;
          value?: number | null;
          created_at?: string;
        };
      };
      habit_notes: {
        Row: {
          id: string;
          client_id: string;
          coach_id: string;
          client_habit_id: string | null;
          author_role: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          coach_id: string;
          client_habit_id?: string | null;
          author_role: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          client_id?: string;
          coach_id?: string;
          client_habit_id?: string | null;
          author_role?: string;
          content?: string;
          created_at?: string;
        };
      };
    };
  };
}

// Replace mock resetPassword with real implementation
import { createClient } from "@supabase/supabase-js";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";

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
    const decoded = jwt.decode(accessToken) as Record<string, unknown> | null;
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
