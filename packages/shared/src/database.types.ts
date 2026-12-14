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
      device_tokens: {
        Row: {
          id: string;
          user_id: string;
          expo_push_token: string;
          platform: "ios" | "android";
          device_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          expo_push_token: string;
          platform: "ios" | "android";
          device_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          expo_push_token?: string;
          platform?: "ios" | "android";
          device_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
