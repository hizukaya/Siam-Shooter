// src/audio/thaiMusicSynth.js
// High-Adrenaline Dark-Thai Occult Cyber-Rock / Trap Soundtrack Engine (Web Audio API)
// Layers:
// - Distorted Phrygian Power-Chord Synth Guitar (waveshaper overdrive + cab filter)
// - Punchy 808 Sub-Drop Kick + Double-Kick Boss Fury + Crack Snare + 32nd-Note Trap Hat Rolls
// - Snarling Saw+Sub Acid Bassline with resonant filter sweeps
// - Soaring Thai Khlui / Lead Solo + Rapid Cascading Ranat-Ek Arpeggios through Stereo Delay
// - 4-Bar Tension Riser + Drum Fill + Massive Bronze Temple Gong Crash on Bar 1!

const SCALES = {
  // Thai Phrygian-Horror / Dark Metal modes
  darkTemple: [146.83, 155.56, 196.0, 220.0, 233.08, 293.66, 311.13, 392.0, 440.0, 466.16, 587.33],
  neonAlley:  [130.81, 155.56, 174.61, 196.0, 233.08, 261.63, 311.13, 349.23, 392.0, 466.16, 523.25],
  bloodMoon:  [146.83, 155.56, 185.0, 220.0, 233.08, 293.66, 311.13, 369.99, 440.0, 466.16, 587.33]
};

