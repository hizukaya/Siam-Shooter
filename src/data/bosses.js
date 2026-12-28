// src/data/bosses.js
// Blood Lotus: Siam v2.0 — Data-driven 8-Boss State Machine & Telegraph System (Static ES Module)

export const BOSS_STATES = Object.freeze({
  IDLE: 'IDLE',
  CHASE: 'CHASE',
  TELEGRAPH: 'TELEGRAPH',
  ATTACK: 'ATTACK',
  RECOVERY: 'RECOVERY',
  PHASE_TRANSITION: 'PHASE_TRANSITION',
  STAGGER: 'STAGGER',
  DEAD: 'DEAD'
});

export const TELEGRAPH_COLORS = Object.freeze({
  DANGER: 0xff2a44,      // พุ่งชน / ระเบิดพื้นที่
  ELEMENTAL: 0x3ad6ff,   // น้ำ / สายฟ้า / ลำแสง
  POISON: 0x9b51e0,      // พิษ / วิญญาณ
  SAFE_GOLD: 0xffd166,   // โซนปลอดภัย / แสงทอง True Ending
  PARRY_FLASH: 0xffffff  // จังหวะเตือน 0.25s สุดท้าย (Perfect Dash / ปัดพัด)
});

const angleTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
const randRange = (min, max) => min + Math.random() * (max - min);

export const BOSS_SPECS = {
  mutated_naga: {
    id: 'mutated_naga',
    spriteKey: 'mutated_naga',
    name: 'นาคกลายพันธุ์',
    hp: 1850,
    speed: 138,
    damage: 18,
    score: 600,
    money: 220,
    ranged: true,
    shootCooldown: 1.65,
    projColor: 0xfacc15,
    radius: 46,
    displaySize: 165,
    isMiniBoss: true,
    isBoss: true
  },
  cyber_phi_ta_khon: {
    id: 'cyber_phi_ta_khon',
    spriteKey: 'phi_ta_khon',
    name: 'ขุนโจรผีตาโขนไซเบอร์',
    hp: 2500,
    speed: 178,
    damage: 21,
    score: 950,
    money: 340,
    ranged: true,
    shootCooldown: 1.45,
    projColor: 0xec4899,
    tint: 0xf472b6,
    radius: 44,
    displaySize: 158,
    isBoss: true
  },
  possessed_vehicle: {
    id: 'possessed_vehicle',
    spriteKey: 'possessed_vehicle',
    name: 'แม่ย่านางรถ',
    hp: 3800,
    speed: 155,
    damage: 24,
    score: 1400,
    money: 450,
    ranged: true,
    shootCooldown: 1.45,
    projColor: 0xef4444,
    radius: 56,
    displaySize: 190,
    isBoss: true
  },
  abyssal_krasue: {
    id: 'abyssal_krasue',
    spriteKey: 'alien_krasue',
    name: 'กระสือสมุทรกลืนเมือง',
    hp: 4600,
    speed: 168,
    damage: 25,
    score: 1850,
    money: 560,
    ranged: true,
    shootCooldown: 1.35,
    projColor: 0x38bdf8,
    tint: 0x67e8f9,
    fromPond: true,
    radius: 48,
    displaySize: 174,
    isBoss: true
  },
  five_faced_pret: {
    id: 'five_faced_pret',
    spriteKey: 'pret_colossus',
    name: 'พญาเปรตห้าร่าง',
    hp: 5400,
    speed: 122,
    damage: 28,
    score: 2200,
    money: 680,
    ranged: true,
    shootCooldown: 1.4,
    projColor: 0xc084fc,
    tint: 0xd8b4fe,
    radius: 54,
    displaySize: 205,
    isBoss: true
  },
  dr_mekha_mech: {
    id: 'dr_mekha_mech',
    spriteKey: 'blood_lotus_deity',
    name: 'ดร.เมฆา (ร่างจักรกลแล็บ)',
    hp: 6200,
    speed: 145,
    damage: 28,
    score: 2600,
    money: 780,
    ranged: true,
    shootCooldown: 1.25,
    projColor: 0x38bdf8,
    tint: 0x7dd3fc,
    radius: 48,
    displaySize: 184,
    isBoss: true
  },
  twin_yaksha: {
    id: 'twin_yaksha',
    spriteKey: 'yak_guardian',
    name: 'จตุรเทพยักษ์คู่',
    hp: 3900,
    speed: 140,
    damage: 27,
    score: 1650,
    money: 500,
    ranged: true,
    shootCooldown: 1.4,
    projColor: 0xf97316,
    radius: 48,
    displaySize: 178,
    isBoss: true
  },
  yaksha_green: {
    id: 'yaksha_green',
    spriteKey: 'yak_guardian',
    name: 'ยักษ์เขียวจักรกล (ทวารบาล)',
    hp: 4500,
    speed: 155,
    damage: 30,
    score: 1750,
    money: 520,
    ranged: true,
    shootCooldown: 1.4,
    projColor: 0x22c55e,
    radius: 48,
    displaySize: 184,
    isBoss: true
  },
  yaksha_red: {
    id: 'yaksha_red',
    spriteKey: 'yak_guardian',
    name: 'ยักษ์แดงจักรกล (ลำแสงพิพากษา)',
    hp: 4500,
    speed: 135,
    damage: 28,
    score: 1750,
    money: 520,
    ranged: true,
    shootCooldown: 1.35,
    projColor: 0xef4444,
    tint: 0xef4444,
    radius: 48,
    displaySize: 184,
    isBoss: true
  },
  blood_lotus_deity: {
    id: 'blood_lotus_deity',
    spriteKey: 'blood_lotus_deity',
    name: 'เทพบุตรบัวโลหิต (ดร.เมฆา)',
    hp: 7600,
    speed: 152,
    damage: 30,
    score: 3600,
    money: 1100,
    ranged: true,
    shootCooldown: 1.15,
    projColor: 0xf43f5e,
    radius: 46,
    displaySize: 192,
    isBoss: true
  }
};

export const BOSS_RUSH_ORDER = [
  'mutated_naga',
  'cyber_phi_ta_khon',
  'possessed_vehicle',
  'abyssal_krasue',
  'five_faced_pret',
  'dr_mekha_mech',
  'twin_yaksha',
  'blood_lotus_deity'
];

// ============================================================================
// Complete 8-Boss State Machine Definitions (BOSS_DEFS)
// ============================================================================

