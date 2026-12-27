import React, { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

interface GratitudeWord {
  word: string;
  language: string;
  scriptNote: string;
}

const THANK_YOU_WORDS: GratitudeWord[] = [
  { word: "THANK YOU", language: "English", scriptNote: "SVNIT CSE '30" },
  { word: "DHANYAWAD", language: "Hindi", scriptNote: "India" },
  { word: "AABHAR", language: "Gujarati", scriptNote: "Surat" },
  { word: "GRACIAS", language: "Spanish", scriptNote: "Spain & LatAm" },
  { word: "MERCI", language: "French", scriptNote: "France" },
  { word: "DANKE", language: "German", scriptNote: "Germany" },
  { word: "GRAZIE", language: "Italian", scriptNote: "Italy" },
  { word: "OBRIGADO", language: "Portuguese", scriptNote: "Portugal & Brazil" },
  { word: "ARIGATO", language: "Japanese", scriptNote: "Japan" },
  { word: "KAMSAHAMNIDA", language: "Korean", scriptNote: "South Korea" },
  { word: "XIE XIE", language: "Chinese", scriptNote: "Mandarin" },
];

export const ThankYouFooter: React.FC<{ onReplayIntro: () => void }> = ({
  onReplayIntro,
}) => {
  const [index, setIndex] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 120, damping: 18 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 18 });

  const rotateX = useTransform(springY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-12, 12]);

  useEffect(() => {
    if (!autoCycle) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % THANK_YOU_WORDS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [autoCycle]);

  const current = THANK_YOU_WORDS[index];

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const prev = () =>
    setIndex((i) => (i - 1 + THANK_YOU_WORDS.length) % THANK_YOU_WORDS.length);
  const next = () => setIndex((i) => (i + 1) % THANK_YOU_WORDS.length);

  return (
    <footer
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative bg-black pt-24 sm:pt-32 pb-28 sm:pb-28 px-[clamp(1rem,4vw,2.5rem)] text-center overflow-x-clip border-t border-white/10"
      style={{ perspective: 900 }}
    >
      <div className="mx-auto max-w-[1160px] space-y-6">
        <div className="min-h-[clamp(5.2rem,14vw,10.5rem)] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.button
              key={current.language}
              type="button"
              onClick={next}
              title="Click for next language"
              style={{ rotateX, rotateY }}
              initial={{ opacity: 0, y: 20, scale: 0.94, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -20, scale: 1.04, filter: "blur(6px)" }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="font-retro text-retro-3d cursor-pointer text-[clamp(2.5rem,9vw,7.5rem)] leading-[1.06] tracking-tight select-none inline-block max-w-full break-words"
            >
              {current.word}
            </motion.button>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-mono text-zinc-400">
          <span className="text-[#f7b538]">{current.language}</span>
          <span aria-hidden="true">·</span>
          <span>{current.scriptNote}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {index + 1} / {THANK_YOU_WORDS.length}
          </span>
        </div>

        {/* Manual Language Switcher Controls */}
        <div className="flex items-center justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous language"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/5 text-zinc-300 transition hover:border-white/30 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAutoCycle((a) => !a)}
            aria-label={autoCycle ? "Pause language cycling" : "Auto-cycle languages"}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3.5 text-xs text-zinc-300 transition hover:border-white/30 hover:text-white whitespace-nowrap"
          >
            {autoCycle ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Auto-Cycle</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next language"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/5 text-zinc-300 transition hover:border-white/30 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <p className="text-sm sm:text-base text-zinc-300 max-w-md mx-auto pt-2">
          You made it all the way to the end. Or maybe this is just the start.
        </p>
      </div>

      <div className="mx-auto mt-20 max-w-[1240px] border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
        <span>Ved Patel · B.Tech CSE @ SVNIT Surat &apos;30</span>
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={onReplayIntro}
            className="cursor-pointer hover:text-white transition whitespace-nowrap"
          >
            Replay Hello
          </button>
          <a href="#studio" className="hover:text-white transition whitespace-nowrap">
            Beat Sync Studio
          </a>
          <a href="#top" className="hover:text-white transition whitespace-nowrap">
            Back to Top
          </a>
        </div>
      </div>
    </footer>
  );
};