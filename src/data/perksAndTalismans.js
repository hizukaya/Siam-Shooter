// src/data/perksAndTalismans.js
// Blood Lotus: Siam v2.0 — Roguelite Perks (12), Meta Talismans (6), Shrine Pacts & Loadout Modifiers

export const ROGUELITE_PERKS = [
  // Elemental Mastery
  {
    id: 'merciless_chain',
    name: 'อัสนีชิ่งไร้ปรานี',
    tier: 'rare',
    maxStack: 2,
    desc: 'สายฟ้าตะกรุดชิ่ง +2 เป้า และอัสนีพิโรธรีเฟรชสถานะเปียก',
    apply: (m, stacks) => {
      m.bonusLightningChains += 2 * stacks;
      m.refreshWetOnThunder = true;
    }
  },
  {
    id: 'hellfire_echo',
    name: 'เพลิงอเวจีก้องภพ',
    tier: 'epic',
    maxStack: 2,
    desc: 'ระเบิดพิษ/น้ำมันกว้างขึ้น +35% และทิ้งโซนไฟลุกซ้ำ 2.5 วินาที',
    apply: (m, stacks) => {
      m.explosionRadiusBonus += 0.35 * stacks;
      m.hellfireBurnSec += 2.5 * stacks;
    }
  },
  {
    id: 'soul_binding_pull',
    name: 'ตราสังดูดวิญญาณ',
    tier: 'rare',
    maxStack: 2,
    desc: 'มัดตราสังลดเกราะศัตรู 25% (4s) และเพิ่ม Crit +15% ให้ระเบิดถัดไป',
    apply: (m, stacks) => {
      m.shroudArmorShred = Math.min(0.5, 0.25 * stacks);
      m.shroudNextCritBonus += 0.15 * stacks;
    }
  },
  {
    id: 'elemental_catalyst',
    name: 'ธาตุวิปลาส',
    tier: 'epic',
    maxStack: 1,
    desc: 'ทุกครั้งที่เกิดคอมโบธาตุ ลด CD ท่า [Q] 0.8s และคืนกระสุน 15%',
    apply: (m) => {
      m.catalystUltimateCdCut = 0.8;
      m.catalystAmmoRefund = 0.15;
    }
  },

  // Melee & Counter
  {
    id: 'mirror_deflection',
    name: 'สะท้อนกลับดั่งกระจก',
    tier: 'rare',
    maxStack: 2,
    desc: 'กระสุนที่ปัดด้วยพัดเหล็กยันต์แรงขึ้น 2.2x และเจาะเกราะ',
    apply: (m, stacks) => {
      m.parryDamageMult = 2.2 + 0.5 * (stacks - 1);
      m.parryPiercesArmor = true;
    }
  },
  {
    id: 'vengeful_blood',
    name: 'โลหิตอาฆาต',
    tier: 'common',
    maxStack: 3,
    desc: 'Bleed แรงขึ้น +30% และศัตรูติด Bleed ตายจะระเบิดเลือด 35 dmg',
    apply: (m, stacks) => {
      m.bleedDmgBonus += 0.3 * stacks;
      m.bleedDeathBurstDmg += 35 * stacks;
    }
  },
  {
    id: 'whispering_step',
    name: 'ย่างก้าวพรายกระซิบ',
    tier: 'rare',
    maxStack: 2,
    desc: 'Perfect Dash ทิ้งหมอกพิษ 3s และเพิ่มความเร็วยิง +25% (2s)',
    apply: (m, stacks) => {
      m.perfectDashPoisonSec = 3.0;
      m.perfectDashFireRateBonus += 0.25 * stacks;
    }
  },

  // Firearm & Precision
  {
    id: 'dimensional_pierce',
    name: 'ยันต์เจาะมิติ',
    tier: 'epic',
    maxStack: 2,
    desc: 'กระสุนปืนเจาะทะลุ +1 ตัว และเพิ่มดาเมจทะลุ +20%',
    apply: (m, stacks) => {
      m.bonusPierce += stacks;
      m.pierceDmgBonus += 0.2 * stacks;
    }
  },
  {
    id: 'sacrificial_arrow',
    name: 'ศรพรหมมาศสังเวย',
    tier: 'rare',
    maxStack: 2,
    desc: 'ฆ่าด้วย Relic หรือกระสุนสุดท้ายของแม็ก ยิงศรแสงติดตามเป้า 85 dmg',
    apply: (m, stacks) => {
      m.sacrificialArrowDmg += 85 * stacks;
    }
  },
  {
    id: 'consecrated_ammo',
    name: 'กระสุนปลุกเสก',
    tier: 'common',
    maxStack: 3,
    desc: 'รีโหลดเร็วขึ้น +25% และเพิ่มขนาดแม็ก +20%',
    apply: (m, stacks) => {
      m.reloadSpeedBonus += 0.25 * stacks;
      m.magSizeBonus += 0.2 * stacks;
    }
  },

  // Survival & Fever
  {
    id: 'kuman_overclock',
    name: 'กุมารทองโอเวอร์คล็อก',
    tier: 'rare',
    maxStack: 2,
    desc: 'โดรนกุมารทองยิงเร็ว +35% และมีโอกาส 20% ติดเปียกหรือสายสิญจน์',
    apply: (m, stacks) => {
      m.droneFireRateBonus += 0.35 * stacks;
      m.droneStatusChance = Math.min(0.4, 0.2 * stacks);
    }
  },
  {
    id: 'unbound_fever',
    name: 'ตบะแตกไร้ขีด',
    tier: 'epic',
    maxStack: 1,
    desc: 'เข้า Fever ฟื้น HP 10%, ลด CD Dash 25% และคอมโบธาตุแรงขึ้น +30%',
    apply: (m) => {
      m.feverHealPct = 0.1;
      m.feverDashCdReduction = 0.25;
      m.feverReactionDmgBonus = 0.3;
    }
  }
];

