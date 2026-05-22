# AI Video Content Pipeline

A web app that uses Groq AI to generate complete video production packages — 3 scripts per topic including TikTok scripts, YouTube scripts, visual prompts, thumbnail concepts, SEO metadata, and production notes.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port assigned by workflow)
- `pnpm --filter @workspace/video-pipeline run dev` — run the frontend (port assigned by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (artifacts/video-pipeline), served at `/`
- API: Express 5 (artifacts/api-server), served at `/api`
- DB: MongoDB Atlas (mongoose) for project persistence
- AI: Groq API (llama-3.3-70b-versatile) for video script generation
- Validation: Zod (zod/v4), drizzle-zod
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas
- `artifacts/api-server/src/routes/projects.ts` — project CRUD + generation trigger
- `artifacts/api-server/src/services/groq.ts` — Groq AI script generation
- `artifacts/api-server/src/models/project.ts` — Mongoose Project model
- `artifacts/api-server/src/lib/mongodb.ts` — MongoDB Atlas connection
- `artifacts/video-pipeline/src/` — React frontend

## Architecture decisions

- Generation is async: POST /api/projects returns immediately with `{ projectId, status: "generating" }`, then Groq runs in the background and updates MongoDB when done. Frontend polls every 3s.
- MongoDB Atlas is used instead of Postgres because video script data is document-shaped (nested arrays of scripts with rich metadata), not relational.
- Static HTML/CSS/JS frontend is also served by the API server at `/api/*` as a fallback — the React Vite app at `/` is the primary frontend.
- Each video script contains 7 components: TikTok script, YouTube script, 5 visual prompts, thumbnail concept, SEO metadata, and production notes.

## Product

- Input form: topic, target audience, content type (TikTok/YouTube/Both), optional reference video URL
- AI generates 3 complementary video scripts per project via Groq (llama-3.3-70b-versatile)
- Projects saved to MongoDB Atlas, accessible from a sidebar
- Each video package includes copy buttons for every section
- Polling-based progress indicator during generation (~15-30s)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After any OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before using new types
- MongoDB connection is lazy (connects on first request) — cold start may be slightly slower
- `@types/mongoose` must stay in `dependencies` (not devDependencies) due to esbuild bundling

## Required Secrets

- `GROQ_API_KEY` — Groq API key (console.groq.com)
- `MONGODB_URI` — MongoDB Atlas connection string (mongodb+srv://...)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
