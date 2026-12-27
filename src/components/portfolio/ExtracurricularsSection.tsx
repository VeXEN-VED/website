import React from "react";

interface RibbonConfig {
  text: string;
  bg: string;
  textColor: string;
  angle: string;
  direction: "left" | "right";
}

const RIBBONS: RibbonConfig[] = [
  {
    text: "FRESHERS DANCE · 3RD PRIZE · LEARNING THE MOONWALK ·",
    bg: "#c81e2b",
    textColor: "#f7f0d8",
    angle: "-2.1deg",
    direction: "left",
  },
  {
    text: "SIH CAREGRID INDIA · TEAM NEW BIRDS · TREASURE HUNT 5TH / 226 ·",
    bg: "#1d5fd6",
    textColor: "#f7f0d8",
    angle: "1.8deg",
    direction: "right",
  },
  {
    text: "GTA & FORZA DRIVES · BEGINNER GUITAR · TABLE TENNIS · EDITING ·",
    bg: "#b87408",
    textColor: "#f7f0d8",
    angle: "-1.4deg",
    direction: "left",
  },
  {
    text: "SVNIT CSE '30 · NEXUS OPTIML DATAQUEST · EXPLORING SURAT ·",
    bg: "#099250",
    textColor: "#f7f0d8",
    angle: "2.1deg",
    direction: "right",
  },
];

export const ExtracurricularsSection: React.FC = () => {
  return (
    <section
      id="clubs"
      className="relative overflow-x-clip overflow-y-hidden bg-[#22200d] py-20 sm:py-28 border-y border-white/10"
    >
      <div className="mx-auto max-w-[1160px] px-[clamp(1rem,4vw,2.5rem)] text-center mb-12 sm:mb-16">
        <h2 className="font-display text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.95] tracking-tight text-[#f7f0d8] text-balance">
          EXTRACURRICULARS
        </h2>
        <p className="mt-3 font-sans italic text-sm sm:text-base text-[#e6dfc8]/80">
          Proof I sometimes unplug from the Matrix.
        </p>
      </div>

      {/* 4 Tilted Scrolling Ribbons */}
      <div className="space-y-4 sm:space-y-5">
        {RIBBONS.map((ribbon, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: ribbon.bg,
              color: ribbon.textColor,
              transform: `rotate(${ribbon.angle}) scale(1.06)`,
            }}
            className="w-full py-2.5 sm:py-3 shadow-[0_8px_24px_rgba(0,0,0,0.45)] overflow-hidden"
          >
            <div
              className={
                ribbon.direction === "left"
                  ? "animate-marquee-left"
                  : "animate-marquee-right"
              }
            >
              {Array.from({ length: 6 }).map((_, repeatIdx) => (
                <span
                  key={repeatIdx}
                  className="font-display text-[clamp(1.25rem,2.6vw,2.25rem)] tracking-wide uppercase px-4 whitespace-nowrap"
                >
                  {ribbon.text}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};