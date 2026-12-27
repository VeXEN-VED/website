import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlarmClock,
  Bell,
  Car,
  Check,
  Code2,
  Dumbbell,
  GraduationCap,
  Guitar,
  Info,
  Pause,
  Plane,
  Play,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";
import { useMusicPlayer } from "@/src/components/audio/MusicPlayerContext";

const STORAGE_KEY = "ved-future-plan-v1";

interface PlanItem {
  id: string;
  label: string;
  note: string;
  defaultDone: boolean;
}

const INITIAL_PLANS: PlanItem[] = [
  { id: "cgpa", label: "Hit 8.5+ CGPA @ SVNIT", note: "Stay consistent before exams instead of last-minute sprints.", defaultDone: false },
  { id: "sih", label: "Build in Hackathons (SIH)", note: "Worked on CareGrid India as Technical Analyst with Team New Birds.", defaultDone: true },
  { id: "dsa", label: "Master C, DSA & Linux", note: "Core CSE fundamentals that unlock everything else.", defaultDone: false },
  { id: "first5k", label: "Earn My First Rs 5,000", note: "First real milestone toward financial independence.", defaultDone: false },
  { id: "guitar", label: "Play Full Songs on Guitar", note: "Practice chords steadily as a beginner.", defaultDone: false },
  { id: "moonwalk", label: "Nail the Moonwalk", note: "Level up after winning 3rd prize in Freshers Dance.", defaultDone: true },
  { id: "comms", label: "Speak With Confidence", note: "Build global connections and step onto bigger stages.", defaultDone: false },
  { id: "porsche", label: "Travel World With Parents", note: "Long-term dream: freedom, family trips, and a Porsche 911.", defaultDone: false },
];

const ROUTINE = [
  { time: "7:30 AM", task: "Wake up & reset" },
  { time: "9:00 AM", task: "SVNIT CSE Lectures" },
  { time: "5:00 PM", task: "Table tennis / walk" },
  { time: "6:30 PM", task: "Guitar & dance practice" },
  { time: "8:30 PM", task: "Code, Linux & projects" },
  { time: "11:30 PM", task: "GTA / Forza & sleep" },
];

const HANGING_ICONS = [
  { id: "grad", label: "SVNIT '30", Icon: GraduationCap, len: 68 },
  { id: "guitar", label: "Guitar", Icon: Guitar, len: 46 },
  { id: "code", label: "CSE Build", Icon: Code2, len: 86 },
  { id: "fit", label: "Fitness", Icon: Dumbbell, len: 58 },
  { id: "car", label: "Porsche 911", Icon: Car, len: 78 },
  { id: "travel", label: "World Trip", Icon: Plane, len: 50 },
];

const STAT_TAGS = [
  { label: "Treasure Hunt", value: "5th/226", bg: "#2b7fff" },
  { label: "Freshers Dance", value: "3rd Prize", bg: "#a855f7" },
  { label: "Hackathons", value: "SIH + ML", bg: "#ef4444" },
  { label: "Play Style", value: "GTA / FH", bg: "#10b981" },
  { label: "SVNIT CSE", value: "Class '30", bg: "#eab308" },
];

const VISUAL_WALL = [
  {
    id: "porsche",
    title: "Dream Pass · Porsche 911",
    src: "/src/assets/images/editorial_porsche_road_1798306438518.jpg",
  },
  {
    id: "desk",
    title: "Late Night Code & Guitar",
    src: "/src/assets/images/editorial_builder_desk_1798306437972.jpg",
  },
  {
    id: "stage",
    title: "Freshers Stage Spotlight",
    src: "/src/assets/images/editorial_stage_lights_1798306439193.jpg",
  },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const t = Math.floor(sec);
  return `${Math.floor(t / 60)}:${(t % 60).toString().padStart(2, "0")}`;
}

