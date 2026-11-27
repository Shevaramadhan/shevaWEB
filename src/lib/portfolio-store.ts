export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  year: string;
  role: string;
  type: "fullstack" | "backend" | "enterprise" | "database";
  architecture: string;
  stack: string[];
  descriptionId: string;
  descriptionEn: string;
  highlightsId: string[];
  highlightsEn: string[];
  repoUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
  images?: string[];
}

export function getProjectImages(project: PortfolioProject): string[] {
  const list: string[] = [];
  if (Array.isArray(project.images)) {
    for (const img of project.images) {
      if (typeof img === "string" && img.trim() && !list.includes(img.trim())) {
        list.push(img.trim());
      }
    }
  }
  if (
    typeof project.imageUrl === "string" &&
    project.imageUrl.trim() &&
    !list.includes(project.imageUrl.trim())
  ) {
    list.unshift(project.imageUrl.trim());
  }
  return list;
}

export interface AchievementItem {
  id: string;
  title: string;
  event: string;
  rank: string;
  year: string;
  category: "Prestasi & Lomba" | "Sertifikasi" | "Akademik";
  descriptionId: string;
  descriptionEn: string;
  certificateImage?: string;
  proofUrl?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  captionId: string;
  captionEn: string;
  category: "Kompetisi" | "Proyek & Riset" | "Kampus & Organisasi";
  date: string;
  location: string;
  imageUrl: string;
}

export interface PortfolioCMSData {
  projects: PortfolioProject[];
  achievements: AchievementItem[];
  gallery: GalleryItem[];
  updatedAt: string;
}

