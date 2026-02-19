import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

// Fallback to localStorage mode if Supabase is not configured
export const USE_SUPABASE = !!(
   supabaseUrl &&
   supabaseAnonKey &&
   supabaseUrl !== "your_supabase_project_url_here"
);

export const supabase = USE_SUPABASE
   ? createClient(supabaseUrl, supabaseAnonKey)
   : null;

// Database types
export interface Database {
   public: {
      Tables: {
         users: {
            Row: {
               id: string;
               username: string;
               display_name: string;
               is_admin: boolean;
               created_at: string;
            };
            Insert: {
               id?: string;
               username: string;
               display_name: string;
               is_admin?: boolean;
               created_at?: string;
            };
            Update: {
               username?: string;
               display_name?: string;
               is_admin?: boolean;
            };
         };
         day_data: {
            Row: {
               id: string;
               user_id: string;
               date_key: string;
               data: Record<string, unknown>;
               created_at: string;
               updated_at: string;
            };
            Insert: {
               id?: string;
               user_id: string;
               date_key: string;
               data: Record<string, unknown>;
               created_at?: string;
               updated_at?: string;
            };
            Update: {
               data?: Record<string, unknown>;
               updated_at?: string;
            };
         };
         user_goals: {
            Row: {
               id: string;
               user_id: string;
               quran_pages_total: number;
               created_at: string;
               updated_at: string;
            };
            Insert: {
               id?: string;
               user_id: string;
               quran_pages_total?: number;
               created_at?: string;
               updated_at?: string;
            };
            Update: {
               quran_pages_total?: number;
               updated_at?: string;
            };
         };
      };
   };
}
