// Effekseer-inspired High-Contrast Dark-Anime VFX Engine + WebGL Shockwave PostFX Pipeline for Phaser 3.90
// Zero opaque white Kenney haze: crisp RGBA procedural Thai Yantra Mandalas, cel-shaded explosions, impact sparks & Hero Ultimates.

const SHOCKWAVE_FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform sampler2D uMainSampler;
uniform vec2 uResolution;
uniform vec4 uWave0;
uniform vec4 uWave1;
uniform float uChromatic;
uniform float uEclipse;
varying vec2 outTexCoord;

vec2 waveOffset(vec2 uv, vec4 wv, vec2 aspect, out float ringMask) {
  ringMask = 0.0;
  if (wv.w <= 0.0005 || wv.z <= 0.0001) return vec2(0.0);
  vec2 delta = (uv - wv.xy) * aspect;
  float dist = length(delta);
  float band = 0.088;
  float diff = dist - wv.z;
  float mask = smoothstep(-band, 0.0, diff) * (1.0 - smoothstep(0.0, band, diff));
  if (mask <= 0.001) return vec2(0.0);
  vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0);
  ringMask = mask * wv.w;
  return (dir / aspect) * (-diff * 11.5) * wv.w * mask * 0.048;
}

void main() {
  vec2 uv = outTexCoord;
  vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);

  float m0 = 0.0;
  float m1 = 0.0;
  vec2 off = waveOffset(uv, uWave0, aspect, m0) + waveOffset(uv, uWave1, aspect, m1);
  vec2 sampleUv = clamp(uv + off, vec2(0.001), vec2(0.999));

  float chrom = (uChromatic * 0.0038) + (m0 + m1) * 0.0072;
  vec4 col;
  if (chrom > 0.0005) {
    vec2 dir = normalize((uv - vec2(0.5)) * aspect + vec2(0.0001));
    float r = texture2D(uMainSampler, clamp(sampleUv + dir * chrom, vec2(0.001), vec2(0.999))).r;
    float g = texture2D(uMainSampler, sampleUv).g;
    float b = texture2D(uMainSampler, clamp(sampleUv - dir * chrom, vec2(0.001), vec2(0.999))).b;
    float a = texture2D(uMainSampler, sampleUv).a;
    col = vec4(r, g, b, a);
  } else {
    col = texture2D(uMainSampler, sampleUv);
  }

  float crest = clamp((m0 + m1) * 0.34, 0.0, 0.32);
  col.rgb += vec3(1.0, 0.86, 0.58) * crest;
  if (uEclipse > 0.001) {
    float edgeDist = length((uv - vec2(0.5)) * aspect);
    float vig = smoothstep(0.28, 0.92, edgeDist);
    col.rgb = mix(col.rgb, col.rgb * vec3(1.24, 0.58, 0.7), vig * uEclipse * 0.78);
  }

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
      super({
        game,
        name: 'OccultShockwavePipeline',
        fragShader: SHOCKWAVE_FRAG
      });
      this.wave0 = [0.5, 0.5, 0, 0];
      this.wave1 = [0.5, 0.5, 0, 0];
      this.chromatic = 0;
      this.eclipse = 0;
    }

    onPreRender() {
      const w = this.renderer?.width || 1280;
      const h = this.renderer?.height || 720;
      this.set2f('uResolution', w, h);
      this.set4f('uWave0', this.wave0[0], this.wave0[1], this.wave0[2], this.wave0[3]);
      this.set4f('uWave1', this.wave1[0], this.wave1[1], this.wave1[2], this.wave1[3]);
      this.set1f('uChromatic', this.chromatic);
      this.set1f('uEclipse', this.eclipse);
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

export function buildEffekseerVfxAtlases(scene) {
  // 0A. Crisp 360x360 Dark-Anime Thai Sacred Yantra Mandala (replaces washed-out white Kenney magic blobs!)
  createCrispTexture(scene, 'yantra_mandala_crisp', 360, 360, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2;
    ctx.translate(cx, cy);

    // Outer rune circle + dashed Khom glyph ticks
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

    // 8-Point Overlapping Star Polygon + 8 Lotus Petals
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

  // 0B. Crisp Directional Hit-Spark Cross (sharp 4-point anime slash flash)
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

  // 1. 12-Frame Thai Yantra Crescent Slash (Razor Ink Bevel + Flame Gradient + Unalom Sparks)
  createFlipbookSheet(scene, 'fx_slash_sheet', 320, 320, 12, 48, 'anime_fan_slash', (ctx, i, n) => {
    const p = i / (n - 1);
    const easeOut = 1 - Math.pow(1 - p, 2.4);
    const fade = p < 0.2 ? 1.0 : Math.max(0, 1 - (p - 0.2) / 0.8);
    const outerR = 96 + easeOut * 44;
    const innerR = 36 + easeOut * 88;
    const startA = -1.52 + easeOut * 0.78;
    const endA = 1.52 - easeOut * 0.12;

    // Dark ink bevel (gives Hades/Guilty-Gear slash sharpness even over bright bloom!)
    ctx.globalAlpha = fade * 0.72;
    ctx.beginPath();
    ctx.arc(0, 0, outerR + 6, startA - 0.06, endA + 0.06);
    ctx.arc(0, 0, Math.max(10, innerR - 6), endA + 0.06, startA - 0.06, true);
    ctx.closePath();
    ctx.fillStyle = '#080207';
    ctx.fill();

    // Primary crimson-gold crescent smear
    ctx.globalAlpha = fade * 0.98;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, startA, endA);
    ctx.arc(0, 0, innerR, endA, startA, true);
    ctx.closePath();
    const g = ctx.createRadialGradient(0, 0, innerR, 0, 0, outerR);
    g.addColorStop(0, 'rgba(244,63,94,0)');
    g.addColorStop(0.28, 'rgba(225,29,72,0.82)');
    g.addColorStop(0.65, 'rgba(250,204,21,0.98)');
    g.addColorStop(0.92, '#ffffff');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fill();

    // Sharp white-hot leading edge & inner wind streak
    if (p < 0.82) {
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, 6.2 * (1 - p));
      ctx.beginPath();
      ctx.arc(0, 0, outerR - 3, startA + 0.08, endA - 0.04);
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = Math.max(1, 3.0 * (1 - p));
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 14, startA + 0.35, endA - 0.15);
      ctx.stroke();
    }

    // Orbiting tapered sparks along outer crescent crest
    ctx.globalAlpha = fade;
    for (let k = 0; k < 12; k++) {
      const kt = (k + 0.25) / 12;
      const sa = startA + (endA - startA) * kt;
      const sr = outerR + 5 + ((i * 13 + k * 7) % 22);
      const sz = Math.max(1.2, (1 - p) * (k % 2 === 0 ? 4.8 : 3.0));
      ctx.fillStyle = k % 3 === 0 ? '#ffffff' : k % 2 === 0 ? '#fde047' : '#fb7185';
      ctx.beginPath();
      ctx.ellipse(Math.cos(sa) * sr, Math.sin(sa) * sr, sz * 2.4, sz * 0.7, sa + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 1B. 10-Frame Ritual Knife Twin X-Slash
  createFlipbookSheet(scene, 'fx_knife_slash', 240, 240, 10, 44, 'anime_knife_slash', (ctx, i, n) => {
    const p = i / (n - 1);
    const fade = Math.max(0, 1 - Math.pow(p, 1.4));
    ctx.globalAlpha = fade;
    for (const rot of [-0.52, 0.52]) {
      ctx.save(); ctx.rotate(rot);
      const len = 54 + p * 46;
      const w = Math.max(1.5, 11 * (1 - p * 0.85));
      ctx.fillStyle = '#090306';
      ctx.beginPath(); ctx.ellipse(12, 0, len + 5, w + 3, 0, 0, Math.PI * 2); ctx.fill();
      const lg = ctx.createLinearGradient(-len, 0, len, 0);
      lg.addColorStop(0, 'rgba(56,189,248,0)');
      lg.addColorStop(0.5, '#38bdf8');
      lg.addColorStop(0.88, '#ffffff');
      lg.addColorStop(1, '#f43f5e');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.ellipse(12, 0, len, w, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  });

  // 2. 14-Frame Effekseer Impact-Framed Fireball (Contrast Black Impact F0 -> Flame Plumes -> Hollow Shock & Shards)
  createFlipbookSheet(scene, 'fx_explosion_sheet', 300, 300, 14, 34, 'anime_explosion', (ctx, i, n) => {
    const p = i / (n - 1);
    const expand = 1 - Math.pow(1 - p, 2.35);
    const baseR = 28 + expand * 108;
    const smokeFade = Math.max(0, 1 - Math.pow(p, 1.42));
    const fireFade = p < 0.22 ? 1.0 : Math.max(0, 1 - (p - 0.22) / 0.72);

    // Frame 0-1 dramatic anime impact silhouette diamond!
    if (i <= 1) {
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = '#0a0307';
      ctx.beginPath();
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        const r = (k % 2 === 0 ? 112 : 34) * (i === 0 ? 0.75 : 1.0);
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill();
    }

    // Cel-shaded dark ink smoke rim puffs
    for (let k = 0; k < 10; k++) {
      const jit = ((k * 37) % 100) / 100;
      const a = (k / 10) * Math.PI * 2 + jit * 0.4 + p * 0.35;
      const dist = baseR * (0.36 + expand * 0.44 + (k % 2) * 0.12);
      const pr = (24 + (k % 4) * 8) * (0.65 + expand * 0.6) * (1 - p * 0.28);
      ctx.globalAlpha = smokeFade * 0.62;
      const px = Math.cos(a) * dist, py = Math.sin(a) * dist;
      const sg = ctx.createRadialGradient(px, py, pr * 0.1, px, py, pr);
      sg.addColorStop(0, '#0c0507'); sg.addColorStop(0.62, '#4c0519'); sg.addColorStop(1, 'rgba(12,5,7,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }

    // Multi-lobe turbulent fire plumes
    if (fireFade > 0.02) {
      for (let k = 0; k < 8; k++) {
        const seed = ((k * 53 + 17) % 100) / 100;
        const a = (k / 8) * Math.PI * 2 + seed * 0.45 - p * 0.3;
        const dist = baseR * (0.14 + expand * (0.36 + seed * 0.24));
        const fr = (26 + seed * 16) * (1.06 - p * 0.52);
        const fx = Math.cos(a) * dist, fy = Math.sin(a) * dist;
        ctx.globalAlpha = fireFade * (0.9 - k * 0.03);
        const fg = ctx.createRadialGradient(fx, fy, fr * 0.08, fx, fy, fr);
        fg.addColorStop(0, p < 0.32 ? '#ffffff' : '#fef08a');
        fg.addColorStop(0.45, '#fb923c');
        fg.addColorStop(0.84, '#e11d48');
        fg.addColorStop(1, 'rgba(225,29,72,0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.ellipse(fx, fy, fr * 1.25, fr * 0.85, a, 0, Math.PI * 2); ctx.fill();
      }
      if (p < 0.38) {
        const coreR = baseR * (0.64 - p * 0.8);
        ctx.globalAlpha = Math.max(0, 1 - p / 0.38);
        const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(10, coreR));
        cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.55, '#fef08a'); cg.addColorStop(1, 'rgba(251,146,60,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, Math.max(10, coreR), 0, Math.PI * 2); ctx.fill();
      }
    }

    // Broken razor pressure rings & directional speed spikes
    ctx.globalAlpha = Math.max(0, 1 - p * 1.04);
    for (let arc = 0; arc < 4; arc++) {
      const a0 = arc * 1.6 + p * 1.25;
      ctx.strokeStyle = arc === 0 ? '#ffffff' : '#fde047';
      ctx.lineWidth = Math.max(1.2, (5.2 - arc * 0.8) * (1 - p));
      ctx.beginPath();
      ctx.arc(0, 0, baseR * (0.88 + arc * 0.07), a0, a0 + 1.25 - p * 0.45);
      ctx.stroke();
    }
    ctx.globalAlpha = Math.max(0, 1 - p * 0.88);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + (k % 3) * 0.16;
      const dist = baseR * (0.62 + p * 0.65 + (k % 2) * 0.12);
      const sz = Math.max(1, 3.8 * (1 - p));
      ctx.fillStyle = k % 3 === 0 ? '#ffffff' : k % 2 === 0 ? '#fde047' : '#fb7185';
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * dist, Math.sin(a) * dist, sz * 2.8, sz * 0.62, a, 0, Math.PI * 2); ctx.fill();
    }
  });

  // 3. 14-Frame Blooming Blood Lotus Mandala
  createFlipbookSheet(scene, 'fx_lotus_burst', 320, 320, 14, 28, 'anime_lotus_burst', (ctx, i, n) => {
    const p = i / (n - 1);
    const expand = 1 - Math.pow(1 - p, 2.5);
    const fade = p < 0.25 ? 1.0 : Math.max(0, 1 - (p - 0.25) / 0.75);
    const r = 26 + expand * 116;

    ctx.globalAlpha = fade * 0.58;
    const bg = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r * 1.1);
    bg.addColorStop(0, 'rgba(136,19,55,0.88)'); bg.addColorStop(1, 'rgba(10,3,8,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, r * 1.1, 0, Math.PI * 2); ctx.fill();

    // 10 Dual-Tier Blooming Lotus Petals
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + p * 0.48;
      ctx.save(); ctx.rotate(a);
      ctx.globalAlpha = fade * 0.94;
      const pr = k % 2 === 0 ? r : r * 0.76;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(pr * 0.44, -pr * 0.22, pr, 0); ctx.quadraticCurveTo(pr * 0.44, pr * 0.22, 0, 0);
      const pg = ctx.createLinearGradient(0, 0, pr, 0);
      pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.32, '#fde047'); pg.addColorStop(0.75, '#f43f5e'); pg.addColorStop(1, 'rgba(159,18,57,0.12)');
      ctx.fillStyle = pg; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1, 2.4 * (1 - p)); ctx.stroke();
      ctx.restore();
    }

    ctx.globalAlpha = Math.max(0, 1 - p * 1.02);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(1.4, 4.8 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2); ctx.stroke();
  });

  // 4. 12-Frame Takrut Lightning Strike + Ground Rune Burst
  createFlipbookSheet(scene, 'fx_thunder_impact', 260, 260, 12, 36, 'anime_thunder_impact', (ctx, i, n) => {
    const p = i / (n - 1);
    const fade = Math.max(0, 1 - Math.pow(p, 1.25));
    const r = 28 + p * 84;

    ctx.globalAlpha = fade * 0.92;
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = Math.max(2, 7 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(1.5, 4.2 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2); ctx.stroke();

    for (let b = 0; b < 8; b++) {
      const ba = (b / 8) * Math.PI * 2 + i * 0.62;
      ctx.beginPath(); ctx.moveTo(0, 0);
      for (let seg = 1; seg <= 3; seg++) {
        const sr = (r * seg) / 3;
        const jit = ((b * 13 + seg * 7 + i * 5) % 19 - 9.5) * 1.5;
        ctx.lineTo(Math.cos(ba) * sr - Math.sin(ba) * jit, Math.sin(ba) * sr + Math.cos(ba) * jit);
      }
      ctx.strokeStyle = b % 2 === 0 ? '#ffffff' : '#fde047';
      ctx.lineWidth = Math.max(1.2, 4.0 * (1 - p));
      ctx.stroke();
    }

    ctx.globalAlpha = Math.max(0, 1 - p * 1.3);
    const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.48);
    cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.5, 'rgba(253,224,71,0.88)'); cg.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2); ctx.fill();
  });

  // 5. 14-Frame Phra Wessuwan / Hanuman Divine Slam Shockwave (24 Kanok Spires + Ink Ring + Gold Crest)
  createFlipbookSheet(scene, 'fx_divine_slam', 380, 380, 14, 28, 'anime_divine_slam', (ctx, i, n) => {
    const p = i / (n - 1);
    const expand = 1 - Math.pow(1 - p, 2.2);
    const fade = Math.max(0, 1 - p * 0.92);
    const r = 42 + expand * 138;

    // Ink shock outline ring for crisp readability
    ctx.globalAlpha = fade * 0.72;
    ctx.strokeStyle = '#14050a'; ctx.lineWidth = Math.max(2, 12 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.stroke();

    ctx.globalAlpha = fade * 0.92;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.6, 5.5 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2); ctx.stroke();

    ctx.strokeStyle = '#facc15'; ctx.lineWidth = Math.max(1.2, 4.0 * (1 - p));
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();

    // 20 Radial Sacred Kanok Flame Spires
    ctx.globalAlpha = fade;
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2 + p * 0.25;
      ctx.save(); ctx.rotate(a);
      ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fde047';
      ctx.beginPath();
      ctx.moveTo(r * 0.42, 0);
      ctx.lineTo(r * 0.74, -5.5 * (1 - p * 0.45));
      ctx.lineTo(r * 1.06, 0);
      ctx.lineTo(r * 0.74, 5.5 * (1 - p * 0.45));
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  });
}

