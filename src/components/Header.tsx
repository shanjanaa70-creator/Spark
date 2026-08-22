import React from 'react';
import { Volume2, VolumeX, Play, Pause, Compass, BookOpen, Sparkles } from 'lucide-react';
import { STATIONS } from '../data/stations';

interface HeaderProps {
  currentStationIndex: number;
  isMuted: boolean;
  onToggleMute: () => void;
  isAutoPlay: boolean;
  onToggleAutoPlay: () => void;
  autoPlaySpeed: number;
  onChangeSpeed: (speed: number) => void;
  onOpenDeepDive: () => void;
  onOpenGuide: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentStationIndex,
  isMuted,
  onToggleMute,
  isAutoPlay,
  onToggleAutoPlay,
  autoPlaySpeed,
  onChangeSpeed,
  onOpenDeepDive,
  onOpenGuide,
}) => {
  const activeStation = STATIONS[currentStationIndex] || STATIONS[0];

  return (
    <header className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 sm:px-8 py-4 pointer-events-auto">
      {/* Brand & Cosmic Title */}
      <div className="flex items-center gap-3">
        <div 
          className="w-9 h-9 rounded-full flex items-center justify-center border border-white/20 shadow-lg transition-colors duration-500"
          style={{ 
            backgroundColor: `${activeStation.color}22`,
            borderColor: activeStation.accentColor,
            boxShadow: `0 0 20px ${activeStation.glowColor}`
          }}
        >
          <Sparkles className="w-4 h-4" style={{ color: activeStation.accentColor }} />
        </div>
        <div>
          <h1 className="text-sm sm:text-base font-cinzel font-bold tracking-widest uppercase text-white/90 drop-shadow-md">
            A Brief History of Everything
          </h1>
          <p className="text-[11px] font-mono-num text-slate-400 tracking-wider hidden sm:block">
            Cosmic Calendar: <span className="text-white font-medium">{activeStation.cosmicCalendarTime}</span>
          </p>
        </div>
      </div>

      {/* Control Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Autoplay Tour Toggle */}
        <button
          id="btn-toggle-tour"
          onClick={onToggleAutoPlay}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 glass-pill ${
            isAutoPlay ? 'bg-amber-500/20 text-amber-300 border-amber-500/50' : 'text-slate-300 hover:text-white hover:bg-white/10'
          }`}
          title="Autoplay continuous 3D cosmic tour"
        >
          {isAutoPlay ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
          <span className="hidden md:inline">{isAutoPlay ? 'Pause Tour' : 'Cosmic Tour'}</span>
        </button>

        {/* Speed Selector (shown when autoplay active) */}
        {isAutoPlay && (
          <div className="hidden sm:flex items-center gap-1 glass-pill px-2 py-1 rounded-full text-[11px] font-mono-num">
            {[0.5, 1, 2].map((spd) => (
              <button
                key={spd}
                onClick={() => onChangeSpeed(spd)}
                className={`px-1.5 py-0.5 rounded ${
                  autoPlaySpeed === spd ? 'bg-white/20 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        )}

        {/* Audio Mute/Unmute */}
        <button
          id="btn-toggle-audio"
          onClick={onToggleMute}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 glass-pill ${
            !isMuted ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50' : 'text-slate-400 hover:text-white hover:bg-white/10'
          }`}
          title={isMuted ? 'Unmute cosmic soundscapes' : 'Mute audio'}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5" />
          ) : (
            <div className="flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5" />
              {/* Dynamic Sound Equalizer Bars */}
              <div className="flex items-end gap-0.5 h-3">
                <span className="w-0.5 bg-cyan-400 animate-pulse h-2"></span>
                <span className="w-0.5 bg-cyan-400 animate-pulse h-3 delay-75"></span>
                <span className="w-0.5 bg-cyan-400 animate-pulse h-1.5 delay-150"></span>
              </div>
            </div>
          )}
          <span className="hidden lg:inline">{isMuted ? 'Sound Off' : 'Sound On'}</span>
        </button>

        {/* Deep Dive Modal */}
        <button
          id="btn-deep-dive"
          onClick={onOpenDeepDive}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-slate-300 hover:text-white glass-pill hover:bg-white/10 transition-colors"
          title="Open Cosmic Explorer Deep Dive"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Chronology</span>
        </button>

        {/* Guide / Controls */}
        <button
          id="btn-controls-guide"
          onClick={onOpenGuide}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-white glass-pill hover:bg-white/10 transition-colors"
          title="Flight Navigation Controls"
        >
          <Compass className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
