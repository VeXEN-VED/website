import React, { useState } from "react";
import { motion } from "framer-motion";

interface Milestone {
  phase: string;
  term: string;
  title: string;
  summary: string;
  focus: string;
}

const MILESTONES: Milestone[] = [
  {
    phase: "01",
    term: "2026 · Sem 1",
    title: "Started B.Tech CSE at SVNIT Surat",
    summary:
      "Stepped into college life with big ambitions—picking up C fundamentals, exploring Surat, learning guitar chords, and building a rhythm.",
    focus: "CSE Core · C Basics · Campus Life",
  },
  {
    phase: "02",
    term: "2026 · First Wins",
    title: "Hackathons, DataQuest & Stage Nights",
    summary:
      "Technical Analyst for Team New Birds on CareGrid India (SIH), competed in NEXUS OptiML DataQuest, placed 5th/226 in Treasure Hunt, and won 3rd prize in Freshers Dance.",
    focus: "SIH · OptiML · 5th/226 · 3rd in Dance",
  },
  {
    phase: "03",
    term: "2026–27 · Year 1",
    title: "Shipping This Portfolio & Daily Habits",
    summary:
      "Built this interactive site with a 35+ language Hello engine, Liquid Glass lyrics island, and aurora beat sync. Focusing on consistency, communication, C, Linux, and my first ₹5,000 milestone.",
    focus: "Consistency · DSA · First ₹5k Goal",
  },
  {
    phase: "04",
    term: "2027–29 · Years 2–3",
    title: "Python, ML, Startups & Global Circle",
    summary:
      "Growing stronger technically across Python, GitHub, and AI/ML while making global connections, stepping on stage more, and building products people actually use.",
    focus: "ML & AI · Startups · Creator Voice",
  },
  {
    phase: "05",
    term: "2030 · SVNIT '30",
    title: "Graduation, Freedom & The Open Road",
    summary:
      "Graduating from SVNIT Surat CSE in 2030—becoming someone I'm genuinely proud of, traveling the world with family, and chasing meaningful independence.",
    focus: "B.Tech CSE '30 · Travel & Freedom",
  },
];

export const JourneySection: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState(1);

  return (
    <section
      id="journey"
      className="relative py-20 sm:py-28 px-[clamp(1rem,4vw,2.5rem)] border-t border-white/10"
    >
      <div className="mx-auto max-w-[1240px] space-y-12">
        <div className="flex flex-col gap-3 max-w-2xl">
          <p className="font-mono text-xs tracking-[0.18em] text-[#f7b538]">
            05 · Journey · SVNIT CSE &apos;30
          </p>
          <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.25rem)] leading-[0.95] tracking-tight text-[#f7f0d8] text-balance">
            Road to SVNIT &apos;30
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Real chapters so far and the direction ahead—from first-year CSE labs and hackathons in Surat to building something of my own.
          </p>
        </div>

        <div className="divide-y divide-white/10 border-y border-white/10">
          {MILESTONES.map((step, idx) => {
            const active = selectedIndex === idx;
            return (
              <motion.button
                key={step.phase}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
                className={`w-full cursor-pointer py-6 text-left transition-colors px-2 sm:px-4 rounded-xl ${
                  active ? "bg-white/[0.035]" : "hover:bg-white/[0.02]"
                }`}
              >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-baseline">
                  <div className="md:col-span-3 flex items-baseline gap-3">
                    <span
                      className={`font-display text-2xl sm:text-3xl tabular-nums transition-colors ${
                        active ? "text-[#f7b538]" : "text-zinc-600"
                      }`}
                    >
                      {step.phase}
                    </span>
                    <span className="font-mono text-xs text-zinc-400 whitespace-nowrap">
                      {step.term}
                    </span>
                  </div>

                  <div className="md:col-span-5 space-y-1.5">
                    <h3
                      className={`text-lg sm:text-xl font-semibold transition-colors ${
                        active ? "text-[#f7f0d8]" : "text-zinc-200"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-400 max-w-xl">
                      {step.summary}
                    </p>
                  </div>

                  <div className="md:col-span-4 md:text-right">
                    <span className="font-mono text-[11px] text-zinc-400">
                      {step.focus}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
