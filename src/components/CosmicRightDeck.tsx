import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Compass, Orbit, Atom, Quote } from 'lucide-react';
import { StationData } from '../types';
import { FirebaseCommunity } from './FirebaseCommunity';

interface CosmicRightDeckProps {
  station: StationData;
  progress: number;
}


// Elemental & cosmological dynamics for each era
const ERA_PHYSICS: Record<string, { matter: string; dominance: string; temperature: string; quote: string }> = {
  'big-bang': {
    matter: 'Pure Energy & Quarks',
    dominance: 'Radiation Dominated',
    temperature: '> 10³² Kelvin',
    quote: 'The cosmos is within us. We are made of star-stuff.'
  },
  'first-light': {
    matter: '75% Hydrogen, 25% Helium',
    dominance: 'Neutral Atoms Form',
    temperature: '~3,000 Kelvin',
    quote: 'And there was light — photons freed to cross the vast dark ocean.'
  },
  'first-stars': {
    matter: 'Colossal Population III Stars',
    dominance: 'Stellar Nucleosynthesis',
    temperature: '100,000K (Stellar Surface)',
    quote: 'Every carbon atom in your cells was once inside an exploding titan.'
  },
  'solar-system': {
    matter: 'Silicates, Gas & Icy Planetesimals',
    dominance: 'Protoplanetary Disk',
    temperature: '5,778K (Newborn Sun)',
    quote: 'A spinning ring of dust gathers itself into oceans, continents, and you.'
  },
  'molten-earth': {
    matter: 'Iron Core & Liquid Basalt',
    dominance: 'Magma Oceans & Geodynamo',
    temperature: '~2,000°C (Surface Lava)',
    quote: 'Beneath the fire, our planet forged the magnetic shield of life.'
  },
  'moon-impact': {
    matter: 'Vaporized Mantle Debris Ring',
    dominance: 'Gravitational Coalescence',
    temperature: 'Glowing White Silicate Vapor',
    quote: 'A violent collision blessed us with our night-time guardian and stable tides.'
  },
  'ocean-life': {
    matter: 'Saline Seas, RNA & Cyanobacteria',
    dominance: 'First Living Cells (LUCA)',
    temperature: 'Warm Hydrothermal Broth',
    quote: 'In silent underwater chimneys, chemistry learned how to remember.'
  },
  'dinosaurs': {
    matter: 'Lush Flora, Ferns & Mega-Reptiles',
    dominance: '180-Million-Year Dynasty',
    temperature: 'Balmy Tropical Planet',
    quote: 'Giants walked under sun-drenched canopies while flowers first blossomed.'
  },
  'human-evolution': {
    matter: 'Fire, Ochre & Symbolic Thought',
    dominance: 'Awakening Consciousness',
    temperature: 'Flickering Hearth Fire',
    quote: 'By the glow of the flame, we started telling stories to the stars.'
  },
  'civilization': {
    matter: 'Silicon, Rockets & Optical Fiber',
    dominance: 'Global Biosphere & Mind',
    temperature: '300K (Global Average)',
    quote: 'In a cosmic second, we leaped from flint stones to walking on the Moon.'
  },
  'epilogue': {
    matter: 'Two Trillion Galaxies & Infinite Space',
    dominance: 'Accelerating Cosmic Web',
    temperature: '2.7 Kelvin (Deep Space)',
    quote: 'We are a way for the cosmos to know itself.'
  }
};

export const CosmicRightDeck: React.FC<CosmicRightDeckProps> = ({ station, progress }) => {
  const physics = ERA_PHYSICS[station.id] || ERA_PHYSICS['big-bang'];

  return (
    <div className="hidden lg:flex flex-col items-end max-w-sm w-full space-y-4 pointer-events-auto select-none">
      <AnimatePresence mode="wait">
        <motion.div
          key={station.id}
          initial={{ opacity: 0, x: 20, filter: 'blur(6px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, x: 20, filter: 'blur(6px)' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="w-full space-y-3.5 animate-float-slow"
        >
          {/* Top Cosmic Calendar Pill */}
          <div className="glass-panel p-3.5 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="flex items-center gap-1.5 font-medium">
                <Compass className="w-3.5 h-3.5" style={{ color: station.accentColor }} />
                Cosmic Calendar
              </span>
              <span className="font-mono-num font-semibold text-white px-2 py-0.5 rounded bg-white/10">
                {station.cosmicCalendarTime}
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono-num text-slate-400">
                <span>Cosmic Journey</span>
                <span>{Math.round(progress * 100)}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    backgroundColor: station.accentColor,
                    boxShadow: `0 0 10px ${station.glowColor}`
                  }}
                  animate={{ width: `${Math.max(2, Math.round(progress * 100))}%` }}
                  transition={{ ease: 'easeOut', duration: 0.2 }}
                />
              </div>
            </div>
          </div>

          {/* Era Composition & Physics Gauge */}
          <div className="glass-panel p-4 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-xl space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-white/10">
              <Atom className="w-4 h-4" style={{ color: station.accentColor }} />
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Physical Realm
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Primary Matter:</span>
                <span className="text-slate-200 font-medium">{physics.matter}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-black/30 p-2 rounded-lg border border-white/5">
                  <span className="text-slate-400 block text-[10px] uppercase tracking-wider">Regime</span>
                  <span className="text-slate-200 font-medium text-[11px] truncate block">
                    {physics.dominance}
                  </span>
                </div>
                <div className="bg-black/30 p-2 rounded-lg border border-white/5">
                  <span className="text-slate-400 block text-[10px] uppercase tracking-wider">Thermal State</span>
                  <span className="text-slate-200 font-mono-num text-[11px] truncate block">
                    {physics.temperature}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Poetic Reflection / Sagan Quote */}
          <div
            className="glass-panel p-4 rounded-2xl border shadow-2xl backdrop-blur-xl space-y-2 relative overflow-hidden"
            style={{
              borderColor: `${station.accentColor}33`,
              background: `linear-gradient(135deg, rgba(15, 18, 32, 0.75) 0%, rgba(20, 24, 45, 0.6) 100%)`
            }}
          >
            <div className="flex items-start gap-2">
              <Quote className="w-4 h-4 shrink-0 mt-0.5" style={{ color: station.accentColor }} />
              <p className="text-xs italic text-slate-200 leading-relaxed font-light">
                "{physics.quote}"
              </p>
            </div>

            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300 animate-cosmic-pulse" />
                <span className="text-slate-300 font-medium">Cosmic Reflection</span>
              </span>
              <span className="font-mono-num" style={{ color: station.accentColor }}>
                {station.timeScalar}
              </span>
            </div>
          </div>
          {/* Firebase Community & Stargazer Logs */}
          <FirebaseCommunity station={station} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
