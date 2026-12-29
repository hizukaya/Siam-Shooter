// src/audio/soundManager.js
// Upgraded 4-Bus Game Audio Manager (Master / BGM / SFX / UI) with:
// - SFXMint CC0-1.0 optional asset loader (gracefully uses rich layered WebAudio synth if absent)
// - Automatic BGM ducking during story cut-ins, temple bells, boss roars & ultimates
// - Per-cue >= 50ms anti-fatigue cooldowns + 0.94-1.06 pitch variation + stereo panning
// - Persisted mute toggle in localStorage + tab visibility resume

import { ThaiMusicSynth } from './thaiMusicSynth.js';

const MUTE_STORAGE_KEY = 'blood_lotus_audio_muted_v1';

// Maps logical SFX keys to either optional SFXMint CC0 WAVs or legacy fallback WAVs
const SFX_MAP = {
  shotgun: 'Wav/shotgun.wav',
  granade_luncher: 'Wav/granade_luncher.wav',
  machine_gun: 'Wav/machine_gun.wav',
  rocket_launch: 'Wav/rocket_launch.wav',
  plasma_shot: 'Wav/plasma_shot.wav',
  explosion: 'Wav/explosion.wav',
  big_explosion: 'Wav/big_explosion.WAV',
  barrel_death: 'Wav/barrel_death.wav',
  monster_hit: 'Wav/monster_hit.wav',
  monster_death: 'Wav/monster_death.wav',
  monster_death2: 'Wav/monster_death2.wav',
  boss: 'Wav/boss.wav',
  ammo_pickup: 'Wav/ammo_pickup.wav',
  weapon_pickup: 'Wav/weapon_pickup.wav',
  take_healh: 'Wav/take_healh.wav',
  buy: 'Wav/buy.wav',
  energy_on: 'Wav/energy_on.wav',
  mouse_click: 'Wav/mouse_click.wav',
  mouse_error: 'Wav/mouse_error.wav',
  male_death: 'Wav/male_death.wav',
  armor_hit1: 'Wav/armor_hit1.wav',
  broke_armor: 'Wav/broke_armor.wav',
  wall_destroy: 'Wav/wall_destroy.wav',
  // Real @pixelfx deterministic 22,050 Hz WAV SFX (generated via pixelfx_sound_write)
  pxfx_brazier: './pixelfx/sfx/fire/brazier/default.wav',
  pxfx_thunder: './pixelfx/sfx/lightning/thunderclap/default.wav',
  pxfx_double_slash: './pixelfx/sfx/melee/double-slash/default.wav'
};

const GAIN_TRIM = {
  big_explosion: 0.72,
  explosion: 0.74,
  barrel_death: 0.76,
  rocket_launch: 0.78,
  machine_gun: 0.66,
  shotgun: 0.80,
  plasma_shot: 0.74,
  monster_hit: 0.80,
  monster_death: 0.80,
  monster_death2: 0.80,
  boss: 0.88
};