const nagaDef = {
  id: 'mutated_naga',
  name: 'นาคกลายพันธุ์',
  nameEn: 'Mutant Naga',
  maxHp: 2400,
  moveSpeed: 135,
  preferredRange: 230,
  telegraphScale: 1.0,
  phases: [
    {
      phase: 1,
      name: 'อสูรกลางพายุ',
      triggerHpRatio: 1.0,
      attackPool: ['burrow_lunge', 'tail_tidal_swipe', 'venom_bolt_rain']
    },
    {
      phase: 2,
      name: 'เฟสคลั่งกลางพายุ',
      triggerHpRatio: 0.5,
      transitionDuration: 1.6,
      telegraphScale: 0.75,
      cutInText: 'นาคกลายพันธุ์: พิโรธกลางสายฝน!',
      onEnter: (ctrl) => {
        ctrl.cb.playSound?.('naga_roar');
        ctrl.cb.addTrauma?.(0.7);
        ctrl.cb.spawnLightningStorm?.({ intervalSec: 3.5 });
        ctrl.cb.spawnMinions?.('decoy_naga', 2, { x: ctrl.sprite.x, y: ctrl.sprite.y });
      },
      attackPool: ['burrow_lunge', 'tail_tidal_swipe', 'venom_bolt_rain']
    }
  ],
  attacks: {
    burrow_lunge: {
      id: 'burrow_lunge',
      telegraphDuration: 1.0,
      telegraphType: 'line',
      color: TELEGRAPH_COLORS.DANGER,
      length: 500,
      width: 58,
      attackDuration: 0.48,
      recovery: 1.2,
      parryable: false,
      weight: 3,
      prepare: (ctrl, player, ctx) => {
        ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
        ctx.startX = ctrl.sprite.x;
        ctx.startY = ctrl.sprite.y;
        ctx.targetX = ctx.startX + Math.cos(ctx.angle) * 460;
        ctx.targetY = ctx.startY + Math.sin(ctx.angle) * 460;
      },
      execute: (ctrl, _player, ctx) => {
        ctrl.cb.playSound?.('boss_lunge');
        ctrl.sprite.setAlpha?.(0.45);
        ctx.trailTimer = 0;
      },
      onUpdate: (ctrl, ctx, elapsed, dt) => {
        const t = Math.min(1, elapsed / ctx.duration);
        const nx = ctx.startX + (ctx.targetX - ctx.startX) * t;
        const ny = ctx.startY + (ctx.targetY - ctx.startY) * t;
        ctrl.sprite.setPosition(nx, ny);
        ctx.trailTimer += dt;
        if (ctx.trailTimer >= 0.08) {
          ctx.trailTimer = 0;
          ctrl.cb.spawnHazard?.({ type: 'water', x: nx, y: ny, radius: 55, duration: 5.5 });
        }
        ctrl.cb.checkMeleeHit?.(nx, ny, 48, 22, { element: 'water' });
      },
      onEnd: (ctrl) => {
        ctrl.sprite.setAlpha?.(1);
        ctrl.cb.addTrauma?.(0.3);
      }
    },
    tail_tidal_swipe: {
      id: 'tail_tidal_swipe',
      telegraphDuration: 0.75,
      telegraphType: 'cone',
      color: TELEGRAPH_COLORS.ELEMENTAL,
      radius: 195,
      arcRad: Math.PI,
      attackDuration: 0.2,
      recovery: 1.05,
      parryable: true,
      minDist: 0,
      maxDist: 260,
      weight: 2,
      prepare: (ctrl, player, ctx) => {
        ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
      },
      execute: (ctrl, _player, ctx) => {
        ctrl.cb.playSound?.('water_slash');
        ctrl.cb.spawnConeVfx?.({ x: ctrl.sprite.x, y: ctrl.sprite.y, angle: ctx.angle, radius: 195, arcRad: Math.PI, color: TELEGRAPH_COLORS.ELEMENTAL });
        ctrl.cb.checkConeHit?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, Math.PI, 195, 20, { applyStatus: 'water', knockback: 260 });
      }
    },
    venom_bolt_rain: {
      id: 'venom_bolt_rain',
      telegraphDuration: 0.9,
      telegraphType: 'circles',
      color: TELEGRAPH_COLORS.DANGER,
      attackDuration: 0.25,
      recovery: 1.3,
      parryable: false,
      weight: 2,
      prepare: (_ctrl, player, ctx) => {
        ctx.points = [{ x: player.x, y: player.y, r: 68 }];
        for (let i = 0; i < 4; i++) {
          const ang = Math.random() * Math.PI * 2;
          const d = randRange(110, 250);
          ctx.points.push({ x: player.x + Math.cos(ang) * d, y: player.y + Math.sin(ang) * d, r: 68 });
        }
      },
      execute: (ctrl, _player, ctx) => {
        ctrl.cb.playSound?.('poison_splash');
        ctrl.cb.addTrauma?.(0.35);
        for (const p of ctx.points) {
          ctrl.cb.checkCircleHit?.(p.x, p.y, p.r, 18, { applyStatus: 'poison' });
          ctrl.cb.spawnHazard?.({ type: 'water', x: p.x, y: p.y, radius: p.r, duration: 4.0 });
        }
      }
    }
  }
};

