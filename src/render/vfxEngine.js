// src/render/vfxEngine.js
// Upgraded VFX Engine combining:
// 1. 15 Deterministic Pixelbolt 2D Pixel-Art VFX Sprite Sheets (crisp NEAREST filtering, zero blurry haze)
// 2. Crisp Procedural Thai Yantra Mandalas & High-Contrast Cel-Shaded Flipbooks
// 3. Full pixel-game-shaders inspired WebGL2 Post-Processing Pipeline:
//    - Up to 4 overlapping aspect-corrected shockwave rings with birth ease-in
//    - Radial Chromatic Aberration (quiet base + decaying event kicks)
//    - Spell Lens Distortion (up to 2 active gravity/orb lenses)
//    - Heat Haze over intense warm fire bursts
//    - Wet-Floor Shimmer for rain, canal, swamp, and sewer stages
//    - Bayer 4x4 Ordered-Dithered Volumetric Drifting Fog
//    - Per-Stage Color Grade, S-Curve, Vignette, 2x2 Grain, Flash/Fade & Bypass Toggle

export const PIXELBOLT_MANIFEST = [
  { key: 'pb_slash_crimson', png: './assets/vfx/pixelbolt/pb_slash_crimson/pb_slash_crimson.png', fw: 80, fh: 64, frames: 9, fps: 22 },
  { key: 'pb_slash_gold', png: './assets/vfx/pixelbolt/pb_slash_gold/pb_slash_gold.png', fw: 80, fh: 64, frames: 9, fps: 22 },
  { key: 'pb_slash_frost', png: './assets/vfx/pixelbolt/pb_slash_frost/pb_slash_frost.png', fw: 80, fh: 64, frames: 9, fps: 22 },
  { key: 'pb_fire_explosion', png: './assets/vfx/pixelbolt/pb_fire_explosion/pb_fire_explosion.png', fw: 96, fh: 96, frames: 12, fps: 24 },
  { key: 'pb_blood_lotus', png: './assets/vfx/pixelbolt/pb_blood_lotus/pb_blood_lotus.png', fw: 96, fh: 96, frames: 12, fps: 24 },
  { key: 'pb_lightning_strike', png: './assets/vfx/pixelbolt/pb_lightning_strike/pb_lightning_strike.png', fw: 96, fh: 104, frames: 12, fps: 26 },
  { key: 'pb_holy_nova', png: './assets/vfx/pixelbolt/pb_holy_nova/pb_holy_nova.png', fw: 64, fh: 64, frames: 10, fps: 22 },
  { key: 'pb_shadow_nova', png: './assets/vfx/pixelbolt/pb_shadow_nova/pb_shadow_nova.png', fw: 64, fh: 64, frames: 10, fps: 22 },
  { key: 'pb_poison_impact', png: './assets/vfx/pixelbolt/pb_poison_impact/pb_poison_impact.png', fw: 64, fh: 64, frames: 8, fps: 20 },
  { key: 'pb_water_impact', png: './assets/vfx/pixelbolt/pb_water_impact/pb_water_impact.png', fw: 64, fh: 64, frames: 8, fps: 20 },
  { key: 'pb_ice_impact', png: './assets/vfx/pixelbolt/pb_ice_impact/pb_ice_impact.png', fw: 64, fh: 64, frames: 8, fps: 20 },
  { key: 'pb_fire_impact', png: './assets/vfx/pixelbolt/pb_fire_impact/pb_fire_impact.png', fw: 64, fh: 64, frames: 8, fps: 20 },
  { key: 'pb_lightning_impact', png: './assets/vfx/pixelbolt/pb_lightning_impact/pb_lightning_impact.png', fw: 64, fh: 64, frames: 8, fps: 20 },
  { key: 'pb_blood_aura', png: './assets/vfx/pixelbolt/pb_blood_aura/pb_blood_aura.png', fw: 64, fh: 64, frames: 10, fps: 18 },
  { key: 'pb_holy_beam', png: './assets/vfx/pixelbolt/pb_holy_beam/pb_holy_beam.png', fw: 64, fh: 64, frames: 8, fps: 20 }
];

// High-Craft Animated Enemy Attack VFX Sprite Sheets (aseprite-ai-artist rules 80 & 81)
export const ENEMY_VFX_MANIFEST = [
  { key: 'enemy_orb_blood',    png: './assets/vfx/enemy/enemy_orb_blood.png',    fw: 112, fh: 88,  frames: 8, fps: 20, loop: true },
  { key: 'enemy_orb_poison',   png: './assets/vfx/enemy/enemy_orb_poison.png',   fw: 112, fh: 88,  frames: 8, fps: 20, loop: true },
  { key: 'enemy_orb_spirit',   png: './assets/vfx/enemy/enemy_orb_spirit.png',   fw: 112, fh: 88,  frames: 8, fps: 20, loop: true },
  { key: 'enemy_cast_sigil',   png: './assets/vfx/enemy/enemy_cast_sigil.png',   fw: 128, fh: 128, frames: 8, fps: 22, loop: false },
  { key: 'enemy_blade_wave',   png: './assets/vfx/enemy/enemy_blade_wave.png',   fw: 128, fh: 112, frames: 8, fps: 22, loop: true },
  { key: 'enemy_seeker_heart', png: './assets/vfx/enemy/enemy_seeker_heart.png', fw: 112, fh: 112, frames: 8, fps: 20, loop: true }
];

// Real @pixelfx 30fps Physics-Simulated Sprite Sheets (exported straight to pixelfx/exports/)
export const PIXELFX_MANIFEST = [
  { key: 'pxfx_double_slash',    png: './pixelfx/exports/double-slash.png',    fw: 164, fh: 108, frames: 25,  fps: 30, loop: false, originX: 44/164,  originY: 92/108 },
  { key: 'pxfx_scythe_reap',     png: './pixelfx/exports/scythe-reap.png',     fw: 184, fh: 116, frames: 64,  fps: 30, loop: false, originX: 84/184,  originY: 98/116 },
  { key: 'pxfx_dark_explosion',  png: './pixelfx/exports/dark-explosion.png',  fw: 280, fh: 248, frames: 115, fps: 30, loop: false, originX: 140/280, originY: 206/248 },
  { key: 'pxfx_plasma_explosion',png: './pixelfx/exports/plasma-explosion.png',fw: 224, fh: 200, frames: 52,  fps: 30, loop: false, originX: 112/224, originY: 100/200 },
  { key: 'pxfx_thunderclap',     png: './pixelfx/exports/thunderclap.png',     fw: 288, fh: 156, frames: 58,  fps: 30, loop: false, originX: 144/288, originY: 124/156 },
  { key: 'pxfx_chain_lightning', png: './pixelfx/exports/chain-lightning.png', fw: 248, fh: 104, frames: 55,  fps: 30, loop: false, originX: 40/248,  originY: 82/104 },
  { key: 'pxfx_fireball',        png: './pixelfx/exports/fireball.png',        fw: 136, fh: 56,  frames: 36,  fps: 30, loop: true,  originX: 112/136, originY: 28/56 },
  { key: 'pxfx_void_orb',        png: './pixelfx/exports/void-orb.png',        fw: 168, fh: 160, frames: 96,  fps: 30, loop: true,  originX: 84/168,  originY: 150/160 },
  { key: 'pxfx_portal',          png: './pixelfx/exports/portal.png',          fw: 152, fh: 116, frames: 72,  fps: 30, loop: true,  originX: 76/152,  originY: 106/116 },
  { key: 'pxfx_necro_skulls',    png: './pixelfx/exports/necro-skulls.png',    fw: 136, fh: 116, frames: 90,  fps: 30, loop: true,  originX: 68/136,  originY: 108/116 },
  // Looping real-world environmental @pixelfx animations
  { key: 'pxfx_brazier',         png: './pixelfx/exports/brazier.png',         fw: 112, fh: 148, frames: 90,  fps: 30, loop: true,  originX: 56/112,  originY: 136/148 },
  { key: 'pxfx_spirit_flame',    png: './pixelfx/exports/spirit-flame.png',    fw: 80,  fh: 124, frames: 90,  fps: 30, loop: true,  originX: 40/80,   originY: 94/124 },
  { key: 'pxfx_candle',          png: './pixelfx/exports/candle.png',          fw: 56,  fh: 76,  frames: 120, fps: 30, loop: true,  originX: 28/56,   originY: 64/76 },
  { key: 'pxfx_ripples',         png: './pixelfx/exports/ripples.png',         fw: 136, fh: 52,  frames: 60,  fps: 30, loop: true,  originX: 68/136,  originY: 30/52 },
  { key: 'pxfx_bubbles',         png: './pixelfx/exports/bubbles.png',         fw: 104, fh: 112, frames: 120, fps: 30, loop: true,  originX: 52/104,  originY: 104/112 },
  { key: 'pxfx_spark_arc',       png: './pixelfx/exports/spark-arc.png',       fw: 124, fh: 120, frames: 60,  fps: 30, loop: true,  originX: 62/124,  originY: 108/120 }
];

