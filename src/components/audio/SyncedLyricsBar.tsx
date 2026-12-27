import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Disc3,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Upload,
  Waves,
} from "lucide-react";
import { useMusicPlayer } from "./MusicPlayerContext";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const APPLE_SPRING = {
  type: "spring" as const,
  stiffness: 380,
  damping: 30,
  mass: 0.78,
};

const POP_SPRING = {
  type: "spring" as const,
  stiffness: 460,
  damping: 26,
  mass: 0.6,
};

export const SyncedLyricsBar: React.FC<{ visible?: boolean }> = ({
  visible = true,
}) => {
  const {
    currentTrack,
    currentLyric,
    nextLyric,
    isPlaying,
    beatSyncMode,
    beatSyncStatus,
    beatSyncProgress,
    beatPulse,
    eqBars,
    currentTime,
    duration,
    themePalette,
    playerMode,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    triggerBeatCalibration,
    addCustomTrack,
  } = useMusicPlayer();

  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [failedCoverUrl, setFailedCoverUrl] = useState<string | null>(null);
  const islandRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pickerOpenRef = useRef(false);
  const scrubbingRef = useRef(false);

  const showCover = Boolean(
    currentTrack.coverUrl && failedCoverUrl !== currentTrack.coverUrl
  );

  // Close on outside tap/click for touch devices
  useEffect(() => {
    if (!expanded) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        islandRef.current &&
        !islandRef.current.contains(e.target as Node)
      ) {
        setExpanded(false);
        setHovered(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpanded(false);
        setHovered(false);
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [expanded]);

  // Clear native file-picker guard if user cancels the OS dialog
  useEffect(() => {
    const input = fileInputRef.current;
    const clearPicker = () => {
      pickerOpenRef.current = false;
    };
    input?.addEventListener("cancel", clearPicker);
    window.addEventListener("focus", clearPicker);
    return () => {
      input?.removeEventListener("cancel", clearPicker);
      window.removeEventListener("focus", clearPicker);
    };
  }, []);

  if (!visible) return null;

  const isSpotify = playerMode === "spotify";
  const liveReactive =
    !isSpotify &&
    isPlaying &&
    beatSyncMode &&
    (beatSyncStatus === "syncing" || beatSyncStatus === "synced");

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const displayLine =
    currentLyric ||
    (isPlaying
      ? `${currentTrack.title} · ${currentTrack.artist}`
      : `${currentTrack.title}`);

  const syncPct = Math.round(beatSyncProgress * 100);

  return (
    <div className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[min(92vw,32rem)] flex justify-center pointer-events-none">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.m4a,.wav,.flac,.ogg"
        className="hidden"
        onChange={(e) => {
          pickerOpenRef.current = false;
          const file = e.target.files?.[0];
          if (file) {
            void addCustomTrack(file);
            e.target.value = "";
          }
        }}
      />

      {/* Apple Dynamic Island: subtle hover pop -> press morph expand -> instant compress on pointer leave */}
      <motion.div
        ref={islandRef}
        layout
        initial={false}
        animate={{
          scale: expanded ? 1 : hovered ? 1.045 : 1,
          y: expanded ? -2 : hovered ? -2.5 : 0,
        }}
        whileTap={!expanded ? { scale: 0.96, y: 0 } : undefined}
        transition={{
          layout: APPLE_SPRING,
          scale: POP_SPRING,
          y: POP_SPRING,
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          if (pickerOpenRef.current || scrubbingRef.current) return;
          setHovered(false);
          setExpanded(false);
        }}
        onClick={() => {
          if (!expanded) setExpanded(true);
        }}
        className={`liquid-glass pointer-events-auto relative overflow-hidden text-[#f7f3eb] transition-[border-color,box-shadow] duration-200 ${
          hovered || expanded ? "liquid-glass-hovered" : ""
        } ${
          expanded
            ? "w-full rounded-[32px] p-4 sm:p-5"
            : "w-auto max-w-full rounded-full px-3 py-2 sm:px-3.5 sm:py-2 cursor-pointer"
        }`}
        style={{
          transformOrigin: "center bottom",
          boxShadow: liveReactive
            ? `inset 0 1px 0 0 rgba(255,255,255,0.28), inset 0 -1px 0 0 rgba(255,255,255,0.06), 0 22px 54px rgba(0,0,0,0.68), 0 0 ${14 + beatPulse * 24}px rgba(${themePalette.rgb}, ${(0.12 + beatPulse * 0.18).toFixed(3)})`
            : undefined,
        }}
        role="region"
        aria-label="Dynamic Island Lyrics Player"
      >
        {/* Subtle top optical rim gleam */}
        <div
          className="pointer-events-none absolute inset-x-4 top-0 h-px opacity-70"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)",
          }}
        />

        {/* Whisper-light reactive tint inside the glass */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: liveReactive ? 0.14 + beatPulse * 0.1 : expanded ? 0.08 : 0.04,
            background: `radial-gradient(ellipse at 20% 0%, rgba(${themePalette.rgb}, 0.5), transparent 60%)`,
          }}
        />

        <div className="relative z-10">
          <AnimatePresence mode="popLayout" initial={false}>
            {!expanded ? (
              <motion.div
                key="island-compact"
                initial={{ opacity: 0, scale: 0.92, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-2.5 sm:gap-3 min-w-0"
              >
                {/* Album disc */}
                <div
                  className={`relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 ${
                    isPlaying ? "animate-spin" : ""
                  }`}
                  style={{
                    animationDuration: "5.2s",
                    background: `conic-gradient(from 0deg, rgba(255,255,255,0.18), ${themePalette.primary}, rgba(255,255,255,0.18))`,
                  }}
                >
                  {showCover ? (
                    <img
                      src={currentTrack.coverUrl}
                      alt={currentTrack.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedCoverUrl(currentTrack.coverUrl ?? null)
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Disc3 className="h-3.5 w-3.5 text-black" />
                  )}
                </div>

                {/* Active lyric line */}
                <div className="min-w-0 flex-1 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={displayLine}
                      initial={{ opacity: 0, y: 5, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -5, filter: "blur(4px)" }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className={`truncate text-xs sm:text-[13px] font-medium tracking-[-0.01em] ${
                        currentLyric ? "text-white" : "text-white/80"
                      }`}
                    >
                      {displayLine}
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Living EQ bars */}
                <div
                  className="flex items-center gap-[2.5px] h-4 shrink-0 px-0.5"
                  aria-hidden="true"
                >
                  {[0, 2, 5, 8].map((bandIdx, idx) => {
                    const rawVal = eqBars[bandIdx] ?? 0.25;
                    const barHeightPct = isPlaying
                      ? Math.max(22, Math.min(96, Math.round(rawVal * 100)))
                      : [28, 52, 36, 24][idx];
                    return (
                      <span
                        key={bandIdx}
                        className="w-[2.5px] rounded-full transition-[height] duration-75 ease-out"
                        style={{
                          height: `${barHeightPct}%`,
                          backgroundColor: themePalette.primary,
                          opacity: isPlaying ? 0.95 : 0.55,
                        }}
                      />
                    );
                  })}
                </div>

                {/* Inline Play / Pause */}
                <button
                  type="button"
                  aria-label={isPlaying ? "Pause playback" : "Play playback"}
                  onClick={(e) => {
                    e.stopPropagation();
                    void togglePlay();
                  }}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/24 active:scale-90"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-current ml-0.5" />
                  )}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="island-expanded"
                initial={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[14px] border border-white/18 bg-white/10 shadow-lg"
                      style={{
                        transform: liveReactive
                          ? `scale(${1 + beatPulse * 0.045})`
                          : undefined,
                        transition: "transform 90ms ease-out",
                      }}
                    >
                      {showCover ? (
                        <img
                          src={currentTrack.coverUrl}
                          alt={currentTrack.title}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedCoverUrl(currentTrack.coverUrl ?? null)
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center"
                          style={{
                            background: `linear-gradient(135deg, ${themePalette.primary}55, rgba(255,255,255,0.08))`,
                          }}
                        >
                          <Music2 className="h-5 w-5 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-semibold tracking-[-0.01em] text-white">
                        {currentTrack.title}
                      </p>
                      <p className="truncate text-xs text-white/60">
                        {currentTrack.artist}
                        {currentTrack.isCustom ? " · Local audio" : ""}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      pickerOpenRef.current = true;
                      fileInputRef.current?.click();
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-white transition hover:bg-white/20 active:scale-95 whitespace-nowrap shrink-0"
                    title="Load any song from your device"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Add Song</span>
                  </button>
                </div>

                {isSpotify && currentTrack.spotifyTrackId ? (
                  <div className="space-y-2">
                    <iframe
                      key={currentTrack.spotifyTrackId}
                      title={`${currentTrack.title} on Spotify`}
                      src={`https://open.spotify.com/embed/track/${currentTrack.spotifyTrackId}?utm_source=generator&theme=0`}
                      width="100%"
                      height="152"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="lazy"
                      className="rounded-2xl border-0"
                    />
                    <div className="flex items-center justify-between text-[11px] text-white/60 px-1">
                      <span>Hit ▶ inside Spotify to play</span>
                      <a
                        href={
                          currentTrack.spotifyUrl ||
                          `https://open.spotify.com/track/${currentTrack.spotifyTrackId}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#1ED760] hover:underline whitespace-nowrap"
                      >
                        Open in Spotify ↗
                      </a>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Minimalist Lyric Stage */}
                    <div className="py-2 text-center space-y-1.5">
                      <AnimatePresence mode="wait">
                        <motion.p
                          key={currentLyric || "idle-lyric"}
                          initial={{ opacity: 0, y: 7, filter: "blur(5px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -7, filter: "blur(5px)" }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="text-base sm:text-[18px] font-semibold leading-snug tracking-[-0.015em] text-white text-balance"
                        >
                          {currentLyric
                            ? currentLyric
                            : isPlaying
                              ? "Instrumental groove"
                              : "Tap play to start the soundtrack"}
                        </motion.p>
                      </AnimatePresence>
                      {nextLyric && (
                        <p className="truncate text-xs text-white/45">
                          {nextLyric}
                        </p>
                      )}
                    </div>

                    {/* Scrubbable Progress Bar */}
                    <div className="space-y-1.5">
                      <input
                        type="range"
                        min={0}
                        max={duration || 1}
                        step={0.1}
                        value={Math.min(currentTime, duration || 1)}
                        onPointerDown={() => {
                          scrubbingRef.current = true;
                        }}
                        onPointerUp={() => {
                          scrubbingRef.current = false;
                        }}
                        onChange={(e) => seek(Number(e.target.value))}
                        aria-label="Song progress"
                        className="h-1.5 w-full cursor-pointer appearance-none rounded-full"
                        style={{
                          accentColor: themePalette.primary,
                          background: `linear-gradient(to right, ${themePalette.primary} ${progressPct}%, rgba(255,255,255,0.16) ${progressPct}%)`,
                        }}
                      />
                      <div className="flex items-center justify-between font-mono text-[11px] text-white/50 tabular-nums">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>
                  </>
                )}

                {/* Controls */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={triggerBeatCalibration}
                    className="relative inline-flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border px-3 py-1.5 text-[11px] font-medium transition active:scale-95 whitespace-nowrap"
                    style={
                      beatSyncMode
                        ? {
                            borderColor: `rgba(${themePalette.rgb}, 0.6)`,
                            backgroundColor: `rgba(${themePalette.rgb}, 0.18)`,
                            color: "#ffffff",
                          }
                        : {
                            borderColor: "rgba(255,255,255,0.15)",
                            backgroundColor: "rgba(255,255,255,0.08)",
                            color: "#f4f4f5",
                          }
                    }
                  >
                    {beatSyncStatus === "syncing" && (
                      <span
                        className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-75"
                        style={{
                          width: `${syncPct}%`,
                          backgroundColor: `rgba(${themePalette.rgb}, 0.35)`,
                        }}
                      />
                    )}
                    <Waves className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10 tabular-nums">
                      {beatSyncStatus === "syncing"
                        ? `${syncPct}%`
                        : beatSyncStatus === "synced"
                          ? "Synced"
                          : "Sync Beats"}
                    </span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={prevTrack}
                      aria-label="Previous track"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/75 transition hover:bg-white/12 hover:text-white active:scale-90"
                    >
                      <SkipBack className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void togglePlay()}
                      aria-label={isPlaying ? "Pause" : "Play"}
                      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-black shadow-lg transition hover:scale-105 active:scale-92"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4 fill-black" />
                      ) : (
                        <Play className="h-4 w-4 fill-black ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={nextTrack}
                      aria-label="Next track"
                      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-white/75 transition hover:bg-white/12 hover:text-white active:scale-90"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};