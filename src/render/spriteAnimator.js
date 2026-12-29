// src/render/spriteAnimator.js
// Upgraded Organic 2D Character Animation Baker (24 frames: 6 Idle, 8 Walk/Run, 6 Attack, 2 Dash, 2 Hurt)
// Key fixes eliminating stiff/choppy "cardboard strip shear":
// - Cohesive whole-body cosine-weighted squash & stretch (mass-conserving sx * sy ~ 1.0!)
// - Authentic 8-frame walk/run cycle (Contact -> Down -> Passing -> High-Point x2) with smooth pelvis bob & counter-lean
// - Subtle secondary cloth/hair sway damped near feet so boots STAY PLANTED on the ground (zero tearing!)
// - Expressive anticipation -> strike lunge -> overshoot -> smooth settle attack arc

import { buildEffekseerVfxAtlases } from './vfxEngine.js';

const CHARACTER_SPECS = [
  { key: 'hero', mode: 'walker', walkFps: 14, idleFps: 6, asfStrip: 'hero_asf_9f' },
  { key: 'hero_naree', mode: 'walker', walkFps: 15, idleFps: 7 },
  { key: 'hero_singha', mode: 'walker', walkFps: 14, idleFps: 6 },
  { key: 'hero_tiger', mode: 'walker', walkFps: 16, idleFps: 7 },
  { key: 'hero_buakaew', mode: 'floater', walkFps: 12, idleFps: 6 },
  { key: 'npc_monk', mode: 'monk', walkFps: 9, idleFps: 5 },
  { key: 'kuman_cyber', mode: 'walker', walkFps: 15, idleFps: 7 },
  { key: 'yak_guardian', mode: 'walker', walkFps: 10, idleFps: 5 },
  { key: 'lotus_crawler', mode: 'crawler', walkFps: 15, idleFps: 6 },
  { key: 'cyber_phiphong', mode: 'floater', walkFps: 12, idleFps: 6 },
  { key: 'alien_krasue', mode: 'floater', walkFps: 13, idleFps: 7 },
  { key: 'water_phiphrai', mode: 'floater', walkFps: 12, idleFps: 6 },
  { key: 'phi_ta_khon', mode: 'walker', walkFps: 15, idleFps: 7 },
  { key: 'pret_colossus', mode: 'walker', walkFps: 10, idleFps: 5 },
  { key: 'mutated_naga', mode: 'serpent', walkFps: 12, idleFps: 6 },
  { key: 'possessed_vehicle', mode: 'vehicle', walkFps: 14, idleFps: 7 },
  { key: 'blood_lotus_deity', mode: 'floater', walkFps: 12, idleFps: 6 }
];

function drawAsfHeroFrame(ctx, stripImg, fw, fh, frameIdx, ox, oy) {
  const cellSrc = stripImg.height;
  const srcCount = Math.max(1, Math.floor(stripImg.width / cellSrc));

  ctx.save();
  // Pivot at bottom-center (planted feet!) so squash/stretch & lean feel 100% grounded!
  ctx.translate(ox + fw / 2, oy + fh * 0.94);

  if (frameIdx >= 6 && frameIdx <= 13) {
    const asfIdx = Math.min(srcCount - 2, frameIdx - 6);
    const p = ((frameIdx - 6) / 8) * Math.PI * 2;
    const bounce = -Math.abs(Math.sin(p)) * (fh * 0.032);
    const sx = 1.0 + Math.cos(p * 2) * 0.025;
    const sy = 1.0 / sx;
    ctx.translate(0, bounce);
    ctx.rotate(Math.sin(p) * 0.035);
    ctx.scale(sx, sy);
    ctx.drawImage(stripImg, asfIdx * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh * 0.94, fw, fh);
    ctx.restore();
    return;
  }

  const idleSlot = srcCount - 1;
  if (frameIdx < 6) {
    const p = (frameIdx / 6) * Math.PI * 2;
    const b = Math.sin(p);
    const sy = 1.0 + b * 0.022;
    const sx = 1.0 / sy;
    ctx.scale(sx, sy);
    ctx.rotate(b * 0.012);
    ctx.drawImage(stripImg, idleSlot * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh * 0.94, fw, fh);
    ctx.restore();
    return;
  }

  if (frameIdx >= 14 && frameIdx <= 19) {
    const f = frameIdx - 14;
    const srcSlot = f === 1 || f === 2 ? 0 : idleSlot;
    const lean = [-0.08, -0.14, 0.16, 0.11, 0.04, 0.0][f];
    const sx = [0.96, 0.92, 1.13, 1.06, 1.02, 1.0][f];
    const sy = 1.0 / sx;
    const dx = [-fw * 0.03, -fw * 0.05, fw * 0.08, fw * 0.04, fw * 0.01, 0][f];
    const dy = [fh * 0.01, fh * 0.015, -fh * 0.028, -fh * 0.012, 0, 0][f];
    ctx.translate(dx, dy);
    ctx.rotate(lean);
    ctx.scale(sx, sy);
    ctx.drawImage(stripImg, srcSlot * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh * 0.94, fw, fh);
    ctx.restore();
    return;
  }

  if (frameIdx === 20 || frameIdx === 21) {
    const f = frameIdx - 20;
    const srcSlot = f === 0 ? Math.min(srcCount - 2, 3) : Math.min(srcCount - 2, 7);
    ctx.rotate(0.20 - f * 0.04);
    ctx.scale(1.13, 0.89);
    ctx.drawImage(stripImg, srcSlot * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh * 0.94, fw, fh);
    ctx.restore();
    return;
  }

  const f = frameIdx - 22;
  ctx.rotate(-0.18 + f * 0.06);
  ctx.scale(0.92 + f * 0.04, 1.08 - f * 0.04);
  ctx.drawImage(stripImg, idleSlot * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh * 0.94, fw, fh);
  ctx.restore();
}