const songthaewDef = {
  id: 'possessed_vehicle',
  name: 'แม่ย่านางรถ',
  nameEn: 'Haunted Songthaew',
  maxHp: 4600,
  moveSpeed: 172,
  preferredRange: 290,
  telegraphScale: 1.0,
  phases: [
    {
      phase: 1,
      name: 'รถสองแถวผีสิง',
      triggerHpRatio: 1.0,
      attackPool: ['drift_sweep', 'ghost_boarding', 'nitro_ram']
    },
    {
      phase: 2,
      name: 'เที่ยวสุดท้ายนรก',
      triggerHpRatio: 0.45,
      transitionDuration: 1.8,
      leaveFireTrail: true,
      phantomLaneInterval: 8.0,
      cutInText: 'แม่ย่านางรถ: ค่าโดยสารคืนนี้คือชีวิตเจ้า!',
      onEnter: (ctrl) => {
        ctrl.cb.playSound?.('songthaew_horn_demon');
        ctrl.cb.addTrauma?.(0.85);
        ctrl.cb.spawnFireAura?.(ctrl.sprite, 0xff5a1f);
      },
      attackPool: ['drift_sweep', 'ghost_boarding', 'nitro_ram']
    }
  ],
  attacks: {
    drift_sweep: {
      id: 'drift_sweep',
      telegraphDuration: 0.95,
      telegraphType: 'curve',
      color: TELEGRAPH_COLORS.DANGER,
      attackDuration: 0.72,
      recovery: 1.3,
      parryable: false,
      weight: 3,
      prepare: (ctrl, player, ctx) => {
        const base = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
        ctx.startX = ctrl.sprite.x;
        ctx.startY = ctrl.sprite.y;
        ctx.targetX = player.x + Math.cos(base) * 160;
        ctx.targetY = player.y + Math.sin(base) * 160;
        const perp = base + (Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
        ctx.ctrlX = (ctx.startX + ctx.targetX) / 2 + Math.cos(perp) * 170;
        ctx.ctrlY = (ctx.startY + ctx.targetY) / 2 + Math.sin(perp) * 170;
        ctx.trailTimer = 0;
      },
      execute: (ctrl) => { ctrl.cb.playSound?.('tire_screech'); },
      onUpdate: (ctrl, ctx, elapsed, dt) => {
        const t = Math.min(1, elapsed / ctx.duration);
        const u = 1 - t;
        const nx = u * u * ctx.startX + 2 * u * t * ctx.ctrlX + t * t * ctx.targetX;
        const ny = u * u * ctx.startY + 2 * u * t * ctx.ctrlY + t * t * ctx.targetY;
        ctrl.sprite.setPosition(nx, ny);
        ctrl.cb.checkMeleeHit?.(nx, ny, 56, 26, { knockback: 320 });

        if (ctrl.cb.checkOilBarrelCollision?.(nx, ny, 60)) {
          ctrl.cb.addTrauma?.(0.75);
          ctrl.takeDamage(180, { source: 'oil_barrel' });
          ctrl.stagger(1.5);
          return;
        }
        if (ctrl.currentPhaseDef.leaveFireTrail) {
          ctx.trailTimer += dt;
          if (ctx.trailTimer >= 0.09) {
            ctx.trailTimer = 0;
            ctrl.cb.spawnHazard?.({ type: 'fire', x: nx, y: ny, radius: 48, duration: 4.5 });
          }
        }
      }
    },
    ghost_boarding: {
      id: 'ghost_boarding',
      telegraphDuration: 1.0,
      telegraphType: 'cone',
      color: TELEGRAPH_COLORS.POISON,
      radius: 170,
      arcRad: Math.PI * 0.7,
      attackDuration: 0.35,
      recovery: 1.15,
      parryable: false,
      weight: 2,
      prepare: (ctrl, player, ctx) => {
        ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y) + Math.PI;
      },
      execute: (ctrl, _player, ctx) => {
        ctrl.cb.playSound?.('ghost_wail');
        const count = ctrl.phase >= 2 ? 5 : 3;
        const sx = ctrl.sprite.x + Math.cos(ctx.angle) * 70;
        const sy = ctrl.sprite.y + Math.sin(ctx.angle) * 70;
        ctrl.cb.spawnMinions?.('passenger_spirit', count, { x: sx, y: sy });
      }
    },
    nitro_ram: {
      id: 'nitro_ram',
      telegraphDuration: 0.8,
      telegraphType: 'line',
      color: TELEGRAPH_COLORS.DANGER,
      length: 720,
      width: 72,
      attackDuration: 0.55,
      recovery: 1.45,
      parryable: false,
      weight: 2,
      prepare: (ctrl, player, ctx) => {
        ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
        ctx.startX = ctrl.sprite.x;
        ctx.startY = ctrl.sprite.y;
        ctx.targetX = ctx.startX + Math.cos(ctx.angle) * 690;
        ctx.targetY = ctx.startY + Math.sin(ctx.angle) * 690;
        ctx.trailTimer = 0;
      },
      execute: (ctrl) => { ctrl.cb.playSound?.('engine_roar'); },
      onUpdate: (ctrl, ctx, elapsed, dt) => {
        const t = Math.min(1, elapsed / ctx.duration);
        const nx = ctx.startX + (ctx.targetX - ctx.startX) * t;
        const ny = ctx.startY + (ctx.targetY - ctx.startY) * t;
        ctrl.sprite.setPosition(nx, ny);
        ctrl.cb.checkMeleeHit?.(nx, ny, 56, 30, { knockback: 380 });
        if (ctrl.currentPhaseDef.leaveFireTrail) {
          ctx.trailTimer += dt;
          if (ctx.trailTimer >= 0.08) {
            ctx.trailTimer = 0;
            ctrl.cb.spawnHazard?.({ type: 'fire', x: nx, y: ny, radius: 52, duration: 4.5 });
          }
        }
      }
    }
  }
};

