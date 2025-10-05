/*
  # EduBridge AI Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key, references auth.users)
      - `email` (text)
      - `full_name` (text)
      - `role` (text, teacher/student)
      - `preferred_language` (text, default 'en')
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `lectures`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `title` (text)
      - `original_text` (text)
      - `translated_text` (jsonb, language -> text mapping)
      - `simplified_text` (jsonb, grade_level -> text mapping)
      - `original_language` (text, default 'en')
      - `audio_url` (text, URL to audio file)
      - `video_url` (text, URL to video file)
      - `duration_seconds` (integer)
      - `file_size_bytes` (bigint)
      - `status` (text, processing/ready/error)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `lecture_translations`
      - `id` (uuid, primary key)
      - `lecture_id` (uuid, references lectures)
      - `target_language` (text)
      - `translated_text` (text)
      - `translated_audio_url` (text)
      - `status` (text)
      - `created_at` (timestamptz)
    
    - `live_sessions`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `target_language` (text)
      - `simplify_level` (text, none/basic/intermediate)
      - `transcript` (text)
      - `translated_transcript` (text)
      - `ws_connection_id` (text)
      - `status` (text, active/completed/error)
      - `started_at` (timestamptz)
      - `ended_at` (timestamptz)
    
    - `offline_queue`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `action_type` (text, upload/translate/simplify)
      - `payload` (jsonb)
      - `status` (text, pending/synced/failed)
      - `created_at` (timestamptz)
      - `synced_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access their own data
    - Add policies for users to read/write their own records
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  email text NOT NULL,
  full_name text DEFAULT '',
  role text DEFAULT 'student' CHECK (role IN ('teacher', 'student')),
  preferred_language text DEFAULT 'en',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create lectures table
CREATE TABLE IF NOT EXISTS lectures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  original_text text DEFAULT '',
  translated_text jsonb DEFAULT '{}'::jsonb,
  simplified_text jsonb DEFAULT '{}'::jsonb,
  original_language text DEFAULT 'en',
  audio_url text DEFAULT '',
  video_url text DEFAULT '',
  duration_seconds integer DEFAULT 0,
  file_size_bytes bigint DEFAULT 0,
  status text DEFAULT 'ready' CHECK (status IN ('processing', 'ready', 'error')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE lectures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own lectures"
  ON lectures FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own lectures"
  ON lectures FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own lectures"
  ON lectures FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own lectures"
  ON lectures FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create lecture_translations table
CREATE TABLE IF NOT EXISTS lecture_translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lecture_id uuid NOT NULL REFERENCES lectures(id) ON DELETE CASCADE,
  target_language text NOT NULL,
  translated_text text DEFAULT '',
  translated_audio_url text DEFAULT '',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'ready', 'error')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE lecture_translations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view translations of own lectures"
  ON lecture_translations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lectures
      WHERE lectures.id = lecture_translations.lecture_id
      AND lectures.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert translations for own lectures"
  ON lecture_translations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM lectures
      WHERE lectures.id = lecture_translations.lecture_id
      AND lectures.user_id = auth.uid()
    )
  );

-- Create live_sessions table
CREATE TABLE IF NOT EXISTS live_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_language text NOT NULL,
  simplify_level text DEFAULT 'none' CHECK (simplify_level IN ('none', 'basic', 'intermediate')),
  transcript text DEFAULT '',
  translated_transcript text DEFAULT '',
  ws_connection_id text DEFAULT '',
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'error')),
  started_at timestamptz DEFAULT now(),
  ended_at timestamptz
);

ALTER TABLE live_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions"
  ON live_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions"
  ON live_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON live_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create offline_queue table
CREATE TABLE IF NOT EXISTS offline_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  action_type text NOT NULL CHECK (action_type IN ('upload', 'translate', 'simplify')),
  payload jsonb DEFAULT '{}'::jsonb,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'synced', 'failed')),
  created_at timestamptz DEFAULT now(),
  synced_at timestamptz
);

ALTER TABLE offline_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own queue items"
  ON offline_queue FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own queue items"
  ON offline_queue FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own queue items"
  ON offline_queue FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own queue items"
  ON offline_queue FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_lectures_user_id ON lectures(user_id);
CREATE INDEX IF NOT EXISTS idx_lectures_status ON lectures(status);
CREATE INDEX IF NOT EXISTS idx_lecture_translations_lecture_id ON lecture_translations(lecture_id);
CREATE INDEX IF NOT EXISTS idx_live_sessions_user_id ON live_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_offline_queue_user_id ON offline_queue(user_id);
CREATE INDEX IF NOT EXISTS idx_offline_queue_status ON offline_queue(status);
