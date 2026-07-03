-- Kudos Database Schema
-- Run this in the Supabase SQL Editor

-- Create spaces table
CREATE TABLE IF NOT EXISTS spaces (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  name TEXT NOT NULL,
  public_slug TEXT NOT NULL UNIQUE,
  prompt_text TEXT NOT NULL DEFAULT 'How has our product helped you?'
);

-- Create testimonials table
CREATE TABLE IF NOT EXISTS testimonials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  space_id UUID NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('text', 'video')),
  author_name TEXT NOT NULL,
  author_email TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  content TEXT,
  video_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'archived'))
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_testimonials_space_id ON testimonials(space_id);
CREATE INDEX IF NOT EXISTS idx_testimonials_status ON testimonials(status);
CREATE INDEX IF NOT EXISTS idx_spaces_public_slug ON spaces(public_slug);

-- Enable Row Level Security
ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- RLS Policies for spaces
-- Allow public read access (for public testimonial pages)
CREATE POLICY "Spaces are viewable by everyone" ON spaces
  FOR SELECT USING (true);

-- Allow inserting/updating spaces (admin dashboard has no Supabase Auth session,
-- so this is enforced by the app's own password gate, not RLS, in this simple setup)
CREATE POLICY "Anyone can insert spaces" ON spaces
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update spaces" ON spaces
  FOR UPDATE USING (true);

-- RLS Policies for testimonials
-- Allow public to create testimonials (for public submission)
CREATE POLICY "Anyone can submit testimonials" ON testimonials
  FOR INSERT WITH CHECK (true);

-- Allow public read access (for admin dashboard)
CREATE POLICY "Testimonials are viewable by everyone" ON testimonials
  FOR SELECT USING (true);

-- Allow updates (for status changes)
CREATE POLICY "Anyone can update testimonials" ON testimonials
  FOR UPDATE USING (true);

-- Allow deletes (for archiving)
CREATE POLICY "Anyone can delete testimonials" ON testimonials
  FOR DELETE USING (true);

-- Insert a sample space for testing
INSERT INTO spaces (name, public_slug, prompt_text)
VALUES ('Demo Space', 'demo', 'How has our product helped you achieve your goals?')
ON CONFLICT (public_slug) DO NOTHING;
