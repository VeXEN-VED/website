import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface StoryPin {
  id: string;
  title: string;
  date: string;
  note: string;
  badge: string;
  desc: string;
  highlights: string[];
  stack: string;
  rotate: number;
  image?: string;
  tint: string;
  // Grid coordinates for desktop corkboard layout + SVG string anchors (%)
  colClass: string;
  pinX: number;
  pinY: number;
  cardTop: number;
  cardLeft: number;
}

const STORY_PINS: StoryPin[] = [
  {
    id: "caregrid",
    title: "CareGrid India",
    date: "SIH · 2026",
    note: "first real hackathon sprint",
    badge: "Team New Birds",
    desc: "Smart India Hackathon build with Team New Birds. Worked as the Technical Analyst mapping solution architecture, flows, and team features under tight deadlines.",
    highlights: [
      "Technical Analyst on Team New Birds during Smart India Hackathon.",
      "Translated problem statements into clean system architecture.",
      "Real taste of building with a team as a first-year CSE student.",
    ],
    stack: "Technical Analysis · Architecture · SIH",
    rotate: -2.2,
    image: "/src/assets/images/editorial_builder_desk_1798306437972.jpg",
    tint: "#1e293b",
    colClass: "",
    pinX: 25,
    pinY: 18,
    cardTop: 8,
    cardLeft: 12,
  },
  {
    id: "optiml",
    title: "NEXUS OptiML",
    date: "DataQuest · 2026",
    note: "learning by jumping in",
    badge: "SVNIT Surat",
    desc: "Participated in the OptiML DataQuest competition, diving headfirst into Python, data intuition, and optimization trade-offs.",
    highlights: [
      "Explored analytical problem solving and ML workflows.",
      "Sparked my goal to grow strong in Python and Machine Learning.",
      "Showed up early instead of waiting to know everything.",
    ],
    stack: "Python · Data Analysis · ML Basics",
    rotate: 2.5,
    tint: "#312e81",
    colClass: "",
    pinX: 70,
    pinY: 22,
    cardTop: 12,
    cardLeft: 58,
  },
  {
    id: "dance",
    title: "Freshers Dance",
    date: "3rd Prize · Stage",
    note: "learning the moonwalk next",
    badge: "SVNIT Stage",
    desc: "Performed live on the college stage and walked away with 3rd Prize—proving college is about way more than just late-night code.",
    highlights: [
      "Won 3rd prize in college Freshers dance performance.",
      "Built huge confidence stepping in front of a crowd.",
      "Currently practicing to nail the Michael Jackson moonwalk.",
    ],
    stack: "Stage Presence · Dance · Confidence",
    rotate: -4.2,
    image: "/src/assets/images/editorial_stage_lights_1798306439193.jpg",
    tint: "#3f2213",
    colClass: "",
    pinX: 21,
    pinY: 54,
    cardTop: 44,
    cardLeft: 8,
  },
  {
    id: "treasure",
    title: "Treasure Hunt",
    date: "5th / 226 Teams",
    note: "pure chaos & teamwork",
    badge: "Campus Win",
    desc: "Finished 5th out of 226 competing teams across campus—solving clues fast, running everywhere, and working cleanly with the squad.",
    highlights: [
      "Top 5 finish out of 226 teams across SVNIT.",
      "Sharp teamwork, speed, and creative clue cracking.",
      "One of the best memories from first year so far.",
    ],
    stack: "Problem Solving · Strategy · Teamwork",
    rotate: 3.1,
    tint: "#0f3d33",
    colClass: "",
    pinX: 50,
    pinY: 66,
    cardTop: 52,
    cardLeft: 38,
  },
  {
    id: "dream",
    title: "The Open Road",
    date: "SVNIT '30 → World",
    note: "parents + Porsche 911",
    badge: "North Star",
    desc: "The real reason behind every late night: building something of my own, traveling the world with family, and enjoying freedom without limits.",
    highlights: [
      "Goal: build startups/products instead of depending only on a salary.",
      "Take my parents around the world and earn independence.",
      "Own a Porsche 911 someday—inspired by late-night Forza drives.",
    ],
    stack: "Startups · Global Travel · Freedom",
    rotate: -3.2,
    image: "/src/assets/images/editorial_porsche_road_1798306438518.jpg",
    tint: "#1f2937",
    colClass: "",
    pinX: 79,
    pinY: 62,
    cardTop: 50,
    cardLeft: 69,
  },
];

