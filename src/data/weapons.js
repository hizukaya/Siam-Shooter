// src/data/weapons.js
// Blood Lotus: Siam v2.0 — 12 Thai Occult Weapons & Elemental Reactions 2.0

export const ELEMENTS = {
  WIND: 'wind',
  BLEED: 'bleed',
  PHYSICAL: 'physical',
  SAI_SIN: 'sai_sin',
  LIGHTNING: 'lightning',
  FIRE: 'fire',
  POISON: 'poison',
  EXPLOSIVE: 'explosive',
  LIGHT: 'light',
  SPIRIT: 'spirit',
  WATER: 'water',
  OIL: 'oil'
};

export const WEAPONS = [
  {
    id: 'yantra_fan',
    slot: 1,
    key: '1',
    name: 'พัดเหล็กยันต์',
    nameEn: 'Yantra Iron Fan',
    shortName: 'พัดยันต์',
    category: 'melee',
    element: ELEMENTS.WIND,
    desc: 'ฟาดคลื่นพัดเหล็กกว้าง 110° ปัดกระสุนศัตรูกลับได้ พร้อมดึงศัตรูที่ติดสายสิญจน์เข้ามารวมกลุ่ม (∞)',
    damage: 28,
    fireRate: 2.4,
    cooldown: 0.42,
    range: 135,
    arcDeg: 110,
    coneAngle: 1.92,
    magSize: Infinity,
    maxAmmo: Infinity,
    reloadTime: 0,
    canParry: true,
    pullLinkedSaiSin: true,
    color: 0xfacc15,
    price: 0,
    ammoPrice: 0,
    ammoPack: 0,
    sfx: 'slash',
    type: 'fan_cone'
  },
  {
    id: 'ritual_knife',
    slot: 2,
    key: '2',
    name: 'มีดหมอสะกดวิญญาณ',
    nameEn: 'Ritual Knife',
    shortName: 'มีดหมอ',
    category: 'melee',
    element: ELEMENTS.BLEED,
    desc: 'ฟันพุ่งระยะประชิดความเร็วสูง ติดสถานะเลือดไหล (Bleed) ต่อเนื่อง ใช้ปิดฉากเป้าหมายได้ดี (∞)',
    damage: 48,
    dotDamage: 20,
    dotDuration: 3.0,
    fireRate: 2.0,
    cooldown: 0.50,
    range: 115,
    coneAngle: 1.25,
    dashSlash: true,
    magSize: Infinity,
    maxAmmo: Infinity,
    reloadTime: 0,
    color: 0x38bdf8,
    price: 380,
    ammoPrice: 0,
    ammoPack: 0,
    sfx: 'slash',
    type: 'ritual_knife'
  },
  {
    id: 'takrut_pistols',
    slot: 3,
    key: '3',
    name: 'ปืนพกตะกรุดคู่',
    nameEn: 'Twin Takrut Pistols',
    shortName: 'ปืนคู่ตะกรุด',
    category: 'firearm',
    element: ELEMENTS.PHYSICAL,
    desc: 'ยิงกระสุนตะกรุดคู่แม่นยำ เก็บคอมโบไว เหมาะยิงทำลายลูกแก้วติดตามของกระสือ',
    damage: 17,
    pellets: 2,
    fireRate: 2.5,
    cooldown: 0.40,
    speed: 980,
    spread: 0.06,
    range: 540,
    magSize: 24,
    maxAmmo: 240,
    reloadTime: 1.1,
    color: 0xfef08a,
    price: 450,
    ammoPrice: 60,
    ammoPack: 48,
    sfx: 'shotgun',
    type: 'takrut_pistol'
  },
  {
    id: 'salt_shotgun',
    slot: 4,
    key: '4',
    name: 'ลูกซองเกลือเสก',
    nameEn: 'Consecrated Salt Shotgun',
    shortName: 'ลูกซองเกลือ',
    category: 'firearm',
    element: ELEMENTS.PHYSICAL,
    desc: 'สาดเกลือเสก 6 เม็ดผลักกระเด็นแรงสุดขีด ใช้กวาดฝูงและลบล้างร่างแยกเงาได้อย่างรวดเร็ว',
    damage: 17,
    pellets: 6,
    spreadDeg: 55,
    spread: 0.45,
    knockback: 220,
    fireRate: 1.15,
    cooldown: 0.85,
    speed: 960,
    range: 260,
    magSize: 6,
    maxAmmo: 120,
    reloadTime: 1.3,
    color: 0xf8fafc,
    price: 780,
    ammoPrice: 75,
    ammoPack: 24,
    sfx: 'shotgun',
    type: 'salt_shotgun'
  },
  {
    id: 'sai_sin_smg',
    slot: 5,
    key: '5',
    name: 'ปืนกลสายสิญจน์',
    nameEn: 'Sacred Thread SMG',
    shortName: 'ปืนสายสิญจน์',
    category: 'firearm',
    element: ELEMENTS.SAI_SIN,
    desc: 'สาดเส้นด้ายสายสิญจน์รัวเร็ว ติดสถานะ Sai Sin ชะลอศัตรู เพื่อรอพัดเหล็กยันต์ดึงรวบ!',
    damage: 17,
    fireRate: 7.5,
    cooldown: 0.13,
    speed: 1050,
    spread: 0.11,
    pellets: 1,
    range: 480,
    slowPct: 0.25,
    linkDuration: 4.5,
    magSize: 45,
    maxAmmo: 675,
    reloadTime: 1.5,
    color: 0xe2e8f0,
    price: 1150,
    ammoPrice: 110,
    ammoPack: 135,
    sfx: 'machine_gun',
    type: 'saisin_smg'
  },
  {
    id: 'yantra_laser',
    slot: 6,
    key: '6',
    name: 'ปืนเลเซอร์ยันต์เก้าแถว',
    nameEn: 'Nine-Row Yantra Laser',
    shortName: 'เลเซอร์เก้าแถว',
    category: 'firearm',
    element: ELEMENTS.LIGHT,
    desc: 'ยิงลำแสงเจาะเกราะทะลุแนวตรงทั้งแถว ตัดเกราะป้องกันบอสได้ชะงัด',
    damage: 125,
    pierce: Infinity,
    armorPen: 0.7,
    fireRate: 1.05,
    cooldown: 0.95,
    range: 820,
    magSize: 8,
    maxAmmo: 120,
    reloadTime: 1.6,
    color: 0x38bdf8,
    price: 1680,
    ammoPrice: 130,
    ammoPack: 24,
    sfx: 'plasma_shot',
    type: 'yantra_laser'
  },
  {
    id: 'takrut_lightning',
    slot: 7,
    key: '7',
    name: 'สายฟ้าตะกรุด',
    nameEn: 'Takrut Lightning',
    shortName: 'สายฟ้าตะกรุด',
    category: 'occult',
    element: ELEMENTS.LIGHTNING,
    desc: 'ปลดปล่อยอสนีบาตชิ่งต่อเนื่อง 4–6 เป้าหมาย รุนแรงขึ้น 1.45× เมื่อศัตรูเปียกน้ำ (Wet)!',
    damage: 46,
    chains: 4,
    fireRate: 2.08,
    cooldown: 0.48,
    range: 420,
    magSize: 18,
    maxAmmo: 220,
    reloadTime: 1.3,
    color: 0xfde047,
    price: 2150,
    ammoPrice: 115,
    ammoPack: 40,
    sfx: 'lightning',
    type: 'takrut_lightning'
  },
  {
    id: 'holy_water_wok',
    slot: 8,
    key: '8',
    name: 'กระทะน้ำมนต์เดือด',
    nameEn: 'Boiling Holy-Water Wok',
    shortName: 'น้ำมนต์เดือด',
    category: 'occult',
    element: ELEMENTS.FIRE,
    desc: 'สาดเปลวไอน้ำมนต์เดือดระยะกลาง เผาไหม้ศัตรูและจุดระเบิดหมอกพิษ/คราบน้ำมันทันที!',
    damage: 22,
    dotDamage: 20,
    dotDuration: 2.2,
    arcDeg: 70,
    fireRate: 1.92,
    cooldown: 0.52,
    speed: 680,
    spread: 0.34,
    pellets: 3,
    range: 290,
    radius: 85,
    magSize: 20,
    maxAmmo: 220,
    reloadTime: 1.4,
    color: 0xf97316,
    price: 2550,
    ammoPrice: 150,
    ammoPack: 50,
    sfx: 'flame',
    type: 'holy_wok'
  },
  {
    id: 'poison_mist',
    slot: 9,
    key: '9',
    name: 'ถุงหมอกพิษผีโพง',
    nameEn: 'Phiphong Poison Mist',
    shortName: 'หมอกพิษ',
    category: 'occult',
    element: ELEMENTS.POISON,
    desc: 'ยิงลูกแก้วพิษอาถรรพ์สร้างบ่อหมอกพิษ 4 วิ เตรียมจุดชนวนระเบิด Hellfire กับไฟ/ประทัด!',
    damage: 38,
    zoneRadius: 135,
    zoneDuration: 4.5,
    radius: 135,
    fireRate: 0.95,
    cooldown: 1.05,
    speed: 740,
    spread: 0.04,
    pellets: 1,
    range: 380,
    magSize: 12,
    maxAmmo: 160,
    reloadTime: 1.5,
    color: 0x22c55e,
    price: 2950,
    ammoPrice: 110,
    ammoPack: 30,
    sfx: 'granade_luncher',
    type: 'poison_mist'
  },
  {
    id: 'dragon_firecracker',
    slot: 10,
    key: '0',
    name: 'ประทัดยักษ์มังกร',
    nameEn: 'Giant Dragon Firecracker',
    shortName: 'ประทัดมังกร',
    category: 'occult',
    element: ELEMENTS.EXPLOSIVE,
    desc: 'ปาประทัดยักษ์ระเบิดวงกว้าง 155px สร้างแรงสั่นสะเทือน Stagger และจุดระเบิดหมอกพิษ!',
    damage: 195,
    fuseTime: 0.75,
    blastRadius: 165,
    radius: 165,
    stagger: true,
    fireRate: 0.87,
    cooldown: 1.15,
    speed: 720,
    spread: 0.02,
    pellets: 1,
    range: 400,
    magSize: 6,
    maxAmmo: 90,
    reloadTime: 1.9,
    color: 0xef4444,
    price: 3450,
    ammoPrice: 190,
    ammoPack: 18,
    sfx: 'rocket_launch',
    type: 'dragon_firecracker'
  },
  {
    id: 'brahmastra_bow',
    slot: 11,
    key: '-',
    name: 'ธนูพรหมมาศ',
    nameEn: 'Brahmastra Bow',
    shortName: 'ศรพรหมาสตร์',
    category: 'relic',
    element: ELEMENTS.LIGHT,
    desc: 'ธนูเทพอาคมเล็งล็อกเป้าอัตโนมัติ (Homing) ทะลุแรงลมไล่ล่าบอสความเร็วสูงแม่นยำ 100%',
    damage: 240,
    homing: true,
    ignoreWind: true,
    fireRate: 0.87,
    cooldown: 1.15,
    speed: 940,
    spread: 0.0,
    pellets: 1,
    range: 920,
    magSize: 5,
    maxAmmo: 85,
    reloadTime: 1.8,
    color: 0xf472b6,
    price: 4100,
    ammoPrice: 240,
    ammoPack: 16,
    sfx: 'plasma_shot',
    type: 'brahmastra_bow'
  },
  {
    id: 'ancestral_hell',
    slot: 12,
    key: '=',
    name: 'นรกบรรพบุรุษ',
    nameEn: 'Ancestral Hell',
    shortName: 'นรกบรรพบุรุษ',
    category: 'relic',
    element: ELEMENTS.SPIRIT,
    desc: 'มหาเวทย์ระฆังวัดก้องกังวาน! ระเบิดเพลิงโลกันตร์ 360° และกระตุ้นคอมโบธาตุทุกชนิดทั้งฉาก',
    damage: 340,
    novaRadius: 320,
    radius: 320,
    triggerAllReactions: true,
    fireRate: 0.48,
    cooldown: 2.1,
    range: 320,
    magSize: 3,
    maxAmmo: 36,
    reloadTime: 3.6,
    color: 0xf43f5e,
    price: 4950,
    ammoPrice: 320,
    ammoPack: 9,
    sfx: 'temple_bell',
    type: 'ancestor_nova'
  }
];