export const PersonalDeskSection: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    eqBars,
    playerMode,
    togglePlay,
    prevTrack,
    nextTrack,
    seek,
  } = useMusicPlayer();

  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    const init: Record<string, boolean> = {};
    INITIAL_PLANS.forEach((p) => {
      init[p.id] = p.defaultDone;
    });
    return init;
  });

  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [activeHanging, setActiveHanging] = useState<string>("code");
  const [lightboxImg, setLightboxImg] = useState<{ title: string; src: string } | null>(null);
  const [failedWall, setFailedWall] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
    } catch {
      // ignore storage errors
    }
  }, [checked]);

  const toggleItem = (id: string) =>
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  const doneCount = INITIAL_PLANS.filter((p) => checked[p.id]).length;
  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      id="about"
      className="relative py-20 sm:py-28 px-[clamp(1rem,4vw,2.5rem)]"
    >
      <div className="mx-auto max-w-[1240px] space-y-10">
        {/* Compact handwritten lead-in */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-[#f7b538]">
              Inside My Desk
            </p>
            <h2 className="font-display text-[clamp(2.4rem,5.4vw,4.5rem)] leading-[0.94] text-[#f7f0d8]">
              Life Right Now
            </h2>
          </div>
          <p className="font-hand text-2xl text-zinc-400">
            tick a goal, play a track, click any photo
          </p>
        </div>

        {/* Reference 1 inspired playful 3-column dark widget desk */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
          {/* LEFT COLUMN: Daily Routine + Visual Wall */}
          <div className="lg:col-span-4 space-y-5">
            {/* Forest-Green Daily Routine Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="rounded-[24px] bg-gradient-to-b from-[#0b3830] to-[#08221d] p-6 shadow-2xl border border-emerald-400/15"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-mono text-lg font-semibold text-[#f4efe6]">
                  Daily routine
                </h3>
                <AlarmClock className="h-5 w-5 text-emerald-200/80" />
              </div>
              <ul className="space-y-4">
                {ROUTINE.map((slot) => (
                  <li key={slot.time} className="space-y-0.5">
                    <p className="font-mono text-base font-semibold tracking-tight text-white tabular-nums">
                      {slot.time}
                    </p>
                    <p className="text-sm text-emerald-100/75">{slot.task}</p>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Ved's Mood / Visual Wall Window */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.06 }}
              className="overflow-hidden rounded-[20px] border border-white/15 bg-[#101014] shadow-xl"
            >
              <div className="bg-gradient-to-r from-[#ff7aa2] via-[#8b5cf6] to-[#3b82f6] px-4 py-2 text-xs font-mono font-semibold text-white tracking-wide">
                ved&apos;s snapshot wall
              </div>
              <div className="grid grid-cols-3 gap-2 p-2.5">
                {VISUAL_WALL.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxImg({ title: item.title, src: item.src })}
                    className="group relative aspect-square overflow-hidden rounded-xl bg-zinc-900 cursor-pointer"
                    title={item.title}
                  >
                    {!failedWall[item.id] ? (
                      <img
                        src={item.src}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedWall((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-zinc-800 text-[10px] text-zinc-400">
                        {item.id}
                      </div>
                    )}
                  </button>
                ))}
                {/* 3 custom playful graphic mood tiles */}
                <div className="flex aspect-square flex-col items-center justify-center rounded-xl bg-[#18181f] text-center p-2 border border-white/8">
                  <Guitar className="h-5 w-5 text-[#f7b538]" />
                  <span className="mt-1 font-mono text-[10px] text-zinc-300">Guitar</span>
                </div>
                <div className="flex aspect-square flex-col items-center justify-center rounded-xl bg-[#18181f] text-center p-2 border border-white/8">
                  <Car className="h-5 w-5 text-[#22d3ee]" />
                  <span className="mt-1 font-mono text-[10px] text-zinc-300">911 / FH</span>
                </div>
                <div className="flex aspect-square flex-col items-center justify-center rounded-xl bg-[#18181f] text-center p-2 border border-white/8">
                  <span className="font-display text-xl text-[#ff7aa2] leading-none">
                    &apos;30
                  </span>
                  <span className="mt-1 font-mono text-[10px] text-zinc-300">SVNIT</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* CENTER COLUMN: Interactive Future Plan Checklist + Hanging Strings */}
          <div className="lg:col-span-4 space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.04 }}
              className="rounded-[24px] border border-white/12 bg-[#121216] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-[#5ca8ff]">
                  <Bell className="h-4 w-4" />
                  <h3 className="font-mono text-lg font-semibold">Future plan</h3>
                </div>
                <span className="font-mono text-xs font-semibold text-zinc-400 tabular-nums">
                  {doneCount}/{INITIAL_PLANS.length}
                </span>
              </div>

              <ul className="divide-y divide-white/8">
                {INITIAL_PLANS.map((item) => {
                  const isDone = Boolean(checked[item.id]);
                  const showNote = activeNote === item.id;
                  return (
                    <li key={item.id} className="py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleItem(item.id)}
                          className="flex flex-1 items-center gap-2.5 text-left cursor-pointer group"
                        >
                          <span
                            className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition ${
                              isDone
                                ? "border-[#5ca8ff] bg-[#5ca8ff] text-black"
                                : "border-zinc-500 group-hover:border-white"
                            }`}
                          >
                            {isDone && <Check className="h-3 w-3 stroke-[3]" />}
                          </span>
                          <span
                            className={`text-xs sm:text-[13px] font-medium transition ${
                              isDone
                                ? "text-white"
                                : "text-zinc-300 group-hover:text-white"
                            }`}
                          >
                            {item.label}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveNote(showNote ? null : item.id)
                          }
                          aria-label={`Details for ${item.label}`}
                          className="text-zinc-500 hover:text-white transition cursor-pointer shrink-0 p-0.5"
                        >
                          <Info className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <AnimatePresence initial={false}>
                        {showNote && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden pl-7 pt-1.5 text-[11px] leading-relaxed text-zinc-400"
                          >
                            {item.note}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ul>
            </motion.div>

            {/* Hanging Strings Mini Timeline (exact playful reference vibe!) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.08 }}
              className="rounded-[24px] border border-white/12 bg-[#111115] p-5 shadow-xl"
            >
              <div className="relative flex justify-between border-t border-white/20 px-1 pt-0 min-h-[145px]">
                {HANGING_ICONS.map(({ id, label, Icon, len }) => {
                  const active = activeHanging === id;
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      onMouseEnter={() => setActiveHanging(id)}
                      onClick={() => setActiveHanging(id)}
                      whileHover={{ rotate: [0, -4, 3, 0] }}
                      transition={{ duration: 0.5 }}
                      className="group relative flex flex-col items-center cursor-pointer origin-top"
                      aria-label={label}
                    >
                      <span className="h-2 w-2 -mt-1 rounded-full bg-zinc-400 group-hover:bg-[#f7b538] transition" />
                      <span
                        className="w-px bg-gradient-to-b from-cyan-200/60 to-white/20"
                        style={{ height: `${len}px` }}
                      />
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                          active
                            ? "border-[#f7b538] bg-[#f7b538]/15 text-[#f7b538] shadow-[0_0_16px_rgba(247,181,56,0.28)]"
                            : "border-white/20 bg-zinc-900 text-zinc-300 group-hover:border-white/45"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    </motion.button>
                  );
                })}
              </div>
              <p className="mt-2 text-center font-mono text-xs text-zinc-300">
                {HANGING_ICONS.find((h) => h.id === activeHanging)?.label}
              </p>
            </motion.div>
          </div>

          {/* RIGHT COLUMN: Live Indigo Music Widget + Colorful Blocky Speech-Tag Milestones */}
          <div className="lg:col-span-4 space-y-5">
            {/* Live Music Card synced to MusicPlayerContext */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: 0.05 }}
              className="rounded-[24px] bg-gradient-to-br from-[#373b8f] via-[#34327e] to-[#232258] p-5 text-white shadow-2xl border border-white/15"
            >
              {playerMode === "spotify" && currentTrack.spotifyTrackId ? (
                <div className="space-y-3">
                  <iframe
                    key={currentTrack.spotifyTrackId}
                    title={`${currentTrack.title} on Spotify`}
                    src={`https://open.spotify.com/embed/track/${currentTrack.spotifyTrackId}?utm_source=generator&theme=0`}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="rounded-xl border-0"
                  />
                  <div className="flex items-center justify-between text-[11px] text-indigo-100/75">
                    <button
                      type="button"
                      onClick={prevTrack}
                      className="cursor-pointer hover:text-white transition"
                    >
                      ← Prev
                    </button>
                    <a
                      href={
                        currentTrack.spotifyUrl ||
                        `https://open.spotify.com/track/${currentTrack.spotifyTrackId}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#1ED760] hover:underline"
                    >
                      Spotify ↗
                    </a>
                    <button
                      type="button"
                      onClick={nextTrack}
                      className="cursor-pointer hover:text-white transition"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-black/30 border border-white/15">
                      {currentTrack.coverUrl ? (
                        <img
                          src={currentTrack.coverUrl}
                          alt={currentTrack.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-display text-2xl text-[#f7b538]">
                          VP
                        </div>
                      )}
                    </div>
                    <div className="flex items-end gap-[3px] h-5 pt-1">
                      {[0, 2, 4, 6].map((b) => (
                        <span
                          key={b}
                          className="w-[3px] rounded-full bg-white/85 transition-[height] duration-75"
                          style={{
                            height: isPlaying
                              ? `${Math.max(24, Math.min(100, Math.round((eqBars[b] ?? 0.3) * 100)))}%`
                              : "25%",
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <h3 className="truncate font-mono text-lg font-bold tracking-tight">
                      {currentTrack.title}
                    </h3>
                    <p className="truncate text-xs text-indigo-100/75">
                      {currentTrack.artist}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-2.5 text-[11px] font-mono text-indigo-100/75 tabular-nums">
                    <span>{formatTime(currentTime)}</span>
                    <input
                      type="range"
                      min={0}
                      max={duration || 1}
                      step={0.1}
                      value={Math.min(currentTime, duration || 1)}
                      onChange={(e) => seek(Number(e.target.value))}
                      aria-label="Track seek"
                      className="h-1 flex-1 cursor-pointer appearance-none rounded-full"
                      style={{
                        accentColor: "#f7b538",
                        background: `linear-gradient(to right, #f7b538 ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
                      }}
                    />
                    <span>{formatTime(duration)}</span>
                  </div>

                  <div className="mt-4 flex items-center justify-center gap-5">
                    <button
                      type="button"
                      onClick={prevTrack}
                      aria-label="Previous song"
                      className="cursor-pointer p-1.5 text-white/80 hover:text-white transition"
                    >
                      <SkipBack className="h-5 w-5 fill-current" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void togglePlay()}
                      aria-label={isPlaying ? "Pause" : "Play"}
                      className="cursor-pointer rounded-full bg-white p-2.5 text-[#232258] shadow-lg transition hover:scale-105 active:scale-95"
                    >
                      {isPlaying ? (
                        <Pause className="h-5 w-5 fill-current" />
                      ) : (
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={nextTrack}
                      aria-label="Next song"
                      className="cursor-pointer p-1.5 text-white/80 hover:text-white transition"
                    >
                      <SkipForward className="h-5 w-5 fill-current" />
                    </button>
                  </div>
                </>
              )}
            </motion.div>

            {/* Colorful Blocky Speech-Tag Milestones (exact playful Ref 1 vibe!) */}
            <div className="space-y-2.5">
              {STAT_TAGS.map((tag, idx) => (
                <motion.div
                  key={tag.label}
                  initial={{ opacity: 0, x: 14 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={{ x: -3 }}
                  className="flex items-center gap-2.5"
                >
                  <div
                    className="flex-1 rounded-2xl px-4 py-3 text-center font-mono text-sm sm:text-base font-bold text-white shadow-lg"
                    style={{ backgroundColor: tag.bg }}
                  >
                    {tag.label}
                  </div>
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 rotate-45 -mr-1.5 rounded-[2px]"
                      style={{ backgroundColor: tag.bg }}
                    />
                    <div
                      className="min-w-[104px] rounded-2xl px-4 py-3 text-center font-mono text-sm font-bold text-white shadow-lg tabular-nums whitespace-nowrap"
                      style={{ backgroundColor: tag.bg }}
                    >
                      {tag.value}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Snapshot Wall Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-2xl w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0c0c10] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                aria-label="Close photo"
                className="absolute top-3 right-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/90"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxImg.src}
                alt={lightboxImg.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-full object-cover"
              />
              <p className="px-5 py-3 font-mono text-xs text-zinc-300">
                {lightboxImg.title}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
