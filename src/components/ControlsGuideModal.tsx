import React from 'react';
import { X, MousePointer, Move, Zap, Play, ArrowLeftRight, HelpCircle } from 'lucide-react';

interface ControlsGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ControlsGuideModal: React.FC<ControlsGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const controls = [
    {
      icon: <Move className="w-5 h-5 text-cyan-400" />,
      title: 'Scroll / Swipe Flight',
      desc: 'Wheel scroll or vertical swipe smoothly drives the camera along the 3D spline trajectory through all 11 stations.',
      shortcut: 'Mouse Wheel / Touch'
    },
    {
      icon: <Zap className="w-5 h-5 text-amber-400" />,
      title: 'Warp Zoom Punch',
      desc: 'Quick tap, double click, or Spacebar activates an instant forward camera dolly and FOV pull for dynamic cinematic speed.',
      shortcut: 'SPACEBAR / Click'
    },
    {
      icon: <MousePointer className="w-5 h-5 text-purple-400" />,
      title: 'Dynamic Parallax Look-Around',
      desc: 'Move your cursor across the canvas to tilt the camera and explore 3D celestial details from different vantage points.',
      shortcut: 'Cursor Hover'
    },
    {
      icon: <ArrowLeftRight className="w-5 h-5 text-emerald-400" />,
      title: 'Station Stepper',
      desc: 'Use the Left / Right arrow keys or timeline dots to jump instantly to any landmark era.',
      shortcut: '← / → Keys'
    },
    {
      icon: <Play className="w-5 h-5 text-rose-400" />,
      title: 'Cosmic Tour Autopilot',
      desc: 'Sit back and enjoy the full continuous flight at 0.5x, 1x, or 2x speed with procedural generative audio soundscapes.',
      shortcut: 'Autoplay Button'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md">
      <div className="glass-panel w-full max-w-lg rounded-3xl border border-white/15 shadow-2xl p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center border border-indigo-500/40">
              <HelpCircle className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-cinzel font-bold text-white">
              Flight Navigation Controls
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls List */}
        <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
          {controls.map((ctrl, idx) => (
            <div key={idx} className="bg-white/5 p-3.5 rounded-2xl border border-white/5 flex items-start gap-3.5">
              <div className="p-2 rounded-xl bg-black/40 border border-white/10">
                {ctrl.icon}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">{ctrl.title}</h3>
                  <span className="text-[10px] font-mono-num font-bold bg-white/10 px-2 py-0.5 rounded text-slate-200 border border-white/10">
                    {ctrl.shortcut}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {ctrl.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors border border-white/10"
          >
            Begin Flight
          </button>
        </div>
      </div>
    </div>
  );
};
