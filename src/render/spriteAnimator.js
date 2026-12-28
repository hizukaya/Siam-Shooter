// Bakes 24-frame articulated 2D character sprite sheets (6x4 grid: 6 Idle, 8 Walk/Run, 6 Attack, 2 Dash, 2 Hurt)
// Integrates real ASF-generated multi-pose frames (hero_asf_9f) when available and upgrades
// all remaining characters with multi-part articulated thigh/shin/torso/cloth kinematics.
import { buildEffekseerVfxAtlases } from './vfxEngine.js';

const CHARACTER_SPECS = [
  { key: 'hero', mode: 'walker', walkFps: 15, idleFps: 7, asfStrip: 'hero_asf_9f' },
  { key: 'hero_naree', mode: 'walker', walkFps: 15, idleFps: 8 },
  { key: 'hero_singha', mode: 'walker', walkFps: 15, idleFps: 7 },
  { key: 'npc_monk', mode: 'monk', walkFps: 8, idleFps: 5 },
  { key: 'kuman_cyber', mode: 'walker', walkFps: 16, idleFps: 8 },
  { key: 'yak_guardian', mode: 'walker', walkFps: 11, idleFps: 5 },
  { key: 'lotus_crawler', mode: 'crawler', walkFps: 16, idleFps: 7 },
  { key: 'cyber_phiphong', mode: 'floater', walkFps: 13, idleFps: 6 },
  { key: 'alien_krasue', mode: 'floater', walkFps: 15, idleFps: 8 },
  { key: 'water_phiphrai', mode: 'floater', walkFps: 13, idleFps: 7 },
  { key: 'phi_ta_khon', mode: 'walker', walkFps: 16, idleFps: 8 },
  { key: 'pret_colossus', mode: 'walker', walkFps: 11, idleFps: 5 },
  { key: 'mutated_naga', mode: 'serpent', walkFps: 13, idleFps: 7 },
  { key: 'possessed_vehicle', mode: 'vehicle', walkFps: 15, idleFps: 8 },
  { key: 'blood_lotus_deity', mode: 'floater', walkFps: 13, idleFps: 7 }
];

function drawBand(ctx, img, srcW, srcY, bandH, dstX, dstY, dstW, dstH, leanAngle = 0) {
  if (bandH <= 0.2) return;
  if (Math.abs(leanAngle) > 0.002) {
    ctx.save();
    ctx.translate(dstX + dstW / 2, dstY);
    ctx.rotate(leanAngle);
    ctx.drawImage(img, 0, srcY, srcW, bandH, -dstW / 2, 0, dstW, dstH);
    ctx.restore();
  } else {
    ctx.drawImage(img, 0, srcY, srcW, bandH, dstX, dstY, dstW, dstH);
  }
}

function drawSplitHalf(ctx, img, srcX, srcY, halfW, bandH, pivotX, pivotY, shiftX, shiftY, rot, scaleY = 1) {
  ctx.save();
  ctx.translate(pivotX + shiftX, pivotY + shiftY);
  if (Math.abs(rot) > 0.002) ctx.rotate(rot);
  ctx.scale(1, scaleY);
  ctx.drawImage(img, srcX, srcY, halfW, bandH, -halfW / 2, 0, halfW, bandH);
  ctx.restore();
}

