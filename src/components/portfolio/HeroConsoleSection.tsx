import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Waves,
  ExternalLink,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { HelloAnimation } from "@/src/components/hello";
import { useMusicPlayer } from "@/src/components/audio/MusicPlayerContext";

type ConsoleScreen = "player" | "about" | "quests" | "visualizer";
const SCREENS: ConsoleScreen[] = ["player", "about", "quests", "visualizer"];

const MINI_QUESTS = [
  { name: "CareGrid India · SIH", sub: "Team New Birds · Technical Analyst" },
  { name: "Hello Stroke Engine", sub: "35+ Languages · Smooth Bezier" },
  { name: "VedOS Stereo Deck", sub: "Liquid Glass Island + Aurora Sync" },
];

export const HeroConsoleSection: React.FC = () => {
  const {
    tracks,
    trackIndex,
    currentTrack,
    isPlaying,
    beatSyncMode,
    playerMode,
    beatPulse,
    eqBars,
    togglePlay,
    nextTrack,
    prevTrack,
    toggleBeatSync,
    setPlayerMode,
    beatSyncStatus,
    beatSyncProgress,
    triggerBeatCalibration,
    liveBpm,
  } = useMusicPlayer();

  const [crankAngle, setCrankAngle] = useState(0);
  const [screenIndex, setScreenIndex] = useState(0);
  const [questIndex, setQuestIndex] = useState(0);

  const activeScreen = SCREENS[screenIndex];

  const nextScreen = () => setScreenIndex((i) => (i + 1) % SCREENS.length);
  const prevScreen = () =>
    setScreenIndex((i) => (i - 1 + SCREENS.length) % SCREENS.length);

  // Full keyboard support: Arrow keys navigate tracks/screens, Space toggles play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "ArrowRight") {
        if (activeScreen === "quests") {
          setQuestIndex((q) => (q + 1) % MINI_QUESTS.length);
        } else {
          nextTrack();
          setCrankAngle((a) => a + 90);
        }
      } else if (e.key === "ArrowLeft") {
        if (activeScreen === "quests") {
          setQuestIndex((q) => (q - 1 + MINI_QUESTS.length) % MINI_QUESTS.length);
        } else {
          prevTrack();
          setCrankAngle((a) => a - 90);
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        prevScreen();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        nextScreen();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeScreen, nextTrack, prevTrack]);

  return (
    <section
      id="top"
      className="relative flex min-h-[min(100svh,940px)] items-center pt-24 sm:pt-28 pb-16 sm:pb-20 px-[clamp(1rem,4vw,2.5rem)] overflow-x-clip"
    >
      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* LEFT COLUMN: Personal Intro + Apple Hello Engine */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6 relative z-10"
        >
          <p className="font-mono text-xs tracking-[0.16em] uppercase text-zinc-400">
            B.Tech CSE @ SVNIT Surat · Class of &apos;30
          </p>

          <div className="space-y-2">
            <h1 className="font-display text-[clamp(3.2rem,8vw,5.75rem)] tracking-tight text-[#f7f0d8] leading-[0.94] text-balance">
              VED PATEL
            </h1>
            <p className="font-hand text-[clamp(1.45rem,2.6vw,1.95rem)] leading-snug text-[#f7b538]">
              First-year CSE. Big ambitions. Work in progress.
            </p>
          </div>

          <p className="max-w-lg text-[clamp(0.95rem,1.2vw,1.05rem)] leading-relaxed text-zinc-300">
            I&apos;m a first-year Computer Science student at{" "}
            <span className="text-white font-medium">SVNIT Surat (&apos;30)</span>{" "}
            drawn to startups, AI, gaming, guitar, and dance. Still figuring it
            all out—building toward something meaningful of my own while making
            playful web experiences like the{" "}
            <span className="text-[#f7f0d8] underline decoration-[#f7b538]/60">
              hello stroke engine
            </span>{" "}
            and beat-reactive console beside me.
          </p>

          <div className="max-w-md">
            <HelloAnimation
              mode="inline"
              holdDurationMs={1200}
              drawDurationSec={1.75}
            />
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Playdate Console + Concentric Rings + Handwritten Arrow */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 flex flex-col items-center justify-center relative"
        >
          {/* Faint Concentric Rings Behind Console (matching Screenshot 1) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {[260, 380, 500].map((size, i) => (
              <div
                key={size}
                className="absolute rounded-full border border-white/[0.06] transition-transform duration-150"
                style={{
                  width: size,
                  height: size,
                  transform: `scale(${1 + (isPlaying ? beatPulse * 0.04 * (i + 1) : 0)})`,
                }}
              />
            ))}
          </div>

          {/* Handwritten Annotation with Curved Arrow */}
          <div className="hidden xl:flex flex-col items-end absolute -left-8 top-44 select-none pointer-events-none z-20">
            <div className="flex items-center gap-1.5">
              <p className="font-hand text-lg leading-tight text-zinc-300 text-right">
                Arrow keys help
                <br />
                you SELECT
                <br />
                Toggles... are
                <br />
                fun to play with
              </p>
              <span className="text-2xl">😉</span>
            </div>
            <svg
              width="48"
              height="36"
              viewBox="0 0 48 36"
              fill="none"
              className="mt-1 mr-2 text-zinc-400"
            >
              <path
                d="M4 4 C 12 24, 28 28, 44 26 M 38 20 L 45 26 L 38 32"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* THE HANDHELD CONSOLE */}
          <div className="relative z-10 w-full max-w-[375px] mx-auto">
            <div
              className="pointer-events-none absolute -inset-6 rounded-[44px] transition-all duration-150 blur-2xl"
              style={{
                opacity: isPlaying ? 0.28 + beatPulse * 0.45 : 0.08,
                background: `radial-gradient(circle, ${currentTrack.accent}, ${currentTrack.secondary})`,
              }}
            />

            <div className="relative w-full rounded-[28px] bg-gradient-to-b from-[#d8dce3] via-[#c4c9d2] to-[#aeb4bf] p-4 sm:p-5 shadow-[0_28px_70px_rgba(0,0,0,0.8),inset_0_2px_3px_rgba(255,255,255,0.8),inset_0_-4px_8px_rgba(0,0,0,0.25)] border border-white/40 text-zinc-900">
              {/* Top Mode Switch */}
              <div className="mb-2.5 flex items-center justify-between px-1">
                <div className="inline-flex rounded-full bg-black/15 p-0.5 text-[10px] font-semibold">
                  <button
                    onClick={() => {
                      setScreenIndex(0);
                      setPlayerMode("deck");
                    }}
                    className={`rounded-full px-2.5 py-1 transition ${
                      playerMode === "deck"
                        ? "bg-zinc-900 text-white shadow"
                        : "text-zinc-700 hover:text-black"
                    }`}
                  >
                    BEAT DECK
                  </button>
                  <button
                    onClick={() => {
                      setScreenIndex(0);
                      setPlayerMode("spotify");
                    }}
                    className={`rounded-full px-2.5 py-1 transition ${
                      playerMode === "spotify"
                        ? "bg-[#1DB954] text-black shadow"
                        : "text-zinc-700 hover:text-black"
                    }`}
                  >
                    SPOTIFY
                  </button>
                </div>

                <button
                  onClick={
                    beatSyncMode ? toggleBeatSync : triggerBeatCalibration
                  }
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition tabular-nums whitespace-nowrap ${
                    beatSyncMode
                      ? "bg-[#f7b538] text-black shadow"
                      : "bg-black/10 text-zinc-700 hover:bg-black/20"
                  }`}
                >
                  <Waves className="h-3 w-3" />
                  {beatSyncStatus === "syncing"
                    ? `${Math.round(beatSyncProgress * 100)}%`
                    : beatSyncMode
                      ? "SYNCED"
                      : "SYNC BG"}
                </button>
              </div>

              {/* Console Screen + Speaker Grille */}
              <div className="flex gap-3">
                <div className="relative flex-1 overflow-hidden rounded-xl bg-[#0e0e12] p-3 text-white shadow-[inset_0_3px_10px_rgba(0,0,0,0.9)] border-2 border-zinc-800 h-[182px] flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    {activeScreen === "player" && playerMode === "spotify" ? (
                      <motion.div
                        key="spotify-embed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="h-full"
                      >
                        <iframe
                          title="Spotify Player"
                          src={`https://open.spotify.com/embed/track/${currentTrack.spotifyTrackId}?utm_source=generator&theme=0`}
                          width="100%"
                          height="152"
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          className="rounded-lg border-0"
                        />
                      </motion.div>
                    ) : activeScreen === "player" ? (
                      <motion.div
                        key="music-deck"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="relative h-full flex flex-col justify-between"
                      >
                        <div
                          className="pointer-events-none absolute -inset-3 opacity-35 transition-colors duration-500"
                          style={{
                            background: `radial-gradient(circle at 30% 40%, ${currentTrack.accent}, transparent 65%), radial-gradient(circle at 80% 70%, ${currentTrack.secondary}, transparent 60%)`,
                          }}
                        />
                        <div className="relative z-10 flex items-center gap-3 pt-1">
                          <button
                            onClick={togglePlay}
                            className="group relative flex h-24 w-24 shrink-0 flex-col justify-end overflow-hidden rounded-lg border border-white/20 p-2 text-left shadow-xl"
                            style={{
                              background: `linear-gradient(135deg, ${currentTrack.accent}, ${currentTrack.secondary})`,
                            }}
                          >
                            <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition group-hover:bg-black/40">
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm">
                                {isPlaying ? (
                                  <Pause className="h-4 w-4" />
                                ) : (
                                  <Play className="h-4 w-4 ml-0.5" />
                                )}
                              </span>
                            </div>
                            <span className="relative z-10 truncate text-[10px] font-bold text-white drop-shadow">
                              {currentTrack.title}
                            </span>
                            <span className="relative z-10 truncate text-[8px] text-white/85">
                              {currentTrack.artist}
                            </span>
                          </button>

                          <div
                            className={`relative -ml-6 flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-[radial-gradient(circle,#27272a_0%,#09090b_70%)] shadow-2xl ${
                              isPlaying ? "animate-spin" : ""
                            }`}
                            style={{ animationDuration: "3.2s" }}
                          >
                            <div className="absolute inset-2 rounded-full border border-white/5" />
                            <div className="absolute inset-4 rounded-full border border-white/5" />
                            <div
                              className="flex h-8 w-8 items-center justify-center rounded-full text-[7px] font-bold text-black"
                              style={{ backgroundColor: currentTrack.accent }}
                            >
                              VED
                            </div>
                          </div>
                        </div>

                        <div className="relative z-10 flex items-center justify-between text-[10px]">
                          <div className="flex items-center gap-1.5">
                            <div className="flex items-end gap-[2px] h-3">
                              {eqBars.slice(0, 4).map((val, i) => (
                                <span
                                  key={i}
                                  className="w-[2.5px] rounded-full transition-all duration-100"
                                  style={{
                                    height: isPlaying
                                      ? `${Math.max(3, Math.round(val * 12))}px`
                                      : "3px",
                                    backgroundColor: currentTrack.accent,
                                  }}
                                />
                              ))}
                            </div>
                            <span className="font-medium text-zinc-200">
                              {isPlaying ? "Now Playing" : "Tap A to Play"}
                            </span>
                          </div>
                          <a
                            href={`https://open.spotify.com/track/${currentTrack.spotifyTrackId}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[9px] text-zinc-300 hover:text-white"
                          >
                            Spotify
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>
                      </motion.div>
                    ) : activeScreen === "about" ? (
                      <motion.div
                        key="about-screen"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="h-full flex flex-col justify-between font-mono text-[11px]"
                      >
                        <div className="flex justify-between text-[#f7b538]">
                          <span>PLAYER_CARD</span>
                          <span>LVL 01</span>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-white">Ved Patel</p>
                          <p className="text-zinc-400">B.Tech CSE · SVNIT Surat &apos;30</p>
                          <p className="text-zinc-300 text-[10px]">
                            Work in progress — startups, AI, GTA &amp; Forza,
                            beginner guitar, dance &amp; table tennis.
                          </p>
                        </div>
                        <span className="text-[9px] text-zinc-500">
                          D-PAD ▲▼ SWITCH SCREEN
                        </span>
                      </motion.div>
                    ) : activeScreen === "quests" ? (
                      <motion.div
                        key="quests-screen"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="h-full flex flex-col justify-between font-mono text-[11px]"
                      >
                        <div className="flex justify-between text-[#ff7aa2]">
                          <span>QUESTS ({questIndex + 1}/3)</span>
                          <span>◀ ▶</span>
                        </div>
                        <div className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                          <p className="text-xs font-bold text-white">
                            {MINI_QUESTS[questIndex].name}
                          </p>
                          <p className="mt-1 text-[10px] text-zinc-400">
                            {MINI_QUESTS[questIndex].sub}
                          </p>
                        </div>
                        <span className="text-[9px] text-zinc-500">
                          D-PAD ▲▼ SWITCH SCREEN
                        </span>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="viz-screen"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="h-full flex flex-col justify-between font-mono text-[11px]"
                      >
                        <div className="flex justify-between text-cyan-300 tabular-nums">
                          <span>STEREO SPECTRUM</span>
                          <span>{liveBpm ?? currentTrack.bpm ?? "--"} BPM</span>
                        </div>
                        <div className="flex items-end justify-between gap-1.5 h-20 px-1">
                          {eqBars.map((val, i) => (
                            <div
                              key={i}
                              className="flex-1 rounded-t transition-all duration-100"
                              style={{
                                height: isPlaying
                                  ? `${Math.max(12, Math.round(val * 100))}%`
                                  : "14%",
                                backgroundColor:
                                  i % 2 === 0
                                    ? currentTrack.accent
                                    : currentTrack.secondary,
                              }}
                            />
                          ))}
                        </div>
                        <span className="text-[9px] text-zinc-500">
                          {isPlaying ? "SYNCED TO AUDIO" : "PRESS A TO START"}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Speaker Grille */}
                <div className="flex flex-col items-center justify-between py-1">
                  <div className="h-4 w-4 rounded-full bg-gradient-to-b from-zinc-500 to-zinc-700 shadow-inner" />
                  <div
                    className={`h-3.5 w-3.5 rounded-full border border-zinc-400 transition ${
                      isPlaying
                        ? "bg-emerald-400 shadow-[0_0_10px_#34d399]"
                        : "bg-white shadow-inner"
                    }`}
                  />
                  <div className="grid grid-cols-3 gap-1 rounded-md bg-zinc-500/30 p-1.5">
                    {Array.from({ length: 24 }).map((_, i) => (
                      <span key={i} className="h-1 w-1 rounded-full bg-zinc-700" />
                    ))}
                  </div>
                </div>
              </div>

              {/* D-Pad + A/B Controls */}
              <div className="mt-6 mb-3 flex items-center justify-between px-3">
                <div className="relative h-24 w-24">
                  <button
                    onClick={prevScreen}
                    className="absolute top-0 left-8 h-8 w-8 rounded-t-lg bg-gradient-to-b from-white to-zinc-300 shadow active:translate-y-0.5 flex items-center justify-center text-zinc-700"
                    title="Previous console screen"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() =>
                      activeScreen === "quests"
                        ? setQuestIndex((q) => (q - 1 + MINI_QUESTS.length) % MINI_QUESTS.length)
                        : prevTrack()
                    }
                    className="absolute top-8 left-0 h-8 w-8 rounded-l-lg bg-gradient-to-b from-white to-zinc-300 shadow active:translate-y-0.5 flex items-center justify-center text-zinc-700"
                    title="Previous"
                  >
                    <SkipBack className="h-3.5 w-3.5" />
                  </button>
                  <div className="absolute top-8 left-8 h-8 w-8 bg-zinc-200 flex items-center justify-center">
                    <div className="h-4 w-4 rounded-full bg-zinc-300 shadow-inner" />
                  </div>
                  <button
                    onClick={() =>
                      activeScreen === "quests"
                        ? setQuestIndex((q) => (q + 1) % MINI_QUESTS.length)
                        : nextTrack()
                    }
                    className="absolute top-8 right-0 h-8 w-8 rounded-r-lg bg-gradient-to-b from-white to-zinc-300 shadow active:translate-y-0.5 flex items-center justify-center text-zinc-700"
                    title="Next"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={nextScreen}
                    className="absolute bottom-0 left-8 h-8 w-8 rounded-b-lg bg-gradient-to-b from-zinc-200 to-zinc-400 shadow active:translate-y-0.5 flex items-center justify-center text-zinc-700"
                    title="Next console screen"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>

                {/* B & A Buttons */}
                <div className="flex items-center gap-4">
                  <button
                    onClick={toggleBeatSync}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-white to-zinc-300 font-bold text-zinc-600 shadow-[0_4px_10px_rgba(0,0,0,0.28),inset_0_-2px_4px_rgba(0,0,0,0.15)] active:translate-y-0.5 transition"
                    title="B: Beat Sync"
                  >
                    B
                  </button>
                  <button
                    onClick={togglePlay}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-white to-zinc-300 font-bold text-zinc-700 shadow-[0_4px_10px_rgba(0,0,0,0.28),inset_0_-2px_4px_rgba(0,0,0,0.15)] active:translate-y-0.5 transition"
                    title="A: Play / Pause"
                  >
                    A
                  </button>
                </div>
              </div>

              {/* Screen/Track Indicator Dots */}
              <div className="mt-2 flex items-center justify-center gap-1.5">
                {SCREENS.map((s, i) => (
                  <button
                    key={s}
                    onClick={() => setScreenIndex(i)}
                    className="h-1.5 rounded-full transition-all"
                    style={{
                      width: i === screenIndex ? "18px" : "6px",
                      backgroundColor:
                        i === screenIndex ? "#18181b" : "rgba(0,0,0,0.22)",
                    }}
                    title={s}
                  />
                ))}
              </div>
            </div>

            {/* Interactive Crank Handle */}
            <button
              onClick={() => {
                setCrankAngle((a) => a + 180);
                nextTrack();
              }}
              title="Spin crank to skip song"
              className="hidden sm:flex flex-col items-center absolute -right-11 top-14 group cursor-pointer"
            >
              <motion.div
                animate={{ rotate: crankAngle }}
                transition={{ type: "spring", stiffness: 220, damping: 16 }}
                className="flex items-start"
              >
                <div className="h-24 w-4 rounded-full bg-gradient-to-r from-zinc-300 to-zinc-500 border border-white/40 shadow-lg" />
                <div className="h-10 w-8 -ml-1 rounded-md bg-gradient-to-b from-white to-zinc-300 border border-white/60 shadow-lg group-hover:scale-105 transition" />
              </motion.div>
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};