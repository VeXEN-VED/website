import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useMusicPlayer } from "@/src/components/audio/MusicPlayerContext";

interface VinylFav {
  letter: string;
  title: string;
  sub: string;
  note: string;
  dotColor: string;
  image?: string;
  angleDeg: number;
  tilt: number;
  cardStyle: React.CSSProperties;
}

const VINYL_FAVS: VinylFav[] = [
  {
    letter: "a.",
    title: "Late-Night Code Desk",
    sub: "SVNIT '30 · Building",
    note: "Quiet hours with C, Python, Linux, and shipping playful interactive websites from scratch.",
    dotColor: "#22c55e",
    image: "/src/assets/images/editorial_builder_desk_1798306437972.jpg",
    angleDeg: -135,
    tilt: -7,
    cardStyle: { top: "2%", left: "24%" },
  },
  {
    letter: "b.",
    title: "Porsche 911 & Drives",
    sub: "Forza · Open Road",
    note: "Dreaming of winding mountain passes, Forza sessions, and taking my parents around the world.",
    dotColor: "#3b82f6",
    image: "/src/assets/images/editorial_porsche_road_1798306438518.jpg",
    angleDeg: -35,
    tilt: 8,
    cardStyle: { top: "8%", right: "10%" },
  },
  {
    letter: "c.",
    title: "Freshers Stage Night",
    sub: "3rd Prize · Dance",
    note: "Loved stepping onto the college spotlight—now working toward the Michael Jackson moonwalk.",
    dotColor: "#ec4899",
    image: "/src/assets/images/editorial_stage_lights_1798306439193.jpg",
    angleDeg: 28,
    tilt: -5,
    cardStyle: { bottom: "8%", right: "12%" },
  },
  {
    letter: "d.",
    title: "Guitar & Soundtracks",
    sub: "Beginner · Chords",
    note: "Learning acoustic guitar one chord at a time while syncing favorite songs to my site.",
    dotColor: "#f59e0b",
    angleDeg: 135,
    tilt: 6,
    cardStyle: { bottom: "6%", left: "22%" },
  },
  {
    letter: "e.",
    title: "GTA & Game Worlds",
    sub: "Gaming · Design Eye",
    note: "Open-world games shaped how I think about interfaces—tactile, alive, and fun to explore.",
    dotColor: "#ef4444",
    angleDeg: 180,
    tilt: -6,
    cardStyle: { top: "40%", left: "3%" },
  },
  {
    letter: "f.",
    title: "Editing & Surat Cafes",
    sub: "Hobbies · Exploring",
    note: "Video editing experiments, appreciating photography framing, table tennis, and solo walks.",
    dotColor: "#8b5cf6",
    angleDeg: 0,
    tilt: 5,
    cardStyle: { top: "40%", right: "3%" },
  },
];

