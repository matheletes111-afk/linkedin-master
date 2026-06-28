# Social Dev Dashboard — Project Summary

## Overview
A Next.js 15 + TypeScript dashboard that lets developers log their daily work notes and automatically generates platform-optimized social media draft posts (X/Twitter, LinkedIn, Instagram) using an LLM.

**Stack:** Next.js 15 (App Router), TypeScript, Prisma (SQLite), Tailwind CSS v4, OpenAI-compatible LLM API

---

## What Has Been Implemented

### 1. Database (Prisma + SQLite)
- **`prisma/schema.prisma`** — Two models:
  - `DevLog`: stores raw notes + category
  - `DraftPost`: stores generated drafts per platform with status (Pending / Approved / Posted)
- Local SQLite database (`prisma/dev.db`)

### 2. API Routes (`src/app/api/`)

| Route | Method | What it does |
|---|---|---|
| `/api/generate` | POST | Creates DevLog → calls LLM → creates 3 DraftPosts (X, LinkedIn, Instagram) |
| `/api/drafts` | GET | Lists drafts with optional `?status=` filter |
| `/api/drafts` | PATCH | Approve / Edit / Regenerate a draft |
| `/api/posts` | POST | Marks an approved draft as "Posted" (placeholder — real social API not integrated yet) |

### 3. LLM Integration (`src/lib/llm.ts`)
- Builds a prompt instructing the LLM to generate 3 distinct platform-optimized posts from dev notes
- Calls OpenAI-compatible chat completions API with JSON response mode
- Falls back to template-based posts if no API key is configured

### 4. UI Components (`src/components/`)

| Component | What it does |
|---|---|
| `LogInputForm.tsx` | Dropdown (category) + textarea (notes) → submits to `/api/generate` |
| `DraftReviewQueue.tsx` | Fetches drafts, groups by platform, filter tabs (Pending/Approved/Posted/All) |
| `DraftCard.tsx` | Individual draft card with colored border, status badge, inline editing, Approve/Edit/Regenerate/Publish buttons |

### 5. Layout & Pages
- Dark-themed layout (`globals.css` with custom Tailwind v4 theme)
- Main dashboard page with two-column grid: form (left) + draft queue (right)
- Auto-refresh on new log creation

### 6. Configuration
- TypeScript strict mode
- Tailwind v4 with PostCSS
- Zod validation on API routes

---

## What's NOT Yet Implemented
- **Real social media API publishing** (X API v2, Meta Graph API, LinkedIn API) — currently just marks as "Posted" in DB
- **Tests** — no test files exist
- **CI/CD** — not configured
- **README.md** (this file is separate)

---

## Project Structure (Key Files)

```
prisma/schema.prisma              # Database schema
src/lib/prisma.ts                 # Prisma client singleton
src/lib/llm.ts                    # LLM prompt + API call + fallback
src/app/page.tsx                  # Main dashboard page
src/app/layout.tsx                # Root layout
src/app/globals.css               # Tailwind v4 theme
src/app/api/generate/route.ts     # POST /api/generate
src/app/api/drafts/route.ts       # GET/PATCH /api/drafts
src/app/api/posts/route.ts        # POST /api/posts
src/components/LogInputForm.tsx   # Input form component
src/components/DraftReviewQueue.tsx  # Draft list with filters
src/components/DraftCard.tsx      # Individual draft card
.env                              # Environment variables
package.json                      # Dependencies & scripts
tsconfig.json                     # TypeScript config
```

---

## Data Flow
1. User submits dev notes + category via `LogInputForm`
2. `POST /api/generate` creates a DevLog, calls LLM to generate 3 drafts, saves as DraftPosts
3. `DraftReviewQueue` fetches and displays drafts grouped by platform
4. User can Approve, Edit inline, or Regenerate any draft
5. Once Approved, user can Publish → `POST /api/posts` (currently marks as Posted; real API integration is TODO)

---

## Notable Details
- The `.env` has a Groq API key (`gsk_...`) but base URL points to OpenAI — needs to be fixed for LLM calls to work
- The `ai` package (`^4.2.0`) is in dependencies but unused (raw `fetch` is used instead)

---

## How to Run
```bash
npm install
npm run dev   # starts next dev
```
