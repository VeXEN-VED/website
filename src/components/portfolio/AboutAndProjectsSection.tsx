import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";

interface AmbitionItem {
  num: string;
  title: string;
  caption: string;
  desc: string;
  image: string;
  imageAlt: string;
}

const AMBITIONS: AmbitionItem[] = [
  {
    num: "01",
    title: "Entrepreneurship",
    caption: "Building from scratch",
    desc: "Drawn to startups over just a paycheck. I want to build products, companies, and real technology of my own.",
    image: "/src/assets/images/editorial_builder_desk_1798306437972.jpg",
    imageAlt: "Dark wooden student desk at night with warm lamp and laptop",
  },
  {
    num: "02",
    title: "Technology",
    caption: "AI, Robotics & Systems",
    desc: "Curiosity across AI, robotics, hardware, aerospace, coding, and machine learning—getting sharper every semester.",
    image: "/src/assets/images/editorial_builder_desk_1798306437972.jpg",
    imageAlt: "Late night coding setup beside acoustic guitar in warm tungsten light",
  },
  {
    num: "03",
    title: "Freedom & Family",
    caption: "The long road ahead",
    desc: "Working toward true financial independence, taking my parents around the world, and earning a Porsche 911 along the way.",
    image: "/src/assets/images/editorial_porsche_road_1798306438518.jpg",
    imageAlt: "Silver Porsche 911 on a misty winding mountain pass at dusk",
  },
  {
    num: "04",
    title: "Travel & Stage",
    caption: "Global circle & presence",
    desc: "Explore new cities, build global connections, speak with confidence, and step onto stages as a creator and builder.",
    image: "/src/assets/images/editorial_stage_lights_1798306439193.jpg",
    imageAlt: "Dark auditorium stage lit by one dramatic warm spotlight",
  },
];

interface ProjectItem {
  num: string;
  title: string;
  meta: string;
  desc: string;
  year: string;
  highlights: string[];
  stack: string;
}

const PROJECTS: ProjectItem[] = [
  {
    num: "01",
    title: "CareGrid India (SIH)",
    meta: "Team New Birds · Technical Analyst",
    year: "2026",
    desc: "Smart India Hackathon project with Team New Birds, breaking down technical requirements, system flow, and solution architecture.",
    highlights: [
      "Worked as the Technical Analyst on Team New Birds during Smart India Hackathon.",
      "Mapped practical engineering workflows and supported feature planning with the squad.",
      "First major taste of building under hackathon pressure as a first-year CSE student.",
    ],
    stack: "Technical Analysis · System Planning · Team Hackathon",
  },
  {
    num: "02",
    title: "NEXUS OptiML DataQuest",
    meta: "Data & ML Competition · SVNIT",
    year: "2026",
    desc: "Stepped into the world of optimization and machine learning through competitive problem-solving alongside campus builders.",
    highlights: [
      "Explored data workflows, model intuition, and analytical trade-offs under time limits.",
      "Sparked a deeper goal to grow strong in Python, problem solving, and ML.",
      "Learning by showing up early instead of waiting until everything feels mastered.",
    ],
    stack: "Python · Data Analysis · Optimization Basics",
  },
  {
    num: "03",
    title: "Hello Stroke Engine",
    meta: "Bezier Math · 35+ Languages",
    year: "2026",
    desc: "Multilingual cursive 'hello' renderer using real arc-length math so every loop and stroke draws at natural pen speed.",
    highlights: [
      "Supports 35+ scripts including Hindi, Japanese, Korean, Hebrew Bezier JSON paths, and European accents.",
      "Computes true SVG path lengths with getTotalLength() for smooth, even draw pacing.",
      "Responds seamlessly to click, scroll, keyboard, and touch gestures.",
    ],
    stack: "React · TypeScript · Framer Motion · SVG & Bezier JSON",
  },
  {
    num: "04",
    title: "VedOS Console & Live Audio",
    meta: "Web Audio · Liquid Glass · .LRC Sync",
    year: "2026",
    desc: "Handheld console paired with spring-physics Dynamic Islands, synced lyrics, and a beat-reactive studio grid.",
    highlights: [
      "Keyboard-navigable Playdate-inspired console with D-pad screens and rotating crank skip.",
      "Bottom-center Liquid Glass lyrics island with custom audio uploads and .lrc karaoke sync.",
      "Adaptive per-band FFT normalization drives the studio spotlight, acoustic ticks, and EQ bars.",
    ],
    stack: "Web Audio API · Canvas 2D · Framer Motion · Tailwind CSS",
  },
];