export const VinylScrapbookSection: React.FC = () => {
  const { isPlaying, eqBars, currentTrack, togglePlay } = useMusicPlayer();
  const [selected, setSelected] = useState<string>("a.");
  const activeFav = VINYL_FAVS.find((f) => f.letter === selected) || VINYL_FAVS[0];

  return (
    <section
      id="loadout"
      className="relative overflow-x-clip bg-[#f7f7f4] text-[#111111] py-20 sm:py-28 px-[clamp(1rem,4vw,2.5rem)] border-b border-black/10"
    >
      {/* Subtle scattered star dots (Ref 3 vibe) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-75">
        <span className="absolute top-10 left-[14%] h-2 w-2 rounded-full bg-[#ef4444]" />
        <span className="absolute top-16 left-[28%] h-2 w-2 rounded-full bg-[#eab308]" />
        <span className="absolute top-12 right-[22%] h-2 w-2 rounded-full bg-[#22c55e]" />
        <span className="absolute bottom-20 left-[16%] h-2 w-2 rounded-full bg-[#ec4899]" />
        <span className="absolute bottom-14 right-[20%] h-2 w-2 rounded-full bg-[#3b82f6]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1240px]">
        {/* Editorial corner headers (exact Ref 3 spirit) */}
        <div className="flex flex-wrap items-start justify-between gap-6 mb-10">
          <div className="space-y-2 max-w-xs">
            <p className="font-mono text-[10px] tracking-[0.2em] text-zinc-500 uppercase">
              Hobbies · Favorites · Mood
            </p>
            <h2 className="font-display text-[clamp(2.4rem,4.6vw,3.6rem)] leading-[0.9] tracking-tight text-[#111]">
              Lately I Love.
            </h2>
            <p className="text-xs leading-relaxed text-zinc-600">
              Every hobby has its value—shaping creativity, building identity, and turning everyday moments into something worth remembering.
            </p>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <p className="font-hand text-3xl text-[#111] leading-none">
              play the music,
            </p>
            <p className="font-hand text-3xl text-[#f59e0b] leading-none">
              make it classic!
            </p>
          </div>
        </div>

        {/* DESKTOP: Giant Spinning Vinyl Centerpiece + Orbiting Scrapbook Cards */}
        <div className="hidden lg:flex relative h-[560px] items-center justify-center">
          {/* Thin organic connecting loop behind the vinyl */}
          <svg
            viewBox="0 0 1100 560"
            className="pointer-events-none absolute inset-0 h-full w-full"
            fill="none"
          >
            <path
              d="M120 280 C 170 90, 420 50, 550 75 C 690 45, 930 100, 980 280 C 930 460, 700 505, 550 485 C 400 510, 175 450, 120 280 Z"
              stroke="#1b1b1b"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              opacity="0.35"
            />
          </svg>

          {/* CENTER SPINNING VINYL */}
          <div className="relative flex h-[390px] w-[390px] items-center justify-center">
            <motion.div
              animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
              transition={
                isPlaying
                  ? { repeat: Infinity, duration: 16, ease: "linear" }
                  : { duration: 0.6 }
              }
              className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_50%,#1f1f22_0%,#09090b_48%,#1e1e22_66%,#09090b_86%,#1a1a1d_100%)] shadow-[0_28px_70px_rgba(0,0,0,0.42)] border border-black/80"
            >
              {/* Subtle vinyl groove rings */}
              {[18, 30, 44, 58, 72].map((inset) => (
                <div
                  key={inset}
                  style={{ inset: `${inset}px` }}
                  className="pointer-events-none absolute rounded-full border border-white/[0.06]"
                />
              ))}

              {/* Radial letter dots on vinyl */}
              {VINYL_FAVS.map((fav) => {
                const rad = (fav.angleDeg * Math.PI) / 180;
                const r = 136;
                const x = 195 + Math.cos(rad) * r;
                const y = 195 + Math.sin(rad) * r;
                return (
                  <button
                    key={fav.letter}
                    type="button"
                    onClick={() => setSelected(fav.letter)}
                    style={{ left: x - 14, top: y - 14 }}
                    className={`absolute flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white text-[11px] font-bold text-black shadow transition hover:scale-125 ${
                      selected === fav.letter ? "ring-2 ring-[#f59e0b]" : ""
                    }`}
                  >
                    {fav.letter}
                  </button>
                );
              })}
            </motion.div>

            {/* White Center Label (does not spin, acts as live Play/Pause + waveform!) */}
            <button
              type="button"
              onClick={() => void togglePlay()}
              className="relative z-10 flex h-36 w-36 cursor-pointer flex-col items-center justify-center rounded-full bg-white text-center shadow-inner transition hover:scale-105 active:scale-95"
              title="Click vinyl to play or pause"
            >
              <span className="font-mono text-[9px] font-semibold tracking-[0.18em] text-zinc-500 uppercase">
                LATELY : FAVS
              </span>
              <div className="my-2 flex items-center justify-center gap-[3px] h-7">
                {[0, 1, 3, 5, 7, 9, 4, 2].map((b, i) => (
                  <span
                    key={i}
                    className="w-[3px] rounded-full bg-black transition-[height] duration-75"
                    style={{
                      height: isPlaying
                        ? `${Math.max(20, Math.min(100, Math.round((eqBars[b] ?? 0.35) * 100)))}%`
                        : `${[30, 55, 85, 45, 90, 60, 40, 28][i]}%`,
                    }}
                  />
                ))}
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-black">
                {isPlaying ? (
                  <>
                    <Pause className="h-3 w-3 fill-black" />
                    <span>Playing</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-black" />
                    <span>Spin Deck</span>
                  </>
                )}
              </span>
            </button>
          </div>

          {/* Orbiting Tilted Scrapbook Tiles */}
          {VINYL_FAVS.map((fav) => {
            const active = selected === fav.letter;
            return (
              <motion.button
                key={fav.letter}
                type="button"
                onClick={() => setSelected(fav.letter)}
                style={{ ...fav.cardStyle }}
                animate={{ rotate: active ? 0 : fav.tilt, scale: active ? 1.07 : 1 }}
                whileHover={{ rotate: 0, scale: 1.08, zIndex: 25 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={`absolute w-[178px] cursor-pointer overflow-hidden rounded-xl bg-white p-2 text-left shadow-[0_14px_32px_rgba(0,0,0,0.14)] border transition-colors ${
                  active ? "border-[#111] ring-2 ring-[#f59e0b]/60 z-20" : "border-black/10"
                }`}
              >
                {fav.image ? (
                  <img
                    src={fav.image}
                    alt={fav.title}
                    referrerPolicy="no-referrer"
                    className="h-24 w-full rounded-lg object-cover"
                  />
                ) : (
                  <div
                    className="flex h-20 w-full items-center justify-center rounded-lg font-display text-2xl text-white"
                    style={{ backgroundColor: fav.dotColor }}
                  >
                    {fav.letter}
                  </div>
                )}
                <div className="pt-2 px-0.5">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#111]">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: fav.dotColor }}
                    />
                    <span className="truncate">{fav.title}</span>
                  </p>
                  <p className="truncate font-mono text-[10px] text-zinc-500 mt-0.5">
                    {fav.sub}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* MOBILE / TABLET: Clean compact vinyl + grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:hidden">
          {VINYL_FAVS.map((fav) => (
            <button
              key={fav.letter}
              type="button"
              onClick={() => setSelected(fav.letter)}
              className={`cursor-pointer overflow-hidden rounded-xl bg-white p-2 text-left shadow border transition ${
                selected === fav.letter
                  ? "border-black ring-2 ring-[#f59e0b]/70"
                  : "border-black/10"
              }`}
            >
              {fav.image ? (
                <img
                  src={fav.image}
                  alt={fav.title}
                  referrerPolicy="no-referrer"
                  className="h-24 w-full rounded-lg object-cover"
                />
              ) : (
                <div
                  className="flex h-24 w-full items-center justify-center rounded-lg font-display text-3xl text-white"
                  style={{ backgroundColor: fav.dotColor }}
                >
                  {fav.letter}
                </div>
              )}
              <p className="mt-2 truncate text-xs font-bold text-[#111]">
                {fav.title}
              </p>
              <p className="truncate font-mono text-[10px] text-zinc-500">
                {fav.sub}
              </p>
            </button>
          ))}
        </div>

        {/* Active Note Strip below the Vinyl */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFav.letter}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="mt-10 mx-auto max-w-2xl rounded-2xl border border-black/10 bg-white px-6 py-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p className="font-mono text-xs text-zinc-500">
                {activeFav.letter} {activeFav.sub}
                <span className="mx-2">·</span>
                Now playing: {currentTrack.title}
              </p>
              <p className="mt-1 text-sm sm:text-[15px] font-medium text-[#141414]">
                {activeFav.note}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
