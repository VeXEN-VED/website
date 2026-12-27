import React, { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, ArrowRight, RotateCcw } from "lucide-react";
import {
  loadAllSVGScripts,
  getFallbackHelloScript,
  ParsedSVGScript,
} from "./SVGLoader";
import { HelloPlayer } from "./HelloPlayer";

interface HelloAnimationProps {
  mode?: "intro" | "inline";
  holdDurationMs?: number;
  drawDurationSec?: number;
  isReentering?: boolean;
  onEnterPortfolio?: () => void;
}

export const HelloAnimation: React.FC<HelloAnimationProps> = ({
  mode = "inline",
  holdDurationMs = 950,
  drawDurationSec = 1.9,
  isReentering = false,
  onEnterPortfolio,
}) => {
  const [scripts, setScripts] = useState<ParsedSVGScript[]>(() => [
    getFallbackHelloScript(),
  ]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [replaySeed, setReplaySeed] = useState(0);

  const hasEnteredRef = useRef(false);
  const mountedAtRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  useEffect(() => {
    let mounted = true;
    loadAllSVGScripts().then((loaded) => {
      if (!mounted || loaded.length === 0) return;
      if (loaded.length === 1 && loaded[0].id === "fallback-en") return;
      setScripts(loaded);
      setCurrentIndex(0);
      setIsHolding(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleEnter = useCallback(() => {
    if (!onEnterPortfolio || hasEnteredRef.current) return;
    hasEnteredRef.current = true;
    onEnterPortfolio();
  }, [onEnterPortfolio]);

  const handleSequenceComplete = useCallback(() => {
    setIsHolding(true);
  }, []);

  // Continuous loop through greeting languages
  useEffect(() => {
    if (!isHolding || scripts.length === 0) return;

    const timer = setTimeout(() => {
      setIsHolding(false);
      setCurrentIndex((prev) => (prev + 1) % scripts.length);
      setReplaySeed((s) => s + 1);
    }, holdDurationMs);

    return () => clearTimeout(timer);
  }, [isHolding, holdDurationMs, scripts.length]);

  // Keyboard navigation: Enter, Space, Down to enter smoothly
  useEffect(() => {
    if (mode !== "intro" || !onEnterPortfolio) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (
        e.key === "Enter" ||
        e.key === " " ||
        e.key === "ArrowDown" ||
        e.key === "PageDown"
      ) {
        e.preventDefault();
        handleEnter();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mode, onEnterPortfolio, handleEnter]);

  // Gentle wheel down
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (Date.now() - mountedAtRef.current < 450) return;
      if (e.deltaY > 15) {
        handleEnter();
      }
    },
    [handleEnter]
  );

  // Smooth touch swipe
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (Date.now() - mountedAtRef.current < 450) {
        touchStartYRef.current = null;
        return;
      }
      const startY = touchStartYRef.current;
      const endY = e.changedTouches[0]?.clientY ?? null;
      touchStartYRef.current = null;
      if (startY !== null && endY !== null && startY - endY > 30) {
        handleEnter();
      }
    },
    [handleEnter]
  );

  const currentScript = scripts[currentIndex] ?? scripts[0];

  if (mode === "intro") {
    return (
      <motion.div
        key="hello-intro-overlay"
        initial={{
          opacity: 0,
          scale: isReentering ? 1.05 : 0.98,
          filter: "blur(12px)",
        }}
        animate={{
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          transition: {
            duration: 0.9,
            ease: [0.19, 1, 0.22, 1], // Aesthetic super-soft spring ease
          },
        }}
        exit={{
          opacity: 0,
          scale: 1.04,
          filter: "blur(16px)",
          transition: {
            duration: 0.85,
            ease: [0.22, 1, 0.36, 1], // Dreamy fade out
          },
        }}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={handleEnter}
        className="fixed inset-0 bg-[#050508]/95 backdrop-blur-2xl text-white flex flex-col items-center justify-center overflow-hidden select-none z-[100] cursor-pointer will-change-[transform,opacity,filter]"
      >
        {/* Soft, pulsating atmospheric glow */}
        <div className="pointer-events-none absolute inset-0">
          <motion.div
            animate={{
              scale: [1, 1.15, 1],
              opacity: [0.12, 0.22, 0.12],
            }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-20 top-1/4 h-96 w-96 rounded-full bg-cyan-500/20 blur-[130px]"
          />
          <motion.div
            animate={{
              scale: [1.15, 1, 1.15],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-20 bottom-1/4 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-[130px]"
          />
        </div>

        {/* TOP BAR: Aesthetic Pill (Ved SVNIT '29) + Skip */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between pointer-events-auto">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#0d0d14]/80 px-4 py-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.5)] backdrop-blur-xl">
            <span
              className="text-[17px] font-medium leading-none text-[#f5ebd7] tracking-wide"
              style={{
                fontFamily:
                  "'Caveat', 'Dancing Script', 'Brush Script MT', cursive, sans-serif",
                transform: "rotate(-3deg)",
                display: "inline-block",
              }}
            >
              Ved
            </span>
            <span className="font-mono text-[11px] tracking-[0.16em] text-zinc-400 uppercase">
              SVNIT &apos;30
            </span>
          </div>

          {onEnterPortfolio && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleEnter();
              }}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-[11px] font-mono tracking-wider text-zinc-300 backdrop-blur-md transition-all duration-300 hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-white"
            >
              SKIP
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </button>
          )}
        </div>

        {/* CENTER SVG GREETING */}
        <div className="relative flex items-center justify-center w-full px-6 pointer-events-none">
          <AnimatePresence mode="wait">
            <HelloPlayer
              key={`${currentScript.id}-${replaySeed}`}
              script={currentScript}
              drawDuration={drawDurationSec}
              onSequenceComplete={handleSequenceComplete}
              className="w-[82vw] max-w-[520px] max-h-[220px] h-auto overflow-visible drop-shadow-[0_0_24px_rgba(34,211,238,0.25)]"
            />
          </AnimatePresence>
        </div>

        {/* BOTTOM AESTHETIC FOOTER (No clunky buttons) */}
        <div className="absolute inset-x-0 bottom-8 sm:bottom-10 flex flex-col items-center gap-2.5 px-6 pointer-events-none">
          <motion.span
            key={currentScript.language}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3 }}
            className="text-zinc-500 font-mono tracking-[0.3em] text-xs uppercase"
          >
            {currentScript.language}
          </motion.span>

          <span className="text-[10px] font-mono tracking-[0.22em] text-zinc-600/80 uppercase">
            VED PATEL · SVNIT SURAT &apos;30
          </span>
        </div>
      </motion.div>
    );
  }

  // Inline Hero interactive widget
  const quickLanguages = scripts.slice(0, 7);

  return (
    <div className="relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0b12]/80 p-5 sm:p-6 backdrop-blur-xl shadow-[0_0_50px_rgba(34,211,238,0.08)] overflow-hidden">
      <span className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-l border-t border-cyan-400/50" />
      <span className="pointer-events-none absolute top-2 right-2 h-3 w-3 border-r border-t border-fuchsia-400/50" />
      <span className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-l border-b border-fuchsia-400/50" />
      <span className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-r border-b border-cyan-400/50" />

      <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
        <span className="inline-flex items-center gap-1.5 uppercase tracking-widest">
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          Stroke Engine v2.0
        </span>
        <button
          type="button"
          onClick={() => {
            setIsHolding(false);
            setReplaySeed((s) => s + 1);
          }}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-zinc-300 transition hover:border-cyan-400/40 hover:text-cyan-300"
          title="Replay current stroke"
        >
          <RotateCcw className="h-3 w-3" />
          REPLAY
        </button>
      </div>

      <div className="my-4 flex h-[150px] sm:h-[180px] items-center justify-center px-2">
        <AnimatePresence mode="wait">
          <HelloPlayer
            key={`${currentScript.id}-${replaySeed}`}
            script={currentScript}
            drawDuration={drawDurationSec}
            onSequenceComplete={handleSequenceComplete}
            className="w-full max-w-[380px] max-h-[150px] h-auto overflow-visible"
          />
        </AnimatePresence>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-zinc-500 uppercase tracking-widest">
            Active Script
          </span>
          <span className="text-cyan-300 font-medium">
            {currentScript.language}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {quickLanguages.map((item, idx) => {
            const active = idx === currentIndex;
            const shortLabel =
              item.id.replace(/^hello-?/, "").toUpperCase() || "EN";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIsHolding(false);
                  setCurrentIndex(idx);
                  setReplaySeed((s) => s + 1);
                }}
                className={`cursor-pointer rounded-md px-2 py-1 font-mono text-[10px] tracking-wider transition ${
                  active
                    ? "bg-cyan-400/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
                    : "bg-white/5 text-zinc-400 border border-white/10 hover:text-white hover:border-white/25"
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};