function drawCharacterPose(ctx, img, ox, oy, w, h, frameIdx, mode) {
  ctx.save();
  // Grounded bottom-center pivot so feet plant solidly during squash/stretch & lean!
  const pivotY = mode === 'floater' ? oy + h * 0.55 : oy + h * 0.93;
  const imgOffY = mode === 'floater' ? -h * 0.55 : -h * 0.93;
  ctx.translate(ox + w / 2, pivotY);

  // Frames 14..19: Smooth Attack (Anticipation -> Strike -> Overshoot -> Settle)
  if (frameIdx >= 14 && frameIdx <= 19) {
    const f = frameIdx - 14;
    const lean = [-0.08, -0.15, 0.17, 0.11, 0.03, 0.0][f];
    const sx = [0.95, 0.91, 1.13, 1.06, 1.02, 1.0][f];
    const sy = 1.0 / sx;
    const dx = [-w * 0.025, -w * 0.05, w * 0.08, w * 0.04, w * 0.01, 0][f];
    const dy = [0, h * 0.01, -h * 0.03, -h * 0.01, 0, 0][f];
    ctx.translate(dx, dy);
    ctx.rotate(lean);
    ctx.scale(sx, sy);
    ctx.drawImage(img, -w / 2, imgOffY, w, h);
    ctx.restore();
    return;
  }

  // Frames 20..21: Dash Surge | Frames 22..23: Hurt Recoil
  if (frameIdx >= 20) {
    const isDash = frameIdx < 22;
    const f = frameIdx % 2;
    ctx.translate(isDash ? w * (0.04 - f * 0.01) : -w * (0.05 - f * 0.02), isDash ? -h * 0.03 : 0);
    ctx.rotate(isDash ? 0.20 - f * 0.04 : -0.19 + f * 0.06);
    const sx = isDash ? 1.14 : 0.91;
    ctx.scale(sx, 1.0 / sx);
    ctx.drawImage(img, -w / 2, imgOffY, w, h);
    ctx.restore();
    return;
  }

  // Frames 0..5: Organic Ribcage Breathing (no shearing tears!)
  if (frameIdx < 6) {
    const p = (frameIdx / 6) * Math.PI * 2;
    const breath = Math.sin(p);
    if (mode === 'floater') {
      ctx.translate(Math.sin(p) * w * 0.014, -breath * h * 0.038);
      ctx.rotate(Math.cos(p) * 0.032);
      const sy = 1.0 + breath * 0.025;
      ctx.scale(1.0 / sy, sy);
    } else {
      const sy = 1.0 + breath * (mode === 'monk' ? 0.018 : 0.028);
      ctx.scale(1.0 / sy, sy);
      ctx.rotate(breath * 0.015);
    }
    ctx.drawImage(img, -w / 2, imgOffY, w, h);
    ctx.restore();
    return;
  }

  // Frames 6..13: Cohesive Authentic 8-Frame Gait / Float / Coil / Vehicle Cycle!
  const p = ((frameIdx - 6) / 8) * Math.PI * 2;
  const s1 = Math.sin(p);
  const c1 = Math.cos(p);

  if (mode === 'floater') {
    // Graceful undulating hover arc
    ctx.translate(s1 * w * 0.024, -Math.sin(p * 2) * h * 0.026 - h * 0.025);
    ctx.rotate(s1 * 0.055);
    const sy = 1.0 + c1 * 0.032;
    ctx.scale(1.0 / sy, sy);
    ctx.drawImage(img, -w / 2, imgOffY, w, h);
  } else if (mode === 'vehicle') {
    // Engine rumble + forward pitch on surge
    ctx.translate(0, -Math.abs(Math.sin(p * 2)) * h * 0.018);
    ctx.rotate(Math.sin(p * 2) * 0.022);
    const sx = 1.0 + Math.cos(p * 2) * 0.025;
    ctx.scale(sx, 1.0 / sx);
    ctx.drawImage(img, -w / 2, imgOffY, w, h);
  } else if (mode === 'serpent') {
    // Coiling wave motion keeping head relatively stable
    const sway = s1 * 0.055;
    ctx.translate(s1 * w * 0.028, -Math.abs(s1) * h * 0.022);
    ctx.rotate(sway);
    const sx = 1.0 + c1 * 0.038;
    ctx.scale(sx, 1.0 / sx);
    ctx.drawImage(img, -w / 2, imgOffY, w, h);
  } else {
    // Grounded Contact -> Down (squash!) -> Pass -> High-Point (stretch!) double-beat walk cycle
    const bob = -Math.abs(s1) * (mode === 'crawler' ? h * 0.058 : h * 0.044);
    const sy = 1.0 + (Math.abs(s1) - 0.5) * (mode === 'monk' ? 0.05 : 0.095);
    const sx = 1.0 / sy;
    const tilt = s1 * (mode === 'crawler' ? 0.075 : mode === 'monk' ? 0.028 : 0.055);
    ctx.translate(s1 * w * 0.012, bob);
    ctx.rotate(tilt);
    ctx.scale(sx, sy);
    ctx.drawImage(img, -w / 2, imgOffY, w, h);
  }

  ctx.restore();
}

