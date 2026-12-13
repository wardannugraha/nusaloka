# NusaLoka

**Global Campus Voices on One Living Earth.**  
*Crafted at Universitas Nusa Putra for MLH x ISA Hack Day*

NusaLoka is an AI-powered spatial student communication platform connecting university students across campuses, languages, and regions on an interactive 3D Earth. Students share dispatches from their local campus in their native language, explore peers worldwide through satellite-to-campus fly-to navigation, unfold stories in a **3D Spatial Exploded View**, and decode cross-cultural campus slang using **Google Gemini API**.

---

## Key Features

- **Orbital Intro & Interactive Cosmos:** Distant 3D Earth horizon paired with a cursor-repelling starfield and interactive headline particle dispersion (`HeadlineParticles` + `StarfieldCanvas`), transitioning smoothly into the explorer without page reloads.
- **3D Interactive Campus Globe (`MapLibre GL JS` v5 Globe Projection):** Spin Earth from space, toggle between **Satellite**, **Dark Cosmos**, and **Light** basemaps, view great-circle connection arcs radiating from Universitas Nusa Putra, and fly directly down to university coordinates.
- **iOS Liquid Glass Campus Drawer:** Filter global or campus-specific stories by topic (`Tech`, `Law`, `Culture`, `Campus Life`) or search across universities and cities.
- **3D Spatial Exploded View:** Every story unfolds into 4 hardware-accelerated `.ios-glass` layers (`Origin & Geo-Stamp`, `Original Dispatch`, `Language Hack Lens`, and `Cross-Campus Thread`) with a toggleable flat reader mode.
- **Live University Pinning:** Students from unlisted universities can automatically geocode and pin their campus onto the 3D Earth via OpenStreetMap Nominatim during registration.
- **Resilient Neon-First Caching:** All AI translations, cultural notes, and campus briefs are persisted in **Neon PostgreSQL**, ensuring instant repeat loads and zero dependency on live API availability for core platform functionality.

---

## Google Gemini API Integrations

NusaLoka integrates **3 focused, task-specific Google Gemini API capabilities** (`@google/genai` using `gemini-3.5-flash-lite` with automatic fallback to `gemini-3.5-flash` and `gemini-flash-latest`):

1. **Structured Language & Cultural Decoder (`POST /api/posts/[id]/hack-language`):**
   Produces structured JSON containing natural translation, a concise 2-sentence TL;DR, and local campus slang/cultural explanations. Cached in `PostAiCache`.
2. **Campus Cultural Brief Synthesizer (`POST /api/campuses/[id]/brief`):**
   Synthesizes multiple recent student dispatches from a campus into a practical orientation brief for incoming exchange students. Cached per campus post count.
3. **Multimodal Campus Vision (`POST /api/ai/vision-decode`):**
   Accepts an attached photo (such as a campus noticeboard, cafeteria menu, or event poster) and extracts cultural meaning + drafts a multilingual student story.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **3D Earth:** MapLibre GL JS v5 (`projection: "globe"`, `setSky` atmosphere)
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Database:** Neon PostgreSQL + Prisma 7 (`@prisma/adapter-pg` + `pg`)
- **AI:** `@google/genai` (`gemini-3.5-flash-lite` / `gemini-3.5-flash`)
- **Auth:** HTTP-only JWT sessions (`jose` + `bcryptjs`) + 1-click Demo Personas
- **Deployment:** Vercel (Region: `sin1` Singapore)

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your credentials:
   ```env
   DATABASE_URL="postgresql://..."
   GEMINI_API_KEY="your-gemini-api-key"
   JWT_SECRET="your-random-secret"
   ```
3. Push the Prisma schema to Neon and seed the 8 global universities, student accounts, multilingual posts, and pre-cached AI lenses:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
