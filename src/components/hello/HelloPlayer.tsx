import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { ParsedSVGScript } from "./SVGLoader";
import { computeHandwritingSequence } from "./renderer";

interface HelloPlayerProps {
  script: ParsedSVGScript;
  onSequenceComplete?: () => void;
  drawDuration?: number;
  className?: string;
  strokeColor?: string;
}

export const HelloPlayer: React.FC<HelloPlayerProps> = ({
  script,
  onSequenceComplete,
  drawDuration = 2.0,
  className = "w-[82vw] max-w-[640px] h-auto overflow-visible",
  strokeColor = "#FFFFFF",
}) => {
  const strokeTimings = useMemo(() => {
    return computeHandwritingSequence(script, drawDuration);
  }, [script, drawDuration]);

  const lastPathIndex = script.paths.length - 1;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 1.02, filter: "blur(6px)" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex items-center justify-center w-full h-full"
    >
      <svg
        viewBox={script.viewBox}
        aria-label={`Hello in ${script.language}`}
        className={className}
        style={{
          filter: "drop-shadow(0 0 18px rgba(34, 211, 238, 0.22))",
        }}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {script.paths.map((path, index) => {
          const timing = strokeTimings[index];
          const isLast = index === lastPathIndex;
          const delay = timing ? timing.delay : 0;
          const duration = timing ? timing.duration : 0.25;

          return (
            <motion.path
              key={path.id}
              d={path.d}
              fill="none"
              stroke={strokeColor}
              strokeWidth={path.strokeWidth}
              strokeMiterlimit={10}
              transform={path.transform}
              clipPath={path.clipPath}
              mask={path.mask}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: {
                  duration,
                  delay,
                  ease: timing ? timing.ease : "easeInOut",
                },
                opacity: {
                  duration: Math.min(0.12, duration * 0.4),
                  delay,
                  ease: "easeOut",
                },
              }}
              onAnimationComplete={() => {
                if (isLast && onSequenceComplete) {
                  onSequenceComplete();
                }
              }}
            />
          );
        })}
      </svg>
    </motion.div>
  );
};