const TRACKS = {
  menu: {
    bpm: 96,
    scale: 'darkTemple',
    bass:   [0, null, 0, null, 4, null, 3, 1, 0, null, 0, null, 1, null, 0, null],
    guitar: [0, null, null, null, null, null, null, null, 0, null, null, null, 1, null, null, null],
    khlui:  [5, null, null, 7, 8, null, 6, 5, null, 4, 3, null, 1, 0, null, null],
    ranat:  [5, 8, 7, 5, 4, 7, 5, 3, 5, 9, 8, 6, 5, 4, 1, 0],
    kick:   [0, 6, 8, 14],
    snare:  [4, 12],
    hat:    [0, 2, 4, 6, 8, 10, 12, 14],
    rolls:  [14],
    gong:   [0]
  },
  stage1: {
    bpm: 132,
    scale: 'darkTemple',
    bass:   [0, 0, 0, 1, 0, 0, 4, 3, 0, 0, 0, 1, 5, 4, 3, 1],
    guitar: [0, null, 0, null, 0, null, 4, null, 0, null, 0, null, 5, 4, 3, 1],
    khlui:  [7, null, 8, 9, 8, null, 5, 4, 5, null, 9, 10, 9, 8, 7, 5],
    ranat:  [5, 7, 8, 10, 8, 7, 5, 4, 5, 8, 9, 10, 9, 7, 5, 1],
    kick:   [0, 2, 3, 6, 8, 10, 11, 14],
    snare:  [4, 12],
    hat:    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    rolls:  [7, 15],
    gong:   [0]
  },
  stage2: {
    bpm: 140,
    scale: 'neonAlley',
    bass:   [0, null, 0, 0, 3, 0, 4, 0, 0, null, 0, 0, 5, 4, 3, 1],
    guitar: [0, 0, null, 3, null, 0, 4, null, 0, 0, null, 5, 4, null, 3, 1],
    khlui:  [8, null, 9, 7, null, 5, 7, 8, 10, null, 9, 7, 5, null, 4, 0],
    ranat:  [5, 8, 9, 10, 7, 8, 10, 8, 6, 8, 9, 10, 8, 7, 5, 3],
    kick:   [0, 3, 4, 6, 8, 11, 12, 14],
    snare:  [4, 12],
    hat:    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    rolls:  [6, 14, 15],
    gong:   [0]
  },
  stage3: {
    bpm: 136,
    scale: 'darkTemple',
    bass:   [0, 0, 4, 0, 3, 1, 0, 0, 0, 0, 5, 0, 4, 3, 1, 0],
    guitar: [0, 0, null, 0, 4, null, 3, 1, 0, 0, null, 0, 5, 4, 3, 1],
    khlui:  [5, 6, 8, null, 9, 7, 5, null, 8, 9, 10, null, 9, 7, 5, 3],
    ranat:  [0, 3, 5, 7, 8, 10, 8, 5, 1, 4, 6, 8, 10, 9, 7, 4],
    kick:   [0, 2, 3, 6, 8, 10, 12, 14],
    snare:  [4, 12],
    hat:    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    rolls:  [7, 15],
    gong:   [0, 8]
  },
  stage4: {
    bpm: 146,
    scale: 'neonAlley',
    bass:   [0, 0, 0, 4, 0, 3, 0, 1, 0, 0, 0, 5, 0, 4, 3, 1],
    guitar: [0, null, 0, 4, 0, null, 3, 1, 0, null, 0, 5, 4, 3, 1, 0],
    khlui:  [8, null, 10, 9, 8, null, 7, 5, 9, null, 10, 9, 7, 5, 4, 3],
    ranat:  [5, 7, 9, 10, 9, 7, 5, 3, 6, 8, 9, 10, 9, 7, 5, 4],
    kick:   [0, 2, 4, 6, 8, 10, 12, 14, 15],
    snare:  [4, 12],
    hat:    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    rolls:  [3, 7, 11, 15],
    gong:   [0, 8]
  },
  stage5: {
    bpm: 156,
    scale: 'bloodMoon',
    bass:   [0, 0, 1, 0, 3, 0, 4, 1, 0, 0, 1, 0, 5, 4, 3, 1],
    guitar: [0, 0, 1, 0, 3, 3, 4, 1, 0, 0, 1, 0, 5, 4, 3, 1],
    khlui:  [9, 8, 7, 5, 8, 7, 5, 4, 10, 9, 8, 7, 9, 7, 5, 1],
    ranat:  [5, 7, 8, 10, 9, 8, 7, 5, 6, 8, 9, 10, 10, 8, 7, 4],
    kick:   [0, 1, 2, 4, 6, 7, 8, 10, 11, 12, 14, 15],
    snare:  [4, 12],
    hat:    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    rolls:  [7, 11, 15],
    gong:   [0, 8]
  },
  mrt: {
    bpm: 134,
    scale: 'neonAlley',
    bass:   [0, 0, 0, null, 0, 3, 0, 1, 0, 0, 0, 4, 3, 1, 0, 0],
    guitar: [0, null, 0, null, 3, null, 1, null, 0, null, 0, 4, 3, null, 1, null],
    khlui:  [5, null, 7, 5, 4, null, 3, 1, 0, 3, 5, 7, 8, 7, 5, 3],
    ranat:  [0, 3, 5, 3, 0, 4, 3, 1, 0, 3, 6, 5, 4, 3, 1, 0],
    kick:   [0, 3, 4, 7, 8, 11, 12, 15],
    snare:  [4, 12],
    hat:    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    rolls:  [7, 15],
    gong:   [0]
  },
  graveyard: {
    bpm: 120,
    scale: 'darkTemple',
    bass:   [0, null, 0, 0, 3, null, 1, 0, 0, null, 0, 4, 3, null, 1, 0],
    guitar: [0, null, null, 0, 3, null, null, 1, 0, null, null, 4, 3, null, 1, null],
    khlui:  [8, 7, 5, null, 6, 5, 4, null, 9, 7, 5, null, 7, 5, 3, 1],
    ranat:  [10, 7, 8, 5, 7, 4, 5, 3, 9, 6, 7, 4, 5, 3, 4, 1],
    kick:   [0, 4, 6, 8, 12, 14],
    snare:  [4, 12],
    hat:    [0, 2, 4, 6, 8, 10, 12, 14],
    rolls:  [15],
    gong:   [0, 8]
  },
  spire: {
    bpm: 148,
    scale: 'neonAlley',
    bass:   [0, 0, 3, 0, 4, 0, 5, 0, 0, 0, 3, 0, 6, 5, 4, 3],
    guitar: [0, 0, 3, null, 4, 4, 5, null, 0, 0, 3, 0, 6, 5, 4, 3],
    khlui:  [8, 9, 10, 9, 8, 7, 5, 7, 9, 10, 8, 7, 5, 4, 3, 1],
    ranat:  [5, 7, 8, 10, 8, 10, 9, 7, 5, 8, 9, 10, 10, 8, 7, 3],
    kick:   [0, 2, 4, 6, 8, 10, 12, 14, 15],
    snare:  [4, 12],
    hat:    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    rolls:  [3, 7, 11, 15],
    gong:   [0]
  },
  sewer: {
    bpm: 130,
    scale: 'bloodMoon',
    bass:   [0, 0, 1, 0, 3, 0, 4, 1, 0, 0, 1, 4, 3, 1, 0, 0],
    guitar: [0, null, 1, 0, 3, null, 4, null, 0, null, 1, 4, 3, null, 1, 0],
    khlui:  [4, 5, 3, null, 1, 3, 0, null, 5, 6, 4, 3, 1, null, 3, 0],
    ranat:  [3, 0, 4, 0, 5, 3, 1, 0, 4, 0, 5, 3, 6, 5, 4, 1],
    kick:   [0, 3, 6, 8, 11, 14],
    snare:  [4, 12],
    hat:    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    rolls:  [7, 15],
    gong:   [0, 8]
  },
  end: {
    bpm: 88,
    scale: 'darkTemple',
    bass:   [0, null, null, 3, 4, null, null, 0, 0, null, null, 5, 4, null, 3, 0],
    guitar: [0, null, null, null, 4, null, null, null, 0, null, null, null, 5, null, 3, null],
    khlui:  [5, null, 7, 8, 10, null, 8, 7, 5, null, 7, 8, 9, null, 7, 5],
    ranat:  [5, 7, 8, 10, 8, 7, 5, 3, 5, 7, 8, 9, 7, 5, 3, 0],
    kick:   [0, 8],
    snare:  [4, 12],
    hat:    [0, 4, 8, 12],
    rolls:  [],
    gong:   [0, 8]
  }
};