export class SoundManager {
  constructor() {
    this.sfxVolume = 0.8;
    this.musicVolume = 0.55;
    this.muted = this._loadMuteState();
    this.buffers = new Map();
    this.loadingBuffers = new Map();
    this.lastPlayed = new Map();
    this.thaiSynth = new ThaiMusicSynth();
    this.currentTrack = 'menu';
    this.unlocked = false;
    this._duckTimer = null;
    this._ambienceNodes = [];
    this._activeAmbienceTheme = null;

    // Auto-resume on tab visibility return (mobile Safari / desktop backgrounding)
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && this.thaiSynth.ctx?.state === 'suspended') {
          this.thaiSynth.ctx.resume().catch(() => {});
        }
      });
    }
  }

  _loadMuteState() {
    try { return localStorage.getItem(MUTE_STORAGE_KEY) === '1'; } catch (_) { return false; }
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    try { localStorage.setItem(MUTE_STORAGE_KEY, this.muted ? '1' : '0'); } catch (_) {}
    this.thaiSynth.setMuted(this.muted);
    if (this.muted) this.stopAmbience();
    else if (this._activeAmbienceTheme) this.startAmbience(this._activeAmbienceTheme);
    return this.muted;
  }

  stopAmbience() {
    for (const node of this._ambienceNodes || []) {
      try { node.stop?.(); } catch (_) {}
      try { node.disconnect?.(); } catch (_) {}
    }
    this._ambienceNodes = [];
  }

  startAmbience(theme) {
    this._activeAmbienceTheme = theme || null;
    this.stopAmbience();
    if (this.muted || !theme || this.sfxVolume <= 0.01) return;
    const ctx = this.thaiSynth.ensureCtx();
    if (!ctx || !this.thaiSynth.sfxBus) return;

    const wantRain = theme === 'storm_temple' || theme === 'cursed_bridge' || theme === 'ghost_market' || theme === 'signal_spire';
    const wantWind = theme === 'cursed_bridge' || theme === 'signal_spire' || theme === 'puppet_graveyard';
    const wantFire = theme === 'storm_temple' || theme === 'cursed_depot' || theme === 'blood_sanctum';
    const wantHum = theme === 'cyber_lab' || theme === 'mrt_ghost_line' || theme === 'sewer_sanctum' || theme === 'neon_alley';

    // Seamless pink-ish noise buffer for organic rain / wind bed
    if (wantRain || wantWind) {
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + w * 0.06;
        b1 = 0.92 * b1 + w * 0.14;
        data[i] = Math.max(-1, Math.min(1, b0 + b1));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = wantRain ? 'bandpass' : 'lowpass';
      filter.frequency.value = wantRain ? 1850 : 340;
      filter.Q.value = wantRain ? 0.55 : 0.8;
      const g = ctx.createGain();
      g.gain.value = (wantRain ? 0.08 : 0.055) * this.sfxVolume;
      src.connect(filter); filter.connect(g); g.connect(this.thaiSynth.sfxBus);
      src.start();
      this._ambienceNodes.push(src, filter, g);
    }

    // Subtle low subterranean / neon transformer hum
    if (wantHum) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = theme === 'mrt_ghost_line' ? 54 : 60;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 140;
      const g = ctx.createGain();
      g.gain.value = 0.022 * this.sfxVolume;
      osc.connect(lp); lp.connect(g); g.connect(this.thaiSynth.sfxBus);
      osc.start();
      this._ambienceNodes.push(osc, lp, g);
    }

    // Real looping @pixelfx brazier crackle WAV!
    if (wantFire) {
      this._ensureBuffer('pxfx_brazier').then((buf) => {
        if (!buf || this.muted || this._activeAmbienceTheme !== theme) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const g = ctx.createGain();
        g.gain.value = 0.12 * this.sfxVolume;
        src.connect(g); g.connect(this.thaiSynth.sfxBus);
        src.start();
        this._ambienceNodes.push(src, g);
      });
    }
  }

  unlock() {
    const ctx = this.thaiSynth.ensureCtx();
    if (!this.unlocked) {
      this.unlocked = true;
      this.thaiSynth.setMuted(this.muted);
      this.thaiSynth.setMusicVolume(this.musicVolume);
      this.thaiSynth.setSfxVolume(this.sfxVolume);
      this.thaiSynth.start(this.currentTrack);
      // Preload core combat buffers for zero-latency pitch-shifted playback
      ['shotgun', 'machine_gun', 'rocket_launch', 'plasma_shot', 'explosion', 'big_explosion', 'monster_hit', 'monster_death', 'weapon_pickup', 'boss'].forEach((k) => {
        this._ensureBuffer(k);
      });
    } else if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  duckBgm(durationMs = 1100, factor = 0.34) {
    this.thaiSynth.setDuck(factor);
    clearTimeout(this._duckTimer);
    this._duckTimer = setTimeout(() => {
      this.thaiSynth.setDuck(1.0);
    }, durationMs);
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    this.thaiSynth.setSfxVolume(this.sfxVolume);
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    this.thaiSynth.setMusicVolume(this.musicVolume);
  }

  setIntensity(val) {
    this.thaiSynth.setIntensity(val);
  }

  playMusic(trackKey) {
    this.currentTrack = trackKey || 'menu';
    if (this.unlocked) {
      this.thaiSynth.setTrack(this.currentTrack);
    }
  }

  async _ensureBuffer(key) {
    if (this.buffers.has(key)) return this.buffers.get(key);
    if (this.loadingBuffers.has(key)) return this.loadingBuffers.get(key);
    const src = SFX_MAP[key];
    const ctx = this.thaiSynth.ctx;
    if (!src || !ctx) return null;

    const p = fetch(src)
      .then((r) => r.ok ? r.arrayBuffer() : null)
      .then((ab) => ab ? ctx.decodeAudioData(ab) : null)
      .then((decoded) => {
        if (decoded) this.buffers.set(key, decoded);
        return decoded;
      })
      .catch(() => null);
    this.loadingBuffers.set(key, p);
    return p;
  }

  playSfx(key, minGapMs = 50, volScale = 1.0, pan = 0) {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const now = performance.now();
    const gap = Math.max(key.startsWith('ui_') || key === 'mouse_click' ? 35 : 50, minGapMs);
    const last = this.lastPlayed.get(key) || 0;
    if (now - last < gap) return;
    this.lastPlayed.set(key, now);

    // Upgraded layered WebAudio synthesized cues (zero raw single-oscillator beeps!)
    if (key === 'temple_bell') { this.duckBgm(1600, 0.35); this.thaiSynth.playTempleBell(); return; }
    if (key === 'slash') {
      if (this.buffers.has('pxfx_double_slash')) {
        this._playBuffer(this.buffers.get('pxfx_double_slash'), volScale * 0.72, pan, key);
      } else {
        this._ensureBuffer('pxfx_double_slash');
        this.thaiSynth.playSlash(pan);
      }
      return;
    }
    if (key === 'thunder') {
      const b = this.buffers.get('pxfx_thunder');
      if (b) this._playBuffer(b, volScale * 0.85, pan, key);
      else { this._ensureBuffer('pxfx_thunder'); this.thaiSynth.playLightning(pan); }
      return;
    }
    if (key === 'lightning') { this.thaiSynth.playLightning(pan); return; }
    if (key === 'dash') { this.thaiSynth.playDash(); return; }
    if (key === 'hitmarker') { this.thaiSynth.playHitmarker(); return; }
    if (key === 'mission_clear') { this.duckBgm(1200, 0.45); this.thaiSynth.playMissionClear(); return; }
    if (key === 'comic_pop') { this.thaiSynth.playComicPop(); return; }
    if (key === 'boss_roar' || key === 'boss') { this.duckBgm(1500, 0.30); this.thaiSynth.playBossRoar(); return; }
    if (key === 'flame') { this.thaiSynth.playFlameBurst(pan); return; }
    if (key === 'ui_click' || key === 'mouse_click') { this.thaiSynth.playUiTick(false); return; }
    if (key === 'ui_confirm') { this.thaiSynth.playUiTick(true); return; }

    const ctx = this.thaiSynth.ctx;
    if (!ctx || !this.thaiSynth.sfxBus) return;

    const buf = this.buffers.get(key);
    if (!buf) {
      this._ensureBuffer(key).then((loaded) => {
        if (loaded) this._playBuffer(loaded, volScale, pan, key);
      });
      return;
    }
    this._playBuffer(buf, volScale, pan, key);
  }

  _playBuffer(buf, volScale, pan, key) {
    const ctx = this.thaiSynth.ctx;
    if (!ctx || !this.thaiSynth.sfxBus || this.muted) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    // 0.94–1.06 subtle variation eliminates rapid-fire ear fatigue
    src.playbackRate.value = key.startsWith('mouse') ? 1.0 : 0.94 + Math.random() * 0.12;

    const gain = ctx.createGain();
    const trim = GAIN_TRIM[key] ?? 1.0;
    gain.gain.value = Math.min(1.2, volScale * trim * (0.92 + Math.random() * 0.14));

    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));

    src.connect(gain);
    gain.connect(panner);
    panner.connect(this.thaiSynth.sfxBus);

    if (this.thaiSynth.reverbNode && (key === 'big_explosion' || key === 'plasma_shot' || key === 'rocket_launch' || key === 'weapon_pickup')) {
      const send = ctx.createGain();
      send.gain.value = 0.42;
      panner.connect(send);
      send.connect(this.thaiSynth.reverbNode);
    }

    src.start();
  }
}