export const PinnedStoryboardSection: React.FC = () => {
  const [selected, setSelected] = useState<StoryPin | null>(null);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  return (
    <section
      id="journey"
      className="relative overflow-x-clip bg-[#efeee9] text-[#171717] py-20 sm:py-28 px-[clamp(1rem,4vw,2.5rem)] border-y border-black/10"
    >
      {/* Subtle paper grain texture */}
      <div className="film-grain pointer-events-none absolute inset-0 opacity-[0.07]" />

      {/* Top-right masking tape scrap (exact Ref 2 detail!) */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute top-8 right-12 h-14 w-48 rotate-[28deg] bg-[#c9cdb4]/75 shadow-sm"
        style={{
          clipPath: "polygon(2% 4%, 98% 0%, 96% 96%, 0% 92%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1200px] space-y-10">
        {/* Heading + handwritten doodle */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-1.5">
            <p className="font-mono text-xs tracking-[0.18em] text-[#6d4aff] uppercase">
              Pinned Board · SVNIT &apos;30
            </p>
            <h2 className="font-display text-[clamp(2.6rem,5.8vw,4.75rem)] leading-[0.92] tracking-tight text-[#141414]">
              BUILDS &amp; STORIES
            </h2>
          </div>
          <p className="font-hand text-2xl sm:text-3xl text-[#333] -rotate-2">
            tap any pinned polaroid for notes ↗
          </p>
        </div>

        {/* DESKTOP: True freeform pinned polaroid corkboard with SVG purple yarn strings */}
        <div className="hidden lg:block relative w-full h-[690px]">
          {/* Hand-drawn background loops & doodles */}
          <svg
            viewBox="0 0 1200 690"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            {/* Squiggle loop top-center */}
            <path
              d="M360 55 C390 10, 420 90, 445 45 C465 10, 505 80, 530 40 C550 15, 585 70, 610 38"
              stroke="#1f1f24"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Hand-drawn circle ring behind Freshers Dance */}
            <ellipse
              cx="235"
              cy="405"
              rx="155"
              ry="135"
              stroke="#202020"
              strokeWidth="1.2"
              opacity="0.55"
              transform="rotate(-8 235 405)"
            />
            <ellipse
              cx="240"
              cy="402"
              rx="162"
              ry="128"
              stroke="#202020"
              strokeWidth="1"
              opacity="0.4"
              transform="rotate(4 240 402)"
            />
            {/* Purple Yarn Connecting Pins 1 -> 2 -> 3 -> 4 -> 5 */}
            <path
              d="M 261 55 L 813 83 L 213 304 L 573 359 L 945 345"
              stroke="#6d4aff"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.88"
            />
          </svg>

          {/* Margin Handwritten Notes */}
          <span className="pointer-events-none absolute left-1 top-[26%] font-hand text-2xl text-[#1c1c1c] leading-tight -rotate-3">
            call 911,
            <br />
            first hackathon
          </span>
          <span className="pointer-events-none absolute left-[28%] top-[73%] font-hand text-2xl text-[#222] leading-tight rotate-2">
            still just
            <br />
            getting started
          </span>

          {/* Bottom-left editorial stamp mark (inspired by Ref 2) */}
          <div className="pointer-events-none absolute bottom-6 left-2">
            <p className="font-display text-4xl leading-[0.88] tracking-tight text-[#141414]">
              VED&apos;S
              <br />
              CHAPTERS
            </p>
            <p className="mt-1 font-mono text-[10px] tracking-[0.28em] text-zinc-600 uppercase">
              Designing Stories · SVNIT &apos;30
            </p>
          </div>

          {/* 5 Tilted Pinned Polaroid Cards */}
          {STORY_PINS.map((pin) => (
            <motion.button
              key={pin.id}
              type="button"
              onClick={() => setSelected(pin)}
              initial={{ opacity: 0, scale: 0.9, rotate: pin.rotate }}
              whileInView={{ opacity: 1, scale: 1, rotate: pin.rotate }}
              viewport={{ once: true, amount: 0.2 }}
              whileHover={{ scale: 1.05, rotate: 0, zIndex: 30 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              style={{
                top: `${pin.cardTop}%`,
                left: `${pin.cardLeft}%`,
              }}
              className="absolute w-[235px] cursor-pointer bg-white p-3 pb-4 text-left shadow-[0_18px_40px_rgba(0,0,0,0.18)] border border-black/5 transition-shadow hover:shadow-[0_26px_55px_rgba(0,0,0,0.28)]"
            >
              {/* Glossy purple pushpin */}
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 -translate-x-1/2 h-5 w-5 rounded-full bg-[radial-gradient(circle_at_35%_30%,#a78bfa,#5b21b6)] shadow-[0_4px_8px_rgba(0,0,0,0.35)] border border-white/40 z-20"
              />

              <div
                className="relative aspect-[4/3] w-full overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: pin.tint }}
              >
                {pin.image && !failedImgs[pin.id] ? (
                  <img
                    src={pin.image}
                    alt={pin.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImgs((prev) => ({ ...prev, [pin.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="p-4 text-center text-white">
                    <p className="font-mono text-[10px] uppercase tracking-widest opacity-70">
                      {pin.badge}
                    </p>
                    <p className="mt-1 font-display text-2xl leading-none">
                      {pin.title}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3 text-center">
                <p className="font-sans text-sm font-bold text-[#141414]">
                  {pin.title}
                </p>
                <p className="font-hand text-base text-zinc-600">
                  {pin.date}
                </p>
              </div>
            </motion.button>
          ))}
        </div>

        {/* MOBILE / TABLET: Clean staggered polaroid grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 lg:hidden">
          {STORY_PINS.map((pin) => (
            <button
              key={pin.id}
              type="button"
              onClick={() => setSelected(pin)}
              style={{ transform: `rotate(${pin.rotate * 0.45}deg)` }}
              className="relative cursor-pointer bg-white p-3 pb-4 text-left shadow-[0_14px_30px_rgba(0,0,0,0.16)] border border-black/5 active:scale-95 transition"
            >
              <span
                aria-hidden="true"
                className="absolute -top-2 left-1/2 -translate-x-1/2 h-4 w-4 rounded-full bg-[radial-gradient(circle_at_35%_30%,#a78bfa,#5b21b6)] shadow"
              />
              <div
                className="relative aspect-[4/3] w-full overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: pin.tint }}
              >
                {pin.image && !failedImgs[pin.id] ? (
                  <img
                    src={pin.image}
                    alt={pin.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImgs((prev) => ({ ...prev, [pin.id]: true }))
                    }
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="p-4 text-center text-white">
                    <p className="font-mono text-[10px] uppercase tracking-widest opacity-70">
                      {pin.badge}
                    </p>
                    <p className="mt-1 font-display text-2xl leading-none">
                      {pin.title}
                    </p>
                  </div>
                )}
              </div>
              <div className="mt-3 text-center">
                <p className="text-sm font-bold text-[#141414]">{pin.title}</p>
                <p className="font-hand text-base text-zinc-600">{pin.date}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Story Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl bg-[#f7f6f2] p-6 sm:p-8 text-[#151515] shadow-2xl"
            >
              <button
                type="button"
                aria-label="Close story"
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/8 text-zinc-700 hover:bg-black/15"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-xs text-[#6d4aff] uppercase tracking-wider">
                {selected.badge} · {selected.date}
              </p>
              <h3 className="mt-1.5 pr-8 font-display text-4xl leading-none text-[#141414]">
                {selected.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                {selected.desc}
              </p>
              <ul className="mt-5 space-y-2 border-t border-black/10 pt-4 text-sm text-zinc-800">
                {selected.highlights.map((h) => (
                  <li key={h}>— {h}</li>
                ))}
              </ul>
              <p className="mt-5 border-t border-black/10 pt-3 font-mono text-xs text-zinc-500">
                {selected.stack}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
