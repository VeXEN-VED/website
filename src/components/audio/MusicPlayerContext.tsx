import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import rawTracks from "./tracks.json";

export type PlayerMode = "deck" | "spotify";
export type SyncMode = "live-fft" | "bpm-fallback" | "idle" | "spotify";
export type BeatSyncStatus = "idle" | "waiting" | "syncing" | "synced" | "error";
export type VibeIntensity = "chill" | "balanced" | "overdrive";

export interface ThemePalette {
  primary: string;
  rgb: string;
  soft: string;
  softRgb: string;
  deep: string;
  deepRgb: string;
  ring: string;
  ringRgb: string;
  dotColors: [string, string, string, string];
}

export interface LyricLine {
  time: number; // in seconds
  text: string;
}

export interface AudioBands {
  bass: number; // 0..1 (30–180 Hz, smoothed)
  mid: number; // 0..1 (180–2200 Hz, smoothed)
  treble: number; // 0..1 (2200–12000 Hz, smoothed)
  isBeat: boolean;
  beatCount: number;
  relativeEnergy: number; // 0..1.5 normalized against local rolling peak
  peakSustain: number; // 0..1 ramps up during sustained loud peaks
  overdrive: number; // 1.0..1.65 smooth escalation on long peak holds
  lastBeatStrength: number; // 0..1 strength of the most recent beat hit
  songIntensity: number; // 0..1 normalized overall intensity
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  album?: string;
  bpm?: number;
  accent: string;
  accentColor: string;
  secondary: string;
  spotifyTrackId: string;
  spotifyUrl: string;
  audioSrc?: string;
  startAt?: number;
  coverUrl?: string;
  lyrics?: LyricLine[];
  notes: number[];
  isCustom?: boolean;
}

export type Track = TrackItem;

interface RawTrackInput {
  id: string;
  title: string;
  artist: string;
  album?: string;
  bpm?: number;
  accent?: string;
  accentColor?: string;
  secondary?: string;
  spotifyTrackId?: string;
  spotifyUrl?: string;
  audioSrc?: string;
  startAt?: number;
  coverUrl?: string;
  lyrics?: LyricLine[];
  notes?: number[];
}

interface SpotifyPlaybackUpdateData {
  isPaused: boolean;
  isBuffering: boolean;
  duration: number;
  position: number;
}

interface SpotifyPlaybackStartedData {
  playingURI: string;
}

interface SpotifyEmbedController {
  loadEntity?: (uriOrUrl: string, preferVideo?: boolean) => void;
  loadUri?: (uriOrUrl: string) => void;
  play: () => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  destroy: () => void;
  addListener: (
    event: string,
    cb: (e: { data: SpotifyPlaybackUpdateData | SpotifyPlaybackStartedData }) => void
  ) => void;
}

interface SpotifyIFrameAPI {
  createController: (
    element: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (IFrameAPI: SpotifyIFrameAPI) => void;
    __spotifyIframeAPI?: SpotifyIFrameAPI;
  }
}

export const THEME_OVERRIDE_HEX: string | null = null;

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if ([r, g, b].every((n) => Number.isFinite(n))) return [r, g, b];
  } else if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if ([r, g, b].every((n) => Number.isFinite(n))) return [r, g, b];
  }
  return [34, 211, 238];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function buildThemePalette(accentHex: string): ThemePalette {
  const base = hexToRgbTuple(accentHex);
  const white: [number, number, number] = [248, 250, 252];
  const slate: [number, number, number] = [148, 163, 184];
  const darkSlate: [number, number, number] = [15, 23, 42];

  const softTuple = mixRgb(base, white, 0.42);
  const deepTuple = mixRgb(base, darkSlate, 0.36);
  const mutedTuple = mixRgb(base, slate, 0.35);
  const ringTuple = mixRgb(base, slate, 0.52);

  const primary = rgbToHex(base);
  const soft = rgbToHex(softTuple);
  const deep = rgbToHex(deepTuple);
  const muted = rgbToHex(mutedTuple);
  const ring = rgbToHex(ringTuple);

  return {
    primary,
    rgb: `${base[0]}, ${base[1]}, ${base[2]}`,
    soft,
    softRgb: `${softTuple[0]}, ${softTuple[1]}, ${softTuple[2]}`,
    deep,
    deepRgb: `${deepTuple[0]}, ${deepTuple[1]}, ${deepTuple[2]}`,
    ring,
    ringRgb: `${ringTuple[0]}, ${ringTuple[1]}, ${ringTuple[2]}`,
    dotColors: [primary, soft, muted, "#f8fafc"],
  };
}

export const ONE_MORE_HOUR_LYRICS: LyricLine[] = [
  { time: 2, text: "Just a moment" },
  { time: 6, text: "Right before all the song ends" },
  { time: 16, text: "Was I brave enough to tell you?" },
  { time: 20, text: "But there ain't gonna be another chance" },
  { time: 27, text: "It's not fun until" },
  { time: 34, text: "And everything's still" },
  { time: 43, text: "Minutes are racing" },
  { time: 50, text: "Whatever I've done" },
  { time: 54, text: "I did it for love" },
  { time: 58, text: "I did it for fun" },
  { time: 63, text: "Couldn't get enough" },
  { time: 67, text: "I did it for fame" },
  { time: 72, text: "But never for money" },
  { time: 77, text: "Not for houses" },
  { time: 83, text: "Not for her" },
  { time: 86, text: "Not for my future children" },
  { time: 94, text: "Until now" },
  { time: 110, text: "How could I love again?" },
  { time: 114, text: "How could I ever ask for more?" },
  { time: 125, text: "Into the road ahead" },
  { time: 129, text: "Into a life I can't ignore" },
  { time: 138, text: "How could I love again?" },
  { time: 143, text: "How can I walk this path with shame?" },
  { time: 152, text: "With no more time to spend" },
  { time: 157, text: "I know the answers more and more" },
  { time: 164, text: "As long as I can" },
  { time: 168, text: "As long as I can" },
  { time: 172, text: "Spend some time alone" },
  { time: 178, text: "As long as I can" },
  { time: 182, text: "As long as I can" },
  { time: 186, text: "Be the man I am" },
  { time: 289, text: "As long as I can" },
  { time: 293, text: "As long as I can" },
  { time: 297, text: "Spend some time alone" },
  { time: 303, text: "As long as I can" },
  { time: 307, text: "As long as I can" },
  { time: 311, text: "Remember who I am" },
  { time: 317, text: "As long as I can" },
  { time: 321, text: "As long as I can" },
  { time: 325, text: "Spend some time alone" },
  { time: 331, text: "As long as I can" },
  { time: 335, text: "As long as I can" },
  { time: 340, text: "Be the man I am" },
  { time: 361, text: "Just a minute, fella, right before you go out there" },
  { time: 365, text: "All your horses sit, you're not a last minute man" },
  { time: 370, text: "One more hour and you know your life is one to share" },
  { time: 375, text: "Just a minute, fella, right before we go out there" },
  { time: 380, text: "All those people said you wouldn't last a minute there" },
  { time: 385, text: "I'm with you and I could roll into another year" },
  { time: 390, text: "Just a minute, fella, right before you go out there" },
  { time: 395, text: "All your horses sit, you're not a last minute man" },
  { time: 400, text: "One more hour and you know your life is one to share" },
  { time: 405, text: "Just a minute, fella, right before you go out there" },
  { time: 410, text: "All those people said you wouldn't last a minute there" },
];

