export { ELEMENTS, WEAPONS, WEAPON_MAP, resolveElementalReaction, buildWeaponIconUri } from './weapons.js';
export { TALISMAN_META, ROGUELITE_PERKS, SHRINE_OFFERS, MAX_EQUIPPED_TALISMANS, computeLoadoutModifiers } from './perksAndTalismans.js';
import { BOSS_SPECS } from './bosses.js';
import { ALL_BOSS_DEFS } from './bossesExtra.js';
import { MONSTERS, buildBestiary } from './monsters.js';

export const DIFFICULTIES = {
  easy: { label: 'ง่าย', hpMult: 0.78, dmgMult: 0.7, speedMult: 0.9, moneyMult: 1.25 },
  normal: { label: 'ปกติ', hpMult: 1.0, dmgMult: 1.0, speedMult: 1.0, moneyMult: 1.0 },
  hard: { label: 'โหด', hpMult: 1.45, dmgMult: 1.35, speedMult: 1.12, moneyMult: 1.2 }
};

export const GEAR_ITEMS = [
  {
    id: 'armor_green',
    name: 'ยันต์เกราะเพชรมรกต',
    desc: 'เกราะอาคมมาตรฐาน เพิ่มค่าเกราะป้องกัน +60 หน่วย',
    price: 320,
    type: 'armor',
    amount: 60,
    maxArmor: 100
  },
  {
    id: 'armor_yellow',
    name: 'เกราะทองท้าวเวสสุวรรณ',
    desc: 'เกราะทองคำลงอักขระ เพิ่มเกราะป้องกัน +120 หน่วย',
    price: 700,
    type: 'armor',
    amount: 120,
    maxArmor: 180
  },
  {
    id: 'armor_red',
    name: 'เกราะโลหิตมหาอุดม์',
    desc: 'เกราะหนักระดับสูงสุด เพิ่มเกราะป้องกัน +220 หน่วย',
    price: 1400,
    type: 'armor',
    amount: 220,
    maxArmor: 260
  },
  {
    id: 'medkit_buy',
    name: 'พานยาสมุนไพรหลวง',
    desc: 'ฟื้นฟูพลังชีวิตทันที +60 หน่วย',
    price: 180,
    type: 'heal',
    amount: 60
  },
  {
    id: 'rescue_life',
    name: 'เหรียญหลวงปู่คุ้มภัย (+1 ชีวิต)',
    desc: 'แคล้วคลาด! ชุบชีวิตอัตโนมัติทันทีเมื่อ HP หมด พร้อมคลื่นพลังผลักผี',
    price: 1000,
    type: 'life',
    amount: 1
  },
  {
    id: 'battle_drone',
    name: 'กุมารทองอารักขา (โดรน)',
    desc: 'ดวงจิตกุมารทองลอยตามตัว ช่วยยิงสกัดผีรอบข้างให้อัตโนมัติ',
    price: 1650,
    type: 'drone'
  },
  {
    id: 'dynamite_pack',
    name: 'ประทัดยักษ์งานวัด (+2 ลูก)',
    desc: 'กด Space เพื่อจุดระเบิดกวาดฝูงผีรอบตัวในยามคับขัน',
    price: 280,
    type: 'dynamite',
    amount: 2
  }
];

export const IMPLANT_ITEMS = [
  {
    id: 'imp_hp',
    stat: 'maxHp',
    name: 'วิชาคงกระพัน (พลังชีวิต)',
    desc: 'เพิ่มพลังชีวิตสูงสุด +25 หน่วยถาวร',
    basePrice: 360,
    stepPrice: 240,
    bonus: 25,
    maxLevel: 6
  },
  {
    id: 'imp_str',
    stat: 'str',
    name: 'วิชาหนุมาน (ความแรง)',
    desc: 'เพิ่มความแรงอาวุธทุกชนิด +14% ถาวร',
    basePrice: 400,
    stepPrice: 280,
    bonus: 0.14,
    maxLevel: 6
  },
  {
    id: 'imp_spd',
    stat: 'spd',
    name: 'วิชาลมกรด (ความเร็ว)',
    desc: 'เพิ่มความเร็วเคลื่อนที่ +10% ถาวร',
    basePrice: 340,
    stepPrice: 230,
    bonus: 0.10,
    maxLevel: 5
  },
  {
    id: 'imp_acc',
    stat: 'acc',
    name: 'วิชาตาทิพย์ (คริติคอล)',
    desc: 'ลดการส่ายกระสุนและเพิ่มโอกาสคริติคอล +10%',
    basePrice: 340,
    stepPrice: 230,
    bonus: 0.10,
    maxLevel: 5
  }
];

export const MONSTER_TYPES = {
  ...MONSTERS,
  water_phiphrai: {
    id: 'water_phiphrai',
    spriteKey: 'water_phiphrai',
    name: 'ผีพรายน้ำ',
    hp: 132,
    speed: 142,
    damage: 11,
    score: 75,
    money: 28,
    ranged: true,
    shootCooldown: 2.5,
    projColor: 0x38bdf8,
    fromPond: true,
    radius: 24,
    displaySize: 90
  },
  ...BOSS_SPECS
};

export const BESTIARY_ENTRIES = buildBestiary(ALL_BOSS_DEFS);
