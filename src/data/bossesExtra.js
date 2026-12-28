// src/data/bossesExtra.js
// Blood Lotus: Siam v2.0 — Remaining 5 Detailed Bosses (Stages 2, 4, 5, 6, 7) + Twin Yaksha Link

import { BOSS_DEFS, BOSS_STATES, TELEGRAPH_COLORS } from './bosses.js';

const angleTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);

export const EXTRA_BOSS_DEFS = {
  // STAGE 2: ขุนโจรผีตาโขนไซเบอร์ (Cyber Phi Ta Khon)
  cyber_phi_ta_khon: {
    id: 'cyber_phi_ta_khon',
    name: 'ขุนโจรผีตาโขนไซเบอร์',
    nameEn: 'Cyber Phi Ta Khon',
    maxHp: 3300,
    moveSpeed: 195,
    preferredRange: 250,
    telegraphScale: 1.0,
    phases: [
      {
        phase: 1,
        name: 'เงาหน้ากากนีออน',
        triggerHpRatio: 1.0,
        cloneCount: 3,
        attackPool: ['mirage_split', 'blink_slash', 'neon_fan_shot']
      },
      {
        phase: 2,
        name: 'โอเวอร์โหลดหน้ากาก',
        triggerHpRatio: 0.55,
        transitionDuration: 1.7,
        cloneCount: 4,
        telegraphScale: 0.85,
        cutInText: 'ผีตาโขนไซเบอร์: ปิดไฟตรอก... ทายให้ถูกว่าใครจริง!',
        onEnter: (ctrl) => {
          ctrl.cb.playSound?.('neon_overload');
          ctrl.cb.addTrauma?.(0.65);
          ctrl.cb.setAmbientDarkness?.(0.78);
          ctrl.sprite.setTint?.(0xff3355);
        },
        attackPool: ['mirage_split', 'blink_slash', 'neon_fan_shot']
      }
    ],
    attacks: {
      mirage_split: {
        id: 'mirage_split',
        telegraphDuration: 0.3,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.ELEMENTAL,
        radius: 110,
        attackDuration: 0.4,
        recovery: 1.35,
        parryable: false,
        weight: 2,
        prepare: (ctrl) => {
          ctrl.cb.setAmbientDarkness?.(0.92);
        },
        execute: (ctrl, player) => {
          const isP2 = ctrl.phase >= 2;
          ctrl.cb.setAmbientDarkness?.(isP2 ? 0.78 : 0.45);
          const count = ctrl.currentPhaseDef.cloneCount || 3;
          const anchorX = player?.x ?? ctrl.sprite.x;
          const anchorY = player?.y ?? ctrl.sprite.y;
          const radius = 260;
          const realSlot = Math.floor(Math.random() * count);
          const baseAng = Math.random() * Math.PI * 2;
          const clonePositions = [];

          for (let i = 0; i < count; i++) {
            const ang = baseAng + (i * Math.PI * 2) / count;
            const px = anchorX + Math.cos(ang) * radius;
            const py = anchorY + Math.sin(ang) * radius;
            if (i === realSlot) {
              ctrl.sprite.setPosition(px, py);
            } else {
              clonePositions.push({ x: px, y: py });
            }
          }
          ctrl.cb.spawnMirageClones?.(clonePositions, {
            stunOnHitSec: 0.65,
            realHasShadow: true,
            phase2GoldShots: isP2
          });
          ctrl.cb.playSound?.('holo_split');
        }
      },

      blink_slash: {
        id: 'blink_slash',
        telegraphDuration: 0.65,
        telegraphType: 'line',
        color: TELEGRAPH_COLORS.DANGER,
        length: 390,
        width: 44,
        attackDuration: 0.42,
        recovery: 1.05,
        parryable: true,
        weight: 3,
        prepare: (ctrl, player, ctx) => {
          ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
          ctx.startX = ctrl.sprite.x;
          ctx.startY = ctrl.sprite.y;
          ctx.step = 0;
          ctx.stepTimer = 0;
        },
        execute: (ctrl) => { ctrl.cb.playSound?.('cyber_blade'); },
        onUpdate: (ctrl, ctx, _elapsed, dt, player) => {
          ctx.stepTimer += dt;
          if (ctx.step === 0) {
            const nx = ctx.startX + Math.cos(ctx.angle) * 340;
            const ny = ctx.startY + Math.sin(ctx.angle) * 340;
            ctrl.sprite.setPosition(nx, ny);
            ctrl.cb.checkMeleeHit?.(nx, ny, 50, 22, { applyStatus: 'bleed' });
            ctx.step = 1;
            ctx.stepTimer = 0;
          } else if (ctx.step === 1 && ctx.stepTimer >= 0.22 && player) {
            const ang2 = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
            const nx2 = ctrl.sprite.x + Math.cos(ang2) * 280;
            const ny2 = ctrl.sprite.y + Math.sin(ang2) * 280;
            ctrl.sprite.setPosition(nx2, ny2);
            ctrl.cb.checkMeleeHit?.(nx2, ny2, 50, 22, { applyStatus: 'bleed' });
            ctrl.cb.playSound?.('cyber_blade');
            ctx.step = 2;
          }
        }
      },

      neon_fan_shot: {
        id: 'neon_fan_shot',
        telegraphDuration: 0.7,
        telegraphType: 'cone',
        color: TELEGRAPH_COLORS.ELEMENTAL,
        radius: 340,
        arcRad: Math.PI * 0.48,
        attackDuration: 0.25,
        recovery: 1.0,
        parryable: true,
        weight: 2,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.playSound?.('neon_throw');
          const blades = 5;
          const totalSpread = Math.PI * 0.44;
          for (let i = 0; i < blades; i++) {
            const frac = i / (blades - 1) - 0.5;
            ctrl.cb.spawnProjectile?.({
              x: ctrl.sprite.x,
              y: ctrl.sprite.y,
              angle: ctx.angle + frac * totalSpread,
              speed: 410,
              damage: 16,
              color: ctrl.phase >= 2 && i === 2 ? TELEGRAPH_COLORS.SAFE_GOLD : 0xff2ec4,
              shape: 'cyber_blade',
              parryable: true
            });
          }
        }
      }
    }
  },

  // STAGE 4: กระสือสมุทรกลืนเมือง (Abyssal Krasue)
  abyssal_krasue: {
    id: 'abyssal_krasue',
    name: 'กระสือสมุทรกลืนเมือง',
    nameEn: 'Abyssal Krasue',
    maxHp: 5600,
    moveSpeed: 165,
    preferredRange: 320,
    flying: true,
    telegraphScale: 1.0,
    phases: [
      {
        phase: 1,
        name: 'ผีลอยเหนือคุ้งน้ำ',
        triggerHpRatio: 1.0,
        attackPool: ['seeker_hearts', 'ripple_burst', 'tongue_lash']
      },
      {
        phase: 2,
        name: 'คลื่นวิญญาณหนุน',
        triggerHpRatio: 0.5,
        transitionDuration: 1.9,
        cutInText: 'กระสือสมุทร: น้ำขึ้นแล้ว... อย่าปล่อยมือจากแพ!',
        onEnter: (ctrl) => {
          ctrl.cb.playSound?.('flood_surge');
          ctrl.cb.setRaftSpeedScale?.(1.6);
          ctrl.cb.addTrauma?.(0.7);
        },
        attackPool: ['seeker_hearts', 'ripple_burst', 'tongue_lash']
      }
    ],
    attacks: {
      seeker_hearts: {
        id: 'seeker_hearts',
        telegraphDuration: 0.75,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.DANGER,
        radius: 100,
        attackDuration: 0.35,
        recovery: 1.25,
        parryable: true,
        weight: 3,
        execute: (ctrl) => {
          ctrl.cb.playSound?.('heart_pulse');
          const count = ctrl.phase >= 2 ? 5 : 3;
          for (let i = 0; i < count; i++) {
            const ang = (i * Math.PI * 2) / count;
            ctrl.cb.spawnProjectile?.({
              x: ctrl.sprite.x + Math.cos(ang) * 45,
              y: ctrl.sprite.y + Math.sin(ang) * 45,
              angle: ang,
              speed: 195,
              damage: 20,
              color: 0xff2b55,
              shape: 'seeker_heart',
              isSeekerHeart: true,
              homing: true,
              destructibleHp: 45,
              lifetimeSec: 5.5,
              parryable: true
            });
          }
        }
      },

      ripple_burst: {
        id: 'ripple_burst',
        telegraphDuration: 1.0,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.POISON,
        radius: 170,
        attackDuration: 1.4,
        recovery: 1.15,
        parryable: false,
        weight: 2,
        prepare: (_ctrl, _player, ctx) => { ctx.waves = 0; ctx.waveTimer = 0; },
        execute: (ctrl) => { ctrl.cb.playSound?.('water_whirlpool'); },
        onUpdate: (ctrl, ctx, _elapsed, dt) => {
          ctx.waveTimer += dt;
          if (ctx.waveTimer >= 0.4 && ctx.waves < 3) {
            ctx.waveTimer = 0;
            const ringRadius = 150 + ctx.waves * 135;
            ctrl.cb.spawnExpandingRing?.({
              x: ctrl.sprite.x,
              y: ctrl.sprite.y,
              maxRadius: ringRadius,
              speed: 260,
              thickness: 26,
              damage: 18,
              color: 0x39d98a,
              applyStatus: 'water'
            });
            ctx.waves += 1;
          }
        }
      },

      tongue_lash: {
        id: 'tongue_lash',
        telegraphDuration: 0.65,
        telegraphType: 'cone',
        color: TELEGRAPH_COLORS.DANGER,
        radius: 360,
        arcRad: Math.PI * 0.16,
        attackDuration: 0.22,
        recovery: 1.05,
        parryable: false,
        weight: 2,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.playSound?.('lash_whip');
          ctrl.cb.checkConeHit?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, Math.PI * 0.16, 360, 20, { applyStatus: 'water' });
          ctrl.cb.pullPlayerToward?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, Math.PI * 0.16, 360, 220);
        }
      }
    }
  },

  // STAGE 5: พญาเปรตห้าร่าง (Five-Faced Colossal Pret)
  colossal_pret: {
    id: 'colossal_pret',
    name: 'พญาเปรตห้าร่าง',
    nameEn: 'Five-Faced Colossal Pret',
    maxHp: 6800,
    moveSpeed: 95,
    preferredRange: 270,
    telegraphScale: 1.0,
    phases: [
      {
        phase: 1,
        name: 'ร่างหิวโซกลางบึง',
        triggerHpRatio: 1.0,
        attackPool: ['abyssal_slam', 'devour_swarm', 'wail_pulse']
      },
      {
        phase: 2,
        name: 'หิวกระหายคลั่ง (5 หน้าตื่น)',
        triggerHpRatio: 0.4,
        transitionDuration: 2.1,
        comboSlams: 3,
        cutInText: 'พญาเปรตห้าร่าง: แบ่งบุญ... แบ่งเนื้อมาให้ข้า!',
        onEnter: (ctrl) => {
          ctrl.cb.playSound?.('pret_roar');
          ctrl.cb.addTrauma?.(0.9);
          ctrl.cb.spawnHazard?.({ type: 'poison', x: ctrl.sprite.x, y: ctrl.sprite.y, radius: 220, duration: 8.0 });
        },
        attackPool: ['abyssal_slam', 'devour_swarm', 'wail_pulse']
      }
    ],
    attacks: {
      abyssal_slam: {
        id: 'abyssal_slam',
        telegraphDuration: 1.1,
        telegraphType: 'circles',
        color: TELEGRAPH_COLORS.DANGER,
        attackDuration: 0.9,
        recovery: 1.45,
        parryable: false,
        weight: 3,
        prepare: (ctrl, player, ctx) => {
          const hits = ctrl.currentPhaseDef.comboSlams || 1;
          ctx.slams = [];
          ctx.fired = 0;
          ctx.slamTimer = 0;
          if (hits === 1) {
            ctx.slams.push({ x: player.x, y: player.y, r: 120 });
          } else {
            ctx.slams.push(
              { x: player.x - 160, y: player.y + 40, r: 115 },
              { x: player.x + 160, y: player.y + 40, r: 115 },
              { x: player.x, y: player.y - 30, r: 145 }
            );
          }
          ctx.points = ctx.slams;
        },
        execute: (ctrl) => { ctrl.cb.playSound?.('giant_slam'); },
        onUpdate: (ctrl, ctx, _elapsed, dt) => {
          ctx.slamTimer += dt;
          if (ctx.fired < ctx.slams.length && ctx.slamTimer >= ctx.fired * 0.25) {
            const s = ctx.slams[ctx.fired];
            ctrl.cb.addTrauma?.(0.55);
            ctrl.cb.checkCircleHit?.(s.x, s.y, s.r, 32, { knockback: 300 });
            ctrl.cb.triggerLotusBulbs?.(s.x, s.y, s.r + 60);
            ctx.fired += 1;
          }
        }
      },

      devour_swarm: {
        id: 'devour_swarm',
        telegraphDuration: 1.2,
        telegraphType: 'cone',
        color: TELEGRAPH_COLORS.DANGER,
        radius: 420,
        arcRad: Math.PI * 0.42,
        attackDuration: 0.75,
        recovery: 1.35,
        parryable: false,
        weight: 2,
        prepare: (ctrl, player, ctx) => { ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y); },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.playSound?.('pret_inhale');
          const res = ctrl.cb.devourMinionsInCone?.(ctrl.sprite.x, ctrl.sprite.y, ctx.angle, Math.PI * 0.42, 420);
          if (res?.healed) {
            ctrl.hp = Math.min(ctrl.maxHp, ctrl.hp + res.healed);
            ctrl.cb.onBossHpChanged?.(ctrl.hp, ctrl.maxHp, ctrl.phase, { healed: res.healed });
          }
          if (res?.poisonBackfireDmg) {
            ctrl.takeDamage(res.poisonBackfireDmg, { source: 'poison_backfire' });
            ctrl.stagger(1.1);
          }
        }
      },

      wail_pulse: {
        id: 'wail_pulse',
        telegraphDuration: 0.9,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.POISON,
        radius: 260,
        attackDuration: 0.25,
        recovery: 1.15,
        parryable: false,
        weight: 2,
        execute: (ctrl) => {
          ctrl.cb.playSound?.('pret_wail');
          ctrl.cb.checkCircleHit?.(ctrl.sprite.x, ctrl.sprite.y, 260, 22, { knockback: 380, slowPct: 0.3, slowSec: 2.5 });
        }
      }
    }
  },

  // STAGE 6: ดร.เมฆา (ร่างทดลองจักรกล)
  dr_mekha_lab: {
    id: 'dr_mekha_lab',
    name: 'ดร.เมฆา (ร่างทดลองจักรกล)',
    nameEn: 'Dr. Mekha (Mech-Lab Form)',
    maxHp: 7400,
    moveSpeed: 150,
    preferredRange: 340,
    telegraphScale: 1.0,
    phases: [
      {
        phase: 1,
        name: 'เกราะไบโอ-อาคม',
        triggerHpRatio: 1.0,
        attackPool: ['hex_beam', 'bio_tank_breach', 'barrier_pulse']
      },
      {
        phase: 2,
        name: 'ปิดระบบจำกัดกำลัง',
        triggerHpRatio: 0.5,
        transitionDuration: 2.0,
        cutInText: 'ดร.เมฆา: พิสูจน์กันตรงนี้... วิทยาศาสตร์หรือไสยศาสตร์!',
        onEnter: (ctrl) => {
          ctrl.cb.playSound?.('lab_alarm');
          ctrl.cb.toggleLabLaserGates?.(true);
          ctrl.cb.addTrauma?.(0.8);
        },
        attackPool: ['hex_beam', 'spiral_overdrive', 'bio_tank_breach']
      }
    ],
    attacks: {
      hex_beam: {
        id: 'hex_beam',
        telegraphDuration: 1.0,
        telegraphType: 'line',
        color: TELEGRAPH_COLORS.DANGER,
        length: 920,
        width: 30,
        attackDuration: 0.45,
        recovery: 1.25,
        parryable: false,
        weight: 3,
        prepare: (ctrl, player, ctx) => {
          ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
          ctx.startX = ctrl.sprite.x;
          ctx.startY = ctrl.sprite.y;
        },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.playSound?.('hex_laser_fire');
          ctrl.cb.addTrauma?.(0.45);
          ctrl.cb.checkRayHit?.(ctx.startX, ctx.startY, ctx.angle, 920, 28, 30);
        }
      },

      bio_tank_breach: {
        id: 'bio_tank_breach',
        telegraphDuration: 1.0,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.ELEMENTAL,
        radius: 130,
        attackDuration: 0.3,
        recovery: 1.15,
        parryable: false,
        weight: 2,
        execute: (ctrl) => {
          ctrl.cb.playSound?.('tank_siren');
          ctrl.cb.spawnMinions?.('cyber_phiphong', ctrl.phase >= 2 ? 4 : 2, { x: ctrl.sprite.x, y: ctrl.sprite.y });
        }
      },

      barrier_pulse: {
        id: 'barrier_pulse',
        telegraphDuration: 0.7,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.SAFE_GOLD,
        radius: 95,
        attackDuration: 4.5,
        recovery: 0.9,
        parryable: false,
        weight: 2,
        execute: (ctrl) => {
          ctrl.cb.playSound?.('hex_shield_up');
          ctrl.frontShieldActive = true;
          ctrl.frontShieldDr = 0.7;
          ctrl.sprite.barrierActive = true;
          ctrl.cb.setBossShieldVfx?.(ctrl.sprite, true);
        },
        onEnd: (ctrl) => {
          ctrl.frontShieldActive = false;
          ctrl.frontShieldDr = 0;
          ctrl.sprite.barrierActive = false;
          ctrl.cb.setBossShieldVfx?.(ctrl.sprite, false);
        }
      },

      spiral_overdrive: {
        id: 'spiral_overdrive',
        telegraphDuration: 0.8,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.ELEMENTAL,
        radius: 135,
        attackDuration: 2.6,
        recovery: 1.35,
        parryable: true,
        weight: 3,
        prepare: (ctrl, _player, ctx) => {
          const corners = ctrl.options.labCorners || [
            { x: 420, y: 360 }, { x: 1980, y: 360 },
            { x: 1980, y: 1440 }, { x: 420, y: 1440 }
          ];
          const pick = corners[Math.floor(Math.random() * corners.length)];
          ctrl.sprite.setPosition(pick.x, pick.y);
          ctx.angle = 0;
          ctx.fireTimer = 0;
        },
        onUpdate: (ctrl, ctx, _elapsed, dt) => {
          ctx.angle += dt * 3.0;
          ctx.fireTimer += dt;
          if (ctx.fireTimer >= 0.14) {
            ctx.fireTimer = 0;
            for (let i = 0; i < 6; i++) {
              ctrl.cb.spawnProjectile?.({
                x: ctrl.sprite.x,
                y: ctrl.sprite.y,
                angle: ctx.angle + (i * Math.PI * 2) / 6,
                speed: 295,
                damage: 16,
                color: 0x3ad6ff,
                shape: 'cyber_orb',
                parryable: true
              });
            }
          }
        }
      }
    }
  },

  // STAGE 7: จตุรเทพยักษ์คู่ (Twin Cyber-Yaksha)
  yaksha_green: {
    id: 'yaksha_green',
    name: 'ยักษ์เขียวจักรกล (ทวารบาล)',
    nameEn: 'Green Cyber-Yaksha',
    maxHp: 4500,
    moveSpeed: 155,
    preferredRange: 170,
    telegraphScale: 1.0,
    phases: [
      { phase: 1, name: 'ทวารบาลประชิด', triggerHpRatio: 1.0, attackPool: ['bridge_cleaver', 'twin_resonance'] },
      { phase: 2, name: 'คลั่งสูญเสียคู่หู', isSecretPhase: true, canTrigger: () => false, attackPool: ['bridge_cleaver', 'twin_resonance'] }
    ],
    attacks: {
      bridge_cleaver: {
        id: 'bridge_cleaver',
        telegraphDuration: 0.85,
        telegraphType: 'line',
        color: TELEGRAPH_COLORS.DANGER,
        length: 620,
        width: 82,
        attackDuration: 0.3,
        recovery: 1.15,
        parryable: false,
        weight: 3,
        prepare: (ctrl, player, ctx) => {
          ctx.angle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
          ctx.startX = ctrl.sprite.x;
          ctx.startY = ctrl.sprite.y;
        },
        execute: (ctrl, _player, ctx) => {
          ctrl.cb.playSound?.('yaksha_slam');
          ctrl.cb.addTrauma?.(0.65);
          ctrl.cb.checkRayHit?.(ctx.startX, ctx.startY, ctx.angle, 620, 74, 34);
          if (ctrl.isEnraged) {
            for (let d = 100; d <= 580; d += 120) {
              ctrl.cb.spawnHazard?.({
                type: 'fire',
                x: ctx.startX + Math.cos(ctx.angle) * d,
                y: ctx.startY + Math.sin(ctx.angle) * d,
                radius: 56,
                duration: 4.0
              });
            }
          }
        }
      },
      twin_resonance: {
        id: 'twin_resonance',
        telegraphDuration: 1.1,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.ELEMENTAL,
        radius: 230,
        attackDuration: 0.3,
        recovery: 1.35,
        parryable: false,
        weight: 2,
        execute: (ctrl) => {
          ctrl.cb.playSound?.('twin_thunder');
          ctrl.cb.spawnTetherBlast?.(ctrl.sprite.x, ctrl.sprite.y, 230, 26);
        }
      }
    }
  },

  yaksha_red: {
    id: 'yaksha_red',
    name: 'ยักษ์แดงจักรกล (ลำแสงพิพากษา)',
    nameEn: 'Red Cyber-Yaksha',
    maxHp: 4500,
    moveSpeed: 135,
    preferredRange: 380,
    telegraphScale: 1.0,
    phases: [
      { phase: 1, name: 'ทวารบาลเลเซอร์', triggerHpRatio: 1.0, attackPool: ['twin_scissor_lasers', 'twin_resonance'] },
      { phase: 2, name: 'คลั่งสูญเสียคู่หู', isSecretPhase: true, canTrigger: () => false, attackPool: ['twin_scissor_lasers', 'twin_resonance'] }
    ],
    attacks: {
      twin_scissor_lasers: {
        id: 'twin_scissor_lasers',
        telegraphDuration: 0.9,
        telegraphType: 'cone',
        color: TELEGRAPH_COLORS.DANGER,
        radius: 760,
        arcRad: Math.PI * 0.55,
        attackDuration: 0.95,
        recovery: 1.25,
        parryable: false,
        weight: 3,
        prepare: (ctrl, player, ctx) => {
          ctx.centerAngle = angleTo(ctrl.sprite.x, ctrl.sprite.y, player.x, player.y);
          ctx.halfSpan = Math.PI * 0.28;
          ctx.tickTimer = 0;
        },
        execute: (ctrl) => { ctrl.cb.playSound?.('scissor_laser'); },
        onUpdate: (ctrl, ctx, elapsed, dt) => {
          const t = Math.min(1, elapsed / ctx.duration);
          const curSpan = ctx.halfSpan * (1 - t);
          const a1 = ctx.centerAngle + curSpan;
          const a2 = ctx.centerAngle - curSpan;
          const g = ctrl.attackGraphics;
          if (g) {
            g.clear();
            g.lineStyle(12, ctrl.isEnraged ? 0xff1122 : 0xff4b6e, 0.85);
            g.lineBetween(ctrl.sprite.x, ctrl.sprite.y, ctrl.sprite.x + Math.cos(a1) * 760, ctrl.sprite.y + Math.sin(a1) * 760);
            g.lineBetween(ctrl.sprite.x, ctrl.sprite.y, ctrl.sprite.x + Math.cos(a2) * 760, ctrl.sprite.y + Math.sin(a2) * 760);
          }
          ctx.tickTimer += dt;
          if (ctx.tickTimer >= 0.1) {
            ctx.tickTimer = 0;
            ctrl.cb.checkRayHit?.(ctrl.sprite.x, ctrl.sprite.y, a1, 760, 20, 20);
            ctrl.cb.checkRayHit?.(ctrl.sprite.x, ctrl.sprite.y, a2, 760, 20, 20);
          }
        }
      },
      twin_resonance: {
        id: 'twin_resonance',
        telegraphDuration: 1.1,
        telegraphType: 'ring',
        color: TELEGRAPH_COLORS.ELEMENTAL,
        radius: 230,
        attackDuration: 0.3,
        recovery: 1.35,
        parryable: false,
        weight: 2,
        execute: (ctrl) => {
          ctrl.cb.playSound?.('twin_thunder');
          ctrl.cb.spawnTetherBlast?.(ctrl.sprite.x, ctrl.sprite.y, 230, 26);
        }
      }
    }
  }
};

