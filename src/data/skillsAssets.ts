/**
 * Pusat Konfigurasi Asset Logo Skills, Tech Stack, & Orbit
 * ---------------------------------------------------------
 * Semua file gambar/logo fisik tersimpan di dalam folder:
 * - public/assets/skills/badges/  -> Logo lingkaran baris atas (berwarna)
 * - public/assets/skills/orbit/   -> Ikon-ikon yang mengorbit di 3 cincin elips
 * - public/assets/brand/          -> Emblem bola pusat (center-emblem.svg)
 * - public/assets/profile/        -> Foto profil & CV
 * - public/assets/projects/       -> Thumbnail proyek
 */

export interface SkillBadgeAsset {
  name: string;
  src: string;
  width?: number;
  height?: number;
}

export interface OrbitIconAsset {
  alt: string;
  src: string;
}

/**
 * BARIS 1: 7 Lingkaran Logo Tech Stack Utama
 */
export const SKILL_BADGES_ROW_1: SkillBadgeAsset[] = [
  { name: "TypeScript", src: "/assets/skills/badges/typescript.svg", width: 24, height: 24 },
  { name: "JavaScript", src: "/assets/skills/badges/javascript.svg", width: 24, height: 24 },
  { name: "React", src: "/assets/skills/badges/react.svg", width: 26, height: 26 },
  { name: "Next.js", src: "/assets/skills/badges/nextjs.svg", width: 34, height: 20 },
  { name: "Node.js", src: "/assets/skills/badges/nodejs.svg", width: 34, height: 24 },
  { name: "Express.js", src: "/assets/skills/badges/express.svg", width: 36, height: 20 },
  { name: "MySQL", src: "/assets/skills/badges/mysql.svg", width: 26, height: 26 },
];

/**
 * BARIS 2: 6 Lingkaran Logo Framework, Database & Tools
 */
export const SKILL_BADGES_ROW_2: SkillBadgeAsset[] = [
  { name: "Prisma ORM", src: "/assets/skills/badges/prisma.svg", width: 24, height: 24 },
  { name: "Tailwind CSS", src: "/assets/skills/badges/tailwindcss.svg", width: 26, height: 26 },
  { name: "Vite", src: "/assets/skills/badges/vite.svg", width: 24, height: 24 },
  { name: "Strapi CMS", src: "/assets/skills/badges/strapi.svg", width: 24, height: 24 },
  { name: "Docker", src: "/assets/skills/badges/docker.svg", width: 26, height: 24 },
  { name: "Figma", src: "/assets/skills/badges/figma.svg", width: 22, height: 22 },
];

/**
 * CINCIN ORBIT 1 (Luar): 6 Ikon
 */
export const ORBIT_OUTER_ICONS: OrbitIconAsset[] = [
  { alt: "React", src: "/assets/skills/orbit/react-orbit.svg" },
  { alt: "Node.js", src: "/assets/skills/orbit/nodejs-orbit.svg" },
  { alt: "Figma", src: "/assets/skills/orbit/figma-orbit.svg" },
  { alt: "CSS3", src: "/assets/skills/orbit/css3-orbit.svg" },
  { alt: "LinkedIn", src: "/assets/skills/orbit/linkedin-orbit.svg" },
  { alt: "GitHub / Code", src: "/assets/skills/orbit/code-orbit.svg" },
];

/**
 * CINCIN ORBIT 2 (Tengah): 4 Ikon
 */
export const ORBIT_MIDDLE_ICONS: OrbitIconAsset[] = [
  { alt: "JavaScript", src: "/assets/skills/orbit/js-orbit.svg" },
  { alt: "TypeScript", src: "/assets/skills/orbit/ts-orbit.svg" },
  { alt: "Database", src: "/assets/skills/orbit/database-orbit.svg" },
  { alt: "Code Tag", src: "/assets/skills/orbit/tag-orbit.svg" },
];

/**
 * CINCIN ORBIT 3 (Dalam): 4 Ikon
 */
export const ORBIT_INNER_ICONS: OrbitIconAsset[] = [
  { alt: "Next.js", src: "/assets/skills/orbit/nextjs-orbit.svg" },
  { alt: "React", src: "/assets/skills/orbit/react-orbit.svg" },
  { alt: "Node.js", src: "/assets/skills/orbit/nodejs-orbit.svg" },
  { alt: "Database", src: "/assets/skills/orbit/database-orbit.svg" },
];

/**
 * Emblem di tengah bola bercahaya biru
 */
export const CENTER_ORB_EMBLEM = {
  alt: "Sheva Ramadhan SR Emblem",
  src: "/assets/brand/center-emblem.svg?v=sr",
};

/**
 * Daftar Logo untuk <LogoLoop /> Marquee di bawah Orbit Skills
 */
export interface SkillMarqueeItem {
  title: string;
  alt: string;
  src: string;
  category?: string;
}

export const SKILL_MARQUEE_ROW_1: SkillMarqueeItem[] = [
  { title: "TypeScript", alt: "TypeScript", src: "/assets/skills/badges/typescript.svg", category: "Language" },
  { title: "Node.js", alt: "Node.js", src: "/assets/skills/badges/nodejs.svg", category: "Backend" },
  { title: "Express.js", alt: "Express.js", src: "/assets/skills/badges/express.svg", category: "REST API" },
  { title: "Prisma ORM", alt: "Prisma ORM", src: "/assets/skills/badges/prisma.svg", category: "ORM" },
  { title: "MySQL", alt: "MySQL", src: "/assets/skills/badges/mysql.svg", category: "Database" },
  { title: "Strapi CMS", alt: "Strapi CMS", src: "/assets/skills/badges/strapi.svg", category: "Headless CMS" },
  { title: "Docker", alt: "Docker", src: "/assets/skills/badges/docker.svg", category: "DevOps" },
];

export const SKILL_MARQUEE_ROW_2: SkillMarqueeItem[] = [
  { title: "React", alt: "React", src: "/assets/skills/badges/react.svg", category: "Frontend" },
  { title: "Next.js", alt: "Next.js", src: "/assets/skills/badges/nextjs.svg", category: "Full-Stack" },
  { title: "Vite", alt: "Vite", src: "/assets/skills/badges/vite.svg", category: "Build Tool" },
  { title: "JavaScript", alt: "JavaScript", src: "/assets/skills/badges/javascript.svg", category: "ES6+" },
  { title: "Tailwind CSS", alt: "Tailwind CSS", src: "/assets/skills/badges/tailwindcss.svg", category: "Styling" },
  { title: "CSS3", alt: "CSS3", src: "/assets/skills/badges/css3.svg", category: "Styling" },
  { title: "C / C++", alt: "C / C++", src: "/assets/skills/badges/cpp.svg", category: "Core" },
  { title: "Figma", alt: "Figma", src: "/assets/skills/badges/figma.svg", category: "UI / System" },
];