export const TALISMAN_META = [
  {
    id: 'demon_takrut',
    name: 'ตะกรุดโทนพิชิตมาร',
    cost: 40,
    unlockedByDefault: true,
    desc: 'ดาเมจอาวุธเริ่มต้น +15% และขยายเวลา Kill Combo +1.5s',
    apply: (m) => {
      m.baseDmgBonus += 0.15;
      m.comboDecayBonusSec += 1.5;
    }
  },
  {
    id: 'occult_ward_shell',
    name: 'เบี้ยแก้กันอาคม',
    cost: 60,
    unlockedByDefault: true,
    desc: 'เกราะชั่วคราว +25 เมื่อเริ่มด่าน และลดดาเมจสภาพแวดล้อม 40%',
    apply: (m) => {
      m.stageStartArmor += 25;
      m.hazardDmgReduction += 0.4;
    }
  },
  {
    id: 'twin_swan_cloth',
    name: 'ผ้ายันต์หงส์คู่',
    cost: 75,
    unlockedByDefault: true,
    desc: 'Crit +10% และ Perfect Dash คืนกระสุน +40% ของแม็ก',
    apply: (m) => {
      m.critChanceBonus += 0.1;
      m.perfectDashAmmoRefund = Math.max(m.perfectDashAmmoRefund, 0.4);
    }
  },
  {
    id: 'chinnabanchorn_bell',
    name: 'พระกริ่งชินบัญชร',
    cost: 90,
    unlockedByDefault: true,
    desc: 'ลด CD คอมโบธาตุและเพิ่มดาเมจปฏิกิริยาธาตุทั้งหมด +20%',
    apply: (m) => {
      m.reactionDmgBonus += 0.2;
      m.reactionCdMult *= 0.8;
    }
  },
  {
    id: 'mecha_hoon_payon',
    name: 'หุ่นพยนต์จักรกล',
    cost: 110,
    unlockedByDefault: true,
    desc: 'เริ่มเกมพร้อมโดรนกุมารทอง 1 ตัว (+1 จำนวนโดรนสูงสุด)',
    apply: (m) => {
      m.startingDrones += 1;
      m.bonusMaxDrones += 1;
    }
  },
  {
    id: 'golden_eclipse_medallion',
    name: 'เหรียญสุริยคราสสีทอง',
    cost: 160,
    requiresCampaignClear: true,
    desc: 'เริ่มเกมพร้อม Relic Charge +50%, Merit +25% และออร่า [Q] สีทอง',
    apply: (m) => {
      m.startingRelicChargePct += 0.5;
      m.meritBonusPct += 0.25;
      m.goldenUltimateAura = true;
    }
  }
];

