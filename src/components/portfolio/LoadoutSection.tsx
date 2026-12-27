import React, { useState } from "react";
import { motion } from "framer-motion";

type Category = "All" | "CSE Track" | "Web & Motion" | "Off-Screen";

interface LoadoutItem {
  name: string;
  category: Exclude<Category, "All">;
  level: number;
  stage: string;
  detail: string;
}

const LOADOUT: LoadoutItem[] = [
  {
    name: "C & DSA Path",
    category: "CSE Track",
    level: 52,
    stage: "Building",
    detail:
      "Getting solid on fundamentals, pointers, logic, and gearing up for data structures & algorithms.",
  },
  {
    name: "Python & ML",
    category: "CSE Track",
    level: 44,
    stage: "Exploring",
    detail:
      "Scripting basics and DataQuest curiosity, working step by step toward machine learning.",
  },
  {
    name: "Linux & GitHub",
    category: "CSE Track",
    level: 58,
    stage: "Practicing",
    detail:
      "Command-line habits, clean version control, and learning by shipping builds in public.",
  },
  {
    name: "React & TypeScript",
    category: "Web & Motion",
    level: 72,
    stage: "Shipping",
    detail:
      "Component state, responsive layouts, SVG/JSON geometry parsing, and tactile UI craft.",
  },
  {
    name: "Framer Motion & Glass",
    category: "Web & Motion",
    level: 78,
    stage: "Active",
    detail:
      "Spring physics, Dynamic Island morphs, Liquid Glass depth, and arc-length stroke engines.",
  },
  {
    name: "Web Audio FFT",
    category: "Web & Motion",
    level: 68,
    stage: "Active",
    detail:
      "Adaptive frequency normalization driving the acoustic studio grid, ticks, and live EQ bars.",
  },
  {
    name: "Guitar & Dance",
    category: "Off-Screen",
    level: 46,
    stage: "Growing",
    detail:
      "Beginner on guitar, 3rd prize in Freshers Dance, and determined to nail the moonwalk.",
  },
  {
    name: "GTA, Forza & Editing",
    category: "Off-Screen",
    level: 74,
    stage: "Daily",
    detail:
      "Open-world games and car drives, video editing, table tennis, and exploring Surat cafes.",
  },
];

const CATEGORIES: Category[] = ["All", "CSE Track", "Web & Motion", "Off-Screen"];

export const LoadoutSection: React.FC = () => {
  const [active, setActive] = useState<Category>("All");

  const filtered =
    active === "All" ? LOADOUT : LOADOUT.filter((i) => i.category === active);

  return (
    <section
      id="loadout"
      className="relative py-24 sm:py-32 px-[clamp(1rem,4vw,2.5rem)] border-t border-white/10"
    >
      <div className="mx-auto max-w-[1240px] space-y-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-2">
            <p className="font-mono text-xs tracking-[0.18em] text-[#f7b538]">
              04 · Toolkit
            </p>
            <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.25rem)] leading-[0.95] text-[#f7f0d8] text-balance">
              Current Loadout
            </h2>
          </div>

          {/* Minimal editorial underline tabs */}
          <div className="flex flex-wrap items-center gap-6 border-b border-white/10 pb-2 text-xs">
            {CATEGORIES.map((cat) => {
              const selected = active === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActive(cat)}
                  className={`relative cursor-pointer pb-2 -mb-[9px] font-medium transition whitespace-nowrap shrink-0 ${
                    selected ? "text-[#f7f0d8]" : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {cat}
                  {selected && (
                    <motion.span
                      layoutId="loadout-underline"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#f7b538]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean 2-column hairline ledger — zero boxed cards, zero rainbow bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 border-t border-white/10">
          {filtered.map((item, idx) => (
            <motion.div
              key={item.name}
              layout
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              className="py-6 border-b border-white/10 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-[#f7f0d8]">
                    {item.name}
                  </h3>
                  <span className="font-mono text-[11px] text-zinc-400 whitespace-nowrap shrink-0">
                    {item.stage}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-400 max-w-prose">
                  {item.detail}
                </p>
              </div>

              <div className="h-[2px] w-full overflow-hidden bg-white/10">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: item.level / 100 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: "left center" }}
                  className="h-full w-full bg-[#f7b538]/85"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};