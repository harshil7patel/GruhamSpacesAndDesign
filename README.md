# Gruham Spaces & Design

**Design. Build. Transform.**  
Residential & commercial interior design studio in Vadodara, Gujarat — featuring an interactive architectural scroll experience, curated project concepts, before/after transformations, broker partnership capabilities, and a Supabase-powered Studio Portal CMS.

**Live Site:** https://gruham-spaces-and-design.vercel.app/

---

## Pages & Architecture

- `/` — Scroll-driven architectural concept walkthrough, studio manifesto, featured concepts, before/after comparison, capabilities overview, and enquiry CTA.
- `/studio` — Studio process, design philosophy, 2D planning, 3D visualisations, and turnkey coordination.
- `/projects` & `/projects/[slug]` — Filterable residential & commercial interior concepts with gallery carousel and 3D gallery view.
- `/services` — Core interior capabilities and Property Broker Partnership program.
- `/about` — Studio overview, values, and design approach.
- `/contact` — Client enquiry form with custom topic selection and WhatsApp integration.
- `/studio-portal` — Protected admin CMS (dark walnut glass UI) for live project CRUD & drag-reordering, service ordering, custom page sections, global site text/contact settings, enquiry CRM, and admin access management.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Partial Prerendering)
- **Language & Styling:** TypeScript, Tailwind CSS v4
- **Motion & Graphics:** Framer Motion, GSAP, Lenis, WebGL/WebGPU fluid cursor
- **Backend & Storage:** Supabase (PostgreSQL, Row Level Security, Auth, Storage)

## Local Setup

1. Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
2. Run `supabase/schema.sql` in your Supabase SQL Editor to configure tables, RLS policies, storage bucket, and helper functions.
3. Install dependencies and run the development server:
   ```bash
   npm install
   npm run dev
   ```

## Production Build

```bash
npm run build
npm run start
```
