import { ThaiMusicSynth } from './thaiMusicSynth.js';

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
  wall_destroy: 'Wav/wall_destroy.wav'
};

const GAIN_TRIM = {
  big_explosion: 0.72,
  explosion: 0.76,
  barrel_death: 0.78,
  rocket_launch: 0.80,
  machine_gun: 0.70,
  shotgun: 0.82,
  plasma_shot: 0.78,
  monster_hit: 0.86,
  monster_death: 0.84,
  monster_death2: 0.84,
  boss: 0.92
};

export class SoundManager {
  constructor() {
    this.sfxVolume = 0.8;
    this.musicVolume = 0.65;
    this.buffers = new Map();
    this.loadingBuffers = new Map();
    this.lastPlayed = new Map();
    this.thaiSynth = new ThaiMusicSynth();
    this.currentTrack = 'menu';
    this.unlocked = false;
  }

  unlock() {
    const ctx = this.thaiSynth.ensureCtx();
    if (!this.unlocked) {
      this.unlocked = true;
      this.thaiSynth.setMusicVolume(this.musicVolume);
      this.thaiSynth.setSfxVolume(this.sfxVolume);
      this.thaiSynth.start(this.currentTrack);
      // Preload core combat WAVs into WebAudio buffers for zero-latency pitch-shifted playback
      ['shotgun', 'machine_gun', 'rocket_launch', 'plasma_shot', 'explosion', 'big_explosion', 'monster_hit', 'monster_death', 'weapon_pickup', 'boss'].forEach((k) => {
        this._ensureBuffer(k);
      });
    } else if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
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
      .then((r) => r.arrayBuffer())
      .then((ab) => ctx.decodeAudioData(ab))
      .then((decoded) => {
        this.buffers.set(key, decoded);
        return decoded;
      })
      .catch(() => null);
    this.loadingBuffers.set(key, p);
    return p;
  }

  playSfx(key, minGapMs = 40, volScale = 1.0, pan = 0) {
    if (this.sfxVolume <= 0.01) return;
    const now = performance.now();
    const last = this.lastPlayed.get(key) || 0;
    if (now - last < minGapMs) return;
    this.lastPlayed.set(key, now);

    if (key === 'temple_bell') {
      this.thaiSynth.playTempleBell();
      return;
    }
    if (key === 'slash') {
      this.thaiSynth.playSlash(pan);
      return;
    }
    if (key === 'lightning') {
      this.thaiSynth.playLightning(pan);
      return;
    }
    if (key === 'dash') {
      this.thaiSynth.playDash();
      return;
    }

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
    if (!ctx || !this.thaiSynth.sfxBus) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    // Slight pitch variation kills "machine gun" ear fatigue
    const pitchVar = key.startsWith('mouse') ? 1.0 : 0.92 + Math.random() * 0.16;
    src.playbackRate.value = pitchVar;

    const gain = ctx.createGain();
    const trim = GAIN_TRIM[key] ?? 1.0;
    gain.gain.value = Math.min(1.4, volScale * trim * (0.9 + Math.random() * 0.15));

    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));

    src.connect(gain);
    gain.connect(panner);
    panner.connect(this.thaiSynth.sfxBus);

    // Send big explosions, plasma, and boss roars to hall reverb too!
    if (this.thaiSynth.reverbNode && (key === 'big_explosion' || key === 'plasma_shot' || key === 'boss' || key === 'rocket_launch')) {
      panner.connect(this.thaiSynth.reverbNode);
    }

    src.start();
  }
}
