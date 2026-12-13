# NusaLoka — Complete Product & Engineering Blueprint

> **App Name:** **NusaLoka** *(Sanskrit: Nusa = Archipelago/Homeland • Loka = World, Space & Community)*  
> **Tagline:** *Global Campus Voices on One Living Earth.*  
> **Origin Badge:** *Crafted at Universitas Nusa Putra • MLH x ISA Hack Day*  
> **Target Event:** Saturday, December 12, 2026 (08:00 WIB — Solo 1-Day Build)  
> **Primary Language:** **English** (100% of UI, documentation, and live pitch)

---

## 1. Strategic Alignment (Why NusaLoka Wins)

NusaLoka is designed as a **single cohesive prototype** that directly satisfies the main theme and both Google Gemini sponsor tracks:

| Track / Theme | How NusaLoka Delivers |
| :--- | :--- |
| **Theme: Language Hacking** | Students write naturally in their native language; 1-click **Language Hack Lens** decodes translation, campus slang, cultural nuance, and suggests natural replies in the author's language. |
| **Best Connected Students Communication Social Media App (Rp 450,000)** | Interactive 3D campus globe connecting students across universities and regions via geo-anchored stories, category filtering, likes, and cross-language comment threads. |
| **Best Use of the Google Gemini API** | Structured multimodal-ready JSON intelligence (`translation` + `TL;DR` + `cultural slang decoder` + `icebreaker replies`) cached in Neon so it feels effortless, smart, and ultra-fast. |

### Core Design Principle: **100% Fail-Safe Architecture**
If the Gemini API hits a rate limit (`429`), quota cap, or slow venue Wi-Fi during the live demo, **the entire core platform still works 100%**:
- 3D Earth navigation, campus fly-to animations, iOS Liquid Glass panels, **3D Exploded View**, reading/creating articles, category filtering, searching, likes, comments, and **pre-cached AI insights** all run strictly on **Next.js + Neon PostgreSQL**.

---

## 2. Honest Assessment: 3D Earth Engine (`MapLibre GL JS` Globe Mode)

To deliver the **true Google Earth experience** (rotating 3D planet in outer space **AND** real zoomable roads/satellite imagery down to university campuses like Universitas Nusa Putra), NusaLoka uses **MapLibre GL JS (`maplibre-gl` v5+)** with native **`projection: 'globe'`**:

1. **Real Google Earth Behavior (Orbital Space -> Street/Campus Zoom):**
   - Zoomed out: renders a **3D spherical Earth** with an atmospheric halo (`map.setSky`) floating over a dark outer-space starfield canvas (`#030303`).
   - Zoomed in / `flyTo(lat, lng)`: smoothly transitions to detailed real-world map tiles down to city, road, and campus level—**100% free and open-source with zero Mapbox API keys required**.
2. **Day / Night / Satellite Mode Switcher:**
   - **Satellite Mode (Default "Google Earth" feel):** Esri World Imagery (`World_Imagery` raster tiles) — real satellite photography of Earth down to campus roofs.
   - **Dark Cosmos Mode:** CARTO Dark Matter vector style — sleek dark-mode globe with subtle city/border typography matching our purple/blue glow aesthetic.
   - **Light Mode:** CARTO Positron vector style — clean daylight globe if the user switches the theme to Light Mode.
3. **HTML Glass Pins & Popups on Coordinates:**
   - MapLibre's native `Marker` & `Popup` support arbitrary React/HTML elements, so every campus pin renders as a **pulsing cosmic beacon** with floating `.ios-glass` mini-cards right at exact `(lat, lng)` coordinates.
4. **Resilience & Performance Guardrails:**
   - Always mount client-side (`"use client"`, `dynamic(..., { ssr: false })`) to avoid Next.js SSR `window` errors.
   - Use **Free-Tier Tile Sources** (CARTO / Esri) + graceful loading state, and keep the starfield canvas + `backdrop-filter` layers GPU-friendly (`will-change: transform`, capped DPR).
   - Provide a **Quick-Jump Campus Bar** at the bottom so even if tiles load slowly on venue Wi-Fi, navigation and the Glass Drawer + Exploded View stay 100% responsive.

