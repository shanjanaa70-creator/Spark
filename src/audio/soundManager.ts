// Procedural Web Audio API sound generator for cosmic scrollytelling

type SoundPreset = 'bigbang' | 'firstlight' | 'firststars' | 'solarsystem' | 'earthmagma' | 'moonimpact' | 'oceanlife' | 'dinosaurs' | 'campfire' | 'civilization' | 'galaxy';

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true;
  private masterGain: GainNode | null = null;
  private currentPreset: SoundPreset | null = null;
  private activeNodes: { [key: string]: any } = {};
  private campfireInterval: number | null = null;

  public init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.35, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (!this.ctx) this.init();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.linearRampToValueAtTime(muted ? 0 : 0.35, now + 0.5);
    }
  }

  public getMuted() {
    return this.isMuted;
  }

  public triggerZoomPunch() {
    if (!this.ctx || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      // High-speed warp impulse
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(60, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.2);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.6);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.2);
      filter.frequency.exponentialRampToValueAtTime(200, now + 0.6);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(filter);
      filter.connect(gain);
      if (this.masterGain) gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.65);
    } catch (e) {
      console.warn('Audio zoom error', e);
    }
  }

  public playPreset(preset: SoundPreset) {
    if (this.currentPreset === preset) return;
    this.currentPreset = preset;
    if (!this.ctx) return;

    this.stopCurrent();

    try {
      const now = this.ctx.currentTime;
      const stationGain = this.ctx.createGain();
      stationGain.gain.setValueAtTime(0.001, now);
      stationGain.gain.linearRampToValueAtTime(0.28, now + 1.2);
      if (this.masterGain) stationGain.connect(this.masterGain);
      this.activeNodes.stationGain = stationGain;

      switch (preset) {
        case 'bigbang': {
          // Deep sub rumble + rising harmonic blast
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const noise = this.createNoiseNode();
          const filter = this.ctx.createBiquadFilter();

          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(36, now);
          osc2.type = 'sawtooth';
          osc2.frequency.setValueAtTime(48, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(120, now);
          filter.frequency.linearRampToValueAtTime(350, now + 4);

          osc1.connect(filter);
          osc2.connect(filter);
          noise.connect(filter);
          filter.connect(stationGain);

          osc1.start(now);
          osc2.start(now);
          this.activeNodes.osc1 = osc1;
          this.activeNodes.osc2 = osc2;
          this.activeNodes.noise = noise;
          break;
        }

        case 'firstlight': {
          // Ethereal pure golden fifths
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const osc3 = this.ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(146.83, now); // D3
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(220.00, now); // A3
          osc3.type = 'triangle';
          osc3.frequency.setValueAtTime(440.00, now); // A4

          osc1.connect(stationGain);
          osc2.connect(stationGain);
          osc3.connect(stationGain);

          osc1.start(now);
          osc2.start(now);
          osc3.start(now);
          this.activeNodes.osc1 = osc1;
          this.activeNodes.osc2 = osc2;
          this.activeNodes.osc3 = osc3;
          break;
        }

        case 'firststars': {
          // Shimmering high void
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(196, now); // G3
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(587.33, now); // D5

          const lfo = this.ctx.createOscillator();
          const lfoGain = this.ctx.createGain();
          lfo.frequency.setValueAtTime(0.4, now);
          lfoGain.gain.setValueAtTime(8, now);
          lfo.connect(lfoGain);
          lfoGain.connect(osc2.frequency);

          osc1.connect(stationGain);
          osc2.connect(stationGain);
          lfo.start(now);
          osc1.start(now);
          osc2.start(now);
          this.activeNodes.osc1 = osc1;
          this.activeNodes.osc2 = osc2;
          this.activeNodes.lfo = lfo;
          break;
        }

        case 'solarsystem': {
          // Rhythmic celestial sweep
          const osc1 = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const lfo = this.ctx.createOscillator();
          const lfoGain = this.ctx.createGain();

          osc1.type = 'sawtooth';
          osc1.frequency.setValueAtTime(65.41, now); // C2
          filter.type = 'bandpass';
          filter.Q.setValueAtTime(4, now);

          lfo.frequency.setValueAtTime(0.2, now);
          lfoGain.gain.setValueAtTime(400, now);
          lfo.connect(lfoGain);
          lfoGain.connect(filter.frequency);

          osc1.connect(filter);
          filter.connect(stationGain);
          lfo.start(now);
          osc1.start(now);
          this.activeNodes.osc1 = osc1;
          this.activeNodes.lfo = lfo;
          break;
        }

        case 'earthmagma': {
          // Magma low roar & sizzle
          const noise = this.createNoiseNode();
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(160, now);

          const sub = this.ctx.createOscillator();
          sub.type = 'triangle';
          sub.frequency.setValueAtTime(42, now);

          noise.connect(filter);
          sub.connect(stationGain);
          filter.connect(stationGain);
          sub.start(now);
          this.activeNodes.noise = noise;
          this.activeNodes.sub = sub;
          break;
        }

        case 'moonimpact': {
          // Heavy resonant metallic crash reverberation
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          osc1.type = 'sawtooth';
          osc1.frequency.setValueAtTime(55, now);
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(110, now);

          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(220, now);

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(stationGain);
          osc1.start(now);
          osc2.start(now);
          this.activeNodes.osc1 = osc1;
          this.activeNodes.osc2 = osc2;
          break;
        }

        case 'oceanlife': {
          // Soothing rolling ocean waves
          const noise = this.createNoiseNode();
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.setValueAtTime(1.5, now);

          const lfo = this.ctx.createOscillator();
          const lfoGain = this.ctx.createGain();
          lfo.frequency.setValueAtTime(0.12, now);
          lfoGain.gain.setValueAtTime(300, now);
          filter.frequency.setValueAtTime(500, now);

          lfo.connect(lfoGain);
          lfoGain.connect(filter.frequency);

          const chord = this.ctx.createOscillator();
          chord.type = 'sine';
          chord.frequency.setValueAtTime(261.63, now); // C4
          chord.connect(stationGain);

          noise.connect(filter);
          filter.connect(stationGain);
          lfo.start(now);
          chord.start(now);
          this.activeNodes.noise = noise;
          this.activeNodes.lfo = lfo;
          this.activeNodes.chord = chord;
          break;
        }

        case 'dinosaurs': {
          // Prehistoric lush ambient drone with deep wind
          const osc = this.ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(65, now);
          const noise = this.createNoiseNode();
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(240, now);

          noise.connect(filter);
          filter.connect(stationGain);
          osc.connect(stationGain);
          osc.start(now);
          this.activeNodes.osc = osc;
          this.activeNodes.noise = noise;
          break;
        }

        case 'campfire': {
          // Warm crackling fire + night harmonics
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(130.81, now); // C3
          osc2.type = 'triangle';
          osc2.frequency.setValueAtTime(196.00, now); // G3

          osc1.connect(stationGain);
          osc2.connect(stationGain);
          osc1.start(now);
          osc2.start(now);
          this.activeNodes.osc1 = osc1;
          this.activeNodes.osc2 = osc2;

          // Crackling pops
          this.campfireInterval = window.setInterval(() => {
            if (!this.ctx || this.isMuted) return;
            const popTime = this.ctx.currentTime;
            const popOsc = this.ctx.createOscillator();
            const popGain = this.ctx.createGain();
            popOsc.type = 'sine';
            popOsc.frequency.setValueAtTime(800 + Math.random() * 1200, popTime);
            popGain.gain.setValueAtTime(0.08 * Math.random(), popTime);
            popGain.gain.exponentialRampToValueAtTime(0.0001, popTime + 0.04);
            popOsc.connect(popGain);
            if (this.masterGain) popGain.connect(this.masterGain);
            popOsc.start(popTime);
            popOsc.stop(popTime + 0.05);
          }, 180);
          break;
        }

        case 'civilization': {
          // Modern electronic data pulse / futuristic shimmer
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          osc1.type = 'triangle';
          osc1.frequency.setValueAtTime(220, now); // A3
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(329.63, now); // E4

          const filter = this.ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.setValueAtTime(180, now);

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(stationGain);
          osc1.start(now);
          osc2.start(now);
          this.activeNodes.osc1 = osc1;
          this.activeNodes.osc2 = osc2;
          break;
        }

        case 'galaxy': {
          // Sublime interstellar cosmic harmony
          const osc1 = this.ctx.createOscillator();
          const osc2 = this.ctx.createOscillator();
          const osc3 = this.ctx.createOscillator();
          osc1.type = 'sine';
          osc1.frequency.setValueAtTime(110.00, now); // A2
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(220.00, now); // A3
          osc3.type = 'triangle';
          osc3.frequency.setValueAtTime(329.63, now); // E4

          osc1.connect(stationGain);
          osc2.connect(stationGain);
          osc3.connect(stationGain);
          osc1.start(now);
          osc2.start(now);
          osc3.start(now);
          this.activeNodes.osc1 = osc1;
          this.activeNodes.osc2 = osc2;
          this.activeNodes.osc3 = osc3;
          break;
        }
      }
    } catch (e) {
      console.warn('Audio preset error', e);
    }
  }

  private createNoiseNode(): AudioNode {
    if (!this.ctx) return new AudioNode();
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;
    whiteNoise.loop = true;
    whiteNoise.start(0);
    return whiteNoise;
  }

  private stopCurrent() {
    if (this.campfireInterval) {
      clearInterval(this.campfireInterval);
      this.campfireInterval = null;
    }
    if (this.activeNodes.stationGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.activeNodes.stationGain.gain.cancelScheduledValues(now);
        this.activeNodes.stationGain.gain.linearRampToValueAtTime(0.0001, now + 0.6);
      } catch (e) {}
    }
    setTimeout(() => {
      Object.keys(this.activeNodes).forEach((key) => {
        const node = this.activeNodes[key];
        try {
          if (node && typeof node.stop === 'function') node.stop();
          if (node && typeof node.disconnect === 'function') node.disconnect();
        } catch (e) {}
      });
      this.activeNodes = {};
    }, 650);
  }
}

export const soundManager = new SoundManager();