// Per-stage shader color-grading & atmosphere presets (crisp low baseAb so signs & minimap stay razor sharp!)
export const STAGE_SHADER_PRESETS = {
  storm_temple:    { tint: [0.96, 1.00, 1.08], fog: [0.38, 0.50, 0.78], fogA: 0.14, wet: 0.24, heat: 0.30, vig: 0.30, desat: 0.10, baseAb: 0.0005 },
  neon_alley:      { tint: [1.05, 0.96, 1.08], fog: [0.72, 0.28, 0.68], fogA: 0.12, wet: 0.22, heat: 0.40, vig: 0.32, desat: 0.06, baseAb: 0.0008 },
  cursed_depot:    { tint: [1.08, 0.97, 0.90], fog: [0.68, 0.36, 0.18], fogA: 0.14, wet: 0.16, heat: 0.80, vig: 0.34, desat: 0.10, baseAb: 0.0006 },
  ghost_market:    { tint: [0.92, 1.03, 1.08], fog: [0.22, 0.56, 0.72], fogA: 0.18, wet: 0.38, heat: 0.20, vig: 0.33, desat: 0.12, baseAb: 0.0005 },
  blood_swamp:     { tint: [1.07, 0.93, 0.98], fog: [0.62, 0.20, 0.42], fogA: 0.20, wet: 0.30, heat: 0.45, vig: 0.36, desat: 0.12, baseAb: 0.0007 },
  cyber_lab:       { tint: [0.92, 1.04, 1.10], fog: [0.20, 0.65, 0.85], fogA: 0.10, wet: 0.06, heat: 0.25, vig: 0.28, desat: 0.08, baseAb: 0.0008 },
  cursed_bridge:   { tint: [0.95, 0.99, 1.07], fog: [0.40, 0.52, 0.72], fogA: 0.16, wet: 0.24, heat: 0.35, vig: 0.32, desat: 0.12, baseAb: 0.0006 },
  mrt_ghost_line:  { tint: [0.92, 1.01, 1.05], fog: [0.35, 0.55, 0.58], fogA: 0.16, wet: 0.18, heat: 0.25, vig: 0.38, desat: 0.16, baseAb: 0.0009 },
  puppet_graveyard:{ tint: [1.04, 0.95, 1.05], fog: [0.58, 0.42, 0.72], fogA: 0.20, wet: 0.10, heat: 0.30, vig: 0.38, desat: 0.16, baseAb: 0.0006 },
  signal_spire:    { tint: [0.94, 1.02, 1.10], fog: [0.28, 0.58, 0.92], fogA: 0.14, wet: 0.20, heat: 0.40, vig: 0.32, desat: 0.08, baseAb: 0.0009 },
  sewer_sanctum:   { tint: [0.95, 1.04, 0.94], fog: [0.28, 0.68, 0.36], fogA: 0.18, wet: 0.40, heat: 0.35, vig: 0.38, desat: 0.14, baseAb: 0.0006 },
  blood_sanctum:   { tint: [1.10, 0.90, 0.96], fog: [0.78, 0.16, 0.32], fogA: 0.20, wet: 0.22, heat: 0.75, vig: 0.40, desat: 0.10, baseAb: 0.0009 }
};

const SHOCKWAVE_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uMainSampler;
uniform vec2 uResolution;
uniform float uTime;
uniform vec4 uWave0;
uniform vec4 uWave1;
uniform vec4 uWave2;
uniform vec4 uWave3;
uniform vec4 uLens0;
uniform float uChromatic;
uniform float uEclipse;
uniform float uFlash;
uniform float uFogA;
uniform vec3 uFogC;
uniform vec3 uTint;
uniform float uWetA;
uniform float uHeatA;
uniform float uVig;
uniform float uDesat;
uniform float uGrain;
uniform float uBypass;
uniform float uRingW;
varying vec2 outTexCoord;

