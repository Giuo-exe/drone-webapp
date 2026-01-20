import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Only create the client if we have a valid URL (prevents crash on startup)
export const supabase: SupabaseClient | null = 
  supabaseUrl && supabaseUrl.startsWith('http') 
    ? createClient(supabaseUrl, supabaseAnonKey) 
    : null;

export interface DbMission {
  id: string;
  zone_id: string;
  status: string;
  start_time: number;
  end_time: number | null;
  created_at: string;
}

export interface DbVideo {
  id: string;
  mission_id: string;
  filename: string;
  video_url: string;
  thumbnail_url: string;
  duration: number;
  size: number;
  resolution: string;
  recorded_at: number;
  created_at: string;
}

export interface DbTelemetryLog {
  id: string;
  mission_id: string;
  position: { lat: number; lng: number };
  altitude: number;
  speed: number;
  heading: number;
  timestamp: number;
}