---

## 3. Visual & "Magical UI" Design System

Inspired by a dark-cosmos, Apple Liquid Glass aesthetic:

- **Color Palette:**
  - **Cosmos Canvas:** `#030303` / `#05050b`
  - **Primary Glow Accents:** Cosmic Violet `#8b5cf6` & Electric Blue `#3b82f6`
  - **Secondary Campus Beacon Accent:** Cyan `#22d3ee` & Warm Amber `#f59e0b` (for Universitas Nusa Putra highlight pin!)
  - **Typography:** `Inter` / `Plus Jakarta Sans` for crisp UI, `JetBrains Mono` for coordinates (`-6.9061° S, 106.8726° E`) and language codes (`ID`, `JP`, `DE`).
- **Signature UI Materials:**
  - **`.ios-glass` (Apple Frosted Liquid Glass):**
    `backdrop-filter: blur(18px) saturate(185%)`, translucent dark slate gradient, `1px solid rgba(255,255,255,0.18)` border, top specular `inset 0 1px 0 rgba(255,255,255,0.28)` highlight.
  - **Cursor Aura Glow:** Subtle radial violet/blue glow tracking the pointer across the dark cosmos background.
  - **Hero Title Hover Effect (Optional Phase 3 Bonus):** Shimmering gradient text with optional canvas/Three.js particle dispersion on hover (only added after core MVP is complete).

### Design Discipline: Zero-Emoji & Anti-"AI Slop" Standard
1. **Strictly Zero Emojis in the UI:**
   - Never use Unicode emojis (`🚀`, `✨`, `⚡`, `🌍`, or flag emojis) inside buttons, badges, navigation bars, headings, or toast messages.
   - Use **`lucide-react`** vector icons (`Languages`, `Sparkles`, `Globe`, `Compass`, `Layers`, `MapPin`, `Send`, `Terminal`) and **custom inline SVG icons** (including a custom geometric SVG mark for NusaLoka).
   - For countries & languages, render crisp monospace badges (`ID · Indonesian`, `JP · Japanese`, `DE · German`) or clean inline SVG country markers—never raw flag emojis (which render inconsistently on Windows/browsers).
2. **No Generic "AI Slop" Aesthetics:**
   - Avoid rainbow gradients on every card, excessive neon borders, fake terminal/HUD clutter, or cliché marketing copy.
   - Rely on **editorial restraint**: crisp zinc/slate typography (`#f4f4f5` / `#a1a1aa`), generous breathing room inside `.ios-glass` panels, subtle `1px` hairline dividers, and reserve violet/blue luminescence **strictly** for active campus beacons, selected states, and primary actions.

---

## 4. UX Flow & Screen Architecture

### Screen Layout Overview

NusaLoka uses a **single seamless canvas** with two states (no separate route reload, so the 3D Earth never flickers or reloads tiles):

1. **State 1 — Orbital Intro Mode (Opening View):**
   - **Background:** Fullscreen **MapLibre 3D Earth** positioned wide/distant in outer space (`zoom ~1.1`, slow auto-orbit) + **Interactive Starfield Canvas** whose stars softly repel/swirl away from the cursor.
   - **Foreground Hero:** Giant **`NusaLoka`** title hovering above the Earth's horizon with tagline (*"Global Campus Voices on One Living Earth"*) — featuring **cursor-radius particle shatter** (inspired by your portfolio's `HeroHeadlineParticles` aesthetic, built in Polish Phase).
   - **Primary CTA:** Glowing `.ios-glass` button **`Explore Global Campuses →`** (plus subtle origin badge: *Universitas Nusa Putra • MLH x ISA Hack Day*).
   - Clicking the CTA smoothly dissolves the hero overlay, reveals the Floating Top Bar & campus beacons, and triggers a cinematic **`flyTo` zoom** into the active 3D Globe!