export const BOSS_DEFS = {
  mutated_naga: nagaDef,
  mutant_naga: nagaDef,

  // STAGE 2: ขุนโจรผีตาโขนไซเบอร์
  cyber_phi_ta_khon: {
    id: 'cyber_phi_ta_khon',
    name: 'ขุนโจรผีตาโขนไซเบอร์',
    nameEn: 'Cyber Phi Ta Khon',
    maxHp: 2500,
    moveSpeed: 180,
    preferredRange: 250,
    telegraphScale: 1.0,
    phases: [
      { phase: 1, name: 'หน้ากากไบนารี', triggerHpRatio: 1.0, attackPool: ['blink_slash', 'neon_fan_shot', 'mirage_split'] },
      {
        phase: 2, name: 'หน้ากากโอเวอร์โหลด', triggerHpRatio: 0.55, transitionDuration: 1.5, telegraphScale: 0.8,
        cutInText: 'ผีตาโขนไซเบอร์: ทายสิร่างไหนของจริง! (ดูเงาใต้เท้า)',
        onEnter: (ctrl) => {
          ctrl.cb.playSound?.('yantra_cast');
          ctrl.cb.addTrauma?.(0.65);
          ctrl.cb.spawnMinions?.('phi_ta_khon_decoy', 3, { x: ctrl.sprite.x, y: ctrl.sprite.y });
        },
        attackPool: ['blink_slash', 'neon_fan_shot', 'mirage_split']
      }
    ],
    attacks: {
      blink_slash: {
        id: 'blink_slash', telegraphDuration: 0.65, telegraphType: 'line', color: TELEGRAPH_COLORS.DANGER,
        length: 480, width: 52, attackDuration: 0.3, recovery: 1.05, parryable: true, weight: 3,
        prepare: (ctrl, player, ctx) => {
          ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
          ctx.startX = ctrl.sprite.x; ctx.startY = ctrl.sprite.y;
          ctx.targetX = ctx.startX + Math.cos(ctx.angle) * 440; ctx.targetY = ctx.startY + Math.sin(ctx.angle) * 440;
        },
        execute: (ctrl) => { ctrl.cb.playSound?.('boss_lunge'); },
        onUpdate: (ctrl, ctx, elapsed) => {
          const t = Math.min(1, elapsed / ctx.duration);
          const nx = ctx.startX + (ctx.targetX - ctx.startX) * t;
          const ny = ctx.startY + (ctx.targetY - ctx.startY) * t;
          ctrl.sprite.setPosition(nx, ny);
          ctrl.cb.checkMeleeHit?.(nx, ny, 44, 22);
        }
      },
      neon_fan_shot: {
        id: 'neon_fan_shot', telegraphDuration: 0.7, telegraphType: 'cone', color: TELEGRAPH_COLORS.POISON,
        radius: 260, arcRad: Math.PI * 0.65, attackDuration: 0.25, recovery: 1.1, parryable: true, weight: 3,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.playSound?.('yantra_cast');
          for (let i = -2; i <= 2; i++) {
            ctrl.cb.spawnProjectile?.({ x: ctrl.sprite.x, y: ctrl.sprite.y, angle: ctx.angle + i * 0.22, speed: 360, damage: 18, color: 0xec4899, parryable: true });
          }
        }
      },
      mirage_split: {
        id: 'mirage_split', telegraphDuration: 0.75, telegraphType: 'ring', color: TELEGRAPH_COLORS.POISON,
        radius: 130, attackDuration: 0.2, recovery: 1.25, parryable: false, weight: 1,
        prepare: () => {},
        execute: (ctrl) => {
          ctrl.cb.spawnMinions?.('phi_ta_khon_decoy', ctrl.phase >= 2 ? 3 : 2, { x: ctrl.sprite.x, y: ctrl.sprite.y });
        }
      }
    }
  },

  possessed_vehicle: songthaewDef,
  haunted_songthaew: songthaewDef,

  // STAGE 4: กระสือสมุทรกลืนเมือง
  abyssal_krasue: {
    id: 'abyssal_krasue',
    name: 'กระสือสมุทรกลืนเมือง',
    nameEn: 'Abyssal Krasue',
    maxHp: 4600,
    moveSpeed: 168,
    preferredRange: 300,
    telegraphScale: 1.0,
    phases: [
      { phase: 1, name: 'หัวกระสือลอยน้ำ', triggerHpRatio: 1.0, attackPool: ['seeker_hearts', 'ripple_burst', 'tongue_lash'] },
      {
        phase: 2, name: 'น้ำวนกระสือสมุทร', triggerHpRatio: 0.5, transitionDuration: 1.6, telegraphScale: 0.85,
        cutInText: 'กระสือสมุทร: สายน้ำจักกลืนกินเจ้า!',
        onEnter: (ctrl) => { ctrl.cb.playSound?.('water_slash'); ctrl.cb.addTrauma?.(0.75); },
        attackPool: ['seeker_hearts', 'ripple_burst', 'tongue_lash']
      }
    ],
    attacks: {
      seeker_hearts: {
        id: 'seeker_hearts', telegraphDuration: 0.75, telegraphType: 'ring', color: TELEGRAPH_COLORS.DANGER,
        radius: 110, attackDuration: 0.25, recovery: 1.15, parryable: true, weight: 3,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          const n = ctrl.phase >= 2 ? 5 : 3;
          for (let i = 0; i < n; i++) {
            ctrl.cb.spawnProjectile?.({
              x: ctrl.sprite.x, y: ctrl.sprite.y, angle: ctx.angle + (i - (n - 1) / 2) * 0.42,
              speed: 240, damage: 20, color: 0x38bdf8, isSeekerHeart: true, parryable: true
            });
          }
        }
      },
      ripple_burst: {
        id: 'ripple_burst', telegraphDuration: 0.95, telegraphType: 'ring', color: TELEGRAPH_COLORS.ELEMENTAL,
        radius: 210, attackDuration: 0.35, recovery: 1.25, parryable: false, weight: 2,
        prepare: () => {},
        execute: (ctrl) => {
          ctrl.cb.playSound?.('water_slash');
          ctrl.cb.checkCircleHit?.(ctrl.sprite.x, ctrl.sprite.y, 210, 24, { applyStatus: 'water', knockback: 260 });
          ctrl.cb.spawnHazard?.({ type: 'water', x: ctrl.sprite.x, y: ctrl.sprite.y, radius: 140, duration: 5.0 });
        }
      },
      tongue_lash: {
        id: 'tongue_lash', telegraphDuration: 0.65, telegraphType: 'cone', color: TELEGRAPH_COLORS.DANGER,
        radius: 220, arcRad: Math.PI * 0.45, attackDuration: 0.2, recovery: 1.05, parryable: true, weight: 2,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.spawnConeVfx?.({ x: ctrl.sprite.x, y: ctrl.sprite.y, angle: ctx.angle, radius: 220, arcRad: Math.PI * 0.45, color: TELEGRAPH_COLORS.DANGER });
          ctrl.cb.checkConeHit?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, Math.PI * 0.45, 220, 24);
        }
      }
    }
  },

  // STAGE 5: พญาเปรตห้าร่าง
  five_faced_pret: {
    id: 'five_faced_pret',
    name: 'พญาเปรตห้าร่าง',
    nameEn: 'Five-Faced Colossal Pret',
    maxHp: 5400,
    moveSpeed: 122,
    preferredRange: 250,
    telegraphScale: 1.0,
    phases: [
      { phase: 1, name: 'เปรตอสุรกาย', triggerHpRatio: 1.0, attackPool: ['abyssal_slam', 'wail_pulse', 'devour_swarm'] },
      {
        phase: 2, name: 'ตื่นครบห้าพักตร์', triggerHpRatio: 0.4, transitionDuration: 1.8, telegraphScale: 0.82,
        cutInText: 'พญาเปรตห้าร่าง: ตื่นครบทั้งห้าหน้า! หลบคลื่นกระแทกซ้อน!',
        onEnter: (ctrl) => { ctrl.cb.playSound?.('ghost_wail'); ctrl.cb.addTrauma?.(0.85); },
        attackPool: ['abyssal_slam', 'wail_pulse', 'devour_swarm']
      }
    ],
    attacks: {
      abyssal_slam: {
        id: 'abyssal_slam', telegraphDuration: 1.05, telegraphType: 'circles', color: TELEGRAPH_COLORS.DANGER,
        attackDuration: 0.35, recovery: 1.4, parryable: false, weight: 3,
        prepare: (_ctrl, player, ctx) => {
          ctx.points = [{ x: player.x, y: player.y, r: 115 }];
          if (_ctrl.phase >= 2) {
            ctx.points.push({ x: player.x + 120, y: player.y - 60, r: 95 });
            ctx.points.push({ x: player.x - 120, y: player.y + 60, r: 95 });
          }
        },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.addTrauma?.(0.6);
          for (const p of ctx.points) {
            ctrl.cb.checkCircleHit?.(p.x, p.y, p.r, 28, { applyStatus: 'poison' });
            ctrl.cb.spawnHazard?.({ type: 'poison', x: p.x, y: p.y, radius: p.r, duration: 4.5 });
          }
        }
      },
      wail_pulse: {
        id: 'wail_pulse', telegraphDuration: 0.9, telegraphType: 'ring', color: TELEGRAPH_COLORS.POISON,
        radius: 260, attackDuration: 0.25, recovery: 1.2, parryable: false, weight: 2,
        prepare: () => {},
        execute: (ctrl) => {
          ctrl.cb.playSound?.('ghost_wail');
          ctrl.cb.checkCircleHit?.(ctrl.sprite.x, ctrl.sprite.y, 260, 22, { knockback: 320 });
        }
      },
      devour_swarm: {
        id: 'devour_swarm', telegraphDuration: 1.1, telegraphType: 'cone', color: TELEGRAPH_COLORS.DANGER,
        radius: 240, arcRad: Math.PI * 0.6, attackDuration: 0.3, recovery: 1.25, parryable: true, weight: 2,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.checkConeHit?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, Math.PI * 0.6, 240, 26);
          ctrl.cb.spawnMinions?.('lotus_crawler', 3, { x: ctrl.sprite.x, y: ctrl.sprite.y });
        }
      }
    }
  },

  // STAGE 6: ดร.เมฆา (ร่างจักรกลแล็บ)
  dr_mekha_mech: {
    id: 'dr_mekha_mech',
    name: 'ดร.เมฆา (ร่างจักรกลแล็บ)',
    nameEn: 'Dr. Mekha (Mech-Lab)',
    maxHp: 6200,
    moveSpeed: 145,
    preferredRange: 320,
    telegraphScale: 1.0,
    phases: [
      { phase: 1, name: 'แกนชีวเวท Sector-9', triggerHpRatio: 1.0, attackPool: ['hex_beam', 'bio_tank_breach', 'barrier_pulse'] },
      {
        phase: 2, name: 'เกราะหกเหลี่ยมไสยเวท', triggerHpRatio: 0.5, transitionDuration: 1.8, telegraphScale: 0.85,
        cutInText: 'ดร.เมฆา: เปิดเกราะหกเหลี่ยม! ใช้เลเซอร์เก้าแถว (#6) เจาะ!',
        onEnter: (ctrl) => {
          ctrl.sprite.barrierActive = true;
          ctrl.cb.playSound?.('yantra_cast');
          ctrl.cb.addTrauma?.(0.8);
        },
        attackPool: ['hex_beam', 'bio_tank_breach', 'barrier_pulse']
      }
    ],
    attacks: {
      hex_beam: {
        id: 'hex_beam', telegraphDuration: 0.8, telegraphType: 'line', color: TELEGRAPH_COLORS.ELEMENTAL,
        length: 760, width: 32, attackDuration: 0.25, recovery: 1.1, parryable: false, weight: 3,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.playSound?.('solar_beam_loop');
          ctrl.cb.checkRayHit?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, 760, 28, 28);
        }
      },
      bio_tank_breach: {
        id: 'bio_tank_breach', telegraphDuration: 1.0, telegraphType: 'ring', color: TELEGRAPH_COLORS.POISON,
        radius: 150, attackDuration: 0.25, recovery: 1.2, parryable: false, weight: 2,
        prepare: () => {},
        execute: (ctrl) => {
          ctrl.cb.spawnMinions?.('cyber_phiphong', 3, { x: ctrl.sprite.x, y: ctrl.sprite.y });
        }
      },
      barrier_pulse: {
        id: 'barrier_pulse', telegraphDuration: 0.7, telegraphType: 'ring', color: TELEGRAPH_COLORS.SAFE_GOLD,
        radius: 165, attackDuration: 0.35, recovery: 1.15, parryable: true, weight: 2,
        prepare: () => {},
        execute: (ctrl) => {
          ctrl.sprite.barrierActive = true;
          for (let i = 0; i < 10; i++) {
            ctrl.cb.spawnProjectile?.({ x: ctrl.sprite.x, y: ctrl.sprite.y, angle: (i * Math.PI * 2) / 10, speed: 300, damage: 18, color: 0x38bdf8, parryable: true });
          }
        }
      }
    }
  },

  // STAGE 7: จตุรเทพยักษ์คู่
  twin_yaksha: {
    id: 'twin_yaksha',
    name: 'จตุรเทพยักษ์คู่',
    nameEn: 'Twin Cyber-Yaksha',
    maxHp: 3900,
    moveSpeed: 140,
    preferredRange: 250,
    telegraphScale: 1.0,
    phases: [
      { phase: 1, name: 'ทวารบาลคู่สะพานพระราม', triggerHpRatio: 1.0, attackPool: ['bridge_cleaver', 'twin_resonance', 'scissor_lasers'] },
      {
        phase: 2, name: 'ยักษ์คู่คลั่งเพลิงโลหิต', triggerHpRatio: 0.35, transitionDuration: 1.5, leaveFireTrail: true,
        cutInText: 'ยักษ์ทวารบาลคลุ้มคลั่ง!',
        onEnter: (ctrl) => { ctrl.cb.addTrauma?.(0.8); },
        attackPool: ['bridge_cleaver', 'twin_resonance', 'scissor_lasers']
      }
    ],
    attacks: {
      bridge_cleaver: {
        id: 'bridge_cleaver', telegraphDuration: 0.85, telegraphType: 'line', color: TELEGRAPH_COLORS.DANGER,
        length: 440, width: 70, attackDuration: 0.25, recovery: 1.15, parryable: true, weight: 3,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.addTrauma?.(0.5);
          ctrl.cb.checkRayHit?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, 440, 62, 27);
        }
      },
      scissor_lasers: {
        id: 'scissor_lasers', telegraphDuration: 0.9, telegraphType: 'cone', color: TELEGRAPH_COLORS.DANGER,
        radius: 360, arcRad: 0.85, attackDuration: 0.3, recovery: 1.25, parryable: true, weight: 2,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          for (const off of [-0.25, 0, 0.25]) {
            ctrl.cb.spawnProjectile?.({ x: ctrl.sprite.x, y: ctrl.sprite.y, angle: ctx.angle + off, speed: 390, damage: 22, color: 0xf97316, parryable: true });
          }
        }
      },
      twin_resonance: {
        id: 'twin_resonance', telegraphDuration: 1.0, telegraphType: 'ring', color: TELEGRAPH_COLORS.DANGER,
        radius: 195, attackDuration: 0.25, recovery: 1.25, parryable: false, weight: 2,
        prepare: () => {},
        execute: (ctrl) => {
          ctrl.cb.addTrauma?.(0.6);
          ctrl.cb.checkCircleHit?.(ctrl.sprite.x, ctrl.sprite.y, 195, 26, { knockback: 320 });
        }
      }
    }
  },

  // STAGE 8: เทพบุตรบัวโลหิต ดร.เมฆา (3 เฟส)
  blood_lotus_deity: {
    id: 'blood_lotus_deity',
    name: 'เทพบุตรบัวโลหิต ดร.เมฆา',
    nameEn: 'Blood Lotus Deity Dr. Mekha',
    maxHp: 9000,
    moveSpeed: 155,
    preferredRange: 340,
    telegraphScale: 1.0,
    phases: [
      {
        phase: 1,
        name: 'จอมเวทแห่งสุริยคราส',
        triggerHpRatio: 1.0,
        attackPool: ['yantra_barrage', 'eclipse_step']
      },
      {
        phase: 2,
        name: 'บัวโลหิตเบ่งบาน',
        triggerHpRatio: 0.55,
        transitionDuration: 2.0,
        cutInText: 'ดร.เมฆา: บัวโลหิตกำลังเบ่งบาน!',
        onEnter: (ctrl) => {
          ctrl.cb.playSound?.('lotus_bloom_choir');
          ctrl.cb.addTrauma?.(0.9);
          ctrl.cb.setAmbientDarkness?.(0.8);
          ctrl.cb.spawnLotusFloorVfx?.(ctrl.sprite.x, ctrl.sprite.y);
        },
        attackPool: ['lotus_bullet_hell', 'blood_solar_rays', 'eclipse_step']
      },
      {
        phase: 3,
        name: 'อวตารนิพพานสีเลือด (True Ending)',
        isSecretPhase: true,
        reviveHpRatio: 0.75,
        transitionDuration: 2.4,
        cutInText: 'อวตารนิพพานสีเลือด — จงรับพลังทั้งหมดของสุริยคราส!',
        canTrigger: (ctrl) => (ctrl.options.loreCollected || 0) >= 8,
        onEnter: (ctrl) => {
          ctrl.cb.playSound?.('golden_eclipse_bgm');
          ctrl.cb.addTrauma?.(1.0);
          ctrl.cb.setAmbientDarkness?.(0.65);
          ctrl.cb.onTrueEndingPhaseUnlock?.();
        },
        attackPool: ['wheel_of_samsara', 'final_eclipse_burst', 'lotus_bullet_hell']
      }
    ],
    attacks: {
      yantra_barrage: {
        id: 'yantra_barrage', telegraphDuration: 0.6, telegraphType: 'ring', color: TELEGRAPH_COLORS.POISON,
        radius: 90, attackDuration: 0.9, recovery: 1.0, parryable: true, weight: 3,
        prepare: (ctrl, player, ctx) => {
          ctx.baseAngle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
          ctx.volleyCount = 0; ctx.volleyTimer = 0;
        },
        execute: (ctrl) => { ctrl.cb.playSound?.('yantra_cast'); },
        onUpdate: (ctrl, ctx, _elapsed, dt) => {
          ctx.volleyTimer += dt;
          if (ctx.volleyTimer >= 0.25 && ctx.volleyCount < 3) {
            ctx.volleyTimer = 0;
            for (let i = -2; i <= 2; i++) {
              ctrl.cb.spawnProjectile?.({
                x: ctrl.sprite.x, y: ctrl.sprite.y, angle: ctx.baseAngle + i * 0.26 + (ctx.volleyCount % 2 === 0 ? 0 : 0.13),
                speed: 340, damage: 18, color: 0xff3b7f, shape: 'yantra', parryable: true
              });
            }
            ctx.volleyCount += 1;
          }
        }
      },
      eclipse_step: {
        id: 'eclipse_step', telegraphDuration: 0.5, telegraphType: 'cone', color: TELEGRAPH_COLORS.DANGER,
        radius: 170, arcRad: Math.PI * 0.85, attackDuration: 0.2, recovery: 1.15, parryable: true, weight: 2,
        prepare: (ctrl, player, ctx) => {
          const behindAngle = (player.aimAngle ?? 0) + Math.PI;
          const destX = player.x + Math.cos(behindAngle) * 120;
          const destY = player.y + Math.sin(behindAngle) * 120;
          ctrl.sprite.setPosition(destX, destY);
          ctx.angle = angleTo(destX, destY, player.x, player.y);
          ctrl.cb.playSound?.('eclipse_warp');
        },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.spawnConeVfx?.({ x: ctrl.sprite.x, y: ctrl.sprite.y, angle: ctx.angle, radius: 170, arcRad: Math.PI * 0.85, color: TELEGRAPH_COLORS.DANGER });
          ctrl.cb.checkConeHit?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, Math.PI * 0.85, 170, 24);
        }
      },
      lotus_bullet_hell: {
        id: 'lotus_bullet_hell', telegraphDuration: 0.8, telegraphType: 'ring', color: TELEGRAPH_COLORS.DANGER,
        radius: 140, attackDuration: 3.2, recovery: 1.35, parryable: true, weight: 3,
        prepare: (_ctrl, _player, ctx) => { ctx.spiralAngle = 0; ctx.fireTimer = 0; },
        execute: (ctrl) => { ctrl.cb.playSound?.('lotus_spiral'); },
        onUpdate: (ctrl, ctx, _elapsed, dt) => {
          ctx.fireTimer += dt;
          ctx.spiralAngle += dt * 2.1;
          if (ctx.fireTimer >= 0.16) {
            ctx.fireTimer = 0;
            for (let i = 0; i < 8; i++) {
              ctrl.cb.spawnProjectile?.({
                x: ctrl.sprite.x, y: ctrl.sprite.y, angle: ctx.spiralAngle + (i * Math.PI * 2) / 8,
                speed: 245, damage: 16, color: 0xff2f6d, shape: 'lotus_petal', parryable: true
              });
            }
          }
        }
      },
      blood_solar_rays: {
        id: 'blood_solar_rays', telegraphDuration: 1.0, telegraphType: 'rays', color: TELEGRAPH_COLORS.DANGER,
        rayCount: 8, rayLength: 780, attackDuration: 4.0, recovery: 1.5, parryable: false, weight: 2,
        prepare: (ctrl, player, ctx) => {
          ctx.rayBaseAngle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y) + Math.PI / 8;
          ctx.tickTimer = 0;
        },
        execute: (ctrl) => { ctrl.cb.playSound?.('solar_beam_loop'); ctrl.cb.addTrauma?.(0.5); },
        onUpdate: (ctrl, ctx, _elapsed, dt) => {
          ctx.rayBaseAngle += dt * 0.62;
          const g = ctrl.attackGraphics;
          if (g) {
            g.clear();
            g.lineStyle(18, 0xff2a44, 0.35);
            for (let i = 0; i < 8; i++) {
              const ang = ctx.rayBaseAngle + (i * Math.PI * 2) / 8;
              g.lineBetween(ctrl.sprite.x, ctrl.sprite.y, ctrl.sprite.x + Math.cos(ang) * 780, ctrl.sprite.y + Math.sin(ang) * 780);
            }
            g.lineStyle(6, 0xffdde2, 0.95);
            for (let i = 0; i < 8; i++) {
              const ang = ctx.rayBaseAngle + (i * Math.PI * 2) / 8;
              g.lineBetween(ctrl.sprite.x, ctrl.sprite.y, ctrl.sprite.x + Math.cos(ang) * 780, ctrl.sprite.y + Math.sin(ang) * 780);
            }
          }
          ctx.tickTimer += dt;
          if (ctx.tickTimer >= 0.1) {
            ctx.tickTimer = 0;
            for (let i = 0; i < 8; i++) {
              ctrl.cb.checkRayHit?.(ctrl.sprite.x, ctrl.sprite.y, ctx.rayBaseAngle + (i * Math.PI * 2) / 8, 780, 22, 18);
            }
          }
        }
      },
      wheel_of_samsara: {
        id: 'wheel_of_samsara', telegraphDuration: 1.1, telegraphType: 'quadrants', color: TELEGRAPH_COLORS.DANGER,
        radius: 680, attackDuration: 0.45, recovery: 1.3, parryable: false, weight: 3,
        prepare: (ctrl, _player, ctx) => {
          ctx.centerX = ctrl.options.arenaCenter?.x ?? ctrl.sprite.x;
          ctx.centerY = ctrl.options.arenaCenter?.y ?? ctrl.sprite.y;
          ctx.safeQuadrant = Math.floor(Math.random() * 4);
        },
        execute: (ctrl, player, ctx) => {
          ctrl.cb.playSound?.('samsara_gong');
          ctrl.cb.addTrauma?.(0.8);
          if (player) {
            const ang = angleTo(ctx.centerX, ctx.centerY, player.x, player.y);
            const norm = (ang + Math.PI * 2) % (Math.PI * 2);
            const playerQuad = Math.floor(norm / (Math.PI / 2));
            if (playerQuad !== ctx.safeQuadrant && dist(ctx.centerX, ctx.centerY, player.x, player.y) <= 680) {
              ctrl.cb.damagePlayer?.(34, { source: 'wheel_of_samsara' });
            }
          }
          ctrl.cb.spawnQuadrantBurstVfx?.(ctx.centerX, ctx.centerY, 680, ctx.safeQuadrant);
        }
      },
      final_eclipse_burst: {
        id: 'final_eclipse_burst', telegraphDuration: 1.5, telegraphType: 'ring', color: TELEGRAPH_COLORS.SAFE_GOLD,
        radius: 280, attackDuration: 2.0, recovery: 2.5, parryable: true, weight: 2,
        prepare: (ctrl) => {
          const cx = ctrl.options.arenaCenter?.x ?? ctrl.sprite.x;
          const cy = ctrl.options.arenaCenter?.y ?? ctrl.sprite.y;
          ctrl.sprite.setPosition(cx, cy);
        },
        execute: (ctrl, _player, ctx) => {
          ctx.waveTimer = 0;
          ctrl.cb.playSound?.('final_eclipse_charge');
          ctrl.cb.addTrauma?.(0.95);
        },
        onUpdate: (ctrl, ctx, elapsed, dt) => {
          ctx.waveTimer += dt;
          if (ctx.waveTimer >= 0.35) {
            ctx.waveTimer = 0;
            const offset = elapsed * 1.4;
            for (let i = 0; i < 12; i++) {
              ctrl.cb.spawnProjectile?.({
                x: ctrl.sprite.x, y: ctrl.sprite.y, angle: offset + (i * Math.PI * 2) / 12,
                speed: 280, damage: 22, color: i % 2 === 0 ? 0xffd166 : 0xff2a44, shape: 'eclipse_orb', parryable: true
              });
            }
          }
        }
      }
    }
  }
};