// Backwards-compatible aliases
EXTRA_BOSS_DEFS.five_faced_pret = EXTRA_BOSS_DEFS.colossal_pret;
EXTRA_BOSS_DEFS.dr_mekha_mech = EXTRA_BOSS_DEFS.dr_mekha_lab;

export const ALL_BOSS_DEFS = {
  ...BOSS_DEFS,
  ...EXTRA_BOSS_DEFS
};

export function linkTwinYaksha(greenCtrl, redCtrl) {
  const triggerEnrage = (survivor) => {
    if (!survivor || survivor.state === BOSS_STATES.DEAD || survivor.isEnraged) return;
    survivor.isEnraged = true;
    survivor.phase = 2;
    survivor.currentPhaseDef = { ...survivor.def.phases[1], telegraphScale: 0.7 };
    survivor.hp = Math.min(survivor.maxHp, survivor.hp + Math.round(survivor.maxHp * 0.2));
    survivor.sprite.setScale?.((survivor.sprite.scaleX || 1) * 1.18);
    survivor.sprite.setTint?.(0xff2a33);
    survivor.cb.playSound?.('yaksha_enrage');
    survivor.cb.showCutIn?.(`${survivor.def.name}: คลั่งแค้น!`, 2);
    survivor.cb.onBossHpChanged?.(survivor.hp, survivor.maxHp, 2, { enraged: true });
  };

  const origGreenDefeat = greenCtrl.cb.onBossDefeated;
  greenCtrl.cb.onBossDefeated = (c) => {
    origGreenDefeat?.(c);
    triggerEnrage(redCtrl);
  };

  const origRedDefeat = redCtrl.cb.onBossDefeated;
  redCtrl.cb.onBossDefeated = (c) => {
    origRedDefeat?.(c);
    triggerEnrage(greenCtrl);
  };
}