2. **State 2 — Active Explorer Mode:**
```text
+-----------------------------------------------------------------------------+
| [NusaLoka Logo]   [Search campuses or topics...]   [All|Tech|Law|Culture]    |
| [Sat | Dark | Light]              [+ Share Story]  [Sign In / Demo Persona] |
+-----------------------------------------------------------------------------+
|                                                                             |
|         *   .        .-------.   *              +-------------------------+ |
|     .              .'  (NPU)  '.       .        | iOS GLASS CAMPUS DRAWER | |
|           *       /   *    *    \               |-------------------------| |
|                  |  (Tokyo)      |              | Universitas Nusa Putra  | |
|   .               \    *   *    /      *        | Sukabumi, Indonesia     | |
|                    '.         .'                | -6.906° S, 106.872° E   | |
|         *            '-------'                  |-------------------------| |
|                                                 | [Filter: Tech v]        | |
|   [Hint: Drag to spin • Click a glowing pin]    | +---------------------+ | |
|   [Quick Jump: NPU • Tokyo • MIT • Berlin]      | | Post Card (ID)      | | |
|                                                 | | "Cara survive..."   | | |
|                                                 | +---------------------+ | |
+-----------------------------------------------------------------------------+
```

### Key User Flows

#### Flow A: Exploration (No Login Required)
1. **Landing / Fullscreen 3D Earth:**
   - User immediately sees the rotating 3D Earth in space with glowing campus beacons and animated light arcs connecting active campuses.
   - **Universitas Nusa Putra** has a distinct pulsing golden/violet halo beacon so judges spot it immediately.
   - **Quick-Jump Pills** at the bottom let users jump to featured campuses in 1 click without hunting on the globe.
2. **Click a Campus Pin (or Search):**
   - Camera performs a smooth Google Earth-style **`flyTo(lat, lng, altitude)`**.
   - Right-side **iOS Glass Campus Drawer** slides in with spring physics, showing:
     - Campus Name, City/Country, Exact Coordinates, Active Student Voices count.
     - Search & Category filter (`All`, `Tech`, `Law`, `Culture`, `Campus Life`).
     - List of latest student posts/articles (showing monospace native language pill, e.g., `ID · Indonesian`, `JP · Japanese`, likes, and comment count with Lucide icons).

#### Flow B: **3D Spatial Exploded View** (Every Article Click — Independent of AI Limits!)
When a user clicks any article card from the drawer, the center stage opens the **Exploded Article Inspector** (with a toggle between `Exploded 3D` and `Flat Reader`):
- Using CSS 3D (`perspective: 1400px`, `transform-style: preserve-3d`, subtle mouse-parallax tilt, and `translateZ` separation), the article unfolds into **4 floating `.ios-glass` layers**:
  1. **Layer 1 (Depth Back-Left) — Origin & Geo-Stamp:** Author avatar, name, university, country flag, coordinates, timestamp, and category badge.
  2. **Layer 2 (Center Stage) — Original Dispatch:** Full article title & body in the author's native language + Like/Upvote button.
  3. **Layer 3 (Floating Front-Right) — Language Hack Lens (AI Layer):**
     - **If cached in Neon (e.g., seeded posts or previously decoded):** Immediately shows `Translated Title & Text`, `TL;DR Summary`, `Cultural & Campus Slang Decoder`, and `Suggested Icebreaker Replies` (**0 API calls**).
     - **If not cached yet:** Displays a crisp button with a `Languages` / `Sparkles` Lucide icon: **`Hack Language with Gemini`** (requires login to prevent anonymous API spam) + target language selector (`English`, `Indonesian`, `Japanese`, `German`, `Spanish`).
     - **If Gemini API fails / hits limit:** Shows a clean fallback banner (*"AI decoder is resting right now — you can still read, like, and discuss in the original thread!"*) without breaking Layers 1, 2, or 4.
  4. **Layer 4 (Bottom-Front) — Cross-Campus Discussion:** Live comments from students at other universities, plus a quick-insert button when clicking any AI *Suggested Icebreaker Reply*.

