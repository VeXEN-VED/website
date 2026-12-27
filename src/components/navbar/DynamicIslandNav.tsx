import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Waves,
  Disc3,
} from "lucide-react";
import { useMusicPlayer } from "@/src/components/audio/MusicPlayerContext";

interface DynamicIslandNavProps {
  onReplayIntro: () => void;
}

const APPLE_SPRING = {
  type: "spring" as const,
  stiffness: 390,
  damping: 30,
  mass: 0.78,
};

const POP_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 26,
  mass: 0.6,
};

export const DynamicIslandNav: React.FC<DynamicIslandNavProps> = ({
  onReplayIntro,
}) => {
  const {
    currentTrack,
    themePalette,
    playerMode,
    isPlaying,
    beatSyncMode,
    beatSyncStatus,
    beatSyncProgress,
    eqBars,
    togglePlay,
    nextTrack,
    toggleBeatSync,
    setPlayerMode,
  } = useMusicPlayer();

  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const islandRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (e: PointerEvent) => {
      if (islandRef.current && !islandRef.current.contains(e.target as Node)) {
        setExpanded(false);
        setHovered(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [expanded]);

  const isSpotify = playerMode === "spotify";
  const showPlayer = expanded;
  const syncLabel =
    beatSyncStatus === "syncing"
      ? `${Math.round(beatSyncProgress * 100)}%`
      : beatSyncStatus === "synced"
        ? "Live"
        : beatSyncStatus === "waiting"
          ? "Armed"
          : "Sync";

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-8 pointer-events-none">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4">
        {/* Zone 1: Single-line Wordmark */}
        <a
          href="#top"
          className="pointer-events-auto font-hand text-[28px] leading-none text-[#f7f0d8] transition hover:opacity-80 whitespace-nowrap shrink-0"
        >
          Ved
        </a>

        {/* Zone 2: True Apple Dynamic Island (tiny pop on hover -> click to expand -> compresses immediately on leave) */}
        <motion.div
          ref={islandRef}
          layout
          initial={false}
          animate={{
            scale: expanded ? 1 : hovered ? 1.04 : 1,
            y: expanded ? 1 : hovered ? 1.5 : 0,
          }}
          whileTap={!expanded ? { scale: 0.96 } : undefined}
          transition={{
            layout: APPLE_SPRING,
            scale: POP_SPRING,
            y: POP_SPRING,
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => {
            setHovered(false);
            setExpanded(false);
          }}
          onClick={() => {
            if (!expanded) setExpanded(true);
          }}
          className={`liquid-glass pointer-events-auto relative flex items-center rounded-full px-3.5 py-2 transition-[border-color,box-shadow] duration-200 ${
            hovered || expanded ? "liquid-glass-hovered" : ""
          } ${expanded ? "" : "cursor-pointer"}`}
          style={{ transformOrigin: "center top" }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {showPlayer ? (
              <motion.div
                key="island-player"
                initial={{ opacity: 0, scale: 0.92, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2 sm:gap-3"
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/20 ${
                    isPlaying ? "animate-spin" : ""
                  }`}
                  style={{
                    animationDuration: "3.8s",
                    background: isSpotify
                      ? "conic-gradient(from 0deg, #18181b, #1ED760, #18181b)"
                      : `conic-gradient(from 0deg, #18181b, ${themePalette.primary}, #18181b)`,
                  }}
                >
                  <div className="h-2 w-2 rounded-full bg-black" />
                </div>

                <div className="hidden sm:flex flex-col leading-tight min-w-[100px] max-w-[140px]">
                  <span className="truncate text-xs font-medium text-white">
                    {isSpotify ? "Spotify" : currentTrack.title}
                  </span>
                  <span className="truncate text-[10px] text-white/55">
                    {isPlaying
                      ? isSpotify
                        ? "Playing"
                        : beatSyncStatus === "synced"
                          ? "Beat synced"
                          : "Now playing"
                      : "Paused"}
                  </span>
                </div>

                {!isSpotify && (
                  <div className="flex items-center gap-[2.5px] h-4 px-1">
                    {[0, 2, 4, 6, 8].map((bandIdx) => {
                      const val = eqBars[bandIdx] ?? 0.2;
                      return (
                        <span
                          key={bandIdx}
                          className="w-[2.5px] rounded-full transition-[height] duration-75 ease-out"
                          style={{
                            height: isPlaying
                              ? `${Math.max(20, Math.min(96, Math.round(val * 100)))}%`
                              : "24%",
                            backgroundColor: themePalette.primary,
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void togglePlay();
                  }}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white text-black transition hover:scale-105 active:scale-90"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-black" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-black ml-0.5" />
                  )}
                </button>

                {!isSpotify && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextTrack();
                    }}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-zinc-200 transition hover:bg-white/20 active:scale-90"
                    title="Next track"
                  >
                    <SkipForward className="h-3.5 w-3.5" />
                  </button>
                )}

                {!isSpotify && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBeatSync();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition active:scale-95 whitespace-nowrap shrink-0"
                    style={
                      beatSyncMode
                        ? {
                            backgroundColor: themePalette.primary,
                            borderColor: themePalette.primary,
                            color: "#09090b",
                          }
                        : {
                            backgroundColor: "rgba(255,255,255,0.06)",
                            borderColor: "rgba(255,255,255,0.16)",
                            color: "#e4e4e7",
                          }
                    }
                  >
                    <Waves className="h-3 w-3 shrink-0" />
                    <span>{syncLabel}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPlayerMode(isSpotify ? "deck" : "spotify");
                  }}
                  className="hidden sm:inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/10 text-zinc-200 transition hover:bg-white/20 active:scale-90"
                  title={isSpotify ? "Switch to Beat Deck" : "Switch to Spotify"}
                >
                  <Disc3 className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            ) : (
              <motion.nav
                key="island-nav"
                initial={{ opacity: 0, scale: 0.94, filter: "blur(5px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.92, filter: "blur(5px)" }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-4 sm:gap-5 px-1.5 text-[12px] font-medium text-zinc-300"
              >
                <a
                  href="#about"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white transition whitespace-nowrap shrink-0"
                >
                  Desk
                </a>
                <a
                  href="#journey"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white transition whitespace-nowrap shrink-0"
                >
                  Board
                </a>
                <a
                  href="#loadout"
                  onClick={(e) => e.stopPropagation()}
                  className="hidden sm:inline hover:text-white transition whitespace-nowrap shrink-0"
                >
                  Vinyl
                </a>
                <a
                  href="#links"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white transition whitespace-nowrap shrink-0"
                >
                  Links
                </a>
                {isPlaying && (
                  <span
                    className="flex items-center gap-[2px] h-3 shrink-0"
                    aria-hidden="true"
                  >
                    {[0, 3, 6].map((b) => (
                      <span
                        key={b}
                        className="w-[2px] rounded-full transition-[height] duration-75"
                        style={{
                          height: `${Math.max(28, Math.min(100, Math.round((eqBars[b] ?? 0.3) * 100)))}%`,
                          backgroundColor: themePalette.primary,
                        }}
                      />
                    ))}
                  </span>
                )}
              </motion.nav>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Zone 3: Single Primary Action */}
        <button
          type="button"
          onClick={onReplayIntro}
          className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-zinc-300 transition hover:text-white whitespace-nowrap shrink-0"
          title="Replay Hello Intro"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Replay</span>
        </button>
      </div>
    </header>
  );
};