export const DEFAULT_PROJECTS: PortfolioProject[] = [
  {
    id: "simpk-neo-telemetri",
    title: "SIMPK NEO TELEMETRI",
    category: "Full-Stack Web",
    year: "2026",
    role: "Full-Stack Developer",
    type: "fullstack",
    architecture: "REACT + VITE + TS → EXPRESS + PRISMA → MYSQL",
    stack: ["TypeScript", "React", "Node.js", "Express.js", "Prisma", "MySQL"],
    descriptionId:
      "Sistem Informasi Manajemen Proyek Klien untuk UKM Neo Telemetri Universitas Andalas dengan kontrol akses multi-peran (Marketing, Operasional, Tim, Klien), autentikasi JWT & Google Auth, validasi Zod, dan dokumentasi Swagger/OpenAPI.",
    descriptionEn:
      "Full-stack Client Project Management Information System for UKM Neo Telemetri Universitas Andalas featuring multi-role RBAC (Marketing, Operations, Team, Client), JWT & Google authentication, Zod validation, and Swagger/OpenAPI docs.",
    highlightsId: [
      "Kontrol akses RBAC untuk 4 peran (Marketing, Operasional, Tim, Klien)",
      "REST API TypeScript + Express + Prisma ORM + MySQL dengan Docker",
      "Validasi skema Zod, dokumentasi Swagger, dan antarmuka React + Tailwind",
    ],
    highlightsEn: [
      "Multi-role RBAC across Marketing, Operations, Team, and Client portals",
      "TypeScript + Express + Prisma ORM + MySQL backend containerized with Docker",
      "Zod schema validation, Swagger docs, and responsive React + Tailwind UI",
    ],
    repoUrl: "https://github.com/Shevaramadhan/backend-simpk",
    liveUrl: "https://frontend-simpk.vercel.app/",
    imageUrl: "/assets/projects/simpk-home.png",
    images: ["/assets/projects/simpk-home.png"],
  },
  {
    id: "rfid-absensi-neotelemetri",
    title: "RFID INTERNAL ATTENDANCE SYSTEM",
    category: "Full-Stack Web",
    year: "2026",
    role: "Backend & Web Developer",
    type: "fullstack",
    architecture: "RFID READER → EXPRESS + NODE-CRON → MYSQL → REACT",
    stack: ["Node.js", "Express.js", "MySQL", "React", "Vite", "Tailwind CSS"],
    descriptionId:
      "Sistem presensi piket pengurus berbasis RFID untuk UKM Neo Telemetri yang mengelola jadwal piket, pemantauan kehadiran real-time, pengajuan izin, pemeringkatan, serta ekspor laporan otomatis ke PDF dan Excel.",
    descriptionEn:
      "RFID-based internal duty roster (Piket) attendance web system for UKM Neo Telemetri managing schedules, real-time attendance analytics, leave approvals, rankings, and automated PDF/Excel reporting.",
    highlightsId: [
      "RESTful API dengan autentikasi JWT, dokumentasi Swagger, & cron job otomatis",
      "Dashboard admin & anggota dengan grafik kehadiran dan penjadwalan piket",
      "Ekspor laporan presensi otomatis dalam format PDF (PDFKit) & Excel (ExcelJS)",
    ],
    highlightsEn: [
      "RESTful APIs with JWT authentication, Swagger docs, and node-cron scheduling",
      "Admin & member dashboards with attendance charts and duty roster management",
      "Automated attendance report exports in PDF (PDFKit) and Excel (ExcelJS)",
    ],
    repoUrl: "https://github.com/Shevaramadhan/backend_absensi_rfid",
    imageUrl: "/assets/projects/absensi-dashboard.png",
    images: [
      "/assets/projects/absensi-dashboard.png",
      "/assets/projects/absensi-jadwal.png",
      "/assets/projects/absensi-laporan.png",
      "/assets/projects/absensi-user.png",
    ],
  },
  {
    id: "siaga-padang-gemastik",
    title: "SIAGA PADANG (GEMASTIK XIX)",
    category: "Enterprise Arch",
    year: "2026",
    role: "Software Development Team",
    type: "enterprise",
    architecture: "OFFLINE ANDROID + SQLITE → FASTAPI → POSTGIS + RKSP",
    stack: ["System Arch", "Offline-First", "GIS / OSM", "Web Dashboard"],
    descriptionId:
      "Aplikasi navigasi evakuasi tsunami offline-first dan Dashboard Ruang Kendali (RKSP) untuk Kota Padang yang mengintegrasikan data zona bahaya BPBD, feed gempa BMKG, dan rute evakuasi berbasis prakomputasi graf jalan.",
    descriptionEn:
      "Offline-first tsunami evacuation navigation app and Control Center Dashboard (RKSP) for Padang City integrating BPBD hazard zones, BMKG earthquake feeds, and precomputed road-graph evacuation routing.",
    highlightsId: [
      "Finalis GEMASTIK XIX Divisi Pengembangan Perangkat Lunak",
      "Navigasi evakuasi tetap berjalan tanpa koneksi internet via SQLite & PMTiles",
      "Dashboard Ruang Kendali (RKSP) dengan peta interaktif TES/TEA & feed BMKG",
    ],
    highlightsEn: [
      "Finalist at GEMASTIK XIX — Software Development Division",
      "Offline-first evacuation navigation powered by local SQLite & PMTiles",
      "Control Center (RKSP) web dashboard with live shelter map & BMKG feeds",
    ],
    repoUrl: "https://github.com/Shevaramadhan/siagapadang",
    imageUrl: "/assets/projects/siaga-padang-dashboard.png",
    images: [
      "/assets/projects/siaga-padang-dashboard.png",
      "/assets/projects/siaga-padang-map.png",
      "/assets/projects/siaga-padang-arch.png",
    ],
  },
  {
    id: "saps-unand",
    title: "SAPS UNAND (STUDENT CONNECT)",
    category: "Backend API",
    year: "2026",
    role: "Backend Developer",
    type: "backend",
    architecture: "PORTAL CLIENT → REST API & SSO → RELATIONAL DB",
    stack: ["TypeScript", "Node.js", "Express.js", "MySQL", "REST API"],
    descriptionId:
      "Merancang arsitektur backend inti untuk Student Activities Performance System (SAPS UNAND), platform resmi Direktorat Kemahasiswaan Universitas Andalas yang dikerjakan bersama UKM Neo Telemetri.",
    descriptionEn:
      "Engineered the core backend architecture for the Student Activities Performance System (SAPS UNAND), an official platform commissioned by the Directorate of Student Affairs UNAND to UKM Neo Telemetri.",
    highlightsId: [
      "Pengelolaan pengajuan kegiatan, verifikasi poin, dan rekap capaian mahasiswa",
      "Arsitektur REST API terstruktur dengan kontrol akses berbasis peran (RBAC)",
      "Diterapkan secara resmi untuk lingkungan Universitas Andalas",
    ],
    highlightsEn: [
      "Activity submissions, point verification, and student performance recap",
      "Structured RESTful API architecture with role-based access control (RBAC)",
      "Deployed in production for Universitas Andalas students and administrators",
    ],
    liveUrl: "https://studentconnect.unand.ac.id/",
    imageUrl: "/assets/projects/saps-unand.png",
    images: ["/assets/projects/saps-unand.png"],
  },
  {
    id: "proteksi-tanaman-unand",
    title: "WEBSITE PROFIL PROTEKSI TANAMAN UNAND",
    category: "Backend API",
    year: "2025",
    role: "Backend & CMS Developer",
    type: "backend",
    architecture: "NEXT.JS FRONTEND → STRAPI HEADLESS CMS → MYSQL",
    stack: ["Strapi CMS", "Node.js", "Next.js", "REST API", "MySQL"],
    descriptionId:
      "Mengonfigurasi dan menerapkan arsitektur Strapi Headless CMS sebagai lapisan data backend untuk website profil resmi Departemen Proteksi Tanaman, Fakultas Pertanian, Universitas Andalas (dukungan dwibahasa ID/EN).",
    descriptionEn:
      "Configured and deployed Strapi Headless CMS architecture as the backend data layer for the official bilingual profile website of the Department of Plant Protection, Faculty of Agriculture, Universitas Andalas.",
    highlightsId: [
      "Pemodelan koleksi konten akademik, riset, publikasi, dan berita dwibahasa",
      "Integrasi API Strapi Headless CMS yang terhubung dengan frontend web modern",
      "Aktif digunakan secara resmi di proteksitanaman.faperta.unand.ac.id",
    ],
    highlightsEn: [
      "Structured content modeling for bilingual academic, research, and news data",
      "Seamless Strapi Headless CMS API integration with modern web frontend",
      "Live in production at proteksitanaman.faperta.unand.ac.id",
    ],
    liveUrl: "https://proteksitanaman.faperta.unand.ac.id/",
    imageUrl: "/assets/projects/proteksi-tanaman.png",
    images: ["/assets/projects/proteksi-tanaman.png"],
  },
  {
    id: "sistem-pengabdian-masyarakat",
    title: "SISTEM PENGABDIAN MASYARAKAT",
    category: "Full-Stack Web",
    year: "2026",
    role: "PM & Full-Stack Developer",
    type: "fullstack",
    architecture: "EJS + TAILWIND UI → EXPRESS MVC → RELATIONAL DB",
    stack: ["Node.js", "Express.js", "EJS", "MySQL", "Tailwind CSS"],
    descriptionId:
      "Aplikasi web manajemen kegiatan pengabdian masyarakat kampus yang dibangun secara menyeluruh dari perancangan alur BPMN, layanan backend Node.js/Express, hingga antarmuka pengguna interaktif.",
    descriptionEn:
      "Comprehensive community service management web application built end-to-end from BPMN workflow modeling and Node.js/Express backend services to interactive user interfaces for university outreach programs.",
    highlightsId: [
      "Memimpin tim sebagai Project Manager sekaligus Full-Stack Developer",
      "Alur pengelolaan anggota, pengajuan, dan persetujuan kegiatan terstruktur",
      "Implementasi arsitektur MVC Express + EJS + pengujian otomatis Playwright",
    ],
    highlightsEn: [
      "Led delivery as both Project Manager and Full-Stack Developer",
      "Structured workflows for member management, proposals, and approvals",
      "Built with Express MVC, EJS views, and automated Playwright tests",
    ],
    repoUrl: "https://github.com/Shevaramadhan/sistem-pengabdian-PWEB-B13-Tahap2",
    imageUrl: "/assets/projects/pengabdian-bpmn.png",
    images: ["/assets/projects/pengabdian-bpmn.png"],
  },
];

