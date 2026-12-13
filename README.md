# NusaLoka

**Global Campus Voices on One Living Earth.**  
**Live Demo:** [nusaloka.wardannugraha.web.id](https://nusaloka.wardannugraha.web.id)  
**Created by:** [Wardan Nugraha Ahmad](https://wardannugraha.web.id)

NusaLoka is an AI-powered spatial student communication platform connecting university students across campuses, languages, and continents on an interactive 3D Earth. Students share stories directly from real university coordinates in their native language, connect through a live cross-campus chat lounge, and decode local campus slang and cultural context on demand using the **Google Gemini API**.

---

## Core Experience

- **Orbital Intro & Night/Day Sky Transitions:** Opens with a rising planetary horizon, a cursor-reactive rotating starfield (`SkyBackdrop`), and an interactive particle dispersion wordmark (`HeadlineParticles`). Switch smoothly between **Night Cosmos** and **Day Sky** with volumetric drifting clouds.
- **Interactive 3D Earth (`MapLibre GL JS` v5 Globe Projection):** Spin the globe, fly seamlessly down to 16+ campus beacons across Indonesia and the world, and visualize great-circle connection arcs radiating from Universitas Nusa Putra (or your signed-in home university).
- **Clean Multi-Language Story Feed & Reader:** Browse global or campus-specific stories filtered by topic (`Tech`, `Law`, `Culture`, `Campus Life`) or keyword search inside an adaptive iOS-inspired Liquid Glass interface (split drawers on desktop, bottom-sheet globe view on mobile).
- **Global Student Lounge (Live Chat):** A cross-campus global chat drawer supporting real-time polling, campus origin badges, author edit/delete actions, and a 500-message rolling buffer in PostgreSQL.
- **Live University Pinning:** Students from unlisted universities can automatically search and pin their campus coordinates onto the 3D Earth via OpenStreetMap Nominatim during registration.
- **Full Content Ownership:** Authors can edit or delete their own dispatches, article comments, and Global Lounge messages with server-verified ownership checks.

---

## Google Gemini API Integrations

NusaLoka integrates **3 purpose-built Google Gemini API capabilities** powered by `@google/genai` (`gemini-3.5-flash-lite` with automatic fallback to `gemini-3.5-flash` and `gemini-flash-latest`), backed by persistent caching in **Neon PostgreSQL**:

1. **On-Demand AI Language Agent (`POST /api/posts/[id]/hack-language`):**
   Opens cleanly beside the article reader to translate student dispatches into 8 supported languages (`English`, `Indonesian`, `Japanese`, `German`, `Korean`, `Arabic`, `Portuguese`, `Spanish`), summarize with a 2-sentence TL;DR, and explain local campus slang/cultural terms in structured JSON (`PostAiCache`).
2. **Campus Cultural Brief Synthesizer (`POST /api/campuses/[id]/brief`):**
   Synthesizes recent dispatches from a selected university into an actionable cultural orientation summary and practical survival tips for international and exchange students.
3. **Multimodal Campus Vision Composer (`POST /api/ai/vision-decode`):**
   Analyzes uploaded campus photos (noticeboards, event posters, cafeteria menus) and automatically extracts cultural context + drafts a publishable student story.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, React 19, TypeScript)
- **3D Globe:** MapLibre GL JS v5 (`projection: "globe"`, `setSky` atmosphere, Esri World Imagery)
- **Styling & Animation:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Database & ORM:** Neon PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)
- **AI Engine:** Google Gemini API (`@google/genai`)
- **Authentication:** HTTP-only JWT sessions (`jose` + `bcryptjs`) + 1-click Quick Demo personas
- **Hosting:** Vercel (`sin1` Singapore edge region)

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env`:
   ```env
   DATABASE_URL="postgresql://..."
   GEMINI_API_KEY="your-gemini-api-key"
   JWT_SECRET="your-random-secret"
   ```
3. Push the Prisma schema to PostgreSQL and seed the 16 global universities, student accounts, multilingual posts, pre-cached AI lenses, and Global Lounge messages:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
