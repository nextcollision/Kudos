# Kudos

A testimonial collection and sharing platform. Allow users to record video testimonials or submit text reviews, then manage and download them for social media.

## Features

- **Video Recording**: Customers can record video testimonials directly in their browser (up to 2 minutes)
- **Text Reviews**: Simple forms with star ratings for written testimonials
- **Admin Dashboard**: Password-protected view to approve, archive, and manage all testimonials
- **Social Cards**: Generate PNG images from text testimonials for social media
- **Video Download**: Download videos for reposting to Reels/TikTok

## Tech Stack

- **Framework**: Next.js 16 with App Router and TypeScript
- **Backend**: Supabase (Database and Storage)
- **Styling**: Tailwind CSS
- **Components**: Shadcn/UI
- **Video**: Native MediaStream Recording API
- **Image Generation**: Satori + @resvg/resvg-js

## Getting Started

### 1. Clone and Install

```bash
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key from Settings -> API
3. Create `.env.local` file:

```bash
cp .env.local.example .env.local
```

Then edit `.env.local` with your Supabase credentials and choose an admin password:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
ADMIN_PASSWORD=choose-a-strong-password
```

### 3. Create Database Tables

Run the SQL in `supabase/schema.sql` in the Supabase SQL Editor.

### 4. Create Storage Bucket

1. Go to Storage in the Supabase dashboard
2. Create a new bucket named `testimonials`
3. Toggle "Public bucket" ON
4. Run the SQL in `supabase/storage-policies.sql` to set up RLS policies

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
src/
├── app/
│   ├── admin/                # Password-gated admin dashboard
│   │   ├── layout.tsx        # Server-side auth check
│   │   └── page.tsx
│   ├── api/
│   │   ├── admin-login/       # Sets the admin session cookie
│   │   ├── admin-logout/
│   │   └── generate-image/    # Social card generation API
│   ├── s/[slug]/page.tsx      # Public testimonial submission page
│   ├── layout.tsx
│   └── page.tsx               # Landing page
├── components/
│   ├── ui/                    # Shadcn/UI components
│   ├── admin-login.tsx
│   ├── star-rating.tsx
│   ├── text-testimonial-form.tsx
│   ├── video-recorder.tsx
│   ├── video-testimonial-form.tsx
│   └── testimonial-card.tsx
├── lib/
│   ├── admin-auth.ts          # Password verification + session token
│   ├── api.ts                 # Database API functions
│   ├── storage.ts             # Video upload/download helpers
│   ├── supabase.ts            # Supabase client
│   └── utils.ts
└── types/
    └── database.ts             # TypeScript types
```

## Usage

### Creating a Space

1. Go to `/admin` and sign in with your admin password
2. Click the "Spaces" tab
3. Click "Create New Space"
4. Enter name, slug, and prompt text
5. Share the link `/s/your-slug` with customers

### Collecting Testimonials

Customers visit `/s/your-slug` and can:
- Write a text testimonial with star rating
- Record a video testimonial (up to 2 minutes) — works on desktop and mobile
  (including iOS Safari, which records mp4 instead of webm; this is handled
  automatically)

### Managing Testimonials

In the admin dashboard:
- View all testimonials
- Filter by status (pending, approved, archived)
- Approve or archive testimonials
- Download video files
- Generate social media images from text testimonials

## Security Notes

- `/admin` is protected by a single shared password (`ADMIN_PASSWORD`), stored
  as an HMAC-derived, httpOnly session cookie. This is intentionally simple —
  fine for a single-operator setup, but there are no individual accounts or
  audit trail.
- Supabase Row Level Security policies allow the public `anon` key to read and
  write the `testimonials` and `spaces` tables (this is required so visitors
  can submit testimonials without logging in, and so the admin dashboard can
  read/update data using the same public client). The `ADMIN_PASSWORD` gate
  protects the `/admin` UI, but it does not restrict direct calls to the
  Supabase REST API using the public anon key. If you need stronger
  guarantees, migrate the admin dashboard to real Supabase Auth (email/password
  or magic link) and scope the RLS policies to the `authenticated` role.
