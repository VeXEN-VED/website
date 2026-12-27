import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronUp,
  Disc3,
  ExternalLink,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Waves,
  X,
} from "lucide-react";
import { useMusicPlayer } from "@/src/components/audio/MusicPlayerContext";

function SpotifyBadgeIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="12" cy="12" r="11" fill="#1ED760" />
      <path
        d="M6.2 9.1c3.4-1 7.6-.8 11 .8"
        stroke="#0A0A0A"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M7 12.4c2.9-.8 6.4-.6 9.3.8"
        stroke="#0A0A0A"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M7.8 15.5c2.3-.6 5-.4 7.3.7"
        stroke="#0A0A0A"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export const SideMusicTrigger: React.FC = () => {
  const {
    tracks,
    trackIndex,
    currentTrack,
    themePalette,
    playerMode,
    isPlaying,
    beatSyncMode,
    beatSyncStatus,
    beatSyncProgress,
    beatPulse,
    eqBars,
    currentTime,
    duration,
    volume,
    isMuted,
    audioError,
    spotifyEntityUrl,
    spotifyReady,
    registerSpotifyContainer,
    togglePlay,
    nextTrack,
    prevTrack,
    selectTrack,
    toggleBeatSync,
    setPlayerMode,
    seek,
    setVolume,
    toggleMute,
  } = useMusicPlayer();

  const [open, setOpen] = useState(false);
  const [failedCoverUrl, setFailedCoverUrl] = useState<string | null>(null);

  const isSpotify = playerMode === "spotify";
  const liveReactive =
    !isSpotify &&
    isPlaying &&
    beatSyncMode &&
    (beatSyncStatus === "syncing" || beatSyncStatus === "synced");

  const showCover = Boolean(
    !isSpotify &&
      currentTrack.coverUrl &&
      failedCoverUrl !== currentTrack.coverUrl
  );
  const hasLocalAudio = Boolean(currentTrack.audioSrc);
  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const beatSyncLabel =
    beatSyncStatus === "syncing"
      ? `Syncing ${Math.round(beatSyncProgress * 100)}%`
      : beatSyncStatus === "synced"
        ? "Live Sync"
        : beatSyncStatus === "waiting"
          ? "Sync Armed"
          : beatSyncStatus === "error"
            ? "Sync Error"
            : "Beat Sync";

  return (
    <motion.div
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 1.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-3 bottom-20 z-40 sm:right-5 sm:bottom-5"
    >
      <aside
        aria-label="Music deck controls"
        aria-hidden={!open}
        className={`liquid-glass absolute right-0 bottom-full mb-3 w-[min(20rem,calc(100vw-1.5rem))] overflow-hidden rounded-3xl p-4 text-[#f7f0d8] transition-all duration-200 ${
          open
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100 visible"
            : "pointer-events-none translate-y-3 scale-95 opacity-0 invisible"
        }`}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={() => setPlayerMode("deck")}
              className={`cursor-pointer touch-manipulation rounded-full px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase transition ${
                !isSpotify
                  ? "text-black font-semibold"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
              style={!isSpotify ? { backgroundColor: themePalette.primary } : undefined}
            >
              Beat Deck
            </button>
            <button
              type="button"
              onClick={() => setPlayerMode("spotify")}
              className={`inline-flex cursor-pointer touch-manipulation items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase transition ${
                isSpotify
                  ? "bg-[#1ED760] text-black font-semibold"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <SpotifyBadgeIcon className="h-3 w-3" />
              <span>Spotify</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close music controls"
            className="cursor-pointer touch-manipulation rounded-md p-1 text-zinc-400 transition hover:bg-white/10 hover:text-[#f7f0d8]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Beat Deck Mode */}
        <div className={isSpotify ? "hidden" : "block"}>
          <div className="flex items-center gap-3">
            <div
              className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-zinc-900 transition-transform duration-75"
              style={{
                transform: liveReactive ? `scale(${1 + beatPulse * 0.06})` : undefined,
                boxShadow: liveReactive
                  ? `0 0 ${10 + beatPulse * 16}px rgba(${themePalette.rgb}, 0.4)`
                  : undefined,
              }}
            >
              {showCover ? (
                <img
                  src={currentTrack.coverUrl}
                  alt={`${currentTrack.title} cover art`}
                  className="h-full w-full object-cover"
                  onError={() => setFailedCoverUrl(currentTrack.coverUrl ?? null)}
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, rgba(${themePalette.rgb}, 0.35), #18181b)`,
                  }}
                >
                  <Disc3
                    className={`h-7 w-7 text-[#f7f0d8] ${
                      isPlaying ? "animate-spin" : ""
                    }`}
                  />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-[#f7f0d8]">
                {currentTrack.title}
              </p>
              <p className="truncate text-[11px] text-zinc-400">
                {currentTrack.artist}
              </p>
              {currentTrack.spotifyUrl && (
                <a
                  href={currentTrack.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#1ED760]/40 bg-[#1ED760]/10 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-widest text-[#1ED760] uppercase transition hover:bg-[#1ED760]/20"
                >
                  <span>Open in Spotify</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              )}
            </div>
          </div>

          {/* Dedicated Unified-Theme Beat Sync Button */}
          <div className="mt-3">
            <button
              type="button"
              onClick={toggleBeatSync}
              className="relative flex w-full cursor-pointer touch-manipulation items-center justify-between overflow-hidden rounded-xl border px-3 py-2 font-mono text-[10px] tracking-[0.14em] uppercase transition"
              style={
                beatSyncMode
                  ? {
                      borderColor: themePalette.primary,
                      backgroundColor: `rgba(${themePalette.rgb}, 0.14)`,
                      color: themePalette.primary,
                    }
                  : {
                      borderColor: "rgba(255,255,255,0.12)",
                      backgroundColor: "rgba(255,255,255,0.05)",
                      color: "#e4e4e7",
                    }
              }
            >
              {beatSyncStatus === "syncing" && (
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-75"
                  style={{
                    width: `${Math.round(beatSyncProgress * 100)}%`,
                    backgroundColor: `rgba(${themePalette.rgb}, 0.18)`,
                  }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2 font-semibold">
                <Waves className="h-3.5 w-3.5" />
                <span>{beatSyncLabel}</span>
              </span>
              <span className="relative z-10 text-[9px] opacity-80">
                {beatSyncMode
                  ? beatSyncStatus === "synced"
                    ? "LIVE FFT"
                    : beatSyncStatus === "syncing"
                      ? "CALIBRATING"
                      : "PRESS PLAY"
                  : "OFF"}
              </span>
            </button>
          </div>

          {/* 10-bar real live FFT equalizer */}
          <div
            className="mt-2.5 flex h-8 items-end justify-between gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5"
            aria-hidden="true"
          >
            {eqBars.map((val, i) => (
              <span
                key={i}
                className="w-full rounded-full transition-[height] duration-75"
                style={{
                  height: `${Math.max(8, Math.round(val * 100))}%`,
                  backgroundColor: themePalette.primary,
                  opacity: liveReactive ? 0.55 + beatPulse * 0.45 : 0.2,
                }}
              />
            ))}
          </div>

          {hasLocalAudio && (
            <div className="mt-3">
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.1}
                value={Math.min(currentTime, duration || 1)}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Seek track position"
                className="h-1 w-full cursor-pointer appearance-none rounded-lg"
                style={{
                  accentColor: themePalette.primary,
                  background: `linear-gradient(to right, ${themePalette.primary} ${progressPct}%, rgba(255,255,255,0.15) ${progressPct}%)`,
                }}
              />
              <div className="mt-1 flex justify-between font-mono text-[10px] text-zinc-400">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prevTrack}
              aria-label="Previous or restart track"
              className="cursor-pointer touch-manipulation rounded-full p-2 text-zinc-300 transition hover:bg-white/10 hover:text-[#f7f0d8]"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => void togglePlay()}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="flex h-10 w-10 cursor-pointer touch-manipulation items-center justify-center rounded-full text-black shadow-lg transition hover:scale-105 active:scale-95"
              style={{
                backgroundColor: themePalette.primary,
                boxShadow: liveReactive
                  ? `0 0 ${12 + beatPulse * 16}px rgba(${themePalette.rgb}, 0.55)`
                  : undefined,
              }}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-black" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-black" />
              )}
            </button>

            <button
              type="button"
              onClick={nextTrack}
              aria-label="Next track"
              className="cursor-pointer touch-manipulation rounded-full p-2 text-zinc-300 transition hover:bg-white/10 hover:text-[#f7f0d8]"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-2.5">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="cursor-pointer touch-manipulation text-zinc-400 transition hover:text-[#f7f0d8]"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-3.5 w-3.5" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="h-1 flex-1 cursor-pointer appearance-none rounded-lg bg-white/15"
              style={{ accentColor: themePalette.primary }}
            />
            <span className="w-8 text-right font-mono text-[10px] text-zinc-400">
              {Math.round((isMuted ? 0 : volume) * 100)}%
            </span>
          </div>

          <div className="mt-2.5 max-h-36 space-y-1 overflow-y-auto border-t border-white/10 pt-2">
            {tracks.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTrack(idx)}
                className={`flex w-full cursor-pointer touch-manipulation items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] transition ${
                  idx === trackIndex
                    ? "bg-white/10 text-[#f7f0d8]"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                }`}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor:
                        idx === trackIndex ? themePalette.primary : themePalette.ring,
                    }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{t.title}</span>
                </span>
                <span className="shrink-0 truncate max-w-20 font-mono text-[9px] opacity-65">
                  {t.artist}
                </span>
              </button>
            ))}
          </div>

          {audioError && (
            <p className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 font-mono text-[10px] leading-relaxed text-amber-300">
              {audioError}
            </p>
          )}
        </div>

        {/* Spotify Mode */}
        <div className={isSpotify ? "block" : "hidden"}>
          {spotifyEntityUrl ? (
            <>
              <div
                ref={registerSpotifyContainer}
                className="min-h-[152px] w-full overflow-hidden rounded-xl bg-black/40"
              />
              {!spotifyReady && (
                <p className="mt-2 text-center font-mono text-[10px] text-zinc-400">
                  Loading Spotify player...
                </p>
              )}
              <div className="mt-2.5 flex items-center justify-between text-[10px] text-zinc-400">
                <span className="font-mono uppercase tracking-wider">
                  Spotify Mode
                </span>
                <a
                  href={spotifyEntityUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#1ED760] hover:underline"
                >
                  <span>Open app</span>
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </>
          ) : (
            <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-4 text-center font-mono text-[11px] text-zinc-400">
              Add VITE_SPOTIFY_PLAYLIST_URL in .env or switch to Beat Deck to sync any uploaded song live.
            </p>
          )}
        </div>
      </aside>

      {/* Floating pill trigger */}
      <motion.div
        animate={
          liveReactive
            ? { scale: 1 + beatPulse * 0.055 }
            : { y: [0, -5, 0] }
        }
        transition={
          liveReactive
            ? { duration: 0.1 }
            : { repeat: Infinity, duration: 3, ease: "easeInOut" }
        }
        className="liquid-glass group relative flex items-center rounded-full p-1.5 pr-2 transition"
        style={{
          borderColor: liveReactive
            ? `rgba(${themePalette.rgb}, 0.5)`
            : undefined,
          boxShadow: liveReactive
            ? `inset 0 1px 0 0 rgba(255,255,255,0.32), 0 12px 36px rgba(0,0,0,0.45), 0 0 ${12 + beatPulse * 18}px rgba(${themePalette.rgb}, 0.25)`
            : undefined,
        }}
      >
        {!isPlaying && (
          <span
            className="pointer-events-none absolute -inset-1 animate-ping rounded-full border opacity-35"
            style={{ borderColor: themePalette.primary }}
          />
        )}

        <button
          type="button"
          onClick={() => (isSpotify && !spotifyReady ? setOpen(true) : void togglePlay())}
          aria-label={isPlaying ? "Pause music" : "Play music"}
          className="flex cursor-pointer touch-manipulation items-center gap-3 rounded-full py-0.5 pl-1 pr-2.5 text-left"
        >
          <span
            className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-black transition"
            style={{
              backgroundColor: isSpotify ? "#1ED760" : themePalette.primary,
            }}
          >
            {showCover && (
              <img
                src={currentTrack.coverUrl}
                alt={`${currentTrack.title} cover`}
                className={`absolute inset-0 h-full w-full object-cover ${
                  isPlaying ? "brightness-75" : "brightness-90"
                }`}
                onError={() => setFailedCoverUrl(currentTrack.coverUrl ?? null)}
              />
            )}
            <span
              className={`relative z-10 flex h-full w-full items-center justify-center ${
                showCover ? "bg-black/25 text-[#f7f0d8]" : "text-black"
              }`}
            >
              {isPlaying ? (
                <Pause
                  className={`h-4 w-4 ${
                    showCover ? "fill-[#f7f0d8]" : "fill-black"
                  }`}
                />
              ) : (
                <Play
                  className={`ml-0.5 h-4 w-4 ${
                    showCover ? "fill-[#f7f0d8]" : "fill-black"
                  }`}
                />
              )}
            </span>
          </span>

          <div className="leading-tight">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#f7f0d8]">
              {isSpotify ? (
                <SpotifyBadgeIcon className="h-3 w-3 shrink-0" />
              ) : (
                <Disc3
                  className={`h-3 w-3 shrink-0 ${
                    isPlaying ? "animate-spin" : ""
                  }`}
                />
              )}
              <span>
                {isSpotify
                  ? isPlaying
                    ? "Spotify Live"
                    : "Spotify Ready"
                  : isPlaying
                    ? beatSyncStatus === "syncing"
                      ? "Syncing Beats..."
                      : "Vibing Now"
                    : "Press for Music"}
              </span>
            </p>
            <div className="flex items-center gap-1.5">
              <p className="max-w-32 truncate text-[10px] text-zinc-400">
                {!isSpotify && audioError
                  ? "Audio file missing"
                  : isSpotify
                    ? "Tap arrow for player"
                    : isPlaying
                      ? currentTrack.title
                      : "Beat Deck + Spotify"}
              </p>
              {!isSpotify && isPlaying && beatSyncMode && (
                <span className="flex h-2.5 items-end gap-px" aria-hidden="true">
                  {[0, 2, 5, 8].map((idx) => (
                    <span
                      key={idx}
                      className="w-0.5 rounded-full transition-[height] duration-75"
                      style={{
                        height: `${Math.max(15, Math.round((eqBars[idx] ?? 0.2) * 100))}%`,
                        backgroundColor: themePalette.primary,
                      }}
                    />
                  ))}
                </span>
              )}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Hide track controls" : "Show track controls"}
          aria-expanded={open}
          className="relative flex h-7 w-7 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-[#f7f0d8]"
        >
          <ChevronUp
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
          {!isSpotify && audioError && !open && (
            <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-400" />
          )}
        </button>
      </motion.div>
    </motion.div>
  );
};