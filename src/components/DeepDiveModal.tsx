import React, { useState } from 'react';
import { X, Calendar, Sparkles, ArrowRight, BookOpen, Orbit } from 'lucide-react';
import { STATIONS } from '../data/stations';

interface DeepDiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToStation: (index: number) => void;
}

export const DeepDiveModal: React.FC<DeepDiveModalProps> = ({
  isOpen,
  onClose,
  onJumpToStation,
}) => {
  const [selectedStationIndex, setSelectedStationIndex] = useState(0);

  if (!isOpen) return null;

  const station = STATIONS[selectedStationIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-black/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-4xl max-h-[90vh] rounded-3xl border border-white/15 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/40">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-cinzel font-bold text-white tracking-wide">
                Cosmic Chronology & Carl Sagan’s Cosmic Calendar
              </h2>
              <p className="text-xs text-slate-400">
                13.8 Billion Years compressed into an understandable timeline
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: Station List */}
          <div className="md:col-span-5 space-y-2 max-h-[60vh] overflow-y-auto pr-2">
            <div className="text-xs font-mono-num uppercase tracking-wider text-slate-400 mb-2 px-1">
              Cosmic Milestones
            </div>
            {STATIONS.map((st, idx) => {
              const isSelected = selectedStationIndex === idx;
              return (
                <button
                  key={st.id}
                  onClick={() => setSelectedStationIndex(idx)}
                  className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-white/10 border-white/30 shadow-lg'
                      : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: st.accentColor }}
                    />
                    <div>
                      <div className="text-sm font-semibold text-white">{st.title}</div>
                      <div className="text-[11px] text-slate-400 font-mono-num">{st.timeScalar}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono-num text-slate-400">
                    {st.cosmicCalendarTime.split(',')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Detailed Station Deep Dive */}
          <div className="md:col-span-7 bg-black/40 p-5 rounded-2xl border border-white/10 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              {/* Badge & Timing */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span
                  className="px-2.5 py-1 rounded text-xs font-mono-num font-bold text-black uppercase"
                  style={{ backgroundColor: station.accentColor }}
                >
                  {station.timeScalar} • {station.era}
                </span>

                <div className="flex items-center gap-1.5 text-xs text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/30">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Cosmic Date: {station.cosmicCalendarTime}</span>
                </div>
              </div>

              {/* Title & Subtitle */}
              <div>
                <h3 className="text-2xl font-cinzel font-bold text-white">
                  {station.title}
                </h3>
                <p className="text-sm text-slate-300 font-medium">
                  {station.subtitle}
                </p>
              </div>

              {/* Summary */}
              <p className="text-sm text-slate-300 leading-relaxed bg-white/5 p-3.5 rounded-xl border border-white/5">
                {station.summary}
              </p>

              {/* Facts List */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono-num uppercase tracking-wider text-slate-400">
                  Scientific Discoveries & Physical Constants
                </h4>
                {station.facts.map((fact, idx) => (
                  <div key={idx} className="bg-white/5 p-2.5 rounded-lg text-xs space-y-0.5 border border-white/5">
                    <span className="font-bold text-white block" style={{ color: station.accentColor }}>
                      {fact.title}
                    </span>
                    <span className="text-slate-300">{fact.detail}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Fly to Era Button */}
            <button
              onClick={() => {
                onJumpToStation(selectedStationIndex);
                onClose();
              }}
              className="w-full py-2.5 px-4 rounded-xl font-medium text-sm text-white flex items-center justify-center gap-2 transition-all transform active:scale-98 shadow-xl"
              style={{
                backgroundColor: station.color,
                boxShadow: `0 0 20px ${station.glowColor}`
              }}
            >
              <Orbit className="w-4 h-4" />
              <span>Fly Camera to This Era</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