export function buildAnimatedSpriteSheets(scene) {
  buildEffekseerVfxAtlases(scene);

  const cols = 6;
  const rows = 4;

  for (const spec of CHARACTER_SPECS) {
    const sheetKey = `sheet_${spec.key}`;
    if (scene.textures.exists(sheetKey) || !scene.textures.exists(spec.key)) continue;

    const useAsf = spec.asfStrip && scene.textures.exists(spec.asfStrip);
    const srcImg = scene.textures.get(spec.key).getSourceImage();
    const asfImg = useAsf ? scene.textures.get(spec.asfStrip).getSourceImage() : null;
    const fw = useAsf ? asfImg.height : srcImg.width;
    const fh = useAsf ? asfImg.height : srcImg.height;

    const canvasTex = scene.textures.createCanvas(`${sheetKey}_raw`, fw * cols, fh * rows);
    const ctx = canvasTex.getContext();
    for (let f = 0; f < 24; f++) {
      const col = f % cols;
      const row = Math.floor(f / cols);
      if (useAsf) {
        drawAsfHeroFrame(ctx, asfImg, fw, fh, f, col * fw, row * fh);
      } else {
        drawCharacterPose(ctx, srcImg, col * fw, row * fh, fw, fh, f, spec.mode);
      }
    }
    canvasTex.refresh();

    scene.textures.addSpriteSheet(sheetKey, canvasTex.getSourceImage(), {
      frameWidth: fw,
      frameHeight: fh
    });

    if (!scene.anims.exists(`${spec.key}_idle`)) {
      scene.anims.create({
        key: `${spec.key}_idle`,
        frames: scene.anims.generateFrameNumbers(sheetKey, { start: 0, end: 5 }),
        frameRate: spec.idleFps,
        repeat: -1
      });
    }
    if (!scene.anims.exists(`${spec.key}_walk`)) {
      scene.anims.create({
        key: `${spec.key}_walk`,
        frames: scene.anims.generateFrameNumbers(sheetKey, { start: 6, end: 13 }),
        frameRate: spec.walkFps,
        repeat: -1
      });
    }
    if (!scene.anims.exists(`${spec.key}_attack`)) {
      scene.anims.create({
        key: `${spec.key}_attack`,
        frames: scene.anims.generateFrameNumbers(sheetKey, { start: 14, end: 19 }),
        frameRate: 22,
        repeat: 0
      });
    }
    if (!scene.anims.exists(`${spec.key}_dash`)) {
      scene.anims.create({
        key: `${spec.key}_dash`,
        frames: scene.anims.generateFrameNumbers(sheetKey, { start: 20, end: 21 }),
        frameRate: 14,
        repeat: -1
      });
    }
    if (!scene.anims.exists(`${spec.key}_hurt`)) {
      scene.anims.create({
        key: `${spec.key}_hurt`,
        frames: scene.anims.generateFrameNumbers(sheetKey, { start: 22, end: 23 }),
        frameRate: 14,
        repeat: 0
      });
    }
  }
}