function extractSpotifyTrackId(url?: string): string {
  if (!url) return "";
  const match = url.match(/spotify\.com\/(?:track|playlist|album)\/([a-zA-Z0-9]+)/);
  return match?.[1] ?? "";
}

function normalizeTracks(items: RawTrackInput[]): TrackItem[] {
  return items.map((item) => {
    const accent = item.accentColor || item.accent || "#22d3ee";
    const lyrics =
      item.lyrics && item.lyrics.length > 0
        ? item.lyrics
        : item.id === "one-more-hour"
          ? ONE_MORE_HOUR_LYRICS
          : undefined;

    return {
      id: item.id,
      title: item.title,
      artist: item.artist,
      album: item.album,
      bpm: item.bpm,
      accent,
      accentColor: accent,
      secondary: item.secondary || accent,
      spotifyTrackId: item.spotifyTrackId || extractSpotifyTrackId(item.spotifyUrl),
      spotifyUrl: item.spotifyUrl || "",
      audioSrc: item.audioSrc,
      startAt: item.startAt ?? 0,
      coverUrl: item.coverUrl,
      lyrics,
      notes: item.notes ?? [],
    };
  });
}

export const PLAYLIST: TrackItem[] = normalizeTracks(rawTracks as RawTrackInput[]);

export const CONFIGURED_SPOTIFY_URL =
  (import.meta.env.VITE_SPOTIFY_PLAYLIST_URL as string | undefined)?.trim() || "";

export function parseLrcLyrics(lrcText: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

  for (const rawLine of lrcText.split(/\r?\n/)) {
    const matches = Array.from(rawLine.matchAll(timeTagRegex));
    if (matches.length === 0) continue;
    const text = rawLine.replace(timeTagRegex, "").trim();
    if (!text) continue;

    for (const match of matches) {
      const mins = parseInt(match[1], 10) || 0;
      const secs = parseInt(match[2], 10) || 0;
      const fracRaw = match[3] || "0";
      const frac = parseInt(fracRaw, 10) / Math.pow(10, fracRaw.length);
      lines.push({ time: mins * 60 + secs + frac, text });
    }
  }

  return lines.sort((a, b) => a.time - b.time);
}

const IDLE_EQ = [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12];
const ZERO_BANDS: AudioBands = {
  bass: 0,
  mid: 0,
  treble: 0,
  isBeat: false,
  beatCount: 0,
  relativeEnergy: 0,
  peakSustain: 0,
  overdrive: 1,
  lastBeatStrength: 0,
  songIntensity: 0,
};

const CALIBRATION_MS = 1400;
const BAR_COUNT = 10;
const BAR_EDGES_HZ = [35, 65, 110, 185, 310, 520, 880, 1550, 2900, 5800, 13000];

interface MusicContextValue {
  tracks: TrackItem[];
  trackIndex: number;
  currentTrackIndex: number;
  currentTrack: TrackItem;
  themePalette: ThemePalette;
  isPlaying: boolean;
  beatSyncMode: boolean;
  beatSyncStatus: BeatSyncStatus;
  beatSyncProgress: number;
  playerMode: PlayerMode;
  beatPulse: number;
  audioBands: AudioBands;
  eqBars: number[];
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  audioError: string | null;
  syncMode: SyncMode;
  currentLyric: string | null;
  nextLyric: string | null;
  spotifyEntityUrl: string;
  spotifyPlayingUri: string | null;
  spotifyReady: boolean;
  registerSpotifyContainer: (el: HTMLDivElement | null) => void;
  togglePlay: () => Promise<void>;
  play: () => Promise<void>;
  pause: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  selectTrack: (idx: number) => void;
  toggleBeatSync: () => void;
  setPlayerMode: (mode: PlayerMode) => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  triggerBeatCalibration: () => void;
  vibeIntensity: VibeIntensity;
  setVibeIntensity: (level: VibeIntensity) => void;
  accentOverride: string | null;
  setAccentOverride: (hex: string | null) => void;
  liveBpm: number | null;
  addCustomTrack: (audioFile: File, lrcFile?: File) => Promise<void>;
  attachAudioToTrack: (trackId: string, audioFile: File) => void;
  removeCustomTrack: (id: string) => void;
  attachLyricsToCurrent: (lrcText: string) => number;
}

const MusicPlayerContext = createContext<MusicContextValue | null>(null);

export const useMusicPlayer = () => {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) {
    throw new Error("useMusicPlayer must be used inside MusicPlayerProvider");
  }
  return ctx;
};