#### Flow C: Authentication (Triggered Only on Write / Comment / New AI Decode)
- Clicking **`+ Share Story`**, submitting a **Comment**, or clicking **`Hack Language with Gemini`** on an uncached post prompts a sleek **iOS Glass Auth Modal** if not signed in:
  - Standard **Email + Password Sign In / Register** (stored in Neon `users` table with hashed password & HTTP-only JWT cookie).
  - **Registration Campus Picker:**
    - Choose from pre-seeded universities **OR** type any university name -> **OpenStreetMap Nominatim** (free, no API key required) fetches `(lat, lng, city, country)` automatically and saves the new campus to Neon so its beacon immediately appears on the 3D Earth!
  - **Quick Demo Switcher (Hackathon Accelerator):** Inside the Login modal, include 3 one-click demo buttons (*"Demo as Student @ Nusa Putra"*, *"Demo as Student @ UTokyo"*, *"Demo as Student @ TU Munich"*) with clean Lucide `UserCheck` / `ArrowRight` icons so during the 3-minute live pitch you never waste time typing credentials.

---

## 5. Tech Stack & Database Schema (Neon + Prisma 7)

Matches your proven portfolio stack for maximum D-Day velocity:

- **Framework:** Next.js (App Router, TypeScript)
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion + Lucide Icons
- **3D Globe:** `maplibre-gl` (v5+ native `projection: 'globe'`, `setSky` atmosphere, Satellite/Dark/Light basemaps — zero API key required) + lightweight HTML5 Canvas starfield behind the transparent globe void
- **Database:** **Neon PostgreSQL** (separate project/database from portfolio!) via **Prisma 7** (`@prisma/adapter-pg` + `pg`)
- **AI SDK:** `@google/genai` (official Google Gen AI SDK) using fast Flash model (`gemini-2.5-flash`)
- **Auth:** `bcryptjs` + `jose` (lightweight HTTP-only JWT session cookie)
- **Geocoding:** OpenStreetMap Nominatim REST API (only when adding a brand-new university)
- **Hosting:** Vercel (with Neon & Gemini env vars)

### Prisma Schema (`5` Core Models + Likes)

```prisma
model Campus {
  id          String   @id @default(cuid())
  name        String   @unique
  shortName   String
  city        String
  country     String
  countryCode String   // e.g., "ID", "JP", "DE", "US"
  lat         Float
  lng         Float
  accentColor String   @default("#8b5cf6")
  isHost      Boolean  @default(false) // true for Universitas Nusa Putra
  users       User[]
  posts       Post[]
  createdAt   DateTime @default(now())
}

model User {
  id             String     @id @default(cuid())
  name           String
  email          String     @unique
  passwordHash   String
  nativeLanguage String     @default("English")
  avatarSeed     String?
  isDemo         Boolean    @default(false)
  campusId       String
  campus         Campus     @relation(fields: [campusId], references: [id])
  posts          Post[]
  comments       Comment[]
  likes          PostLike[]
  createdAt      DateTime   @default(now())
}

model Post {
  id           String        @id @default(cuid())
  title        String
  content      String
  category     String        // "Tech" | "Law" | "Culture" | "Campus Life"
  originalLang String        // e.g., "Indonesian", "Japanese", "German"
  authorId     String
  author       User          @relation(fields: [authorId], references: [id])
  campusId     String
  campus       Campus        @relation(fields: [campusId], references: [id])
  aiCaches     PostAiCache[]
  comments     Comment[]
  likes        PostLike[]
  createdAt    DateTime      @default(now())

  @@index([campusId, category])
}

model PostAiCache {
  id               String   @id @default(cuid())
  postId           String
  post             Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  targetLang       String   // e.g., "English", "Indonesian"
  translatedTitle  String
  translatedBody   String
  tldrSummary      String
  culturalNotes    Json     // Array<{ term: string, meaning: string }>
  suggestedReplies Json     // Array<{ tone: string, replyInAuthorLang: string, meaningInTargetLang: string }>
  modelUsed        String
  createdAt        DateTime @default(now())

  @@unique([postId, targetLang])
}

model Comment {
  id           String   @id @default(cuid())
  content      String
  originalLang String
  postId       String
  post         Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  authorId     String
  author       User     @relation(fields: [authorId], references: [id])
  createdAt    DateTime @default(now())
}

model PostLike {
  id        String   @id @default(cuid())
  postId    String
  userId    String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([postId, userId])
}
```

