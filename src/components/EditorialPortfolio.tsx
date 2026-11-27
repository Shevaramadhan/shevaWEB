"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useContext,
  createContext,
} from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowRight,
  Play,
  Pause,
  X,
  Menu,
  Mail,
  MapPin,
  Search,
  Plus,
  Minus,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SkillsSection } from "./SkillsSection";

import {
  CMS_STORAGE_KEY,
  INITIAL_CMS_DATA,
  getProjectImages,
  type AchievementItem,
  type GalleryItem,
  type PortfolioCMSData,
  type PortfolioProject,
} from "@/lib/portfolio-store";

export type { PortfolioProject };

const MotionContext = createContext(true);
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ARCHIVE_PROJECTS: PortfolioProject[] = INITIAL_CMS_DATA.projects;

const CATEGORIES = [
  "Semua",
  "Full-Stack Web",
  "Backend API",
  "Enterprise Arch",
];

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const enabled = useContext(MotionContext);
  return (
    <motion.div
      className={className}
      initial={enabled ? { opacity: 0, y: 32 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.12 }}
      transition={{ duration: enabled ? 0.75 : 0, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function Magnetic({
  children,
  className = "",
  href,
  target,
  rel,
}: {
  children: React.ReactNode;
  className?: string;
  href: string;
  target?: string;
  rel?: string;
}) {
  const enabled = useContext(MotionContext);
  const x = useSpring(0, { stiffness: 220, damping: 20 });
  const y = useSpring(0, { stiffness: 220, damping: 20 });

  return (
    <motion.a
      href={href}
      target={target}
      rel={rel}
      className={className}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (!enabled || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.12);
        y.set((e.clientY - r.top - r.height / 2) * 0.2);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.a>
  );
}

const SWARM_SCRIPT_URL =
  "https://raw.githubusercontent.com/DhvanilPatel/swarm-cursors/18fd2614ebea68e64f05a8d269d27de022d50cc9/swarm-rebuild/swarm.js";

async function triggerSwarmBuild() {
  if (typeof window === "undefined") return;
  const win = window as unknown as {
    __shevaSwarmRunning?: boolean;
    __swarmRebuild?: {
      start: () => void;
      stop: (reveal?: boolean) => void;
      app?: {
        dead?: boolean;
        complete?: boolean;
        tour?: boolean;
        tourV?: number;
        tourAcc?: number;
        tourStep?: (dt: number) => void;
        env?: {
          geom: () => { sy: number; vh: number };
          scrollHeight: () => number;
          scrollBy: (dy: number) => void;
        };
        view?: {
          hud?: HTMLElement;
        };
        engine?: {
          ready?: boolean;
          started?: boolean;
          viewTop: number;
          viewBot: number;
          cursors: Array<{
            x: number;
            y: number;
            sticky?: boolean;
            leaving?: boolean;
          }>;
          tasks: Array<{
            state: string;
            layer: string;
            gate: number;
            y: number;
            spec: { type: string };
          }>;
          taskY: (t: unknown) => number;
          backlog: () => number;
          start: () => void;
          pick?: (c: unknown, list: unknown[]) => unknown;
        };
      };
    };
  };

  if (win.__shevaSwarmRunning) return;
  win.__shevaSwarmRunning = true;

  const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
  const waitUntil = async <T,>(
    fn: () => T | null | undefined | false,
    timeoutMs = 30000
  ): Promise<T | null> => {
    const t0 = performance.now();
    while (performance.now() - t0 < timeoutMs) {
      const val = fn();
      if (val) return val;
      await sleep(50);
    }
    return null;
  };

  try {
    // 1. Force 100% visibility on all elements so zero Framer Motion / IntersectionObserver nodes are skipped
    document.documentElement.dataset.swarmCapture = "true";

    // 2. Quick scroll sweep to trigger all lazy images & observers before capture
    const totalH = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight
    );
    const stepH = Math.max(400, Math.floor(window.innerHeight * 0.85));
    for (let y = 0; y <= totalH; y += stepH) {
      window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      await sleep(35);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    await sleep(450);

    // 3. Load or restart swarm.js
    if (win.__swarmRebuild) {
      if (win.__swarmRebuild.app) {
        win.__swarmRebuild.stop(false);
        await sleep(320);
      }
      win.__swarmRebuild.start();
    } else {
      const code = await fetch(SWARM_SCRIPT_URL).then((r) => r.text());
      new Function(code)();
    }

    // 4. Wait until the blueprint model is captured and mounted
    const app = await waitUntil(
      () => (win.__swarmRebuild?.app?.engine?.ready ? win.__swarmRebuild.app : null),
      25000
    );
    delete document.documentElement.dataset.swarmCapture;

    if (!app || !app.engine) return;

    if (app.view?.hud) {
      app.view.hud.style.setProperty("display", "none", "important");
    }

    // 5. Patch task picking so agents never skip upper elements to jump to lower ones
    const engine = app.engine;
    engine.pick = function (
      c: { x: number; y: number; sticky?: boolean },
      list: Array<{ y: number; spec: { type: string } }>
    ) {
      let best = null;
      let bestScore = Infinity;
      const cy = c.sticky ? c.y + engine.viewTop : c.y;
      for (const t of list) {
        const y = engine.taskY(t);
        // Strictly prioritize top-to-bottom so upper elements are always finished first
        const score =
          y * 2.2 +
          Math.abs(y - cy) * 0.25 -
          (t.spec.type === "guide" ? 5e5 : 0);
        if (score < bestScore) {
          bestScore = score;
          best = t;
        }
      }
      return best;
    } as typeof engine.pick;

    // 6. Patch tour auto-scroll so it waits for the current section to finish before scrolling down
    app.tourStep = function (dt: number) {
      if (!engine.started || !app.env) return;
      const g = app.env.geom();
      const maxY = app.env.scrollHeight() - g.vh;
      if (g.sy >= maxY - 1) {
        app.tourV = 0;
        return;
      }
      // Count unfinished tasks in the upper 72% of the current viewport
      const holdLine = engine.viewTop + g.vh * 0.72;
      let upperPending = 0;
      for (const t of engine.tasks) {
        if (
          t.state !== "done" &&
          t.layer === "world" &&
          engine.taskY(t) <= holdLine
        ) {
          upperPending++;
        }
      }
      const backlog = engine.backlog();
      const targetSpeed =
        upperPending > 2 ? 0 : backlog <= 6 ? 210 : backlog <= 16 ? 95 : 0;
      app.tourV =
        (app.tourV || 0) + (targetSpeed - (app.tourV || 0)) * Math.min(1, dt * 3);
      app.tourAcc = (app.tourAcc || 0) + app.tourV * dt;
      if (app.tourAcc >= 1) {
        const d = Math.floor(app.tourAcc);
        app.tourAcc -= d;
        app.env.scrollBy(d);
      }
    };

    app.tour = true;
    engine.start();

    // 7. Wait until 100% of layers are rebuilt (or user presses Esc)
    await waitUntil(() => app.complete || app.dead, 180000);
    if (app.dead) return;

    // 8. Pause briefly at the bottom, fade back to live page, and scroll back to Hero (#home)
    await sleep(1100);
    win.__swarmRebuild?.stop(true);
    await sleep(550);
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    await sleep(750);
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  } catch (err) {
    console.error("[Agent Swarm Build]", err);
    delete document.documentElement.dataset.swarmCapture;
  } finally {
    win.__shevaSwarmRunning = false;
  }
}

function Header({
  enabled,
  onToggleMotion,
}: {
  enabled: boolean;
  onToggleMotion: () => void;
}) {
  const { lang, setLang } = useLanguage();
  const isId = lang === "id";
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: "-15% 0px -65% 0px" }
    );
    document
      .querySelectorAll("main > section[id]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navItems: [string, string][] = isId
    ? [
        ["portfolio", "Karya"],
        ["skills", "Skills"],
        ["awards", "Prestasi & Galeri"],
        ["about", "Tentang"],
        ["experience", "Perjalanan"],
        ["contact", "Kontak"],
      ]
    : [
        ["portfolio", "Work"],
        ["skills", "Skills"],
        ["awards", "Recognition"],
        ["about", "About"],
        ["experience", "Journey"],
        ["contact", "Contact"],
      ];

  return (
    <header className="site-header">
      <a className="wordmark" href="#home" aria-label="Sheva Ramadhan, beranda">
        SHEVA<span>®</span>
      </a>

      <nav className="desktop-nav" aria-label="Navigasi utama">
        {navItems.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className={active === id ? "active" : ""}
          >
            {label}
          </a>
        ))}
      </nav>

      <div className="header-actions">
        <button
          type="button"
          className="lang-toggle"
          onClick={() => setLang(isId ? "en" : "id")}
          aria-label="Toggle language"
        >
          <span className={isId ? "text-[#f2efeb]" : ""}>ID</span>
          <span>/</span>
          <span className={!isId ? "text-[#f2efeb]" : ""}>EN</span>
        </button>

        <button
          type="button"
          className="motion-toggle"
          onClick={onToggleMotion}
          aria-label={enabled ? "Jeda animasi" : "Aktifkan animasi"}
          aria-pressed={!enabled}
        >
          {enabled ? <Pause size={13} /> : <Play size={13} />}
          <span>Motion {enabled ? "on" : "off"}</span>
        </button>

        <a className="header-contact" href="#contact">
          Let’s talk <ArrowUpRight size={16} />
        </a>

        <button
          type="button"
          className="menu-toggle icon-button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Tutup menu" : "Buka menu"}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            className="mobile-menu"
            aria-label="Navigasi mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            {([["home", isId ? "Beranda" : "Home"], ...navItems] as [
              string,
              string,
            ][]).map(([id, label], i) => (
              <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
                <span>0{i + 1}</span>
                {label}
                <ArrowUpRight size={18} />
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({
  featuredProject,
  onSelectProject,
}: {
  featuredProject?: PortfolioProject;
  onSelectProject: (p: PortfolioProject) => void;
}) {
  const { lang } = useLanguage();
  const isId = lang === "id";
  const ref = useRef<HTMLElement | null>(null);
  const enabled = useContext(MotionContext);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 85]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -55]);

  return (
    <section id="home" className="hero" ref={ref}>
      <div className="hero-top">
        <span>
          SOFTWARE DEVELOPER
          <br />
          <span className="muted">FULL-STACK WEB &amp; BACKEND SYSTEMS</span>
        </span>
        <span className="availability">
          <i />
          {isId
            ? "OPEN FOR INTERNSHIP & COLLABORATION"
            : "OPEN FOR INTERNSHIP & COLLABORATION"}
        </span>
      </div>

      {/* Oversized Anton PORTFOLIO lettering behind portrait */}
      <motion.div
        className="hero-title display"
        aria-hidden="true"
        style={enabled ? { y: titleY } : {}}
        initial={enabled ? { clipPath: "inset(0 0 100% 0)" } : false}
        animate={{ clipPath: "inset(0 0 0% 0)" }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        PORTFOLIO
      </motion.div>

      {/* Center Portrait */}
      <motion.div
        className="hero-portrait"
        style={enabled ? { y: portraitY, scale: portraitScale } : {}}
        initial={enabled ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.2 }}
      >
        <img
          src="/assets/profile/sheva.png"
          alt="Sheva Ramadhan mengenakan jas hitam"
          width={792}
          height={1410}
          fetchPriority="high"
        />
      </motion.div>

      {/* Left Intro */}
      <motion.div
        className="hero-intro"
        style={enabled ? { y: copyY } : {}}
        initial={enabled ? { opacity: 0, x: -35 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 0.35, ease: EASE }}
      >
        <p className="handwriting">{isId ? "Halo, saya" : "Hello, I’m"}</p>
        <h1 className="display">
          SHEVA<span>.</span>
        </h1>
        <p className="hero-role">
          SOFTWARE DEVELOPER ·
          <br />
          FULL-STACK &amp; BACKEND
        </p>
        <p className="hero-description">
          {isId ? (
            <>
              Merancang arsitektur. Membangun sistem.
              <br />
              Mahasiswa Sistem Informasi Universitas Andalas yang fokus pada
              Software Development, aplikasi web full-stack, dan arsitektur backend API.
            </>
          ) : (
            <>
              Designing architecture. Engineering systems.
              <br />
              Information Systems student at Universitas Andalas focused on
              Software Development, full-stack web apps, and scalable backend APIs.
            </>
          )}
        </p>
        <Magnetic href="#portfolio" className="primary-link">
          {isId ? "Lihat karya saya" : "Explore my work"} <ArrowDown size={17} />
        </Magnetic>
        <span className="hero-location">
          <MapPin size={12} /> PADANG · UNIVERSITAS ANDALAS
        </span>
      </motion.div>

      {/* Right Manifesto & Stats */}
      <motion.div
        className="hero-side"
        initial={enabled ? { opacity: 0, x: 30 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 0.55, ease: EASE }}
      >
        <div className="hero-manifesto">
          <span className="crosshair" aria-hidden="true">
            ✳
          </span>
          <p>
            Every system.
            <br />
            Built with structure.
          </p>
        </div>

        <div className="hero-stats">
          <div>
            <span className="display">
              05<span>th</span>
            </span>
            <p>
              SEMESTER S1
              <br />
              SISTEM INFORMASI
            </p>
          </div>
          <div>
            <span className="display">
              06<span>+</span>
            </span>
            <p>
              {isId ? (
                <>
                  PROYEK WEB &amp;
                  <br />
                  SISTEM INFORMASI
                </>
              ) : (
                <>
                  PRODUCTION &amp;
                  <br />
                  SYSTEM PROJECTS
                </>
              )}
            </p>
          </div>
          <div>
            <span className="display">
              15<span>+</span>
            </span>
            <p>
              TECH STACK &amp;
              <br />
              DEV TOOLS
            </p>
          </div>
          <a href="#contact">
            <ArrowUpRight size={15} />
            <span>{isId ? "HUBUNGI SAYA" : "GET IN TOUCH"}</span>
          </a>
        </div>
      </motion.div>

      {/* Bottom Bar */}
      <div className="hero-bottom">
        <button
          type="button"
          className="reel-button"
          onClick={() => onSelectProject(featuredProject || ARCHIVE_PROJECTS[0])}
        >
          <span className="play-circle">
            <Play size={12} fill="currentColor" />
          </span>
          INSPECT FEATURED WORK
          <span className="muted">WEB / API / SQL</span>
        </button>
        <span className="hero-scroll">
          SCROLL TO DISCOVER <ArrowDown size={13} />
        </span>
        <span className="edition">SELECTED WORK / 2024–2026</span>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  index,
  onOpen,
}: {
  project: PortfolioProject;
  index: number;
  onOpen: (p: PortfolioProject) => void;
}) {
  const enabled = useContext(MotionContext);
  const images = getProjectImages(project);
  const hasImage = images.length > 0;

  return (
    <motion.article
      className="project-card"
      layout
      initial={enabled ? { opacity: 0, y: 32 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{
        duration: enabled ? 0.6 : 0,
        delay: (index % 3) * 0.06,
        ease: EASE,
      }}
      exit={{ opacity: 0, scale: 0.96 }}
    >
      <button
        type="button"
        className="project-open group"
        onClick={() => onOpen(project)}
        aria-label={`Lihat ${project.title}`}
      >
        {hasImage ? (
          <div className="absolute inset-0 overflow-hidden bg-[#0a101d]">
            <img
              src={images[0]}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050811]/92 via-[#050811]/18 to-[#050811]/30"
              aria-hidden="true"
            />
            <div className="absolute inset-x-3.5 bottom-3 z-10 flex flex-wrap gap-1.5">
              {project.stack.slice(0, 4).map((tech) => (
                <span
                  key={tech}
                  className="border border-white/18 bg-[#050811]/82 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#e2e8f0] backdrop-blur-sm"
                >
                  {tech}
                </span>
              ))}
              {project.stack.length > 4 && (
                <span className="border border-[#3b82f6]/35 bg-[#0b1529]/85 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#93c5fd] backdrop-blur-sm">
                  +{project.stack.length - 4}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="project-stage-preview">
            <div className="relative z-10 mt-4 flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="text-[9px] font-bold tracking-widest text-[#60a5fa]">
                SYSTEM BLUEPRINT // {project.year}
              </span>
              <span className="text-[9px] text-[#94a0b4]">{project.role}</span>
            </div>

            <div className="relative z-10 my-auto py-3">
              <p className="display text-2xl tracking-tight text-[#f2efeb] sm:text-3xl">
                {project.title}
              </p>
              <p className="mt-2 font-mono text-[10px] tracking-wider text-[#60a5fa]">
                {project.architecture}
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="border border-white/12 bg-black/55 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#cbd5e1]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        <span className="project-type">{project.category}</span>
        {hasImage && (
          <span className="absolute right-3.5 top-3.5 z-10 inline-flex items-center gap-1 border border-[#3b82f6]/45 bg-[#07090e]/85 px-2 py-1 text-[8.5px] font-bold uppercase tracking-wider text-[#93c5fd] backdrop-blur-sm">
            <ImageIcon size={10} /> {images.length}
          </span>
        )}
        <span className="project-hover">
          <ArrowUpRight size={20} />
        </span>
        <span className="project-frame" aria-hidden="true" />
      </button>

      <button
        type="button"
        className="project-caption"
        onClick={() => onOpen(project)}
      >
        <span className="project-number display">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span>
          <h3>{project.title}</h3>
          <span className="project-category">
            {project.role} · {project.year}
          </span>
        </span>
        <ArrowUpRight size={20} />
      </button>
    </motion.article>
  );
}

function Portfolio({
  projects,
  onSelectProject,
}: {
  projects: PortfolioProject[];
  onSelectProject: (p: PortfolioProject) => void;
}) {
  const { lang } = useLanguage();
  const isId = lang === "id";
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(true);

  const results = projects.filter(
    (p) =>
      (category === "Semua" || p.category === category) &&
      `${p.title} ${p.category} ${p.role} ${p.stack.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase())
  );

  const displayedProjects =
    expanded || category !== "Semua" || query
      ? results
      : projects.slice(0, 3);

  return (
    <section id="portfolio" className="portfolio section-wrap">
      <Reveal className="section-heading">
        <div>
          <span className="eyebrow">01 / SELECTED WORK</span>
          <h2>
            {isId ? "KARYA & ARSITEKTUR SISTEM" : "SYSTEMS THAT PERFORM"}
            <span className="accent">.</span>
          </h2>
        </div>
        <button
          type="button"
          className="text-link"
          onClick={() => {
            if (expanded) {
              setExpanded(false);
              setCategory("Semua");
              setQuery("");
            } else {
              setExpanded(true);
            }
          }}
        >
          {expanded
            ? isId
              ? "KARYA PILIHAN (3)"
              : "FEATURED (3)"
            : isId
              ? `SEMUA KARYA (${projects.length})`
              : `ALL PROJECTS (${projects.length})`}
          <ArrowRight size={20} />
        </button>
      </Reveal>

      <Reveal className="portfolio-toolbar">
        <div className="filters" role="group" aria-label="Kategori karya">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={category === c ? "selected" : ""}
              aria-pressed={category === c}
              onClick={() => {
                setCategory(c);
                setExpanded(true);
              }}
            >
              {c}
              {c === category && (
                <motion.span className="filter-line" layoutId="filter-line" />
              )}
            </button>
          ))}
        </div>

        <label className="search-box">
          <Search size={14} />
          <span>{isId ? "Cari" : "Search"}</span>
          <input
            aria-label="Cari proyek"
            type="search"
            placeholder={isId ? "Judul atau stack…" : "Title or stack…"}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setExpanded(true);
            }}
          />
        </label>
      </Reveal>

      <motion.div className="project-grid" layout>
        <AnimatePresence mode="popLayout">
          {displayedProjects.map((p, i) => (
            <ProjectCard
              key={p.id}
              project={p}
              index={i}
              onOpen={onSelectProject}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function About() {
  const { lang } = useLanguage();
  const isId = lang === "id";
  const enabled = useContext(MotionContext);
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 75%"],
  });

  const processSteps = isId
    ? [
        [
          "01",
          "THE REQUIREMENT",
          "Memahami proses bisnis organisasi, kebutuhan pengguna, dan aturan sistem yang harus dipenuhi.",
        ],
        [
          "02",
          "SYSTEM MODELING",
          "Merancang alur BPMN, diagram UML, serta skema relasional database (ERD) yang terstruktur.",
        ],
        [
          "03",
          "BACKEND & API",
          "Membangun endpoint RESTful API, autentikasi, validasi data, dan logika transaksi yang aman.",
        ],
        [
          "04",
          "WEB INTEGRATION",
          "Menghubungkan antarmuka Next.js/React dengan layanan backend secara cepat dan responsif.",
        ],
        [
          "05",
          "TESTING & DEPLOY",
          "Pengujian integritas endpoint, containerization dengan Docker, dan deployment ke produksi.",
        ],
      ]
    : [
        [
          "01",
          "THE REQUIREMENT",
          "Analyzing organizational workflows, user requirements, and core domain rules.",
        ],
        [
          "02",
          "SYSTEM MODELING",
          "Designing BPMN business flows, UML diagrams, and normalized relational database schemas.",
        ],
        [
          "03",
          "BACKEND & API",
          "Engineering RESTful API endpoints, authentication, validation, and transactional logic.",
        ],
        [
          "04",
          "WEB INTEGRATION",
          "Connecting responsive Next.js/React frontends with backend services and state management.",
        ],
        [
          "05",
          "TESTING & DEPLOY",
          "Verifying API integrity, containerizing services with Docker, and deploying to production.",
        ],
      ];

  return (
    <section id="about" className="about section-wrap" ref={ref}>
      <Reveal className="about-lead">
        <div>
          <span className="eyebrow">03 / BEHIND THE SYSTEMS</span>
          <h2 className="display">
            {isId ? (
              <>
                BUKAN SEKADAR KODE.
                <br />
                TAPI CARA SISTEM <span className="accent">BEKERJA.</span>
              </>
            ) : (
              <>
                NOT JUST CODE.
                <br />
                HOW SYSTEMS <span className="accent">OPERATE.</span>
              </>
            )}
          </h2>
        </div>
        <p>
          {isId
            ? "Saya Sheva Ramadhan, mahasiswa S1 Sistem Informasi di Universitas Andalas. Saya berfokus pada Software Development, pengembangan web full-stack, arsitektur backend API, serta analisis sistem — mengubah kebutuhan nyata menjadi aplikasi digital yang terstruktur."
            : "I’m Sheva Ramadhan, an Information Systems undergraduate at Universitas Andalas. I focus on Software Development, full-stack web applications, backend API architecture, and system analysis — turning real-world workflows into structured digital systems."}
        </p>
      </Reveal>

      <div className="studio-grid">
        {/* Column 1: Education & Toolkit */}
        <Reveal className="education-panel">
          <h3 className="panel-heading">EDUCATION &amp; TOOLKIT</h3>
          <p className="eyebrow accent">
            {isId ? "PENDIDIKAN" : "EDUCATION"}
          </p>

          <div className="education-row">
            <strong>Universitas Andalas (UNAND)</strong>
            <span>SEMESTER 5 · GPA 3.45</span>
            <p>
              {isId
                ? "S1 Sistem Informasi · Fakultas Teknologi Informasi (FTI). Fokus pada Software Development, Basis Data & Analisis Sistem."
                : "B.Sc. in Information Systems · Faculty of Information Technology. Focus on Software Development, Databases & System Analysis."}
            </p>
          </div>

          <div className="education-row">
            <strong>UKM Neo Telemetri UNAND</strong>
            <span>WEB PROGRAMMING</span>
            <p>
              {isId
                ? "Organizing Committee Staff (Sub-Divisi Web Programming) & Backend Mentor Open Recruitment 15."
                : "Organizing Committee Staff (Web Programming Sub-Division) & Backend Mentor for Open Recruitment 15."}
            </p>
          </div>

          <div className="education-row">
            <strong>Core Focus Areas</strong>
            <span>TRACK</span>
            <p>
              Full-Stack Web · Backend REST API · System Analysis (SDLC / UML /
              ERD) · Agentic AI Workflows
            </p>
          </div>

          <p className="eyebrow accent skills-heading">ENGINEERING TOOLKIT</p>
          <div className="skill-tags">
            {[
              "TypeScript",
              "React",
              "Next.js",
              "Node.js",
              "Express.js",
              "Prisma ORM",
              "MySQL",
              "Tailwind CSS",
              "Strapi CMS",
              "Docker",
              "REST API",
              "Agentic AI",
            ].map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </Reveal>

        {/* Column 2: Process 01-05 */}
        <div className="process-panel">
          <Reveal>
            <h3 className="panel-heading">FROM REQUIREMENT TO DEPLOYMENT</h3>
          </Reveal>
          <div className="process-list">
            <div className="process-track">
              <motion.div style={{ scaleY: enabled ? scrollYProgress : 1 }} />
            </div>
            {processSteps.map(([num, title, text], i) => (
              <Reveal key={num} className="process-row" delay={i * 0.035}>
                <span className="process-num display">{num}</span>
                <span className="process-node" />
                <div>
                  <h4>{title}</h4>
                  <p>{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Column 3: Cobalt Blue Editorial Quote Panel */}
        <Reveal className="quote-panel">
          <span className="quote-mark display">“</span>
          <blockquote>
            {isId ? (
              <>
                Dari analisis
                <br />
                proses bisnis,
                <br />
                <em>
                  sampai arsitektur
                  <br />
                  web &amp; backend yang andal.
                </em>
              </>
            ) : (
              <>
                From business
                <br />
                process analysis,
                <br />
                <em>
                  to reliable web &amp;
                  <br />
                  backend architecture.
                </em>
              </>
            )}
          </blockquote>
          <span className="handwriting">Sheva Ramadhan</span>
          <div className="quote-bottom">
            LET’S BUILD
            <br />
            SYSTEMS THAT SCALE.
            <span className="quote-symbol" aria-hidden="true">
              ✳
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Journey() {
  const { lang } = useLanguage();
  const isId = lang === "id";
  const [open, setOpen] = useState<number | null>(0);

  const experiences = isId
    ? [
        {
          date: "DES 2025 · SEKARANG",
          title: "Organizing Committee Staff (Web Programming Sub-Division)",
          place: "UKM Neo Telemetri — Universitas Andalas",
          text: "Aktif mengembangkan aplikasi web institusional dan organisasi, termasuk SAPS UNAND (Student Activities Performance System) dan Sistem Presensi Internal berbasis RFID untuk piket pengurus, serta berkolaborasi merancang RESTful API dan integrasi basis data relasional.",
        },
        {
          date: "MEI 2026 – JUN 2026",
          title: "Backend Mentor / Trainer (Open Recruitment 15)",
          place: "UKM Neo Telemetri — Universitas Andalas",
          text: "Menyusun modul pelatihan backend secara komprehensif serta membimbing calon anggota baru dalam memahami konsep arsitektur backend, pengembangan REST API, dan integrasi basis data relasional.",
        },
        {
          date: "AGU 2024 · SEKARANG",
          title: "Mahasiswa S1 Sistem Informasi (IPK 3.45/4.00)",
          place: "Fakultas Teknologi Informasi — Universitas Andalas",
          text: "Membangun fondasi pengembangan perangkat lunak, perancangan basis data relasional, analisis sistem (SDLC/UML/ERD), serta aktif berkompetisi di tingkat nasional (Finalis GEMASTIK XIX & Juara 2 Hackathon CORE3D 2026).",
        },
      ]
    : [
        {
          date: "DEC 2025 · PRESENT",
          title: "Organizing Committee Staff (Web Programming Sub-Division)",
          place: "UKM Neo Telemetri — Universitas Andalas",
          text: "Actively contribute to developing institutional and organizational web applications, including SAPS UNAND (Student Activities Performance System) and an RFID-based Internal Attendance System (Piket), collaborating on RESTful APIs and relational database design.",
        },
        {
          date: "MAY 2026 – JUN 2026",
          title: "Backend Mentor / Trainer (Open Recruitment 15)",
          place: "UKM Neo Telemetri — Universitas Andalas",
          text: "Designed and authored comprehensive Backend Modules for Open Recruitment training sessions and mentored new members in backend architecture, REST API development, and relational database integration.",
        },
        {
          date: "AUG 2024 · PRESENT",
          title: "B.Sc. Information Systems Student (GPA 3.45/4.00)",
          place: "Faculty of Information Technology — Universitas Andalas",
          text: "Building core expertise in full-stack web engineering, relational database design, and system analysis (SDLC/UML/ERD), alongside national tech competitions (GEMASTIK XIX Finalist & 2nd Place Winner at Hackathon CORE3D 2026).",
        },
      ];

  const pillars = [
    {
      title: "Full-Stack Web Engineering",
      sub: "TypeScript · React · Next.js · Vite",
    },
    {
      title: "Backend & RESTful APIs",
      sub: "Node.js · Express · Prisma ORM · Strapi",
    },
    {
      title: "System Analysis & Architecture",
      sub: "SDLC · UML · ERD · RBAC / ACL",
    },
    {
      title: "Database & Modern Workflow",
      sub: "MySQL · Docker · Agentic AI Workflows",
    },
  ];

  return (
    <section id="experience" className="journey section-wrap">
      <Reveal className="section-heading">
        <div>
          <span className="eyebrow">04 / THE JOURNEY</span>
          <h2>
            {isId
              ? "PERJALANAN & FOKUS TEKNIS"
              : "EXPERIENCE & TECHNICAL TRACK"}
            <span className="accent">.</span>
          </h2>
        </div>
        <a className="text-link" href="#contact">
          {isId ? "DISKUSI KOLABORASI" : "DISCUSS COLLABORATION"}
          <ArrowUpRight size={17} />
        </a>
      </Reveal>

      <div className="journey-grid">
        <div className="experience-list">
          {experiences.map((job, i) => (
            <Reveal
              className={`experience-row ${open === i ? "is-open" : ""}`}
              key={job.title}
            >
              <button
                type="button"
                aria-expanded={open === i}
                aria-controls={`job-${i}`}
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="experience-date">{job.date}</span>
                <span>
                  <h3>{job.title}</h3>
                  <span className="experience-place">{job.place}</span>
                </span>
                {open === i ? <Minus size={18} /> : <Plus size={18} />}
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    id={`job-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <p>{job.text}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </Reveal>
          ))}
        </div>

        <Reveal className="awards-panel">
          <p className="eyebrow">CORE COMPETENCIES</p>
          <h3 className="display">
            SOLID LOGIC.
            <br />
            <span className="accent">CLEAN SYSTEMS.</span>
          </h3>
          <div className="award-list">
            {pillars.map((item, i) => (
              <div key={item.title}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <span>
                  {item.title}
                  <small>{item.sub}</small>
                </span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Contact() {
  const { lang } = useLanguage();
  const isId = lang === "id";
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(
      `[${data.get("type")}] Kolaborasi / Proyek — ${data.get("name")}`
    );
    const body = encodeURIComponent(
      `Halo Sheva,\n\nSaya ${data.get("name")}.\nKategori: ${data.get("type")}\n\n${data.get("message")}`
    );
    window.location.href = `mailto:sheva08.ramadhan@gmail.com?subject=${subject}&body=${body}`;
    setSent(true);
  };

  return (
    <section id="contact" className="contact section-wrap">
      <div className="contact-grid">
        <Reveal className="contact-intro">
          <span className="eyebrow">05 / YOUR NEXT PROJECT</span>
          <h2 className="display">
            LET’S WORK
            <br />
            TOGETHER<span className="accent">.</span>
          </h2>
          <p>
            {isId ? (
              <>
                Tertarik berdiskusi mengenai peluang Kerja Praktik (KP) / magang
                Software Development, pengembangan web full-stack &amp; backend,
                atau kolaborasi sistem?
              </>
            ) : (
              <>
                Interested in discussing software engineering internships,
                full-stack web &amp; backend development, or system
                collaborations?
              </>
            )}
          </p>
          <Magnetic
            href="mailto:sheva08.ramadhan@gmail.com"
            className="contact-cta"
          >
            <span className="round-arrow">
              <ArrowUpRight size={20} />
            </span>
            {isId ? "KIRIM EMAIL SEKARANG" : "START A CONVERSATION"}
          </Magnetic>
        </Reveal>

        <Reveal className="contact-links" delay={0.1}>
          <a href="mailto:sheva08.ramadhan@gmail.com">
            <Mail />
            <span>
              <small>EMAIL</small>
              sheva08.ramadhan@gmail.com
            </span>
            <ArrowUpRight size={16} />
          </a>

          <a
            href="https://github.com/Shevaramadhan"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink />
            <span>
              <small>GITHUB</small>
              github.com/Shevaramadhan
            </span>
            <ArrowUpRight size={16} />
          </a>

          <a
            href="https://www.linkedin.com/in/sheva-ramadhan-903781321/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink />
            <span>
              <small>LINKEDIN</small>
              Sheva Ramadhan
            </span>
            <ArrowUpRight size={16} />
          </a>

          <div>
            <MapPin />
            <span>
              <small>BASED IN</small>
              Padang, Indonesia · Universitas Andalas
            </span>
          </div>
        </Reveal>

        <Reveal className="contact-reel" delay={0.2}>
          <a
            href="https://github.com/Shevaramadhan"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Buka repositori GitHub Sheva Ramadhan"
          >
            <div className="reel-screen">
              <span className="reel-screen-top">
                SHEVA®<span>WEB · BACKEND · ENTERPRISE</span>
              </span>
              <span className="reel-screen-title display">
                BUILD IT
                <br />
                <span>TO SCALE.</span>
              </span>
              <span className="play-circle">
                <ArrowUpRight size={18} />
              </span>
            </div>
            <span className="reel-caption">
              INSPECT SOURCE CODE ON GITHUB.
            </span>
          </a>
        </Reveal>
      </div>

      <Reveal>
        <details className="project-brief">
          <summary>
            {isId
              ? "Kirim brief proyek atau tawaran magang"
              : "Send a project brief or internship inquiry"}{" "}
            <Plus size={19} />
          </summary>
          <form onSubmit={handleSubmit}>
            <label>
              {isId ? "Nama Anda / Perusahaan" : "Your Name / Company"}
              <input
                name="name"
                required
                placeholder={isId ? "Nama atau instansi" : "Name or company"}
                autoComplete="name"
                maxLength={100}
              />
            </label>
            <label>
              {isId ? "Jenis Kebutuhan" : "Inquiry Type"}
              <select name="type">
                <option>Software Engineering Internship</option>
                <option>Full-Stack Web Development</option>
                <option>Backend &amp; REST API Engineering</option>
                <option>Enterprise System &amp; Database Design</option>
                <option>Other Collaboration</option>
              </select>
            </label>
            <label className="brief-message">
              {isId ? "Pesan / Detail Proyek" : "Message / Project Details"}
              <textarea
                name="message"
                required
                rows={3}
                placeholder={
                  isId
                    ? "Ceritakan kebutuhan sistem, ruang lingkup, atau jadwalnya…"
                    : "Tell me about the system requirements, scope, or timeline…"
                }
                maxLength={3000}
              />
            </label>
            <button className="solid-button" type="submit">
              {isId ? "Buka Draft Email" : "Open Email Draft"}{" "}
              <ArrowUpRight size={18} />
            </button>
            <p className="eyebrow muted" role="status">
              {sent
                ? isId
                  ? "Draft email telah disiapkan di aplikasi email Anda."
                  : "Email draft prepared in your mail client."
                : isId
                  ? "Form ini akan menyiapkan pesan langsung ke email Sheva."
                  : "This form prepares a direct message to Sheva’s email."}
            </p>
          </form>
        </details>
      </Reveal>
    </section>
  );
}

function ProjectDialog({
  project,
  onClose,
}: {
  project: PortfolioProject;
  onClose: () => void;
}) {
  const { lang } = useLanguage();
  const isId = lang === "id";
  const enabled = useContext(MotionContext);
  const images = getProjectImages(project);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (images.length > 1) {
        if (e.key === "ArrowRight") {
          setActiveImgIdx((prev) => (prev + 1) % images.length);
        } else if (e.key === "ArrowLeft") {
          setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, images.length]);

  const highlights = isId ? project.highlightsId : project.highlightsEn;

  return (
    <motion.div
      className="dialog-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="project-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        initial={enabled ? { y: 45, scale: 0.97 } : false}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        <div className="dialog-heading">
          <span className="eyebrow">
            {project.category} / {project.year}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="icon-button"
            aria-label="Tutup detail proyek"
          >
            <X size={18} />
          </button>
        </div>

        {images.length > 0 && (
          <div className="border-b border-[#1c2536] bg-[#05080f]">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#04060b]">
              <img
                src={images[activeImgIdx] || images[0]}
                alt={`${project.title} — Screenshot ${activeImgIdx + 1}`}
                className="h-full w-full object-contain"
              />

              <span className="absolute left-3.5 top-3.5 border border-[#3b82f6]/40 bg-[#07090e]/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#93c5fd]">
                {isId ? "Tangkapan Layar" : "Screenshot"} {activeImgIdx + 1} /{" "}
                {images.length}
              </span>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImgIdx(
                        (prev) => (prev - 1 + images.length) % images.length
                      )
                    }
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#3b82f6]/40 bg-[#07090e]/85 text-white transition hover:border-[#3b82f6] hover:bg-[#2563eb]"
                    aria-label="Gambar sebelumnya"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImgIdx((prev) => (prev + 1) % images.length)
                    }
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center border border-[#3b82f6]/40 bg-[#07090e]/85 text-white transition hover:border-[#3b82f6] hover:bg-[#2563eb]"
                    aria-label="Gambar berikutnya"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-t border-[#1c2536] bg-[#080c15] p-3">
                {images.map((imgSrc, idx) => (
                  <button
                    key={`${idx}-${imgSrc.slice(0, 24)}`}
                    type="button"
                    onClick={() => setActiveImgIdx(idx)}
                    className={`relative h-14 w-24 shrink-0 overflow-hidden border transition ${
                      idx === activeImgIdx
                        ? "border-[#3b82f6] ring-1 ring-[#3b82f6]"
                        : "border-[#1c2536] opacity-55 hover:opacity-90"
                    }`}
                  >
                    <img
                      src={imgSrc}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="border-b border-[#1c2536] bg-[#080c15] p-7 sm:p-10">
          <p className="eyebrow accent">SYSTEM ARCHITECTURE FLOW</p>
          <p className="display mt-3 text-3xl text-[#f2efeb] sm:text-5xl">
            {project.title}
          </p>
          <p className="mt-3 font-mono text-xs text-[#60a5fa] sm:text-sm">
            {project.architecture}
          </p>

          <div className="mt-6 grid gap-3 border-t border-[#1c2536] pt-5 sm:grid-cols-3">
            {highlights.map((h, i) => (
              <div
                key={h}
                className="border border-[#1c2536] bg-[#0c1220] p-3.5"
              >
                <span className="display text-lg text-[#3b82f6]">
                  0{i + 1}
                </span>
                <p className="mt-1 text-xs text-[#cbd5e1]">{h}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="dialog-description">
          <div>
            <h2 id="dialog-title" className="display">
              {project.title}
            </h2>
            <span className="accent">{project.role}</span>
            <p>{isId ? project.descriptionId : project.descriptionEn}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <span
                  key={s}
                  className="border border-[#243557] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#cbd5e1]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {project.liveUrl && (
              <a
                className="solid-button"
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ minHeight: "42px", padding: "10px 18px" }}
              >
                Live Demo <ExternalLink size={15} />
              </a>
            )}
            {project.repoUrl && (
              <a
                className="outline-button"
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub <ExternalLink size={15} />
              </a>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface LightboxItem {
  title: string;
  subtitle: string;
  badge: string;
  yearOrDate: string;
  description: string;
  imageUrl?: string;
  proofUrl?: string;
}

function RecognitionAndGallery({
  achievements,
  gallery,
  onSelectLightbox,
}: {
  achievements: AchievementItem[];
  gallery: GalleryItem[];
  onSelectLightbox: (item: LightboxItem) => void;
}) {
  const { lang } = useLanguage();
  const isId = lang === "id";
  const [achCategory, setAchCategory] = useState<string>("Semua");
  const [galCategory, setGalCategory] = useState<string>("Semua");

  const laurelPath =
    "M48 94C8 68 9 30 35 5M22 61C8 60 3 49 3 44c12 0 19 6 19 17zm-5-19C5 35 6 23 8 19c11 5 13 14 9 23zm7-20C15 12 20 3 24 0c7 8 6 16 0 22zM31 79C17 79 8 70 7 64c13-2 22 4 24 15zm-3-18c-5-10-2-19 7-25 5 11 1 20-7 25zm10 24c-6-11-4-20 5-27 6 9 5 20-5 27z";

  const achCategories = [
    "Semua",
    "Prestasi & Lomba",
    "Sertifikasi",
    "Akademik",
  ];
  const galCategories = [
    "Semua",
    "Kompetisi",
    "Proyek & Riset",
    "Kampus & Organisasi",
  ];

  const filteredAchievements = achievements.filter(
    (a) => achCategory === "Semua" || a.category === achCategory
  );
  const filteredGallery = gallery.filter(
    (g) => galCategory === "Semua" || g.category === galCategory
  );

  return (
    <section id="awards" className="recognition section-wrap">
      {/* Left Intro: Laurel Wreath & Recognition Summary (prompt.md) */}
      <Reveal className="recognition-intro">
        <span className="eyebrow">03 / RECOGNITION &amp; GALLERY</span>
        <h2 className="display">
          {isId ? (
            <>
              PRESTASI, LOMBA
              <br />
              <span className="accent">&amp; SERTIFIKASI.</span>
            </>
          ) : (
            <>
              THE WORK.
              <br />
              <span className="accent">THE RECOGNITION.</span>
            </>
          )}
        </h2>

        <div className="award-total">
          <svg viewBox="0 0 60 100" aria-hidden="true">
            <path d={laurelPath} fill="currentColor" />
          </svg>
          <span className="display">
            {String(achievements.length).padStart(2, "0")}
            <span>+</span>
          </span>
          <svg viewBox="0 0 60 100" aria-hidden="true">
            <g transform="translate(60 0) scale(-1 1)">
              <path d={laurelPath} fill="currentColor" />
            </g>
          </svg>
          <span className="award-total-label">
            {isId ? "PRESTASI & SERTIFIKASI" : "RECOGNITION & CERTS"}
          </span>
        </div>

        <p>
          {isId
            ? "Dokumentasi pencapaian kompetisi teknologi nasional serta sertifikasi kompetensi teknis di bidang basis data dan rekayasa perangkat lunak."
            : "Documented national technology competition milestones and verified technical certifications in database design and modern software engineering."}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          {achievements[0] && (
            <button
              type="button"
              className="text-link"
              onClick={() =>
                onSelectLightbox({
                  title: achievements[0].title,
                  subtitle: achievements[0].event,
                  badge: achievements[0].rank,
                  yearOrDate: achievements[0].year,
                  description: isId
                    ? achievements[0].descriptionId
                    : achievements[0].descriptionEn,
                  imageUrl: achievements[0].certificateImage,
                  proofUrl: achievements[0].proofUrl,
                })
              }
            >
              {isId ? "LIHAT DETAIL PENCAPAIAN" : "INSPECT RECOGNITION"}
              <ArrowUpRight size={17} />
            </button>
          )}
        </div>
      </Reveal>

      {/* Right List: Filterable Achievements & Awards */}
      <div className="recognition-list">
        <div className="recognition-list-head">
          <span>
            {isId
              ? "DAFTAR PRESTASI, LOMBA & SERTIFIKASI"
              : "SELECTED RECOGNITION & CERTIFICATIONS"}
          </span>
          <span>2024 – 2026</span>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {achCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setAchCategory(cat)}
              className={`border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition ${
                achCategory === cat
                  ? "border-[#3b82f6] bg-[#2563eb] text-white"
                  : "border-[#1e2d4a] bg-[#0a101d] text-[#94a0b4] hover:border-[#3b82f6] hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <ol>
          {filteredAchievements.map((award, i) => (
            <li key={award.id}>
              <button
                type="button"
                className="recognition-row"
                onClick={() =>
                  onSelectLightbox({
                    title: award.title,
                    subtitle: award.event,
                    badge: `${award.category} · ${award.rank}`,
                    yearOrDate: award.year,
                    description: isId
                      ? award.descriptionId
                      : award.descriptionEn,
                    imageUrl: award.certificateImage,
                    proofUrl: award.proofUrl,
                  })
                }
              >
                <span className="award-index">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3>{award.title}</h3>
                  <p>{award.event}</p>
                </div>
                <span className="award-rank-badge">{award.rank}</span>
                <span className="award-year display">{award.year}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* Bottom Visual Gallery: Dokumentasi Lomba, Sertifikat & Kegiatan */}
      <div className="gallery-subsection">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow accent">
              VISUAL ARCHIVE // DOKUMENTASI &amp; GALERI
            </span>
            <h3 className="display mt-2 text-2xl tracking-tight text-[#f2efeb] sm:text-4xl">
              {isId
                ? "GALERI KEGIATAN, LOMBA & DOKUMENTASI SISTEM."
                : "COMPETITIONS, MOMENTS & SYSTEM DOCUMENTATION."}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {galCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGalCategory(cat)}
                className={`border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition ${
                  galCategory === cat
                    ? "border-[#3b82f6] bg-[#2563eb] text-white"
                    : "border-[#1e2d4a] bg-[#0a101d] text-[#94a0b4] hover:border-[#3b82f6] hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="gallery-grid">
          {filteredGallery.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className="gallery-card"
              onClick={() =>
                onSelectLightbox({
                  title: item.title,
                  subtitle: item.location,
                  badge: item.category,
                  yearOrDate: item.date,
                  description: isId ? item.captionId : item.captionEn,
                  imageUrl: item.imageUrl,
                })
              }
            >
              <div className="gallery-thumb">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                />
                <span className="project-type">
                  FIG. {String(idx + 1).padStart(2, "0")} · {item.category}
                </span>
              </div>
              <div className="gallery-meta">
                <div className="flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-wider text-[#60a5fa]">
                  <span>{item.location}</span>
                  <span>{item.date}</span>
                </div>
                <h4 className="text-sm font-bold uppercase tracking-tight text-[#f2efeb]">
                  {item.title}
                </h4>
                <p className="line-clamp-2 text-xs text-[#94a0b4]">
                  {isId ? item.captionId : item.captionEn}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function LightboxDialog({
  item,
  onClose,
}: {
  item: LightboxItem;
  onClose: () => void;
}) {
  const enabled = useContext(MotionContext);

  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      className="dialog-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className="project-dialog"
        role="dialog"
        aria-modal="true"
        initial={enabled ? { y: 40, scale: 0.97 } : false}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ duration: 0.32, ease: EASE }}
      >
        <div className="dialog-heading">
          <span className="eyebrow">
            {item.badge} / {item.yearOrDate}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="icon-button"
            aria-label="Tutup pratinjau"
          >
            <X size={18} />
          </button>
        </div>

        {item.imageUrl && (
          <div className="flex max-h-[62vh] items-center justify-center border-b border-[#1c2536] bg-[#060911] p-4">
            <img
              src={item.imageUrl}
              alt={item.title}
              className="max-h-[56vh] w-auto object-contain"
            />
          </div>
        )}

        <div className="dialog-description">
          <div>
            <h2 className="display">{item.title}</h2>
            <span className="accent">{item.subtitle}</span>
            <p>{item.description}</p>
          </div>
          {item.proofUrl && (
            <a
              className="outline-button"
              href={item.proofUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Bukti / Sertifikat <ExternalLink size={15} />
            </a>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function EditorialPortfolio() {
  const reduced = useReducedMotion();
  const [motionOn, setMotionOn] = useState(true);
  const [cmsData, setCmsData] = useState<PortfolioCMSData>(INITIAL_CMS_DATA);
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);
  const [selectedLightbox, setSelectedLightbox] =
    useState<LightboxItem | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sheva-motion");
      if (saved === "off") setMotionOn(false);
    } catch {
      // ignore storage errors
    }

    const loadCms = async () => {
      let localOverride: PortfolioCMSData | null = null;
      try {
        const rawLocal = localStorage.getItem(CMS_STORAGE_KEY);
        if (rawLocal) {
          localOverride = JSON.parse(rawLocal) as PortfolioCMSData;
          setCmsData(localOverride);
        }
      } catch {
        // ignore local parse error
      }

      try {
        const res = await fetch("/api/cms", { cache: "no-store" });
        if (res.ok) {
          const json = (await res.json()) as {
            ok: boolean;
            data?: PortfolioCMSData;
          };
          if (json.ok && json.data) {
            const serverTime = Date.parse(json.data.updatedAt || "");
            const localTime = localOverride
              ? Date.parse(localOverride.updatedAt || "")
              : 0;
            if (!localOverride || serverTime >= localTime) {
              setCmsData(json.data);
            }
          }
        }
      } catch {
        // fallback to current state
      }
    };

    loadCms();

    const onStorage = () => {
      loadCms();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("sheva-cms-updated", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("sheva-cms-updated", onStorage);
    };
  }, []);

  const enabled = motionOn && !reduced;

  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? "on" : "off";
  }, [enabled]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("swarm") === "1") {
        const timer = window.setTimeout(() => {
          triggerSwarmBuild();
        }, 900);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 28,
    restDelta: 0.001,
  });

  const toggleMotion = () => {
    const next = !motionOn;
    setMotionOn(next);
    try {
      localStorage.setItem("sheva-motion", next ? "on" : "off");
    } catch {
      // ignore
    }
  };

  return (
    <MotionContext.Provider value={enabled}>
      <MotionConfig
        reducedMotion={enabled ? "user" : "always"}
        transition={{ ease: EASE }}
      >
        <a className="skip-link" href="#portfolio">
          Lewati ke karya
        </a>
        <motion.div
          className="reading-progress"
          style={{ scaleX: enabled ? progress : scrollYProgress }}
        />
        <Header enabled={enabled} onToggleMotion={toggleMotion} />
        <main>
          <Hero
            featuredProject={cmsData.projects[0]}
            onSelectProject={setSelectedProject}
          />
          <Portfolio
            projects={cmsData.projects}
            onSelectProject={setSelectedProject}
          />
          <SkillsSection />
          <RecognitionAndGallery
            achievements={cmsData.achievements}
            gallery={cmsData.gallery}
            onSelectLightbox={setSelectedLightbox}
          />
          <About />
          <Journey />
          <Contact />
        </main>
        <footer className="footer">
          <a className="wordmark" href="#home">
            SHEVA<span>®</span>
          </a>
          <span>
            © 2026 SHEVA RAMADHAN · INFORMATION SYSTEMS, UNIVERSITAS ANDALAS.
          </span>
          <div>
            <a
              href="https://github.com/Shevaramadhan"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Sheva Ramadhan"
            >
              <ExternalLink size={16} />
            </a>
            <a
              href="mailto:sheva08.ramadhan@gmail.com"
              aria-label="Email Sheva Ramadhan"
            >
              <Mail size={16} />
            </a>
            <a href="#home" aria-label="Kembali ke atas">
              <ArrowUpRight size={18} />
            </a>
          </div>
        </footer>
        <AnimatePresence>
          {selectedProject && (
            <ProjectDialog
              key={selectedProject.id}
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
            />
          )}
          {selectedLightbox && (
            <LightboxDialog
              key={selectedLightbox.title}
              item={selectedLightbox}
              onClose={() => setSelectedLightbox(null)}
            />
          )}
        </AnimatePresence>
      </MotionConfig>
    </MotionContext.Provider>
  );
}

