import { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { HelloAnimation } from "@/src/components/hello";
import { SmoothScroll } from "@/src/components/effects/SmoothScroll";
import {
  MusicPlayerProvider,
  useMusicPlayer,
} from "@/src/components/audio/MusicPlayerContext";
import { SyncedLyricsBar } from "@/src/components/audio/SyncedLyricsBar";
import { BeatSyncBackdrop } from "@/src/components/effects/BeatSyncBackdrop";
import { DynamicIslandNav } from "@/src/components/navbar/DynamicIslandNav";
import { SideMusicTrigger } from "@/src/components/portfolio/SideMusicTrigger";
import { HeroConsoleSection } from "@/src/components/portfolio/HeroConsoleSection";
import { PersonalDeskSection } from "@/src/components/portfolio/PersonalDeskSection";
import { PinnedStoryboardSection } from "@/src/components/portfolio/PinnedStoryboardSection";
import { BeatSyncStudioSection } from "@/src/components/portfolio/BeatSyncStudioSection";
import { VinylScrapbookSection } from "@/src/components/portfolio/VinylScrapbookSection";
import { ExtracurricularsSection } from "@/src/components/portfolio/ExtracurricularsSection";
import { OrbitalLinksSection } from "@/src/components/portfolio/OrbitalLinksSection";
import { ThankYouFooter } from "@/src/components/portfolio/ThankYouFooter";

const REOPEN_COOLDOWN_MS = 800;

function PortfolioContent() {
  const [showIntro, setShowIntro] = useState(true);
  const [isReentering, setIsReentering] = useState(false);
  const lastToggleRef = useRef(0);
  const { play, isPlaying } = useMusicPlayer();

  const handleEnterPortfolio = useCallback(() => {
    lastToggleRef.current = Date.now();
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setShowIntro(false);

    if (!isPlaying) {
      play().catch(() => {});
    }
  }, [isPlaying, play]);

  const handleReplayIntro = useCallback(() => {
    lastToggleRef.current = Date.now();
    setIsReentering(true);
    setShowIntro(true);
  }, []);

  useEffect(() => {
    if (!showIntro) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showIntro]);

  useEffect(() => {
    if (showIntro) return;

    let touchStartY: number | null = null;
    let startedAtTop = false;

    const reopenIntro = () => {
      if (Date.now() - lastToggleRef.current < REOPEN_COOLDOWN_MS) return;
      lastToggleRef.current = Date.now();
      setIsReentering(true);
      setShowIntro(true);
    };

    const handleWheel = (e: WheelEvent) => {
      if (window.scrollY <= 2 && e.deltaY < -24) {
        reopenIntro();
      }
    };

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
      if (e.key === "ArrowUp" && window.scrollY <= 2) {
        e.preventDefault();
        reopenIntro();
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      startedAtTop = window.scrollY <= 2;
      touchStartY = e.touches[0]?.clientY ?? null;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!startedAtTop || touchStartY === null) {
        touchStartY = null;
        return;
      }
      const endY = e.changedTouches[0]?.clientY ?? null;
      const pullDown = endY !== null ? endY - touchStartY : 0;
      touchStartY = null;
      if (window.scrollY <= 2 && pullDown > 45) {
        reopenIntro();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [showIntro]);

  return (
    <>
      <SmoothScroll />
      <BeatSyncBackdrop />

      {/* Atmospheric Intro Curtain */}
      <AnimatePresence>
        {showIntro && (
          <HelloAnimation
            key="hello-intro"
            mode="intro"
            drawDurationSec={1.85}
            isReentering={isReentering}
            onEnterPortfolio={handleEnterPortfolio}
          />
        )}
      </AnimatePresence>

      {/* Main Portfolio Experience */}
      <motion.div
        initial={false}
        animate={{
          opacity: showIntro ? 0 : 1,
          scale: showIntro ? 0.96 : 1,
          y: showIntro ? 24 : 0,
          filter: showIntro ? "blur(14px)" : "blur(0px)",
        }}
        transition={{
          duration: 0.85,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative z-10 min-h-screen flex flex-col will-change-[transform,opacity,filter]"
      >
        <DynamicIslandNav onReplayIntro={handleReplayIntro} />
        <SideMusicTrigger />

        <main className="flex-1">
          <HeroConsoleSection />
          <PersonalDeskSection />
          <PinnedStoryboardSection />
          <BeatSyncStudioSection />
          <VinylScrapbookSection />
          <ExtracurricularsSection />
          <OrbitalLinksSection />
        </main>

        <ThankYouFooter onReplayIntro={handleReplayIntro} />
      </motion.div>

      {/* Apple Dynamic Island-style Bottom-Center Synced Lyrics Player */}
      <SyncedLyricsBar visible={!showIntro} />
    </>
  );
}

export default function App() {
  return (
    <MusicPlayerProvider>
      <PortfolioContent />
    </MusicPlayerProvider>
  );
}