### Seed Data Plan (Pre-Populated Before Pitch)
- **8 Global Campuses:**
  1. **Universitas Nusa Putra** (Sukabumi, Indonesia — marked `isHost: true`, coordinates verified via map/OSM before seeding)
  2. **The University of Tokyo** (Tokyo, Japan)
  3. **Technical University of Munich (TUM)** (Munich, Germany)
  4. **MIT** (Cambridge, USA)
  5. **Cairo University** (Giza/Cairo, Egypt)
  6. **Seoul National University** (Seoul, South Korea)
  7. **University of São Paulo** (São Paulo, Brazil)
  8. **University of Oxford** (Oxford, UK)
- **6–8 Student Users** across those campuses (including 3 quick-demo accounts).
- **12–15 Realistic Posts** across `Tech`, `Law`, `Culture`, and `Campus Life` written in authentic native languages (Indonesian with campus slang like *SKS/UKT/Kost*, Japanese with *Baito/Circle*, German with *Mensa/Klausuren*, Spanish, Arabic, English).
- **Pre-Cached AI Insights** on ~10 posts (instant 0-token demo!) + **2–3 uncached posts** left intentionally fresh so you can demonstrate **live Gemini API decoding** on stage!

---

## 6. Gemini API Integration Spec (`POST /api/posts/[id]/hack-language`)

1. **Check Session:** Verify logged-in user.
2. **Check Neon Cache First:** Query `PostAiCache` by `(postId, targetLang)`. If found, return immediately (`cached: true`, 0 Gemini tokens used!).
3. **Call Gemini Flash Once (Structured JSON):**
   - Use `responseMimeType: "application/json"` with strict schema for:
     - `translatedTitle`
     - `translatedBody`
     - `tldrSummary` (2 concise sentences)
     - `culturalNotes` (2–4 campus/local slang terms explained for international students)
     - `suggestedReplies` (3 cross-cultural replies written in `post.originalLang` with `meaningInTargetLang` so the reader knows what they are saying!)
4. **Persist to Neon:** Save to `PostAiCache` via `upsert` and return (`cached: false`).
5. **Graceful Error Handling:** Catch `429` / network timeouts and return HTTP `503` with a friendly UI fallback message (`code: "AI_RATE_LIMITED"`).

---

## 7. Pre-Hackday Prep Checklist (Do Dec 10–11 — 100% MLH Rule-Compliant)

No project code written before kickoff; prepare only accounts, keys, and references:

- [ ] **Neon Database:** Create a dedicated new project/database named `nusaloka-hackday` in Neon; copy `DATABASE_URL` into a safe note.
- [ ] **Google AI Studio:** Generate a Gemini API key at `aistudio.google.com`; verify student/developer credits are linked and test 1 curl/request so you know the active Flash model ID works.
- [ ] **Check Tile Connectivity & Coordinates:** Verify exact `(lat, lng)` of Universitas Nusa Putra (Cisaat, Sukabumi) and 7 partner campuses, and confirm Esri/CARTO map tile URLs load cleanly on your network.
- [ ] **Vercel & GitHub:** Ensure `git`, GitHub account, and Vercel CLI/dashboard are signed in for 1-click deployment on D-Day.
- [ ] **Opening Q&A Check (Quietly on D-Day):** Confirm submission deadline, Devpost link, whether 1 repo can enter both tracks, and pitch duration.

