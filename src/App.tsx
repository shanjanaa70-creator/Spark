import React, { useEffect, useRef, useState, useCallback } from 'react';
import { CosmicUniverse } from './three/CosmicUniverse';
import { STATIONS } from './data/stations';
import { soundManager } from './audio/soundManager';
import { Header } from './components/Header';
import { EraNarrativeOverlay } from './components/EraNarrativeOverlay';
import { TimelineScrubber } from './components/TimelineScrubber';
import { DeepDiveModal } from './components/DeepDiveModal';
import { ControlsGuideModal } from './components/ControlsGuideModal';
import { CosmicCursor } from './components/CosmicCursor';

export default function App() {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const universeRef = useRef<CosmicUniverse | null>(null);

  const [currentStationIndex, setCurrentStationIndex] = useState<number>(0);
  const [progress, setProgress] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [isAutoPlay, setIsAutoPlay] = useState<boolean>(false);
  const [autoPlaySpeed, setAutoPlaySpeed] = useState<number>(1);
  const [isDeepDiveOpen, setIsDeepDiveOpen] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);

  // Reference for progress to avoid stale state in loops & event handlers
  const progressRef = useRef<number>(0);
  const targetProgressRef = useRef<number>(0);
  const isAutoPlayRef = useRef<boolean>(false);
  const autoPlaySpeedRef = useRef<number>(1);

  // Sync refs
  useEffect(() => {
    isAutoPlayRef.current = isAutoPlay;
  }, [isAutoPlay]);

  useEffect(() => {
    autoPlaySpeedRef.current = autoPlaySpeed;
  }, [autoPlaySpeed]);

  // Handle station change callback from 3D camera
  const handleStationChange = useCallback((index: number) => {
    setCurrentStationIndex(index);
    const station = STATIONS[index];
    if (station) {
      soundManager.playPreset(station.soundPreset);
    }
  }, []);

  // Initialize Three.js Universe
  useEffect(() => {
    if (!canvasContainerRef.current) return;

    const universe = new CosmicUniverse(canvasContainerRef.current, handleStationChange);
    universeRef.current = universe;

    // Track active progress updates
    let animFrame: number;
    const updateProgressTracker = () => {
      if (universeRef.current) {
        const p = universeRef.current.getProgress();
        progressRef.current = p;
        setProgress(p);

        // Handle autoplay advancement
        if (isAutoPlayRef.current) {
          const deltaP = 0.00035 * autoPlaySpeedRef.current;
          targetProgressRef.current += deltaP;
          if (targetProgressRef.current >= 1.0) {
            targetProgressRef.current = 0.0; // Loop seamlessly
          }
          universeRef.current.setProgress(targetProgressRef.current);
        }
      }
      animFrame = requestAnimationFrame(updateProgressTracker);
    };
    animFrame = requestAnimationFrame(updateProgressTracker);

    return () => {
      cancelAnimationFrame(animFrame);
      universe.destroy();
      universeRef.current = null;
    };
  }, [handleStationChange]);

  // Trigger Zoom Punch
  const handleTriggerZoomPunch = useCallback(() => {
    if (universeRef.current) {
      universeRef.current.triggerZoomPunch();
    }
    soundManager.triggerZoomPunch();
  }, []);

  // Jump to specific station
  const handleSelectStation = useCallback((index: number) => {
    const targetP = index / (STATIONS.length - 1);
    targetProgressRef.current = targetP;
    if (universeRef.current) {
      universeRef.current.setProgress(targetP);
    }
    setCurrentStationIndex(index);
    const station = STATIONS[index];
    if (station) {
      soundManager.playPreset(station.soundPreset);
    }
  }, []);

  // Manual scrub
  const handleScrubProgress = useCallback((newProgress: number) => {
    targetProgressRef.current = newProgress;
    if (universeRef.current) {
      universeRef.current.setProgress(newProgress);
    }
  }, []);

  // Audio Toggle
  const handleToggleMute = useCallback(() => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    soundManager.setMuted(nextMute);
    if (!nextMute) {
      const station = STATIONS[currentStationIndex];
      if (station) {
        soundManager.playPreset(station.soundPreset);
      }
    }
  }, [isMuted, currentStationIndex]);

  // Autoplay Toggle
  const handleToggleAutoPlay = useCallback(() => {
    setIsAutoPlay((prev) => !prev);
  }, []);

  // Wheel Scroll Listener
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      // If modal is open, don't hijack scroll
      if (isDeepDiveOpen || isGuideOpen) return;

      e.preventDefault();
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 24;
      else if (e.deltaMode === 2) delta *= 400;

      // Silky smooth scroll sensitivity
      const scrollSensitivity = 0.00042;
      targetProgressRef.current = Math.max(0, Math.min(1, targetProgressRef.current + delta * scrollSensitivity));

      if (universeRef.current) {
        universeRef.current.setProgress(targetProgressRef.current);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [isDeepDiveOpen, isGuideOpen]);

  // Touch Swipe Listener (mobile/tablet)
  useEffect(() => {
    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isDeepDiveOpen || isGuideOpen) return;
      const touchY = e.touches[0].clientY;
      const deltaY = touchStartY - touchY;
      touchStartY = touchY;

      const swipeSensitivity = 0.00085;
      targetProgressRef.current = Math.max(0, Math.min(1, targetProgressRef.current + deltaY * swipeSensitivity));
      if (universeRef.current) {
        universeRef.current.setProgress(targetProgressRef.current);
      }
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isDeepDiveOpen, isGuideOpen]);

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isDeepDiveOpen || isGuideOpen) {
        if (e.key === 'Escape') {
          setIsDeepDiveOpen(false);
          setIsGuideOpen(false);
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleTriggerZoomPunch();
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        handleSelectStation(Math.min(STATIONS.length - 1, currentStationIndex + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        handleSelectStation(Math.max(0, currentStationIndex - 1));
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
      } else if (e.key === 'p' || e.key === 'P') {
        handleToggleAutoPlay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentStationIndex,
    handleSelectStation,
    handleTriggerZoomPunch,
    handleToggleMute,
    handleToggleAutoPlay,
    isDeepDiveOpen,
    isGuideOpen,
  ]);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#030308] select-none">
      {/* Sleek Minimalist Cosmic Cursor */}
      <CosmicCursor />

      {/* 3D WebGL Canvas Viewport */}
      <div
        id="webgl-canvas-container"
        ref={canvasContainerRef}
        onDoubleClick={handleTriggerZoomPunch}
        className="absolute inset-0 cursor-grab active:cursor-grabbing z-0"
        title="Double click or tap to Warp Zoom Punch"
      />

      {/* Cinematic Vignette & Ambient Radial Glow */}
      <div className="absolute inset-0 vignette-overlay z-10 pointer-events-none" />

      {/* Top Controls Header */}
      <Header
        currentStationIndex={currentStationIndex}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        isAutoPlay={isAutoPlay}
        onToggleAutoPlay={handleToggleAutoPlay}
        autoPlaySpeed={autoPlaySpeed}
        onChangeSpeed={setAutoPlaySpeed}
        onOpenDeepDive={() => setIsDeepDiveOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
      />

      {/* Main Era Narrative HUD Overlay */}
      <EraNarrativeOverlay
        currentStationIndex={currentStationIndex}
        progress={progress}
        onTriggerZoomPunch={handleTriggerZoomPunch}
        onNextStation={() => handleSelectStation(Math.min(STATIONS.length - 1, currentStationIndex + 1))}
        onPrevStation={() => handleSelectStation(Math.max(0, currentStationIndex - 1))}
      />

      {/* Bottom Timeline Scrubber */}
      <TimelineScrubber
        progress={progress}
        currentStationIndex={currentStationIndex}
        onSelectStation={handleSelectStation}
        onScrubProgress={handleScrubProgress}
      />

      {/* Deep Dive Chronology Modal */}
      <DeepDiveModal
        isOpen={isDeepDiveOpen}
        onClose={() => setIsDeepDiveOpen(false)}
        onJumpToStation={handleSelectStation}
      />

      {/* Flight Navigation Guide Modal */}
      <ControlsGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </div>
  );
}
