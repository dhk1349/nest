# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Dev server at http://localhost:3000 (Turbopack)
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint (flat config, Next.js core-web-vitals + TypeScript)
npx prisma generate  # Regenerate Prisma client after schema changes
npx prisma db push   # Push schema changes to SQLite database
npx prisma studio    # Browse data in GUI
```

No test framework is configured.

## Tech Stack

- **Framework**: Next.js 16.1.6 (App Router, Turbopack, React 19)
- **Language**: TypeScript (strict mode, path alias `@/*` → `./src/*`)
- **Styling**: Tailwind CSS 4 + shadcn/ui (new-york style, lucide icons)
- **Database**: SQLite via Prisma 6 (`prisma-client-js` generator), file `dev.db`
- **Key Libraries**: @dnd-kit (drag-drop), date-fns, supermemo (SM-2 spaced repetition), sonner (toasts), zod (validation)

## Architecture

- **Server components** for all pages — data fetching via Prisma directly. Client components (`"use client"`) only where interactivity is needed (forms, buttons, drag-drop).
- **No authentication** — single-user local app.
- **Layout**: Root layout has a fixed left sidebar (`ml-64`) + main content area.
- **Queue processing** fetches URLs server-side (Node.js fetch) and parses HTML meta/og tags to extract job info.

### Critical Gotchas

- **Next.js 16**: `params` and `searchParams` are `Promise` types — must `await` them in page components.
- **Prisma 6 only**: Do NOT upgrade to Prisma 7 — its `prisma-client` generator has constructor issues with Turbopack. Keep using `prisma-client-js`.
- **shadcn/ui on Windows**: Batch install (`add comp1 comp2`) can silently fail. Install components one-by-one.

## Data Models (prisma/schema.prisma)

Seven models: **Application** (core job tracker) → **ApplicationEvent** (timeline) + **Contact** (people). **Topic** (hierarchical tree via parentId self-reference) → **Flashcard** (SM-2 fields: interval, repetition, efactor, nextReview) → **Review** (quality 0-5). **QueueItem** (URL batch processing).

All relations use cascade delete.

## API Endpoints

### Applications
- `POST /api/applications` — Create (required: `company`, `role`; optional: `url`, `location`, `salaryMin`, `salaryMax`, `status`, `notes`, `appliedAt`)
- `GET /api/applications` — List (query: `?status=`, `?search=`, `?location=`)
- `GET/PATCH/DELETE /api/applications/[id]` — Read/Update/Delete
- `POST /api/applications/[id]/events` — Add event (type: status_change | interview_scheduled | note | follow_up)
- `POST /api/applications/[id]/contacts` — Add contact

### Valid Application Statuses
bookmarked, applied, screen, technical, onsite, offer, accepted, rejected

### Queue
- `POST /api/queue` — Add URLs (`{urls: string[]}`)
- `GET /api/queue` — List queue items
- `DELETE /api/queue/[id]` — Remove item
- `POST /api/queue/process` — Process all pending items

### Interview Prep
- `GET/POST /api/topics` — Topics CRUD (hierarchical tree)
- `POST /api/topics/seed` — Seed default study topics
- `GET/POST /api/flashcards` — Flashcards with SM-2 spaced repetition
- `POST /api/flashcards/[id]/review` — Submit review (quality 0-5)

## Slash Commands

- `/add-application <url or info>` — Fetch job details from URL and add to tracker
- `/queue-jobs <urls>` — Add JD URLs to processing queue (stored in `.claude/job-queue.json`)
- `/process-queue` — Process all queued URLs, fetch details, and save as bookmarked applications