export class BossController {
  constructor(scene, sprite, def, callbacks = {}, options = {}) {
    this.scene = scene;
    this.sprite = sprite;
    this.def = def;
    this.cb = callbacks;
    this.options = options;

    this.maxHp = Math.round(def.maxHp * (options.hpMultiplier || 1));
    this.hp = this.maxHp;
    this.phase = 1;
    this.currentPhaseDef = def.phases[0];
    this.state = BOSS_STATES.IDLE;
    this.stateTimer = 0;
    this.stateDuration = 0.6;
    this.invulnerable = false;
    this.damageMult = 1.0;

    this.activeAttack = null;
    this.attackCtx = {};
    this.lastAttackId = null;
    this.parryFlashed = false;
    this.phantomTimer = 0;
    this.facingAngle = 0;

    this.telegraphGraphics = scene?.add?.graphics ? scene.add.graphics().setDepth(5) : null;
    this.attackGraphics = scene?.add?.graphics ? scene.add.graphics().setDepth(15) : null;
  }

  get hpRatio() {
    return this.maxHp > 0 ? this.hp / this.maxHp : 0;
  }

  setState(nextState, duration = 0) {
    this.state = nextState;
    this.stateTimer = 0;
    this.stateDuration = duration;

    if (nextState !== BOSS_STATES.TELEGRAPH) {
      this.telegraphGraphics?.clear();
      this.parryFlashed = false;
      this.cb.onParryWindow?.(false, this);
    }
    if (nextState !== BOSS_STATES.ATTACK) {
      this.attackGraphics?.clear();
    }
    if (nextState === BOSS_STATES.DEAD) {
      this.clearVisuals();
      this.cb.onBossDefeated?.(this);
    }
  }