function makeDistortionCurve(amount = 65) {
  const n = 256;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * amount * 0.14);
  }
  return curve;
}

export class ThaiMusicSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.reverbNode = null;
    this.delayNode = null;
    this.guitarBus = null;
    this.musicVolume = 0.58;
    this.sfxVolume = 0.8;
    this.muted = false;
    this.duckFactor = 1.0;
    this.currentTrack = 'menu';
    this.stepIndex = 0;
    this.barIndex = 0;
    this.timerId = null;
    this.isPlaying = false;
    this.combatIntensity = 0.65;
  }

  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();

      // Master Glue Compressor
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 10;
      comp.ratio.value = 6;
      comp.attack.value = 0.003;
      comp.release.value = 0.14;
      comp.connect(this.ctx.destination);
      this.master = comp;

      // Algorithmic Hall Reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this._createReverbImpulse(1.75, 3.0);
      const revGain = this.ctx.createGain();
      revGain.gain.value = 0.30;
      this.reverbNode.connect(revGain);
      revGain.connect(this.master);

      // Stereo Slap/Echo Delay for Lead Khlui & Ranat-Ek sparkle
      this.delayNode = this.ctx.createDelay(0.6);
      this.delayNode.delayTime.value = 0.22;
      const delayFb = this.ctx.createGain();
      delayFb.gain.value = 0.32;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2800;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.28;
      this.delayNode.connect(delayFilter);
      delayFilter.connect(delayFb);
      delayFb.connect(this.delayNode);
      delayFilter.connect(delayWet);
      delayWet.connect(this.master);

      this.musicBus = this.ctx.createGain();
      this.musicBus.connect(this.master);

      // Dedicated Overdrive Guitar Cabinet Bus!
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = makeDistortionCurve(70);
      shaper.oversample = '2x';
      const cab = this.ctx.createBiquadFilter();
      cab.type = 'lowpass';
      cab.frequency.value = 2400;
      cab.Q.value = 1.4;
      const gOut = this.ctx.createGain();
      gOut.gain.value = 0.34;
      shaper.connect(cab);
      cab.connect(gOut);
      gOut.connect(this.musicBus);
      this.guitarBus = shaper;

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.connect(this.master);
      this._applyBusGains();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _createReverbImpulse(seconds, decay) {
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = this.ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  setMusicVolume(v) {
    this.musicVolume = Math.max(0, Math.min(1, v));
    this._applyBusGains();
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this._applyBusGains();
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this._applyBusGains();
  }

  setDuck(factor = 1.0) {
    this.duckFactor = Math.max(0.15, Math.min(1.0, factor));
    this._applyBusGains();
  }

  _applyBusGains() {
    if (!this.ctx) return;
    const muteMult = this.muted ? 0 : 1;
    const duck = this.duckFactor ?? 1.0;
    if (this.musicBus) {
      const g = muteMult * duck * this.musicVolume * this.musicVolume * 0.48;
      this.musicBus.gain.setTargetAtTime(g, this.ctx.currentTime, 0.04);
    }
    if (this.sfxBus) {
      const g = muteMult * this.sfxVolume * this.sfxVolume * 0.85;
      this.sfxBus.gain.setTargetAtTime(g, this.ctx.currentTime, 0.03);
    }
  }

  setIntensity(val) {
    this.combatIntensity = Math.max(0, Math.min(1, val));
  }

  start(trackKey = 'menu') {
    this.currentTrack = TRACKS[trackKey] ? trackKey : 'menu';
    if (!this.ensureCtx()) return;
    if (this.isPlaying) return;
    this.isPlaying = true;
    this._scheduleLoop();
  }

  setTrack(trackKey) {
    const key = TRACKS[trackKey] ? trackKey : 'stage1';
    if (this.currentTrack === key && this.isPlaying) return;
    this.currentTrack = key;
    this.stepIndex = 0;
    this.barIndex = 0;
    if (this.ctx) {
      if (this.timerId) clearInterval(this.timerId);
      if (this.isPlaying) this._scheduleLoop();
    }
  }

  _scheduleLoop() {
    if (this.timerId) clearInterval(this.timerId);
    const cfg = TRACKS[this.currentTrack];
    const stepMs = Math.round((60 / cfg.bpm / 4) * 1000);

    this.timerId = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.musicVolume <= 0.01 || this.muted) return;
      const tr = TRACKS[this.currentTrack];
      const scale = SCALES[tr.scale];
      const idx = this.stepIndex % 16;
      const t = this.ctx.currentTime;
      const stepDur = stepMs / 1000;
      const isFillBar = (this.barIndex % 4 === 3);

      // Driving snarling acid bassline
      const bNote = tr.bass[idx];
      if (bNote !== null && bNote !== undefined) {
        this._playAcidBass(scale[bNote] * 0.5, t, stepDur * 1.45);
      }

      // Roaring distorted Phrygian power chords!
      const gNote = tr.guitar?.[idx];
      if (gNote !== null && gNote !== undefined && (this.combatIntensity > 0.2 || this.currentTrack === 'menu')) {
        this._playPowerChord(scale[gNote] * 0.5, t, stepDur * (idx % 4 === 0 ? 2.2 : 1.15));
      }

      // Soaring Thai Khlui / Saw lead melody with stereo delay
      const kNote = tr.khlui[idx];
      if (kNote !== null && kNote !== undefined) {
        this._playKhluiLead(scale[kNote], t, stepDur * 2.4);
      }

      // Rapid cascading Ranat-Ek combat arpeggios
      if (this.combatIntensity > 0.25 || this.currentTrack === 'menu') {
        const rNote = tr.ranat[idx];
        if (rNote !== null && rNote !== undefined) {
          this._playRanat(scale[rNote] * 2, t, idx % 2 === 0 ? -0.45 : 0.45);
        }
      }

      // Punchy 808 Taiko/Klong-Yao kick + snare + 32nd trap hat rolls
      if (tr.kick.includes(idx)) this._playKick808(t, this.currentTrack === 'stage5' ? 1.12 : 1.0);
      if (tr.snare.includes(idx)) this._playSnareCrack(t, 1.0);
      if (isFillBar && idx >= 12) {
        // Dramatic bar-4 snare/tom fill building into the drop!
        this._playSnareCrack(t, 0.55 + (idx - 12) * 0.14);
        if (idx === 14) this._playRiser(t, stepDur * 2.1);
      }

      if (tr.rolls?.includes(idx) && this.combatIntensity > 0.35) {
        // Crisp triple/32nd-note trap hi-hat burst!
        for (let r = 0; r < 3; r++) this._playHat(t + r * (stepDur / 3), 0.72);
      } else if (tr.hat.includes(idx)) {
        this._playHat(t, idx % 2 === 0 ? 0.9 : 0.52);
      }

      if (tr.gong.includes(idx) && (this.barIndex % 2 === 0 || this.currentTrack === 'stage5')) {
        this._playGong(scale[0], t);
      }

      this.stepIndex += 1;
      if (idx === 15) this.barIndex += 1;
    }, stepMs);
  }

  _playAcidBass(freq, t, dur) {
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(640 + this.combatIntensity * 980, t);
    filter.frequency.exponentialRampToValueAtTime(160, t + dur);
    filter.Q.value = 5.0;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(filter); sub.connect(filter); filter.connect(gain); gain.connect(this.musicBus);
    osc.start(t); sub.start(t); osc.stop(t + dur + 0.03); sub.stop(t + dur + 0.03);
  }

  _playPowerChord(rootFreq, t, dur) {
    if (!this.guitarBus) return;
    // Root + Fifth + Octave detuned pair -> thick brutal cyber-metal power chord!
    const ratios = [1.0, 1.498, 2.0];
    ratios.forEach((r, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(rootFreq * r * (idx === 1 ? 1.003 : 0.998), t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.34 : 0.22, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g); g.connect(this.guitarBus);
      osc.start(t); osc.stop(t + dur + 0.04);
    });
  }

  _playKhluiLead(freq, t, dur) {
    const osc = this.ctx.createOscillator();
    const harm = this.ctx.createOscillator();
    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const flt = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    harm.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 0.96, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
    harm.frequency.setValueAtTime(freq, t);

    vib.frequency.value = 6.2;
    vibGain.gain.value = freq * 0.018;
    vib.connect(vibGain); vibGain.connect(osc.frequency);

    flt.type = 'lowpass';
    flt.frequency.value = 2200 + this.combatIntensity * 1400;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    const hGain = this.ctx.createGain();
    hGain.gain.value = 0.22;
    osc.connect(flt); harm.connect(hGain); hGain.connect(flt);
    flt.connect(gain);
    gain.connect(this.musicBus);
    if (this.delayNode) gain.connect(this.delayNode);
    if (this.reverbNode) gain.connect(this.reverbNode);

    osc.start(t); harm.start(t); vib.start(t);
    osc.stop(t + dur + 0.04); harm.stop(t + dur + 0.04); vib.stop(t + dur + 0.04);
  }

  _playRanat(freq, t, pan = 0) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain); gain.connect(p); p.connect(this.musicBus);
    if (this.delayNode) p.connect(this.delayNode);
    osc.start(t); osc.stop(t + 0.18);
  }

  _playKick808(t, strength = 1.0) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.24);
    gain.gain.setValueAtTime(0.50 * strength, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(gain); gain.connect(this.musicBus);
    osc.start(t); osc.stop(t + 0.28);
  }

  _playSnareCrack(t, strength = 1.0) {
    const bufSize = Math.floor(this.ctx.sampleRate * 0.13);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.35);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 2100; bp.Q.value = 0.9;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24 * strength, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    src.connect(bp); bp.connect(gain); gain.connect(this.musicBus);
    if (this.reverbNode) gain.connect(this.reverbNode);
    src.start(t);

    // Body punch transient
    const body = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(240, t);
    body.frequency.exponentialRampToValueAtTime(110, t + 0.07);
    bg.gain.setValueAtTime(0.22 * strength, t);
    bg.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    body.connect(bg); bg.connect(this.musicBus);
    body.start(t); body.stop(t + 0.08);
  }

  _playRiser(t, dur) {
    const bufSize = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (i / bufSize);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(300, t);
    hp.frequency.exponentialRampToValueAtTime(4200, t + dur);
    hp.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.02, t);
    g.gain.linearRampToValueAtTime(0.22, t + dur);
    src.connect(hp); hp.connect(g); g.connect(this.musicBus);
    src.start(t);
  }

  _playHat(t, strength = 1.0) {
    const bufSize = Math.floor(this.ctx.sampleRate * 0.038);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 7200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.075 * strength, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);
    src.connect(hp); hp.connect(gain); gain.connect(this.musicBus);
    src.start(t);
  }

  _playGong(baseFreq, t) {
    [1, 1.5, 2.02, 2.74].forEach((p, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16 / (idx + 1), t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 2.8);
      osc.connect(gain); gain.connect(this.musicBus);
      if (this.reverbNode) gain.connect(this.reverbNode);
      osc.start(t); osc.stop(t + 2.9);
    });
  }

  // Synthesized High-Impact Combat & UI SFX
  playTempleBell() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    [164.81, 329.63, 442.0, 668.0, 910.0, 1320.0].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.42 / (idx + 1), t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 3.2 - idx * 0.25);
      osc.connect(gain); gain.connect(this.sfxBus);
      if (this.reverbNode) gain.connect(this.reverbNode);
      osc.start(t); osc.stop(t + 3.3);
    });
  }

  playSlash(pan = 0) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    panner.connect(this.sfxBus);
    const osc = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(980 + Math.random() * 140, t);
    osc.frequency.exponentialRampToValueAtTime(185, t + 0.14);
    g1.gain.setValueAtTime(0.22, t);
    g1.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g1); g1.connect(panner);
    osc.start(t); osc.stop(t + 0.16);
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const noise = ctx.createBufferSource(); noise.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1500, t); bp.frequency.exponentialRampToValueAtTime(420, t + 0.12);
    const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.32, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    noise.connect(bp); bp.connect(g2); g2.connect(panner);
    noise.start(t);
  }

  playLightning(pan = 0) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    panner.connect(this.sfxBus);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1700, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.19);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g); g.connect(panner);
    if (this.reverbNode) g.connect(this.reverbNode);
    osc.start(t); osc.stop(t + 0.21);
  }

  playDash() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.19), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI) * 0.85;
    const noise = ctx.createBufferSource(); noise.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(320, t); bp.frequency.exponentialRampToValueAtTime(1900, t + 0.09); bp.frequency.exponentialRampToValueAtTime(280, t + 0.19);
    bp.Q.value = 1.6;
    const gn = ctx.createGain(); gn.gain.setValueAtTime(0.42, t);
    noise.connect(bp); bp.connect(gn); gn.connect(this.sfxBus);
    noise.start(t);
    const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(260, t); osc.frequency.exponentialRampToValueAtTime(75, t + 0.16);
    g.gain.setValueAtTime(0.24, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    osc.connect(g); g.connect(this.sfxBus); osc.start(t); osc.stop(t + 0.18);
  }

  playHitmarker() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1950 + Math.random() * 220, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.045);
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(g); g.connect(this.sfxBus); osc.start(t); osc.stop(t + 0.055);
  }

  playComicPop() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, t); osc.frequency.exponentialRampToValueAtTime(520, t + 0.05); osc.frequency.exponentialRampToValueAtTime(180, t + 0.11);
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(g); g.connect(this.sfxBus); osc.start(t); osc.stop(t + 0.13);
  }

  playUiTick(confirm = false) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    (confirm ? [660, 990] : [540]).forEach((f, idx) => {
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(f, t + idx * 0.045);
      g.gain.setValueAtTime(0.14, t + idx * 0.045); g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.045 + 0.075);
      osc.connect(g); g.connect(this.sfxBus); osc.start(t + idx * 0.045); osc.stop(t + idx * 0.045 + 0.08);
    });
  }

  playMissionClear() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator(); const g = ctx.createGain();
      osc.type = 'triangle'; const st = t + i * 0.085;
      osc.frequency.setValueAtTime(f, st);
      g.gain.setValueAtTime(0.001, st); g.gain.linearRampToValueAtTime(0.22, st + 0.015); g.gain.exponentialRampToValueAtTime(0.001, st + 0.42);
      osc.connect(g); g.connect(this.sfxBus); if (this.reverbNode) g.connect(this.reverbNode);
      osc.start(st); osc.stop(st + 0.45);
    });
  }

  playBossRoar() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator(); const sub = this.ctx.createOscillator();
    const flt = ctx.createBiquadFilter(); const g = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(118, t); osc.frequency.exponentialRampToValueAtTime(48, t + 0.95);
    sub.type = 'sine'; sub.frequency.setValueAtTime(62, t); sub.frequency.exponentialRampToValueAtTime(28, t + 0.95);
    flt.type = 'lowpass'; flt.frequency.setValueAtTime(680, t); flt.frequency.exponentialRampToValueAtTime(180, t + 0.95); flt.Q.value = 5.5;
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.42, t + 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
    osc.connect(flt); sub.connect(flt); flt.connect(g); g.connect(this.sfxBus);
    if (this.reverbNode) g.connect(this.reverbNode);
    osc.start(t); sub.start(t); osc.stop(t + 1.15); sub.stop(t + 1.15);
  }

  playFlameBurst(pan = 0) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const panner = ctx.createStereoPanner(); panner.pan.value = Math.max(-0.85, Math.min(0.85, pan)); panner.connect(this.sfxBus);
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.28), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 1.3);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(620, t); bp.frequency.exponentialRampToValueAtTime(210, t + 0.26);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    src.connect(bp); bp.connect(g); g.connect(panner); src.start(t);
  }
}
