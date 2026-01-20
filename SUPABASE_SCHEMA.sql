-- Copy and paste this SQL into your Supabase SQL Editor

-- Missions table
CREATE TABLE missions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  zone_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  start_time BIGINT,
  end_time BIGINT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Videos table
CREATE TABLE videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  mission_id UUID REFERENCES missions(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration INTEGER DEFAULT 0,
  size INTEGER DEFAULT 0,
  resolution TEXT DEFAULT '1920x1080',
  recorded_at BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Telemetry logs table
CREATE TABLE telemetry_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  mission_id UUID REFERENCES missions(id) ON DELETE CASCADE,
  position JSONB NOT NULL,
  altitude REAL NOT NULL,
  speed REAL NOT NULL,
  heading REAL NOT NULL,
  timestamp BIGINT NOT NULL
);

-- Storage bucket for videos
-- (You need to create a bucket named 'videos' in the Supabase Storage dashboard)

-- Enable Row Level Security (RLS)
ALTER TABLE missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry_logs ENABLE ROW LEVEL SECURITY;

-- Public read access policies
CREATE POLICY "Public read access" ON missions FOR SELECT USING (true);
CREATE POLICY "Public read access" ON videos FOR SELECT USING (true);
CREATE POLICY "Public read access" ON telemetry_logs FOR SELECT USING (true);

-- Public insert access policies (Note: restrict this in production!)
CREATE POLICY "Public insert access" ON missions FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert access" ON videos FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert access" ON telemetry_logs FOR INSERT WITH CHECK (true);

-- Public update/delete access policies
CREATE POLICY "Public update access" ON missions FOR UPDATE USING (true);
CREATE POLICY "Public delete access" ON videos FOR DELETE USING (true);
