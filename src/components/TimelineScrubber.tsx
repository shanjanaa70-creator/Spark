import React, { useState } from 'react';
import { STATIONS } from '../data/stations';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface TimelineScrubberProps {
  progress: number;
  currentStationIndex: number;
  onSelectStation: (index: number) => void;
  onScrubProgress: (progress: number) => void;
}

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  progress,
  currentStationIndex,
  onSelectStation,
  onScrubProgress,
}) => {
  const [hoveredStation, setHoveredStation] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const calculateProgressFromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    return Math.max(0, Math.min(1, clickX / rect.width));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    onScrubProgress(calculateProgressFromPointer(e));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    onScrubProgress(calculateProgressFromPointer(e));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <div className="fixed bottom-4 sm:bottom-6 left-0 right-0 z-30 px-4 sm:px-8 max-w-5xl mx-auto pointer-events-auto">
      <div className="glass-panel px-4 py-3 sm:px-6 sm:py-3.5 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl flex flex-col gap-2 animate-float-reverse">
        {/* Top Info Bar */}
        <div className="flex items-center justify-between text-xs font-mono-num text-slate-400">
          <div className="flex items-center gap-2">
            <span className="text-white font-semibold">{STATIONS[currentStationIndex]?.title}</span>
            <span className="text-slate-500">•</span>
            <span>{STATIONS[currentStationIndex]?.timeScalar}</span>
          </div>

          <div className="flex items-center gap-3">
            <span>Progress: <strong className="text-white font-bold">{(progress * 100).toFixed(1)}%</strong></span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onSelectStation(Math.max(0, currentStationIndex - 1))}
                disabled={currentStationIndex === 0}
                className="p-1 rounded hover:bg-white/10 disabled:opacity-30 transition-colors text-slate-300"
                title="Previous era"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => onSelectStation(Math.min(STATIONS.length - 1, currentStationIndex + 1))}
                disabled={currentStationIndex === STATIONS.length - 1}
                className="p-1 rounded hover:bg-white/10 disabled:opacity-30 transition-colors text-slate-300"
                title="Next era"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Scrub Rail with Station Markers */}
        <div 
          className="relative h-4 flex items-center cursor-pointer group select-none touch-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          {/* Base Track */}
          <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden relative pointer-events-none">
            <div
              className="h-full rounded-full transition-[width] duration-75 ease-out"
              style={{
                width: `${progress * 100}%`,
                background: `linear-gradient(90deg, #ff4800 0%, #38bdf8 50%, #c084fc 100%)`
              }}
            />
          </div>

          {/* Station Markers */}
          {STATIONS.map((station, idx) => {
            const stationProgress = idx / (STATIONS.length - 1);
            const isPassed = progress >= stationProgress;
            const isActive = currentStationIndex === idx;

            return (
              <div
                key={station.id}
                className="absolute transform -translate-x-1/2 flex flex-col items-center"
                style={{ left: `${stationProgress * 100}%` }}
                onMouseEnter={() => setHoveredStation(idx)}
                onMouseLeave={() => setHoveredStation(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStation(idx);
                }}
              >
                {/* Node Dot */}
                <div
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'scale-135 ring-4 ring-white/20'
                      : isPassed
                      ? 'scale-100 hover:scale-125'
                      : 'scale-90 opacity-60 hover:scale-110'
                  }`}
                  style={{
                    backgroundColor: isActive ? station.accentColor : isPassed ? station.color : '#1e293b',
                    borderColor: isActive ? '#ffffff' : station.accentColor,
                    boxShadow: isActive ? `0 0 12px ${station.glowColor}` : 'none'
                  }}
                />

                {/* Hover Tooltip */}
                {hoveredStation === idx && (
                  <div className="absolute bottom-6 bg-slate-900/95 text-white text-[11px] font-sans px-2.5 py-1.5 rounded-lg border border-white/20 shadow-xl whitespace-nowrap z-40 pointer-events-none transform -translate-y-1">
                    <div className="font-semibold text-white">{station.title}</div>
                    <div className="text-[10px] text-slate-400 font-mono-num">{station.timeScalar} • {station.era}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
