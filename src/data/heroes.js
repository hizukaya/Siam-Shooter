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
    hp: 135,
    maxHp: 135,
    speed: 270,
    moveSpeed: 270,
    dashCd: 0.9,
    dashMult: 1.0,
    critBonus: 0,
    dmgBonus: 0,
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
    hp: 105,
    maxHp: 105,
    speed: 315,
    moveSpeed: 315,
    dashCd: 0.675,
    dashMult: 0.75,
    critBonus: 0.12,
    dmgBonus: 0.08,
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
    hp: 175,
    maxHp: 175,
    speed: 245,
    moveSpeed: 245,
    dashCd: 0.95,
    dashMult: 1.05,
    critBonus: 0,
    dmgBonus: 0.05,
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
    hp: 120,
    maxHp: 120,
    speed: 280,
    moveSpeed: 280,
    dashCd: 0.85,
    dashMult: 0.92,
    critBonus: 0.05,
    dmgBonus: 0.10,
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
