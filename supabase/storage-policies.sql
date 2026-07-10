-- Storage Bucket Setup
-- Run this in the Supabase SQL Editor

-- Create the testimonials bucket (if it doesn't exist, do this via Dashboard)
-- Go to Storage -> Create new bucket -> Name: testimonials -> Public: true

-- Storage Policies for the 'testimonials' bucket
-- These allow anonymous users to upload and view videos

-- Allow public uploads (for anonymous testimonial submissions)
CREATE POLICY "Allow public uploads" ON storage.objects
  FOR INSERT
  TO anon
  WITH CHECK (bucket_id = 'testimonials');

-- Allow public reads (for playing videos in the admin dashboard)
CREATE POLICY "Allow public reads" ON storage.objects
  FOR SELECT
  TO anon
  USING (bucket_id = 'testimonials');

-- Allow public downloads
CREATE POLICY "Allow public downloads" ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'testimonials');

-- Note: You must also create the bucket in the Supabase Dashboard:
-- 1. Go to Storage in the sidebar
-- 2. Click "Create a new bucket"
-- 3. Name it "testimonials"
-- 4. Toggle "Public bucket" ON
-- 5. Click "Create bucket"
