import React, { useEffect, useRef } from "react";
import { useMusicPlayer } from "@/src/components/audio/MusicPlayerContext";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  channel: "L" | "R";
  gain: number;
}

export const StereoBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const {
    playerMode,
    isPlaying,
    beatSyncMode,
    beatSyncStatus,
    beatPulse,
    eqBars,
    audioBands,
  } = useMusicPlayer();

  const liveActive =
    playerMode === "deck" &&
    isPlaying &&
    beatSyncMode &&
    (beatSyncStatus === "syncing" || beatSyncStatus === "synced");

  const audioRef = useRef({
    liveActive,
    beatPulse,
    eqBars,
    bass: audioBands.bass,
    beatCount: audioBands.beatCount,
    lastBeatStrength: audioBands.lastBeatStrength,
    songIntensity: audioBands.songIntensity,
    peakSustain: audioBands.peakSustain,
    overdrive: audioBands.overdrive,
  });

  useEffect(() => {
    audioRef.current = {
      liveActive,
      beatPulse,
      eqBars,
      bass: audioBands.bass,
      beatCount: audioBands.beatCount,
      lastBeatStrength: audioBands.lastBeatStrength,
      songIntensity: audioBands.songIntensity,
      peakSustain: audioBands.peakSustain,
      overdrive: audioBands.overdrive,
    };
  }, [liveActive, beatPulse, eqBars, audioBands]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: width * 0.5, y: height * 0.5, active: false };
    let scrollFactor = 0;

    const particleCount = Math.min(70, Math.floor((width * height) / 22000));
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      size: Math.random() * 1.8 + 0.6,
      channel: i % 2 === 0 ? "L" : "R",
      gain: 0.88 + Math.random() * 0.24,
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleScroll = () => {
      scrollFactor = window.scrollY * 0.002;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    let lastBeatCount = audioRef.current.beatCount;
    let smoothPulse = 0;
    let smoothBass = 0;
    let smoothIntensity = 0;
    let smoothPeak = 0;
    let smoothBoost = 1;
    let smoothPresence = 0;
    let hitTarget = 0;
    let hitGlow = 0;
    const smoothBars = Array(10).fill(0.12);
    let prevTime = 0;
    let t = 0;

    const draw = (now: number) => {
      const dt =
        prevTime === 0
          ? 0.016
          : Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;
      const dtScale = dt * 60;

      const {
        liveActive: active,
        beatPulse: pulse,
        eqBars: bars,
        bass,
        beatCount,
        lastBeatStrength,
        songIntensity,
        peakSustain,
        overdrive,
      } = audioRef.current;

      if (beatCount !== lastBeatCount) {
        if (active && beatCount > lastBeatCount) {
          const strength = Math.max(0.06, Math.min(1.0, lastBeatStrength));
          hitTarget = Math.max(hitTarget * 0.5, strength);
        }
        lastBeatCount = beatCount;
      }

      hitTarget *= Math.exp(-dt * 3.6);
      hitGlow +=
        (hitTarget - hitGlow) *
        (1 - Math.exp(-dt * (hitTarget > hitGlow ? 13.5 : 5.6)));

      const pulseGoal = active ? pulse : 0;
      const bassGoal = active ? bass : 0;
      const intensityGoal = active ? songIntensity : 0;
      const peakGoal = active ? peakSustain : 0;
      const boostGoal = active ? 0.92 + (overdrive - 1) * 0.65 : 1;

      smoothPulse += (pulseGoal - smoothPulse) * (1 - Math.exp(-dt * 10.5));
      smoothBass += (bassGoal - smoothBass) * (1 - Math.exp(-dt * 8.0));
      smoothIntensity +=
        (intensityGoal - smoothIntensity) * (1 - Math.exp(-dt * 4.5));
      smoothPeak += (peakGoal - smoothPeak) * (1 - Math.exp(-dt * 4.5));
      smoothBoost += (boostGoal - smoothBoost) * (1 - Math.exp(-dt * 4.5));
      smoothPresence +=
        ((active ? 1 : 0) - smoothPresence) * (1 - Math.exp(-dt * 5.0));

      const barLerp = 1 - Math.exp(-dt * 9.0);
      for (let i = 0; i < smoothBars.length; i++) {
        const target = active ? (bars[i] ?? 0.12) : 0;
        smoothBars[i] += (target - smoothBars[i]) * barLerp;
      }

      const dynamicHit = smoothPulse * 0.62 + hitGlow * 0.38;

      t +=
        (0.015 +
          smoothPresence *
            (dynamicHit * 0.008 + smoothIntensity * 0.006) *
            smoothBoost) *
        dtScale;
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle perspective grid at bottom (scales with song loudness & beat height, zero shake)
      ctx.save();
      const gridAlpha = Math.min(
        0.22,
        0.055 +
          smoothPresence *
            (dynamicHit * 0.08 + smoothIntensity * 0.04) *
            smoothBoost
      );
      ctx.strokeStyle = `rgba(34, 211, 238, ${gridAlpha.toFixed(3)})`;
      ctx.lineWidth = 1 + smoothPresence * dynamicHit * 0.45 * smoothBoost;
      const horizonY =
        height * 0.62 - smoothPresence * smoothBass * 5.5 * smoothBoost;
      const gridLines = 14;
      for (let i = -gridLines; i <= gridLines; i++) {
        const xBottom = width * 0.5 + i * (width / 7);
        const xTop = width * 0.5 + i * 32 + (mouse.x - width * 0.5) * 0.03;
        ctx.beginPath();
        ctx.moveTo(xTop, horizonY);
        ctx.lineTo(xBottom, height);
        ctx.stroke();
      }
      for (let j = 0; j < 7; j++) {
        const progress = (j / 7 + (t * 0.08 + scrollFactor * 0.1)) % 1;
        const y = horizonY + Math.pow(progress, 2.2) * (height - horizonY);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Dual Stereo L/R Ambient Waveform Ribbons (distinct amplitude per beat & song peak)
      const drawWave = (
        rgb: string,
        baseAlpha: number,
        amp: number,
        freq: number,
        speed: number,
        yOffset: number,
        invertBars: boolean
      ) => {
        ctx.beginPath();
        const alpha = Math.min(
          0.72,
          baseAlpha +
            smoothPresence *
              (dynamicHit * 0.3 + smoothIntensity * 0.1) *
              smoothBoost
        );
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4 + smoothPresence * dynamicHit * 0.95 * smoothBoost;
        for (let x = 0; x <= width; x += 18) {
          const distMouse = mouse.active
            ? Math.max(0, 1 - Math.abs(x - mouse.x) / 300)
            : 0;
          const normX = x / Math.max(1, width);
          const barIdx = Math.min(
            smoothBars.length - 1,
            Math.floor((invertBars ? 1 - normX : normX) * smoothBars.length)
          );
          const fftLift =
            smoothPresence *
            smoothBars[barIdx] *
            (22 + smoothIntensity * 28) *
            smoothBoost;
          const waveY =
            yOffset -
            (invertBars ? -fftLift * 0.55 : fftLift * 0.55) +
            Math.sin(x * freq + t * speed + scrollFactor) *
              (amp +
                distMouse * 18 +
                smoothPresence * dynamicHit * 18 * smoothBoost) +
            Math.cos(x * freq * 0.5 - t * speed * 0.7) * (amp * 0.5);
          if (x === 0) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      };

      drawWave("34, 211, 238", 0.16, 22, 0.0045, 1.4, height * 0.78, false);
      drawWave("217, 70, 239", 0.14, 20, 0.0052, -1.2, height * 0.81, true);

      // 3. Stereo Particle Constellation (every beat shows its real loudness)
      const speedMult =
        1 +
        smoothPresence *
          (dynamicHit * 1.35 + smoothIntensity * 0.48) *
          smoothBoost;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx * speedMult * dtScale;
        p.y += p.vy * speedMult * dtScale;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        if (mouse.active) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const d = Math.hypot(dx, dy);
          if (d < 160 && d > 1) {
            p.x -= (dx / d) * 0.25 * dtScale;
            p.y -= (dy / d) * 0.25 * dtScale;
          }
        }

        const isLeft = p.channel === "L";
        const rgb = isLeft ? "34, 211, 238" : "217, 70, 239";
        const baseAlpha = isLeft ? 0.45 : 0.42;
        const pop =
          smoothPresence *
          (dynamicHit * 1.15 + smoothIntensity * 0.12) *
          p.gain;

        ctx.beginPath();
        ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, baseAlpha + pop * 0.54).toFixed(3)})`;
        if (pop > 0.06) {
          ctx.shadowColor = isLeft ? "#22d3ee" : "#d946ef";
          ctx.shadowBlur = Math.min(17, (2 + pop * 9.5) * smoothBoost);
        } else {
          ctx.shadowBlur = 0;
        }
        const radius =
          p.size +
          smoothPresence *
            dynamicHit *
            1.65 *
            p.gain *
            (0.88 + smoothPeak * 0.28);
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 115) {
            const lineScale = Math.min(
              0.26,
              0.1 +
                smoothPresence *
                  (dynamicHit * 0.1 + smoothIntensity * 0.04) *
                  smoothBoost
            );
            ctx.beginPath();
            ctx.strokeStyle = `rgba(148, 163, 184, ${((1 - dist / 115) * lineScale).toFixed(3)})`;
            ctx.lineWidth =
              0.7 + smoothPresence * dynamicHit * 0.25 * smoothBoost;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050508]">
      {/* Animated GPU Aurora Video-like Blobs */}
      <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-cyan-500/12 blur-[140px] animate-aurora-slow" />
      <div className="absolute top-1/3 -right-40 h-[480px] w-[480px] rounded-full bg-fuchsia-600/12 blur-[140px] animate-aurora-reverse" />
      <div className="absolute -bottom-48 left-1/3 h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-[150px] animate-aurora-slow" />

      {/* Live Interactive Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Subtle film scanline + vignette */}
      <div className="bg-scanlines absolute inset-0 opacity-[0.04]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(5,5,8,0.85)_100%)]" />
    </div>
  );
};