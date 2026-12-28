import { DIFFICULTIES, GEAR_ITEMS, IMPLANT_ITEMS } from '../data/thaiContent.js';
import { STAGES } from '../data/stages.js';
import { getHeroById } from '../data/heroes.js';
import { WEAPONS } from '../data/weapons.js';
import { ROGUELITE_PERKS, TALISMAN_META, MAX_EQUIPPED_TALISMANS, computeLoadoutModifiers } from '../data/perksAndTalismans.js';

const LEGACY_TALISMAN_MAP = {
  talisman_takrut: 'demon_takrut',
  talisman_shell: 'occult_ward_shell',
  talisman_swan: 'twin_swan_cloth',
  talisman_bell: 'chinnabanchorn_bell',
  talisman_payon: 'mecha_hoon_payon',
  talisman_eclipse: 'golden_eclipse_medallion'
};

const LEGACY_PERK_MAP = {
  perk_merciless_chain: 'merciless_chain',
  perk_hellfire_echo: 'hellfire_echo',
  perk_soul_pull: 'soul_binding_pull',
  perk_elemental_catalyst: 'elemental_catalyst',
  perk_mirror_deflect: 'mirror_deflection',
  perk_vengeful_blood: 'vengeful_blood',
  perk_whispering_step: 'whispering_step',
  perk_dim_pierce: 'dimensional_pierce',
  perk_sacrificial_arrow: 'sacrificial_arrow',
  perk_consecrated_ammo: 'consecrated_ammo',
  perk_kuman_overclock: 'kuman_overclock',
  perk_unbound_fever: 'unbound_fever'
};
import { BOSS_RUSH_ORDER } from '../data/bosses.js';

const SCORE_KEY = 'siam_alien_shooter_scores_v2';
const META_KEY = 'siam_alien_shooter_meta_v1';
const SAVE_KEY = 'siam_alien_shooter_run_save_v1';

export const TUNING = {
  'player.speed': 270,
  'player.dashCooldown': 0.9,
  'combat.damageMult': 1.0,
  'swarm.density': 1.0,
  'swarm.hpMult': 1.0,
  'vfx.bloomStrength': 1.25,
  'vfx.shakeStrength': 1.0,
  'vfx.darknessAlpha': 0.72,
  'vfx.hitStop': true
};

const tuningListeners = new Set();

export function onTuningChange(fn) {
  tuningListeners.add(fn);
  return () => tuningListeners.delete(fn);
}

export async function initTuning() {
  window.__OHMYGAME_TUNING__ = {
    set(id, value) {
      if (id in TUNING) {
        TUNING[id] = value;
        for (const fn of tuningListeners) fn(id, value, TUNING);
      }
    },
    getAll() {
      return { ...TUNING };
    }
  };

  try {
    const res = await fetch('./tuning.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const vals = data?.values || [];
      if (Array.isArray(vals)) {
        for (const item of vals) {
          if (item && item.id in TUNING) TUNING[item.id] = item.value;
        }
      } else {
        for (const [k, v] of Object.entries(vals)) {
          if (k in TUNING) TUNING[k] = v;
        }
      }
    }
  } catch (_) {}
  return TUNING;
}

export class GameRunState {
  constructor() {
    this.mode = 'MENU';
    this.gameType = 'CAMPAIGN';
    this.difficulty = 'normal';
    this.stageIndex = 0;

    this.timeSec = 0;
    this.score = 0;
    this.kills = 0;
    this.stageKills = 0;
    this.bossSpawned = false;
    this.bossKilled = false;

    this.meta = this._loadMeta();
    this.heroId = 'hero';
    this.discoveredLore = [];
    this.storyDmgBonus = 0;
    this.storyCritBonus = 0;
    this.storySpeedBonus = 0;
    this.bossSlowFactor = 1.0;
    this.bloodMoonHeat = false;
    this.player = this._createFreshPlayer();
    this.mods = computeLoadoutModifiers(this.meta.equippedTalismans, this.player.perkStacks);
  }

  refreshModifiers() {
    this.mods = computeLoadoutModifiers(this.meta.equippedTalismans, this.player?.perkStacks || {});
    this.mods._feverActive = (this.player?.feverTimer || 0) > 0;
    return this.mods;
  }

