import { ParsedSVGScript } from "./SVGLoader";

export interface ComputedStrokeTiming {
  strokeId: string;
  duration: number;
  delay: number;
  ease: [number, number, number, number];
}

export function computeHandwritingSequence(
  script: ParsedSVGScript,
  totalTargetDurationSec = 2.0
): ComputedStrokeTiming[] {
  const pathCount = script.paths.length;
  if (pathCount === 0) return [];

  const totalLength = script.paths.reduce(
    (sum, p) => sum + Math.max(p.length || 100, 10),
    0
  );

  // Brief pen-lift pause between separate strokes (scaled down if there are many strokes)
  const pausePerStroke = pathCount > 8 ? 0.018 : 0.035;
  const totalPauseTime = Math.max(0, pathCount - 1) * pausePerStroke;
  const availableDrawTime = Math.max(0.6, totalTargetDurationSec - totalPauseTime);

  let accumulatedDelay = 0;

  return script.paths.map((path, index) => {
    const proportion = Math.max(path.length || 100, 10) / totalLength;
    const duration = Math.max(availableDrawTime * proportion, 0.09);
    const delay = accumulatedDelay;

    accumulatedDelay += duration + pausePerStroke;

    // Gentle ease-in on first stroke, linear-fluid in middle, soft settle at the end
    const ease: [number, number, number, number] =
      pathCount === 1
        ? [0.35, 0.05, 0.2, 1.0]
        : index === 0
        ? [0.4, 0.0, 0.4, 1.0]
        : index === pathCount - 1
        ? [0.2, 0.0, 0.2, 1.0]
        : [0.25, 0.1, 0.25, 1.0];

    return {
      strokeId: path.id,
      duration,
      delay,
      ease,
    };
  });
}