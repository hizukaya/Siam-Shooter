// src/data/heroes.js
// Blood Lotus: Siam v2.0 — 4 Playable Exorcist Archetypes, Signature Weapons & Ultimates

import { ELEMENTS } from './weapons.js';

export const HERO_SIGNATURE_WEAPONS = {
  alms_bowl: {
    id: 'alms_bowl',
    name: 'บาตรสะกดวิญญาณ',
    nameEn: 'Spirit-Binding Alms Bowl',
    category: 'melee',
    element: ELEMENTS.SPIRIT,
    damage: 36,
    fireRate: 1.5,
    range: 190,
    arcDeg: 360,
    knockback: 260,
    magSize: Infinity,
    reloadTime: 0
  },
  takrut_laser: {
    id: 'takrut_laser',
    name: 'ปืนเลเซอร์ตะกรุด',
    nameEn: 'Takrut Laser Rifle',
    category: 'firearm',
    element: ELEMENTS.LIGHTNING,
    damage: 22,
    fireRate: 6.2,
    range: 620,
    pierce: 1,
    magSize: 36,
    reloadTime: 1.25
  }
};

export const HEROES = [
  {
    id: 'captain_siam',
    runtimeId: 'hero',
    spriteKey: 'hero',
    name: 'ผู้กองสยาม',
    nameEn: 'Captain Siam',
    archetype: 'Balanced Frontliner',
    title: 'หัตถ์ยันต์จตุรทิศ • อดีตศิษย์ร่วมสำนักดร.เมฆา',
    desc: 'HP 135 • ไว 270 • เริ่มพร้อมพัดเหล็กยันต์ + ปืนคู่ตะกรุด | Passive: ฟาดพัดปัดกระสุนศัตรู & ชาร์จตบะแตก | [Q]: ท้าวเวสสุวรรณทุบคลื่นทอง 360° + โล่ทอง',
    hp: 145,
    maxHp: 145,
    speed: 275,
    moveSpeed: 275,
    dashCd: 0.85,
    dashMult: 0.95,
    critBonus: 0.06,
    dmgBonus: 0.08,
    startWeapons: [0, 2],
    activeWeapon: 0,
    startingWeapons: ['yantra_fan', 'takrut_pistols'],
    maxDrones: 1,
    passiveId: 'focused_mind',
    passive: {
      id: 'focused_mind',
      name: 'จิตตั้งมั่น',
      desc: 'ฟาดพัดเหล็กยันต์ปัดกระสุนศัตรูได้ และเติมเกจ Fever',
      parryFeverGain: 12
    },
    ultimateName: 'ท้าวเวสสุวรรณทุบพิภพ',
    ultimate: {
      id: 'thao_wessuwan',
      name: 'ท้าวเวสสุวรรณ',
      cooldown: 22,
      desc: 'ทุบกระบองยักษ์เปิดคลื่นกระแทก 360° และสร้างเกราะทอง',
      execute: (ctx) => {
        ctx.playSound?.('wessuwan_slam');
        ctx.addTrauma?.(0.9);
        ctx.spawnShockwave?.(ctx.player.x, ctx.player.y, 380, 260, 0xffd166);
        ctx.grantShield?.(45, 6.0);
      }
    }
  },
  {
    id: 'shaman_naree',
    runtimeId: 'hero_naree',
    spriteKey: 'hero_naree',
    name: 'หมอผีนารี',
    nameEn: 'Shaman Naree',
    archetype: 'Glass-Cannon Crit',
    title: 'คมมีดยันต์ดำ • น้องสาวบุญธรรมของเมฆา',
    desc: 'HP 105 • ไว 315 • เริ่มพร้อมลูกซองเกลือเสก + มีดหมอคู่ | Passive: Dash ไวขึ้น 25% และทิ้งเงาหมอกพิษ | [Q]: แม่ธรณีบีบมวยผมซัดน้ำท่วมจอ (Wet ทั้งฉาก)',
    hp: 108,
    maxHp: 108,
    speed: 318,
    moveSpeed: 318,
    dashCd: 0.675,
    dashMult: 0.75,
    critBonus: 0.16,
    dmgBonus: 0.10,
    startWeapons: [3, 1],
    activeWeapon: 3,
    startingWeapons: ['salt_shotgun', 'ritual_knife'],
    maxDrones: 1,
    passiveId: 'shadow_of_the_lost',
    passive: {
      id: 'shadow_of_the_lost',
      name: 'เงาสัมภเวสี',
      desc: 'Dash ทิ้งร่างเงาระเบิดพิษและลด CD ลง 25%',
      dashPoisonRadius: 110,
      dashPoisonDmg: 48
    },
    ultimateName: 'อุทกธาราแม่ธรณี',
    ultimate: {
      id: 'mae_thorani',
      name: 'พระแม่ธรณีบีบมวยผม',
      cooldown: 24,
      desc: 'เรียกกระแสน้ำอาคมซัดทั่วจอ และติดสถานะ "เปียก" ให้ศัตรูทั้งหมด',
      execute: (ctx) => {
        ctx.playSound?.('thorani_flood');
        ctx.addTrauma?.(0.75);
        ctx.applyStatusAllEnemies?.(ELEMENTS.WATER, 6.5);
        ctx.dealScreenDamage?.(110, ELEMENTS.WATER);
      }
    }
  },
  {
    id: 'maha_khongkha',
    runtimeId: 'hero_khongkha',
    spriteKey: 'npc_monk',
    name: 'มหาเถรคงคา',
    nameEn: 'Maha Thera Khongkha',
    archetype: 'Control / Tank',
    title: 'บาตรสะกดวิญญาณ • พระอาจารย์ผู้รักษายันต์เหนือ',
    desc: 'HP 175 • ไว 245 • เริ่มพร้อมบาตรสะกดวิญญาณ/พัดยันต์ + ปืนสายสิญจน์ | Passive: ทิ้งสายสิญจน์ชะลออสูร 40% | [Q]: มหายันต์โดมทองสะท้อนกระสุน 6 วิ + ฮีล 25%',
    hp: 180,
    maxHp: 180,
    speed: 242,
    moveSpeed: 242,
    dashCd: 0.95,
    dashMult: 1.05,
    critBonus: 0.02,
    dmgBonus: 0.04,
    startWeapons: [0, 4],
    activeWeapon: 0,
    startingWeapons: ['alms_bowl'],
    signatureWeapon: HERO_SIGNATURE_WEAPONS.alms_bowl,
    maxDrones: 1,
    passiveId: 'sacred_thread_trail',
    passive: {
      id: 'sacred_thread_trail',
      name: 'สายสิญจน์ศักดิ์สิทธิ์',
      desc: 'ทิ้งเส้นสายสิญจน์ตามทางเดิน ทำให้ศัตรูที่เหยียบช้าลง 40%',
      trailSlowPct: 0.4,
      trailDuration: 4.0
    },
    ultimateName: 'โดมมหายันต์คุ้มภัย',
    ultimate: {
      id: 'grand_yantra_dome',
      name: 'มหาพุทธมนต์สะกดมาร',
      cooldown: 26,
      desc: 'กางโดมยันต์สีทอง 6 วินาที สะท้อนกระสุนทุกชนิดและฮีล HP 25%',
      execute: (ctx) => {
        ctx.playSound?.('buddha_dome_chant');
        ctx.healPlayerPct?.(0.25);
        ctx.spawnReflectDome?.(ctx.player.x, ctx.player.y, 260, 6.0);
      }
    }
  },
  {
    id: 'chakraphon',
    runtimeId: 'hero_chakraphon',
    spriteKey: 'hero_singha',
    name: 'จักรพล (ช่างกลกุมารา)',
    nameEn: 'Chakraphon (Kuman-Tech)',
    archetype: 'Summoner / Techno-Occult',
    title: 'วิศวกรไสยเวท • อดีตผู้ดูแลเซิร์ฟเวอร์แล็บเมฆา',
    desc: 'HP 120 • ไว 280 • เริ่มพร้อมเลเซอร์ยันต์เก้าแถว | Passive: คุมโดรนกุมารทองพร้อมกันสูงสุด 3 ตน | [Q]: เมชาหนุมานทุบ 3 ครั้ง + พายุเพลิงไซเบอร์',
    hp: 112,
    maxHp: 112,
    speed: 268,
    moveSpeed: 268,
    dashCd: 0.86,
    dashMult: 0.96,
    critBonus: 0.04,
    dmgBonus: 0.04,
    startWeapons: [5, 0],
    activeWeapon: 5,
    startingWeapons: ['takrut_laser'],
    signatureWeapon: HERO_SIGNATURE_WEAPONS.takrut_laser,
    maxDrones: 3,
    startDrone: true,
    passiveId: 'kuman_network',
    passive: {
      id: 'kuman_network',
      name: 'โครงข่ายกุมารทอง',
      desc: 'เรียกโดรนกุมารทองเพิ่มได้สูงสุด 3 ตัว พร้อมอัปเกรดป้อมปืน',
      baseMaxDrones: 3,
      droneDmgBonus: 0.25
    },
    ultimateName: 'เมชาหนุมานถล่มปฐพี',
    ultimate: {
      id: 'mecha_hanuman',
      name: 'หนุมานจักรกล',
      cooldown: 25,
      desc: 'เรียกหุ่นยนตกรรมหนุมานยักษ์กระโดดทุบพื้น 3 ครั้ง พร้อมพายุไฟไซเบอร์',
      execute: (ctx) => {
        ctx.playSound?.('hanuman_mecha_drop');
        ctx.addTrauma?.(0.95);
        ctx.summonMechaHanumanSlams?.({ slams: 3, radius: 220, damage: 155, element: ELEMENTS.FIRE });
      }
    }
  },
  {
    id: 'tiger_executioner',
    runtimeId: 'hero_tiger',
    spriteKey: 'hero_tiger',
    name: 'เพชฌฆาตพยัคฆ์',
    nameEn: 'Tiger Executioner',
    archetype: 'Combo Assassin',
    title: 'กรงเล็บอาคมเสือสมิง • มือสังหารสายคอมโบ',
    desc: 'HP 125 • ไว 305 • คริ +18% • เริ่มพร้อมมีดหมอคู่ + ลูกซองเกลือ | Passive: คอมโบลดคูลดาวน์พุ่งหลบ 20% | [Q]: พยัคฆ์คำรามฟาด 6 คลื่นเลือด 360°',
    hp: 122,
    maxHp: 122,
    speed: 302,
    moveSpeed: 302,
    dashCd: 0.74,
    dashMult: 0.82,
    critBonus: 0.14,
    dmgBonus: 0.10,
    startWeapons: [1, 3],
    activeWeapon: 1,
    startingWeapons: ['ritual_knife', 'salt_shotgun'],
    maxDrones: 1,
    passiveId: 'weretiger_frenzy',
    passive: {
      id: 'weretiger_frenzy',
      name: 'สัญชาตญาณเสือสมิง',
      desc: 'ฟันคริติคอลฟื้น HP 3 หน่วย และลดคูลดาวน์พุ่งหลบเมื่อคอมโบสูง',
      critHeal: 3
    },
    ultimateName: 'พยัคฆ์คำรามทลายภพ',
    ultimate: {
      id: 'tiger_roar_slash',
      name: 'พยัคฆ์คำรามทลายภพ',
      cooldown: 21,
      desc: 'กระโจนฟาดคลื่นกรงเล็บสีเลือดและทอง 6 ทิศทางกวาดล้างอสูร',
      execute: (ctx) => {
        ctx.playSound?.('slash');
        ctx.addTrauma?.(0.88);
        ctx.dealScreenDamage?.(135, ELEMENTS.BLEED);
      }
    }
  },
  {
    id: 'buakaew_mage',
    runtimeId: 'hero_buakaew',
    spriteKey: 'hero_buakaew',
    name: 'แม่หมอบัวแก้ว',
    nameEn: 'Mistress Buakaew',
    archetype: 'Frost / Spirit Mage',
    title: 'บงกชเหมันต์ • จอมเวทผู้ควบคุมวิญญาณและน้ำแข็ง',
    desc: 'HP 115 • ไว 265 • เริ่มพร้อมสายฟ้าตะกรุด + ปืนสายสิญจน์ | Passive: ชะลอศัตรูที่โดนเวท 35% & ฟื้นเกราะอัตโนมัติ | [Q]: บงกชเหมันต์สะกดวิญญาณแช่แข็งทั่วจอ',
    hp: 112,
    maxHp: 112,
    speed: 260,
    moveSpeed: 260,
    dashCd: 0.86,
    dashMult: 0.95,
    critBonus: 0.08,
    dmgBonus: 0.09,
    startWeapons: [6, 4],
    activeWeapon: 6,
    startingWeapons: ['takrut_lightning', 'sai_sin_smg'],
    maxDrones: 2,
    passiveId: 'frost_lotus_ward',
    passive: {
      id: 'frost_lotus_ward',
      name: 'เกราะบงกชเหมันต์',
      desc: 'ทุกการคอมโบ 6 ครั้ง ฟื้นเกราะอาคม +8 และชะลอศัตรูรอบตัว',
      wardRestore: 8
    },
    ultimateName: 'บงกชเหมันต์สะกดวิญญาณ',
    ultimate: {
      id: 'frost_lotus_domain',
      name: 'บงกชเหมันต์สะกดวิญญาณ',
      cooldown: 24,
      desc: 'ระเบิดกลีบบัวน้ำแข็งทั่วสมรภูมิ ทำให้ศัตรูเปียกและช้าลง 55%',
      execute: (ctx) => {
        ctx.playSound?.('temple_bell');
        ctx.addTrauma?.(0.72);
        ctx.applyStatusAllEnemies?.(ELEMENTS.WATER, 8.0);
        ctx.dealScreenDamage?.(125, ELEMENTS.LIGHTNING);
        ctx.grantShield?.(35, 5.0);
      }
    }
  }
];

export const HERO_MAP = Object.fromEntries(
  HEROES.flatMap((h) => [
    [h.id, h],
    [h.runtimeId, h]
  ])
);

// Runtime alias array preserving legacy IDs for HTML setup buttons & StoryScript
export const PLAYABLE_HEROES = HEROES.map((h) => ({ ...h, id: h.runtimeId }));

export function getHeroById(id) {
  return HERO_MAP[id] || HEROES[0];
}