  _loadMeta() {
    try {
      const raw = localStorage.getItem(META_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const talismans = {};
        if (p.talismans && typeof p.talismans === 'object') {
          for (const [k, v] of Object.entries(p.talismans)) {
            if (v) talismans[LEGACY_TALISMAN_MAP[k] || k] = true;
          }
        }
        let equipped = Array.isArray(p.equippedTalismans)
          ? p.equippedTalismans.map((id) => LEGACY_TALISMAN_MAP[id] || id).filter((id) => talismans[id]).slice(0, MAX_EQUIPPED_TALISMANS)
          : null;
        if (!equipped) {
          equipped = Object.keys(talismans).filter((id) => talismans[id]).slice(0, MAX_EQUIPPED_TALISMANS);
        }
        return {
          merit: Number(p.merit) || 0,
          talismans,
          equippedTalismans: equipped,
          clears: Number(p.clears) || 0,
          bestiary: p.bestiary && typeof p.bestiary === 'object' ? p.bestiary : {}
        };
      }
    } catch (_) {}
    return { merit: 60, talismans: {}, equippedTalismans: [], clears: 0, bestiary: {} };
  }

  _saveMeta() {
    try {
      localStorage.setItem(META_KEY, JSON.stringify(this.meta));
    } catch (_) {}
  }

  hasTalisman(id) {
    const resolved = LEGACY_TALISMAN_MAP[id] || id;
    return Boolean(this.meta.equippedTalismans?.includes(resolved));
  }

  ownsTalisman(id) {
    const resolved = LEGACY_TALISMAN_MAP[id] || id;
    return Boolean(this.meta.talismans[resolved]);
  }

  toggleEquipTalisman(id) {
    const resolved = LEGACY_TALISMAN_MAP[id] || id;
    if (!this.ownsTalisman(resolved)) return false;
    const eq = this.meta.equippedTalismans || [];
    const idx = eq.indexOf(resolved);
    if (idx !== -1) {
      eq.splice(idx, 1);
    } else {
      if (eq.length >= MAX_EQUIPPED_TALISMANS) eq.shift();
      eq.push(resolved);
    }
    this.meta.equippedTalismans = eq;
    this._saveMeta();
    this.refreshModifiers();
    return true;
  }

  buyTalisman(id, cost) {
    const resolved = LEGACY_TALISMAN_MAP[id] || id;
    const spec = TALISMAN_META.find((t) => t.id === resolved);
    if ((spec?.requiresClear || spec?.requiresCampaignClear) && (this.meta.clears || 0) < 1) return false;
    if (this.ownsTalisman(resolved) || this.meta.merit < cost) return false;
    this.meta.merit -= cost;
    this.meta.talismans[resolved] = true;
    const eq = this.meta.equippedTalismans || [];
    if (eq.length < MAX_EQUIPPED_TALISMANS && !eq.includes(resolved)) eq.push(resolved);
    this.meta.equippedTalismans = eq;
    this._saveMeta();
    this.refreshModifiers();
    return true;
  }

  recordBestiaryKill(kind) {
    this.meta.bestiary[kind] = (this.meta.bestiary[kind] || 0) + 1;
    if (this.kills % 5 === 0) {
      const mult = (this.player.shrineGreed ? 2 : 1) * (this.bloodMoonHeat ? 2 : 1) * (1 + (this.mods.meritBonusPct || 0));
      this.meta.merit += Math.round(mult);
      this._saveMeta();
    }
  }

  addLore(stageId) {
    if (!this.discoveredLore.includes(stageId)) {
      this.discoveredLore.push(stageId);
    }
  }

  _createFreshPlayer(heroId = 'hero') {
    const mods = computeLoadoutModifiers(this.meta.equippedTalismans, {});
    const h = getHeroById(heroId);
    const startWeapons = Array.isArray(h.startWeapons) ? h.startWeapons : [0];
    const activeW = h.activeWeapon ?? startWeapons[0] ?? 0;
    const owned = WEAPONS.map((_, i) => i === 0 || startWeapons.includes(i));
    const ammo = WEAPONS.map((w, i) => {
      if (!Number.isFinite(w.maxAmmo)) return Infinity;
      return startWeapons.includes(i) ? (w.ammoPack || 24) * 2 : 0;
    });
    const shellBonus = mods.stageStartArmor || 0;
    const startDrones = (h.startDrone ? 1 : 0) + (mods.startingDrones || 0);
    const baseHp = h.hp || 135;
    return {
      hp: baseHp,
      maxHp: baseHp,
      armor: 60 + shellBonus,
      maxArmor: 100 + shellBonus,
      lives: 3,
      money: 450,
      dynamite: 2,
      droneCount: startDrones,
      hasDrone: startDrones > 0,
      flashlightOn: true,
      dashCd: 0,
      dashTimer: 0,
      invulnTimer: 0,
      weaponIndex: activeW,
      ownedWeapons: owned,
      ammo,
      implants: { imp_hp: 0, imp_str: 0, imp_spd: 0, imp_acc: 0 },
      combo: 0,
      comboTimer: 0,
      feverTimer: 0,
      guardianCharge: 50 + Math.round((mods.startingRelicChargePct || 0) * 50),
      perks: [],
      perkStacks: {},
      shrineDamageBonus: 0,
      shrineCritBonus: 0,
      shrineLeechBonus: 0,
      shrineGreed: false,
      shrineCount: 0,
      nextPerkKillGoal: 40
    };
  }