// ============================================================================
// Runtime Multi-Layer VFX Director
// ============================================================================

export class VfxDirector {
  constructor(scene) {
    this.scene = scene;
    this.pipeline = null;
    this.activeWaves = [];
    this.chromatic = 0;
    this.eclipse = 0;
    this.scorchPool = [];
    this._setupPipeline();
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

  triggerShockwave(worldX, worldY, strength = 0.65, maxRadius = 0.55, duration = 0.45, chromatic = 0.35, eclipse = 0) {
    if (!this.pipeline) return;
    const reduce = Boolean(this.scene.run?.reduceFlash);
    const scale = reduce ? 0.35 : 1.0;
    const cam = this.scene.cameras.main;
    const sx = worldX - cam.scrollX;
    const sy = worldY - cam.scrollY;
    const u = Phaser.Math.Clamp(sx / Math.max(1, cam.width), 0.02, 0.98);
    const v = Phaser.Math.Clamp(1.0 - sy / Math.max(1, cam.height), 0.02, 0.98);

    this.activeWaves.push({
      u, v, radius: 0.02, maxRadius, strength: strength * scale, life: 0, duration
    });
    if (this.activeWaves.length > 2) this.activeWaves.shift();
    this.chromatic = Math.max(this.chromatic, chromatic * scale);
    this.eclipse = Math.max(this.eclipse, eclipse * scale);
  }

  update(dt) {
    if (!this.pipeline) return;

    for (let i = this.activeWaves.length - 1; i >= 0; i--) {
      const w = this.activeWaves[i];
      w.life += dt;
      const t = Phaser.Math.Clamp(w.life / w.duration, 0, 1);
      w.radius = 0.02 + (1 - Math.pow(1 - t, 2.1)) * w.maxRadius;
      w.currStrength = w.strength * (1 - t);
      if (t >= 1) this.activeWaves.splice(i, 1);
    }

    this.chromatic = Math.max(0, this.chromatic - dt * 1.45);
    this.eclipse = Math.max(0, this.eclipse - dt * 0.95);

    const w0 = this.activeWaves[0];
    const w1 = this.activeWaves[1];
    this.pipeline.wave0 = w0 ? [w0.u, w0.v, w0.radius, w0.currStrength] : [0.5, 0.5, 0, 0];
    this.pipeline.wave1 = w1 ? [w1.u, w1.v, w1.radius, w1.currStrength] : [0.5, 0.5, 0, 0];
    this.pipeline.chromatic = this.chromatic;
    this.pipeline.eclipse = this.eclipse;
  }

  spawnGroundDecal(x, y, size = 80, tint = 0x0c0609, alpha = 0.55) {
    const s = this.scene;
    if (this.scorchPool.length >= 32) {
      const old = this.scorchPool.shift();
      old?.destroy();
    }
    const sc = s.add.circle(x, y, size * 0.42, tint, alpha)
      .setDepth(1.4).setStrokeStyle(2, 0xf43f5e, alpha * 0.4);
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

  spawnHitSpark(x, y, angle = 0, isCrit = false, color = 0xfde047) {
    const s = this.scene;
    if (s.textures.exists('fx_hit_cross')) {
      const cross = s.add.image(x, y, 'fx_hit_cross')
        .setDepth(52).setTint(isCrit ? 0xfacc15 : color)
        .setRotation(angle + (Math.random() - 0.5) * 0.5)
        .setDisplaySize(isCrit ? 96 : 52, isCrit ? 96 : 52);
      s.tweens.add({
        targets: cross, scaleX: '*=1.45', scaleY: '*=0.45', alpha: 0, duration: isCrit ? 190 : 120, ease: 'Quad.easeOut',
        onComplete: () => cross.destroy()
      });
    }
    if (isCrit) {
      this.chromatic = Math.max(this.chromatic, 0.14);
      const ring = s.add.circle(x, y, 12, 0xfde047, 0).setDepth(51).setStrokeStyle(3, 0xffffff, 0.9);
      s.tweens.add({ targets: ring, radius: 52, alpha: 0, duration: 210, onComplete: () => ring.destroy() });
    }
  }

  spawnDashAfterimage(player, fever = false) {
    const s = this.scene;
    const tint = fever ? 0xf43f5e : 0x38bdf8;
    const seal = s.add.image(player.x, player.y + 8, 'yantra_mandala_crisp')
      .setDepth(player.depth - 0.3).setBlendMode(Phaser.BlendModes.ADD)
      .setTint(tint).setDisplaySize(54, 28).setAlpha(0.75);
    s.tweens.add({
      targets: seal, displayWidth: 130, displayHeight: 68, angle: 90, alpha: 0, duration: 250, ease: 'Cubic.easeOut',
      onComplete: () => seal.destroy()
    });

    for (let i = 0; i < 5; i++) {
      s.time.delayedCall(i * 34, () => {
        if (!player?.active) return;
        const ghost = s.add.image(player.x, player.y, player.texture.key, player.frame.name)
          .setDepth(player.depth - 0.25)
          .setDisplaySize(84, 84)
          .setFlipX(player.flipX)
          .setTint(i % 2 === 0 ? tint : 0xfacc15)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setAlpha(0.65 - i * 0.08);
        s.tweens.add({
          targets: ghost, alpha: 0, scaleX: ghost.scaleX * 1.15, scaleY: ghost.scaleY * 1.15, duration: 260,
          onComplete: () => ghost.destroy()
        });
      });
    }
  }

  spawnFanSlash(x, y, aimAngle, color = 0xfacc15) {
    const s = this.scene;
    const sx = x + Math.cos(aimAngle) * 76;
    const sy = y + Math.sin(aimAngle) * 76;

    // Layer 1: Crisp Spinning Thai Yantra Seal at swing pivot
    const seal = s.add.image(x + Math.cos(aimAngle) * 48, y + Math.sin(aimAngle) * 48, 'yantra_mandala_crisp')
      .setDepth(41).setBlendMode(Phaser.BlendModes.ADD).setTint(color).setDisplaySize(108, 108).setAlpha(0.78);
    s.tweens.add({
      targets: seal, angle: 110, displayWidth: 158, displayHeight: 158, alpha: 0, duration: 240, ease: 'Cubic.easeOut',
      onComplete: () => seal.destroy()
    });

    // Layer 2: 12-Frame High-Contrast Crescent Slash Flipbook
    const slashKey = s.textures.exists('fx_slash_sheet') ? 'fx_slash_sheet' : 'yantra_mandala_crisp';
    const slash = s.add.sprite(sx, sy, slashKey).setDepth(43).setRotation(aimAngle).setDisplaySize(244, 244);
    if (s.anims.exists('anime_fan_slash')) {
      slash.play('anime_fan_slash');
      slash.once('animationcomplete', () => slash.destroy());
    } else {
      s.tweens.add({ targets: slash, alpha: 0, duration: 200, onComplete: () => slash.destroy() });
    }
    s.sparkEmitter?.explode(8, sx, sy);
  }

  spawnKnifeSlash(x, y, aimAngle) {
    const s = this.scene;
    const sx = x + Math.cos(aimAngle) * 68;
    const sy = y + Math.sin(aimAngle) * 68;
    const slash = s.add.sprite(sx, sy, 'fx_knife_slash').setDepth(44).setRotation(aimAngle).setDisplaySize(190, 190);
    if (s.anims.exists('anime_knife_slash')) {
      slash.play('anime_knife_slash');
      slash.once('animationcomplete', () => slash.destroy());
    } else {
      s.tweens.add({ targets: slash, alpha: 0, duration: 180, onComplete: () => slash.destroy() });
    }
  }

  spawnMuzzleBlast(px, py, angle, color, isHeavy = false) {
    const s = this.scene;
    const len = isHeavy ? 62 : 42;
    const g = s.add.graphics().setDepth(43).setBlendMode(Phaser.BlendModes.ADD);
    g.fillStyle(color, 0.72);
    g.fillTriangle(
      px, py,
      px + Math.cos(angle + 0.34) * len, py + Math.sin(angle + 0.34) * len,
      px + Math.cos(angle - 0.34) * len, py + Math.sin(angle - 0.34) * len
    );
    g.fillStyle(0xffffff, 0.95);
    g.fillEllipse(px + Math.cos(angle) * 14, py + Math.sin(angle) * 14, isHeavy ? 26 : 16, isHeavy ? 14 : 9);
    s.tweens.add({ targets: g, alpha: 0, duration: isHeavy ? 110 : 75, onComplete: () => g.destroy() });
  }

  attachBulletRibbon(bullet, color, width = 10, intervalMs = 26) {
    const s = this.scene;
    let prevX = bullet.x, prevY = bullet.y;
    const ev = s.time.addEvent({
      delay: intervalMs,
      repeat: 46,
      callback: () => {
        if (!bullet?.active) { ev.remove(); return; }
        const nx = bullet.x, ny = bullet.y;
        const g = s.add.graphics().setDepth(31).setBlendMode(Phaser.BlendModes.ADD);
        g.lineStyle(width * 0.52, color, 0.78);
        g.lineBetween(prevX, prevY, nx, ny);
        g.lineStyle(Math.max(1.5, width * 0.2), 0xffffff, 0.92);
        g.lineBetween(prevX, prevY, nx, ny);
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
        pts.push({
          x: Phaser.Math.Linear(ax, bx, t) + (Math.random() - 0.5) * jitter,
          y: Phaser.Math.Linear(ay, by, t) + (Math.random() - 0.5) * jitter
        });
      }
      pts.push({ x: bx, y: by });

      g.lineStyle(outerW * 2.1, col, alpha * 0.28);
      g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();

      g.lineStyle(outerW, col, alpha * 0.78);
      g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();

      g.lineStyle(coreW, 0xffffff, alpha);
      g.beginPath(); g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.strokePath();
      return pts;
    };

    const mainPts = drawFork(x1, y1, x2, y2, 7, 34, 6.5, 2.5, 1.0);
    if (mainPts.length > 3) {
      const mid = mainPts[Math.floor(mainPts.length / 2)];
      const ang = Math.atan2(y2 - y1, x2 - x1) + (Math.random() < 0.5 ? 0.85 : -0.85);
      drawFork(mid.x, mid.y, mid.x + Math.cos(ang) * 78, mid.y + Math.sin(ang) * 78, 4, 22, 3.2, 1.4, 0.72);
    }

    s.tweens.add({ targets: g, alpha: 0, duration: 155, onComplete: () => g.destroy() });

    if (hasTargetNode) {
      const thKey = s.textures.exists('fx_thunder_impact') ? 'fx_thunder_impact' : 'yantra_mandala_crisp';
      const pop = s.add.sprite(x2, y2, thKey).setDepth(49).setDisplaySize(120, 120);
      if (s.anims.exists('anime_thunder_impact')) {
        pop.play('anime_thunder_impact');
        pop.once('animationcomplete', () => pop.destroy());
      } else {
        s.tweens.add({ targets: pop, alpha: 0, duration: 170, onComplete: () => pop.destroy() });
      }
      const talisman = s.add.image(x2, y2, 'yantra_mandala_crisp')
        .setDepth(47).setBlendMode(Phaser.BlendModes.ADD).setTint(col).setDisplaySize(78, 78).setAlpha(0.88);
      s.tweens.add({ targets: talisman, angle: 120, scale: 1.35, alpha: 0, duration: 240, onComplete: () => talisman.destroy() });
    }
  }

  spawnMoonlightBeam(px, py, endX, endY, angle) {
    const s = this.scene;
    const dist = Phaser.Math.Distance.Between(px, py, endX, endY);
    const g = s.add.graphics().setDepth(48).setBlendMode(Phaser.BlendModes.ADD);

    g.lineStyle(40, 0x6366f1, 0.30); g.lineBetween(px, py, endX, endY);
    g.lineStyle(20, 0x38bdf8, 0.68); g.lineBetween(px, py, endX, endY);
    g.lineStyle(7, 0xffffff, 1.0); g.lineBetween(px, py, endX, endY);

    const nx = -Math.sin(angle);
    const ny = Math.cos(angle);
    g.lineStyle(3.2, 0xfde047, 0.88);
    g.beginPath();
    const steps = 38;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const wave = Math.sin(t * Math.PI * 11) * 18 * (1 - t * 0.2);
      const bx = Phaser.Math.Linear(px, endX, t) + nx * wave;
      const by = Phaser.Math.Linear(py, endY, t) + ny * wave;
      if (i === 0) g.moveTo(bx, by); else g.lineTo(bx, by);
    }
    g.strokePath();

    const gate = s.add.image(px, py, 'yantra_mandala_crisp')
      .setDepth(49).setBlendMode(Phaser.BlendModes.ADD).setTint(0x38bdf8).setDisplaySize(128, 128);
    s.tweens.add({ targets: [g, gate], alpha: 0, duration: 250, ease: 'Quad.easeOut', onComplete: () => { g.destroy(); gate.destroy(); } });
    s.tweens.add({ targets: gate, angle: 120, displayWidth: 168, displayHeight: 168, duration: 250 });

    for (let k = 1; k <= 3; k++) {
      const d = (dist * k) / 4;
      const rx = px + Math.cos(angle) * d;
      const ry = py + Math.sin(angle) * d;
      const ring = s.add.circle(rx, ry, 18, 0x38bdf8, 0).setDepth(49).setStrokeStyle(3, 0xffffff, 0.88);
      s.tweens.add({ targets: ring, radius: 54, alpha: 0, duration: 230, onComplete: () => ring.destroy() });
    }
    this.triggerShockwave(px + Math.cos(angle) * 140, py + Math.sin(angle) * 140, 0.26, 0.35, 0.28, 0.18, 0);
  }

  spawnExplosion(x, y, size, color, options = {}) {
    const s = this.scene;
    const firework = Boolean(options.firework);
    const lotus = Boolean(options.lotus);
    const shockwave = options.shockwave !== false && size >= 150;

    s.lightPulses.push({ x, y, r: size * 1.75, life: 0.34, maxLife: 0.34 });
    this.spawnGroundDecal(x, y, size * 0.72, 0x090508, 0.48);

    if (shockwave) {
      this.triggerShockwave(x, y, Math.min(0.85, size / 320), Math.min(0.62, size / 440), 0.38, firework ? 0.32 : 0.22, 0);
    }

    // Crisp outer Yantra pressure ring (no blurry Kenney white circle)
    const ring = s.add.circle(x, y, size * 0.16, color, 0)
      .setDepth(44).setStrokeStyle(4.5, color, 0.92);
    const ring2 = s.add.circle(x, y, size * 0.1, 0xffffff, 0)
      .setDepth(44).setStrokeStyle(2.5, 0xffffff, 0.95);

    const sheetKey = lotus && s.textures.exists('fx_lotus_burst')
      ? 'fx_lotus_burst'
      : s.textures.exists('fx_explosion_sheet') ? 'fx_explosion_sheet' : 'yantra_mandala_crisp';
    const animKey = lotus ? 'anime_lotus_burst' : 'anime_explosion';
    const burst = s.add.sprite(x, y, sheetKey).setDepth(45).setDisplaySize(size * 1.18, size * 1.18);
    if (s.anims.exists(animKey)) {
      burst.play(animKey);
      burst.once('animationcomplete', () => burst.destroy());
    } else {
      burst.setTint(color);
      s.tweens.add({ targets: burst, displayWidth: size, displayHeight: size, alpha: 0, duration: 300, onComplete: () => burst.destroy() });
    }

    s.tweens.add({ targets: ring, radius: size * 0.62, alpha: 0, duration: 340, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
    s.tweens.add({ targets: ring2, radius: size * 0.46, alpha: 0, duration: 240, ease: 'Quad.easeOut', onComplete: () => ring2.destroy() });

    if (firework) {
      const cols = [0xf472b6, 0xfacc15, 0x38bdf8, 0xa855f7, 0x4ade80];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
        const dist = size * (0.46 + Math.random() * 0.28);
        const star = s.add.image(x, y, 'fx_hit_cross')
          .setDepth(47).setBlendMode(Phaser.BlendModes.ADD).setTint(cols[i % cols.length]).setDisplaySize(32, 32);
        s.tweens.add({
          targets: star,
          x: x + Math.cos(a) * dist, y: y + Math.sin(a) * dist,
          alpha: 0, angle: 240, duration: 380 + (i % 3) * 60, ease: 'Cubic.easeOut',
          onComplete: () => star.destroy()
        });
      }
    }
    s.sparkEmitter?.explode(firework ? 24 : 12, x, y);
  }

  spawnNareeTidalUltimate(player) {
    const s = this.scene;
    const x = player.x, y = player.y;
    this.triggerShockwave(x, y, 0.92, 0.88, 0.6, 0.45, 0.22);

    const mandala = s.add.image(x, y, 'yantra_mandala_crisp')
      .setDepth(50).setBlendMode(Phaser.BlendModes.ADD).setTint(0x38bdf8).setDisplaySize(160, 160);
    s.tweens.add({
      targets: mandala, displayWidth: 960, displayHeight: 960, angle: 160, alpha: 0, duration: 640, ease: 'Cubic.easeOut',
      onComplete: () => mandala.destroy()
    });
    for (let w = 0; w < 3; w++) {
      s.time.delayedCall(w * 110, () => {
        if (!s.scene?.isActive()) return;
        const ring = s.add.circle(x, y, 40, 0x38bdf8, 0).setDepth(51).setStrokeStyle(6 - w, w === 0 ? 0xffffff : 0x38bdf8, 0.92);
        s.tweens.add({ targets: ring, radius: 660, alpha: 0, duration: 540, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
      });
    }
    this.spawnExplosion(x, y, 380, 0x38bdf8, { firework: true, lotus: true, shockwave: false });
  }

  spawnHanumanOrbitalStrike(tx, ty) {
    const s = this.scene;
    // Target telegraph reticle -> Orbital Celestial Flame Pillar -> Divine Slam!
    const reticle = s.add.image(tx, ty, 'yantra_mandala_crisp')
      .setDepth(20).setTint(0xf97316).setDisplaySize(260, 260).setAlpha(0.85);
    s.tweens.add({ targets: reticle, angle: 180, displayWidth: 320, displayHeight: 320, alpha: 0, duration: 280, onComplete: () => reticle.destroy() });

    s.time.delayedCall(120, () => {
      if (!s.scene?.isActive()) return;
      const beam = s.add.rectangle(tx, ty - 280, 118, 720, 0xf97316, 0.55)
        .setDepth(67).setBlendMode(Phaser.BlendModes.ADD).setStrokeStyle(4, 0xffffff, 0.9);
      s.tweens.add({ targets: beam, width: 12, alpha: 0, duration: 420, ease: 'Cubic.easeOut', onComplete: () => beam.destroy() });

      const slam = s.add.sprite(tx, ty, 'fx_divine_slam').setDepth(66).setTint(0xf97316).setDisplaySize(440, 440);
      if (s.anims.exists('anime_divine_slam')) {
        slam.play('anime_divine_slam');
        slam.once('animationcomplete', () => slam.destroy());
      } else {
        s.tweens.add({ targets: slam, alpha: 0, duration: 300, onComplete: () => slam.destroy() });
      }
      this.spawnExplosion(tx, ty, 380, 0xf97316, { firework: true, lotus: true, shockwave: true });
    });
  }

  spawnAncestorNova() {
    const s = this.scene;
    const x = s.player.x, y = s.player.y;

    this.triggerShockwave(x, y, 0.95, 0.88, 0.65, 0.65, 0.85);
    s.lightPulses.push({ x, y, r: 900, life: 0.65, maxLife: 0.65 });

    const mandala = s.add.image(x, y, 'yantra_mandala_crisp')
      .setDepth(50).setBlendMode(Phaser.BlendModes.ADD).setTint(0xf43f5e).setDisplaySize(160, 160);
    const innerMandala = s.add.image(x, y, 'guardian_giant')
      .setDepth(50).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(130, 130);
    const shockRing = s.add.circle(x, y, 60, 0xfde047, 0).setDepth(51).setStrokeStyle(5, 0xfde047, 0.95);

    s.tweens.add({ targets: mandala, displayWidth: 1120, displayHeight: 1120, angle: 180, alpha: 0, duration: 640, ease: 'Cubic.easeOut', onComplete: () => mandala.destroy() });
    s.tweens.add({ targets: innerMandala, displayWidth: 760, displayHeight: 760, angle: -240, alpha: 0, duration: 580, ease: 'Cubic.easeOut', onComplete: () => innerMandala.destroy() });
    s.tweens.add({ targets: shockRing, radius: 620, alpha: 0, duration: 480, ease: 'Quad.easeOut', onComplete: () => shockRing.destroy() });

    this.spawnExplosion(x, y, 420, 0xf43f5e, { firework: true, lotus: true, shockwave: false });

    s.time.delayedCall(90, () => {
      if (!s.scene?.isActive()) return;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const bx = x + Math.cos(a) * 235, by = y + Math.sin(a) * 235;
        this.spawnExplosion(bx, by, 210, i % 2 === 0 ? 0xf43f5e : 0xfacc15, { firework: i % 2 === 0, lotus: true, shockwave: false });
      }
      s.petalEmitter?.explode(32, x, y);
    });
  }

  spawnGuardianDescent(player, onWaveFn) {
    const s = this.scene;
    const gx = player.x, gy = player.y;

    this.triggerShockwave(gx, gy, 0.9, 0.78, 0.58, 0.5, 0.55);
    const beam = s.add.rectangle(gx, gy - 260, 124, 760, 0xfacc15, 0.48)
      .setDepth(67).setBlendMode(Phaser.BlendModes.ADD).setStrokeStyle(3, 0xffffff, 0.85);
    s.tweens.add({ targets: beam, width: 14, alpha: 0, duration: 540, ease: 'Cubic.easeIn', onComplete: () => beam.destroy() });

    const groundSeal = s.add.image(gx, gy, 'yantra_mandala_crisp')
      .setDepth(6).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfacc15).setDisplaySize(540, 540).setAlpha(0.82);
    s.tweens.add({ targets: groundSeal, angle: 240, alpha: 0, duration: 2400, onComplete: () => groundSeal.destroy() });

    const sigil = s.add.image(gx, gy, 'guardian_giant')
      .setDepth(68).setDisplaySize(160, 160).setAlpha(0.98);
    s.tweens.add({ targets: sigil, displayWidth: 440, displayHeight: 440, angle: 120, alpha: 0, duration: 2400, ease: 'Cubic.easeOut', onComplete: () => sigil.destroy() });

    for (let wave = 0; wave < 4; wave++) {
      s.time.delayedCall(wave * 520, () => {
        if (!player?.active) return;
        const wx = player.x, wy = player.y;
        const slamKey = s.textures.exists('fx_divine_slam') ? 'fx_divine_slam' : 'yantra_mandala_crisp';
        const slam = s.add.sprite(wx, wy, slamKey).setDepth(66).setDisplaySize(490, 490);
        if (s.anims.exists('anime_divine_slam')) {
          slam.play('anime_divine_slam');
          slam.once('animationcomplete', () => slam.destroy());
        } else {
          s.tweens.add({ targets: slam, alpha: 0, duration: 350, onComplete: () => slam.destroy() });
        }
        this.triggerShockwave(wx, wy, 0.72, 0.65, 0.42, 0.35, 0.25);
        this.spawnExplosion(wx, wy, 480, 0xfacc15, { firework: true, lotus: true, shockwave: false });
        onWaveFn?.(wx, wy);
      });
    }
  }
}
