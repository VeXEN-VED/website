import React, { useEffect, useRef } from "react";
import { useMusicPlayer } from "@/src/components/audio/MusicPlayerContext";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 247,
      parseInt(clean[1] + clean[1], 16) || 181,
      parseInt(clean[2] + clean[2], 16) || 56,
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 247,
      parseInt(clean.slice(2, 4), 16) || 181,
      parseInt(clean.slice(4, 6), 16) || 56,
    ];
  }
  return [247, 181, 56];
}

export const BeatSyncBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const {
    playerMode,
    isPlaying,
    beatSyncMode,
    beatSyncStatus,
    beatPulse,
    audioBands,
    eqBars,
    themePalette,
    vibeIntensity,
  } = useMusicPlayer();

  const liveActive =
    playerMode === "deck" &&
    isPlaying &&
    beatSyncMode &&
    (beatSyncStatus === "syncing" || beatSyncStatus === "synced");

  const intensityMultiplier =
    vibeIntensity === "chill" ? 0.6 : vibeIntensity === "overdrive" ? 1.45 : 1.0;

  const stateRef = useRef({
    liveActive,
    beatPulse,
    bass: audioBands.bass,
    eqBars,
    primaryHex: themePalette.primary,
    intensityMultiplier,
  });

  useEffect(() => {
    stateRef.current = {
      liveActive,
      beatPulse,
      bass: audioBands.bass,
      eqBars,
      primaryHex: themePalette.primary,
      intensityMultiplier,
    };
  }, [
    liveActive,
    beatPulse,
    audioBands.bass,
    eqBars,
    themePalette.primary,
    intensityMultiplier,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    let w = window.innerWidth;
    let h = window.innerHeight;

    const sizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeCanvas();

    const pointer = {
      x: w * 0.5,
      y: h * 0.35,
      tx: w * 0.5,
      ty: h * 0.35,
      active: false,
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", sizeCanvas);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    let smoothBass = 0;
    let smoothPulse = 0;
    let smoothPresence = 0;
    let smoothBars = new Array(28).fill(0);
    let prevTime = 0;
    let phase = 0;
    let raf = 0;

    const render = (now: number) => {
      if (w <= 0 || h <= 0) {
        raf = requestAnimationFrame(render);
        return;
      }

      const dt =
        prevTime === 0
          ? 0.016
          : Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const {
        liveActive: active,
        beatPulse: pulse,
        bass,
        eqBars: bars,
        primaryHex,
        intensityMultiplier: vibeMul,
      } = stateRef.current;

      // Smooth cursor spotlight tracking
      const lerpCursor = 1 - Math.exp(-dt * 6.5);
      pointer.x += (pointer.tx - pointer.x) * lerpCursor;
      pointer.y += (pointer.ty - pointer.y) * lerpCursor;

      const presenceGoal = active ? 1 : 0;
      smoothPresence += (presenceGoal - smoothPresence) * (1 - Math.exp(-dt * 3.8));
      smoothBass += ((active ? bass * vibeMul : 0) - smoothBass) * (1 - Math.exp(-dt * 9));
      smoothPulse += ((active ? pulse * vibeMul : 0) - smoothPulse) * (1 - Math.exp(-dt * 11));

      if (!prefersReducedMotion) {
        phase += dt * (0.35 + smoothPresence * 0.9);
      }

      ctx.clearRect(0, 0, w, h);

      const accent = hexToRgb(primaryHex);

      // 1. Subtle interactive cursor studio spotlight (warm monochrome — zero neon mush)
      const spotRadius = Math.max(
        220,
        Math.min(w, h) * (0.48 + smoothPulse * 0.14 * vibeMul)
      );
      const spotAlpha =
        (pointer.active ? 0.055 : 0.032) +
        smoothPresence * (0.045 + smoothPulse * 0.065);
      const spot = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        spotRadius
      );
      spot.addColorStop(
        0,
        `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${spotAlpha.toFixed(3)})`
      );
      spot.addColorStop(
        0.45,
        `rgba(247, 240, 216, ${(spotAlpha * 0.22).toFixed(3)})`
      );
      spot.addColorStop(1, "rgba(5, 5, 5, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);

      // 2. Razor-sharp architectural hairline cross-grid illuminated softly near cursor
      const cell = Math.max(64, Math.min(96, Math.round(w / 16)));
      ctx.lineWidth = 1;
      for (let gx = cell; gx < w; gx += cell) {
        const dist = Math.abs(gx - pointer.x);
        const proximity = Math.max(0, 1 - dist / (spotRadius * 0.9));
        const a = 0.016 + proximity * (0.03 + smoothPulse * 0.025);
        ctx.strokeStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = cell; gy < h; gy += cell) {
        const dist = Math.abs(gy - pointer.y);
        const proximity = Math.max(0, 1 - dist / (spotRadius * 0.9));
        const a = 0.016 + proximity * (0.03 + smoothPulse * 0.025);
        ctx.strokeStyle = `rgba(255, 255, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // 3. Precision acoustic hairline needle ticks along the bottom (Teenage Engineering × Apple instrument feel)
      const count = 28;
      const sidePad = Math.max(24, w * 0.06);
      const span = Math.max(100, w - sidePad * 2);
      const stepX = span / (count - 1);
      const baseY = h - 18;

      for (let i = 0; i < count; i++) {
        const norm = i / (count - 1);
        const mirrorIdx = Math.floor(Math.abs(norm - 0.5) * 2 * ((bars?.length || 1) - 1));
        const rawBand =
          bars && bars.length > 0
            ? bars[Math.min(bars.length - 1, Math.max(0, mirrorIdx))]
            : 0;
        const targetH =
          active
            ? 4 + rawBand * (38 + smoothBass * 28) * vibeMul
            : 3 + Math.sin(phase * 1.4 + i * 0.45) * 1.2;
        smoothBars[i] += (targetH - smoothBars[i]) * (1 - Math.exp(-dt * 12));

        const x = sidePad + i * stepX;
        const tickH = smoothBars[i];
        const edgeFade = Math.sin(norm * Math.PI);
        const alpha =
          (0.08 + smoothPresence * (0.18 + rawBand * 0.35)) *
          (0.35 + edgeFade * 0.65);

        ctx.strokeStyle =
          active && i % 4 === 0
            ? `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${Math.min(0.75, alpha * 1.35).toFixed(3)})`
            : `rgba(247, 240, 216, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(x, baseY);
        ctx.lineTo(x, baseY - tickH);
        ctx.stroke();
      }

      // 4. Ultra-subtle analog hairline waveform across mid-horizon only when synced
      if (smoothPresence > 0.01) {
        const midY = h * 0.5;
        ctx.beginPath();
        const segs = 90;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const x = u * w;
          const env = Math.sin(u * Math.PI);
          const wave =
            Math.sin(u * 14 + phase * 3.1) * (10 + smoothBass * 24 * vibeMul) +
            Math.cos(u * 29 - phase * 2.2) * (4 + smoothPulse * 12 * vibeMul);
          const y = midY + wave * env * smoothPresence;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${accent[0]}, ${accent[1]}, ${accent[2]}, ${(0.09 * smoothPresence + smoothPulse * 0.08).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", sizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050505]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Crisp darkroom edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, transparent 38%, rgba(5,5,5,0.68) 100%)",
        }}
      />

      {/* Fine analog 35mm film grain */}
      <div className="film-grain absolute inset-0 opacity-[0.045]" />
    </div>
  );
};