float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hsh(i), hsh(i + vec2(1.0, 0.0)), f.x),
    mix(hsh(i + vec2(0.0, 1.0)), hsh(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  return vn(p) * 0.55 + vn(p * 2.05 + 7.3) * 0.3 + vn(p * 4.1 + 13.7) * 0.15;
}
float bayer4(vec2 cell) {
  float x = mod(cell.x, 4.0);
  float y = mod(cell.y, 4.0);
  float idx = y * 4.0 + x;
  if (idx < 0.5) return 0.5/16.0;
  if (idx < 1.5) return 8.5/16.0;
  if (idx < 2.5) return 2.5/16.0;
  if (idx < 3.5) return 10.5/16.0;
  if (idx < 4.5) return 12.5/16.0;
  if (idx < 5.5) return 4.5/16.0;
  if (idx < 6.5) return 14.5/16.0;
  if (idx < 7.5) return 6.5/16.0;
  if (idx < 8.5) return 3.5/16.0;
  if (idx < 9.5) return 11.5/16.0;
  if (idx < 10.5) return 1.5/16.0;
  if (idx < 11.5) return 9.5/16.0;
  if (idx < 12.5) return 15.5/16.0;
  if (idx < 13.5) return 7.5/16.0;
  if (idx < 14.5) return 13.5/16.0;
  return 5.5/16.0;
}

vec2 waveOffset(vec2 uv, vec4 wv, vec2 aspect, float ringW, out float ringMask) {
  ringMask = 0.0;
  if (wv.w <= 0.0005 || wv.z <= 0.0001) return vec2(0.0);
  vec2 delta = (uv - wv.xy) * aspect;
  float dist = length(delta);
  float easeIn = min(1.0, wv.z / 0.08);
  float band = max(0.035, ringW);
  float diff = (dist - wv.z) / band;
  float g = exp(-diff * diff) * wv.w * easeIn;
  if (g <= 0.0008) return vec2(0.0);
  vec2 dir = delta / (dist + 0.0001);
  ringMask = g;
  return (dir / aspect) * g * 0.038;
}

void main() {
  vec2 uv = outTexCoord;
  if (uBypass > 0.5) {
    gl_FragColor = texture2D(uMainSampler, uv);
    return;
  }

  vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
  float m0 = 0.0, m1 = 0.0, m2 = 0.0, m3 = 0.0;
  vec2 u = uv;
  u += waveOffset(uv, uWave0, aspect, uRingW, m0);
  u += waveOffset(uv, uWave1, aspect, uRingW, m1);
  u += waveOffset(uv, uWave2, aspect, uRingW, m2);
  u += waveOffset(uv, uWave3, aspect, uRingW, m3);
  float ringE = m0 + m1 + m2 + m3;

  // Optional spell lens distortion (gravity pull + shimmer)
  if (uLens0.w > 0.001 && uLens0.z > 0.001) {
    vec2 le = (uv - uLens0.xy) * aspect;
    float q = length(le) / uLens0.z;
    float k = exp(-q * q * 2.2);
    u -= (le / aspect) * k * uLens0.w * (1.0 + 0.3 * sin(uTime * 20.0 - q * 8.0));
    ringE += k * uLens0.w * 0.08;
  }

  // Wet-floor shimmer along lower 28% of screen on rain/canal/swamp stages
  if (uWetA > 0.01 && uv.y < 0.28) {
    float dp = (0.28 - uv.y) / 0.28;
    u.x += (sin(uv.y * 280.0 + uTime * 3.1) + sin(uv.y * 115.0 - uTime * 1.6)) * 0.0009 * uWetA * dp;
  }

  // Heat haze shimmer on strongly warm/red-orange pixels
  vec3 rawTap = texture2D(uMainSampler, clamp(u, vec2(0.001), vec2(0.999))).rgb;
  if (uHeatA > 0.01) {
    float warm = clamp((rawTap.r - max(rawTap.g * 1.32, rawTap.b * 2.0) - 0.14) * 3.5, 0.0, 1.0) * uHeatA;
    if (warm > 0.01) {
      u += vec2(sin(uv.y * 140.0 + uTime * 7.2), cos(uv.x * 92.0 + uTime * 5.1)) * 0.0012 * warm;
    }
  }

  vec2 sampleUv = clamp(u, vec2(0.001), vec2(0.999));

  // Radial chromatic aberration (base + event kicks + shockwave crest fringe)
  float chrom = uChromatic + ringE * 0.012;
  vec4 col;
  if (chrom > 0.0004) {
    vec2 off = (u - vec2(0.5)) * chrom * 2.1;
    float r = texture2D(uMainSampler, clamp(sampleUv + off, vec2(0.001), vec2(0.999))).r;
    float g = texture2D(uMainSampler, sampleUv).g;
    float b = texture2D(uMainSampler, clamp(sampleUv - off, vec2(0.001), vec2(0.999))).b;
    float a = texture2D(uMainSampler, sampleUv).a;
    col = vec4(r, g, b, a);
  } else {
    col = texture2D(uMainSampler, sampleUv);
  }

  // Subtle golden shockwave crest sheen
  col.rgb += vec3(1.0, 0.86, 0.56) * clamp(ringE * 0.28, 0.0, 0.30);

  // Bayer 4x4 ordered-dithered pixel-grid volumetric fog
  if (uFogA > 0.005) {
    vec2 fogGrid = vec2(320.0, 180.0);
    vec2 cell = floor(sampleUv * fogGrid);
    vec2 q = cell / fogGrid;
    float n1 = fbm(vec2(q.x * 3.8 + uTime * 0.025, q.y * 2.4 + uTime * 0.011));
    float n2 = fbm(vec2(q.x * 5.5 - uTime * 0.032, q.y * 3.2 - uTime * 0.017) + 29.0);
    float edgeBand = 1.0 - smoothstep(0.0, 0.72, abs(q.y - 0.14));
    float d = smoothstep(0.42, 0.78, n1) * (0.4 + 0.6 * edgeBand) + smoothstep(0.48, 0.82, n2) * 0.35;
    d = floor(d * 10.0 + bayer4(cell)) / 10.0;
    float lumBase = dot(col.rgb, vec3(0.3, 0.59, 0.11));
    col.rgb += uFogC * d * uFogA * (0.28 + lumBase * 0.9);
  }

  // Eclipse crimson-violet vignette during ultimates / Stage 12
  if (uEclipse > 0.001) {
    float edgeDist = length((uv - vec2(0.5)) * aspect);
    float evig = smoothstep(0.28, 0.92, edgeDist);
    col.rgb = mix(col.rgb, col.rgb * vec3(1.26, 0.56, 0.72), evig * uEclipse * 0.78);
  }

  // Grade: cool desaturation, per-stage tint, gentle contrast s-curve
  float lum = dot(col.rgb, vec3(0.3, 0.59, 0.11));
  col.rgb = mix(col.rgb, vec3(lum) * vec3(0.84, 0.90, 1.06), uDesat);
  col.rgb = clamp(col.rgb * uTint, 0.0, 1.0);
  col.rgb = mix(col.rgb, col.rgb * col.rgb * (3.0 - 2.0 * col.rgb), 0.18);

  // Subtle screen-edge vignette (on undisplaced uv)
  float v = smoothstep(1.30, 0.34, length((uv - vec2(0.5)) * vec2(1.22, 1.0)) * 1.52);
  col.rgb *= mix(1.0, v, uVig);

  // Crisp 2x2 film grain
  if (uGrain > 0.01) {
    vec2 gCell = floor(uv * uResolution * 0.5);
    col.rgb += (hsh(gCell + fract(uTime * 7.31) * 91.0) - 0.5) * 0.022 * uGrain;
  }

  // Event flash
  col.rgb = clamp(col.rgb + vec3(0.95, 0.90, 1.0) * uFlash, 0.0, 1.0);
  gl_FragColor = col;
}
`;

let shockwavePipelineClass = null;

export function getShockwavePipelineClass() {
  if (shockwavePipelineClass || typeof Phaser === 'undefined' || !Phaser.Renderer?.WebGL?.Pipelines?.PostFXPipeline) {
    return shockwavePipelineClass;
  }
  shockwavePipelineClass = class OccultShockwavePipeline extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
    constructor(game) {
      super({ game, name: 'OccultShockwavePipeline', fragShader: SHOCKWAVE_FRAG });
      this.waves = [[0.5, 0.5, 0, 0], [0.5, 0.5, 0, 0], [0.5, 0.5, 0, 0], [0.5, 0.5, 0, 0]];
      this.lens0 = [0.5, 0.5, 0, 0];
      this.chromatic = 0.003;
      this.eclipse = 0;
      this.flash = 0;
      this.time = 0;
      this.fogA = 0.16;
      this.fogC = [0.4, 0.5, 0.78];
      this.tint = [1, 1, 1];
      this.wetA = 0.2;
      this.heatA = 0.4;
      this.vig = 0.32;
      this.desat = 0.12;
      this.grain = 0.8;
      this.bypass = 0;
      this.ringW = 0.065;
    }

    onPreRender() {
      const w = this.renderer?.width || 1280;
      const h = this.renderer?.height || 720;
      this.set2f('uResolution', w, h);
      this.set1f('uTime', this.time);
      this.set4f('uWave0', this.waves[0][0], this.waves[0][1], this.waves[0][2], this.waves[0][3]);
      this.set4f('uWave1', this.waves[1][0], this.waves[1][1], this.waves[1][2], this.waves[1][3]);
      this.set4f('uWave2', this.waves[2][0], this.waves[2][1], this.waves[2][2], this.waves[2][3]);
      this.set4f('uWave3', this.waves[3][0], this.waves[3][1], this.waves[3][2], this.waves[3][3]);
      this.set4f('uLens0', this.lens0[0], this.lens0[1], this.lens0[2], this.lens0[3]);
      this.set1f('uChromatic', this.chromatic);
      this.set1f('uEclipse', this.eclipse);
      this.set1f('uFlash', this.flash);
      this.set1f('uFogA', this.fogA);
      this.set3f('uFogC', this.fogC[0], this.fogC[1], this.fogC[2]);
      this.set3f('uTint', this.tint[0], this.tint[1], this.tint[2]);
      this.set1f('uWetA', this.wetA);
      this.set1f('uHeatA', this.heatA);
      this.set1f('uVig', this.vig);
      this.set1f('uDesat', this.desat);
      this.set1f('uGrain', this.grain);
      this.set1f('uBypass', this.bypass);
      this.set1f('uRingW', this.ringW);
    }
  };
  return shockwavePipelineClass;
}

function createCrispTexture(scene, key, w, h, drawFn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.clearRect(0, 0, w, h);
  drawFn(ctx, w, h);
  tex.refresh();
}

function createFlipbookSheet(scene, key, fw, fh, frameCount, fps, animKey, drawFrameFn) {
  if (scene.textures.exists(key)) return;
  const rawKey = `${key}_raw`;
  const canvasTex = scene.textures.createCanvas(rawKey, fw * frameCount, fh);
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, fw * frameCount, fh);

  for (let i = 0; i < frameCount; i++) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(i * fw, 0, fw, fh);
    ctx.clip();
    ctx.translate(i * fw + fw / 2, fh / 2);
    drawFrameFn(ctx, i, frameCount, fw, fh);
    ctx.restore();
  }

  canvasTex.refresh();
  scene.textures.addSpriteSheet(key, canvasTex.getSourceImage(), { frameWidth: fw, frameHeight: fh });
  if (animKey && !scene.anims.exists(animKey)) {
    scene.anims.create({
      key: animKey,
      frames: scene.anims.generateFrameNumbers(key, { start: 0, end: frameCount - 1 }),
      frameRate: fps,
      repeat: 0
    });
  }
}

export function registerPixelboltAnimations(scene) {
  for (const item of PIXELBOLT_MANIFEST) {
    if (!scene.textures.exists(item.key)) continue;
    // Enforce crisp pixel-art Nearest filtering (zero blurry smoothing!)
    try {
      scene.textures.get(item.key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    } catch (_) {}
    const animKey = `${item.key}_anim`;
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(item.key, { start: 0, end: item.frames - 1 }),
        frameRate: item.fps,
        repeat: 0
      });
    }
  }
  for (const item of ENEMY_VFX_MANIFEST) {
    if (!scene.textures.exists(item.key)) continue;
    const animKey = `${item.key}_anim`;
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(item.key, { start: 0, end: item.frames - 1 }),
        frameRate: item.fps,
        repeat: item.loop ? -1 : 0
      });
    }
  }
  for (const item of PIXELFX_MANIFEST) {
    if (!scene.textures.exists(item.key)) continue;
    try { scene.textures.get(item.key).setFilter(Phaser.Textures.FilterMode.NEAREST); } catch (_) {}
    const animKey = `${item.key}_anim`;
    if (!scene.anims.exists(animKey)) {
      scene.anims.create({
        key: animKey,
        frames: scene.anims.generateFrameNumbers(item.key, { start: 0, end: item.frames - 1 }),
        frameRate: item.fps,
        repeat: item.loop ? -1 : 0
      });
    }
  }
}

export function buildEffekseerVfxAtlases(scene) {
  registerPixelboltAnimations(scene);

  // Crisp 360x360 Thai Sacred Yantra Mandala
  createCrispTexture(scene, 'yantra_mandala_crisp', 360, 360, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2;
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, 0, 156, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, 134, 0, Math.PI * 2); ctx.stroke();

    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.save(); ctx.rotate(a);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.55)';
      ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
      ctx.beginPath(); ctx.moveTo(136, 0); ctx.lineTo(i % 3 === 0 ? 154 : 146, 0); ctx.stroke();
      ctx.restore();
    }
    for (let s = 0; s < 2; s++) {
      ctx.save(); ctx.rotate((s * Math.PI) / 4);
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 2.6;
      ctx.strokeRect(-92, -92, 184, 184);
      ctx.restore();
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      ctx.save(); ctx.rotate(a);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(42, 0);
      ctx.quadraticCurveTo(86, -18, 128, 0);
      ctx.quadraticCurveTo(86, 18, 42, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
  });

  // Crisp 4-point anime hit cross
  createCrispTexture(scene, 'fx_hit_cross', 120, 120, (ctx, w, h) => {
    ctx.translate(w / 2, h / 2);
    for (let arm = 0; arm < 2; arm++) {
      ctx.save();
      ctx.rotate((arm * Math.PI) / 2);
      const len = arm === 0 ? 54 : 38;
      ctx.fillStyle = '#090306';
      ctx.beginPath(); ctx.moveTo(-len - 4, 0); ctx.lineTo(0, -7); ctx.lineTo(len + 4, 0); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-len, 0); ctx.lineTo(0, -4.2); ctx.lineTo(len, 0); ctx.lineTo(0, 4.2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, 'rgba(250,204,21,0.65)'); g.addColorStop(1, 'rgba(250,204,21,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
  });

  // Fallback high-contrast cel-shaded flipbooks (paired underneath Pixelbolt sheets for massive ultimates)
  createFlipbookSheet(scene, 'fx_divine_slam', 360, 360, 12, 28, 'anime_divine_slam', (ctx, i, n) => {
    const p = i / (n - 1);
    const expand = 1 - Math.pow(1 - p, 2.2);
    const fade = Math.max(0, 1 - p * 0.92);
    const r = 40 + expand * 130;
    ctx.globalAlpha = fade * 0.72;
    ctx.strokeStyle = '#14050a'; ctx.lineWidth = Math.max(2, 11 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = fade * 0.94;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, 5 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(1.2, 3.8 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + p * 0.25;
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(r * 0.42, 0); ctx.lineTo(r * 0.74, -5 * (1 - p * 0.45)); ctx.lineTo(r * 1.05, 0); ctx.lineTo(r * 0.74, 5 * (1 - p * 0.45));
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  });
}

// ============================================================================
// Runtime Multi-Layer VFX Director (Pixelbolt + Yantra + WebGL2 Post-Chain)
// ============================================================================

export class VfxDirector {
  constructor(scene) {
    this.scene = scene;
    this.pipeline = null;
    this.activeWaves = [];
    this.activeLens = null;
    this.chromatic = 0;
    this.baseChromatic = 0.003;
    this.eclipse = 0;
    this.flash = 0;
    this.time = 0;
    this.scorchPool = [];
    this.bypass = false;
    this._setupPipeline();
    this.applyStagePreset(scene.stage?.theme || 'storm_temple');
  }

  _setupPipeline() {
    const s = this.scene;
    try {
      if (s.game.renderer.type !== Phaser.WEBGL || !s.renderer?.pipelines) return;
      const Cls = getShockwavePipelineClass();
      if (!Cls) return;
      if (!s.renderer.pipelines.has('OccultShockwavePipeline')) {
        s.renderer.pipelines.addPostPipeline('OccultShockwavePipeline', Cls);
      }
      s.cameras.main.setPostPipeline('OccultShockwavePipeline');
      const list = s.cameras.main.getPostPipeline('OccultShockwavePipeline');
      this.pipeline = Array.isArray(list) ? list[0] : list;
    } catch (_) {
      this.pipeline = null;
    }
  }

  applyStagePreset(theme) {
    const preset = STAGE_SHADER_PRESETS[theme] || STAGE_SHADER_PRESETS.storm_temple;
    this.baseChromatic = preset.baseAb;
    if (!this.pipeline) return;
    this.pipeline.tint = preset.tint;
    this.pipeline.fogC = preset.fog;
    this.pipeline.fogA = preset.fogA;
    this.pipeline.wetA = preset.wet;
    this.pipeline.heatA = preset.heat;
    this.pipeline.vig = preset.vig;
    this.pipeline.desat = preset.desat;
  }

  setBypass(enabled) {
    this.bypass = Boolean(enabled);
    if (this.pipeline) this.pipeline.bypass = this.bypass ? 1 : 0;
  }

  _playPixelbolt(key, x, y, size, opts = {}) {
    const s = this.scene;
    const animKey = `${key}_anim`;
    if (!s.textures.exists(key) || !s.anims.exists(animKey)) return null;
    const sp = s.add.sprite(x, y, key)
      .setDepth(opts.depth ?? 46)
      .setRotation(opts.rotation ?? 0)
      .setDisplaySize(size, opts.height ?? size)
      .setAlpha(opts.alpha ?? 1);
    if (opts.tint != null) sp.setTint(opts.tint);
    if (opts.additive) sp.setBlendMode(Phaser.BlendModes.ADD);
    if (opts.flipX) sp.setFlipX(true);
    sp.play(animKey);
    sp.once('animationcomplete', () => sp.destroy());
    return sp;
  }

  _playPixelFx(key, x, y, scale = 1.6, opts = {}) {
    const s = this.scene;
    const meta = PIXELFX_MANIFEST.find((m) => m.key === key);
    const animKey = `${key}_anim`;
    if (!meta || !s.textures.exists(key) || !s.anims.exists(animKey)) return null;
    const sp = s.add.sprite(x, y, key)
      .setOrigin(meta.originX, meta.originY)
      .setDepth(opts.depth ?? 47)
      .setRotation(opts.rotation ?? 0)
      .setScale(scale)
      .setAlpha(opts.alpha ?? 1);
    if (opts.tint != null) sp.setTint(opts.tint);
    if (opts.additive) sp.setBlendMode(Phaser.BlendModes.ADD);
    if (opts.flipX) sp.setFlipX(true);
    sp.play(animKey);
    if (!meta.loop && !opts.keepAlive) sp.once('animationcomplete', () => sp.destroy());
    return sp;
  }

  triggerShockwave(worldX, worldY, strength = 0.65, maxRadius = 0.55, duration = 0.45, chromatic = 0.012, eclipse = 0) {
    if (!this.pipeline) return;
    const reduce = Boolean(this.scene.run?.reduceFlash);
    const scale = reduce ? 0.35 : 1.0;
    const cam = this.scene.cameras.main;
    const u = Phaser.Math.Clamp((worldX - cam.scrollX) / Math.max(1, cam.width), 0.02, 0.98);
    const v = Phaser.Math.Clamp(1.0 - (worldY - cam.scrollY) / Math.max(1, cam.height), 0.02, 0.98);

    this.activeWaves.push({ u, v, radius: 0.015, maxRadius, strength: strength * scale, currStrength: strength * scale, life: 0, duration });
    if (this.activeWaves.length > 4) this.activeWaves.shift();
    // Normalize legacy callers passing chromatic in 0..1 down to crisp pixel-game-shaders UV scale (capped so text stays crisp!)
    const cAmt = chromatic > 0.08 ? chromatic * 0.018 : chromatic;
    this.chromatic = Math.max(this.chromatic, Math.min(0.0065, cAmt * scale));
    this.eclipse = Math.max(this.eclipse, eclipse * scale);
  }

  triggerLens(worldX, worldY, radius = 0.14, strength = 0.28, duration = 0.35) {
    if (!this.pipeline || this.scene.run?.reduceFlash) return;
    const cam = this.scene.cameras.main;
    const u = Phaser.Math.Clamp((worldX - cam.scrollX) / Math.max(1, cam.width), 0.05, 0.95);
    const v = Phaser.Math.Clamp(1.0 - (worldY - cam.scrollY) / Math.max(1, cam.height), 0.05, 0.95);
    this.activeLens = { u, v, radius, strength, life: 0, duration };
  }

  triggerFlash(amount = 0.12) {
    const scale = this.scene.run?.reduceFlash ? 0.25 : 1.0;
    this.flash = Math.max(this.flash, Math.min(0.32, amount * scale));
  }

  update(dt) {
    if (!this.pipeline) return;
    this.time += dt;

    for (let i = this.activeWaves.length - 1; i >= 0; i--) {
      const w = this.activeWaves[i];
      w.life += dt;
      const t = Phaser.Math.Clamp(w.life / w.duration, 0, 1);
      w.radius = 0.015 + (1 - Math.pow(1 - t, 2.0)) * w.maxRadius;
      w.currStrength = w.strength * Math.exp(-3.1 * w.life);
      if (t >= 1 || w.currStrength < 0.0005) this.activeWaves.splice(i, 1);
    }

    if (this.activeLens) {
      this.activeLens.life += dt;
      const lt = this.activeLens.life / this.activeLens.duration;
      if (lt >= 1) this.activeLens = null;
      else {
        const env = lt < 0.25 ? lt / 0.25 : 1 - (lt - 0.25) / 0.75;
        this.pipeline.lens0 = [this.activeLens.u, this.activeLens.v, this.activeLens.radius, this.activeLens.strength * env];
      }
    } else {
      this.pipeline.lens0 = [0.5, 0.5, 0, 0];
    }

    // Exponential decay per pixel-game-shaders rules
    this.chromatic *= Math.exp(-6.0 * dt);
    this.flash *= Math.exp(-7.5 * dt);
    this.eclipse = Math.max(0, this.eclipse - dt * 0.9);

    for (let i = 0; i < 4; i++) {
      const w = this.activeWaves[i];
      this.pipeline.waves[i] = w ? [w.u, w.v, w.radius, w.currStrength] : [0.5, 0.5, 0, 0];
    }
    this.pipeline.time = this.time;
    this.pipeline.chromatic = this.baseChromatic + this.chromatic;
    this.pipeline.eclipse = this.eclipse;
    this.pipeline.flash = this.flash;
  }

  setWaveEscalation(progress = 0) {
    if (!this.pipeline) return;
    const p = Phaser.Math.Clamp(progress, 0, 1);
    const preset = STAGE_SHADER_PRESETS[this.scene.stage?.theme] || STAGE_SHADER_PRESETS.storm_temple;
    // Gradually pull atmosphere warmer/redder & thicken fog as boss nears!
    this.pipeline.tint = [
      preset.tint[0] + p * 0.09,
      preset.tint[1] - p * 0.06,
      preset.tint[2] - p * 0.08
    ];
    this.pipeline.fogA = preset.fogA + p * 0.12;
    this.pipeline.vig = Math.min(0.56, preset.vig + p * 0.14);
  }

  spawnGroundDecal(x, y, size = 80, tint = 0x0c0609, alpha = 0.28) {
    const s = this.scene;
    if (this.scorchPool.length >= 34) {
      const old = this.scorchPool.shift();
      old?.destroy();
    }
    const sc = s.add.circle(x, y, size * 0.42, tint, alpha)
      .setDepth(1.4).setStrokeStyle(2, 0xf43f5e, alpha * 0.35);
    this.scorchPool.push(sc);
    s.tweens.add({
      targets: sc, alpha: 0, delay: 3200, duration: 2400,
      onComplete: () => {
        const idx = this.scorchPool.indexOf(sc);
        if (idx !== -1) this.scorchPool.splice(idx, 1);
        sc.destroy();
      }
    });
  }

  spawnElementalImpact(element, x, y, size = 112) {
    const map = {
      fire: 'pb_fire_impact',
      explosive: 'pb_fire_impact',
      poison: 'pb_poison_impact',
      water: 'pb_water_impact',
      ice: 'pb_ice_impact',
      lightning: 'pb_lightning_impact',
      holy: 'pb_holy_nova',
      light: 'pb_holy_nova',
      spirit: 'pb_shadow_nova'
    };
    const key = map[element] || 'pb_fire_impact';
    this._playPixelbolt(key, x, y, size, { depth: 50, additive: element !== 'poison' });
  }

  spawnHitSpark(x, y, angle = 0, isCrit = false, color = 0xfde047) {
    const s = this.scene;
    if (isCrit) {
      this._playPixelbolt('pb_holy_nova', x, y, 96, { depth: 53, additive: true });
      this.chromatic = Math.max(this.chromatic, 0.011);
      this.triggerFlash(0.06);
      const ring = s.add.circle(x, y, 12, 0xfde047, 0).setDepth(51).setStrokeStyle(3, 0xffffff, 0.9);
      s.tweens.add({ targets: ring, radius: 54, alpha: 0, duration: 190, onComplete: () => ring.destroy() });
    }
    if (s.textures.exists('fx_hit_cross')) {
      const cross = s.add.image(x, y, 'fx_hit_cross')
        .setDepth(52).setTint(isCrit ? 0xfacc15 : color)
        .setRotation(angle + (Math.random() - 0.5) * 0.5)
        .setDisplaySize(isCrit ? 92 : 48, isCrit ? 92 : 48);
      s.tweens.add({
        targets: cross, scaleX: '*=1.4', scaleY: '*=0.4', alpha: 0, duration: isCrit ? 180 : 110, ease: 'Quad.easeOut',
        onComplete: () => cross.destroy()
      });
    }
  }

  spawnDashAfterimage(player, fever = false) {
    const s = this.scene;
    const tint = fever ? 0xf43f5e : 0x38bdf8;
    const seal = s.add.image(player.x, player.y + 8, 'yantra_mandala_crisp')
      .setDepth(player.depth - 0.3).setBlendMode(Phaser.BlendModes.ADD)
      .setTint(tint).setDisplaySize(54, 28).setAlpha(0.75);
    s.tweens.add({
      targets: seal, displayWidth: 132, displayHeight: 68, angle: 90, alpha: 0, duration: 240, ease: 'Cubic.easeOut',
      onComplete: () => seal.destroy()
    });
    this._playPixelbolt(fever ? 'pb_blood_aura' : 'pb_water_impact', player.x, player.y, 96, { depth: player.depth - 0.1, additive: true, alpha: 0.72 });

    for (let i = 0; i < 5; i++) {
      s.time.delayedCall(i * 32, () => {
        if (!player?.active) return;
        const ghost = s.add.image(player.x, player.y, player.texture.key, player.frame.name)
          .setDepth(player.depth - 0.25).setDisplaySize(84, 84).setFlipX(player.flipX)
          .setTint(i % 2 === 0 ? tint : 0xfacc15).setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(0.62 - i * 0.08);
        s.tweens.add({
          targets: ghost, alpha: 0, scaleX: ghost.scaleX * 1.12, scaleY: ghost.scaleY * 1.12, duration: 240,
          onComplete: () => ghost.destroy()
        });
      });
    }
  }

  spawnFanSlash(x, y, aimAngle, color = 0xfacc15) {
    const s = this.scene;
    const sx = x + Math.cos(aimAngle) * 74;
    const sy = y + Math.sin(aimAngle) * 74;

    const seal = s.add.image(x + Math.cos(aimAngle) * 44, y + Math.sin(aimAngle) * 44, 'yantra_mandala_crisp')
      .setDepth(41).setBlendMode(Phaser.BlendModes.ADD).setTint(color).setDisplaySize(100, 100).setAlpha(0.76);
    s.tweens.add({
      targets: seal, angle: 110, displayWidth: 156, displayHeight: 156, alpha: 0, duration: 230, ease: 'Cubic.easeOut',
      onComplete: () => seal.destroy()
    });

    // Real 30fps @pixelfx scythe-reap sweep layered over Pixelbolt accent!
    const pxPlayed = this._playPixelFx('pxfx_scythe_reap', x, y, 1.45, { depth: 45, rotation: aimAngle, tint: color === 0xfacc15 ? 0xfde047 : color });
    if (!pxPlayed) {
      const pbKey = color === 0xf43f5e ? 'pb_slash_crimson' : color === 0x38bdf8 ? 'pb_slash_frost' : 'pb_slash_gold';
      this._playPixelbolt(pbKey, sx, sy, 224, { height: 180, depth: 44, rotation: aimAngle });
    }
    this.chromatic = Math.max(this.chromatic, 0.006);
    s.sparkEmitter?.explode(8, sx, sy);
  }

  spawnKnifeSlash(x, y, aimAngle) {
    const sx = x + Math.cos(aimAngle) * 56;
    const sy = y + Math.sin(aimAngle) * 56;
    const pxPlayed = this._playPixelFx('pxfx_double_slash', sx, sy, 1.35, { depth: 45, rotation: aimAngle });
    if (!pxPlayed) {
      this._playPixelbolt('pb_slash_frost', sx, sy, 184, { height: 148, depth: 44, rotation: aimAngle });
    }
  }

  spawnMuzzleBlast(px, py, angle, color, isHeavy = false) {
    const s = this.scene;
    const len = isHeavy ? 64 : 42;
    const g = s.add.graphics().setDepth(43).setBlendMode(Phaser.BlendModes.ADD);
    g.fillStyle(color, 0.72);
    g.fillTriangle(
      px, py,
      px + Math.cos(angle + 0.32) * len, py + Math.sin(angle + 0.32) * len,
      px + Math.cos(angle - 0.32) * len, py + Math.sin(angle - 0.32) * len
    );
    g.fillStyle(0xffffff, 0.95);
    g.fillEllipse(px + Math.cos(angle) * 14, py + Math.sin(angle) * 14, isHeavy ? 26 : 16, isHeavy ? 14 : 9);
    s.tweens.add({ targets: g, alpha: 0, duration: isHeavy ? 105 : 70, onComplete: () => g.destroy() });
    if (isHeavy) {
      this._playPixelbolt('pb_fire_impact', px + Math.cos(angle) * 18, py + Math.sin(angle) * 18, 68, { depth: 44, additive: true, rotation: angle });
    }
  }

  attachBulletRibbon(bullet, color, width = 10, intervalMs = 26) {
    const s = this.scene;
    let prevX = bullet.x, prevY = bullet.y;
    const ev = s.time.addEvent({
      delay: intervalMs, repeat: 46,
      callback: () => {
        if (!bullet?.active) { ev.remove(); return; }
        const nx = bullet.x, ny = bullet.y;
        const g = s.add.graphics().setDepth(31).setBlendMode(Phaser.BlendModes.ADD);
        g.lineStyle(width * 0.52, color, 0.78); g.lineBetween(prevX, prevY, nx, ny);
        g.lineStyle(Math.max(1.5, width * 0.2), 0xffffff, 0.92); g.lineBetween(prevX, prevY, nx, ny);
        prevX = nx; prevY = ny;
        s.tweens.add({ targets: g, alpha: 0, duration: 130, onComplete: () => g.destroy() });
      }
    });
  }

  spawnLightningChain(x1, y1, x2, y2, col = 0xfde047, hasTargetNode = true) {
    const s = this.scene;
    const g = s.add.graphics().setDepth(48).setBlendMode(Phaser.BlendModes.ADD);

    const drawFork = (ax, ay, bx, by, segs, jitter, outerW, coreW, alpha) => {
      const pts = [{ x: ax, y: ay }];
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        pts.push({ x: Phaser.Math.Linear(ax, bx, t) + (Math.random() - 0.5) * jitter, y: Phaser.Math.Linear(ay, by, t) + (Math.random() - 0.5) * jitter });
      }
      pts.push({ x: bx, y: by });
      g.lineStyle(outerW * 2.1, col, alpha * 0.28); g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.strokePath();
      g.lineStyle(outerW, col, alpha * 0.78); g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.strokePath();
      g.lineStyle(coreW, 0xffffff, alpha); g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.strokePath();
      return pts;
    };

    const mainPts = drawFork(x1, y1, x2, y2, 7, 34, 6.2, 2.4, 1.0);
    if (mainPts.length > 3) {
      const mid = mainPts[Math.floor(mainPts.length / 2)];
      const ang = Math.atan2(y2 - y1, x2 - x1) + (Math.random() < 0.5 ? 0.85 : -0.85);
      drawFork(mid.x, mid.y, mid.x + Math.cos(ang) * 78, mid.y + Math.sin(ang) * 78, 4, 22, 3.0, 1.4, 0.72);
    }
    s.tweens.add({ targets: g, alpha: 0, duration: 155, onComplete: () => g.destroy() });

    if (hasTargetNode) {
      this._playPixelbolt('pb_lightning_impact', x2, y2, 128, { depth: 49, additive: true });
      const talisman = s.add.image(x2, y2, 'yantra_mandala_crisp')
        .setDepth(47).setBlendMode(Phaser.BlendModes.ADD).setTint(col).setDisplaySize(76, 76).setAlpha(0.85);
      s.tweens.add({ targets: talisman, angle: 120, scale: 1.32, alpha: 0, duration: 220, onComplete: () => talisman.destroy() });
      this.chromatic = Math.max(this.chromatic, 0.008);
    }
  }

  spawnSkyLightningBolt(x, y) {
    this._playPixelbolt('pb_lightning_strike', x, y - 92, 220, { height: 240, depth: 56, additive: true });
    this.triggerShockwave(x, y, 0.65, 0.45, 0.34, 0.014, 0);
    this.triggerFlash(0.11);
  }

  spawnMoonlightBeam(px, py, endX, endY, angle) {
    const s = this.scene;
    const dist = Phaser.Math.Distance.Between(px, py, endX, endY);
    const g = s.add.graphics().setDepth(48).setBlendMode(Phaser.BlendModes.ADD);
    g.lineStyle(40, 0x6366f1, 0.30); g.lineBetween(px, py, endX, endY);
    g.lineStyle(20, 0x38bdf8, 0.68); g.lineBetween(px, py, endX, endY);
    g.lineStyle(7, 0xffffff, 1.0); g.lineBetween(px, py, endX, endY);

    const nx = -Math.sin(angle), ny = Math.cos(angle);
    g.lineStyle(3.2, 0xfde047, 0.88);
    g.beginPath();
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const wave = Math.sin(t * Math.PI * 11) * 16 * (1 - t * 0.2);
      const bx = Phaser.Math.Linear(px, endX, t) + nx * wave;
      const by = Phaser.Math.Linear(py, endY, t) + ny * wave;
      if (i === 0) g.moveTo(bx, by); else g.lineTo(bx, by);
    }
    g.strokePath();

    const gate = s.add.image(px, py, 'yantra_mandala_crisp')
      .setDepth(49).setBlendMode(Phaser.BlendModes.ADD).setTint(0x38bdf8).setDisplaySize(124, 124);
    this._playPixelbolt('pb_holy_beam', px + Math.cos(angle) * 56, py + Math.sin(angle) * 56, 120, { depth: 50, rotation: angle, additive: true });
    s.tweens.add({ targets: [g, gate], alpha: 0, duration: 240, ease: 'Quad.easeOut', onComplete: () => { g.destroy(); gate.destroy(); } });
    s.tweens.add({ targets: gate, angle: 120, displayWidth: 164, displayHeight: 164, duration: 240 });

    for (let k = 1; k <= 3; k++) {
      const d = (dist * k) / 4;
      const rx = px + Math.cos(angle) * d, ry = py + Math.sin(angle) * d;
      const ring = s.add.circle(rx, ry, 18, 0x38bdf8, 0).setDepth(49).setStrokeStyle(3, 0xffffff, 0.88);
      s.tweens.add({ targets: ring, radius: 52, alpha: 0, duration: 220, onComplete: () => ring.destroy() });
    }
    this.triggerShockwave(px + Math.cos(angle) * 130, py + Math.sin(angle) * 130, 0.42, 0.36, 0.28, 0.012, 0);
  }

  spawnExplosion(x, y, size, color, options = {}) {
    const s = this.scene;
    const firework = Boolean(options.firework);
    const lotus = Boolean(options.lotus);
    const shockwave = options.shockwave !== false && size >= 140;

    s.lightPulses.push({ x, y, r: size * 1.75, life: 0.34, maxLife: 0.34 });
    this.spawnGroundDecal(x, y, size * 0.72, 0x090508, 0.48);

    if (shockwave) {
      this.triggerShockwave(x, y, Math.min(0.85, size / 290), Math.min(0.62, size / 420), 0.38, firework ? 0.016 : 0.011, 0);
      this.triggerLens(x, y, Math.min(0.18, size / 1400), 0.18, 0.22);
      if (size >= 240) this.triggerFlash(0.09);
    }

    const ring = s.add.circle(x, y, size * 0.16, color, 0).setDepth(44).setStrokeStyle(4.5, color, 0.92);
    const ring2 = s.add.circle(x, y, size * 0.1, 0xffffff, 0).setDepth(44).setStrokeStyle(2.5, 0xffffff, 0.95);
    s.tweens.add({ targets: ring, radius: size * 0.62, alpha: 0, duration: 330, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
    s.tweens.add({ targets: ring2, radius: size * 0.46, alpha: 0, duration: 240, ease: 'Quad.easeOut', onComplete: () => ring2.destroy() });

    // Real 30fps @pixelfx physics blast paired with Pixelbolt accent!
    const pxKey = lotus ? 'pxfx_dark_explosion' : (color === 0x38bdf8 || color === 0x6366f1 || color === 0xfacc15 ? 'pxfx_plasma_explosion' : 'pxfx_dark_explosion');
    const pxPlayed = this._playPixelFx(pxKey, x, y, Math.max(0.85, size / 220), { depth: 46, additive: color === 0x38bdf8 });
    if (!pxPlayed) {
      const pbKey = lotus ? 'pb_blood_lotus' : (color === 0x38bdf8 ? 'pb_water_impact' : color === 0x22c55e ? 'pb_poison_impact' : 'pb_fire_explosion');
      this._playPixelbolt(pbKey, x, y, size * 1.18, { depth: 45 });
    }
    if (size >= 260) {
      this._playPixelFx('pxfx_thunderclap', x, y, Math.max(0.95, size / 260), { depth: 47 });
    }

    if (firework) {
      const cols = [0xf472b6, 0xfacc15, 0x38bdf8, 0xa855f7, 0x4ade80];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
        const dist = size * (0.46 + Math.random() * 0.28);
        const star = s.add.image(x, y, 'fx_hit_cross')
          .setDepth(47).setBlendMode(Phaser.BlendModes.ADD).setTint(cols[i % cols.length]).setDisplaySize(32, 32);
        s.tweens.add({
          targets: star, x: x + Math.cos(a) * dist, y: y + Math.sin(a) * dist,
          alpha: 0, angle: 240, duration: 360 + (i % 3) * 60, ease: 'Cubic.easeOut',
          onComplete: () => star.destroy()
        });
      }
    }
    s.sparkEmitter?.explode(firework ? 24 : 12, x, y);
  }

  spawnNareeTidalUltimate(player) {
    const s = this.scene;
    const x = player.x, y = player.y;
    this.triggerShockwave(x, y, 0.92, 0.88, 0.6, 0.018, 0.25);
    this.triggerFlash(0.14);
    this._playPixelbolt('pb_water_impact', x, y, 420, { depth: 52, additive: true });
    const mandala = s.add.image(x, y, 'yantra_mandala_crisp')
      .setDepth(50).setBlendMode(Phaser.BlendModes.ADD).setTint(0x38bdf8).setDisplaySize(160, 160);
    s.tweens.add({ targets: mandala, displayWidth: 960, displayHeight: 960, angle: 160, alpha: 0, duration: 640, ease: 'Cubic.easeOut', onComplete: () => mandala.destroy() });
    for (let w = 0; w < 3; w++) {
      s.time.delayedCall(w * 110, () => {
        if (!s.scene?.isActive()) return;
        const ring = s.add.circle(x, y, 40, 0x38bdf8, 0).setDepth(51).setStrokeStyle(6 - w, w === 0 ? 0xffffff : 0x38bdf8, 0.92);
        s.tweens.add({ targets: ring, radius: 660, alpha: 0, duration: 540, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
      });
    }
    this.spawnExplosion(x, y, 360, 0x38bdf8, { firework: true, lotus: false, shockwave: false });
  }

  spawnHanumanOrbitalStrike(tx, ty) {
    const s = this.scene;
    const reticle = s.add.image(tx, ty, 'yantra_mandala_crisp')
      .setDepth(20).setTint(0xf97316).setDisplaySize(260, 260).setAlpha(0.85);
    s.tweens.add({ targets: reticle, angle: 180, displayWidth: 320, displayHeight: 320, alpha: 0, duration: 280, onComplete: () => reticle.destroy() });

    s.time.delayedCall(120, () => {
      if (!s.scene?.isActive()) return;
      const beam = s.add.rectangle(tx, ty - 280, 118, 720, 0xf97316, 0.55)
        .setDepth(67).setBlendMode(Phaser.BlendModes.ADD).setStrokeStyle(4, 0xffffff, 0.9);
      s.tweens.add({ targets: beam, width: 12, alpha: 0, duration: 420, ease: 'Cubic.easeOut', onComplete: () => beam.destroy() });
      const slam = s.add.sprite(tx, ty, 'fx_divine_slam').setDepth(66).setTint(0xf97316).setDisplaySize(440, 440);
      if (s.anims.exists('anime_divine_slam')) { slam.play('anime_divine_slam'); slam.once('animationcomplete', () => slam.destroy()); }
      else s.tweens.add({ targets: slam, alpha: 0, duration: 300, onComplete: () => slam.destroy() });
      this.spawnExplosion(tx, ty, 380, 0xf97316, { firework: true, lotus: true, shockwave: true });
    });
  }

  spawnTigerLeapUltimate(player) {
    const s = this.scene;
    const x = player.x, y = player.y;
    this.triggerShockwave(x, y, 0.88, 0.72, 0.45, 0.02, 0.35);
    this.triggerFlash(0.14);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      s.time.delayedCall(i * 45, () => {
        if (!s.scene?.isActive()) return;
        this._playPixelbolt(i % 2 === 0 ? 'pb_slash_crimson' : 'pb_slash_gold', x + Math.cos(ang) * 120, y + Math.sin(ang) * 120, 260, { height: 210, rotation: ang, depth: 56 });
      });
    }
    this._playPixelbolt('pb_blood_lotus', x, y, 360, { depth: 54 });
  }

  spawnBuakaewFrostUltimate(player) {
    const s = this.scene;
    const x = player.x, y = player.y;
    this.triggerShockwave(x, y, 0.85, 0.85, 0.55, 0.016, 0.2);
    this.triggerFlash(0.14);
    this._playPixelbolt('pb_ice_impact', x, y, 380, { depth: 55, additive: true });
    this._playPixelbolt('pb_holy_nova', x, y, 420, { depth: 54, tint: 0x67e8f9, additive: true });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      s.time.delayedCall(80 + i * 35, () => {
        if (!s.scene?.isActive()) return;
        this._playPixelbolt('pb_ice_impact', x + Math.cos(a) * 210, y + Math.sin(a) * 210, 180, { depth: 53 });
      });
    }
  }

  spawnAncestorNova() {
    const s = this.scene;
    const x = s.player.x, y = s.player.y;
    this.triggerShockwave(x, y, 0.95, 0.88, 0.65, 0.024, 0.85);
    this.triggerFlash(0.22);
    s.lightPulses.push({ x, y, r: 900, life: 0.65, maxLife: 0.65 });

    const mandala = s.add.image(x, y, 'yantra_mandala_crisp')
      .setDepth(50).setBlendMode(Phaser.BlendModes.ADD).setTint(0xf43f5e).setDisplaySize(160, 160);
    const innerMandala = s.add.image(x, y, 'guardian_giant')
      .setDepth(50).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(130, 130);
    s.tweens.add({ targets: mandala, displayWidth: 1120, displayHeight: 1120, angle: 180, alpha: 0, duration: 640, ease: 'Cubic.easeOut', onComplete: () => mandala.destroy() });
    s.tweens.add({ targets: innerMandala, displayWidth: 760, displayHeight: 760, angle: -240, alpha: 0, duration: 580, ease: 'Cubic.easeOut', onComplete: () => innerMandala.destroy() });

    this._playPixelbolt('pb_shadow_nova', x, y, 520, { depth: 52, additive: true });
    this.spawnExplosion(x, y, 420, 0xf43f5e, { firework: true, lotus: true, shockwave: false });
    s.time.delayedCall(90, () => {
      if (!s.scene?.isActive()) return;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        this.spawnExplosion(x + Math.cos(a) * 235, y + Math.sin(a) * 235, 200, i % 2 === 0 ? 0xf43f5e : 0xfacc15, { firework: false, lotus: true, shockwave: false });
      }
      s.petalEmitter?.explode(32, x, y);
    });
  }

  spawnGuardianDescent(player, onWaveFn) {
    const s = this.scene;
    const gx = player.x, gy = player.y;
    this.triggerShockwave(gx, gy, 0.9, 0.78, 0.58, 0.02, 0.55);
    this.triggerFlash(0.18);
    const beam = s.add.rectangle(gx, gy - 260, 124, 760, 0xfacc15, 0.48)
      .setDepth(67).setBlendMode(Phaser.BlendModes.ADD).setStrokeStyle(3, 0xffffff, 0.85);
    s.tweens.add({ targets: beam, width: 14, alpha: 0, duration: 540, ease: 'Cubic.easeIn', onComplete: () => beam.destroy() });
    const groundSeal = s.add.image(gx, gy, 'yantra_mandala_crisp')
      .setDepth(6).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfacc15).setDisplaySize(540, 540).setAlpha(0.82);
    s.tweens.add({ targets: groundSeal, angle: 240, alpha: 0, duration: 2400, onComplete: () => groundSeal.destroy() });
    const sigil = s.add.image(gx, gy, 'guardian_giant').setDepth(68).setDisplaySize(160, 160).setAlpha(0.98);
    s.tweens.add({ targets: sigil, displayWidth: 440, displayHeight: 440, angle: 120, alpha: 0, duration: 2400, ease: 'Cubic.easeOut', onComplete: () => sigil.destroy() });

    for (let wave = 0; wave < 4; wave++) {
      s.time.delayedCall(wave * 520, () => {
        if (!player?.active) return;
        const wx = player.x, wy = player.y;
        const slam = s.add.sprite(wx, wy, 'fx_divine_slam').setDepth(66).setDisplaySize(490, 490);
        if (s.anims.exists('anime_divine_slam')) { slam.play('anime_divine_slam'); slam.once('animationcomplete', () => slam.destroy()); }
        else s.tweens.add({ targets: slam, alpha: 0, duration: 350, onComplete: () => slam.destroy() });
        this._playPixelbolt('pb_holy_nova', wx, wy, 400, { depth: 67, additive: true });
        this.triggerShockwave(wx, wy, 0.72, 0.65, 0.42, 0.015, 0.25);
        this.spawnExplosion(wx, wy, 460, 0xfacc15, { firework: true, lotus: true, shockwave: false });
        onWaveFn?.(wx, wy);
      });
    }
  }

  // ============================================================================
  // SPECTACULAR ENEMY ATTACK VFX (aseprite-ai-artist rules 80 & 81)
  // ============================================================================

  pickEnemyProjectileKey(color = 0xf43f5e, isSeekerHeart = false, shape = null) {
    if (isSeekerHeart) return 'pxfx_void_orb';
    if (shape === 'cyber_blade') return 'enemy_blade_wave';
    const c = Number(color) || 0xf43f5e;
    if (c === 0x22c55e || c === 0x4ade80 || c === 0x39d98a || c === 0x9b51e0) return 'enemy_orb_poison';
    if (c === 0x38bdf8 || c === 0x22d3ee || c === 0x67e8f9 || c === 0x3ad6ff || c === 0xc084fc) return 'enemy_orb_spirit';
    return 'pxfx_fireball';
  }

  spawnPortalRift(x, y, scale = 1.45) {
    return this._playPixelFx('pxfx_portal', x, y + 18, scale, { depth: 4.1, keepAlive: true });
  }

  spawnBossSkullAura(x, y, scale = 1.25) {
    return this._playPixelFx('pxfx_necro_skulls', x, y, scale, { depth: 26.5, keepAlive: true, alpha: 0.88 });
  }

  spawnEnemyCastFlash(x, y, angle = 0, color = 0xf43f5e, isHeavy = false) {
    const s = this.scene;
    const sz = isHeavy ? 132 : 82;
    // Rotating dark-contrast occult summoning sigil
    if (s.textures.exists('enemy_cast_sigil')) {
      const sig = s.add.sprite(x, y, 'enemy_cast_sigil')
        .setDepth(32).setRotation(angle)
        .setDisplaySize(sz, sz).setAlpha(0.95);
      if (isHeavy) sig.setTint(color);
      if (s.anims.exists('enemy_cast_sigil_anim')) {
        sig.play('enemy_cast_sigil_anim');
        sig.once('animationcomplete', () => sig.destroy());
      } else {
        s.tweens.add({ targets: sig, alpha: 0, scale: 1.35, duration: 220, onComplete: () => sig.destroy() });
      }
    }
    // Sharp directional dark-fire flare cone
    const g = s.add.graphics().setDepth(33).setBlendMode(Phaser.BlendModes.ADD);
    const coneLen = isHeavy ? 72 : 44;
    g.fillStyle(color, 0.72);
    g.fillTriangle(
      x, y,
      x + Math.cos(angle + 0.42) * coneLen, y + Math.sin(angle + 0.42) * coneLen,
      x + Math.cos(angle - 0.42) * coneLen, y + Math.sin(angle - 0.42) * coneLen
    );
    g.fillStyle(0xffffff, 0.92);
    g.fillCircle(x + Math.cos(angle) * 10, y + Math.sin(angle) * 10, isHeavy ? 11 : 7);
    s.tweens.add({ targets: g, alpha: 0, duration: isHeavy ? 160 : 105, onComplete: () => g.destroy() });
  }

  attachEnemyTrail(bullet, color = 0xf43f5e, isHeavy = false) {
    const s = this.scene;
    if (!bullet || bullet._hasEnemyTrail) return;
    bullet._hasEnemyTrail = true;
    let prevX = bullet.x, prevY = bullet.y;
    const width = isHeavy ? 13 : 8;
    const ev = s.time.addEvent({
      delay: 34, repeat: 48,
      callback: () => {
        if (!bullet?.active) { bullet._hasEnemyTrail = false; ev.remove(); return; }
        const nx = bullet.x, ny = bullet.y;
        const g = s.add.graphics().setDepth(29).setBlendMode(Phaser.BlendModes.ADD);
        g.lineStyle(width, color, 0.34); g.lineBetween(prevX, prevY, nx, ny);
        g.lineStyle(width * 0.42, 0xffffff, 0.76); g.lineBetween(prevX, prevY, nx, ny);
        prevX = nx; prevY = ny;
        s.tweens.add({ targets: g, alpha: 0, duration: 150, onComplete: () => g.destroy() });
      }
    });
  }

  spawnEnemyImpactBurst(x, y, color = 0xf43f5e, radius = 92) {
    const s = this.scene;
    const dark = s.add.circle(x, y, radius * 0.42, 0x10040c, 0.80).setDepth(44);
    s.tweens.add({ targets: dark, scale: 1.3, alpha: 0, duration: 180, onComplete: () => dark.destroy() });

    const ring = s.add.circle(x, y, radius * 0.2, color, 0).setDepth(45).setStrokeStyle(4, 0xffffff, 0.92);
    s.tweens.add({ targets: ring, radius: radius * 1.15, alpha: 0, duration: 280, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });

    const pxKey = color === 0x38bdf8 || color === 0x22d3ee ? 'pxfx_plasma_explosion' : 'pxfx_dark_explosion';
    const played = this._playPixelFx(pxKey, x, y, Math.max(0.75, radius / 120), { depth: 46, additive: color === 0x38bdf8 });
    if (!played) {
      this._playPixelbolt('pb_shadow_nova', x, y, radius * 2.1, { depth: 46, additive: true });
    }
    s.sparkEmitter?.explode(8, x, y);
  }

  drawEpicTelegraphLane(g, x, y, ang, len, width = 44, color = 0xff2a44, timeSec = 0, parryFlash = false) {
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const hw = width * 0.5;
    const col = parryFlash ? 0xffffff : color;

    // Soft outer danger bed
    g.lineStyle(width + 12, color, parryFlash ? 0.48 : 0.14);
    g.lineBetween(x, y, ex, ey);
    g.lineStyle(width, color, parryFlash ? 0.55 : 0.24);
    g.lineBetween(x, y, ex, ey);

    // Crisp dual warning rail lines
    g.lineStyle(parryFlash ? 3.5 : 2.2, col, parryFlash ? 0.98 : 0.85);
    g.lineBetween(x + nx * hw, y + ny * hw, ex + nx * hw, ey + ny * hw);
    g.lineBetween(x - nx * hw, y - ny * hw, ex - nx * hw, ey - ny * hw);

    // Animated marching hazard chevrons sliding toward target!
    const spacing = 68;
    const offset = (timeSec * 220) % spacing;
    g.lineStyle(parryFlash ? 3.5 : 2.5, parryFlash ? 0xffffff : 0xfde047, 0.9);
    for (let d = offset; d < len - 18; d += spacing) {
      const cx = x + Math.cos(ang) * d;
      const cy = y + Math.sin(ang) * d;
      const bx = cx - Math.cos(ang) * 16;
      const by = cy - Math.sin(ang) * 16;
      g.lineBetween(bx + nx * (hw * 0.72), by + ny * (hw * 0.72), cx, cy);
      g.lineBetween(bx - nx * (hw * 0.72), by - ny * (hw * 0.72), cx, cy);
    }
  }

  drawEpicTelegraphCircle(g, x, y, radius, color = 0xf43f5e, timeSec = 0, progress = 0.5, parryFlash = false) {
    const p = Phaser.Math.Clamp(progress, 0.05, 1.0);
    const col = parryFlash ? 0xffffff : color;

    // Outer glow border & soft danger zone
    g.fillStyle(color, parryFlash ? 0.34 : 0.16);
    g.fillCircle(x, y, radius);
    g.lineStyle(8, color, 0.28);
    g.strokeCircle(x, y, radius);
    g.lineStyle(parryFlash ? 4.5 : 3, col, 0.95);
    g.strokeCircle(x, y, radius);

    // Expanding inner countdown fill disc (shows EXACT impact moment!)
    g.fillStyle(parryFlash ? 0xffffff : 0xfde047, 0.18 + p * 0.18);
    g.fillCircle(x, y, radius * p);
    g.lineStyle(2.5, parryFlash ? 0xffffff : 0xfde047, 0.9);
    g.strokeCircle(x, y, radius * p);

    // 8 Rotating occult compass ticks around perimeter
    const spin = timeSec * 1.9;
    g.lineStyle(2.6, col, 0.92);
    for (let k = 0; k < 8; k++) {
      const a = spin + (k / 8) * Math.PI * 2;
      g.lineBetween(
        x + Math.cos(a) * (radius - 12), y + Math.sin(a) * (radius - 12),
        x + Math.cos(a) * (radius + 6), y + Math.sin(a) * (radius + 6)
      );
    }
  }
}