function drawAsfHeroFrame(ctx, stripImg, fw, fh, frameIdx, ox, oy) {
  const cellSrc = stripImg.height; // 280x280 per ASF cell
  const srcCount = Math.max(1, Math.floor(stripImg.width / cellSrc));

  ctx.save();
  ctx.translate(ox + fw / 2, oy + fh / 2);

  // Frames 6..13: 8 authentic AI-generated ASF Run poses!
  if (frameIdx >= 6 && frameIdx <= 13) {
    const asfIdx = Math.min(srcCount - 2, frameIdx - 6);
    const phase = ((frameIdx - 6) / 8) * Math.PI * 2;
    const bounce = -Math.abs(Math.sin(phase)) * (fh * 0.014);
    ctx.translate(0, bounce);
    ctx.rotate(Math.sin(phase) * 0.025);
    ctx.drawImage(stripImg, asfIdx * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh / 2, fw, fh);
    ctx.restore();
    return;
  }

  // Frames 0..5: Organic breathing idle from ASF Frame 8 (neutral combat stance)
  const idleSlot = srcCount - 1;
  if (frameIdx < 6) {
    const p = (frameIdx / 6) * Math.PI * 2;
    const breath = Math.sin(p);
    ctx.translate(0, -breath * fh * 0.012);
    ctx.scale(1 + breath * 0.018, 1 - breath * 0.016);
    ctx.rotate(breath * 0.015);
    ctx.drawImage(stripImg, idleSlot * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh / 2, fw, fh);
    ctx.restore();
    return;
  }

  // Frames 14..19: 6-frame Expressive Combat Attack (Anticipation -> Explosive Strike -> Follow-Through -> Recover)
  if (frameIdx >= 14 && frameIdx <= 19) {
    const f = frameIdx - 14;
    const srcSlot = f === 1 || f === 2 ? 0 : idleSlot;
    const lean = [-0.11, -0.17, 0.22, 0.14, 0.05, -0.02][f];
    const sx = [0.95, 0.90, 1.18, 1.10, 1.03, 1.0][f];
    const sy = [1.05, 1.09, 0.87, 0.93, 0.98, 1.0][f];
    const dx = [-fw * 0.04, -fw * 0.07, fw * 0.11, fw * 0.06, fw * 0.02, 0][f];
    const dy = [fh * 0.02, fh * 0.04, -fh * 0.03, -fh * 0.01, 0, 0][f];
    ctx.translate(dx, dy);
    ctx.rotate(lean);
    ctx.scale(sx, sy);
    ctx.drawImage(stripImg, srcSlot * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh / 2, fw, fh);
    ctx.restore();
    return;
  }

  // Frames 20..21: Aerodynamic Dash Surge (using airborne stride pose!)
  if (frameIdx === 20 || frameIdx === 21) {
    const f = frameIdx - 20;
    const srcSlot = f === 0 ? Math.min(srcCount - 2, 3) : Math.min(srcCount - 2, 7);
    ctx.translate(fw * 0.06, -fh * 0.02);
    ctx.rotate(0.24 - f * 0.04);
    ctx.scale(1.16, 0.88);
    ctx.drawImage(stripImg, srcSlot * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh / 2, fw, fh);
    ctx.restore();
    return;
  }

  // Frames 22..23: Hurt Stagger Recoil
  const f = frameIdx - 22;
  ctx.translate(-fw * (0.06 - f * 0.02), fh * 0.025);
  ctx.rotate(-0.22 + f * 0.07);
  ctx.scale(0.91 + f * 0.04, 1.08 - f * 0.04);
  ctx.drawImage(stripImg, idleSlot * cellSrc, 0, cellSrc, cellSrc, -fw / 2, -fh / 2, fw, fh);
  ctx.restore();
}

