// src/systems/missionSystem.js
// Dynamic In-Stage Tactical Mission System — Blood Lotus: Siam v2.5
// Gives 3 engaging rotating side-missions per stage so every run feels alive, rewarding, and never repetitive!

const MISSION_TEMPLATES = [
  {
    id: 'kill_spree',
    type: 'kills',
    title: 'ล้างบางฝูงอสูร',
    desc: (t) => `สังหารอสูรให้ครบ ${t} ตน`,
    target: (stage) => Math.max(12, Math.min(35, Math.round((stage.killTarget || 50) * 0.35))),
    reward: { money: 130, merit: 10, heal: 20 }
  },
  {
    id: 'seal_portals',
    type: 'portals',
    title: 'ปิดผนึกประตูมิติ',
    desc: (t) => `ทำลายประตูมิติอสูร ${t} บาน`,
    target: (stage) => Math.max(1, Math.min(2, (stage.portals || []).length)),
    reward: { money: 185, merit: 15, guardian: 35 }
  },
  {
    id: 'combo_master',
    type: 'combo',
    title: 'นักล่าคอมโบไร้ปรานี',
    desc: (t) => `ทำคอมโบต่อเนื่อง x${t}`,
    target: (stage) => Math.min(18, 8 + Math.floor((stage.id || 1) * 0.8)),
    reward: { money: 150, merit: 12, dynamite: 1 }
  },
  {
    id: 'element_chain',
    type: 'reactions',
    title: 'ปรมาจารย์คอมโบธาตุ',
    desc: (t) => `กระตุ้นคอมโบธาตุ ${t} ครั้ง`,
    target: (stage) => Math.min(8, 3 + Math.floor((stage.id || 1) / 3)),
    reward: { money: 165, merit: 15, armor: 30 }
  },
  {
    id: 'perfect_dodge',
    type: 'parry',
    title: 'ย่างก้าวแคล้วคลาด',
    desc: (t) => `พุ่งหลบเฉียดตาย (Perfect Dash) ${t} ครั้ง`,
    target: () => 2,
    reward: { money: 145, merit: 14, heal: 25 }
  },
  {
    id: 'untouchable',
    type: 'no_hit_time',
    title: 'จิตนิ่งไร้รอยขีดข่วน',
    desc: (t) => `ไม่เสีย HP ต่อเนื่อง ${t} วินาที`,
    target: () => 18,
    reward: { money: 175, merit: 18, armor: 35 }
  }
];

export class MissionSystem {
  constructor(stage, run, callbacks = {}, soundMgr = null) {
    this.stage = stage;
    this.run = run;
    this.callbacks = callbacks;
    this.soundMgr = soundMgr;
    this.missions = this._buildStageMissions(stage);
    this.noHitStreak = 0;
  }

  _buildStageMissions(stage) {
    const hasPortals = (stage.portals || []).length > 0;
    const pool = MISSION_TEMPLATES.filter((m) => (m.type === 'portals' ? hasPortals : true));
    // Always include 1 kill/portal action mission + 2 varied tactical missions
    const seed = (stage.id || 1) * 7 + Math.floor(Math.random() * 10);
    const picked = [];
    const first = pool.find((m) => (hasPortals && stage.id % 2 === 1 ? m.type === 'portals' : m.type === 'kills')) || pool[0];
    picked.push(first);
    const rest = pool.filter((m) => m.id !== first.id);
    for (let i = 0; i < rest.length && picked.length < 3; i++) {
      picked.push(rest[(seed + i * 2) % rest.length]);
    }
    const uniq = Array.from(new Map(picked.map((m) => [m.id, m])).values()).slice(0, 3);
    return uniq.map((tpl) => {
      const target = tpl.target(stage);
      return {
        id: tpl.id,
        type: tpl.type,
        title: tpl.title,
        desc: tpl.desc(target),
        target,
        progress: 0,
        completed: false,
        reward: tpl.reward
      };
    });
  }

  _advance(type, amount = 1, isAbsolute = false) {
    for (const m of this.missions) {
      if (m.completed || m.type !== type) continue;
      m.progress = isAbsolute ? Math.max(m.progress, amount) : m.progress + amount;
      if (m.progress >= m.target) {
        m.progress = m.target;
        m.completed = true;
        this._grantReward(m);
      }
    }
  }

  _grantReward(m) {
    const p = this.run.player;
    const r = m.reward || {};
    if (r.money) p.money += r.money;
    if (r.merit) {
      this.run.meta.merit = (this.run.meta.merit || 0) + r.merit;
      this.run._saveMeta?.();
    }
    if (r.heal) p.hp = Math.min(p.maxHp, p.hp + r.heal);
    if (r.armor) { p.maxArmor = Math.max(p.maxArmor, p.armor + r.armor); p.armor += r.armor; }
    if (r.dynamite) p.dynamite += r.dynamite;
    if (r.guardian) p.guardianCharge = Math.min(100, p.guardianCharge + r.guardian);

    this.run.score += 350;
    this.soundMgr?.playSfx?.('mission_clear', 80, 0.9);
    const rewardTxt = [
      r.money ? `+${r.money} ฿` : '',
      r.merit ? `+${r.merit} บุญ` : '',
      r.heal ? `+${r.heal} HP` : '',
      r.armor ? `+${r.armor} เกราะ` : '',
      r.dynamite ? `+${r.dynamite} ประทัด` : '',
      r.guardian ? `+${r.guardian}% [Q]` : ''
    ].filter(Boolean).join(' ');
    this.callbacks.onBanner?.(`★ MISSION CLEAR: ${m.title} (${rewardTxt})`, '#facc15');
  }

  onKill() { this._advance('kills', 1); }
  onPortalSealed() { this._advance('portals', 1); }
  onCombo(combo) { this._advance('combo', combo, true); }
  onReaction() { this._advance('reactions', 1); }
  onDashParry() { this._advance('parry', 1); }
  onPlayerHit() {
    this.noHitStreak = 0;
    for (const m of this.missions) {
      if (!m.completed && m.type === 'no_hit_time') m.progress = 0;
    }
  }

  update(dt) {
    if (this.run.mode !== 'PLAYING') return;
    this.noHitStreak += dt;
    this._advance('no_hit_time', Math.floor(this.noHitStreak), true);
  }

  getSnapshot() {
    return this.missions.map((m) => ({
      id: m.id,
      title: m.title,
      desc: m.desc,
      progress: Math.min(m.target, Math.floor(m.progress)),
      target: m.target,
      completed: m.completed
    }));
  }
}