  takeDamage(rawAmount, meta = {}) {
    if (this.state === BOSS_STATES.DEAD || this.invulnerable) return 0;

    const dmg = Math.max(1, Math.round(rawAmount * this.damageMult));
    this.hp = Math.max(0, this.hp - dmg);
    this.cb.onBossHpChanged?.(this.hp, this.maxHp, this.phase, meta);

    if (this.hp <= 0) {
      const secretPhase = this.def.phases.find((p) => p.isSecretPhase && p.phase > this.phase);
      if (secretPhase && (!secretPhase.canTrigger || secretPhase.canTrigger(this))) {
        this.triggerPhaseTransition(secretPhase, true);
        return dmg;
      }
      this.setState(BOSS_STATES.DEAD);
      return dmg;
    }

    if (this.state !== BOSS_STATES.PHASE_TRANSITION) {
      const nextNormal = this.def.phases.find(
        (p) => !p.isSecretPhase && p.phase > this.phase && this.hpRatio <= p.triggerHpRatio
      );
      if (nextNormal) {
        this.triggerPhaseTransition(nextNormal, false);
      }
    }

    return dmg;
  }

  triggerPhaseTransition(targetPhaseDef, isRevive = false) {
    this.phase = targetPhaseDef.phase;
    this.currentPhaseDef = targetPhaseDef;
    this.invulnerable = true;
    this.activeAttack = null;

    if (isRevive && targetPhaseDef.reviveHpRatio) {
      this.hp = Math.round(this.maxHp * targetPhaseDef.reviveHpRatio);
      this.cb.onBossHpChanged?.(this.hp, this.maxHp, this.phase, { revive: true });
    }

    this.setState(BOSS_STATES.PHASE_TRANSITION, targetPhaseDef.transitionDuration || 1.8);
    if (targetPhaseDef.cutInText) {
      this.cb.showCutIn?.(targetPhaseDef.cutInText, targetPhaseDef.phase);
    }
    targetPhaseDef.onEnter?.(this);
  }