export const DEFAULT_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "ach-hackathon-core3d-2026",
    title: "2nd Place Winner — Hackathon CORE3D 2026",
    event: "Universitas Andalas (May 2026)",
    rank: "2ND PLACE",
    year: "2026",
    category: "Prestasi & Lomba",
    descriptionId:
      "Meraih Juara 2 dalam kompetisi Hackathon CORE3D 2026 dengan merancang arsitektur backend dan layanan RESTful API secara penuh dalam sprint pengembangan 24 jam.",
    descriptionEn:
      "Won 2nd Place at Hackathon CORE3D 2026 (Universitas Andalas) by designing and delivering the backend architecture and RESTful APIs within a 24-hour development sprint.",
  },
  {
    id: "ach-gemastik-xix",
    title: "Finalist — GEMASTIK XIX (Software Development)",
    event: "GEMASTIK XIX — Kementerian Pendidikan Tinggi, Sains, dan Teknologi",
    rank: "FINALIST",
    year: "2026",
    category: "Prestasi & Lomba",
    descriptionId:
      "Lolos sebagai Finalis Nasional GEMASTIK XIX Divisi Pengembangan Perangkat Lunak melalui Siaga Padang, aplikasi navigasi evakuasi tsunami offline-first dan dashboard kendali RKSP.",
    descriptionEn:
      "National Finalist at GEMASTIK XIX (Software Development Division) with Siaga Padang, an offline-first tsunami evacuation navigation application and emergency control dashboard.",
    proofUrl: "https://github.com/Shevaramadhan/siagapadang",
  },
  {
    id: "ach-claude-code-anthropic",
    title: "Claude Code in Action",
    event: "Anthropic",
    rank: "CERTIFIED",
    year: "2026",
    category: "Sertifikasi",
    descriptionId:
      "Sertifikasi penerapan alur kerja Agentic AI dan AI-Assisted Software Engineering menggunakan Claude Code untuk pengembangan, refactoring, dan pengujian perangkat lunak secara efektif.",
    descriptionEn:
      "Certification in Agentic AI workflows and AI-assisted software engineering using Claude Code for structured development, refactoring, and automated verification.",
  },
  {
    id: "ach-relational-db-udemy",
    title: "Relational Database Design",
    event: "Udemy",
    rank: "CERTIFIED",
    year: "2025",
    category: "Sertifikasi",
    descriptionId:
      "Sertifikasi perancangan basis data relasional mencakup pemodelan ERD, normalisasi skema (1NF–3NF), integritas relasi, dan optimasi struktur tabel untuk aplikasi produksi.",
    descriptionEn:
      "Certification covering Entity-Relationship Diagram (ERD) modeling, relational normalization (1NF–3NF), referential integrity, and production database design.",
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: "gal-01",
    title: "SIAGA PADANG — SYSTEM ARCHITECTURE (GEMASTIK XIX)",
    captionId:
      "Arsitektur sistem navigasi evakuasi tsunami offline-first dengan prakomputasi rute OSM/BPBD, SQLite lokal, dan server sinkronisasi FastAPI + PostGIS.",
    captionEn:
      "Offline-first tsunami evacuation system architecture combining OSM/BPBD route precomputation, local SQLite storage, and FastAPI + PostGIS synchronization.",
    category: "Kompetisi",
    date: "2026",
    location: "GEMASTIK XIX — Software Development",
    imageUrl: "/assets/projects/siaga-padang-arch.png",
  },
  {
    id: "gal-02",
    title: "ABSENSI RFID — UKM NEO TELEMETRI",
    captionId:
      "Tampilan dashboard pengelolaan presensi piket berbasis RFID, grafik kehadiran mingguan, dan ekspor laporan otomatis untuk pengurus UKM Neo Telemetri.",
    captionEn:
      "Admin dashboard for the RFID-based internal attendance system featuring weekly attendance charts and automated report exports for UKM Neo Telemetri.",
    category: "Kampus & Organisasi",
    date: "2026",
    location: "UKM Neo Telemetri — UNAND",
    imageUrl: "/assets/projects/absensi-dashboard.png",
  },
  {
    id: "gal-03",
    title: "SAPS UNAND — MY UNAND STUDENT CONNECT",
    captionId:
      "Portal resmi pengajuan kegiatan, verifikasi poin, dan rekapitulasi capaian mahasiswa Universitas Andalas yang dikembangkan bersama UKM Neo Telemetri.",
    captionEn:
      "Official Universitas Andalas portal for student activity submissions, point verification, and achievement recaps developed with UKM Neo Telemetri.",
    category: "Proyek & Riset",
    date: "2026",
    location: "Universitas Andalas, Padang",
    imageUrl: "/assets/projects/saps-unand.png",
  },
  {
    id: "gal-04",
    title: "SHEVA RAMADHAN — FTI UNIVERSITAS ANDALAS",
    captionId:
      "Mahasiswa S1 Sistem Informasi Fakultas Teknologi Informasi Universitas Andalas, Organizing Committee Staff (Web Programming) UKM Neo Telemetri.",
    captionEn:
      "Information Systems undergraduate at Faculty of Information Technology, Universitas Andalas, and Web Programming Staff at UKM Neo Telemetri.",
    category: "Kampus & Organisasi",
    date: "2026",
    location: "Padang, Sumatera Barat",
    imageUrl: "/assets/profile/sheva.png",
  },
];

export const INITIAL_CMS_DATA: PortfolioCMSData = {
  projects: DEFAULT_PROJECTS,
  achievements: DEFAULT_ACHIEVEMENTS,
  gallery: DEFAULT_GALLERY,
  updatedAt: "2026-11-27T12:00:00.000Z",
};

export const CMS_STORAGE_KEY = "sheva_portfolio_cms_v2";
export const CMS_AUTH_KEY = "sheva_portfolio_admin_token";