export const WEAPON_MAP = Object.fromEntries(WEAPONS.map((w) => [w.id, w]));

/**
 * Resolves Elemental Reactions 2.0 when an incoming attack element
 * hits an enemy or surface carrying an active status/hazard.
 *
 * @param {string} incomingElement - Element from the weapon/ability
 * @param {Set<string>|string[]} activeStatuses - Active statuses on target/ground
 * @param {object} mods - Aggregated modifiers from perksAndTalismans.js
 * @returns {object|null} Reaction payload for PlayScene VFX & damage calculation
 */
export function resolveElementalReaction(incomingElement, activeStatuses, mods = {}) {
  const statuses = activeStatuses instanceof Set ? activeStatuses : new Set(activeStatuses);
  const reactionMult = 1 + (mods.reactionDmgBonus || 0) + (mods._feverActive ? (mods.feverReactionDmgBonus || 0) : 0);
  const radiusMult = 1 + (mods.explosionRadiusBonus || 0);
  const triggerAll = incomingElement === ELEMENTS.SPIRIT;

  // 1. Water + Takrut Lightning -> Wrathful Thunder (อัสนีพิโรธ)
  if ((incomingElement === ELEMENTS.LIGHTNING || triggerAll) && statuses.has(ELEMENTS.WATER)) {
    return {
      id: 'wrathful_thunder',
      label: 'อัสนีพิโรธ!',
      color: 0x55e6ff,
      damageMult: 1.45 * reactionMult,
      bonusDamage: 0,
      radius: 150,
      refreshWet: Boolean(mods.refreshWetOnThunder),
      consume: !mods.refreshWetOnThunder ? [ELEMENTS.WATER] : []
    };
  }

  // 2. Fire/Explosive + Poison Mist -> Hellfire Detonation (เพลิงอเวจี)
  if (
    (incomingElement === ELEMENTS.FIRE || incomingElement === ELEMENTS.EXPLOSIVE || triggerAll) &&
    statuses.has(ELEMENTS.POISON)
  ) {
    return {
      id: 'hellfire_detonation',
      label: 'เพลิงอเวจี!',
      color: 0xff6b2b,
      damageMult: 1.0,
      bonusDamage: Math.round(145 * reactionMult),
      radius: Math.round(165 * radiusMult),
      knockback: 260,
      leaveFireZoneSec: mods.hellfireBurnSec || 0,
      consume: [ELEMENTS.POISON]
    };
  }

  // 3. Fire/Explosive + Oil Spill -> Bangkok Inferno (ทะเลเพลิงบางกอก)
  if (
    (incomingElement === ELEMENTS.FIRE || incomingElement === ELEMENTS.EXPLOSIVE || triggerAll) &&
    statuses.has(ELEMENTS.OIL)
  ) {
    return {
      id: 'bangkok_inferno',
      label: 'ทะเลเพลิงบางกอก!',
      color: 0xff9f1a,
      damageMult: 1.0,
      bonusDamage: Math.round(60 * reactionMult),
      radius: Math.round(180 * radiusMult),
      burnPctPerSec: 0.04,
      durationSec: 5.0 + (mods.hellfireBurnSec || 0),
      consume: [ELEMENTS.OIL]
    };
  }

  // 4. Sacred Thread (Sai Sin) + Wind/Fan -> Shroud-Bind Pull (มัดตราสังสะท้านภพ)
  if ((incomingElement === ELEMENTS.WIND || triggerAll) && statuses.has(ELEMENTS.SAI_SIN)) {
    return {
      id: 'shroud_bind_pull',
      label: 'มัดตราสังสะท้านภพ!',
      color: 0xffe066,
      damageMult: 1.15 * reactionMult,
      pullToCenter: true,
      armorShredPct: mods.shroudArmorShred || 0,
      armorShredSec: mods.shroudArmorShred ? 4.0 : 0,
      nextBlastCritBonus: mods.shroudNextCritBonus || 0,
      consume: [ELEMENTS.SAI_SIN]
    };
  }

  return null;
}