  enrageFromPartner() {
    if (this.state === BOSS_STATES.DEAD) return;
    this.hp = Math.min(this.maxHp, this.hp + Math.round(this.maxHp * 0.2));
    const p2 = this.def.phases.find((p) => p.phase === 2);
    if (p2 && this.phase < 2) this.triggerPhaseTransition(p2, false);
  }

  stagger(durationSec = 1.5) {
    if (this.state === BOSS_STATES.DEAD || this.state === BOSS_STATES.PHASE_TRANSITION) return;
    this.activeAttack = null;
    this.cb.playSound?.('boss_stagger');
    this.sprite.setTint?.(0xffd166);
    this.setState(BOSS_STATES.STAGGER, durationSec);
  }

  update(_time, delta, player) {
    if (!player || this.state === BOSS_STATES.DEAD) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stateTimer += dt;

    if (
      this.currentPhaseDef.phantomLaneInterval &&
      this.state !== BOSS_STATES.PHASE_TRANSITION &&
      this.state !== BOSS_STATES.STAGGER
    ) {
      this.phantomTimer += dt;
      if (this.phantomTimer >= this.currentPhaseDef.phantomLaneInterval) {
        this.phantomTimer = 0;
        this.cb.spawnPhantomLane?.({ y: player.y, damage: 24 });
      }
    }

    switch (this.state) {
      case BOSS_STATES.IDLE: {
        this.facingAngle = angleTo(this.sprite.x, this.sprite.y, player.x, player.y);
        if (this.stateTimer >= this.stateDuration) {
          this.setState(BOSS_STATES.CHASE, 0.6);
        }
        break;
      }

      case BOSS_STATES.CHASE: {
        const d = dist(this.sprite.x, this.sprite.y, player.x, player.y);
        const ang = angleTo(this.sprite.x, this.sprite.y, player.x, player.y);
        this.facingAngle = ang;
        const speed = this.def.moveSpeed * (this.phase >= 2 ? 1.15 : 1.0) * (this.options.speedMult || 1.0);
        if (d > this.def.preferredRange) {
          this.sprite.setPosition(
            this.sprite.x + Math.cos(ang) * speed * dt,
            this.sprite.y + Math.sin(ang) * speed * dt
          );
        }
        if (this.stateTimer >= this.stateDuration) {
          const attack = this.pickNextAttack(d);
          if (attack) this.startTelegraph(attack, player);
        }
        break;
      }

      case BOSS_STATES.TELEGRAPH: {
        const progress = Math.min(1, this.stateTimer / this.stateDuration);
        const remaining = this.stateDuration - this.stateTimer;

        if (!this.parryFlashed && remaining <= 0.25) {
          this.parryFlashed = true;
          this.cb.playSound?.('telegraph_cue');
          this.sprite.setTintFill?.(TELEGRAPH_COLORS.PARRY_FLASH);
          this.scene?.time?.delayedCall?.(90, () => this.sprite?.active && this.sprite.clearTint?.());
          if (this.activeAttack?.parryable !== false) {
            this.cb.onParryWindow?.(true, this);
          }
        }

        this.drawTelegraph(this.activeAttack, this.attackCtx, progress);

        if (this.stateTimer >= this.stateDuration) {
          this.startAttack(player);
        }
        break;
      }

      case BOSS_STATES.ATTACK: {
        this.activeAttack?.onUpdate?.(this, this.attackCtx, this.stateTimer, dt, player);
        if (this.state === BOSS_STATES.ATTACK && this.stateTimer >= this.stateDuration) {
          this.activeAttack?.onEnd?.(this, this.attackCtx);
          const recover = this.activeAttack?.recovery ?? 1.2;
          this.setState(BOSS_STATES.RECOVERY, recover);
        }
        break;
      }

      case BOSS_STATES.RECOVERY: {
        if (this.stateTimer >= this.stateDuration) {
          this.setState(BOSS_STATES.CHASE, randRange(0.45, 0.95));
        }
        break;
      }

      case BOSS_STATES.PHASE_TRANSITION: {
        if (this.stateTimer >= this.stateDuration) {
          this.invulnerable = false;
          this.setState(BOSS_STATES.CHASE, 0.4);
        }
        break;
      }

      case BOSS_STATES.STAGGER: {
        if (this.stateTimer >= this.stateDuration) {
          this.sprite.clearTint?.();
          this.setState(BOSS_STATES.CHASE, 0.5);
        }
        break;
      }
    }
  }

