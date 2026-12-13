<div align="center">

<img src="app/icon.svg" alt="NusaLoka Logo" width="76" height="76" />

# NusaLoka

**Global Campus Voices on One Living Earth**

An AI-powered spatial student communication platform connecting university campuses, cultures, and languages across an interactive 3D Earth.

[![Live Demo](https://img.shields.io/badge/Live_Demo-nusaloka.wardannugraha.web.id-7E0048?style=for-the-badge)](https://nusaloka.wardannugraha.web.id)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![MapLibre GL v5](https://img.shields.io/badge/MapLibre_GL-3D_Globe-396CB2?style=for-the-badge)](https://maplibre.org/)
[![Google Gemini API](https://img.shields.io/badge/Google_Gemini-API-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Neon PostgreSQL](https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=black)](https://neon.tech/)

[Explore Live Platform](https://nusaloka.wardannugraha.web.id) &nbsp;&middot;&nbsp; [System Architecture](#system-architecture) &nbsp;&middot;&nbsp; [Gemini AI Integrations](#google-gemini-api-integrations) &nbsp;&middot;&nbsp; [Campus Network](#global-campus-network) &nbsp;&middot;&nbsp; [Local Setup](#local-development)

</div>

---

## Vision & Overview

Student voices around the world rarely meet in one shared visual space. Local campus terminology (*SKS*, *Kost*, *Circle*, *Mensa*, *O-Week*) and native-language posts often isolate international students across borders.

**NusaLoka** bridges universities on one living 3D Earth:

- Students write campus stories naturally in their native language anchored to real university coordinates.
- Great-circle connection arcs radiate from **Universitas Nusa Putra** (or any signed-in student's home campus) to partner universities across Asia, Europe, North America, South America, Africa, and Oceania.
- Peers read global dispatches cleanly, converse in real time inside the **Global Student Lounge**, and summon an on-demand **AI Language Agent** or **Campus Cultural Brief** whenever they want deeper translation and local context.

---

## Signature Experience

| Layer | Capability | Engineering Highlights |
| :--- | :--- | :--- |
| **Orbital Cosmos Intro** | Interactive planetary horizon with dynamic starfield & fracture typography | Custom 60fps HTML5 Canvas (`SkyBackdrop` rotating cosmos + cursor repulsion, `HeadlineParticles` glass-shard glyph dispersion) seamlessly fading into MapLibre 3D Earth without page reload. |
| **Night & Day Sky Engine** | Sweeping atmospheric transition between Night Cosmos and sunlit Day Sky | Synchronized panoramic twilight shader sweep across stars, solar bloom, volumetric multi-lobe clouds, and MapLibre globe lighting. |
| **3D Spatial Globe** | Interactive Earth explorer with campus beacons and fly-to navigation | `MapLibre GL JS` v5 `globe` projection, Esri World Imagery satellite tiles, great-circle arcs anchored dynamically to user's campus, and responsive bottom-sheet camera framing on mobile. |
| **Global Student Lounge** | Live cross-campus student chat room | Persistent 500-message rolling buffer in Neon PostgreSQL, 5-second polling sync, author edit/delete controls, and clickable campus origin pills that fly the globe straight to that speaker's university. |
| **Live Campus Pinning** | Any unlisted university joins the globe in seconds | OpenStreetMap Nominatim lookup during registration automatically geocodes city, country, and coordinates (`lat`, `lng`) into Neon so new campuses appear immediately on Earth. |
| **Full Author Control** | Safe content creation, editing, and deletion | Signed-in authors can edit or delete their own dispatches, cross-campus comments, and Global Lounge messages (`PATCH`/`DELETE` protected with HTTP-only JWT verification). |

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client ["Next.js 16 Client (iOS Liquid Glass UI)"]
        Hero["OrbitalIntro + SkyBackdrop + HeadlineParticles"]
        Globe["GlobeExplorer (MapLibre v5 Globe + Great-Circle Arcs)"]
        Drawers["CampusDirectorySidebar + CampusDrawer + GlobalChatDrawer"]
        Modal["ArticleDetailModal + AI Language Agent Sidebar"]
    end

    subgraph API ["Next.js App Router API Layer"]
        AuthAPI["/api/auth/* (JWT + bcryptjs)"]
        DataAPI["/api/campuses, /api/posts, /api/chat"]
        AIAPI["/api/posts/[id]/hack-language, /api/campuses/[id]/brief, /api/ai/vision-decode"]
    end

    subgraph External ["Persistence & Intelligence"]
        Neon[("Neon PostgreSQL + Prisma 7")]
        Gemini["Google Gemini API (@google/genai)"]
        OSM["OpenStreetMap Nominatim Geocoder"]
    end

    Client --> AuthAPI & DataAPI & AIAPI
    AuthAPI & DataAPI --> Neon
    AIAPI -->|"1. Cache Lookup"| Neon
    AIAPI -->|"2. On Cache Miss"| Gemini
    Gemini -->|"3. Persist Structured JSON"| Neon
    DataAPI -->|"University Lookup"| OSM
```

---

## Google Gemini API Integrations

NusaLoka integrates **3 dedicated, schema-enforced Google Gemini API capabilities** using `@google/genai` (`gemini-3.5-flash-lite` with automatic model fallback across `gemini-3.5-flash` and `gemini-flash-latest`), backed by **Neon-first caching** so repeated reads are instantaneous and zero tokens are wasted:

| # | Integration & Endpoint | Purpose & User Flow | Persistence & Resilience |
| :---: | :--- | :--- | :--- |
| **1** | **AI Language & Slang Agent**<br>`POST /api/posts/[id]/hack-language` | Translates any story into **8 languages** (`EN`, `ID`, `JP`, `DE`, `KR`, `AR`, `PT`, `ES`), produces a concise 2-sentence TL;DR, and decodes local campus slang & cultural nuances. | Cached per `(postId, targetLang)` in `PostAiCache`. Invalidated automatically if the author edits story text. |
| **2** | **Campus Cultural Brief**<br>`POST /api/campuses/[id]/brief` | Synthesizes a campus's recent student dispatches into an orientation headline, cultural summary, top themes, and practical exchange survival tips. | Cached per campus (`aiBriefJson`) keyed against `aiBriefPostCount`. |
| **3** | **Multimodal Campus Vision**<br>`POST /api/ai/vision-decode` | Analyzes uploaded photos (campus event posters, dining hall menus, noticeboards) and drafts a ready-to-publish student story in the composer. | Compressed client-side JPEG uploaded securely and decoded via Gemini multimodal vision prompt. |

---

## Global Campus Network

NusaLoka ships pre-seeded with **16 universities across 11 countries**, multilingual student dispatches, cross-campus discussions, pre-warmed AI cultural lenses, and Global Student Lounge messages — plus infinite dynamic expansion via live OpenStreetMap geocoding:

| Region | Pre-Seeded Universities | Focus |
| :--- | :--- | :--- |
| **Indonesia (5 Hubs)** | **Universitas Nusa Putra (Host · Sukabumi)**, ITB (Bandung), UI (Depok), UGM (Yogyakarta), ITS (Surabaya) | Cross-border AI, digital law, maritime robotics, and local Sundanese/Javanese campus culture |
| **Asia-Pacific (4 Hubs)** | NUS (Singapore), The University of Tokyo (Japan), Seoul National University (South Korea), University of Melbourne (Australia) | UTown research, Hongo robotics circles, Seoul study culture, Asia-Pacific exchange |
| **Europe (3 Hubs)** | Technical University of Munich (Germany), ETH Zurich (Switzerland), University of Oxford (United Kingdom) | EU tech policy, spatial systems, constitutional AI law, Bavarian & Alpine student life |
| **Americas & MENA (4 Hubs)** | MIT (United States), Stanford University (United States), University of São Paulo (Brazil), Cairo University (Egypt) | Distributed systems, human-centered AI design, civic open data, multilingual student forums |

---

## Project Structure

```text
├── app/
│   ├── api/
│   │   ├── ai/vision-decode/        # Gemini Multimodal Campus Photo Vision
│   │   ├── auth/                    # JWT Login, Registration + OSM Geocoding, Session
│   │   ├── campuses/                # Campus List, OSM Lookup, Cultural Brief AI
│   │   ├── chat/                    # Global Student Lounge (500-msg rolling window + CRUD)
│   │   ├── health/                  # Production DB & Gemini Readiness Probe
│   │   └── posts/                   # Stories, Likes, Comments CRUD, Gemini Language Hack
│   ├── icon.svg                     # Custom NusaLoka Orbital Beacon SVG Favicon
│   ├── globals.css                  # Adaptive Liquid Glass System & Typography Tokens
│   └── layout.tsx                   # Fonts, Dark Theme Root, OpenGraph Metadata
├── components/
│   ├── GlobeExplorer.tsx            # MapLibre GL v5 3D Earth, Arcs, Mobile Camera Controller
│   ├── SkyBackdrop.tsx              # Rotating Cosmos & Panoramic Night/Day Sky Canvas
│   ├── HeadlineParticles.tsx        # Cursor-Radius Glass-Shard Wordmark Dispersion
│   ├── OrbitalIntro.tsx             # Hero Orbital Landing Experience
│   ├── FloatingTopBar.tsx           # Adaptive 1-Row Desktop / 2-Tier Mobile Control Bar
│   ├── CampusDirectorySidebar.tsx   # Searchable University Directory + Wide Earth Reset
│   ├── CampusDrawer.tsx             # Campus Stories Feed + Bottom-Sheet Mobile View
│   ├── GlobalChatDrawer.tsx         # Live Cross-Campus Lounge with Clickable Campus Badges
│   ├── ArticleDetailModal.tsx       # Story Reader, Author Edit/Delete & AI Agent Sidebar
│   ├── WritePostModal.tsx           # Multilingual Story Composer + Vision Photo Draft
│   └── AuthModal.tsx                # Sign In, Quick Demo Switcher & Live Campus Registration
├── lib/
│   ├── auth.ts                      # HTTP-only JWT Session & Password Verification
│   ├── gemini.ts                    # @google/genai Client, Structured Schemas & Fallback
│   ├── prisma.ts                    # Prisma 7 + @prisma/adapter-pg Neon Connection
│   └── serializers.ts               # Safe Public Post/Comment/Campus Serializers
└── prisma/
    ├── schema.prisma                # Campus, User, Post, PostAiCache, Comment, PostLike, GlobalMessage
    └── seed.ts                      # 16 Campuses, Multilingual Posts, AI Caches & Chat Seed
```

---

## Local Development

### Prerequisites
- Node.js 20+
- A **Neon PostgreSQL** database URL
- A **Google Gemini API** key from Google AI Studio

### Setup Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables** in `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@host/neondb?sslmode=require"
   GEMINI_API_KEY="your-gemini-api-key"
   JWT_SECRET="your-secure-random-secret"
   ```

3. **Push Prisma schema & seed the 16-campus dataset**
   ```bash
   npx prisma db push
   npm run db:seed
   ```

4. **Run locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) and inspect `/api/health` to verify PostgreSQL and Gemini configuration.

---

<div align="center">

**Built with care by [Wardan Nugraha Ahmad](https://wardannugraha.web.id)**  
Universitas Nusa Putra &nbsp;&middot;&nbsp; [nusaloka.wardannugraha.web.id](https://nusaloka.wardannugraha.web.id)

</div>
