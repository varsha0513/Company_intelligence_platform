# KITS Companies Research & Placement Analytics Portal — Phase 1

**College:** Karunya Institute of Technology and Sciences (KITS)

## Phase 1 Scope (this build)

- UI-only. Fully **public** — no login, no auth, no protected routes.
- All data is loaded from a single hardcoded seed file: `src/data/seedCompanies.ts`.
- No database, no Supabase, no migrations, no edge functions.

## Routes

- `/` — landing page with company grid, search and category filters.
- `/company` — redirects to `/company/intelligence`.
- `/company/intelligence` — 22 sections of company intelligence.
- `/company/skills` — 12 skills, each with a 10-level roadmap.

Selected company persists in `localStorage` under key `selected-company`,
so refreshing `/company/intelligence` or `/company/skills` continues to work.

## Phase 2 (later)

The data layer in `src/lib/companyData.ts` normalizes raw `short_json`,
`full_json`, and `skill_levels` JSON shapes — identical to what Supabase
will return. Swapping to Supabase is a one-file change: replace
`getAllCompanySummaries` / `getCompanyById` with queries, the normalizers
stay the same.

---

# KITS Companies Research & Placement Analytics Portal — Phase 2 (Supabase)

## Phase 2 Scope

- Data source swapped from `src/data/seedCompanies.ts` to Supabase Postgres.
- **Read-only** — no inserts, updates, deletes. No auth. Fully public.
- Company data comes from a single table `company_json` (`short_json` / `full_json` columns).
- Skills data comes from `company_skill_levels`, `skill_set_master`, `proficiency_levels`, `skill_set_topics`.

## Setup

1. Paste your Supabase URL and anon key into `.env`:

   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

2. Run the dev server:

   ```bash
   npm install && npm run dev
   ```

   That's the only manual step required.

## Data Sources

| Data       | Table(s)                                                              |
| ---------- | --------------------------------------------------------------------- |
| Companies  | `company_json` (`short_json` for cards, `full_json` for detail views) |
| Skills     | `company_skill_levels` + `skill_set_master` + `proficiency_levels`    |
| Roadmaps   | `skill_set_topics`                                                    |

No other table is queried. Seed files (`src/data/seedCompanies.ts`, `src/data/skillTopics.ts`) remain in the repo as a documented fallback but are no longer imported by pages.
