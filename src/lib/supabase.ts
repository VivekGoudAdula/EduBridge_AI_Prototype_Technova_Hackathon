import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Anon Key:', supabaseAnonKey ? '***' + supabaseAnonKey.slice(-4) : 'Not set');

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'teacher' | 'student';
  preferred_language: string;
  created_at: string;
  updated_at: string;
};

export type Lecture = {
  id: string;
  user_id: string;
  title: string;
  original_text: string;
  translated_text: Record<string, string>;
  simplified_text: Record<string, string>;
  original_language: string;
  audio_url: string;
  video_url: string;
  duration_seconds: number;
  file_size_bytes: number;
  status: 'processing' | 'ready' | 'error';
  created_at: string;
  updated_at: string;
};

export type LectureTranslation = {
  id: string;
  lecture_id: string;
  target_language: string;
  translated_text: string;
  translated_audio_url: string;
  status: 'pending' | 'processing' | 'ready' | 'error';
  created_at: string;
};

export type LiveSession = {
  id: string;
  user_id: string;
  target_language: string;
  simplify_level: 'none' | 'basic' | 'intermediate';
  transcript: string;
  translated_transcript: string;
  ws_connection_id: string;
  status: 'active' | 'completed' | 'error';
  started_at: string;
  ended_at: string | null;
};

export type OfflineQueueItem = {
  id: string;
  user_id: string;
  action_type: 'upload' | 'translate' | 'simplify';
  payload: Record<string, any>;
  status: 'pending' | 'synced' | 'failed';
  created_at: string;
  synced_at: string | null;
};