---

## 8. D-Day Execution Timeline (Saturday, Dec 12, 2026)

> Assumption: Hacking starts ~08:30–09:00 WIB after opening ceremony; adjust timestamps to actual schedule.

| Time Block | Milestone | Output |
| :--- | :--- | :--- |
| **09:00 – 09:45** | **Scaffold & Foundation** | `create-next-app`, Tailwind v4, `.env` (Neon + Gemini), Prisma 7 schema push, verify DB connection & `maplibre-gl` install. |
| **09:45 – 11:00** | **3D Earth Core (`MapLibre Globe`)** | Fullscreen 3D Earth (`projection: 'globe'`, `setSky` atmosphere, starfield background), Satellite / Dark / Light mode toggle, pulsing HTML campus pins, `flyTo` zoom-in animation, quick-jump bar. |
| **11:00 – 12:30** | **Backend APIs + Seed Data** | Auth routes (Register/Login/Demo Switcher), OSM Nominatim campus lookup, Posts/Comments/Likes APIs, run rich multi-campus seed script. |
| **12:30 – 13:00** | *Lunch & Quick Reset* | Keep energy up; verify deployed preview early on Vercel! |
| **13:00 – 14:30** | **iOS Glass Drawer & 3D Exploded View** | Right-side Campus Drawer (search + category filter), **4-Layer 3D Exploded View** (`ios-glass` + Framer Motion + Flat/Exploded toggle), Create Post modal. |
| **14:30 – 15:30** | **Gemini Language Hack Engine** | `/api/posts/[id]/hack-language` with Neon cache + cultural notes + 1-click icebreaker replies + fail-safe error UI. |
| **15:30 – 16:30** | **Polish & "Magic" Details** | **Orbital Intro Overlay** (`Explore Global Campuses` CTA + smooth zoom-in transition), cursor-repelling starfield, cursor aura glow, `NusaLoka` headline particle shatter on hover, responsive checks, live test of every demo click. |
| **16:30 – 17:30** | **Deploy, README & Pitch Prep** | Final Vercel production deploy, English `README.md` + screenshots, rehearse 3-minute live pitch 2–3 times. |

---

## 9. 3-Minute Live Pitch & Demo Script (English)

1. **0:00 – 0:30 (The Hook):**
   - *"Imagine being an international student arriving at Universitas Nusa Putra—or a Nusa Putra student collaborating with peers in Tokyo or Munich. We have group chats, but language and campus culture still isolate us."*
   - Show fullscreen rotating **NusaLoka** 3D Earth.
2. **0:30 – 1:15 (3D Campus Discovery + Social Feed):**
   - Click the glowing beacon at **Universitas Nusa Putra** -> camera flies to Sukabumi -> iOS Glass Drawer opens showing real student posts in Indonesian (`Campus Life`, `Tech`).
   - Filter by category, then jump across the globe to **Tokyo** or **Munich**.
3. **1:15 – 2:15 (The "WHOA" Moment — 3D Exploded View + Gemini Language Hacking):**
   - Click a post -> card unfolds into **3D Spatial Exploded View**.
   - Click **`Hack Language with Gemini`** -> within ~1 second, Gemini translates naturally, decodes local campus slang (*"SKS"*, *"Kost"*, *"Baito"*), and generates polite **Icebreaker Replies in the author's native language**.
   - Click one suggested reply -> posts directly into the cross-campus comment thread!
4. **2:15 – 3:00 (Architecture & Closing):**
   - Highlight **Neon PostgreSQL caching** (subsequent views cost zero Gemini tokens; core app remains 100% resilient even under API limits) + **OpenStreetMap live campus pinning**.
   - *"NusaLoka — Global Campus Voices on One Living Earth. Built here at Universitas Nusa Putra."*