export function buildWeaponIconUri(weaponIndex) {
  const icons = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M18 30 L5 13 Q18 3 31 13 Z" fill="#facc15" stroke="#09090b" stroke-width="2"/><path d="M18 30 L18 8 M18 30 L11 11 M18 30 L25 11" stroke="#78350f" stroke-width="1.5"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M8 28 L27 7 Q31 12 20 22 L11 31 Z" fill="#38bdf8" stroke="#fef08a" stroke-width="1.8"/><path d="M7 24 L13 30" stroke="#78350f" stroke-width="3.5"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect x="6" y="13" width="14" height="6" rx="2" fill="#fde047" stroke="#09090b" stroke-width="1.5"/><rect x="16" y="19" width="14" height="6" rx="2" fill="#facc15" stroke="#09090b" stroke-width="1.5"/><circle cx="28" cy="10" r="2.5" fill="#fff"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M4 21 L28 11 L31 15 L12 24 L8 31 L4 29 Z" fill="#e2e8f0" stroke="#09090b" stroke-width="2"/><circle cx="30" cy="8" r="2.5" fill="#fff"/><circle cx="33" cy="14" r="2" fill="#fff"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect x="6" y="13" width="22" height="7" rx="2" fill="#cbd5e1" stroke="#09090b" stroke-width="1.8"/><rect x="14" y="20" width="5" height="9" fill="#94a3b8" stroke="#09090b" stroke-width="1.5"/><line x1="28" y1="16" x2="34" y2="16" stroke="#ffffff" stroke-width="2"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><line x1="4" y1="26" x2="32" y2="10" stroke="#38bdf8" stroke-width="6"/><line x1="4" y1="26" x2="32" y2="10" stroke="#ffffff" stroke-width="2.2"/><circle cx="10" cy="22" r="4" fill="#e0f2fe"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><polygon points="21,3 9,19 17,19 14,33 27,15 19,15" fill="#fde047" stroke="#ca8a04" stroke-width="1.8"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M8 20 Q18 32 28 20 Z" fill="#64748b" stroke="#0f172a" stroke-width="2"/><path d="M12 18 Q15 8 18 15 Q22 6 24 18 Z" fill="#f97316" stroke="#fde047" stroke-width="1.3"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><circle cx="18" cy="19" r="10" fill="#22c55e" stroke="#bbf7d0" stroke-width="2"/><circle cx="14" cy="16" r="3" fill="#dcfce7"/><circle cx="23" cy="12" r="3" fill="#4ade80"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect x="7" y="12" width="10" height="18" rx="3" fill="#ef4444" stroke="#facc15" stroke-width="2"/><rect x="19" y="8" width="10" height="18" rx="3" fill="#dc2626" stroke="#facc15" stroke-width="2"/><path d="M12 12 L16 5 L24 8" stroke="#fde047" stroke-width="2" fill="none"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M10 6 Q28 18 10 30" fill="none" stroke="#f472b6" stroke-width="3"/><line x1="10" y1="6" x2="10" y2="30" stroke="#fde047" stroke-width="1.2"/><line x1="8" y1="18" x2="31" y2="18" stroke="#ffffff" stroke-width="2.2"/></svg>`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path d="M18 5 Q26 7 27 22 L30 27 L6 27 L9 22 Q10 7 18 5 Z" fill="#f43f5e" stroke="#facc15" stroke-width="2"/><circle cx="18" cy="29" r="3" fill="#fde047"/></svg>`
  ];
  return `data:image/svg+xml;utf8,${encodeURIComponent(icons[weaponIndex] || icons[0])}`;
}
