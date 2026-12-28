// Cinematic Dark Thai Synth-Horror + Rock/Trap Soundtrack Engine (Web Audio API)
// Master Bus: DynamicsCompressor + Stereo Reverb (Convolver) + Lowpass/Sub-Bass + Adaptive Combat Layers

const SCALES = {
  // Thai Phrygian-Horror / Dark Pentatonic modes (D Eb G A Bb / D F G A C)
  darkTemple: [146.83, 155.56, 196.0, 220.0, 233.08, 293.66, 311.13, 392.0, 440.0, 466.16, 587.33],
  neonAlley: [130.81, 155.56, 174.61, 196.0, 233.08, 261.63, 311.13, 349.23, 392.0, 466.16, 523.25],
  bloodMoon: [146.83, 155.56, 185.0, 220.0, 233.08, 293.66, 311.13, 369.99, 440.0, 466.16, 587.33]
};

const TRACKS = {
  menu: {
    bpm: 86,
    scale: 'darkTemple',
    bass: [0, null, 0, null, 4, null, 3, null, 0, null, 0, null, 1, null, 0, null],
    khlui: [5, null, null, 7, 8, null, 6, 5, null, 4, 3, null, 1, 0, null, null],
    ranat: [5, 8, 7, 5, 4, 7, 5, 3, 5, 9, 8, 6, 5, 4, 1, 0],
    kick: [0, 8],
    snare: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14],
    gong: [0]
  },
  stage1: {
    bpm: 118,
    scale: 'darkTemple',
    bass: [0, 0, null, 0, 4, null, 3, 1, 0, 0, null, 0, 5, null, 4, 3],
    khlui: [7, null, 8, 6, 5, null, 3, 4, 5, null, 9, 8, 7, null, 5, 3],
    ranat: [5, 7, 8, 10, 8, 7, 5, 4, 5, 8, 9, 8, 7, 5, 4, 1],
    kick: [0, 3, 6, 8, 11, 14],
    snare: [4, 12],
    hat: [0, 1, 2, 4, 6, 7, 8, 10, 12, 13, 14, 15],
    gong: [0, 8]
  },
  stage2: {
    bpm: 126,
    scale: 'neonAlley',
    bass: [0, null, 0, 0, 3, null, 4, null, 0, null, 0, 0, 5, 4, 3, 1],
    khlui: [8, null, 7, 5, null, 4, 5, 7, 9, null, 8, 7, 5, null, 3, 0],
    ranat: [5, 8, 9, 7, 5, 8, 10, 8, 6, 8, 9, 7, 5, 4, 3, 1],
    kick: [0, 4, 6, 8, 12, 14],
    snare: [4, 12],
    hat: [0, 2, 3, 4, 6, 8, 10, 11, 12, 14, 15],
    gong: [0]
  },
  stage3: {
    bpm: 122,
    scale: 'darkTemple',
    bass: [0, 0, 4, null, 3, 1, 0, null, 0, 0, 5, null, 4, 3, 1, 0],
    khlui: [5, 6, 8, null, 7, 5, 4, null, 8, 9, 10, null, 8, 7, 5, 3],
    ranat: [0, 3, 5, 7, 8, 7, 5, 3, 1, 4, 6, 8, 9, 8, 6, 4],
    kick: [0, 3, 8, 10, 14],
    snare: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14],
    gong: [0, 8]
  },
  stage4: {
    bpm: 134,
    scale: 'neonAlley',
    bass: [0, 0, 0, 4, 0, 3, 0, 1, 0, 0, 0, 5, 0, 4, 3, 1],
    khlui: [7, null, 9, 8, 7, null, 5, 4, 8, null, 10, 9, 7, 5, 4, 3],
    ranat: [5, 7, 9, 10, 9, 7, 5, 3, 6, 8, 9, 10, 8, 7, 5, 4],
    kick: [0, 2, 4, 6, 8, 10, 12, 14],
    snare: [4, 12],
    hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    gong: [0, 8]
  },
  stage5: {
    bpm: 142,
    scale: 'bloodMoon',
    bass: [0, 0, 1, 0, 3, 0, 4, 1, 0, 0, 1, 0, 5, 4, 3, 1],
    khlui: [9, 8, 7, 5, 6, 5, 4, 3, 10, 9, 8, 6, 7, 5, 4, 1],
    ranat: [5, 7, 8, 10, 9, 8, 7, 5, 6, 8, 9, 10, 8, 7, 5, 4],
    kick: [0, 2, 4, 6, 8, 10, 11, 12, 14, 15],
    snare: [4, 12],
    hat: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    gong: [0, 4, 8, 12]
  },
  end: {
    bpm: 84,
    scale: 'darkTemple',
    bass: [0, null, null, 3, 4, null, null, 0, 0, null, null, 5, 4, null, 3, 0],
    khlui: [5, null, 7, 8, 10, null, 8, 7, 5, null, 7, 8, 9, null, 7, 5],
    ranat: [5, 7, 8, 10, 8, 7, 5, 3, 5, 7, 8, 9, 7, 5, 3, 0],
    kick: [0, 8],
    snare: [4, 12],
    hat: [0, 4, 8, 12],
    gong: [0, 8]
  }
};