export const MAX_EQUIPPED_TALISMANS = 2;

export function computeLoadoutModifiers(equippedTalismanIds = [], perkStacks = {}) {
  const mods = {
    baseDmgBonus: 0,
    critChanceBonus: 0,
    comboDecayBonusSec: 0,
    stageStartArmor: 0,
    hazardDmgReduction: 0,
    reactionDmgBonus: 0,
    reactionCdMult: 1,
    explosionRadiusBonus: 0,
    hellfireBurnSec: 0,
    refreshWetOnThunder: false,
    bonusLightningChains: 0,
    shroudArmorShred: 0,
    shroudNextCritBonus: 0,
    catalystUltimateCdCut: 0,
    catalystAmmoRefund: 0,
    parryDamageMult: 1.5,
    parryPiercesArmor: false,
    bleedDmgBonus: 0,
    bleedDeathBurstDmg: 0,
    perfectDashPoisonSec: 0,
    perfectDashFireRateBonus: 0,
    perfectDashAmmoRefund: 0.2,
    bonusPierce: 0,
    pierceDmgBonus: 0,
    sacrificialArrowDmg: 0,
    reloadSpeedBonus: 0,
    magSizeBonus: 0,
    startingDrones: 0,
    bonusMaxDrones: 0,
    droneFireRateBonus: 0,
    droneStatusChance: 0,
    feverHealPct: 0,
    feverDashCdReduction: 0,
    feverReactionDmgBonus: 0,
    startingRelicChargePct: 0,
    meritBonusPct: 0,
    goldenUltimateAura: false
  };

  for (const id of equippedTalismanIds.slice(0, MAX_EQUIPPED_TALISMANS)) {
    const talisman = TALISMAN_META.find((t) => t.id === id);
    if (talisman) talisman.apply(mods);
  }

  for (const perk of ROGUELITE_PERKS) {
    const count = Math.min(perk.maxStack, perkStacks[perk.id] || 0);
    if (count > 0) perk.apply(mods, count);
  }

  return mods;
}

export const SHRINE_OFFERS = [
  {
    id: 'shrine_blood_pact',
    name: 'พันธะเลือด (Blood Pact)',
    desc: 'เสีย Max HP -25% ถาวรในรอบนี้ แต่พลังโจมตีทุกอาวุธ +45%!',
    tag: 'เสี่ยงสูง-แรงสุดขีด'
  },
  {
    id: 'shrine_greed_curse',
    name: 'คำสาปพญานาค (Greed Curse)',
    desc: 'ศัตรูเคลื่อนที่เร็วขึ้น 18% แต่เงินดรอปและแต้มบุญ x2 ตลอดรอบ!',
    tag: 'ฟาร์มเงิน 2 เท่า'
  },
  {
    id: 'shrine_glass_cannon',
    name: 'สละเกราะแลกตาทิพย์',
    desc: 'สลายเกราะทั้งหมดที่มี เพื่อเพิ่มคริติคอล +28% และดูดเลือด +2/ศพ!',
    tag: 'สายคริโหด'
  }
];
