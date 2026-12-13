import "dotenv/config";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";

interface SeedPostSpec {
  key: string;
  campus: string;
  author: string;
  category: "Tech" | "Law" | "Culture" | "Campus Life";
  originalLang: string;
  title: string;
  content: string;
  aiCache?: {
    targetLang: string;
    translatedTitle: string;
    translatedBody: string;
    tldrSummary: string;
    culturalNotes: Array<{ term: string; meaning: string }>;
  };
}

async function main() {
  console.log("Seeding NusaLoka expanded 16-campus dataset...");

  await prisma.globalMessage.deleteMany();
  await prisma.postLike.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.postAiCache.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();
  await prisma.campus.deleteMany();

  const campusesData = [
    // Indonesia Campuses (5)
    {
      name: "Universitas Nusa Putra",
      shortName: "NPU",
      city: "Sukabumi",
      country: "Indonesia",
      countryCode: "ID",
      lat: -6.9061,
      lng: 106.8726,
      accentColor: "#c9186e",
      isHost: true,
      aiBriefPostCount: 3,
      aiBriefJson: {
        vibeHeadline:
          "Warm Sundanese hospitality meets fast-growing global tech & law community",
        summary:
          "Students at Universitas Nusa Putra blend hands-on engineering, AI research, and international law seminars with tight-knit campus life in Cisaat, Sukabumi. International peers quickly connect through ISA meetups and collaborative coding sprints.",
        topThemes: [
          "AI & Cross-Border Tech",
          "International Student Community",
          "Indonesian Campus Culture",
        ],
        exchangeTips: [
          "Try local Sundanese dishes along Jalan Raya Cibolang with classmates.",
          "Learn common Indonesian campus terms like SKS (credit units) and Kost (student housing).",
          "Join International Student Association (ISA) hangouts to meet peers from 20+ countries.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "Institut Teknologi Bandung",
      shortName: "ITB",
      city: "Bandung",
      country: "Indonesia",
      countryCode: "ID",
      lat: -6.89,
      lng: 107.61,
      accentColor: "#3b82f6",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Historic Ganesha heritage infused with deep engineering & design culture",
        summary:
          "ITB students spend late afternoons around Taman Sari and Salman Mosque spaces debating robotics, urban architecture, and startup prototypes in cool Bandung air.",
        topThemes: ["Deep Tech & Robotics", "Design Thinking", "Bandung Cafe Culture"],
        exchangeTips: [
          "Bring a light jacket—Bandung evenings get surprisingly breezy.",
          "Explore student engineering showcases around Labtek buildings.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "Universitas Indonesia",
      shortName: "UI",
      city: "Depok",
      country: "Indonesia",
      countryCode: "ID",
      lat: -6.3605,
      lng: 106.8261,
      accentColor: "#f59e0b",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Green lakeside campus bridging public policy, law, and digital innovation",
        summary:
          "Known for its signature Bikun yellow campus shuttles and Crystal of Knowledge library, UI connects legal scholars, computer scientists, and global policy students.",
        topThemes: ["Digital Law & Policy", "Campus Transit (Bikun)", "Open Research"],
        exchangeTips: [
          "Use the yellow Bikun campus bus to hop effortlessly between faculties.",
          "Study on the lakeside terrace of Perpustakaan Pusat (Central Library).",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "Universitas Gadjah Mada",
      shortName: "UGM",
      city: "Yogyakarta",
      country: "Indonesia",
      countryCode: "ID",
      lat: -7.7828,
      lng: 110.3608,
      accentColor: "#10b981",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Javanese cultural warmth paired with grassroots student research",
        summary:
          "Around Bulaksumur, UGM students pair community fieldwork (KKN) with open-source tech and midnight angkringan discussions.",
        topThemes: ["Community Innovation", "Cultural Heritage", "Legal Studies"],
        exchangeTips: [
          "Cycle through Bulaksumur avenues early in the morning.",
          "Join an angkringan evening chat to pick up casual Javanese phrases.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "Institut Teknologi Sepuluh Nopember",
      shortName: "ITS",
      city: "Surabaya",
      country: "Indonesia",
      countryCode: "ID",
      lat: -7.2757,
      lng: 112.7902,
      accentColor: "#06b6d4",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Maritime robotics powerhouse with vibrant East Javanese energy",
        summary:
          "At Sukolilo Campus in Surabaya, ITS teams build autonomous maritime vessels, solar vehicles, and resilient cloud systems.",
        topThemes: ["Marine & Autonomous Tech", "Robotics Teams", "Student Makers"],
        exchangeTips: [
          "Visit the Robotics Center to see competition teams preparing prototypes.",
          "Try spicy East Javanese dishes near Gebang student street.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    // Global Campuses (11)
    {
      name: "National University of Singapore",
      shortName: "NUS",
      city: "Singapore",
      country: "Singapore",
      countryCode: "SG",
      lat: 1.2907,
      lng: 103.7727,
      accentColor: "#38bdf8",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Hyper-connected Southeast Asian research hub running 24/7 at UTown",
        summary:
          "At Kent Ridge and University Town, students collaborate across AI, fintech, and Asian legal studies in seamless multilingual English environments.",
        topThemes: ["AI & Fintech", "UTown Night Study", "ASEAN Exchange"],
        exchangeTips: [
          "Grab supper at UTown Flavours after late lab sessions.",
          "Hop on internal shuttle buses ISB-A1/A2 across hilly Kent Ridge.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "The University of Tokyo",
      shortName: "UTokyo",
      city: "Tokyo",
      country: "Japan",
      countryCode: "JP",
      lat: 35.708,
      lng: 139.7573,
      accentColor: "#8b5cf6",
      isHost: false,
      aiBriefPostCount: 3,
      aiBriefJson: {
        vibeHeadline:
          "Historic ginkgo avenues powered by late-night research labs",
        summary:
          "At Hongo Campus, students balance intense technical labs and legal seminars with student circles and Central Cafeteria lunches.",
        topThemes: ["Robotics & AI Agents", "Student Circles", "Campus Dining"],
        exchangeTips: [
          "Join a campus 'Circle' early—it is the best way to build local friendships.",
          "Try Chuo Shokudo (Central Cafeteria) beneath Yasuda Auditorium.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "Technical University of Munich",
      shortName: "TUM",
      city: "Munich",
      country: "Germany",
      countryCode: "DE",
      lat: 48.1481,
      lng: 11.5681,
      accentColor: "#3b82f6",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Bavarian engineering excellence anchored by Mensa lunches and tech law debates",
        summary:
          "TUM mixes high-rigor computer science and AI ethics seminars in English and German across Stammgelände and Garching.",
        topThemes: ["Applied AI & Robotics", "EU Tech Law", "Mensa Culture"],
        exchangeTips: [
          "Ask your Fachschaft (student council) for Altklausuren study archives.",
          "Take the U6 subway out to Garching Forschungszentrum for tech labs.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "ETH Zurich",
      shortName: "ETH",
      city: "Zurich",
      country: "Switzerland",
      countryCode: "CH",
      lat: 47.3764,
      lng: 8.5481,
      accentColor: "#6366f1",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Alpine precision meets world-leading systems engineering and open science",
        summary:
          "High above Zurich's old town on the Polyterrasse, ETH students debate spatial computing, Swiss data governance, and multilingual collaboration.",
        topThemes: ["Spatial Systems", "Alpine Campus Life", "Open Research"],
        exchangeTips: [
          "Ride the iconic Polybahn funicular up from Central square.",
          "Watch sunset over Lake Zurich from the Polyterrasse.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "Massachusetts Institute of Technology",
      shortName: "MIT",
      city: "Cambridge",
      country: "United States",
      countryCode: "US",
      lat: 42.3601,
      lng: -71.0942,
      accentColor: "#22d3ee",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Nonstop builder energy spanning Infinite Corridor to Stata Center",
        summary:
          "MIT students live for hands-on prototyping, cross-border hack sprints, and midnight coffee breaks overlooking the Charles River.",
        topThemes: ["Spatial Computing", "Builder Sprints", "Open Source"],
        exchangeTips: [
          "Walk the Infinite Corridor indoors during chilly New England winters.",
          "Check out student maker spaces at MITers.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "Stanford University",
      shortName: "Stanford",
      city: "Stanford",
      country: "United States",
      countryCode: "US",
      lat: 37.4272,
      lng: -122.1697,
      accentColor: "#ef4444",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Sun-drenched sandstone quads fueled by human-centered AI design",
        summary:
          "Students cycle across Palm Drive between d.school design studios, AI safety discussions, and startup demo nights.",
        topThemes: ["Human-Centered AI", "Design Studios", "Tech Policy"],
        exchangeTips: [
          "Rent or borrow a bike—the campus is huge and super bike-friendly.",
          "Catch sunset from Hoover Tower or the Oval.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "University of Oxford",
      shortName: "Oxford",
      city: "Oxford",
      country: "United Kingdom",
      countryCode: "GB",
      lat: 51.755,
      lng: -1.255,
      accentColor: "#60a5fa",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Centuries-old college quads debating future AI governance and global law",
        summary:
          "Oxford pairs intimate weekly tutorials near the Radcliffe Camera with active student societies exploring comparative law and AI literacy.",
        topThemes: ["AI & Constitutional Law", "College Tutorials", "Global Societies"],
        exchangeTips: [
          "Cycle along High Street and explore hidden college gardens.",
          "Visit the Bodleian courtyard between afternoon readings.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "University of Melbourne",
      shortName: "UniMelb",
      city: "Melbourne",
      country: "Australia",
      countryCode: "AU",
      lat: -37.7979,
      lng: 144.9634,
      accentColor: "#34d399",
      isHost: false,
      aiBriefPostCount: 2,
      aiBriefJson: {
        vibeHeadline:
          "Parkville laneway coffee culture powering multicultural Asia-Pacific research",
        summary:
          "With a massive international student community from Southeast Asia and Europe, UniMelb buzzes with design labs and student media.",
        topThemes: ["Asia-Pacific Connections", "Campus Coffee", "Creative Tech"],
        exchangeTips: [
          "Explore Carlton's Lygon Street right next to Parkville campus.",
          "Join student clubs during O-Week for instant cross-cultural friends.",
        ],
      } as unknown as Prisma.InputJsonValue,
    },
    {
      name: "Seoul National University",
      shortName: "SNU",
      city: "Seoul",
      country: "South Korea",
      countryCode: "KR",
      lat: 37.46,
      lng: 126.9525,
      accentColor: "#a855f7",
      isHost: false,
    },
    {
      name: "Cairo University",
      shortName: "CairoU",
      city: "Giza",
      country: "Egypt",
      countryCode: "EG",
      lat: 30.0276,
      lng: 31.2101,
      accentColor: "#f97316",
      isHost: false,
    },
    {
      name: "University of São Paulo",
      shortName: "USP",
      city: "São Paulo",
      country: "Brazil",
      countryCode: "BR",
      lat: -23.5614,
      lng: -46.7308,
      accentColor: "#14b8a6",
      isHost: false,
    },
  ];

  const campuses: Record<string, { id: string; name: string }> = {};
  for (const c of campusesData) {
    const created = await prisma.campus.create({ data: c });
    campuses[c.shortName] = { id: created.id, name: created.name };
  }

  const demoPasswordHash = await bcrypt.hash("nusaloka2026", 10);

  const usersData = [
    {
      name: "Wardan Nugraha",
      email: "nusa@nusaloka.edu",
      nativeLanguage: "Indonesian",
      isDemo: false,
      campusId: campuses["NPU"].id,
      avatarSeed: "WN",
    },
    {
      name: "Amina Al-Farsi",
      email: "amina.isa@nusaloka.edu",
      nativeLanguage: "English",
      isDemo: true,
      campusId: campuses["NPU"].id,
      avatarSeed: "AA",
    },
    {
      name: "Raka Pratama",
      email: "raka@itb.nusaloka.edu",
      nativeLanguage: "Indonesian",
      isDemo: false,
      campusId: campuses["ITB"].id,
      avatarSeed: "RP",
    },
    {
      name: "Nadia Kusuma",
      email: "nadia@ui.nusaloka.edu",
      nativeLanguage: "Indonesian",
      isDemo: false,
      campusId: campuses["UI"].id,
      avatarSeed: "NK",
    },
    {
      name: "Bagas Mahendra",
      email: "bagas@ugm.nusaloka.edu",
      nativeLanguage: "Indonesian",
      isDemo: false,
      campusId: campuses["UGM"].id,
      avatarSeed: "BM",
    },
    {
      name: "Dimas Wibowo",
      email: "dimas@its.nusaloka.edu",
      nativeLanguage: "Indonesian",
      isDemo: false,
      campusId: campuses["ITS"].id,
      avatarSeed: "DW",
    },
    {
      name: "Wei Ming Tan",
      email: "weiming@nus.nusaloka.edu",
      nativeLanguage: "English",
      isDemo: false,
      campusId: campuses["NUS"].id,
      avatarSeed: "WT",
    },
    {
      name: "Haruto Sato",
      email: "tokyo@nusaloka.edu",
      nativeLanguage: "Japanese",
      isDemo: true,
      campusId: campuses["UTokyo"].id,
      avatarSeed: "HS",
    },
    {
      name: "Lukas Weber",
      email: "munich@nusaloka.edu",
      nativeLanguage: "German",
      isDemo: true,
      campusId: campuses["TUM"].id,
      avatarSeed: "LW",
    },
    {
      name: "Elena Meier",
      email: "elena@eth.nusaloka.edu",
      nativeLanguage: "English",
      isDemo: false,
      campusId: campuses["ETH"].id,
      avatarSeed: "EM",
    },
    {
      name: "Maya Lin",
      email: "maya@mit.nusaloka.edu",
      nativeLanguage: "English",
      isDemo: false,
      campusId: campuses["MIT"].id,
      avatarSeed: "ML",
    },
    {
      name: "Liam Patel",
      email: "liam@stanford.nusaloka.edu",
      nativeLanguage: "English",
      isDemo: false,
      campusId: campuses["Stanford"].id,
      avatarSeed: "LP",
    },
    {
      name: "Oliver Bennett",
      email: "oliver@oxford.nusaloka.edu",
      nativeLanguage: "English",
      isDemo: false,
      campusId: campuses["Oxford"].id,
      avatarSeed: "OB",
    },
    {
      name: "Chloe Nguyen",
      email: "chloe@unimelb.nusaloka.edu",
      nativeLanguage: "English",
      isDemo: false,
      campusId: campuses["UniMelb"].id,
      avatarSeed: "CN",
    },
    {
      name: "Jisoo Park",
      email: "jisoo@snu.nusaloka.edu",
      nativeLanguage: "Korean",
      isDemo: false,
      campusId: campuses["SNU"].id,
      avatarSeed: "JP",
    },
    {
      name: "Youssef Hassan",
      email: "youssef@cairo.nusaloka.edu",
      nativeLanguage: "Arabic",
      isDemo: false,
      campusId: campuses["CairoU"].id,
      avatarSeed: "YH",
    },
    {
      name: "Camila Ferreira",
      email: "camila@usp.nusaloka.edu",
      nativeLanguage: "Portuguese",
      isDemo: false,
      campusId: campuses["USP"].id,
      avatarSeed: "CF",
    },
  ];

  const users: Record<string, { id: string; name: string }> = {};
  for (const u of usersData) {
    const created = await prisma.user.create({
      data: { ...u, passwordHash: demoPasswordHash },
    });
    users[u.email] = { id: created.id, name: created.name };
  }

  const postsSpec: SeedPostSpec[] = [
    // NPU (3 posts — p1 intentionally uncached for live Gemini test, p2 & p3 cached)
    {
      key: "npu-1",
      campus: "NPU",
      author: "nusa@nusaloka.edu",
      category: "Campus Life",
      originalLang: "Indonesian",
      title: "Tips Survive Hack Day & Nugas SKS di Cibolang Buat Anak Rantau",
      content:
        "Halo teman-teman lintas kampus! Buat mahasiswa internasional atau anak rantau yang baru masuk Nusa Putra di Sukabumi, suasana sejuk Cisaat itu enak banget buat ngoding. Tapi jangan kaget kalau pas lagi kejar deadline SKS atau ikut event bareng ISA, anak kost langsung kumpul di warkop dekat kampus sambil nyari wifi kenceng. Ada yang lagi ngerjain proyek AI minggu ini?",
    },
    {
      key: "npu-2",
      campus: "NPU",
      author: "nusa@nusaloka.edu",
      category: "Tech",
      originalLang: "Indonesian",
      title: "Membangun AI Lintas Bahasa Saat Kolaborasi Mahasiswa Global",
      content:
        "Kemarin tim kami diskusi soal bagaimana mahasiswa teknik di Indonesia dan luar negeri sering salah paham bukan karena kurang jago coding, melainkan karena istilah kampus dan gaya komunikasi yang berbeda. Dengan cache database dan AI penerjemah budaya, kolaborasi lintas negara jadi jauh lebih cepat!",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "Building Cross-Language AI for Global Student Collaboration",
        translatedBody:
          "Yesterday our team discussed how engineering students in Indonesia and abroad often misunderstand each other not due to coding skills, but because of different campus jargon and communication styles. With database caching and cultural AI translation, cross-border collaboration moves much faster!",
        tldrSummary:
          "Engineering teams across borders mostly hit cultural and campus-jargon friction rather than technical barriers. Pairing cached AI decoding with natural translation unlocks smooth teamwork.",
        culturalNotes: [
          {
            term: "Jago coding",
            meaning:
              "Casual Indonesian slang meaning 'highly skilled at programming'.",
          },
          {
            term: "Lintas kampus",
            meaning: "Cross-university collaboration among different campuses.",
          },
        ],
      },
    },
    {
      key: "npu-3",
      campus: "NPU",
      author: "amina.isa@nusaloka.edu",
      category: "Law",
      originalLang: "English",
      title: "Cross-Border Data Ethics for Student AI Startups",
      content:
        "In our International Law seminar at Universitas Nusa Putra today, we compared GDPR and Indonesia's PDP Law for student-built communication apps. Even early prototypes should practice explicit consent and minimal data retention from day one.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Etika Data Lintas Negara untuk Startup AI Mahasiswa",
        translatedBody:
          "Di seminar Hukum Internasional Universitas Nusa Putra hari ini, kami membandingkan GDPR dan UU PDP Indonesia untuk aplikasi komunikasi buatan mahasiswa. Bahkan sejak tahap prototipe, persetujuan pengguna dan penyimpanan data minimal harus diterapkan dari hari pertama.",
        tldrSummary:
          "Seminar hukum di Nusa Putra membandingkan GDPR dan UU PDP Indonesia untuk proyek AI mahasiswa. Prinsip privasi dan penyimpanan data minimal wajib diterapkan sejak tahap prototipe.",
        culturalNotes: [
          {
            term: "UU PDP (PDP Law)",
            meaning:
              "Undang-Undang Perlindungan Data Pribadi — Indonesia's Personal Data Protection Act.",
          },
          {
            term: "ISA Seminar",
            meaning:
              "Academic discussion hosted within the International Student Association community.",
          },
        ],
      },
    },

    // ITB (2 posts)
    {
      key: "itb-1",
      campus: "ITB",
      author: "raka@itb.nusaloka.edu",
      category: "Tech",
      originalLang: "Indonesian",
      title: "Eksperimen Smart IoT & Cuaca Sejuk di Labtek Ganesha Bandung",
      content:
        "Minggu ini anak-anak elektro di ITB lagi sibuk ngetes sensor mikroklimat di sekitar Jalan Ganesha. Serunya kuliah di Bandung tuh habis lab sore bisa langsung ngopi bareng anak desain sambil bahas integrasi WebGL dan data real-time!",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "Smart IoT Experiments & Cool Breezes at Ganesha Tech Labs",
        translatedBody:
          "This week electrical engineering students at ITB are testing microclimate sensors around Jalan Ganesha. The best part about studying in Bandung is grabbing coffee with design students right after afternoon lab to brainstorm WebGL and real-time data!",
        tldrSummary:
          "ITB engineering students are testing microclimate IoT sensors around Jalan Ganesha in Bandung and collaborating with design peers on real-time WebGL interfaces.",
        culturalNotes: [
          {
            term: "Labtek",
            meaning:
              "Short for 'Laboratorium Teknik' — ITB's main engineering laboratory complexes.",
          },
          {
            term: "Ganesha",
            meaning:
              "Refers to Jalan Ganesha, the iconic tree-lined street where ITB's main campus sits.",
          },
        ],
      },
    },
    {
      key: "itb-2",
      campus: "ITB",
      author: "raka@itb.nusaloka.edu",
      category: "Culture",
      originalLang: "English",
      title: "Why Indonesian Tech Students Love Sundanese Coffee Spots",
      content:
        "From Sukabumi to Bandung, Sundanese student communities turn cozy roadside coffee stalls into impromptu brainstorming studios. Drop by if you visit West Java for an exchange semester!",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Kenapa Mahasiswa Teknologi Suka Kedai Kopi Sunda untuk Diskusi",
        translatedBody:
          "Dari Sukabumi hingga Bandung, komunitas mahasiswa di Jawa Barat menjadikan kedai kopi santai sebagai studio brainstorming dadakan. Mampirlah kalau kamu ikut pertukaran pelajar ke Jawa Barat!",
        tldrSummary:
          "Mahasiswa teknologi di Jawa Barat sering memanfaatkan kedai kopi santai di Bandung dan Sukabumi sebagai tempat diskusi dan ngoding bersama.",
        culturalNotes: [
          {
            term: "Sundanese hospitality",
            meaning:
              "Warm, welcoming West Javanese culture famous for coffee spots and casual friendliness.",
          },
        ],
      },
    },

    // UI (2 posts)
    {
      key: "ui-1",
      campus: "UI",
      author: "nadia@ui.nusaloka.edu",
      category: "Law",
      originalLang: "Indonesian",
      title: "Diskusi Regulasi AI Generatif & Hak Cipta Akademik di Depok",
      content:
        "Tadi di Fakultas Hukum UI kami bahas batas penggunaan AI dalam riset mahasiswa dan atribusi sumber terbuka. Banyak teman dari luar negeri ikut kasih perspektif soal kebijakan kampus mereka masing-masing.",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "Debating Generative AI Governance & Academic Copyright in Depok",
        translatedBody:
          "At UI Faculty of Law today, we discussed boundaries for AI in student research and open-source attribution. Many international peers chimed in with perspectives from their own universities.",
        tldrSummary:
          "UI law students hosted a cross-cultural seminar on generative AI academic guidelines and open-source attribution policies.",
        culturalNotes: [
          {
            term: "FH UI",
            meaning: "Fakultas Hukum Universitas Indonesia (UI Faculty of Law).",
          },
        ],
      },
    },
    {
      key: "ui-2",
      campus: "UI",
      author: "nadia@ui.nusaloka.edu",
      category: "Campus Life",
      originalLang: "English",
      title: "Surviving Morning Commutes on the Yellow Bikun Campus Bus",
      content:
        "Pro tip for exchange students arriving at UI Depok: learn the red vs. blue route signs on the free Bikun shuttle bus—it saves a 25-minute walk in tropical humidity!",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Tips Naik Bus Kuning Bikun UI di Pagi Hari Buat Mahasiswa Baru",
        translatedBody:
          "Tips buat mahasiswa pertukaran pelajar di UI Depok: hafalkan rute jalur merah dan biru bus gratis Bikun supaya nggak perlu jalan kaki 25 menit di tengah panas tropis!",
        tldrSummary:
          "Mengenal rute merah dan biru bus kampus gratis Bikun sangat membantu mahasiswa baru berpindah antar-fakultas di UI Depok.",
        culturalNotes: [
          {
            term: "Bikun (Bis Kuning)",
            meaning:
              "UI's iconic free yellow shuttle buses looping around the sprawling forested Depok campus.",
          },
        ],
      },
    },

    // UGM (2 posts)
    {
      key: "ugm-1",
      campus: "UGM",
      author: "bagas@ugm.nusaloka.edu",
      category: "Culture",
      originalLang: "Indonesian",
      title: "Belajar Bahasa & Budaya Lokal Lewat Program KKN Mahasiswa",
      content:
        "Di Jogja, hampir semua mahasiswa pasti ngerasain serunya program pengabdian masyarakat atau KKN. Buat mahasiswa asing di UGM, ini cara paling cepat buat akrab sama warga lokal sambil nyobain gudeg pagi-pagi!",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "Learning Local Language & Culture Through University Community Service (KKN)",
        translatedBody:
          "In Yogyakarta, nearly every student experiences the excitement of university community service (KKN). For international students at UGM, it is the fastest way to bond with locals while enjoying morning gudeg!",
        tldrSummary:
          "UGM's community fieldwork (KKN) gives local and international students an immersive way to practice Indonesian culture outside the classroom.",
        culturalNotes: [
          {
            term: "KKN (Kuliah Kerja Nyata)",
            meaning:
              "Mandatory Indonesian university community service program where students live and collaborate in rural or urban neighborhoods.",
          },
          {
            term: "Gudeg",
            meaning:
              "Yogyakarta's signature sweet jackfruit dish traditionally eaten for breakfast.",
          },
        ],
      },
    },
    {
      key: "ugm-2",
      campus: "UGM",
      author: "bagas@ugm.nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Building Lightweight Offline-First EdTech for Rural Schools",
      content:
        "Our Bulaksumur engineering team is designing compressed multilingual study cards that sync over spotty mountain Wi-Fi when students travel out for fieldwork.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Membangun Aplikasi EdTech Ringan Offline-First untuk Sekolah Daerah",
        translatedBody:
          "Tim teknik kami di Bulaksumur sedang merancang kartu belajar multibahasa terkompresi yang tetap bisa disinkronkan di sinyal internet gunung yang tidak stabil saat mahasiswa bertugas di lapangan.",
        tldrSummary:
          "Tim mahasiswa UGM merancang aplikasi edukasi multibahasa hemat bandwidth untuk membantu belajar di area sinyal terbatas.",
        culturalNotes: [
          {
            term: "Bulaksumur",
            meaning:
              "Historic district in Yogyakarta home to UGM's main campus.",
          },
        ],
      },
    },

    // ITS (2 posts)
    {
      key: "its-1",
      campus: "ITS",
      author: "dimas@its.nusaloka.edu",
      category: "Tech",
      originalLang: "Indonesian",
      title: "Persiapan Tim Robotika Otonom Bawah Air di Sukolilo",
      content:
        "Jam 10 malam di kolam uji ITS masih rame banget sama anak-anak yang kalibrasi sensor kapal otonom. Kalau kampus kalian di luar negeri lagi riset AI kelautan juga, yuk tukar paper!",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "Late-Night Autonomous Underwater Robotics Testing at Sukolilo",
        translatedBody:
          "At 10 PM around the ITS test pool, teams are still buzzing calibrating sensors for autonomous vessels. If your university abroad is researching marine AI too, let's exchange papers!",
        tldrSummary:
          "ITS maritime robotics students work late calibrating autonomous underwater sensors and invite international marine AI peers to collaborate.",
        culturalNotes: [
          {
            term: "Sukolilo",
            meaning:
              "Eastern Surabaya district housing ITS's main engineering campus.",
          },
        ],
      },
    },
    {
      key: "its-2",
      campus: "ITS",
      author: "dimas@its.nusaloka.edu",
      category: "Campus Life",
      originalLang: "English",
      title: "Midnight Coding Fuel on Surabaya's Gebang Student Street",
      content:
        "Surabaya stays warm even at midnight, so after robotics sprints we walk out to Jalan Gebang for iced tea and spicy chicken before tomorrow's 8 AM mechanics lecture.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Kuliner Malam Anak Teknik di Jalan Gebang Surabaya",
        translatedBody:
          "Surabaya tetap hangat meski tengah malam, jadi setelah sprint robotika kami jalan ke Jalan Gebang buat es teh dan ayam penyet pedas sebelum kuliah mekanika jam 8 pagi.",
        tldrSummary:
          "Mahasiswa ITS sering mencari makan malam terjangkau di sekitar Jalan Gebang setelah lembur riset robotika.",
        culturalNotes: [
          {
            term: "Jalan Gebang",
            meaning:
              "Lively student street bordering ITS famous for affordable late-night eateries.",
          },
        ],
      },
    },

    // NUS Singapore (2 English posts)
    {
      key: "nus-1",
      campus: "NUS",
      author: "weiming@nus.nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Late-Night Distributed Systems & Coffee Runs at NUS UTown",
      content:
        "Shoutout to Indonesian and ASEAN peers testing low-latency Singapore servers tonight! UTown study clusters are packed for finals, and everyone keeps a bottle of kopi peng beside their laptop.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Belajar Sistem Terdistribusi Tengah Malam & Kopi Peng di NUS UTown",
        translatedBody:
          "Salam buat teman-teman Indonesia dan ASEAN yang lagi uji server latensi rendah Singapura malam ini! Ruang belajar UTown penuh jelang ujian akhir, dan semua sedia segelas kopi peng di samping laptop.",
        tldrSummary:
          "Mahasiswa NUS di University Town memuji performa server latensi rendah Singapura sambil lembur persiapan ujian bersama kopi lokal.",
        culturalNotes: [
          {
            term: "Kopi Peng",
            meaning:
              "Classic Singaporean/Kopitiam iced coffee with sweetened condensed milk.",
          },
          {
            term: "UTown",
            meaning:
              "NUS University Town—a 24/7 residential and study hub.",
          },
        ],
      },
    },
    {
      key: "nus-2",
      campus: "NUS",
      author: "weiming@nus.nusaloka.edu",
      category: "Culture",
      originalLang: "English",
      title: "Decoding Singlish Campus Phrases for Exchange Freshers",
      content:
        "Don't panic if someone asks 'Can chope this seat anot?' at the Techno Edge canteen—just leave a tissue packet on the table and you're officially fluent in NUS campus etiquette!",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Memahami Istilah Singlish Kampus Buat Mahasiswa Pertukaran di NUS",
        translatedBody:
          "Jangan panik kalau ada yang tanya 'Can chope this seat anot?' di kantin Techno Edge—cukup taruh sebungkus tisu di meja dan kamu resmi paham etiket kampus NUS!",
        tldrSummary:
          "Mengenal budaya unik 'chope' (memesan kursi kantin dengan bungkus tisu) membantu mahasiswa baru cepat berbaur di Singapura.",
        culturalNotes: [
          {
            term: "Chope",
            meaning:
              "Singaporean slang meaning 'to reserve' a table, famously done by placing a tissue pack on an empty canteen chair.",
          },
        ],
      },
    },

    // UTokyo (3 posts: 2 English + 1 Japanese uncached for live AI demo!)
    {
      key: "utokyo-1",
      campus: "UTokyo",
      author: "tokyo@nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Building Multilingual Campus Guide Agents at Hongo Lab",
      content:
        "Today at the UTokyo Faculty of Engineering seminar, we tested how AI agents switch cleanly between polite Japanese keigo and casual international English for visiting exchange students.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Membangun Agen AI Pemandu Kampus Multibahasa di Lab Hongo",
        translatedBody:
          "Hari ini di seminar Fakultas Teknik UTokyo, kami menguji bagaimana agen AI berpindah mulus antara bahasa Jepang sopan (keigo) dan bahasa Inggris santai untuk mahasiswa pertukaran.",
        tldrSummary:
          "Lab Teknik UTokyo menguji agen pemandu kampus AI yang mampu menyesuaikan tingkat kesopanan bahasa Jepang dan Inggris untuk mahasiswa internasional.",
        culturalNotes: [
          {
            term: "Keigo (敬語)",
            meaning:
              "Honorific/polite Japanese register used with professors or newcomers.",
          },
        ],
      },
    },
    {
      key: "utokyo-2",
      campus: "UTokyo",
      author: "tokyo@nusaloka.edu",
      category: "Campus Life",
      originalLang: "English",
      title: "Autumn Ginkgo Walks & Central Cafeteria Bowls at Hongo",
      content:
        "Walking past Akamon Gate in December is surreal—golden ginkgo leaves everywhere before heading downstairs to Chuo Shokudo for a 450-yen curry bowl between lectures.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Jalan Kaki di Bawah Pohon Ginkgo & Makan Siang Hemat di Chuo Shokudo",
        translatedBody:
          "Melewati Gerbang Akamon di bulan Desember terasa magis—daun ginkgo keemasan di mana-mana sebelum turun ke kantin Chuo Shokudo untuk semangkuk kari seharga 450 yen di sela kuliah.",
        tldrSummary:
          "Gerbang Akamon dan kantin bawah tanah Chuo Shokudo menjadi tempat favorit mahasiswa UTokyo menikmati suasana kampus dengan harga terjangkau.",
        culturalNotes: [
          {
            term: "Akamon (Red Gate)",
            meaning:
              "Historic Edo-period crimson gate and famous landmark of UTokyo Hongo Campus.",
          },
        ],
      },
    },
    {
      key: "utokyo-3",
      campus: "UTokyo",
      author: "tokyo@nusaloka.edu",
      category: "Culture",
      originalLang: "Japanese",
      title: "本郷キャンパスでサークルとバイトを両立するコツ",
      content:
        "新入生や留学生の皆さんへ！東大の本郷キャンパス周辺では、授業の空きコマに中央食堂でランチを食べてから、夕方にプログラミングのサークル活動と塾のバイトを掛け持ちする人が多いです。最初は『ゼミ』や『履修登録』の仕組みが難しく感じるかもしれませんが、先輩に気軽に相談してみてください！",
    },

    // TUM Munich (2 posts: 1 English cached + 1 German cached)
    {
      key: "tum-1",
      campus: "TUM",
      author: "munich@nusaloka.edu",
      category: "Campus Life",
      originalLang: "English",
      title: "Mensa Arcisstraße & How German Student Councils Help You Survive",
      content:
        "Just landed in Munich for a semester? Visit your department's Fachschaft right away—German student councils share past exam archives (Altklausuren) and invite you to evening meetups near Königsplatz.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Kantin Mensa & Cara Dewan Mahasiswa Jerman Membantu Mahasiswa Baru",
        translatedBody:
          "Baru tiba di Munich untuk satu semester? Segera kunjungi Fachschaft jurusanmu—dewan mahasiswa di Jerman membagikan arsip soal ujian lama (Altklausuren) serta mengadakan kumpul malam dekat Königsplatz.",
        tldrSummary:
          "Menghubungi Fachschaft jurusan adalah kunci sukses mahasiswa internasional di TUM untuk mendapatkan arsip latihan ujian dan teman baru.",
        culturalNotes: [
          {
            term: "Fachschaft & Altklausuren",
            meaning:
              "Student-led department committee that maintains helpful past exam study pools.",
          },
          {
            term: "Mensa",
            meaning: "Subsidized German university cafeteria.",
          },
        ],
      },
    },
    {
      key: "tum-2",
      campus: "TUM",
      author: "munich@nusaloka.edu",
      category: "Law",
      originalLang: "German",
      title: "EU AI Act vs. Open Student Research: Wo stehen Hackathons?",
      content:
        "In unserem Technikrecht-Seminar heute haben wir diskutiert, wie der EU AI Act studentische Open-Source-Projekte behandelt. Forschungs- und Bildungsprototypen genießen oft Ausnahmen, solange sie transparent dokumentiert sind.",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "EU AI Act vs. Open Student Research: Where Do Hackathons Stand?",
        translatedBody:
          "In our Tech Law seminar today, we discussed how the EU AI Act treats student open-source projects. Research and educational prototypes often enjoy exemptions as long as they are transparently documented.",
        tldrSummary:
          "A TUM law seminar explored EU AI Act provisions, noting that transparent educational and research prototypes largely remain protected.",
        culturalNotes: [
          {
            term: "Technikrecht",
            meaning:
              "Technology & digital law studies covering European AI and privacy regulation.",
          },
        ],
      },
    },

    // ETH Zurich (2 English posts)
    {
      key: "eth-1",
      campus: "ETH",
      author: "elena@eth.nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Rendering Smooth WebGL Globes & Spatial Interfaces in Browser",
      content:
        "Testing adaptive MapLibre globe projections from our graphics lab at ETH Zentrum today! Keeping tile requests lightweight while animating smooth atmospheric halos makes web maps feel truly spatial.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Merender Globe WebGL Halus & Antarmuka Spasial di Browser",
        translatedBody:
          "Menguji proyeksi globe MapLibre adaptif dari lab grafis kami di ETH Zentrum hari ini! Menjaga permintaan tile tetap ringan sambil menganimasikan halo atmosfer membuat peta web terasa benar-benar spasial.",
        tldrSummary:
          "Mahasiswa grafis ETH Zurich berbagi tips menjaga performa rendering globe 3D dan efek atmosfer tetap mulus di browser.",
        culturalNotes: [
          {
            term: "ETH Zentrum",
            meaning:
              "ETH Zurich's historic hilltop main building overlooking the city and lake.",
          },
        ],
      },
    },
    {
      key: "eth-2",
      campus: "ETH",
      author: "elena@eth.nusaloka.edu",
      category: "Culture",
      originalLang: "English",
      title: "Four National Languages on One Campus: Life in Zurich",
      content:
        "At ETH you hear German, French, Italian, and international English in a single 5-minute walk across Polyterrasse—so language-hacking tools feel completely natural here.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Empat Bahasa Nasional di Satu Kampus: Kehidupan di Zurich",
        translatedBody:
          "Di ETH kamu bisa mendengar bahasa Jerman, Prancis, Italia, dan Inggris internasional hanya dalam jalan kaki 5 menit melintasi Polyterrasse—jadi alat penerjemah konteks budaya terasa sangat relevan di sini.",
        tldrSummary:
          "Lingkungan multibahasa alami di ETH Zurich menjadikan platform komunikasi lintas bahasa sangat relevan bagi mahasiswa.",
        culturalNotes: [
          {
            term: "Polyterrasse",
            meaning:
              "Panoramic terrace outside ETH Zurich's main building where students socialize.",
          },
        ],
      },
    },

    // MIT (2 English posts)
    {
      key: "mit-1",
      campus: "MIT",
      author: "maya@mit.nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Late-Night Spatial Computing Demos at Stata Center",
      content:
        "Just wrapped up a 14-hour build sprint at MIT Stata Center testing 3D map projections and WebGL shaders for cross-campus storytelling. Any student teams in Indonesia or Japan testing tonight—drop a reply!",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Demo Spatial Computing Tengah Malam di MIT Stata Center",
        translatedBody:
          "Baru saja selesai sprint bangun aplikasi 14 jam di MIT Stata Center menguji proyeksi peta 3D dan shader WebGL untuk storytelling lintas kampus. Tim mahasiswa di Indonesia atau Jepang yang lagi tes malam ini—balas di komentar!",
        tldrSummary:
          "Mahasiswa MIT baru merampungkan sprint 14 jam menguji peta 3D dan mengundang tim mahasiswa Asia berkolaborasi.",
        culturalNotes: [
          {
            term: "Stata Center",
            meaning:
              "Iconic MIT computer science and AI building known for late-night student hack sprints.",
          },
        ],
      },
    },
    {
      key: "mit-2",
      campus: "MIT",
      author: "maya@mit.nusaloka.edu",
      category: "Campus Life",
      originalLang: "English",
      title: "Navigating the Infinite Corridor Without Stepping Outside in December",
      content:
        "Pro winter hack at MIT: you can cross nearly the entire campus indoors through Building 7 to Building 10 without wearing a coat—great when carrying prototypes between labs.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Menjelajahi Infinite Corridor Tanpa Keluar Gedung di Bulan Desember",
        translatedBody:
          "Trik musim dingin di MIT: kamu bisa menyeberangi hampir seluruh kampus di dalam ruangan lewat Gedung 7 ke Gedung 10 tanpa jaket tebal—pas banget saat membawa prototipe antar-lab.",
        tldrSummary:
          "Lorong panjang tertutup Infinite Corridor memudahkan mahasiswa MIT berpindah lab saat musim dingin.",
        culturalNotes: [
          {
            term: "Infinite Corridor",
            meaning:
              "Famous 251-meter indoor hallway linking MIT's main academic buildings.",
          },
        ],
      },
    },

    // Stanford (2 English posts)
    {
      key: "stanford-1",
      campus: "Stanford",
      author: "liam@stanford.nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Designing Calm AI Interfaces That Respect Human Attention",
      content:
        "At Stanford d.school today we critiqued AI apps that shove walls of generated text in your face immediately. Putting AI inside an on-demand agent drawer keeps the core product calm and trustworthy.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Merancang Antarmuka AI Tenang yang Menghargai Fokus Pengguna",
        translatedBody:
          "Di Stanford d.school hari ini kami mengulas aplikasi AI yang langsung membanjiri layar dengan teks panjang. Menaruh AI di panel asisten on-demand membuat produk utama tetap tenang dan nyaman dipakai.",
        tldrSummary:
          "Diskusi desain di Stanford menekankan pentingnya AI yang hadir on-demand agar tidak mengganggu pengalaman membaca utama.",
        culturalNotes: [
          {
            term: "d.school",
            meaning:
              "Hasso Plattner Institute of Design at Stanford University, famous for human-centered design.",
          },
        ],
      },
    },
    {
      key: "stanford-2",
      campus: "Stanford",
      author: "liam@stanford.nusaloka.edu",
      category: "Culture",
      originalLang: "English",
      title: "Bike Traffic Circles & Sunset Ideas Around Main Quad",
      content:
        "If you visit Stanford on exchange, watch out for the campus bike roundabouts at 10:20 AM—it's rush hour between CS lectures and coffee meetups at Coupa Cafe.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Bundaran Sepeda & Obrolan Senja di Sekitar Main Quad Stanford",
        translatedBody:
          "Kalau main ke Stanford, hati-hati di bundaran sepeda kampus jam 10.20 pagi—itu jam sibuk perpindahan antara kelas ilmu komputer dan diskusi kopi di Coupa Cafe.",
        tldrSummary:
          "Sepeda menjadi moda transportasi utama mahasiswa Stanford di antara jam kuliah dan kedai kopi kampus.",
        culturalNotes: [
          {
            term: "Coupa Cafe",
            meaning:
              "Popular open-air campus cafe outside Green Library where students pitch ideas.",
          },
        ],
      },
    },

    // Oxford (2 English posts)
    {
      key: "oxford-1",
      campus: "Oxford",
      author: "oliver@oxford.nusaloka.edu",
      category: "Law",
      originalLang: "English",
      title: "AI Translation Treaties & Academic Freedom: Notes from Oxford Law",
      content:
        "Walking past the Radcliffe Camera after a comparative constitutional law tutorial—our group explored how multilingual AI tutors can expand legal literacy globally without erasing local legal traditions.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Traktat Translasi AI & Kebebasan Akademik: Catatan Hukum Oxford",
        translatedBody:
          "Berjalan melewati Radcliffe Camera setelah tutorial hukum tata negara perbandingan—kelompok kami mengeksplorasi bagaimana tutor AI multibahasa memperluas literasi hukum global tanpa menghapus tradisi hukum lokal.",
        tldrSummary:
          "Mahasiswa hukum Oxford membahas peran AI multibahasa untuk memperluas literasi hukum lintas negara sambil menjaga konteks hukum lokal.",
        culturalNotes: [
          {
            term: "Radcliffe Camera",
            meaning:
              "Iconic circular Bodleian reading room at Oxford, central hub for law students.",
          },
        ],
      },
    },
    {
      key: "oxford-2",
      campus: "Oxford",
      author: "oliver@oxford.nusaloka.edu",
      category: "Campus Life",
      originalLang: "English",
      title: "What Weekly Oxford Tutorials Actually Feel Like",
      content:
        "For anyone curious about studying in the UK: instead of giant lecture halls, tutorials mean two students and one professor debating an essay for an intense, rewarding hour.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Suasana Asli Sistem Tutorial Mingguan di Oxford",
        translatedBody:
          "Buat yang penasaran kuliah di Inggris: alih-alih ruang kuliah raksasa, sistem tutorial berarti dua mahasiswa dan satu profesor berdiskusi mendalam membahas esai selama satu jam penuh.",
        tldrSummary:
          "Sistem tutorial Oxford berfokus pada diskusi kritis kelompok kecil antara dua mahasiswa dan seorang akademisi setiap minggu.",
        culturalNotes: [
          {
            term: "Tutorial",
            meaning:
              "Signature Oxford weekly teaching session of 1–3 students debating essays with a tutor.",
          },
        ],
      },
    },

    // UniMelb (2 English posts)
    {
      key: "melb-1",
      campus: "UniMelb",
      author: "chloe@unimelb.nusaloka.edu",
      category: "Culture",
      originalLang: "English",
      title: "Flat Whites, Indonesian Societies & Asia-Pacific Student Bridges",
      content:
        "Between Parkville lectures and Lygon Street espresso bars, Indonesian and Australian students at UniMelb run weekly language-exchange tables every Thursday afternoon.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Kopi Flat White, Komunitas Mahasiswa Indonesia & Pertukaran Budaya",
        translatedBody:
          "Di sela kuliah di Parkville dan kedai espresso Lygon Street, mahasiswa Indonesia dan Australia di UniMelb mengadakan meja pertukaran bahasa setiap Kamis sore.",
        tldrSummary:
          "Mahasiswa Indonesia dan Australia di University of Melbourne rutin mengadakan pertemuan pertukaran bahasa mingguan di Parkville.",
        culturalNotes: [
          {
            term: "Flat White",
            meaning:
              "Iconic Melbourne espresso + microfoam coffee staple on campus.",
          },
        ],
      },
    },
    {
      key: "melb-2",
      campus: "UniMelb",
      author: "chloe@unimelb.nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Designing Accessible Cross-Timezone Study Rooms",
      content:
        "Because half our group project teammates are in Melbourne (+11) and Jakarta/Sukabumi (+7), async geo-pinned updates keep everyone aligned without 3 AM video calls.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Merancang Ruang Belajar Lintas Zona Waktu yang Nyaman",
        translatedBody:
          "Karena separuh tim proyek kami ada di Melbourne (+11) dan Jakarta/Sukabumi (+7), pembaruan asinkron berbasis peta menjaga semua anggota tetap sinkron tanpa rapat video jam 3 pagi.",
        tldrSummary:
          "Pembaruan berbasis lokasi secara asinkron membantu kolaborasi mahasiswa lintas zona waktu antara Australia dan Indonesia.",
        culturalNotes: [
          {
            term: "Async collaboration",
            meaning:
              "Working across time zones via structured written updates instead of constant live calls.",
          },
        ],
      },
    },

    // SNU Seoul (2 posts: 1 English + 1 Korean)
    {
      key: "snu-1",
      campus: "SNU",
      author: "jisoo@snu.nusaloka.edu",
      category: "Campus Life",
      originalLang: "English",
      title: "Climbing Gwanak Mountain Campus: Catch the Morning Shuttle!",
      content:
        "SNU's campus sits right on the slopes of Mount Gwanak—catching the campus shuttle outside Seoul National Univ. Station saves your legs before 9 AM software engineering labs.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Kuliah di Lereng Gunung Gwanak: Wajib Naik Shuttle Pagi!",
        translatedBody:
          "Kampus SNU berada tepat di lereng Gunung Gwanak—naik bus shuttle kampus di depan Stasiun SNU sangat menyelamatkan tenagamu sebelum lab rekayasa perangkat lunak jam 9 pagi.",
        tldrSummary:
          "Letak SNU yang berbukit membuat bus shuttle kampus sangat penting bagi mahasiswa sebelum kelas pagi.",
        culturalNotes: [
          {
            term: "Gwanak Campus",
            meaning: "SNU's scenic hillside main campus in southern Seoul.",
          },
        ],
      },
    },
    {
      key: "snu-2",
      campus: "SNU",
      author: "jisoo@snu.nusaloka.edu",
      category: "Tech",
      originalLang: "Korean",
      title: "공대 301동 앞 다국적 교환학생 AI 스터디 모임 후기",
      content:
        "오늘은 공대 301동 앞에서 다국적 교환학생 친구들과 밤샘 코딩 스터디를 했는데, 서로 다른 언어로 질문해도 AI 문화 번역 덕분에 바로 이해할 수 있어서 정말 신기했어요!",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "Multilingual Exchange Student AI Study Meetup at Engineering Bldg 301",
        translatedBody:
          "Today we held an all-night coding study meetup in front of Engineering Building 301 with international exchange friends—even when we asked questions in different languages, AI cultural translation helped everyone understand right away!",
        tldrSummary:
          "SNU engineering students used AI cultural translation to run a seamless multilingual night coding meetup.",
        culturalNotes: [
          {
            term: "밤샘 스터디 (Bam-saem)",
            meaning: "Classic Korean university all-night study/coding session.",
          },
        ],
      },
    },

    // Cairo University (2 posts: 1 English + 1 Arabic)
    {
      key: "cairo-1",
      campus: "CairoU",
      author: "youssef@cairo.nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Bridging Arabic & English Technical Terminology with Student AI",
      content:
        "Many engineering students here read English documentation by day and discuss ideas in Arabic by night. Context-aware AI decoding bridges both worlds naturally.",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Menjembatani Istilah Teknis Arab & Inggris dengan AI Mahasiswa",
        translatedBody:
          "Banyak mahasiswa teknik di sini membaca dokumentasi berbahasa Inggris di siang hari dan berdiskusi dengan bahasa Arab di malam hari. Dekoder AI yang paham konteks menjembatani kedua dunia tersebut secara alami.",
        tldrSummary:
          "Mahasiswa Universitas Kairo memadukan literatur teknis Inggris dengan diskusi bahasa Arab menggunakan AI sadar konteks.",
        culturalNotes: [
          {
            term: "Cairo Dome (Al-Qubba)",
            meaning:
              "Historic main dome of Cairo University, a beloved meeting landmark for students.",
          },
        ],
      },
    },
    {
      key: "cairo-2",
      campus: "CairoU",
      author: "youssef@cairo.nusaloka.edu",
      category: "Culture",
      originalLang: "Arabic",
      title: "قهوة ما بعد المحاضرات ومناقشات الذكاء الاصطناعي في جامعة القاهرة",
      content:
        "أهلاً بكل الطلاب حول العالم! بعد محاضرات هندسة البرمجيات، نجتمع دائماً قرب القبة الشهيرة لتبادل الأفكار حول ترجمة المحتوى التقني بطريقة طبيعية.",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "Post-Lecture Coffee & AI Discussions at Cairo University",
        translatedBody:
          "Hello to students around the world! After software engineering lectures, we always gather near the iconic Dome to exchange ideas on translating technical knowledge naturally.",
        tldrSummary:
          "Cairo University students meet near the historic campus dome after lectures to explore natural technical localization.",
        culturalNotes: [
          {
            term: "القبة الشهيرة (The Iconic Dome)",
            meaning:
              "Cairo University's Grand Celebration Hall dome and central campus plaza.",
          },
        ],
      },
    },

    // USP Brazil (2 posts: 1 English + 1 Portuguese)
    {
      key: "usp-1",
      campus: "USP",
      author: "camila@usp.nusaloka.edu",
      category: "Tech",
      originalLang: "English",
      title: "Connecting Latin American Open-Source Builders with Asian Campuses",
      content:
        "At IME-USP today we explored building shared open-source toolkits between Brazilian and Indonesian CS students—time zones mean someone is always awake to review a PR!",
      aiCache: {
        targetLang: "Indonesian",
        translatedTitle:
          "Menghubungkan Pengembang Open-Source Amerika Latin dengan Kampus Asia",
        translatedBody:
          "Di IME-USP hari ini kami mengeksplorasi pembuatan toolkit open-source bersama antara mahasiswa ilmu komputer Brasil dan Indonesia—perbedaan zona waktu berarti selalu ada rekan yang terjaga untuk meninjau pull request!",
        tldrSummary:
          "Mahasiswa ilmu komputer USP memandang perbedaan zona waktu Brasil–Indonesia sebagai keuntungan untuk kolaborasi open-source 24 jam.",
        culturalNotes: [
          {
            term: "IME-USP",
            meaning:
              "Institute of Mathematics and Statistics at the University of São Paulo.",
          },
        ],
      },
    },
    {
      key: "usp-2",
      campus: "USP",
      author: "camila@usp.nusaloka.edu",
      category: "Culture",
      originalLang: "Portuguese",
      title: "Café e Código na Cidade Universitária da USP",
      content:
        "Depois das aulas no Butantã, nada melhor do que tomar um pingado com pão de queijo e trocar ideias sobre tecnologia e cultura com estudantes do mundo inteiro.",
      aiCache: {
        targetLang: "English",
        translatedTitle:
          "Coffee & Code at USP's University City in São Paulo",
        translatedBody:
          "After classes in Butantã, nothing beats grabbing a pingado coffee with pão de queijo and exchanging ideas on tech and culture with students worldwide.",
        tldrSummary:
          "USP students unwind after classes in Butantã over traditional Brazilian coffee and cheese bread while connecting with global peers.",
        culturalNotes: [
          {
            term: "Pingado & Pão de Queijo",
            meaning:
              "Classic Brazilian campus snack: espresso splashed with warm milk and warm cheese bread.",
          },
        ],
      },
    },
  ];

  const createdPosts: Record<string, string> = {};

  for (const spec of postsSpec) {
    const post = await prisma.post.create({
      data: {
        title: spec.title,
        content: spec.content,
        category: spec.category,
        originalLang: spec.originalLang,
        authorId: users[spec.author].id,
        campusId: campuses[spec.campus].id,
      },
    });
    createdPosts[spec.key] = post.id;

    if (spec.aiCache) {
      await prisma.postAiCache.create({
        data: {
          postId: post.id,
          targetLang: spec.aiCache.targetLang,
          translatedTitle: spec.aiCache.translatedTitle,
          translatedBody: spec.aiCache.translatedBody,
          tldrSummary: spec.aiCache.tldrSummary,
          culturalNotes: spec.aiCache
            .culturalNotes as unknown as Prisma.InputJsonValue,
          suggestedReplies: [] as unknown as Prisma.InputJsonValue,
          modelUsed: "gemini-3.5-flash-lite",
        },
      });
    }
  }

  await prisma.comment.createMany({
    data: [
      {
        content:
          "Selamat datang di Sukabumi! Kalau butuh rekomendasi warkop tenang dekat Cisaat buat ngerjain tugas SKS, kabari aja.",
        originalLang: "Indonesian",
        postId: createdPosts["npu-1"],
        authorId: users["amina.isa@nusaloka.edu"].id,
      },
      {
        content:
          "Warkop coding sessions sound just like our late-night study sprints at Hongo Campus!",
        originalLang: "English",
        postId: createdPosts["npu-1"],
        authorId: users["tokyo@nusaloka.edu"].id,
      },
      {
        content:
          "Huge congrats from Zurich! Would love to compare WebGL globe frame pacing with your Bandung lab.",
        originalLang: "English",
        postId: createdPosts["itb-1"],
        authorId: users["elena@eth.nusaloka.edu"].id,
      },
      {
        content:
          "We ran a similar GDPR vs. PDP discussion in Munich last semester—great perspective from Nusa Putra!",
        originalLang: "English",
        postId: createdPosts["npu-3"],
        authorId: users["munich@nusaloka.edu"].id,
      },
      {
        content:
          "Tissue packet chope culture is real—every exchange student learns this in week one at NUS!",
        originalLang: "English",
        postId: createdPosts["nus-2"],
        authorId: users["chloe@unimelb.nusaloka.edu"].id,
      },
      {
        content:
          "Async updates across Melbourne and Indonesia saved our team so much sleep this semester.",
        originalLang: "English",
        postId: createdPosts["melb-2"],
        authorId: users["nusa@nusaloka.edu"].id,
      },
      {
        content:
          "Testing NusaLoka from Cambridge—Singapore database latency feels super crisp!",
        originalLang: "English",
        postId: createdPosts["mit-1"],
        authorId: users["oliver@oxford.nusaloka.edu"].id,
      },
      {
        content:
          "Love this calm on-demand AI agent pattern—keeps reading distraction-free!",
        originalLang: "English",
        postId: createdPosts["stanford-1"],
        authorId: users["weiming@nus.nusaloka.edu"].id,
      },
    ],
  });

  const allPostIds = Object.values(createdPosts);
  const userIds = Object.values(users).map((u) => u.id);
  const likePairs: Array<{ postId: string; userId: string }> = [];
  allPostIds.forEach((postId, idx) => {
    const count = 2 + (idx % 5);
    for (let i = 0; i < count; i++) {
      likePairs.push({
        postId,
        userId: userIds[(idx + i) % userIds.length],
      });
    }
  });
  await prisma.postLike.createMany({ data: likePairs, skipDuplicates: true });

  const now = Date.now();
  await prisma.globalMessage.createMany({
    data: [
      {
        authorId: users["amina.isa@nusaloka.edu"].id,
        content:
          "Welcome to the Global Student Lounge! Greetings from Universitas Nusa Putra in Sukabumi — anyone else building AI projects this weekend?",
        createdAt: new Date(now - 1000 * 60 * 42),
      },
      {
        authorId: users["tokyo@nusaloka.edu"].id,
        content:
          "Hey Amina! Checking in from Hongo Campus in Tokyo. Just finished our robotics lab sprint and grabbing late-night ramen.",
        createdAt: new Date(now - 1000 * 60 * 35),
      },
      {
        authorId: users["munich@nusaloka.edu"].id,
        content:
          "Morning from Munich! Loving the 3D globe feed — super cool seeing live campus stories from Indonesia to MIT in one place.",
        createdAt: new Date(now - 1000 * 60 * 28),
      },
      {
        authorId: users["maya@mit.nusaloka.edu"].id,
        content:
          "Greetings from Cambridge! If anyone wants to swap notes on distributed systems or hackathon demos, drop a link here.",
        createdAt: new Date(now - 1000 * 60 * 19),
      },
      {
        authorId: users["jisoo@snu.nusaloka.edu"].id,
        content:
          "Hello from Seoul National University! Just posted a cultural note on Korean campus study cafes — feel free to check it out.",
        createdAt: new Date(now - 1000 * 60 * 12),
      },
      {
        authorId: users["weiming@nus.nusaloka.edu"].id,
        content:
          "Hi everyone from NUS Singapore! Always excited to connect with fellow ASEAN and global students here.",
        createdAt: new Date(now - 1000 * 60 * 5),
      },
    ],
  });

  console.log(
    `Seeded ${campusesData.length} campuses, ${usersData.length} users, ${postsSpec.length} posts (with ${
      postsSpec.filter((p) => p.aiCache).length
    } pre-cached Gemini AI lenses), and cross-campus comments.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