export class ThaiMusicSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.reverbNode = null;
    this.musicVolume = 0.65;
    this.sfxVolume = 0.8;
    this.currentTrack = 'menu';
    this.stepIndex = 0;
    this.timerId = null;
    this.isPlaying = false;
    this.combatIntensity = 0.4; // 0..1 adaptive combat energy
  }

  ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 12;
      comp.ratio.value = 5;
      comp.attack.value = 0.004;
      comp.release.value = 0.18;
      comp.connect(this.ctx.destination);
      this.master = comp;

      // Algorithmic Hall Impulse Reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this._createReverbImpulse(1.9, 3.2);
      const revGain = this.ctx.createGain();
      revGain.gain.value = 0.34;
      this.reverbNode.connect(revGain);
      revGain.connect(this.master);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicVolume * this.musicVolume * 0.65;
      this.musicBus.connect(this.master);
      this.musicBus.connect(this.reverbNode);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.sfxVolume * this.sfxVolume * 0.85;
      this.sfxBus.connect(this.master);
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
    if (this.musicBus && this.ctx) {
      const g = this.musicVolume <= 0 ? 0 : this.musicVolume * this.musicVolume * 0.65;
      this.musicBus.gain.setTargetAtTime(g, this.ctx.currentTime, 0.04);
    }
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    if (this.sfxBus && this.ctx) {
      const g = this.sfxVolume <= 0 ? 0 : this.sfxVolume * this.sfxVolume * 0.85;
      this.sfxBus.gain.setTargetAtTime(g, this.ctx.currentTime, 0.04);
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
    if (this.ctx) {
      if (this.timerId) clearInterval(this.timerId);
      if (this.isPlaying) this._scheduleLoop();
    }
  }

  _scheduleLoop() {
    if (this.timerId) clearInterval(this.timerId);
    const cfg = TRACKS[this.currentTrack];
    const stepMs = Math.round((60 / cfg.bpm / 4) * 1000); // crisp 16th-note pulse

    this.timerId = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.musicVolume <= 0.01) return;
      const tr = TRACKS[this.currentTrack];
      const scale = SCALES[tr.scale];
      const idx = this.stepIndex % 16;
      const t = this.ctx.currentTime;

      const bNote = tr.bass[idx];
      if (bNote !== null && bNote !== undefined) {
        this._playDarkBass(scale[bNote] * 0.5, t, (stepMs / 1000) * 1.6);
      }

      const kNote = tr.khlui[idx];
      if (kNote !== null && kNote !== undefined) {
        this._playKhlui(scale[kNote], t, (stepMs / 1000) * 2.5);
      }

      // Adaptive Ranat layer kicks in during combat intensity
      if (this.combatIntensity > 0.25 || this.currentTrack === 'menu') {
        const rNote = tr.ranat[idx];
        if (rNote !== null && rNote !== undefined) {
          this._playRanat(scale[rNote] * 2, t);
        }
      }

      if (tr.kick.includes(idx)) this._playKick(t);
      if (tr.snare.includes(idx)) this._playSnare(t);
      if (tr.hat.includes(idx) && this.combatIntensity > 0.2) this._playHat(t);
      if (tr.gong.includes(idx)) this._playGong(scale[0], t);

      this.stepIndex += 1;
    }, stepMs);
  }

  _playDarkBass(freq, t, dur) {
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, t);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420 + this.combatIntensity * 650, t);
    filter.frequency.exponentialRampToValueAtTime(140, t + dur);
    filter.Q.value = 3.5;

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.24, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t);
    sub.start(t);
    osc.stop(t + dur + 0.04);
    sub.stop(t + dur + 0.04);
  }

  _playKhlui(freq, t, dur) {
    const osc = this.ctx.createOscillator();
    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.96, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.07);

    vib.frequency.value = 5.8;
    vibGain.gain.value = freq * 0.018;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t);
    vib.start(t);
    osc.stop(t + dur + 0.05);
    vib.stop(t + dur + 0.05);
  }

  _playRanat(freq, t) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  _playKick(t) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.16);
    gain.gain.setValueAtTime(0.38, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  _playSnare(t) {
    const bufSize = Math.floor(this.ctx.sampleRate * 0.14);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 1800;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.musicBus);
    src.start(t);
  }

  _playHat(t) {
    const bufSize = Math.floor(this.ctx.sampleRate * 0.04);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 6500;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.055, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.musicBus);
    src.start(t);
  }

  _playGong(baseFreq, t) {
    [1, 1.5, 2.02, 2.74].forEach((p, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13 / (idx + 1), t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 2.6);
      osc.connect(gain);
      gain.connect(this.musicBus);
      osc.start(t);
      osc.stop(t + 2.7);
    });
  }

  // Synthesized high-impact SFX layers routed through Compressor + Reverb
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
      osc.connect(gain);
      gain.connect(this.sfxBus);
      if (this.reverbNode) gain.connect(this.reverbNode);
      osc.start(t);
      osc.stop(t + 3.3);
    });
  }

  playSlash(pan = 0) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    panner.connect(this.sfxBus);

    // Metallic ring + air whoosh
    const osc = ctx.createOscillator();
    const g1 = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(920 + Math.random() * 140, t);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.14);
    g1.gain.setValueAtTime(0.22, t);
    g1.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g1);
    g1.connect(panner);
    osc.start(t);
    osc.stop(t + 0.16);

    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.12), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, t);
    bp.frequency.exponentialRampToValueAtTime(420, t + 0.12);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.32, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    noise.connect(bp);
    bp.connect(g2);
    g2.connect(panner);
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
    osc.frequency.setValueAtTime(1600, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.18);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g);
    g.connect(panner);
    if (this.reverbNode) g.connect(this.reverbNode);
    osc.start(t);
    osc.stop(t + 0.21);
  }

  playDash() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.15);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + 0.18);
  }
}