function drawCharacterPose(ctx, img, ox, oy, w, h, frameIdx, mode) {
  ctx.save();
  ctx.translate(ox + w / 2, oy + h / 2);

  // Frames 14..19: 6-Frame Expressive Attack (Windup crouch -> Deep pull -> Strike lunge -> Arc -> Recover -> Ready)
  if (frameIdx >= 14 && frameIdx <= 19) {
    const f = frameIdx - 14;
    const lean = [-0.10, -0.18, 0.21, 0.14, 0.04, -0.02][f];
    const sx = [0.95, 0.89, 1.17, 1.08, 1.02, 1.0][f];
    const sy = [1.05, 1.10, 0.87, 0.94, 0.99, 1.0][f];
    const shiftX = [-w * 0.04, -w * 0.07, w * 0.10, w * 0.05, w * 0.01, 0][f];
    const shiftY = [h * 0.02, h * 0.04, -h * 0.025, 0, 0, 0][f];
    ctx.translate(shiftX, shiftY);
    ctx.rotate(lean);
    ctx.scale(sx, sy);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
    return;
  }

  // Frames 20..21: Aerodynamic Dash Lunge | Frames 22..23: Hurt Recoil
  if (frameIdx >= 20) {
    const isDash = frameIdx < 22;
    const f = frameIdx % 2;
    ctx.translate(isDash ? w * (0.06 - f * 0.02) : -w * (0.06 - f * 0.02), isDash ? -h * 0.02 : h * 0.025);
    ctx.rotate(isDash ? 0.24 - f * 0.05 : -0.22 + f * 0.07);
    ctx.scale(isDash ? 1.16 : 0.90, isDash ? 0.87 : 1.08);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
    return;
  }

  const slices = 28;
  const sliceH = h / slices;
  const isIdle = frameIdx < 6;
  const phase = isIdle ? (frameIdx / 6) * Math.PI * 2 : ((frameIdx - 6) / 8) * Math.PI * 2;

  if (isIdle) {
    // Organic ribcage breathing, subtle shoulder shift, and phase-lagged trailing cloth/tendril motion
    const breath = Math.sin(phase);
    const breathLift = -breath * h * 0.012;
    const chestScaleX = 1 + breath * 0.020;
    const chestScaleY = 1 - breath * 0.016;
    ctx.translate(0, mode === 'monk' ? breathLift * 0.7 : breathLift);
    ctx.rotate(Math.sin(phase) * (mode === 'floater' ? 0.028 : 0.014));
    ctx.scale(chestScaleX, chestScaleY);

    for (let s = 0; s < slices; s++) {
      const t = s / (slices - 1);
      const swayWeight = mode === 'floater'
        ? Math.pow(t, 1.35)
        : mode === 'serpent'
          ? Math.pow(t, 1.5)
          : Math.max(0, (t - 0.35) / 0.65) * 0.48;
      const dx = Math.sin(phase - t * 2.5) * (w * 0.022) * swayWeight;
      const srcY = s * sliceH;
      ctx.drawImage(img, 0, srcY, w, sliceH + 0.9, -w / 2 + dx, -h / 2 + srcY, w, sliceH + 0.9);
    }
    ctx.restore();
    return;
  }

  // Frames 6..13: Articulated 8-Frame Gait / Crawl / Float / Coil / Vehicle Cycle
  const isBiped = mode === 'walker' || mode === 'crawler';
  const strideSin = Math.sin(phase);
  const strideCos = Math.cos(phase);
  // Natural double-peak bounce per step cycle with subtle ground squash at contact
  const bounce = mode === 'vehicle'
    ? Math.sin(phase * 2) * (h * 0.018)
    : -Math.abs(strideSin) * (h * 0.038);
  const squashX = isBiped ? 1 + (1 - Math.abs(strideSin)) * 0.028 : 1;
  const squashY = isBiped ? 1 - (1 - Math.abs(strideSin)) * 0.024 : 1;
  const bodyTilt = mode === 'floater'
    ? strideSin * 0.065
    : mode === 'vehicle'
      ? Math.sin(phase * 2) * 0.025
      : strideSin * 0.045;

  ctx.translate(0, bounce);
  ctx.rotate(bodyTilt);
  ctx.scale(squashX, squashY);

  for (let s = 0; s < slices; s++) {
    const t = s / (slices - 1);
    const srcY = s * sliceH;

    if (isBiped && t >= 0.54) {
      // Articulated Thigh (0.54..0.75) + Hinged Lower Shin/Boot (0.75..1.0) Alternating Bilateral Stride
      const hipFrac = (t - 0.54) / 0.46;
      const kneeBend = Math.max(0, t - 0.74) / 0.26;
      const halfW = w / 2;

      const leftSwing = strideSin;
      const leftLift = Math.max(0, strideCos);
      const leftX = leftSwing * (w * 0.062) * hipFrac - kneeBend * leftLift * (w * 0.038);
      const leftY = -leftLift * (h * 0.042) * (0.45 * hipFrac + 0.55 * kneeBend);
      const leftRot = -leftSwing * 0.16 * hipFrac + kneeBend * leftLift * 0.22;

      const rightSwing = Math.sin(phase + Math.PI);
      const rightLift = Math.max(0, Math.cos(phase + Math.PI));
      const rightX = rightSwing * (w * 0.062) * hipFrac - kneeBend * rightLift * (w * 0.038);
      const rightY = -rightLift * (h * 0.042) * (0.45 * hipFrac + 0.55 * kneeBend);
      const rightRot = -rightSwing * 0.16 * hipFrac + kneeBend * rightLift * 0.22;

      // Draw whichever leg is trailing back slightly first for clean overlap
      if (leftSwing < rightSwing) {
        drawSplitHalf(ctx, img, 0, srcY, halfW + 1, sliceH + 0.9, -halfW / 2, -h / 2 + srcY, leftX, leftY, leftRot);
        drawSplitHalf(ctx, img, halfW, srcY, halfW, sliceH + 0.9, halfW / 2, -h / 2 + srcY, rightX, rightY, rightRot);
      } else {
        drawSplitHalf(ctx, img, halfW, srcY, halfW, sliceH + 0.9, halfW / 2, -h / 2 + srcY, rightX, rightY, rightRot);
        drawSplitHalf(ctx, img, 0, srcY, halfW + 1, sliceH + 0.9, -halfW / 2, -h / 2 + srcY, leftX, leftY, leftRot);
      }
      continue;
    }

    let dx = 0;
    let dy = 0;
    let rowScaleX = 1;
    let lean = 0;

    if (isBiped) {
      if (t < 0.24) {
        // Head counter-stabilizes against stride bounce
        dy = Math.abs(strideSin) * (h * 0.014);
        dx = strideSin * (w * 0.012);
      } else {
        // Upper torso & shoulder twist counter to legs
        const torsoWeight = Math.sin(((t - 0.24) / 0.30) * Math.PI);
        dx = -strideSin * (w * 0.032) * torsoWeight;
        rowScaleX = 1 + strideCos * 0.042 * torsoWeight;
        lean = -strideSin * 0.035 * torsoWeight;
      }
    } else if (mode === 'floater') {
      const flowWeight = Math.pow(t, 1.32);
      dx = Math.sin(phase - t * 3.1) * (w * 0.068) * flowWeight;
      dy = Math.cos(phase - t * 2.2) * (h * 0.022) * flowWeight;
      lean = Math.cos(phase - t * 2.6) * 0.04 * flowWeight;
    } else if (mode === 'serpent') {
      const coilWeight = Math.max(0, (t - 0.26) / 0.74);
      dx = Math.sin(phase - t * 3.8) * (w * 0.078) * coilWeight;
      lean = Math.cos(phase - t * 3.8) * 0.05 * coilWeight;
    } else if (mode === 'vehicle') {
      const wheelWeight = Math.max(0, (t - 0.56) / 0.44);
      dy = Math.sin(phase * 2 + s * 0.7) * (h * 0.016) * wheelWeight;
      dx = Math.cos(phase * 2) * (w * 0.015) * wheelWeight;
    } else if (mode === 'monk') {
      dx = strideSin * (w * 0.01) * t;
    }

    const dstW = w * rowScaleX;
    drawBand(ctx, img, w, srcY, sliceH + 0.9, -dstW / 2 + dx, -h / 2 + srcY + dy, dstW, sliceH + 0.9, lean);
  }

  ctx.restore();
}

export function buildAnimatedSpriteSheets(scene) {
  buildEffekseerVfxAtlases(scene);

  const cols = 6;
  const rows = 4; // 24 slots total: 0..5 idle, 6..13 walk, 14..19 attack, 20..21 dash, 22..23 hurt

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
