# FORGE

FORGE is a prototype for turning software ideas into clearer project briefs and exploring illustrative developer profiles. It includes email/password accounts, project workspaces, a scripted demo conversation, and sample matching/profile data. Developer details and match scores are illustrative; this is not a live talent marketplace or verification service.

## Requirements

- Node.js 20.9 or newer
- pnpm 12.3.4 (the version pinned in `package.json`)
- A reachable PostgreSQL database

## Run locally

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/Shaurya1304/froge.git
   cd froge
   corepack enable
   corepack prepare pnpm@12.3.4 --activate
   pnpm install --frozen-lockfile
   ```

2. Create `.env.local` in the project root. Keep this file private; environment files are git-ignored.

   ```env
   DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require
   BETTER_AUTH_SECRET=replace-with-a-long-random-secret
   BETTER_AUTH_URL=http://localhost:3000
   ```

   Use the connection string supplied by your PostgreSQL provider. Generate a unique auth secret, for example with `openssl rand -base64 32`.

3. Create the Better Auth tables in the database:

   ```bash
   pnpm dlx auth@latest migrate --config ./lib/auth.ts
   ```

4. Create the project table used by project workspaces:

   ```sql
   CREATE TABLE IF NOT EXISTS projects (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     "userId" text NOT NULL,
     slug text NOT NULL,
     title text NOT NULL,
     "shortTitle" text NOT NULL,
     summary text NOT NULL,
     "prioritySkills" jsonb NOT NULL DEFAULT '[]'::jsonb,
     "contextSignals" jsonb NOT NULL DEFAULT '[]'::jsonb,
     "targetExperienceYears" integer NOT NULL DEFAULT 5,
     "maxHourlyRate" integer NOT NULL DEFAULT 4000,
     "startWindowWeeks" integer NOT NULL DEFAULT 2,
     "createdAt" timestamptz NOT NULL DEFAULT now(),
     "updatedAt" timestamptz NOT NULL DEFAULT now(),
     CONSTRAINT projects_owner_slug_unique UNIQUE ("userId", slug)
   );
   ```

   This table definition corresponds to `lib/db/schema.ts`.

5. Start the development server and open [http://localhost:3000](http://localhost:3000):

   ```bash
   pnpm dev
   ```

## Available scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server. |
| `pnpm build` | Create a production build. |
| `pnpm start` | Serve the production build (run `pnpm build` first). |

There are no test or lint scripts defined in `package.json` yet.

## Production deployment

Deploy as a Next.js app on Vercel or another compatible host. Configure `DATABASE_URL` and a strong `BETTER_AUTH_SECRET` in the deployment environment, set `BETTER_AUTH_URL` to the deployed origin if the host does not provide the correct URL automatically, and provision both the Better Auth tables and the `projects` table before using sign-in or project workspaces.

## Project structure

- `app/` — App Router pages, auth route, and project actions
- `components/forge/` — FORGE interface and feature components
- `lib/auth.ts` — Better Auth configuration
- `lib/db/schema.ts` — PostgreSQL table definitions
- `lib/mock-data.ts` — illustrative developer profiles and prototype data
- `lib/project-demo.ts` — scripted project demo content