  pickNextAttack(distToPlayer) {
    const poolIds = this.currentPhaseDef.attackPool || [];
    const candidates = poolIds
      .map((id) => this.def.attacks[id])
      .filter((atk) => {
        if (!atk) return false;
        if (atk.minDist !== undefined && distToPlayer < atk.minDist) return false;
        if (atk.maxDist !== undefined && distToPlayer > atk.maxDist) return false;
        return true;
      });

    if (!candidates.length) return this.def.attacks[poolIds[0]];

    const weighted = candidates.map((atk) => ({
      atk,
      w: atk.id === this.lastAttackId ? (atk.weight || 1) * 0.35 : (atk.weight || 1)
    }));
    const total = weighted.reduce((sum, item) => sum + item.w, 0);
    let roll = Math.random() * total;
    for (const item of weighted) {
      roll -= item.w;
      if (roll <= 0) return item.atk;
    }
    return weighted[0].atk;
  }

  startTelegraph(attack, player) {
    this.activeAttack = attack;
    this.lastAttackId = attack.id;
    const scale = this.currentPhaseDef.telegraphScale ?? this.def.telegraphScale ?? 1.0;
    const dur = attack.telegraphDuration * scale;

    this.attackCtx = { duration: attack.attackDuration || 0.25 };
    attack.prepare?.(this, player, this.attackCtx);
    this.setState(BOSS_STATES.TELEGRAPH, dur);
  }

  startAttack(player = null) {
    const atk = this.activeAttack;
    if (!atk) {
      this.setState(BOSS_STATES.CHASE, 0.5);
      return;
    }
    this.setState(BOSS_STATES.ATTACK, atk.attackDuration || 0.25);
    atk.execute?.(this, player, this.attackCtx);
  }

  drawTelegraph(atk, ctx, progress) {
    const g = this.telegraphGraphics;
    if (!g) return;
    g.clear();
    const fillAlpha = 0.14 + progress * 0.32;
    const color = this.parryFlashed && atk.parryable !== false ? TELEGRAPH_COLORS.PARRY_FLASH : atk.color;

    g.fillStyle(color, fillAlpha);
    g.lineStyle(3, color, 0.9);

    switch (atk.telegraphType) {
      case 'line': {
        const len = atk.length || 450;
        const halfW = (atk.width || 56) / 2;
        const dx = Math.cos(ctx.angle);
        const dy = Math.sin(ctx.angle);
        const px = -dy * halfW;
        const py = dx * halfW;
        const sx = ctx.startX ?? this.sprite.x;
        const sy = ctx.startY ?? this.sprite.y;
        const ex = sx + dx * len;
        const ey = sy + dy * len;

        g.beginPath();
        g.moveTo(sx + px, sy + py);
        g.lineTo(ex + px, ey + py);
        g.lineTo(ex - px, ey - py);
        g.lineTo(sx - px, sy - py);
        g.closePath();
        g.fillPath();
        g.strokePath();
        break;
      }

      case 'cone': {
        const r = atk.radius || 180;
        const halfArc = (atk.arcRad || Math.PI) / 2;
        g.slice(this.sprite.x, this.sprite.y, r, ctx.angle - halfArc, ctx.angle + halfArc, false);
        g.fillPath();
        g.strokePath();
        break;
      }

      case 'circles': {
        for (const p of ctx.points || []) {
          g.strokeCircle(p.x, p.y, p.r);
          g.fillCircle(p.x, p.y, p.r * progress);
        }
        break;
      }

      case 'curve': {
        g.lineStyle(46, color, 0.16 + progress * 0.25);
        g.beginPath();
        g.moveTo(ctx.startX, ctx.startY);
        const steps = 16;
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const u = 1 - t;
          const x = u * u * ctx.startX + 2 * u * t * ctx.ctrlX + t * t * ctx.targetX;
          const y = u * u * ctx.startY + 2 * u * t * ctx.ctrlY + t * t * ctx.targetY;
          g.lineTo(x, y);
        }
        g.strokePath();
        break;
      }

      case 'ring': {
        const r = atk.radius || 140;
        g.strokeCircle(this.sprite.x, this.sprite.y, r);
        g.fillCircle(this.sprite.x, this.sprite.y, r * progress);
        break;
      }

      case 'rays': {
        g.lineStyle(4, color, 0.5 + progress * 0.5);
        const count = atk.rayCount || 8;
        const len = atk.rayLength || 780;
        for (let i = 0; i < count; i++) {
          const ang = ctx.rayBaseAngle + (i * Math.PI * 2) / count;
          g.lineBetween(this.sprite.x, this.sprite.y, this.sprite.x + Math.cos(ang) * len, this.sprite.y + Math.sin(ang) * len);
        }
        break;
      }

      case 'quadrants': {
        const r = atk.radius || 680;
        for (let q = 0; q < 4; q++) {
          const start = q * (Math.PI / 2);
          const end = start + Math.PI / 2;
          const qColor = q === ctx.safeQuadrant ? TELEGRAPH_COLORS.SAFE_GOLD : TELEGRAPH_COLORS.DANGER;
          g.fillStyle(qColor, q === ctx.safeQuadrant ? 0.16 : fillAlpha);
          g.lineStyle(3, qColor, 0.85);
          g.slice(ctx.centerX, ctx.centerY, r, start, end, false);
          g.fillPath();
          g.strokePath();
        }
        break;
      }
    }
  }

  clearVisuals() {
    this.telegraphGraphics?.clear();
    this.attackGraphics?.clear();
  }

  destroy() {
    this.telegraphGraphics?.destroy();
    this.attackGraphics?.destroy();
    this.telegraphGraphics = null;
    this.attackGraphics = null;
  }
}
