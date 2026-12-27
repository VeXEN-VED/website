import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  FileText,
  Pause,
  Play,
  RotateCcw,
  Trash2,
  Upload,
  Waves,
} from "lucide-react";
import {
  useMusicPlayer,
  VibeIntensity,
} from "@/src/components/audio/MusicPlayerContext";

const INTENSITY_OPTIONS: { value: VibeIntensity; label: string; desc: string }[] = [
  { value: "chill", label: "Chill", desc: "Soft ambient glow" },
  { value: "balanced", label: "Balanced", desc: "Musical kick pulse" },
  { value: "overdrive", label: "Overdrive", desc: "Bold studio pulse & waveform" },
];

const ACCENT_SWATCHES = [
  { label: "Track Default", hex: null as string | null, preview: "#d97c8f" },
  { label: "Velvet Rose", hex: "#d97c8f", preview: "#d97c8f" },
  { label: "Champagne Gold", hex: "#e5c07b", preview: "#e5c07b" },
  { label: "Crimson Noir", hex: "#e11d48", preview: "#e11d48" },
  { label: "West Coast Dusk", hex: "#f59e0b", preview: "#f59e0b" },
  { label: "Brooklyn Blue", hex: "#7aa2f7", preview: "#7aa2f7" },
];

export const BeatSyncStudioSection: React.FC = () => {
  const {
    tracks,
    trackIndex,
    currentTrack,
    themePalette,
    isPlaying,
    beatSyncMode,
    beatSyncStatus,
    beatSyncProgress,
    beatPulse,
    audioBands,
    eqBars,
    liveBpm,
    vibeIntensity,
    accentOverride,
    togglePlay,
    selectTrack,
    triggerBeatCalibration,
    setVibeIntensity,
    setAccentOverride,
    addCustomTrack,
    attachAudioToTrack,
    removeCustomTrack,
    attachLyricsToCurrent,
    setPlayerMode,
    playerMode,
  } = useMusicPlayer();

  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const pairInputRef = useRef<HTMLInputElement | null>(null);
  const lrcInputRef = useRef<HTMLInputElement | null>(null);
  const pairTrackIdRef = useRef<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const syncPct = Math.round(beatSyncProgress * 100);
  const isSyncing = beatSyncStatus === "syncing";
  const isSynced = beatSyncStatus === "synced";

  const handleAudioFiles = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("audio/") && !/\.(mp3|m4a|wav|flac|ogg|aac)$/i.test(file.name)) {
      setUploadNotice("Please choose a valid audio file (.mp3, .m4a, .wav, .ogg, .flac).");
      return;
    }
    await addCustomTrack(file);
    setUploadNotice(`Loaded "${file.name}" — calibrating beats to 100%!`);
    setTimeout(() => setUploadNotice(null), 4500);
  };

  const handleLrcFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const count = attachLyricsToCurrent(text);
    setUploadNotice(
      count > 0
        ? `Synced ${count} lyric lines into the Dynamic Island.`
        : "No valid [mm:ss] timestamps found in that .lrc file."
    );
    setTimeout(() => setUploadNotice(null), 4500);
  };

  const displayBpm = liveBpm ?? currentTrack.bpm ?? null;

  return (
    <section
      id="studio"
      className="relative py-20 sm:py-28 px-[clamp(1rem,4vw,2.5rem)]"
    >
      <div className="mx-auto max-w-[1240px] space-y-10">
        {/* Section Heading */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#f7b538]">
              Interactive Audio Lab
            </p>
            <h2 className="font-display text-[clamp(2.4rem,5.2vw,4.25rem)] leading-[0.95] tracking-tight text-[#f7f0d8] text-balance">
              Beat Sync Studio
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl">
              Press sync to calibrate the site from 0% to 100% against real live FFT frequencies—or drop any song from your device to drive the cursor spotlight, acoustic waveform, and bottom Liquid Glass lyrics island.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={triggerBeatCalibration}
              className="relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-sm font-semibold text-black transition hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shrink-0"
              style={{
                backgroundColor: themePalette.primary,
                boxShadow:
                  isPlaying && beatSyncMode
                    ? `0 0 ${16 + beatPulse * 24}px rgba(${themePalette.rgb}, 0.5)`
                    : undefined,
              }}
            >
              {isSyncing && (
                <span
                  className="pointer-events-none absolute inset-y-0 left-0 bg-white/30 transition-[width] duration-75"
                  style={{ width: `${syncPct}%` }}
                />
              )}
              <Waves className="relative z-10 h-4 w-4" />
              <span className="relative z-10 tabular-nums">
                {isSyncing
                  ? `Calibrating ${syncPct}%`
                  : isSynced
                    ? "Re-Sync Beats"
                    : "Sync Beats 0→100%"}
              </span>
            </button>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          {/* LEFT: Live Spectrum & Calibration Deck */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#0d0d13]/90 p-5 sm:p-6 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-zinc-400">
                  {currentTrack.artist}
                  {currentTrack.album ? ` · ${currentTrack.album}` : ""}
                </p>
                <h3 className="mt-1 truncate text-xl sm:text-2xl font-semibold text-[#f7f0d8]">
                  {currentTrack.title}
                </h3>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right font-mono tabular-nums">
                  <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                    Tempo
                  </p>
                  <p
                    className="text-base font-semibold"
                    style={{ color: themePalette.primary }}
                  >
                    {displayBpm ? `${displayBpm} BPM` : "Listening"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  aria-label={isPlaying ? "Pause track" : "Play track"}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white text-black transition hover:scale-105 active:scale-95"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-black" />
                  ) : (
                    <Play className="h-4 w-4 fill-black ml-0.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Live Calibration Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span className="text-zinc-400">
                  {isSyncing
                    ? "Analyzing kick & transient floor..."
                    : isSynced
                      ? "Live FFT lock active · 100% calibrated"
                      : "Press Sync Beats or Play to lock live audio"}
                </span>
                <span style={{ color: themePalette.primary }}>
                  {isSynced ? "100%" : isSyncing ? `${syncPct}%` : "0%"}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full"
                  initial={false}
                  animate={{
                    width: `${isSynced ? 100 : isSyncing ? syncPct : 0}%`,
                  }}
                  transition={{ duration: 0.12 }}
                  style={{ backgroundColor: themePalette.primary }}
                />
              </div>
            </div>

            {/* Inline Spotify Embed OR 10-Band FFT Visualizer Stage */}
            {playerMode === "spotify" && currentTrack.spotifyTrackId ? (
              <div className="space-y-3 rounded-xl border border-white/10 bg-black/50 p-3">
                <iframe
                  key={currentTrack.spotifyTrackId}
                  title={`${currentTrack.title} on Spotify`}
                  src={`https://open.spotify.com/embed/track/${currentTrack.spotifyTrackId}?utm_source=generator&theme=0`}
                  width="100%"
                  height="152"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="rounded-lg border-0"
                />
                {!currentTrack.audioSrc && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-zinc-400">
                    <span>
                      Spotify streams cleanly here — attach a local audio file to unlock full-page FFT beat sync.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        pairTrackIdRef.current = currentTrack.id;
                        pairInputRef.current?.click();
                      }}
                      className="cursor-pointer font-medium text-[#f7f0d8] underline decoration-white/30 hover:decoration-white whitespace-nowrap"
                    >
                      Attach audio for {currentTrack.title}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative flex h-36 sm:h-44 items-end justify-between gap-2 rounded-xl border border-white/8 bg-black/50 p-4 overflow-hidden">
                <div
                  className="pointer-events-none absolute inset-0 opacity-25 transition-opacity duration-150"
                  style={{
                    background: `radial-gradient(circle at 50% 100%, ${themePalette.primary}, transparent 68%)`,
                    opacity: isPlaying && beatSyncMode ? 0.15 + beatPulse * 0.32 : 0.06,
                  }}
                />
                {eqBars.map((val, i) => (
                  <div
                    key={i}
                    className="relative z-10 flex h-full flex-1 flex-col justify-end"
                  >
                    <div
                      className="w-full rounded-t-md transition-[height] duration-75"
                      style={{
                        height: `${Math.max(8, Math.round(val * 100))}%`,
                        background: `linear-gradient(to top, ${themePalette.deep}, ${themePalette.primary})`,
                        opacity: isPlaying ? 0.92 : 0.3,
                      }}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Frequency Band Readouts */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-4 text-xs font-mono tabular-nums">
              {[
                { label: "Sub / Bass", value: audioBands.bass },
                { label: "Vocals / Mid", value: audioBands.mid },
                { label: "Air / Treble", value: audioBands.treble },
              ].map((band) => (
                <div key={band.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>{band.label}</span>
                    <span className="text-zinc-200">
                      {Math.round(band.value * 100)}%
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full transition-[width] duration-75"
                      style={{
                        width: `${Math.min(100, Math.round(band.value * 100))}%`,
                        backgroundColor: themePalette.primary,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Drop Any Song + Vibe Controls + Track Queue */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-[#0d0d13]/90 p-5 sm:p-6 backdrop-blur-xl">
            {/* Hidden Inputs */}
            <input
              ref={audioInputRef}
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.flac,.ogg"
              className="hidden"
              onChange={(e) => {
                void handleAudioFiles(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <input
              ref={pairInputRef}
              type="file"
              accept="audio/*,.mp3,.m4a,.wav,.flac,.ogg"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                const targetId = pairTrackIdRef.current;
                if (file && targetId) {
                  attachAudioToTrack(targetId, file);
                  const matched = tracks.find((t) => t.id === targetId);
                  setUploadNotice(
                    `Paired "${file.name}" with ${matched?.title ?? "track"} — calibrating live FFT beats!`
                  );
                  setTimeout(() => setUploadNotice(null), 4500);
                }
                pairTrackIdRef.current = null;
                e.target.value = "";
              }}
            />
            <input
              ref={lrcInputRef}
              type="file"
              accept=".lrc,.txt"
              className="hidden"
              onChange={(e) => {
                void handleLrcFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />

            {/* Drag & Drop Custom Song Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file?.name.toLowerCase().endsWith(".lrc")) {
                  void handleLrcFile(file);
                } else {
                  void handleAudioFiles(file);
                }
              }}
              className={`rounded-xl border border-dashed p-4 text-center transition ${
                dragging
                  ? "border-[#f7b538] bg-[#f7b538]/10"
                  : "border-white/20 bg-white/[0.02] hover:border-white/35"
              }`}
            >
              <Upload className="mx-auto h-5 w-5 text-[#f7b538]" />
              <p className="mt-2 text-sm font-medium text-[#f7f0d8]">
                Play any song with live beat sync
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                Drop MP3, M4A, WAV, FLAC, or OGG here — plus optional .lrc lyrics
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => audioInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20 whitespace-nowrap"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Choose Song
                </button>
                <button
                  type="button"
                  onClick={() => lrcInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-white/30 hover:text-white whitespace-nowrap"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Attach .lrc Lyrics
                </button>
              </div>
              {uploadNotice && (
                <p className="mt-2.5 text-xs text-[#f7b538]">{uploadNotice}</p>
              )}
            </div>

            {/* Vibe Intensity Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Aurora &amp; Wave Intensity</span>
                <span className="capitalize text-zinc-200">{vibeIntensity}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-white/[0.04] p-1">
                {INTENSITY_OPTIONS.map((opt) => {
                  const active = vibeIntensity === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setVibeIntensity(opt.value)}
                      className={`cursor-pointer rounded-lg px-2 py-2 text-xs font-medium transition ${
                        active
                          ? "bg-[#f7f0d8] text-black shadow-sm"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Theme Accent Swatches */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Beat Glow Palette</span>
                {accentOverride && (
                  <button
                    type="button"
                    onClick={() => setAccentOverride(null)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-zinc-400 hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_SWATCHES.map((swatch) => {
                  const active = accentOverride === swatch.hex;
                  return (
                    <button
                      key={swatch.label}
                      type="button"
                      onClick={() => setAccentOverride(swatch.hex)}
                      aria-label={swatch.label}
                      title={swatch.label}
                      className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition hover:scale-110 ${
                        active ? "border-white scale-110" : "border-white/15"
                      }`}
                    >
                      <span
                        className="h-5 w-5 rounded-full"
                        style={{ backgroundColor: swatch.preview }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Playlist Queue + Lana Del Rey Aesthetic Collection */}
            <div className="space-y-2 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Playlist &amp; Lana Del Rey ({tracks.length})</span>
                <button
                  type="button"
                  onClick={() =>
                    setPlayerMode(playerMode === "spotify" ? "deck" : "spotify")
                  }
                  className="cursor-pointer text-[11px] text-[#1ED760] hover:underline whitespace-nowrap"
                >
                  {playerMode === "spotify" ? "Switch to Live Deck" : "Spotify Mode"}
                </button>
              </div>
              <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
                {tracks.map((track, idx) => {
                  const active = idx === trackIndex;
                  const hasLocalAudio = Boolean(track.audioSrc);
                  return (
                    <div
                      key={track.id}
                      className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
                        active
                          ? "bg-white/10 text-[#f7f0d8]"
                          : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectTrack(idx)}
                        className="min-w-0 flex-1 flex items-center gap-2 cursor-pointer text-left"
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: track.accentColor || track.accent }}
                        />
                        <span className="truncate">
                          {track.title}
                          <span className="ml-1.5 text-[11px] text-zinc-500">
                            · {track.artist}
                          </span>
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {hasLocalAudio ? (
                          <span className="font-mono text-[10px] text-emerald-400/90 whitespace-nowrap">
                            FFT
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              pairTrackIdRef.current = track.id;
                              pairInputRef.current?.click();
                            }}
                            title={`Attach your MP3/M4A file to enable live beat sync for ${track.title}`}
                            className="cursor-pointer font-mono text-[10px] text-zinc-400 hover:text-white underline decoration-white/25 whitespace-nowrap"
                          >
                            +Audio
                          </button>
                        )}
                        {track.isCustom && (
                          <button
                            type="button"
                            onClick={() => removeCustomTrack(track.id)}
                            aria-label={`Remove ${track.title}`}
                            className="cursor-pointer p-0.5 text-zinc-500 hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
