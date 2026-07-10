# Kudos Deployment Guide

## Quick Reference

**Your GitHub username:** nextcollision
**Repository URL:** https://github.com/nextcollision/kudos.git
**Branch with code:** claude/video-testimonial-recording-Oe69U

---

## WHERE YOU LEFT OFF

You need to:
1. ✅ Code is ready locally
2. ⬜ Set up Supabase (database)
3. ⬜ Push code to GitHub
4. ⬜ Deploy to Vercel

---

## STEP 1: Supabase Setup

### Create Account & Project
1. Go to **supabase.com** → Sign up (free)
2. Click **"New Project"** → Name it `kudos`
3. Wait 2-3 minutes for setup

### Get Your Keys
1. Go to **Settings → API**
2. Copy:
   - **Project URL** (like `https://xxxxx.supabase.co`)
   - **anon public key** (long string)

### Create Tables (SQL Editor)
1. Click **SQL Editor** → **New query**
2. Paste this and click **Run**:

```sql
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

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_testimonials_space_id ON testimonials(space_id);
CREATE INDEX IF NOT EXISTS idx_testimonials_status ON testimonials(status);
CREATE INDEX IF NOT EXISTS idx_spaces_public_slug ON spaces(public_slug);

-- Enable security
ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

-- Policies for spaces
CREATE POLICY "Spaces are viewable by everyone" ON spaces FOR SELECT USING (true);
CREATE POLICY "Anyone can insert spaces" ON spaces FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update spaces" ON spaces FOR UPDATE USING (true);

-- Policies for testimonials
CREATE POLICY "Anyone can submit testimonials" ON testimonials FOR INSERT WITH CHECK (true);
CREATE POLICY "Testimonials are viewable by everyone" ON testimonials FOR SELECT USING (true);
CREATE POLICY "Anyone can update testimonials" ON testimonials FOR UPDATE USING (true);
CREATE POLICY "Anyone can delete testimonials" ON testimonials FOR DELETE USING (true);

-- Create demo space
INSERT INTO spaces (name, public_slug, prompt_text)
VALUES ('Demo Space', 'demo', 'How has our product helped you achieve your goals?')
ON CONFLICT (public_slug) DO NOTHING;
```

### Create Storage Bucket
1. Click **Storage** → **New bucket**
2. Name: `testimonials`
3. Toggle **Public bucket** ON
4. Click **Create bucket**

### Storage Policies (SQL Editor)
1. New query, paste this, click **Run**:

```sql
CREATE POLICY "Allow public uploads" ON storage.objects
  FOR INSERT TO anon WITH CHECK (bucket_id = 'testimonials');

CREATE POLICY "Allow public reads" ON storage.objects
  FOR SELECT TO anon USING (bucket_id = 'testimonials');

CREATE POLICY "Allow public downloads" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'testimonials');
```

---

## STEP 2: Push Code to GitHub

### First, create empty repo on GitHub
1. Go to github.com → Sign in
2. Click **+** → **New repository**
3. Name: `kudos`
4. Keep Public, don't check any boxes
5. Click **Create repository**

### Then run these commands in Terminal:
```bash
cd /home/user/Kudos
git remote add origin https://github.com/nextcollision/kudos.git
git push -u origin claude/video-testimonial-recording-Oe69U
```

---

## STEP 3: Deploy to Vercel

1. Go to **vercel.com** → Sign up with GitHub
2. Click **"Add New Project"**
3. Select your **kudos** repository
4. Add **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon key
   - `ADMIN_PASSWORD` = a password only you know (this protects `/admin`)
5. Click **Deploy**

---

## AFTER DEPLOYMENT

Your website will be live at a URL like: `kudos-abc123.vercel.app`

**Test these pages:**
- Homepage: `your-url.vercel.app`
- Admin Dashboard: `your-url.vercel.app/admin` (you'll be asked for the
  `ADMIN_PASSWORD` you set above)
- Demo Form: `your-url.vercel.app/s/demo`

---

## KNOWN LIMITATION: Admin Security

The `/admin` page is protected by a single shared password, not individual
logins. This is simple and fine for one person managing testimonials, but:
- There's no per-user audit trail
- The password should be treated like any shared secret (don't share it
  publicly, rotate it if you suspect it's leaked)

If you later want individual team-member logins, that would require adding
Supabase Auth — ask your developer/Claude to add it if needed.

---

## TROUBLESHOOTING

**"Permission denied" on video upload?**
→ Make sure you ran the storage-policies.sql

**"Space not found" error?**
→ Make sure you ran the schema.sql (creates demo space)

**Website shows error?**
→ Check Vercel dashboard → Your project → Settings → Environment Variables
→ Make sure all three variables (Supabase URL, Supabase key, ADMIN_PASSWORD)
  are set correctly

**Can't log into /admin?**
→ Double-check the `ADMIN_PASSWORD` value in Vercel matches what you're typing
→ After changing environment variables in Vercel, you must **redeploy** for
  the change to take effect