export const AboutAndProjectsSection: React.FC = () => {
  const [activeAmbition, setActiveAmbition] = useState(2); // Lead with the Porsche dusk frame
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const currentAmbition = AMBITIONS[activeAmbition];
  const imgFailed = Boolean(failedImages[currentAmbition.image]);

  return (
    <section
      id="about"
      className="relative py-24 sm:py-32 px-[clamp(1rem,4vw,2.5rem)] border-t border-white/10"
    >
      <div className="mx-auto max-w-[1240px] space-y-28 sm:space-y-36">
        {/* 1. Asymmetric Editorial Manifesto — zero card clutter */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-end">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-mono tracking-[0.18em] text-[#f7b538]">
              01 · Profile
            </p>
            <h2 className="font-display text-[clamp(2.8rem,6.6vw,5.4rem)] leading-[0.92] tracking-tight text-[#f7f0d8] text-balance">
              Not a finished product. A work in progress.
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <p className="text-[15px] sm:text-base leading-[1.7] text-zinc-300 max-w-prose">
              I&apos;m Ved Patel, a first-year Computer Science student at{" "}
              <span className="text-white">SVNIT Surat (&apos;30)</span>. I want
              a life bigger than just grades and a safe package—building
              something valuable in tech, speaking with confidence in any room,
              and making my parents proud.
            </p>
            <p className="text-sm leading-[1.7] text-zinc-400 max-w-prose">
              Off the keyboard: open-world drives in GTA &amp; Forza, beginner
              guitar chords, dancing (3rd at Freshers), table tennis, editing,
              and quiet solo walks around Surat.
            </p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/10 pt-5 text-xs">
              <div>
                <dt className="text-zinc-500">University</dt>
                <dd className="mt-1 font-medium text-[#f7f0d8]">SVNIT Surat</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Program</dt>
                <dd className="mt-1 font-medium text-[#f7f0d8]">B.Tech CSE &apos;30</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Based in</dt>
                <dd className="mt-1 font-medium text-[#f7f0d8]">Surat, Gujarat</dd>
              </div>
              <div>
                <dt className="text-zinc-500">Currently</dt>
                <dd className="mt-1 font-medium text-[#f7f0d8]">First Year</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* 2. Interactive Editorial Ambitions Gallery (hairline index + moody Leica photography) */}
        <div className="space-y-10 border-t border-white/10 pt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono tracking-[0.18em] text-zinc-400">
                02 · Direction
              </p>
              <h2 className="font-display text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] text-[#f7f0d8] text-balance">
                Big Ambitions
              </h2>
            </div>
            <p className="text-xs text-zinc-500">
              Hover or select any line to shift the frame
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
            {/* Left: Clean hairline interactive index */}
            <div className="lg:col-span-6 divide-y divide-white/10 border-y border-white/10 flex flex-col justify-center">
              {AMBITIONS.map((item, idx) => {
                const isActive = idx === activeAmbition;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onMouseEnter={() => setActiveAmbition(idx)}
                    onFocus={() => setActiveAmbition(idx)}
                    onClick={() => setActiveAmbition(idx)}
                    className="group w-full cursor-pointer py-6 sm:py-7 text-left transition-colors"
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`font-mono text-xs tabular-nums transition-colors ${
                          isActive ? "text-[#f7b538]" : "text-zinc-600"
                        }`}
                      >
                        {item.num}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3
                            className={`text-xl sm:text-2xl font-semibold tracking-[-0.02em] transition-all duration-200 ${
                              isActive
                                ? "text-[#f7f0d8] translate-x-1"
                                : "text-zinc-400 group-hover:text-zinc-200"
                            }`}
                          >
                            {item.title}
                          </h3>
                          <span className="hidden sm:inline text-xs text-zinc-500 whitespace-nowrap shrink-0">
                            {item.caption}
                          </span>
                        </div>
                        <AnimatePresence initial={false}>
                          {isActive && (
                            <motion.p
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{
                                duration: 0.28,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className="overflow-hidden pt-2 text-sm leading-relaxed text-zinc-300 max-w-lg"
                            >
                              {item.desc}
                            </motion.p>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Unobstructed editorial photograph frame */}
            <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[360px] lg:min-h-0 overflow-hidden rounded-2xl bg-[#0b0b0d]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentAmbition.image + currentAmbition.num}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.99 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0"
                >
                  {!imgFailed ? (
                    <img
                      src={currentAmbition.image}
                      alt={currentAmbition.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [currentAmbition.image]: true,
                        }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 to-black text-zinc-500 text-sm">
                      {currentAmbition.title}
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] text-[#f7b538] tabular-nums">
                        {currentAmbition.num}
                      </p>
                      <p className="text-base font-medium text-[#f7f0d8]">
                        {currentAmbition.title}
                      </p>
                    </div>
                    <p className="text-xs text-zinc-300 text-right">
                      {currentAmbition.caption}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* 3. Selected Builds & Hackathons — Swiss monograph poster rows (zero box grid) */}
        <div className="space-y-10 border-t border-white/10 pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-mono tracking-[0.18em] text-zinc-400">
                03 · Selected Work
              </p>
              <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.25rem)] leading-[0.95] text-[#f7f0d8] text-balance">
                Builds &amp; Hackathons
              </h2>
            </div>
            <p className="text-xs text-zinc-500">
              Select a row for full notes
            </p>
          </div>

          <div className="divide-y divide-white/10 border-y border-white/10">
            {PROJECTS.map((project, idx) => (
              <motion.button
                key={project.num}
                type="button"
                onClick={() => setActiveProject(project)}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
                className="group w-full cursor-pointer py-7 sm:py-8 text-left transition-colors hover:bg-white/[0.02]"
              >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center px-1 sm:px-3">
                  <div className="md:col-span-5 flex items-baseline gap-4">
                    <span className="font-mono text-xs text-zinc-600 tabular-nums transition-colors group-hover:text-[#f7b538]">
                      {project.num}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#f7f0d8] transition-transform duration-200 group-hover:translate-x-1">
                      {project.title}
                    </h3>
                  </div>

                  <p className="md:col-span-5 text-sm text-zinc-400 leading-relaxed">
                    {project.meta}
                    <span className="mx-2 text-zinc-600">·</span>
                    <span className="tabular-nums">{project.year}</span>
                  </p>

                  <div className="md:col-span-2 flex md:justify-end">
                    <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition group-hover:text-white">
                      <span>Notes</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Project Detail Lightbox */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-[#0c0c0e] p-6 sm:p-8 text-[#f4efe6] shadow-2xl"
            >
              <button
                type="button"
                aria-label="Close project notes"
                onClick={() => setActiveProject(null)}
                className="absolute top-5 right-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/8 text-zinc-400 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-xs text-[#f7b538] tabular-nums">
                {activeProject.num} · {activeProject.year}
              </p>
              <h3 className="mt-2 pr-8 text-2xl font-semibold tracking-[-0.02em] text-[#f7f0d8]">
                {activeProject.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {activeProject.desc}
              </p>

              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm text-zinc-300">
                {activeProject.highlights.map((h) => (
                  <li key={h} className="leading-relaxed">
                    — {h}
                  </li>
                ))}
              </ul>

              <p className="mt-6 border-t border-white/10 pt-4 font-mono text-xs text-zinc-400">
                {activeProject.stack}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};