  startNewGame(gameType = 'CAMPAIGN', difficulty = 'normal', startStage = 0, heroId = 'hero', bloodMoonHeat = false) {
    this.gameType = gameType;
    this.difficulty = difficulty;
    this.heroId = heroId;
    this.bloodMoonHeat = Boolean(bloodMoonHeat);
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, startStage));
    this.timeSec = 0;
    this.score = 0;
    this.kills = 0;
    this.stageKills = 0;
    this.bossSpawned = false;
    this.bossKilled = false;
    this.storyDmgBonus = 0;
    this.storyCritBonus = 0;
    this.storySpeedBonus = 0;
    this.bossSlowFactor = 1.0;
    this.discoveredLore = [];
    this.clearedStages = [];
    this.defeatedPhase3 = false;
    this.player = this._createFreshPlayer(heroId);
    this.refreshModifiers();

    if (gameType === 'SURVIVE') {
      this.player.money = 1200;
      this.player.ownedWeapons[2] = true;
      this.player.ammo[2] = 96;
      this.player.ownedWeapons[3] = true;
      this.player.ammo[3] = 48;
      this.player.ownedWeapons[4] = true;
      this.player.ammo[4] = 270;
    } else if (gameType === 'BOSS_RUSH') {
      this.player.money = 2400;
      this.player.armor = 120;
      this.player.maxArmor = 160;
      this.player.guardianCharge = 100;
      for (const wi of [0, 2, 3, 5, 6, 9]) {
        this.player.ownedWeapons[wi] = true;
        if (Number.isFinite(WEAPONS[wi]?.maxAmmo)) {
          this.player.ammo[wi] = Math.round(WEAPONS[wi].maxAmmo * 0.75);
        }
      }
    }
  }

  get bossRushBossId() {
    return BOSS_RUSH_ORDER[this.stageIndex] || BOSS_RUSH_ORDER[0];
  }

  get heroSpec() {
    return getHeroById(this.heroId);
  }

  get maxDroneCap() {
    return (this.heroSpec.maxDrones || 1) + (this.mods.bonusMaxDrones || 0);
  }

  getWeaponMaxAmmo(index) {
    const w = WEAPONS[index];
    if (!w || !Number.isFinite(w.maxAmmo)) return Infinity;
    const bonus = 1 + (this.mods.magSizeBonus || 0);
    return Math.ceil(w.maxAmmo * bonus);
  }

  applyStoryEffect(eff = {}) {
    const p = this.player;
    if (eff.armor) { p.maxArmor = Math.max(p.maxArmor, p.armor + eff.armor); p.armor += eff.armor; }
    if (eff.money) p.money += eff.money;
    if (eff.heal) p.hp = Math.min(p.maxHp, p.hp + eff.heal);
    if (eff.maxHp) { p.maxHp += eff.maxHp; p.hp += eff.maxHp; }
    if (eff.dynamite) p.dynamite += eff.dynamite;
    if (eff.dmgBuff) this.storyDmgBonus += eff.dmgBuff;
    if (eff.critBuff) this.storyCritBonus += eff.critBuff;
    if (eff.speedBuff) this.storySpeedBonus += eff.speedBuff;
    if (eff.slowBoss) this.bossSlowFactor = eff.slowBoss;
    if (eff.guardian) p.guardianCharge = Math.min(100, eff.guardian);
    if (eff.refillAmmo) {
      WEAPONS.forEach((w, i) => {
        if (p.ownedWeapons[i] && Number.isFinite(w.maxAmmo)) {
          const cap = this.getWeaponMaxAmmo(i);
          p.ammo[i] = Math.min(cap, p.ammo[i] + Math.round(cap * 0.5));
        }
      });
    }
  }

  get currentStage() {
    return STAGES[this.stageIndex] || STAGES[0];
  }

  get diffSpec() {
    return DIFFICULTIES[this.difficulty] || DIFFICULTIES.normal;
  }

  hasPerk(id) {
    return this.getPerkStack(id) > 0;
  }

  getPerkStack(id) {
    const resolved = LEGACY_PERK_MAP[id] || id;
    return this.player.perkStacks?.[resolved] || (this.player.perks?.includes(resolved) ? 1 : 0);
  }

  addPerk(id) {
    const resolved = LEGACY_PERK_MAP[id] || id;
    if (!this.player.perkStacks) this.player.perkStacks = {};
    const spec = ROGUELITE_PERKS.find((p) => p.id === resolved);
    const maxS = spec?.maxStack || 1;
    const cur = this.getPerkStack(resolved);
    if (cur < maxS) {
      this.player.perkStacks[resolved] = cur + 1;
    }
    if (!this.player.perks.includes(resolved)) {
      this.player.perks.push(resolved);
    }
    this.refreshModifiers();
    if (resolved === 'consecrated_ammo') {
      WEAPONS.forEach((w, i) => {
        if (this.player.ownedWeapons[i] && Number.isFinite(w.maxAmmo)) {
          const cap = this.getWeaponMaxAmmo(i);
          this.player.ammo[i] = Math.min(cap, (this.player.ammo[i] || 0) + Math.ceil((w.ammoPack || 15) * 0.4));
        }
      });
    }
  }

  get dashCooldownEffective() {
    const base = (Number(TUNING['player.dashCooldown']) || 0.9) * (this.heroSpec.dashMult || 1);
    const feverCut = this.player.feverTimer > 0 ? 1 - (this.mods.feverDashCdReduction || 0) : 1.0;
    return base * feverCut;
  }

  get moveSpeed() {
    const base = (this.heroSpec.speed || 270) * ((Number(TUNING['player.speed']) || 270) / 270);
    const feverMult = this.player.feverTimer > 0 ? 1.12 : 1.0;
    return base * (1 + (this.player.implants.imp_spd || 0) * 0.10 + this.storySpeedBonus) * feverMult;
  }

  get fireRateMult() {
    let mult = 1 / (1 + (this.mods.reloadSpeedBonus || 0) * 0.55);
    if (this.player.feverTimer > 0) mult *= 0.76;
    if ((this.player.whisperSpeedTimer || 0) > 0) {
      mult *= 1 / (1 + (this.mods.perfectDashFireRateBonus || 0.25));
    }
    return mult;
  }

  get damageMult() {
    const tuningMult = Number(TUNING['combat.damageMult']) || 1.0;
    const feverBonus = this.player.feverTimer > 0 ? 0.35 : 0;
    return tuningMult * (1 + (this.heroSpec.dmgBonus || 0) + (this.mods.baseDmgBonus || 0) + (this.player.implants.imp_str || 0) * 0.14 + this.player.shrineDamageBonus + this.storyDmgBonus + feverBonus);
  }

  get reactionDamageMult() {
    const feverBonus = this.player.feverTimer > 0 ? (this.mods.feverReactionDmgBonus || 0) : 0;
    return 1 + (this.mods.reactionDmgBonus || 0) + feverBonus;
  }

  get spreadMult() {
    return Math.max(0.35, 1 - (this.player.implants.imp_acc || 0) * 0.12);
  }

  get critChance() {
    return 0.08 + (this.heroSpec.critBonus || 0) + (this.mods.critChanceBonus || 0) + (this.player.implants.imp_acc || 0) * 0.10 + this.player.shrineCritBonus + this.storyCritBonus;
  }

  registerComboKill() {
    const p = this.player;
    p.combo += 1;
    p.comboTimer = 3.2 + (this.mods.comboDecayBonusSec || 0);
    if (p.combo >= 12 && p.feverTimer <= 0) {
      p.feverTimer = 7.5;
      if ((this.mods.feverHealPct || 0) > 0) {
        p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * this.mods.feverHealPct));
      }
      this.refreshModifiers();
    }
    const chargeGain = (this.mods.meritBonusPct || 0) > 0 ? 6.0 : 4.5;
    p.guardianCharge = Math.min(100, p.guardianCharge + chargeGain);

    if (p.shrineLeechBonus > 0) {
      p.hp = Math.min(p.maxHp, p.hp + p.shrineLeechBonus);
    }
  }

  applyShrineOffer(offerId) {
    const p = this.player;
    p.shrineCount = (p.shrineCount || 0) + 1;
    if (offerId === 'shrine_blood_pact') {
      p.maxHp = Math.max(50, Math.round(p.maxHp * 0.75));
      p.hp = Math.min(p.hp, p.maxHp);
      p.shrineDamageBonus += 0.45;
    } else if (offerId === 'shrine_greed_curse') {
      p.shrineGreed = true;
    } else if (offerId === 'shrine_glass_cannon') {
      p.armor = 0;
      p.shrineCritBonus += 0.28;
      p.shrineLeechBonus += 2;
    }
  }

  selectWeapon(index) {
    if (index < 0 || index >= WEAPONS.length) return false;
    if (!this.player.ownedWeapons[index]) return false;
    this.player.weaponIndex = index;
    return true;
  }

  unlockOrDropWeapon(index) {
    if (index < 0 || index >= WEAPONS.length) return;
    const w = WEAPONS[index];
    this.player.ownedWeapons[index] = true;
    const addAmmo = w.ammoPack > 0 ? w.ammoPack * 2 : 0;
    if (Number.isFinite(w.maxAmmo)) {
      this.player.ammo[index] = Math.min(this.getWeaponMaxAmmo(index), (this.player.ammo[index] || 0) + addAmmo);
    }
    this.player.weaponIndex = index;
  }

  _resolveWeaponIdx(idOrIndex) {
    if (typeof idOrIndex === 'number') return idOrIndex;
    return WEAPONS.findIndex((w) => w.id === idOrIndex);
  }

  buyWeapon(idOrIndex) {
    const idx = this._resolveWeaponIdx(idOrIndex);
    const w = WEAPONS[idx];
    if (!w || this.player.ownedWeapons[idx] || this.player.money < w.price) return false;
    this.player.money -= w.price;
    this.player.ownedWeapons[idx] = true;
    this.player.ammo[idx] = Math.min(this.getWeaponMaxAmmo(idx), (w.ammoPack || 0) * 2);
    this.player.weaponIndex = idx;
    return true;
  }

  buyAmmo(idOrIndex) {
    const idx = this._resolveWeaponIdx(idOrIndex);
    const w = WEAPONS[idx];
    const cap = this.getWeaponMaxAmmo(idx);
    if (!w || !this.player.ownedWeapons[idx] || !Number.isFinite(w.maxAmmo)) return false;
    if (this.player.ammo[idx] >= cap || this.player.money < w.ammoPrice) return false;
    this.player.money -= w.ammoPrice;
    this.player.ammo[idx] = Math.min(cap, this.player.ammo[idx] + w.ammoPack);
    return true;
  }

  buyGear(id) {
    const g = GEAR_ITEMS.find((x) => x.id === id);
    if (!g || this.player.money < g.price) return false;
    if (g.type === 'armor') {
      if (this.player.armor >= g.maxArmor) return false;
      this.player.money -= g.price;
      this.player.maxArmor = Math.max(this.player.maxArmor, g.maxArmor);
      this.player.armor = Math.min(this.player.maxArmor, this.player.armor + g.amount);
      return true;
    }
    if (g.type === 'heal') {
      if (this.player.hp >= this.player.maxHp) return false;
      this.player.money -= g.price;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + g.amount);
      return true;
    }
    if (g.type === 'life') {
      this.player.money -= g.price;
      this.player.lives += g.amount;
      return true;
    }
    if (g.type === 'drone') {
      if ((this.player.droneCount || 0) >= this.maxDroneCap) return false;
      this.player.money -= g.price;
      this.player.droneCount = (this.player.droneCount || 0) + 1;
      this.player.hasDrone = true;
      return true;
    }
    if (g.type === 'dynamite') {
      this.player.money -= g.price;
      this.player.dynamite += g.amount;
      return true;
    }
    return false;
  }

  buyImplant(id) {
    const imp = IMPLANT_ITEMS.find((x) => x.id === id);
    if (!imp) return false;
    const lvl = this.player.implants[id] || 0;
    if (lvl >= imp.maxLevel) return false;
    const cost = imp.basePrice + lvl * imp.stepPrice;
    if (this.player.money < cost) return false;
    this.player.money -= cost;
    this.player.implants[id] = lvl + 1;
    if (imp.stat === 'maxHp') {
      this.player.maxHp += imp.bonus;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + imp.bonus);
    }
    return true;
  }

  markStageCleared(stageId) {
    if (!this.clearedStages) this.clearedStages = [];
    if (stageId && !this.clearedStages.includes(stageId)) {
      this.clearedStages.push(stageId);
    }
  }

  prepareNextStage() {
    this.markStageCleared(this.currentStage?.id);
    this.stageIndex = Math.min(STAGES.length - 1, this.stageIndex + 1);
    this.stageKills = 0;
    this.bossSpawned = false;
    this.bossKilled = false;
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + Math.round(this.player.maxHp * 0.35));
    if ((this.mods.stageStartArmor || 0) > 0) {
      this.player.armor = Math.min(this.player.maxArmor, this.player.armor + this.mods.stageStartArmor);
    }
    this.storyDmgBonus = 0;
    this.storyCritBonus = 0;
    this.storySpeedBonus = 0;
    this.bossSlowFactor = 1.0;
    this.saveProgress();
  }

  loadSavedRun() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (!d || d.schemaVersion !== 1 || typeof d.stageIndex !== 'number' || !d.player) return null;
      return d;
    } catch (_) {
      return null;
    }
  }

  saveProgress() {
    if (this.gameType !== 'CAMPAIGN') return;
    try {
      const payload = {
        schemaVersion: 1,
        heroId: this.heroId,
        difficulty: this.difficulty,
        stageIndex: this.stageIndex,
        score: Math.floor(this.score),
        kills: this.kills,
        timeSec: Math.floor(this.timeSec),
        discoveredLore: this.discoveredLore,
        clearedStages: this.clearedStages,
        defeatedPhase3: this.defeatedPhase3,
        player: this.player
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  clearSavedRun() {
    try { localStorage.removeItem(SAVE_KEY); } catch (_) {}
  }

  resumeSavedRun() {
    const saved = this.loadSavedRun();
    if (!saved) return false;
    this.gameType = 'CAMPAIGN';
    this.heroId = saved.heroId || 'hero';
    this.difficulty = saved.difficulty || 'normal';
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, saved.stageIndex));
    this.score = Number(saved.score) || 0;
    this.kills = Number(saved.kills) || 0;
    this.timeSec = Number(saved.timeSec) || 0;
    this.discoveredLore = Array.isArray(saved.discoveredLore) ? saved.discoveredLore : [];
    this.clearedStages = Array.isArray(saved.clearedStages) ? saved.clearedStages : [];
    this.defeatedPhase3 = Boolean(saved.defeatedPhase3);
    this.stageKills = 0;
    this.bossSpawned = false;
    this.bossKilled = false;
    const migratedStacks = {};
    if (saved.player?.perkStacks) {
      for (const [k, v] of Object.entries(saved.player.perkStacks)) {
        migratedStacks[LEGACY_PERK_MAP[k] || k] = v;
      }
    }
    this.player = { ...this._createFreshPlayer(this.heroId), ...saved.player, perkStacks: migratedStacks };
    this.refreshModifiers();
    return true;
  }

  loadScores() {
    try {
      const raw = localStorage.getItem(SCORE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  saveScore(outcome) {
    const earnedMerit = Math.max(10, Math.floor(this.kills * 0.4 + (outcome === 'VICTORY' ? 60 : 15)));
    if (outcome === 'VICTORY') {
      this.meta.clears = (this.meta.clears || 0) + 1;
    }
    const heatMult = this.bloodMoonHeat ? 2 : 1;
    this.meta.merit += Math.round(earnedMerit * heatMult * (1 + (this.mods.meritBonusPct || 0)));
    this._saveMeta();

    const scores = this.loadScores();
    scores.push({
      score: Math.floor(this.score),
      kills: this.kills,
      stage: this.stageIndex + 1,
      mode: this.gameType,
      diff: this.difficulty,
      outcome,
      date: new Date().toLocaleDateString('th-TH')
    });
    scores.sort((a, b) => b.score - a.score);
    const trimmed = scores.slice(0, 10);
    try {
      localStorage.setItem(SCORE_KEY, JSON.stringify(trimmed));
    } catch (_) {}
    return trimmed;
  }
}
