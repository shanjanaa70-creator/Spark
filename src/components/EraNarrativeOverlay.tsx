import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, Zap, ChevronRight, ChevronDown, Clock, Sparkles } from 'lucide-react';
import { STATIONS } from '../data/stations';
import { CosmicRightDeck } from './CosmicRightDeck';

interface EraNarrativeOverlayProps {
  currentStationIndex: number;
  progress: number;
  onTriggerZoomPunch: () => void;
  onNextStation: () => void;
  onPrevStation: () => void;
}

export const EraNarrativeOverlay: React.FC<EraNarrativeOverlayProps> = ({
  currentStationIndex,
  progress,
  onTriggerZoomPunch,
  onNextStation,
  onPrevStation,
}) => {
  const [showFacts, setShowFacts] = useState(false);
  const station = STATIONS[currentStationIndex] || STATIONS[0];

  return (
    <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-4 sm:p-6 md:p-10 lg:p-12 overflow-hidden">
      {/* Top spacing */}
      <div className="h-10 sm:h-14" />

      {/* Main Mid Section: Left Card + Right Cosmic Deck */}
      <div className="flex items-start justify-between gap-6 w-full max-w-7xl mx-auto my-auto">
        {/* Main Center-Left Floating Narrative Card */}
        <div className="max-w-xl w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={station.id}
              initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4 animate-float-gentle"
            >
              {/* Eyebrow Rail */}
              <div className="flex items-center flex-wrap gap-2.5">
                <span 
                  className="px-2.5 py-0.5 rounded text-[11px] font-mono-num font-semibold uppercase tracking-wider text-black transition-colors"
                  style={{ backgroundColor: station.accentColor }}
                >
                  Station {station.index + 1} / {STATIONS.length}
                </span>

                <span className="glass-pill px-3 py-0.5 rounded-full text-xs font-mono-num text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {station.timestamp}
                </span>

                <span className="text-xs font-medium tracking-wide uppercase text-slate-400 hidden sm:inline">
                  {station.era}
                </span>
              </div>

              {/* Main Station Title */}
              <div>
                <h2 
                  className="text-2xl sm:text-4xl md:text-5xl font-cinzel font-black tracking-wide text-white drop-shadow-xl"
                  style={{ textShadow: `0 0 35px ${station.glowColor}` }}
                >
                  {station.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-300/90 font-light mt-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: station.accentColor }} />
                  {station.subtitle}
                </p>
              </div>

              {/* Conversational Narrative Card */}
              <div className="glass-panel p-4 sm:p-5 rounded-2xl border border-white/10 space-y-3 pointer-events-auto shadow-2xl backdrop-blur-xl">
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
                  {station.summary}
                </p>

                <div className="pt-2 border-t border-white/10 space-y-2">
                  {station.narrative.map((paragraph, pIdx) => (
                    <motion.p
                      key={pIdx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + pIdx * 0.1, duration: 0.45 }}
                      className="text-xs sm:text-sm text-slate-300/90 leading-relaxed"
                    >
                      {paragraph}
                    </motion.p>
                  ))}
                </div>

                {/* Scientific Facts Accordion */}
                <div className="pt-2">
                  <button
                    id={`btn-facts-${station.id}`}
                    onClick={() => setShowFacts(!showFacts)}
                    className="flex items-center justify-between w-full text-xs font-medium text-slate-300 hover:text-white py-1.5 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5" style={{ color: station.accentColor }} />
                      Cosmological & Scientific Insights
                    </span>
                    {showFacts ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>

                  <AnimatePresence>
                    {showFacts && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden space-y-2 pt-2 text-xs"
                      >
                        {station.facts.map((fact, fIdx) => (
                          <div key={fIdx} className="bg-black/40 p-2.5 rounded-lg border border-white/5">
                            <span className="font-semibold text-white block mb-0.5" style={{ color: station.accentColor }}>
                              {fact.title}
                            </span>
                            <span className="text-slate-300">{fact.detail}</span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Interactive Warp/Zoom Punch Action */}
                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    id="btn-zoom-punch"
                    onClick={onTriggerZoomPunch}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white transition-all transform active:scale-95 duration-200 border cursor-pointer hover:brightness-110"
                    style={{
                      backgroundColor: `${station.color}33`,
                      borderColor: station.accentColor,
                      boxShadow: `0 0 15px ${station.glowColor}`
                    }}
                  >
                    <Zap className="w-3.5 h-3.5 fill-current" style={{ color: station.accentColor }} />
                    <span>Warp Zoom Punch</span>
                    <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] bg-black/60 rounded border border-white/20 font-mono-num">
                      SPACE
                    </kbd>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={onPrevStation}
                      disabled={currentStationIndex === 0}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white disabled:opacity-30 disabled:hover:text-slate-300 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      onClick={onNextStation}
                      disabled={currentStationIndex === STATIONS.length - 1}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white disabled:opacity-30 disabled:hover:text-slate-300 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right-Side Cosmic Telemetry & Curiosities Deck */}
        <CosmicRightDeck station={station} progress={progress} />
      </div>

      {/* Bottom spacer for timeline */}
      <div className="h-16 sm:h-20" />
    </div>
  );
};

