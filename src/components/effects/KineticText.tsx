import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+/<>";

export const ScrambleText: React.FC<{
  text: string;
  className?: string;
  delayMs?: number;
}> = ({ text, className = "", delayMs = 0 }) => {
  const [display, setDisplay] = useState(text);
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const hasPlayed = useRef(false);

  const triggerScramble = () => {
    let iteration = 0;
    const interval = setInterval(() => {
      setDisplay(
        text
          .split("")
          .map((char, index) => {
            if (char === " ") return " ";
            if (index < iteration) return text[index];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("")
      );
      iteration += 0.45;
      if (iteration >= text.length) {
        clearInterval(interval);
        setDisplay(text);
      }
    }, 28);
  };

  useEffect(() => {
    if (!isInView || hasPlayed.current) return;
    hasPlayed.current = true;
    const t = setTimeout(triggerScramble, delayMs);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInView, delayMs]);

  return (
    <span
      ref={ref}
      onMouseEnter={triggerScramble}
      className={className}
    >
      {display}
    </span>
  );
};

export const RoleTicker: React.FC<{ roles: string[] }> = ({ roles }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % roles.length);
    }, 2600);
    return () => clearInterval(id);
  }, [roles.length]);

  return (
    <div className="inline-flex h-8 items-center overflow-hidden font-mono text-sm sm:text-base">
      <span className="mr-2 text-cyan-400">&gt;</span>
      <AnimatePresence mode="wait">
        <motion.span
          key={roles[index]}
          initial={{ y: 18, opacity: 0, filter: "blur(4px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: -18, opacity: 0, filter: "blur(4px)" }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 bg-clip-text text-transparent font-medium"
        >
          {roles[index]}
        </motion.span>
      </AnimatePresence>
      <span className="ml-1.5 inline-block h-4 w-[2px] bg-cyan-400 animate-pulse" />
    </div>
  );
};

export const SpotlightCard: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = "" }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, opacity: 0 });

  return (
    <div
      ref={cardRef}
      onMouseMove={(e) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        setPos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          opacity: 1,
        });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, opacity: 0 }))}
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b12]/75 backdrop-blur-xl transition-colors duration-300 hover:border-white/20 ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: pos.opacity,
          background: `radial-gradient(340px circle at ${pos.x}px ${pos.y}px, rgba(34,211,238,0.13), rgba(217,70,239,0.06) 45%, transparent 75%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};