export const MusicPlayerProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tracks, setTracks] = useState<TrackItem[]>(PLAYLIST);
  const [trackIndex, setTrackIndex] = useState(0);
  const [vibeIntensity, setVibeIntensity] = useState<VibeIntensity>("balanced");
  const [accentOverride, setAccentOverride] = useState<string | null>(null);
  const [liveBpm, setLiveBpm] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [deckPlaying, setDeckPlaying] = useState(false);
  const [spotifyPlaying, setSpotifyPlaying] = useState(false);

  const [beatSyncMode, setBeatSyncMode] = useState(false);
  const [beatSyncStatus, setBeatSyncStatus] = useState<BeatSyncStatus>("idle");
  const [beatSyncProgress, setBeatSyncProgress] = useState(0);

  const [playerMode, setPlayerModeState] = useState<PlayerMode>("deck");
  const [beatPulse, setBeatPulse] = useState(0);
  const [audioBands, setAudioBands] = useState<AudioBands>(ZERO_BANDS);
  const [eqBars, setEqBars] = useState<number[]>(IDLE_EQ);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [syncMode, setSyncMode] = useState<SyncMode>("idle");

  const [spotifyContainer, setSpotifyContainer] = useState<HTMLDivElement | null>(
    null
  );
  const [spotifyReady, setSpotifyReady] = useState(false);
  const [spotifyPlayingUri, setSpotifyPlayingUri] = useState<string | null>(null);
  const [spotifyTime, setSpotifyTime] = useState(0);
  const [spotifyDuration, setSpotifyDuration] = useState(0);

  const [currentLyric, setCurrentLyric] = useState<string | null>(null);
  const [nextLyric, setNextLyric] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const prevBinsRef = useRef<Uint8Array<ArrayBuffer> | null>(null);

  const spotifyControllerRef = useRef<SpotifyEmbedController | null>(null);
  const lastLoadedSpotifyUrlRef = useRef<string>("");

  const calibrationStartRef = useRef<number | null>(null);
  const pulseTargetRef = useRef(0);
  const pulseRef = useRef(0);
  const beatCountRef = useRef(0);
  const smoothedBarsRef = useRef<number[]>([...IDLE_EQ]);
  const lastUiPushRef = useRef(0);
  const lastResumeTryRef = useRef(0);
  const pendingSeekStartRef = useRef<string | null>(null);
  const shouldAutoPlayDeckRef = useRef(false);
  const beatTimesRef = useRef<number[]>([]);
  const customUrlsRef = useRef<string[]>([]);

  const currentTrack = tracks[trackIndex] ?? {
    id: "empty",
    title: "No tracks configured",
    artist: "Add tracks in tracks.json",
    accent: "#22d3ee",
    accentColor: "#22d3ee",
    secondary: "#22d3ee",
    spotifyTrackId: "",
    spotifyUrl: "",
    notes: [],
  };

  const activeAccentHex =
    accentOverride || THEME_OVERRIDE_HEX || currentTrack.accent || "#22d3ee";

  const themePalette = useMemo(
    () => buildThemePalette(activeAccentHex),
    [activeAccentHex]
  );

  useEffect(() => {
    const urls = customUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const isRemoteAudio = Boolean(
    currentTrack.audioSrc && /^https?:\/\//i.test(currentTrack.audioSrc)
  );

  const spotifyEntityUrl =
    CONFIGURED_SPOTIFY_URL ||
    currentTrack.spotifyUrl ||
    tracks.find((t) => t.spotifyUrl)?.spotifyUrl ||
    "";

  useEffect(() => {
    setIsPlaying(playerMode === "deck" ? deckPlaying : spotifyPlaying);
  }, [playerMode, deckPlaying, spotifyPlaying]);

  useEffect(() => {
    if (playerMode === "spotify") {
      setSyncMode("spotify");
      setCurrentTime(spotifyTime);
      setDuration(spotifyDuration);
    } else if (beatSyncMode && deckPlaying) {
      setSyncMode("live-fft");
    } else {
      setSyncMode("idle");
    }
  }, [playerMode, beatSyncMode, deckPlaying, spotifyTime, spotifyDuration]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = isMuted ? 0 : volume;
      audio.muted = isMuted;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    setAudioError(null);
    pendingSeekStartRef.current = null;

    if (playerMode === "deck" && beatSyncMode && deckPlaying) {
      calibrationStartRef.current = performance.now();
      setBeatSyncStatus("syncing");
      setBeatSyncProgress(0);
    }
  }, [currentTrack.id, playerMode, beatSyncMode, deckPlaying]);

  useEffect(() => {
    const activeTrack =
      playerMode === "deck"
        ? currentTrack
        : spotifyPlayingUri
          ? tracks.find(
              (t) =>
                t.spotifyTrackId && spotifyPlayingUri.includes(t.spotifyTrackId)
            )
          : undefined;

    const lyrics = activeTrack?.lyrics;
    if (!lyrics || lyrics.length === 0) {
      setCurrentLyric(null);
      setNextLyric(null);
      return;
    }

    const t = playerMode === "deck" ? currentTime : spotifyTime;
    let foundIdx = -1;
    for (let i = 0; i < lyrics.length; i++) {
      if (t >= lyrics[i].time) {
        foundIdx = i;
      } else {
        break;
      }
    }

    if (foundIdx >= 0) {
      setCurrentLyric(lyrics[foundIdx].text);
      setNextLyric(lyrics[foundIdx + 1]?.text ?? null);
    } else {
      setCurrentLyric(null);
      setNextLyric(lyrics[0]?.text ?? null);
    }
  }, [playerMode, currentTrack, spotifyPlayingUri, currentTime, spotifyTime]);

  const resumeContextIfNeeded = useCallback((ctx: AudioContext | null) => {
    if (!ctx) return;
    const state = ctx.state as string;
    if (state === "suspended" || state === "interrupted") {
      ctx.resume().catch(() => {});
    }
  }, []);

  const ensureAudioGraph = useCallback(() => {
    if (typeof window === "undefined") return null;
    const audio = audioRef.current;
    if (!audio) return null;

    try {
      if (!audioCtxRef.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        audioCtxRef.current = new AudioCtx();
      }

      const ctx = audioCtxRef.current;
      resumeContextIfNeeded(ctx);

      if (!sourceNodeRef.current) {
        const source = ctx.createMediaElementSource(audio);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 1024;
        analyser.smoothingTimeConstant = 0.76; // smooth raw FFT jitter at the source

        source.connect(analyser);
        analyser.connect(ctx.destination);

        sourceNodeRef.current = source;
        analyserRef.current = analyser;
        freqDataRef.current = new Uint8Array(
          new ArrayBuffer(analyser.frequencyBinCount)
        );
        prevBinsRef.current = new Uint8Array(
          new ArrayBuffer(analyser.frequencyBinCount)
        );
      }

      return ctx;
    } catch {
      return null;
    }
  }, [resumeContextIfNeeded]);

  useEffect(() => {
    const wake = () => {
      if (playerMode === "deck" && deckPlaying) {
        resumeContextIfNeeded(audioCtxRef.current);
      }
    };
    window.addEventListener("touchstart", wake, { passive: true });
    window.addEventListener("pointerdown", wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      window.removeEventListener("touchstart", wake);
      window.removeEventListener("pointerdown", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [playerMode, deckPlaying, resumeContextIfNeeded]);

  const resetVisuals = useCallback(() => {
    pulseTargetRef.current = 0;
    pulseRef.current = 0;
    beatCountRef.current = 0;
    smoothedBarsRef.current = [...IDLE_EQ];
    setBeatPulse(0);
    setAudioBands(ZERO_BANDS);
    setEqBars(IDLE_EQ);
  }, []);

  // Smooth, musical FFT beat detection with fluid sustained-peak overdrive
  useEffect(() => {
    if (playerMode !== "deck" || !deckPlaying || !beatSyncMode) {
      if (playerMode === "deck" && beatSyncMode && !deckPlaying) {
        setBeatSyncStatus("waiting");
        setBeatSyncProgress(0);
      } else {
        setBeatSyncStatus("idle");
        setBeatSyncProgress(0);
      }
      resetVisuals();
      return;
    }

    ensureAudioGraph();
    if (
      !analyserRef.current ||
      !freqDataRef.current ||
      !prevBinsRef.current ||
      !audioCtxRef.current
    ) {
      setBeatSyncStatus("error");
      return;
    }

    prevBinsRef.current.fill(0);
    calibrationStartRef.current = performance.now();
    beatCountRef.current = 0;
    pulseTargetRef.current = 0;
    pulseRef.current = 0;
    setBeatSyncStatus("syncing");
    setBeatSyncProgress(0);

    let rafId = 0;
    let calibrated = false;
    let prevTime = 0;
    let lastBeatMs = 0;

    let prevBass = 0;
    let prevPunch = 0;
    let fluxMean = 0;
    const bandFloor = new Float32Array(BAR_COUNT);
    const bandCeil = new Float32Array(BAR_COUNT).fill(0.28);
    let barTime = 0;
    let fluxVar = 0.0008;
    let bassMean = 0;
    let localPeakBass = 0.18;
    let localPeakFlux = 0.035;
    let energyBaseline = 0.2;
    let peakSustain = 0;

    // Smoothly filtered outputs so consumers never receive twitchy spikes
    let smoothBass = 0;
    let smoothMid = 0;
    let smoothTreble = 0;
    let smoothRelEnergy = 0;
    let smoothOverdrive = 1;

    const avgRange = (
      bins: Uint8Array<ArrayBuffer>,
      binHz: number,
      minHz: number,
      maxHz: number
    ) => {
      const start = Math.max(0, Math.floor(minHz / binHz));
      const end = Math.min(bins.length - 1, Math.ceil(maxHz / binHz));
      let sum = 0;
      let count = 0;
      for (let i = start; i <= end; i++) {
        sum += bins[i];
        count += 1;
      }
      return count > 0 ? sum / (count * 255) : 0;
    };

    const tick = (now: number) => {
      const analyser = analyserRef.current;
      const bins = freqDataRef.current;
      const prevBins = prevBinsRef.current;
      const ctx = audioCtxRef.current;
      if (!analyser || !bins || !prevBins || !ctx) return;

      if ((ctx.state as string) !== "running" && now - lastResumeTryRef.current > 1200) {
        lastResumeTryRef.current = now;
        resumeContextIfNeeded(ctx);
      }

      const dt =
        prevTime === 0
          ? 0.016
          : Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      analyser.getByteFrequencyData(bins);
      const binHz = ctx.sampleRate / analyser.fftSize;

      const rawBass = avgRange(bins, binHz, 30, 180);
      const rawPunch = avgRange(bins, binHz, 180, 500);
      const rawMid = avgRange(bins, binHz, 180, 2200);
      const rawTreble = avgRange(bins, binHz, 2200, 12000);
      const overallEnergy = rawBass * 0.55 + rawMid * 0.35 + rawTreble * 0.1;

      // Focus spectral flux heavily on real kick/snare body (avoids vocal/hi-hat chatter)
      const fluxStart = Math.max(0, Math.floor(30 / binHz));
      const fluxEnd = Math.min(bins.length - 1, Math.ceil(2400 / binHz));
      let weightedFluxSum = 0;
      let weightTotal = 0;

      for (let i = fluxStart; i <= fluxEnd; i++) {
        const diff = (bins[i] - prevBins[i]) / 255;
        prevBins[i] = bins[i];
        if (diff > 0) {
          const hz = i * binHz;
          const w = hz < 180 ? 1.8 : hz < 600 ? 0.95 : 0.35;
          weightedFluxSum += diff * w;
        }
        weightTotal += 1;
      }

      const spectralFlux = weightTotal > 0 ? weightedFluxSum / weightTotal : 0;
      const bassRise = Math.max(0, rawBass - prevBass);
      const punchRise = Math.max(0, rawPunch - prevPunch);
      prevBass = rawBass;
      prevPunch = rawPunch;

      const transient = spectralFlux * 2.2 + bassRise * 1.45 + punchRise * 0.55;

      // Relative rolling peak AGC
      localPeakBass = Math.max(rawBass, localPeakBass * Math.exp(-dt * 0.34), 0.16);
      localPeakFlux = Math.max(
        transient,
        localPeakFlux * Math.exp(-dt * 0.38),
        0.032
      );
      const relTarget = Math.min(1.35, rawBass / localPeakBass);

      // Adaptive stats
      const statsAlpha = 1 - Math.exp(-dt * 1.25);
      fluxMean += (transient - fluxMean) * statsAlpha;
      const fluxDiff = transient - fluxMean;
      fluxVar += (fluxDiff * fluxDiff - fluxVar) * statsAlpha;
      const fluxStd = Math.sqrt(Math.max(0.000025, fluxVar));

      const bassAlpha = 1 - Math.exp(-dt * 1.8);
      bassMean += (rawBass - bassMean) * bassAlpha;

      const slowAlpha = 1 - Math.exp(-dt * 0.22);
      energyBaseline += (overallEnergy - energyBaseline) * slowAlpha;

      // Smooth sustained-peak tracker: escalates gracefully without nervous spikes
      const holdingHighPeak =
        overallEnergy > 0.16 &&
        (rawBass > Math.max(0.26, energyBaseline * 1.06) ||
          overallEnergy > energyBaseline * 1.2);

      if (holdingHighPeak) {
        peakSustain = Math.min(1, peakSustain + dt * 0.45);
      } else {
        peakSustain = Math.max(0, peakSustain - dt * 0.65);
      }

      const overdriveTarget = 1 + peakSustain * 0.65; // smooth 1.0x -> 1.65x

      const calStart = calibrationStartRef.current ?? now;
      const progress = Math.min(1, (now - calStart) / CALIBRATION_MS);

      const zScore = (transient - fluxMean) / Math.max(0.015, fluxStd);
      const relativeKickJump = rawBass - bassMean;

      // Musical beat cooldown (270ms ≈ ~222 BPM ceiling) stops vibrating double-triggers
      let isBeat = false;
      if (progress >= 0.2 && overallEnergy > 0.045 && now - lastBeatMs > 270) {
        const fluxHit =
          transient > 0.026 &&
          (zScore > 1.3 || transient > localPeakFlux * 0.72);
        const bassHit =
          relativeKickJump > Math.max(0.036, localPeakBass * 0.15) &&
          rawBass > 0.11;

        if (fluxHit || bassHit) {
          isBeat = true;
          lastBeatMs = now;
          beatCountRef.current += 1;
          // Track recent beat intervals to display a live BPM estimate
          const history = beatTimesRef.current;
          history.push(now);
          if (history.length > 10) history.shift();
          if (history.length >= 4) {
            const deltas: number[] = [];
            for (let k = 1; k < history.length; k++) {
              const d = history[k] - history[k - 1];
              if (d >= 280 && d <= 1250) deltas.push(d);
            }
            if (deltas.length >= 3) {
              deltas.sort((a, b) => a - b);
              const median = deltas[Math.floor(deltas.length / 2)];
              const est = Math.round(60000 / median);
              if (est >= 55 && est <= 205) setLiveBpm(est);
            }
          }
          const hitStrength = Math.min(
            0.94,
            0.54 +
              Math.max(0, zScore - 1.0) * 0.18 +
              relTarget * 0.16 +
              peakSustain * 0.1
          );
          pulseTargetRef.current = Math.max(pulseTargetRef.current, hitStrength);
        }
      }

      // Smooth dual envelope: velvety punch-in, graceful release
      const targetFloor =
        overallEnergy > 0.045 ? Math.min(0.16, relTarget * 0.13) : 0;
      pulseTargetRef.current = Math.max(
        pulseTargetRef.current * Math.exp(-dt * 4.4),
        targetFloor
      );

      const isRising = pulseTargetRef.current > pulseRef.current;
      const envAlpha = 1 - Math.exp(-dt * (isRising ? 14.5 : 5.6));
      pulseRef.current += (pulseTargetRef.current - pulseRef.current) * envAlpha;

      // Smooth audio band signals
      const bandAlpha = 1 - Math.exp(-dt * 9.0);
      smoothBass += ((overallEnergy < 0.025 ? 0 : rawBass) - smoothBass) * bandAlpha;
      smoothMid += ((overallEnergy < 0.025 ? 0 : rawMid) - smoothMid) * bandAlpha;
      smoothTreble +=
        ((overallEnergy < 0.025 ? 0 : rawTreble) - smoothTreble) * bandAlpha;
      smoothRelEnergy +=
        ((overallEnergy < 0.025 ? 0 : relTarget) - smoothRelEnergy) *
        (1 - Math.exp(-dt * 7.0));
      smoothOverdrive +=
        ((overallEnergy < 0.025 ? 1 : overdriveTarget) - smoothOverdrive) *
        (1 - Math.exp(-dt * 4.0));

      // Adaptive per-band relative spectrum bars — never flatlines on loud drops
      barTime += dt;
      for (let i = 0; i < BAR_COUNT; i++) {
        const lo = BAR_EDGES_HZ[i];
        const hi = BAR_EDGES_HZ[i + 1];
        const start = Math.max(0, Math.floor(lo / binHz));
        const end = Math.min(bins.length - 1, Math.max(start, Math.ceil(hi / binHz)));
        let peak = 0;
        let bandSum = 0;
        for (let b = start; b <= end; b++) {
          const val = bins[b] / 255;
          if (val > peak) peak = val;
          bandSum += val;
        }
        const bandMean = bandSum / Math.max(1, end - start + 1);
        const raw = peak * 0.42 + bandMean * 0.58;

        // Track rolling floor & ceiling per frequency band so dynamics stay expressive
        if (overallEnergy >= 0.025) {
          if (raw < bandFloor[i]) {
            bandFloor[i] += (raw - bandFloor[i]) * (1 - Math.exp(-dt * 4.5));
          } else {
            bandFloor[i] += (raw - bandFloor[i]) * (1 - Math.exp(-dt * 0.35));
          }

          if (raw > bandCeil[i]) {
            bandCeil[i] += (raw - bandCeil[i]) * (1 - Math.exp(-dt * 7.5));
          } else {
            bandCeil[i] += (raw - bandCeil[i]) * (1 - Math.exp(-dt * 0.55));
          }
        }

        const span = Math.max(0.08, bandCeil[i] - bandFloor[i]);
        const normalized = Math.max(0, Math.min(1, (raw - bandFloor[i] * 0.92) / span));
        // Gentle per-band musical motion curve so bars breathe relative to each other
        const shaped = Math.pow(normalized, 1.35);
        const breath = 0.08 * Math.sin(barTime * (4.2 + i * 0.65) + i * 1.3);
        const target =
          overallEnergy < 0.025
            ? 0.06
            : Math.max(0.12, Math.min(0.96, 0.14 + shaped * 0.78 + breath));

        const barRate = target > smoothedBarsRef.current[i] ? 16 : 7.5;
        smoothedBarsRef.current[i] +=
          (target - smoothedBarsRef.current[i]) * (1 - Math.exp(-dt * barRate));
      }

      if (isBeat || now - lastUiPushRef.current >= 26) {
        lastUiPushRef.current = now;
        setBeatPulse(pulseRef.current);
        setEqBars([...smoothedBarsRef.current]);
        setAudioBands({
          bass: smoothBass,
          mid: smoothMid,
          treble: smoothTreble,
          isBeat,
          beatCount: beatCountRef.current,
          relativeEnergy: smoothRelEnergy,
          peakSustain: overallEnergy < 0.025 ? 0 : peakSustain,
          overdrive: smoothOverdrive,
          lastBeatStrength: isBeat ? Math.min(1, Math.max(0.55, smoothBass)) : Math.min(1, smoothBass * 0.75),
          songIntensity: overallEnergy < 0.025 ? 0 : Math.min(1, smoothRelEnergy),
        });

        if (!calibrated) {
          setBeatSyncProgress(progress);
          if (progress >= 1) {
            calibrated = true;
            setBeatSyncStatus("synced");
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [
    playerMode,
    deckPlaying,
    beatSyncMode,
    ensureAudioGraph,
    resumeContextIfNeeded,
    resetVisuals,
  ]);

  const registerSpotifyContainer = useCallback((el: HTMLDivElement | null) => {
    setSpotifyContainer(el);
  }, []);

  useEffect(() => {
    if (playerMode !== "spotify" || !spotifyContainer || !spotifyEntityUrl) {
      return;
    }

    let cancelled = false;
    let localController: SpotifyEmbedController | null = null;

    const mountController = (IFrameAPI: SpotifyIFrameAPI) => {
      if (cancelled || !spotifyContainer) return;
      try {
        spotifyContainer.innerHTML = "";
        const host = document.createElement("div");
        spotifyContainer.appendChild(host);

        IFrameAPI.createController(
          host,
          {
            uri: spotifyEntityUrl,
            width: "100%",
            height:
              spotifyEntityUrl.includes("/playlist/") ||
              spotifyEntityUrl.includes("/album/")
                ? 352
                : 152,
          },
          (controller) => {
            if (cancelled) {
              try {
                controller?.destroy?.();
              } catch {
                // Ignore cross-origin teardown errors
              }
              return;
            }
            localController = controller;
            spotifyControllerRef.current = controller;
            lastLoadedSpotifyUrlRef.current = spotifyEntityUrl;
            setSpotifyReady(true);

            try {
              controller.addListener("playback_started", (e) => {
                const data = e?.data as SpotifyPlaybackStartedData | undefined;
                if (data?.playingURI) {
                  setSpotifyPlayingUri(data.playingURI);
                  setSpotifyPlaying(true);
                }
              });

              controller.addListener("playback_update", (e) => {
                const data = e?.data as SpotifyPlaybackUpdateData | undefined;
                if (typeof data?.isPaused === "boolean") {
                  setSpotifyPlaying(!data.isPaused);
                }
                if (typeof data?.position === "number") {
                  setSpotifyTime(data.position / 1000);
                }
                if (typeof data?.duration === "number") {
                  setSpotifyDuration(data.duration / 1000);
                }
              });
            } catch {
              // Ignore listener errors from sandboxed iframe
            }
          }
        );
      } catch {
        setSpotifyReady(false);
      }
    };

    if (window.__spotifyIframeAPI) {
      mountController(window.__spotifyIframeAPI);
    } else {
      window.onSpotifyIframeApiReady = (IFrameAPI) => {
        window.__spotifyIframeAPI = IFrameAPI;
        mountController(IFrameAPI);
      };

      const existingScript = document.querySelector(
        'script[src="https://open.spotify.com/embed/iframe-api/v1"]'
      );
      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://open.spotify.com/embed/iframe-api/v1";
        script.async = true;
        script.crossOrigin = "anonymous";
        script.onerror = () => {
          setSpotifyReady(false);
        };
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      setSpotifyReady(false);
      setSpotifyPlaying(false);
      if (localController) {
        try {
          localController.destroy?.();
        } catch {
          // Ignore cross-origin destroy errors
        }
      }
      if (spotifyControllerRef.current === localController) {
        spotifyControllerRef.current = null;
      }
    };
  }, [playerMode, spotifyContainer, spotifyEntityUrl]);

  useEffect(() => {
    const controller = spotifyControllerRef.current;
    if (
      playerMode !== "spotify" ||
      !controller ||
      !spotifyEntityUrl ||
      lastLoadedSpotifyUrlRef.current === spotifyEntityUrl
    ) {
      return;
    }
    try {
      if (controller.loadEntity) {
        controller.loadEntity(spotifyEntityUrl);
      } else if (controller.loadUri) {
        controller.loadUri(spotifyEntityUrl);
      }
      lastLoadedSpotifyUrlRef.current = spotifyEntityUrl;
    } catch {
      // Ignore cross-origin controller switch errors
    }
  }, [playerMode, spotifyEntityUrl]);

  const setPlayerMode = useCallback(
    (mode: PlayerMode) => {
      if (mode === playerMode) return;
      if (mode === "spotify") {
        const audio = audioRef.current;
        if (audio && !audio.paused) audio.pause();
        setDeckPlaying(false);
        setBeatSyncMode(false);
        setBeatSyncStatus("idle");
        setBeatSyncProgress(0);
        resetVisuals();
      } else {
        try {
          spotifyControllerRef.current?.pause();
        } catch {
          // Ignore cross-origin controller errors
        }
        setSpotifyPlaying(false);
      }
      setPlayerModeState(mode);
    },
    [playerMode, resetVisuals]
  );

  const playDeck = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack.audioSrc) {
      setAudioError("No audioSrc set for this track in tracks.json.");
      return;
    }

    setAudioError(null);
    ensureAudioGraph();

    try {
      await audio.play();
      setDeckPlaying(true);
    } catch (err) {
      setDeckPlaying(false);
      setAudioError(
        err instanceof Error
          ? err.message
          : "Playback blocked or audio file missing in public/audio/."
      );
    }
  }, [currentTrack.audioSrc, ensureAudioGraph]);

  const play = useCallback(async () => {
    if (playerMode === "spotify") {
      if (spotifyControllerRef.current) {
        try {
          spotifyControllerRef.current.resume();
        } catch {
          // Ignore cross-origin controller errors
        }
      } else {
        setAudioError(
          `Press play inside the Spotify player for "${currentTrack.title}", or click +Audio for live FFT beat sync.`
        );
        document
          .getElementById("studio")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    await playDeck();
  }, [playerMode, playDeck, currentTrack.title]);

  const pause = useCallback(() => {
    if (playerMode === "spotify") {
      try {
        spotifyControllerRef.current?.pause();
      } catch {
        // Ignore cross-origin controller errors
      }
      setSpotifyPlaying(false);
      return;
    }
    const audio = audioRef.current;
    if (audio && !audio.paused) audio.pause();
    setDeckPlaying(false);
  }, [playerMode]);

  const togglePlay = useCallback(async () => {
    if (playerMode === "spotify") {
      if (spotifyControllerRef.current) {
        try {
          spotifyControllerRef.current.togglePlay();
        } catch {
          // Ignore cross-origin controller errors
        }
      } else {
        setAudioError(
          `Press play inside the Spotify player for "${currentTrack.title}", or click +Audio for live FFT beat sync.`
        );
        document
          .getElementById("studio")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    if (deckPlaying) {
      pause();
    } else {
      await playDeck();
    }
  }, [playerMode, deckPlaying, pause, playDeck, currentTrack.title]);

  useEffect(() => {
    if (playerMode !== "deck" || !shouldAutoPlayDeckRef.current) return;
    shouldAutoPlayDeckRef.current = false;
    void playDeck();
  }, [trackIndex, playerMode, playDeck]);

  const nextTrack = useCallback(() => {
    if (tracks.length === 0) return;
    const target = (trackIndex + 1) % tracks.length;
    const nextItem = tracks[target];
    setCurrentTime(0);
    setAudioError(null);
    if (nextItem?.audioSrc) {
      setPlayerModeState("deck");
      shouldAutoPlayDeckRef.current = deckPlaying;
    } else if (nextItem?.spotifyTrackId) {
      const audio = audioRef.current;
      if (audio && !audio.paused) audio.pause();
      setDeckPlaying(false);
      setPlayerModeState("spotify");
      shouldAutoPlayDeckRef.current = false;
    }
    setTrackIndex(target);
  }, [deckPlaying, trackIndex, tracks]);

  const prevTrack = useCallback(() => {
    if (tracks.length === 0) return;
    const audio = audioRef.current;
    if (playerMode === "deck" && audio && audio.currentTime > 3) {
      audio.currentTime = currentTrack.startAt ?? 0;
      setCurrentTime(currentTrack.startAt ?? 0);
      return;
    }
    const target = (trackIndex - 1 + tracks.length) % tracks.length;
    const prevItem = tracks[target];
    setCurrentTime(0);
    setAudioError(null);
    if (prevItem?.audioSrc) {
      setPlayerModeState("deck");
      shouldAutoPlayDeckRef.current = deckPlaying;
    } else if (prevItem?.spotifyTrackId) {
      if (audio && !audio.paused) audio.pause();
      setDeckPlaying(false);
      setPlayerModeState("spotify");
      shouldAutoPlayDeckRef.current = false;
    }
    setTrackIndex(target);
  }, [deckPlaying, currentTrack.startAt, playerMode, trackIndex, tracks]);

  const selectTrack = useCallback(
    (idx: number) => {
      if (tracks.length === 0) return;
      const target = ((idx % tracks.length) + tracks.length) % tracks.length;
      const item = tracks[target];
      setCurrentTime(0);
      setAudioError(null);

      if (!item?.audioSrc && item?.spotifyTrackId) {
        const audio = audioRef.current;
        if (audio && !audio.paused) audio.pause();
        setDeckPlaying(false);
        shouldAutoPlayDeckRef.current = false;
        setPlayerModeState("spotify");
        setTrackIndex(target);
        return;
      }

      setPlayerModeState("deck");
      if (target === trackIndex) {
        void playDeck();
        return;
      }
      shouldAutoPlayDeckRef.current = true;
      setTrackIndex(target);
    },
    [trackIndex, playDeck, tracks]
  );

  const toggleBeatSync = useCallback(() => {
    if (playerMode !== "deck") return;
    ensureAudioGraph();
    const audio = audioRef.current;

    if (!beatSyncMode) {
      setBeatSyncMode(true);
      calibrationStartRef.current = performance.now();
      setBeatSyncProgress(0);
      setBeatSyncStatus("syncing");
      if (!audio || audio.paused) {
        void playDeck();
      }
    } else {
      setBeatSyncMode(false);
      setBeatSyncStatus("idle");
      setBeatSyncProgress(0);
      resetVisuals();
    }
  }, [playerMode, beatSyncMode, ensureAudioGraph, playDeck, resetVisuals]);

  const seek = useCallback(
    (seconds: number) => {
      if (playerMode === "spotify") {
        const clamped = Math.max(0, seconds);
        try {
          spotifyControllerRef.current?.seek(clamped);
        } catch {
          // Ignore cross-origin controller errors
        }
        setSpotifyTime(clamped);
        return;
      }
      const audio = audioRef.current;
      if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
        const clamped = Math.max(0, Math.min(seconds, audio.duration));
        audio.currentTime = clamped;
        setCurrentTime(clamped);
      }
    },
    [playerMode]
  );

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    if (clamped > 0) setIsMuted(false);
  }, []);

  const triggerBeatCalibration = useCallback(() => {
    setPlayerModeState("deck");
    ensureAudioGraph();
    setBeatSyncMode(true);
    beatTimesRef.current = [];
    setLiveBpm(null);
    calibrationStartRef.current = performance.now();
    setBeatSyncProgress(0);
    setBeatSyncStatus("syncing");
    const audio = audioRef.current;
    if (!audio || audio.paused) {
      void playDeck();
    }
  }, [ensureAudioGraph, playDeck]);

  const addCustomTrack = useCallback(
    async (audioFile: File, lrcFile?: File) => {
      const objectUrl = URL.createObjectURL(audioFile);
      customUrlsRef.current.push(objectUrl);

      let parsedLyrics: LyricLine[] | undefined;
      if (lrcFile) {
        try {
          const text = await lrcFile.text();
          const lines = parseLrcLyrics(text);
          if (lines.length > 0) parsedLyrics = lines;
        } catch {
          // Ignore malformed LRC
        }
      }

      const rawName = audioFile.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");
      const parts = rawName.split(" - ");
      const artist = parts.length > 1 ? parts[0].trim() : "Custom Upload";
      const title = parts.length > 1 ? parts.slice(1).join(" - ").trim() : rawName.trim() || "Untitled Track";

      const palettes = [
        { accent: "#f7b538", secondary: "#ff7aa2" },
        { accent: "#22d3ee", secondary: "#818cf8" },
        { accent: "#10b981", secondary: "#22d3ee" },
        { accent: "#ff7aa2", secondary: "#f7b538" },
      ];
      const chosen = palettes[tracks.length % palettes.length];

      const newTrack: TrackItem = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        artist,
        album: "Local Audio • Live FFT",
        accent: chosen.accent,
        accentColor: chosen.accent,
        secondary: chosen.secondary,
        spotifyTrackId: "",
        spotifyUrl: "",
        audioSrc: objectUrl,
        startAt: 0,
        lyrics: parsedLyrics,
        notes: [],
        isCustom: true,
      };

      setPlayerModeState("deck");
      setBeatSyncMode(true);
      beatTimesRef.current = [];
      setLiveBpm(null);
      calibrationStartRef.current = performance.now();
      setBeatSyncProgress(0);
      setBeatSyncStatus("syncing");
      shouldAutoPlayDeckRef.current = true;
      setCurrentTime(0);
      setTracks((prev) => {
        const next = [...prev, newTrack];
        setTrackIndex(next.length - 1);
        return next;
      });
    },
    [tracks.length]
  );

  const attachAudioToTrack = useCallback(
    (trackId: string, audioFile: File) => {
      const objectUrl = URL.createObjectURL(audioFile);
      customUrlsRef.current.push(objectUrl);

      setAudioError(null);
      setPlayerModeState("deck");
      setBeatSyncMode(true);
      beatTimesRef.current = [];
      setLiveBpm(null);
      calibrationStartRef.current = performance.now();
      setBeatSyncProgress(0);
      setBeatSyncStatus("syncing");
      shouldAutoPlayDeckRef.current = true;
      setCurrentTime(0);

      setTracks((prev) => {
        const idx = prev.findIndex((t) => t.id === trackId);
        if (idx === -1) return prev;
        const target = prev[idx];
        if (target.audioSrc?.startsWith("blob:")) {
          URL.revokeObjectURL(target.audioSrc);
        }
        const next = prev.map((t) =>
          t.id === trackId ? { ...t, audioSrc: objectUrl } : t
        );
        setTrackIndex(idx);
        return next;
      });
    },
    []
  );

  const removeCustomTrack = useCallback(
    (id: string) => {
      setTracks((prev) => {
        const idx = prev.findIndex((t) => t.id === id && t.isCustom);
        if (idx === -1) return prev;
        const removed = prev[idx];
        if (removed.audioSrc?.startsWith("blob:")) {
          URL.revokeObjectURL(removed.audioSrc);
        }
        const next = prev.filter((t) => t.id !== id);
        if (trackIndex >= next.length) {
          setTrackIndex(Math.max(0, next.length - 1));
        }
        return next;
      });
    },
    [trackIndex]
  );

  const attachLyricsToCurrent = useCallback(
    (lrcText: string): number => {
      const parsed = parseLrcLyrics(lrcText);
      if (parsed.length === 0) return 0;
      setTracks((prev) =>
        prev.map((t, i) => (i === trackIndex ? { ...t, lyrics: parsed } : t))
      );
      return parsed.length;
    },
    [trackIndex]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((m) => !m);
  }, []);

  return (
    <MusicPlayerContext.Provider
      value={{
        tracks,
        trackIndex,
        currentTrackIndex: trackIndex,
        currentTrack,
        themePalette,
        isPlaying,
        beatSyncMode,
        beatSyncStatus,
        beatSyncProgress,
        playerMode,
        beatPulse,
        audioBands,
        eqBars,
        currentTime,
        duration,
        volume,
        isMuted,
        audioError,
        syncMode,
        currentLyric,
        nextLyric,
        spotifyEntityUrl,
        spotifyPlayingUri,
        spotifyReady,
        registerSpotifyContainer,
        togglePlay,
        play,
        pause,
        nextTrack,
        prevTrack,
        selectTrack,
        toggleBeatSync,
        setPlayerMode,
        seek,
        setVolume,
        toggleMute,
        triggerBeatCalibration,
        vibeIntensity,
        setVibeIntensity,
        accentOverride,
        setAccentOverride,
        liveBpm,
        addCustomTrack,
        attachAudioToTrack,
        removeCustomTrack,
        attachLyricsToCurrent,
      }}
    >
      <audio
        ref={audioRef}
        src={currentTrack.audioSrc || undefined}
        crossOrigin={isRemoteAudio ? "anonymous" : undefined}
        preload="metadata"
        playsInline
        onPlay={() => {
          if (playerMode === "deck") setDeckPlaying(true);
        }}
        onPause={() => {
          setDeckPlaying(false);
        }}
        onTimeUpdate={(e) => {
          if (playerMode === "deck") {
            setCurrentTime(e.currentTarget.currentTime);
          }
        }}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (playerMode === "deck") {
            setDuration(Number.isFinite(d) ? d : 0);
          }
          if (
            currentTrack.startAt &&
            currentTrack.startAt > 0 &&
            pendingSeekStartRef.current !== currentTrack.id &&
            Number.isFinite(d) &&
            d > currentTrack.startAt
          ) {
            e.currentTarget.currentTime = currentTrack.startAt;
            setCurrentTime(currentTrack.startAt);
            pendingSeekStartRef.current = currentTrack.id;
          }
        }}
        onEnded={() => {
          if (tracks.length > 1) {
            shouldAutoPlayDeckRef.current = true;
            setCurrentTime(0);
            setTrackIndex((i) => (i + 1) % tracks.length);
            return;
          }
          const audio = audioRef.current;
          if (audio) {
            audio.currentTime = currentTrack.startAt ?? 0;
            audio.play().catch(() => setDeckPlaying(false));
          }
        }}
        onError={() => {
          if (!currentTrack.audioSrc) return;
          setDeckPlaying(false);
          setAudioError(
            `Missing audio file: ${currentTrack.audioSrc} (place it in public/audio/).`
          );
        }}
      />
      {children}
    </MusicPlayerContext.Provider>
  );
};