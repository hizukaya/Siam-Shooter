import { WEAPONS, MONSTER_TYPES, ELEMENTS, resolveElementalReaction } from '../data/thaiContent.js';
import { BOSS_STATES, BossController } from '../data/bosses.js';
import { ALL_BOSS_DEFS, linkTwinYaksha } from '../data/bossesExtra.js';
import { MONSTERS, AI_BEHAVIORS, rollStageEnemy } from '../data/monsters.js';
import { STAGES } from '../data/stages.js';
import { TUNING, onTuningChange } from '../rules/gameRules.js';
import { FlowField, ObjectPool } from '../systems/flowFieldAndPool.js';
import { VfxDirector } from '../render/vfxEngine.js';
import { MissionSystem } from '../systems/missionSystem.js';

export class PlayScene extends Phaser.Scene {
  constructor() {
    super('PlayScene');
    this.run = null;
    this.soundMgr = null;
    this.callbacks = {};
  }

  init(data) {
    this.run = data.run;
    this.soundMgr = data.soundMgr;
    this.callbacks = data.callbacks || {};
  }

  create() {
    const stage = this.run.currentStage;
    this.stage = stage;

    this.physics.world.setBounds(0, 0, stage.width, stage.height);
    this.cameras.main.setBounds(0, 0, stage.width, stage.height);
    this.cameras.main.setBackgroundColor('#050508');

    this.bloomFX = null;
    try {
      if (this.cameras.main.postFX) {
        this.bloomFX = this.cameras.main.postFX.addBloom(
          0xffffff, 1, 1, Number(TUNING['vfx.bloomStrength']) || 1.25, 1.0, 2
        );
        this.cameras.main.postFX.addVignette(0.5, 0.5, 0.92, 0.38);
      }
    } catch (_) {}

    this.vfx = new VfxDirector(this);
    this.missions = new MissionSystem(stage, this.run, this.callbacks, this.soundMgr);

    this._unsubTuning = onTuningChange((id, val) => {
      if (id === 'vfx.bloomStrength' && this.bloomFX) {
        this.bloomFX.strength = Number(val) || 0;
      } else if (id === 'swarm.hpMult') {
        const nextMult = Number(val) || 1.0;
        const prevMult = this._activeHpMult || 1.0;
        const ratio = nextMult / prevMult;
        this._activeHpMult = nextMult;
        this.monsters?.children.each((m) => {
          if (!m.active) return;
          m.maxHp = Math.max(1, Math.round(m.maxHp * ratio));
          m.hp = Math.max(1, Math.round(m.hp * ratio));
          if (m.bossCtrl) {
            m.bossCtrl.maxHp = m.maxHp;
            m.bossCtrl.hp = m.hp;
          }
        });
      }
    });
    this._activeHpMult = Number(TUNING['swarm.hpMult']) || 1.0;

    // Chunked 64px Flow-Field Navigation Grid (GDD v2.0)
    this.flowField = new FlowField(stage.width, stage.height, 64);
    this.flowField.buildGrid(stage.walls, stage.pillars);
    this.flowTimer = 0;

    // World Floor (Seamless High-Detail Plates with Per-Stage Lazy Loading!)
    const targetFloorKey = `floor_${stage.theme}`;
    const initialFloorTex = this.textures.exists(targetFloorKey) ? targetFloorKey : 'floor_storm_temple';
    this.floorSprite = this.add.tileSprite(stage.width / 2, stage.height / 2, stage.width, stage.height, initialFloorTex)
      .setTileScale(0.85, 0.85)
      .setDepth(0);
    if (!this.textures.exists(targetFloorKey)) {
      this.load.image(targetFloorKey, `./assets/stages/${targetFloorKey}.png`);
      this.load.once(`filecomplete-image-${targetFloorKey}`, () => {
        if (this.floorSprite?.active && this.textures.exists(targetFloorKey)) {
          this.floorSprite.setTexture(targetFloorKey);
        }
      });
      this.load.start();
    }
    this.bloodGroup = this.add.group();

    // Start Real Per-Stage Procedural Ambience + Stop cleanly on scene shutdown
    this.soundMgr?.startAmbience?.(stage.theme);
    this.events.once('shutdown', () => this.soundMgr?.stopAmbience?.());
    this.events.once('destroy', () => this.soundMgr?.stopAmbience?.());

    // Wave Escalation, Diegetic Ground Storytelling & Local Ghost Replay state
    this._warnedPreBoss = false;
    this._feverFinisherDone = false;
    this.wetFootTimer = 0;
    this.footDecalPool = [];
    this.casingPool = [];
    this.ghostFrames = [];
    this.ghostRecordCd = 0;
    this.ghostReplayData = null;
    this.ghostSprite = null;
    if (this.run.gameType === 'BOSS_RUSH') {
      try {
        const saved = JSON.parse(localStorage.getItem(`bls_ghost_br_${stage.id}`) || 'null');
        if (Array.isArray(saved) && saved.length > 2) {
          this.ghostReplayData = saved;
          this.ghostSprite = this.add.image(saved[0][1], saved[0][2], this.run.heroSpec.spriteKey || 'hero')
            .setDepth(9.6).setDisplaySize(76, 76).setTint(0x38bdf8).setAlpha(0.32);
        }
      } catch (_) {}
    }

    // Oil Spills (Stage 3 Cursed Depot — ignites into Bangkok Inferno!)
    this.oilZones = [];
    for (const op of stage.oilSpills || []) {
      const sp = this.add.image(op.x, op.y, 'oil_spill').setDepth(2.1).setDisplaySize(op.r * 2.1, op.r * 1.6);
      this.oilZones.push({ x: op.x, y: op.y, r: op.r, burning: 0, sprite: sp, burnCd: 0 });
    }
    this.hazardCd = 3.5;
    this.windForceX = 0;
    this.windForceY = 0;
    this.bossDarknessOverride = null;
    this.raftSpeedScale = 1.0;
    this.labGatesForceActive = false;
    this.labGatesForceTimer = 0;
    this.floatingRafts = [];
    this.expandingRings = [];
    this.floatingLanterns = [];
    this.sanctuarySigils = [];
    this.powerRune = null;
    this.powerRuneCd = 10.0;
    this.mrtTrainCd = 7.5;
    this.playerSlowTimer = 0;
    this.isSignalJammed = false;
    this._flowVec = { x: 0, y: 0 };

    // Stage 12 Grand Ritual Mandala & 4 Safe Golden Sanctuary Light Sigils (push back 80% Eclipse!)
    if (stage.theme === 'blood_sanctum') {
      const floorSeal = this.add.image(stage.width / 2, stage.height / 2, 'yantra_mandala_crisp')
        .setDepth(1).setBlendMode(Phaser.BlendModes.ADD).setTint(0xf43f5e).setDisplaySize(720, 720).setAlpha(0.32);
      this.tweens.add({ targets: floorSeal, angle: 360, duration: 38000, repeat: -1 });
      const spots = [{ x: 640, y: 620 }, { x: 1760, y: 620 }, { x: 640, y: 1180 }, { x: 1760, y: 1180 }];
      for (const sp of spots) {
        const ring = this.add.image(sp.x, sp.y, 'yantra_mandala_crisp')
          .setDepth(2.4).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfacc15).setDisplaySize(210, 210).setAlpha(0.55);
        this.tweens.add({ targets: ring, angle: -360, duration: 14000, repeat: -1 });
        this.vfx?._playPixelFx?.('pxfx_brazier', sp.x, sp.y - 4, 0.72, { depth: 4.5, keepAlive: true, alpha: 0.92 });
        this.sanctuarySigils.push({ x: sp.x, y: sp.y, r: 105, sprite: ring, healTick: 0 });
      }
    }

    // Stage 4 Living Floating Market Spirit Lanterns drifting softly on canals
    if (stage.theme === 'ghost_market') {
      for (let i = 0; i < 8; i++) {
        const lx = 260 + (i % 4) * 580 + (i % 2) * 90;
        const ly = 320 + Math.floor(i / 4) * 980;
        const lantern = this.add.image(lx, ly, 'vfx_flare_01')
          .setDepth(4.2).setBlendMode(Phaser.BlendModes.ADD).setTint(i % 2 === 0 ? 0xfbbf24 : 0x38bdf8).setDisplaySize(54, 54).setAlpha(0.75);
        this.floatingLanterns.push({ img: lantern, baseX: lx, baseY: ly, phase: i * 1.1 });
      }
    }

    // Cursed Ponds (Used by Water Phi-Phrai Buff, Lightning-Water Synergy, @pixelfx Ripples & Bubbles!)
    for (const p of stage.ponds) {
      const pond = this.add.image(p.x, p.y, 'pond_cursed').setDepth(2).setDisplaySize(p.r * 2.4, p.r * 1.72);
      const sheen = this.add.image(p.x, p.y - 4, 'vfx_flare_01')
        .setDepth(2.5).setBlendMode(Phaser.BlendModes.ADD).setTint(stage.theme === 'sewer_sanctum' ? 0x22c55e : 0xf43f5e).setDisplaySize(p.r * 1.1, p.r * 0.8).setAlpha(0.20);
      this.tweens.add({ targets: pond, scaleX: pond.scaleX * 1.025, scaleY: pond.scaleY * 0.975, duration: 2800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: sheen, alpha: 0.40, duration: 1900, yoyo: true, repeat: -1 });
      // Living @pixelfx concentric water ripples
      this.vfx?._playPixelFx?.('pxfx_ripples', p.x, p.y + 4, Math.max(0.85, p.r / 155), { depth: 2.8, keepAlive: true, alpha: 0.72 });
      // Rising toxic/swamp bubbles on swamp & sewer stages
      if (stage.theme === 'blood_swamp' || stage.theme === 'sewer_sanctum') {
        this.vfx?._playPixelFx?.('pxfx_bubbles', p.x + (p.x % 40) - 20, p.y + 18, 0.85, {
          depth: 3.1, keepAlive: true, alpha: 0.80,
          tint: stage.theme === 'sewer_sanctum' ? 0x4ade80 : 0xf43f5e
        });
      }
      // Natural CC0 @pixel-sprites lotus flowers floating on ponds
      const lotusKey = (stage.theme === 'blood_swamp' || stage.theme === 'puppet_graveyard') ? 'prop_lotus_withered' : 'prop_lotus_pad';
      if (this.textures.exists(lotusKey)) {
        for (let k = 0; k < 3; k++) {
          const ang = (k / 3) * Math.PI * 2 + p.x * 0.01;
          const lx = p.x + Math.cos(ang) * (p.r * 0.46);
          const ly = p.y + Math.sin(ang) * (p.r * 0.30);
          const lot = this.add.image(lx, ly, lotusKey).setDepth(3.0).setScale(2.1 + (k % 2) * 0.4).setAlpha(0.92);
          this.tweens.add({ targets: lot, y: ly + 3.5, angle: { from: -4, to: 4 }, duration: 2400 + k * 450, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
      }
    }

    // Wooden Swamp Bridges (Walkable visual bridges / drifting rafts)
    for (const br of stage.bridges || []) {
      const sh = this.add.ellipse(br.x, br.y + 18, 220, 110, 0x000000, 0.45).setDepth(3);
      const img = this.add.image(br.x, br.y, 'bridge_wood').setDepth(4).setDisplaySize(230, 185);
      this.floatingRafts.push({ baseX: br.x, baseY: br.y, phase: br.x * 0.01, img, shadow: sh });
    }

    // Drifting Ground Fog Wisps for Smooth Atmospheric Depth
    for (let i = 0; i < 6; i++) {
      const fx = 280 + (i % 3) * 760;
      const fy = 360 + Math.floor(i / 3) * 760;
      const fog = this.add.image(fx, fy, 'fog_wisp').setDepth(5).setDisplaySize(540, 540).setAlpha(0.55);
      this.tweens.add({ targets: fog, x: fx + (i % 2 === 0 ? 110 : -110), alpha: 0.25, duration: 7500 + i * 700, yoyo: true, repeat: -1 });
    }

    // Sealable / Destructible Ritual Portals (Idea 3)
    this.portals = this.physics.add.staticGroup();
    for (const pt of stage.portals) {
      const seal = this.add.image(pt.x, pt.y, 'portal_seal').setDepth(3).setDisplaySize(164, 128).setAlpha(0.96);
      const vortex = this.add.image(pt.x, pt.y, 'vfx_twirl_02')
        .setDepth(3.6).setBlendMode(Phaser.BlendModes.ADD).setTint(0xe11d48).setDisplaySize(148, 118).setAlpha(0.46);
      const glow = this.add.image(pt.x, pt.y, 'yantra_mandala_crisp')
        .setDepth(4).setBlendMode(Phaser.BlendModes.ADD).setTint(0xf43f5e).setDisplaySize(136, 108).setAlpha(0.84);
      seal.hp = 520;
      seal.maxHp = 520;
      seal.glowSprite = glow;
      seal.vortexSprite = vortex;
      seal.riftSprite = this.vfx.spawnPortalRift(pt.x, pt.y, 1.35);
      this.physics.add.existing(seal, true);
      if (seal.body.setCircle) seal.body.setCircle(54, (seal.width - 108) / 2, (seal.height - 108) / 2);
      this.portals.add(seal);

      this.tweens.add({ targets: seal, scaleX: seal.scaleX * 1.04, scaleY: seal.scaleY * 1.04, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: vortex, angle: 360, duration: 4800, repeat: -1 });
      this.tweens.add({ targets: glow, angle: -360, alpha: 0.35, duration: 3200, yoyo: true, repeat: -1 });
    }

    // Environmental Signs, Shrines, Stalls & Cyber Pod Light Nodes
    this.signGlows = [];

    // Stage 12 Sanctuary Sigil light nodes (initialized after signGlows exists)
    for (const ss of this.sanctuarySigils || []) {
      this.signGlows.push({ x: ss.x, y: ss.y });
    }

    // Cursed Shrine (Idea 7)
    this.shrineObj = this._spawnCursedShrine(stage);

    // Walls, Pillars & Crates
    this.obstacles = this.physics.add.staticGroup();
    this.crates = this.physics.add.staticGroup();
    const isCyber = stage.theme === 'cyber_lab' || stage.theme === 'neon_alley' || stage.theme === 'signal_spire' || stage.theme === 'mrt_ghost_line';
    const wallKey = isCyber ? 'wall_cyber' : 'wall_temple';
    for (const w of stage.walls) {
      const wd = 10 + w.y * 0.01;
      // Soft grounded south-east cast shadow + subtle dark curb baseboard
      this.add.rectangle(w.x + 10, w.y + 13, w.w + 8, w.h + 10, 0x000000, 0.52).setDepth(wd - 0.25);
      this.add.rectangle(w.x, w.y + w.h * 0.5 + 3, w.w + 2, 10, isCyber ? 0x0f172a : 0x1c1917, 0.72).setDepth(wd - 0.12);
      const rect = this.add.tileSprite(w.x, w.y, w.w, w.h, wallKey).setDepth(wd);
      // Crisp 3D top-cap rim bevel & dark outline for architectural depth
      this.add.rectangle(w.x, w.y, w.w, w.h, 0x000000, 0)
        .setStrokeStyle(2.5, isCyber ? 0x0f172a : 0x090605, 0.92).setDepth(wd + 0.04);
      this.add.rectangle(w.x, w.y - w.h * 0.5 + 3, w.w - 4, 4, isCyber ? 0x38bdf8 : 0xfbbf24, isCyber ? 0.28 : 0.18).setDepth(wd + 0.05);
      this.physics.add.existing(rect, true);
      this.obstacles.add(rect);
    }

    for (const pil of stage.pillars) {
      this.add.ellipse(pil.x, pil.y + 10, pil.r * 2.2, pil.r * 1.1, 0x000000, 0.52).setDepth(9.9 + pil.y * 0.01);
      const img = this.add.image(pil.x, pil.y, 'pillar_thai')
        .setOrigin(0.5, 0.84)
        .setDepth(10 + pil.y * 0.01)
        .setDisplaySize(pil.r * 2.0, pil.r * 4.2);
      this.physics.add.existing(img, true);
      if (img.body.setCircle) {
        const sc = img.width / img.displayWidth;
        const br = pil.r * sc;
        img.body.setCircle(br, img.width / 2 - br, img.height * 0.84 - br);
      }
      this.obstacles.add(img);
    }

    // Realistic Environment Obstacles & Foliage (2.5D Y-Sorted Trees, Market Stalls, Cyber Containment Pods)
    for (const tr of stage.trees || []) {
      this.add.ellipse(tr.x, tr.y + 6, 130, 56, 0x000000, 0.48).setDepth(9.9 + tr.y * 0.01);
      const tree = this.add.image(tr.x, tr.y, 'tree_cursed')
        .setOrigin(0.5, 0.84)
        .setDepth(10 + tr.y * 0.01)
        .setDisplaySize(176, 178);
      this.physics.add.existing(tree, true);
      if (tree.body.setCircle) {
        const sc = tree.width / tree.displayWidth;
        const br = 24 * sc;
        tree.body.setCircle(br, tree.width / 2 - br, tree.height * 0.84 - br);
      }
      this.obstacles.add(tree);
      this.tweens.add({ targets: tree, angle: { from: -1.3, to: 1.3 }, duration: 2900 + (tr.x % 700), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    for (const st of stage.stalls || []) {
      this.add.ellipse(st.x, st.y + 12, 154, 62, 0x000000, 0.45).setDepth(9.9 + st.y * 0.01);
      const stall = this.add.image(st.x, st.y, 'market_stall')
        .setOrigin(0.5, 0.72)
        .setDepth(10 + st.y * 0.01)
        .setDisplaySize(164, 110);
      this.physics.add.existing(stall, true);
      this.obstacles.add(stall);
      this.signGlows.push({ x: st.x, y: st.y + 10 });
    }
    for (const pod of stage.pods || []) {
      const cpod = this.add.image(pod.x, pod.y, 'cyber_pod')
        .setOrigin(0.5, 0.80)
        .setDepth(10 + pod.y * 0.01)
        .setDisplaySize(86, 104);
      const podGlow = this.add.image(pod.x, pod.y - 26, 'vfx_flare_01')
        .setDepth(10.2 + pod.y * 0.01).setBlendMode(Phaser.BlendModes.ADD).setTint(0x22d3ee).setDisplaySize(96, 96).setAlpha(0.45);
      this.tweens.add({ targets: podGlow, alpha: 0.78, duration: 1300 + (pod.x % 500), yoyo: true, repeat: -1 });
      // Crackling @pixelfx electric arc climbing around bio-pods & high-voltage towers!
      if (stage.theme === 'cyber_lab' || stage.theme === 'signal_spire' || stage.theme === 'mrt_ghost_line') {
        this.vfx?._playPixelFx?.('pxfx_spark_arc', pod.x, pod.y - 4, 0.62, { depth: 10.35 + pod.y * 0.01, keepAlive: true, alpha: 0.78, additive: true });
      }
      this.physics.add.existing(cpod, true);
      if (cpod.body.setCircle) {
        const sc = cpod.width / cpod.displayWidth;
        const br = 28 * sc;
        cpod.body.setCircle(br, cpod.width / 2 - br, cpod.height * 0.80 - br);
      }
      if (stage.hazard === 'laser_gates') {
        cpod.propType = 'bio_tank';
        cpod.hp = 60;
        cpod.glowRef = podGlow;
        this.crates.add(cpod);
      } else {
        this.obstacles.add(cpod);
      }
      this.signGlows.push({ x: pod.x, y: pod.y });
    }

    // Story Mentor Monk NPC Cameo in Stage 1 Courtyard (with subtle idle animation)
    if (stage.id === 1 && this.textures.exists('npc_monk')) {
      const mx = stage.spawn.x - 140;
      const my = stage.spawn.y + 18;
      this.add.ellipse(mx, my + 24, 54, 22, 0x000000, 0.45).setDepth(9.9 + my * 0.01);
      const monkKey = this.textures.exists('sheet_npc_monk') ? 'sheet_npc_monk' : 'npc_monk';
      const monk = this.add.sprite(mx, my, monkKey).setDepth(10 + my * 0.01).setDisplaySize(84, 84);
      if (this.anims.exists('npc_monk_idle')) monk.play('npc_monk_idle');
      this.add.text(mx, my - 54, 'หลวงพี่คงคา', {
        fontFamily: 'Kanit, sans-serif', fontSize: '12px', fontStyle: 'bold',
        color: '#fde047', backgroundColor: 'rgba(10,12,18,0.78)', padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setDepth(12 + my * 0.01);
    }

    // Environmental Signs
    for (const sg of stage.signs) {
      const panel = this.add.container(sg.x, sg.y).setDepth(10.5 + sg.y * 0.01);
      const colInt = Phaser.Display.Color.HexStringToColor(sg.col).color;
      const bg = this.add.rectangle(0, 0, 196, 46, 0x07090f, 0.92).setStrokeStyle(2, colInt);
      const t1 = this.add.text(0, -8, sg.title, { fontFamily: 'Kanit, sans-serif', fontSize: '15px', fontStyle: 'bold', color: sg.col }).setOrigin(0.5);
      const t2 = this.add.text(0, 11, sg.sub, { fontFamily: 'Chakra Petch, sans-serif', fontSize: '10px', color: '#e2e8f0' }).setOrigin(0.5);
      panel.add([bg, t1, t2]);
      this.signGlows.push({ x: sg.x, y: sg.y });
      if (stage.theme === 'neon_alley') {
        this.tweens.add({ targets: panel, alpha: 0.65, duration: 220, yoyo: true, repeat: -1, repeatDelay: 1600 });
      }
    }

    // Crates, Explosive Barrels & Real-World Environmental Storytelling Clutter
    this._spawnStageProps(stage);
    this._spawnStageClutter(stage);

    // Player Setup (Selectable Hero Class with Real ASF / Two-Bone IK Aseprite Sheet)
    this.heroAnimKey = this.run.heroSpec.spriteKey || 'hero';
    this.playerShadow = this.add.ellipse(stage.spawn.x, stage.spawn.y + 24, 52, 22, 0x000000, 0.45).setDepth(9.9 + stage.spawn.y * 0.01);
    const heroKey = this.textures.exists(`sheet_${this.heroAnimKey}`) ? `sheet_${this.heroAnimKey}` : this.heroAnimKey;
    this.player = this.physics.add.sprite(stage.spawn.x, stage.spawn.y, heroKey).setDepth(10 + stage.spawn.y * 0.01).setDisplaySize(84, 84);
    this.heroBaseScaleX = this.player.scaleX;
    this.heroBaseScaleY = this.player.scaleY;
    this.heroSquashX = 1.0;
    this.heroSquashY = 1.0;
    this.heroLean = 0;
    this.heroWasMoving = false;
    this.heroLastFlipX = false;
    this.heroAttacking = false;
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(this.player.width * 0.42, this.player.height * 0.42);
    this.player.body.setOffset(this.player.width * 0.29, this.player.height * 0.32);

    // Temple Braziers & Spirit Flames (Real 30fps @pixelfx ambient fire lighting!)
    this.torchLights = [];
    const useSpiritFlame = stage.theme === 'ghost_market' || stage.theme === 'mrt_ghost_line' || stage.theme === 'puppet_graveyard' || stage.theme === 'sewer_sanctum';
    const flameFxKey = useSpiritFlame ? 'pxfx_spirit_flame' : 'pxfx_brazier';
    const flameTint = stage.theme === 'sewer_sanctum' ? 0x4ade80 : useSpiritFlame ? 0x38bdf8 : 0xf97316;
    for (const tr of stage.torches || []) {
      // Shift roaring fire bowl slightly forward (+34px) so it stands cleanly IN FRONT of temple pillars!
      const fy = tr.y + 34;
      const orb = this.add.image(tr.x, fy - 18, 'vfx_flare_01')
        .setDepth(17).setBlendMode(Phaser.BlendModes.ADD).setTint(flameTint).setDisplaySize(86, 86).setAlpha(0.50);
      const fireSpr = this.vfx?._playPixelFx?.(flameFxKey, tr.x, fy, useSpiritFlame ? 0.68 : 0.62, {
        depth: 11.4 + tr.y * 0.01, keepAlive: true, alpha: 0.96
      });
      this.torchLights.push({ x: tr.x, y: fy, orb, fireSpr });
    }

    this.playerAura = this.add.image(stage.spawn.x, stage.spawn.y, 'yantra_mandala_crisp')
      .setDepth(23).setBlendMode(Phaser.BlendModes.ADD).setTint(this.run.mods.goldenUltimateAura ? 0xfde047 : 0xfacc15).setDisplaySize(96, 96).setAlpha(0.38);
    this.playerAuraOuter = this.add.image(stage.spawn.x, stage.spawn.y, 'guardian_giant')
      .setDepth(22.9).setBlendMode(Phaser.BlendModes.ADD).setTint(0xf43f5e).setDisplaySize(134, 134).setAlpha(0.0);
    this.yantraDomeGfx = this.add.image(stage.spawn.x, stage.spawn.y, 'yantra_mandala_crisp')
      .setDepth(24).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfde047).setDisplaySize(230, 230).setAlpha(0.78).setVisible(false);
    this.domeTimer = 0;

    this.flashlightBeam = this.add.image(stage.spawn.x, stage.spawn.y, 'light_cone')
      .setOrigin(0.04, 0.5).setDepth(82).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfef3c7).setAlpha(0.16);

    this.droneOrbs = [];
    for (let i = 0; i < 4; i++) {
      this.droneOrbs.push(
        this.add.image(stage.spawn.x + 48, stage.spawn.y - 36, 'vfx_star_06')
          .setDepth(29).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfde047).setDisplaySize(34, 34).setVisible(false)
      );
    }
    this.droneFireCd = 0;
    this.saisinTrailCd = 0;
    this.saisinZones = [];
    this.reactionCd = 0;

    this.orbitBlades = [];
    for (let i = 0; i < 4; i++) {
      this.orbitBlades.push(this.add.image(stage.spawn.x, stage.spawn.y, 'proj_blade').setDepth(28).setDisplaySize(42, 20).setVisible(false));
    }
    this.orbitAngle = 0;
    this.orbitHitTimer = 0;
    this.thunderAuraCd = 0;
    this.shotsFiredCount = 0;

    // Groups & Zero-GC Pooled Projectiles
    this.monsters = this.physics.add.group();
    this.playerBullets = this.physics.add.group();
    this.enemyBullets = this.physics.add.group();
    this.enemyBulletPool = new ObjectPool(
      () => this.enemyBullets.create(0, 0, 'proj_enemy').setDepth(30),
      {
        initialSize: 28,
        maxSize: 180,
        onAcquire: (b, cfg) => {
          b.setPosition(cfg.x, cfg.y).setTint(cfg.color || 0xf43f5e).setRotation(cfg.angle || 0);
          b.dmg = cfg.dmg || 14;
          b.isSeekerHeart = Boolean(cfg.isSeekerHeart);
          b.isPooled = true;
          b.setVelocity(Math.cos(cfg.angle) * (cfg.speed || 300), Math.sin(cfg.angle) * (cfg.speed || 300));
          b.lifeEvent?.remove?.();
          b.lifeEvent = this.time.delayedCall((cfg.lifeSec || 2.8) * 1000, () => this._releaseEnemyBullet(b));
        },
        onRelease: (b) => {
          b.lifeEvent?.remove?.();
          b.lifeEvent = null;
          b.setVelocity?.(0, 0);
          b.setOrigin?.(0.5, 0.5);
          b.clearTint?.();
          b.setBlendMode?.(Phaser.BlendModes.NORMAL);
          b.anims?.stop?.();
          b.setRotation?.(0);
        }
      }
    );
    this.drops = this.physics.add.group();
    this.poisonZones = [];
    this.waterZones = [];
    this.fireZones = [];
    this.bossCtrls = [];
    this.bossParryReady = false;
    this.lightPulses = [];
    this.telegraphGfx = this.add.graphics().setDepth(19);

    // One-Shot Particle Emitters (Blood, Petals, Sparks, Footstep Dust)
    this.bloodEmitter = this.add.particles(0, 0, 'pixel_white', {
      speed: { min: 70, max: 280 }, scale: { start: 0.9, end: 0 }, lifespan: { min: 260, max: 520 },
      tint: [0xdc2626, 0x991b1b, 0xf43f5e], emitting: false
    }).setDepth(35);
    this.petalEmitter = this.add.particles(0, 0, 'lotus_petal', {
      speed: { min: 55, max: 190 }, rotate: { min: 0, max: 360 }, scale: { start: 0.95, end: 0.2 },
      alpha: { start: 0.95, end: 0 }, lifespan: { min: 500, max: 900 }, emitting: false
    }).setDepth(36);
    this.sparkEmitter = this.add.particles(0, 0, 'vfx_spark_06', {
      speed: { min: 90, max: 340 }, scale: { start: 0.14, end: 0 }, alpha: { start: 1, end: 0 },
      lifespan: { min: 180, max: 360 }, blendMode: 'ADD', emitting: false
    }).setDepth(45);
    this.dustEmitter = this.add.particles(0, 0, 'vfx_smoke_04', {
      speed: { min: 14, max: 48 }, scale: { start: 0.09, end: 0.01 }, alpha: { start: 0.42, end: 0 },
      lifespan: { min: 240, max: 420 }, tint: [0x94a3b8, 0x64748b], emitting: false
    }).setDepth(18);
    this.stepDustCd = 0;
    this.stormFlashCd = 5.5;

    // Colliders & Overlaps
    this.physics.add.collider(this.player, this.obstacles);
    this.physics.add.collider(this.player, this.crates);
    this.physics.add.collider(this.monsters, this.obstacles);
    this.physics.add.collider(this.monsters, this.crates);
    this.physics.add.collider(this.monsters, this.monsters);

    this.physics.add.overlap(this.playerBullets, this.obstacles, (b) => this._onBulletHitWall(b));
    this.physics.add.overlap(this.playerBullets, this.crates, (b, c) => this._onBulletHitCrate(b, c));
    this.physics.add.overlap(this.playerBullets, this.portals, (b, pt) => this._onBulletHitPortal(b, pt));
    this.physics.add.overlap(this.playerBullets, this.monsters, (b, m) => this._onBulletHitMonster(b, m));
    this.physics.add.overlap(this.playerBullets, this.enemyBullets, (pb, eb) => {
      if (pb.active && eb.active && eb.isSeekerHeart) {
        this.sparkEmitter.explode(6, eb.x, eb.y);
        this._releaseEnemyBullet(eb);
      }
    });
    this.physics.add.overlap(this.enemyBullets, this.obstacles, (b) => this._releaseEnemyBullet(b));
    this.physics.add.overlap(this.enemyBullets, this.player, (p, b) => this._onEnemyBulletHitPlayer(b));
    this.physics.add.overlap(this.player, this.monsters, (p, m) => this._onMonsterTouchPlayer(m));
    this.physics.add.overlap(this.player, this.drops, (p, d) => this._onCollectDrop(d));

    // Camera & State
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.trauma = 0;
    this.hitStopTimer = 0;
    this.fireCd = 0;
    this.spawnTimer = 0;
    this.aimAngle = 0;
    this.bossRef = null;
    this.stageClearTriggered = false;
    this.touchInput = { mx: 0, my: 0, ax: 0, ay: 0, firing: false };

    // Input
    this.keys = this.input.keyboard.addKeys({
      up: 'W', down: 'S', left: 'A', right: 'D',
      up2: 'UP', down2: 'DOWN', left2: 'LEFT', right2: 'RIGHT',
      shift: 'SHIFT', space: 'SPACE', f: 'F', e: 'E', q: 'Q', esc: 'ESC'
    });
    this.input.mouse.disableContextMenu();

    this.input.keyboard.on('keydown', (ev) => {
      if (this.run.mode !== 'PLAYING') return;
      const keySlotMap = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6, '8': 7, '9': 8, '0': 9, '-': 10, '=': 11 };
      if (ev.key in keySlotMap) {
        if (this.run.selectWeapon(keySlotMap[ev.key])) this.soundMgr.playSfx('mouse_click', 40, 0.7);
      } else if (ev.code === 'KeyF') {
        this.run.player.flashlightOn = !this.run.player.flashlightOn;
        this.soundMgr.playSfx('energy_on', 60, 0.65);
      } else if (ev.code === 'Space') {
        this._triggerDynamite();
      } else if (ev.code === 'KeyQ') {
        this._triggerGuardianSummon();
      } else if (ev.code === 'KeyE') {
        this._tryOpenShrine();
      } else if (ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') {
        this._tryDash();
      } else if (ev.code === 'Escape') {
        this.callbacks.onPauseToggle?.();
      }
    });

    this.input.on('pointerdown', (pointer) => {
      if (this.run.mode !== 'PLAYING') return;
      this.soundMgr.unlock();
      if (pointer.rightButtonDown()) this._tryDash();
    });

    this._initDarknessLayer();
    this._initMinimapLayer();
    this._initWeather(stage.weather);

    // Collectible Lore Scroll for the current story chapter
    if (stage.lorePos) {
      this._spawnDrop(stage.lorePos.x, stage.lorePos.y, 'lore');
    }

    // Initial Swarm (skipped in Boss Rush for pure boss duel)
    const initCount = this.run.gameType === 'BOSS_RUSH'
      ? 0
      : Math.max(10, Math.round(stage.startSwarm * (Number(TUNING['swarm.density']) || 1)));
    for (let i = 0; i < initCount; i++) {
      this._spawnMonster(false, null, i < 6);
    }

    this.soundMgr.playMusic(stage.music);
    this.callbacks.onBossUpdate?.(null);

    this.events.once('shutdown', () => {
      this._unsubTuning?.();
      for (const ctrl of this.bossCtrls || []) ctrl.destroy();
      this.bossCtrls = [];
    });
  }

  _spawnCursedShrine(stage) {
    let sx = Phaser.Math.Clamp(stage.spawn.x + (stage.id % 2 === 0 ? 320 : -320), 220, stage.width - 220);
    let sy = Phaser.Math.Clamp(stage.spawn.y - 240, 220, stage.height - 220);
    // Keep shrine cleanly away from walls & pillars!
    const candidates = [
      [sx, sy],
      [stage.spawn.x + 280, stage.spawn.y - 140],
      [stage.spawn.x - 280, stage.spawn.y - 140],
      [stage.width / 2, stage.height / 2 + 120]
    ];
    for (const [cx, cy] of candidates) {
      if (this._isSpotClear(stage, cx, cy, 72)) { sx = cx; sy = cy; break; }
    }
    this.add.ellipse(sx, sy + 10, 82, 34, 0x000000, 0.5).setDepth(9.9 + sy * 0.01);
    const shrine = this.add.image(sx, sy, 'shrine_cursed').setOrigin(0.5, 0.86).setDepth(10 + sy * 0.01).setDisplaySize(108, 194);
    shrine.glowOrb = this.add.image(sx, sy - 92, 'vfx_flare_01')
      .setDepth(10.2 + sy * 0.01).setBlendMode(Phaser.BlendModes.ADD).setTint(0xf43f5e).setDisplaySize(76, 76).setAlpha(0.55);
    this.tweens.add({ targets: shrine.glowOrb, alpha: 0.9, duration: 1100, yoyo: true, repeat: -1 });
    // Flanking flickering brass-dish @pixelfx offering candles around every shrine!
    this.vfx?._playPixelFx?.('pxfx_candle', sx - 46, sy + 6, 0.56, { depth: 10.4 + sy * 0.01, keepAlive: true });
    this.vfx?._playPixelFx?.('pxfx_candle', sx + 46, sy + 6, 0.56, { depth: 10.4 + sy * 0.01, keepAlive: true });
    if (this.textures.exists('prop_clay_vase')) {
      this.add.image(sx - 64, sy + 14, 'prop_clay_vase').setDepth(10.1 + sy * 0.01).setScale(2.1);
      this.add.image(sx + 64, sy + 14, 'prop_clay_vase').setDepth(10.1 + sy * 0.01).setScale(2.0).setFlipX(true);
    }
    this.signGlows.push({ x: sx, y: sy - 40 });
    shrine.used = false;
    shrine.prompt = this.add.text(sx, sy - 122, '[E] ศาลเจ้าต้องสาป', {
      fontFamily: 'Kanit, sans-serif', fontSize: '13px', fontStyle: 'bold',
      color: '#fde047', backgroundColor: 'rgba(15,8,12,0.88)', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(70).setVisible(false);
    return shrine;
  }

  _tryOpenShrine() {
    if (!this.shrineObj || this.shrineObj.used) return;
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.shrineObj.x, this.shrineObj.y) <= 130) {
      this.shrineObj.used = true;
      this.shrineObj.setAlpha(0.45);
      this.shrineObj.prompt.setVisible(false);
      this.callbacks.onShrinePrompt?.();
    }
  }

  _isSpotClear(stage, x, y, pad = 44) {
    if (Phaser.Math.Distance.Between(x, y, stage.spawn.x, stage.spawn.y) < 195) return false;
    for (const w of stage.walls || []) {
      if (Math.abs(x - w.x) < w.w * 0.5 + pad && Math.abs(y - w.y) < w.h * 0.5 + pad) return false;
    }
    for (const pil of stage.pillars || []) {
      if (Phaser.Math.Distance.Between(x, y, pil.x, pil.y) < pil.r + pad) return false;
    }
    return true;
  }

  _spawnStageClutter(stage) {
    // Theme-matched crisp CC0 16x16 @pixel-sprites real-world storytelling clutter (non-blocking ground details)
    const theme = stage.theme;
    const isStreet = theme === 'neon_alley' || theme === 'cursed_depot' || theme === 'cursed_bridge' || theme === 'mrt_ghost_line';
    const isTech = theme === 'cyber_lab' || theme === 'signal_spire';
    const isSpooky = theme === 'puppet_graveyard' || theme === 'blood_swamp' || theme === 'sewer_sanctum' || theme === 'ghost_market';

    const pool = isTech
      ? ['prop_traffic_cone', 'prop_spirit_stone', 'prop_lantern_ghost']
      : isStreet
        ? ['prop_traffic_cone', 'prop_lantern_red', 'prop_clay_vase']
        : isSpooky
          ? ['prop_lantern_ghost', 'prop_spirit_stone', 'prop_cursed_skull', 'prop_clay_vase']
          : ['prop_clay_vase', 'prop_lantern_warm', 'prop_spirit_stone', 'prop_lantern_red'];

    const place = (key, x, y, scale = 2.2) => {
      if (!this.textures.exists(key)) return;
      this.add.ellipse(x, y + 10, 26 * (scale / 2.2), 11 * (scale / 2.2), 0x000000, 0.36).setDepth(3.3);
      this.add.image(x, y, key).setDepth(3.5 + y * 0.002).setScale(scale).setAlpha(0.95);
    };

    // Anchor clutter organically near pillars, stalls, and wall corners so places feel lived-in!
    for (let i = 0; i < (stage.pillars || []).length; i++) {
      const pil = stage.pillars[i];
      place(pool[i % pool.length], pil.x + (i % 2 === 0 ? 44 : -44), pil.y + 18, 2.25);
    }
    for (let i = 0; i < (stage.stalls || []).length; i++) {
      const st = stage.stalls[i];
      place('prop_lantern_red', st.x - 86, st.y + 26, 2.3);
      place('prop_clay_vase', st.x + 86, st.y + 28, 2.1);
    }
    for (let i = 0; i < (stage.pods || []).length; i++) {
      const pod = stage.pods[i];
      place('prop_traffic_cone', pod.x - 52, pod.y + 24, 2.2);
    }

    // Deterministic tasteful micro-clutter along perimeter walls
    let s = stage.id * 48271 + 1337;
    const rnd = () => { s = (s * 48271) % 2147483647; return s / 2147483647; };
    let placed = 0;
    for (let attempt = 0; attempt < 48 && placed < 18; attempt++) {
      const x = 140 + rnd() * (stage.width - 280);
      const y = 140 + rnd() * (stage.height - 280);
      if (!this._isSpotClear(stage, x, y, 30)) continue;
      place(pool[placed % pool.length], x, y, 2.0 + (rnd() * 0.55));
      placed += 1;
    }
  }

  _spawnStageProps(stage) {
    if (stage.id === 1) {
      // Stage 1 Courtyard Teaching Props & Subtle Floor Prompts (Learn by Playing!)
      const tutProps = [
        { x: 940, y: 1135, type: 'crate' },
        { x: 1260, y: 1135, type: 'crate' },
        { x: 1100, y: 1020, type: 'barrel' }
      ];
      for (const tp of tutProps) {
        const isB = tp.type === 'barrel';
        const obj = this.add.image(tp.x, tp.y, isB ? 'barrel_tnt' : 'crate_dark').setDepth(13);
        obj.propType = tp.type;
        obj.hp = isB ? 30 : 50;
        this.physics.add.existing(obj, true);
        this.crates.add(obj);
      }
      this.add.text(stage.spawn.x, stage.spawn.y + 68, 'WASD เดิน  •  คลิกซ้าย ฟาดพัด/ยิง  •  Shift พุ่งหลบ', {
        fontFamily: 'Kanit, sans-serif', fontSize: '13px', fontStyle: 'bold',
        color: '#fef08a', backgroundColor: 'rgba(10,12,18,0.68)', padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setDepth(6).setAlpha(0.85);
    }

    let s = stage.id * 9301 + 49297;
    const r = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    let placedCrates = 0;
    for (let attempt = 0; attempt < 60 && placedCrates < 16; attempt++) {
      const px = 180 + r() * (stage.width - 360);
      const py = 180 + r() * (stage.height - 360);
      if (!this._isSpotClear(stage, px, py, 52)) continue;
      const isBarrel = placedCrates % 3 === 0;
      const obj = this.add.image(px, py, isBarrel ? 'barrel_tnt' : 'crate_dark').setDepth(13);
      obj.propType = isBarrel ? 'barrel' : 'crate';
      obj.hp = isBarrel ? 35 : 65;
      this.physics.add.existing(obj, true);
      this.crates.add(obj);
      placedCrates += 1;
    }

    // Arena-Boss Synergy Setpieces (Stage 6 Circuit Breakers, Stage 8 MRT Switch, Stage 4 Loot Boat!)
    this._spawnArenaSetpieces(stage);

    // Destructible Golden Merit Urns (reward aggressive exploration across all 12 stages!)
    let placedUrns = 0;
    for (let attempt = 0; attempt < 30 && placedUrns < 5; attempt++) {
      const ux = 260 + r() * (stage.width - 520);
      const uy = 260 + r() * (stage.height - 520);
      if (!this._isSpotClear(stage, ux, uy, 46)) continue;
      const urn = this.add.image(ux, uy, 'drop_relic')
        .setDepth(13).setTint(0xfde047).setDisplaySize(44, 44);
      urn.propType = 'merit_urn';
      urn.hp = 25;
      this.physics.add.existing(urn, true);
      if (urn.body.setCircle) urn.body.setCircle(22, (urn.width - 44) / 2, (urn.height - 44) / 2);
      this.crates.add(urn);
      this.tweens.add({ targets: urn, scaleX: urn.scaleX * 1.12, scaleY: urn.scaleY * 1.12, duration: 850, yoyo: true, repeat: -1 });
      placedUrns += 1;
    }

    // Poison Mist Stages (5, 9, 11) Explosive Blood Lotus Bulbs!
    if (stage.hazard === 'poison_mist') {
      const cx = stage.width / 2, cy = stage.height / 2;
      const bulbSpots = [
        { x: cx - 540, y: cy - 40 }, { x: cx + 540, y: cy - 40 }, { x: cx, y: 340 },
        { x: cx, y: stage.height - 340 }, { x: cx - 600, y: cy - 300 }, { x: cx + 600, y: cy + 300 },
        { x: cx - 560, y: cy + 320 }, { x: cx + 560, y: cy - 320 }
      ];
      for (const bp of bulbSpots) {
        const bulb = this.add.image(bp.x, bp.y, 'yantra_mandala_crisp')
          .setDepth(13).setTint(0xf43f5e).setDisplaySize(68, 68).setAlpha(0.92);
        bulb.propType = 'lotus_bulb';
        bulb.hp = 35;
        this.physics.add.existing(bulb, true);
        if (bulb.body.setCircle) bulb.body.setCircle(28, (bulb.width - 56) / 2, (bulb.height - 56) / 2);
        this.crates.add(bulb);
        this.tweens.add({ targets: bulb, scaleX: bulb.scaleX * 1.12, scaleY: bulb.scaleY * 1.12, duration: 950, yoyo: true, repeat: -1 });
      }
    }
  }

  _initDarknessLayer() {
    const cam = this.cameras.main;
    this.darkRT = this.add.renderTexture(0, 0, cam.width, cam.height).setOrigin(0, 0).setScrollFactor(0).setDepth(85);
    this.radialStamp = this.make.image({ key: 'light_radial', add: false }).setOrigin(0.5);
    this.coneStamp = this.make.image({ key: 'light_cone', add: false }).setOrigin(0.04, 0.5);
    this.scale.on('resize', (sz) => {
      if (this.darkRT?.scene) this.darkRT.resize(sz.width, sz.height);
    });
  }

  _initMinimapLayer() {
    // Idea 6: Compact Tactical Radar + Off-screen Threat Arrows
    this.minimapGfx = this.add.graphics().setScrollFactor(0).setDepth(95);
    this.arrowGfx = this.add.graphics().setScrollFactor(0).setDepth(95);
  }

  _initWeather(weatherType) {
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;
    if (weatherType === 'rain') {
      this.add.particles(0, 0, 'rain_streak', {
        x: { min: -100, max: w + 120 }, y: -40, speedX: { min: -180, max: -120 }, speedY: { min: 680, max: 920 },
        angle: 14, alpha: { start: 0.42, end: 0.12 }, lifespan: 1500, frequency: 16, quantity: 2
      }).setScrollFactor(0).setDepth(92);
    } else if (weatherType === 'embers' || weatherType === 'sparks') {
      this.add.particles(0, 0, 'vfx_spark_05', {
        x: { min: 0, max: w }, y: { min: h - 20, max: h + 40 }, speedX: { min: -45, max: 45 }, speedY: { min: -130, max: -65 },
        scale: { start: 0.08, end: 0.01 }, alpha: { start: 0.75, end: 0 },
        tint: weatherType === 'sparks' ? [0x38bdf8, 0xfde047] : [0xf97316, 0xf43f5e],
        blendMode: 'ADD', lifespan: 3400, frequency: 90
      }).setScrollFactor(0).setDepth(92);
    } else if (weatherType === 'petals') {
      this.add.particles(0, 0, 'lotus_petal', {
        x: { min: -40, max: w + 40 }, y: -20, speedX: { min: 30, max: 90 }, speedY: { min: 55, max: 110 },
        rotate: { min: 0, max: 360 }, scale: { start: 0.75, end: 0.45 }, alpha: { start: 0.7, end: 0.1 },
        lifespan: 6000, frequency: 160
      }).setScrollFactor(0).setDepth(92);
    }
  }

  setTouchInput(mx, my, ax, ay, firing) {
    this.touchInput.mx = mx; this.touchInput.my = my;
    this.touchInput.ax = ax; this.touchInput.ay = ay;
    this.touchInput.firing = firing;
  }

  triggerDashFromUI() { this._tryDash(); }
  triggerDynamiteFromUI() { this._triggerDynamite(); }
  triggerGuardianFromUI() { this._triggerGuardianSummon(); }
  triggerShrineFromUI() { this._tryOpenShrine(); }

  _tryDash() {
    const p = this.run.player;
    if (p.dashCd > 0 || this.run.mode !== 'PLAYING') return;
    p.dashCd = this.run.dashCooldownEffective;
    p.dashTimer = 0.22;
    p.invulnTimer = Math.max(p.invulnTimer, 0.30);
    this.heroSquashX = 1.24;
    this.heroSquashY = 0.80;
    this.perfectDashTriggered = false;
    this.soundMgr.playSfx('dash', 60, 0.95);
    this.addTrauma(0.18);
    this.vfx.spawnDashAfterimage(this.player, p.feverTimer > 0);
    if (this.run.heroSpec.passiveId === 'shadow_of_the_lost') {
      this._spawnPoisonZone(this.player.x, this.player.y, 110, 22 * this.run.damageMult);
    }
  }

  _triggerPerfectDashReward() {
    if (this.perfectDashTriggered) return;
    this.perfectDashTriggered = true;
    const p = this.run.player;
    const mods = this.run.mods;
    p.dashCd = 0; // Reset dash immediately!
    const wi = p.weaponIndex;
    const refundFrac = mods.perfectDashAmmoRefund || 0.15;
    if (wi > 0 && Number.isFinite(WEAPONS[wi]?.maxAmmo)) {
      const cap = this.run.getWeaponMaxAmmo(wi);
      p.ammo[wi] = Math.min(cap, p.ammo[wi] + Math.max(8, Math.ceil(cap * refundFrac)));
    }
    if ((mods.perfectDashPoisonSec || 0) > 0) {
      p.whisperSpeedTimer = 2.0;
      this._spawnPoisonZone(this.player.x, this.player.y, 115, 24 * this.run.damageMult);
    }
    this.soundMgr.playSfx('temple_bell', 120, 0.75);
    this.vfx.triggerShockwave(this.player.x, this.player.y, 0.45, 0.46, 0.32, 0.35, 0);
    this.missions?.onDashParry();
    this.callbacks.onBanner?.('⚡ อาคมแคล้วคลาด! (Perfect Dash)', '#38bdf8');
    this.time.timeScale = 0.55;
    this.time.delayedCall(140, () => { if (this.scene?.isActive()) this.time.timeScale = 1.0; });
  }

  _triggerGuardianSummon() {
    // 6 Hero-Specific Avatar Ultimates [Q]
    const p = this.run.player;
    if (p.guardianCharge < 100 || this.run.mode !== 'PLAYING') return;
    p.guardianCharge = 0;
    const spec = this.run.heroSpec;
    this.soundMgr.playSfx('temple_bell', 80, 1.0);
    this.soundMgr.playSfx('boss_roar', 80, 0.85);
    this.callbacks.onBanner?.(`🔱 ${spec.ultimateName || 'อัญเชิญท้าวเวสสุวรรณ'}!`, '#facc15');
    this.callbacks.onCutIn?.(spec.spriteKey, spec.ultimateName || 'อัญเชิญท้าวเวสสุวรรณ!', spec.title, '#facc15');

    if (spec.id === 'hero_naree') {
      // Mae Thorani: Crisp cyan tidal Yantra mandala waves inflicting Wet
      this.vfx.spawnNareeTidalUltimate(this.player);
      this.monsters.children.each((m) => {
        if (!m.active) return;
        m.wetTimer = 8.0;
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, m.x, m.y) <= 680) {
          this._damageMonster(m, 220 * this.run.damageMult, Phaser.Math.Angle.Between(this.player.x, this.player.y, m.x, m.y), 180);
        }
      });
    } else if (spec.id === 'hero_khongkha') {
      // Grand Yantra Dome: 6s projectile-reflecting golden dome + 25% Max HP heal
      this.domeTimer = 6.0;
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.25));
      this.vfx.triggerShockwave(this.player.x, this.player.y, 0.78, 0.65, 0.45, 0.3, 0.2);
      this._spawnExplosionVfx(this.player.x, this.player.y, 320, 0xfde047, false, true);
    } else if (spec.id === 'hero_chakraphon') {
      // Mecha-Hanuman: 3 massive Orbital Cyber-Hanuman Pillar Strikes!
      for (let i = 0; i < 3; i++) {
        this.time.delayedCall(i * 420, () => {
          if (!this.player?.active) return;
          const tx = this.player.x + Math.cos(this.aimAngle) * (110 + i * 75);
          const ty = this.player.y + Math.sin(this.aimAngle) * (110 + i * 75);
          this.addTrauma(0.68);
          this.vfx.spawnHanumanOrbitalStrike(tx, ty);
          this._checkFirePoisonSynergy(tx, ty, 340);
          this._damageMonstersInRadius(tx, ty, 340, 230 * this.run.damageMult);
        });
      }
    } else if (spec.id === 'hero_tiger' || spec.runtimeId === 'hero_tiger') {
      // Tiger Executioner: 6-way crimson & gold slash burst + brief invulnerability
      p.invulnTimer = Math.max(p.invulnTimer, 0.9);
      this.soundMgr.playSfx('slash', 60, 1.0);
      this.vfx.spawnTigerLeapUltimate(this.player);
      this.addTrauma(0.75);
      this._damageMonstersInRadius(this.player.x, this.player.y, 460, 260 * this.run.damageMult);
    } else if (spec.id === 'hero_buakaew' || spec.runtimeId === 'hero_buakaew') {
      // Mistress Buakaew: Frost-Lotus domain inflicting Wet + Heavy Slow + Shield
      p.maxArmor = Math.max(p.maxArmor, p.armor + 35);
      p.armor += 35;
      this.vfx.spawnBuakaewFrostUltimate(this.player);
      this.addTrauma(0.55);
      this.monsters.children.each((m) => {
        if (!m.active) return;
        m.wetTimer = 8.0;
        m.saisinTimer = Math.max(m.saisinTimer || 0, 5.0);
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, m.x, m.y) <= 640) {
          this._damageMonster(m, 195 * this.run.damageMult, Phaser.Math.Angle.Between(this.player.x, this.player.y, m.x, m.y), 140);
        }
      });
    } else {
      // Captain Siam — Thao Wessuwan: 360° golden mace shockwaves + +50 golden shield
      p.maxArmor = Math.max(p.maxArmor, p.armor + 50);
      p.armor += 50;
      this.vfx.spawnGuardianDescent(this.player, (wx, wy) => {
        this.addTrauma(0.6);
        this._damageMonstersInRadius(wx, wy, 480, 175 * this.run.damageMult);
      });
    }
  }

  _triggerDynamite() {
    const p = this.run.player;
    if (p.dynamite <= 0 || this.run.mode !== 'PLAYING') return;
    p.dynamite -= 1;
    this.soundMgr.playSfx('big_explosion', 80, 1.0);
    this.addTrauma(0.85);
    this._doHitStop(0.055);
    this._spawnExplosionVfx(this.player.x, this.player.y, 340, 0xf97316);
    this._checkFirePoisonSynergy(this.player.x, this.player.y, 340);
    this._damageMonstersInRadius(this.player.x, this.player.y, 340, 220 * this.run.damageMult);
  }

  addTrauma(amount) {
    const mult = Number(TUNING['vfx.shakeStrength']) ?? 1.0;
    this.trauma = Math.min(1.0, this.trauma + amount * mult);
  }

  _doHitStop(sec) {
    if (!TUNING['vfx.hitStop']) return;
    this.hitStopTimer = Math.max(this.hitStopTimer, sec);
  }

  update(time, deltaMs) {
    if (this.run.mode !== 'PLAYING') {
      if (this.player?.body) this.player.setVelocity(0, 0);
      this.monsters.children.each((m) => m.body && m.setVelocity(0, 0));
      return;
    }

    const dt = Math.min(0.05, deltaMs / 1000);
    this.run.timeSec += dt;
    this.reactionCd = Math.max(0, (this.reactionCd || 0) - dt);
    this.vfx?.update(dt);
    this.missions?.update(dt);

    // Combo & Fever Timers (Idea 4)
    const p = this.run.player;
    if (p.whisperSpeedTimer > 0) p.whisperSpeedTimer = Math.max(0, p.whisperSpeedTimer - dt);
    if (p.comboTimer > 0) {
      p.comboTimer -= dt;
      if (p.comboTimer <= 0) p.combo = 0;
    }
    if (p.feverTimer > 0) {
      p.feverTimer = Math.max(0, p.feverTimer - dt);
      if (p.feverTimer <= 0) this.run.refreshModifiers();
    }

    // Camera Shake Decay
    if (this.trauma > 0) {
      this.trauma = Math.max(0, this.trauma - dt * 2.4);
      const shake = this.trauma * this.trauma * 14;
      this.cameras.main.setFollowOffset((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
    } else {
      this.cameras.main.setFollowOffset(0, 0);
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer -= dt;
      this._renderDarkness(time);
      return;
    }

    // Update 64px TypedArray BFS Flow-Field every 0.16s
    this.flowField.update(dt, this.player.x, this.player.y);
    if (this.playerSlowTimer > 0) this.playerSlowTimer = Math.max(0, this.playerSlowTimer - dt);

    this._updatePlayer(dt, time);
    this._updateWeaponsAndCombat(dt, time);
    this._updateHomingBullets(dt);
    this._updateDrone(dt, time);
    this._updateSaisinTrails(dt);
    this._updatePoisonZones(dt);
    this.telegraphGfx.clear();
    this._updateStageHazards(dt, time);
    this._updateStageSetpieces(dt, time);
    this._updateWaveEscalation(dt);
    this._updateGhostReplay(dt);
    this._updateMonsters(dt, time);
    this._updateSpawning(dt);
    this._updateShrinePrompt();
    this._renderDarkness(time);
    this._renderMinimapAndArrows(time);

    // Stage-Specific Environmental Life: Rain Ripples, Swamp Fireflies & Storm Lightning
    this.ambientTickCd = (this.ambientTickCd || 0) - dt;
    if (this.ambientTickCd <= 0) {
      const esc = this._waveEsc || 0;
      this.ambientTickCd = (this.stage.theme === 'neon_alley' ? 0.16 : 0.24) * (1 - esc * 0.35);
      if ((this.stage.theme === 'storm_temple' || this.stage.theme === 'neon_alley') && this.stage.weather === 'rain') {
        const cam = this.cameras.main;
        const rx = cam.scrollX + Math.random() * cam.width;
        const ry = cam.scrollY + Math.random() * cam.height;
        const ringCol = this.stage.theme === 'neon_alley' ? (Math.random() < 0.5 ? 0xf472b6 : 0x38bdf8) : 0xbae6fd;
        const ring = this.add.circle(rx, ry, 3, ringCol, 0).setStrokeStyle(1.4, ringCol, 0.45).setDepth(2.2);
        this.tweens.add({ targets: ring, scale: 4.2, alpha: 0, duration: 420, onComplete: () => ring.destroy() });
      } else if (this.stage.theme === 'blood_swamp' && this.stage.ponds.length > 0) {
        const pd = this.stage.ponds[Math.floor(Math.random() * this.stage.ponds.length)];
        const fx = pd.x + (Math.random() - 0.5) * pd.r * 2.2;
        const fy = pd.y + (Math.random() - 0.5) * pd.r * 1.8;
        const fly = this.add.circle(fx, fy, 2.5, 0xfde047, 0.85).setDepth(28).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ targets: fly, x: fx + (Math.random() - 0.5) * 48, y: fy - 24, alpha: 0, duration: 1500, onComplete: () => fly.destroy() });
      }
    }
    if (this.stage.theme === 'storm_temple' && !this.run.reduceFlash) {
      this.stormFlashCd -= dt;
      if (this.stormFlashCd <= 0) {
        this.stormFlashCd = 8 + Math.random() * 7;
        this.lightPulses.push({ x: this.player.x, y: this.player.y, r: 950, life: 0.18, maxLife: 0.18 });
      }
    }

    const alive = this.monsters.countActive(true);
    this.soundMgr.setIntensity(Math.min(1, alive / 55 + (this.bossRef?.active ? 0.3 : 0)));
  }

  _updateShrinePrompt() {
    if (!this.shrineObj || this.shrineObj.used) return;
    const near = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.shrineObj.x, this.shrineObj.y) <= 130;
    this.shrineObj.prompt.setVisible(near);
  }

  _updatePlayer(dt, time) {
    const p = this.run.player;
    p.dashCd = Math.max(0, p.dashCd - dt);
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    let vx = (this.keys.right.isDown || this.keys.right2.isDown ? 1 : 0) -
             (this.keys.left.isDown || this.keys.left2.isDown ? 1 : 0);
    let vy = (this.keys.down.isDown || this.keys.down2.isDown ? 1 : 0) -
             (this.keys.up.isDown || this.keys.up2.isDown ? 1 : 0);
    if (Math.abs(this.touchInput.mx) > 0.08 || Math.abs(this.touchInput.my) > 0.08) {
      vx = this.touchInput.mx;
      vy = this.touchInput.my;
    }

    const len = Math.hypot(vx, vy);
    const slowMult = this.playerSlowTimer > 0 && p.dashTimer <= 0 ? 0.55 : 1.0;
    const speed = this.run.moveSpeed * (p.dashTimer > 0 ? 3.1 : slowMult);
    this.stepDustCd = Math.max(0, this.stepDustCd - dt);

    const isMovingNow = len > 0.01;
    let targetLean = 0;
    if (isMovingNow && !this.heroWasMoving) {
      this.heroSquashX = 0.90;
      this.heroSquashY = 1.11;
    } else if (!isMovingNow && this.heroWasMoving) {
      this.heroSquashX = 1.10;
      this.heroSquashY = 0.91;
    }
    this.heroWasMoving = isMovingNow;

    if (p.dashTimer > 0) {
      this.player.setVelocity((vx / (len || 1)) * speed, (vy / (len || 1)) * speed);
      targetLean = (vx / (len || 1)) * 9.5;
      const dashAnim = `${this.heroAnimKey}_dash`;
      if (this.anims.exists(dashAnim) && this.player.anims.currentAnim?.key !== dashAnim) this.player.play(dashAnim);
      if (this.stepDustCd <= 0) {
        this.stepDustCd = 0.04;
        this.dustEmitter.explode(2, this.player.x, this.player.y + 22);
      }
    } else if (p.invulnTimer > 0.36 && !this.heroAttacking) {
      this.player.setVelocity((vx / (len || 1)) * speed, (vy / (len || 1)) * speed);
      targetLean = -6.0 * (this.player.flipX ? -1 : 1);
      const hurtAnim = `${this.heroAnimKey}_hurt`;
      if (this.anims.exists(hurtAnim) && this.player.anims.currentAnim?.key !== hurtAnim) this.player.play(hurtAnim);
    } else if (isMovingNow) {
      this.player.setVelocity((vx / len) * speed, (vy / len) * speed);
      targetLean = (vx / len) * 5.2;
      const walkAnim = `${this.heroAnimKey}_walk`;
      if (!this.heroAttacking && this.anims.exists(walkAnim)) {
        if (this.player.anims.currentAnim?.key !== walkAnim) this.player.play(walkAnim);
        this.player.anims.timeScale = Phaser.Math.Clamp(speed / 240, 0.85, 1.38);
      }
      if (this.stepDustCd <= 0) {
        this.stepDustCd = 0.18;
        if (this._isInPond(this.player.x, this.player.y)) {
          this.wetFootTimer = 3.5;
          const rip = this.add.circle(this.player.x, this.player.y + 22, 8, 0x38bdf8, 0.45).setDepth(3);
          this.tweens.add({ targets: rip, radius: 28, alpha: 0, duration: 360, onComplete: () => rip.destroy() });
        } else {
          this.dustEmitter.explode(2, this.player.x, this.player.y + 24);
          if (this.wetFootTimer > 0) {
            this.wetFootTimer = Math.max(0, this.wetFootTimer - 0.18);
            this._spawnFootDecal(this.player.x, this.player.y + 24, 0x38bdf8, 0.32);
          }
        }
      }
    } else {
      this.player.setVelocity(0, 0);
      targetLean = 0;
      const idleAnim = `${this.heroAnimKey}_idle`;
      if (!this.heroAttacking && this.anims.exists(idleAnim)) {
        if (this.player.anims.currentAnim?.key !== idleAnim) this.player.play(idleAnim);
        this.player.anims.timeScale = 1.0;
      }
    }

    if (Math.abs(this.touchInput.ax) > 0.1 || Math.abs(this.touchInput.ay) > 0.1) {
      this.aimAngle = Math.atan2(this.touchInput.ay, this.touchInput.ax);
    } else {
      const ptr = this.input.activePointer;
      const wp = this.cameras.main.getWorldPoint(ptr.x, ptr.y);
      this.aimAngle = Phaser.Math.Angle.Between(this.player.x, this.player.y, wp.x, wp.y);
    }
    const flipNow = Math.cos(this.aimAngle) < 0;
    if (flipNow !== this.heroLastFlipX) {
      this.heroLastFlipX = flipNow;
      this.heroSquashX = Math.min(this.heroSquashX, 0.86);
      this.heroSquashY = Math.max(this.heroSquashY, 1.10);
    }
    this.player.setFlipX(flipNow);

    // Smoothly damped spring squash/stretch & organic lean angle
    const leanLerp = 1 - Math.exp(-12 * dt);
    this.heroLean = Phaser.Math.Linear(this.heroLean || 0, targetLean, leanLerp);
    this.player.setAngle(this.heroLean);
    const spDecay = Math.exp(-14 * dt);
    this.heroSquashX = 1 + ((this.heroSquashX ?? 1) - 1) * spDecay;
    this.heroSquashY = 1 + ((this.heroSquashY ?? 1) - 1) * spDecay;
    const breathWave = isMovingNow
      ? Math.sin(time * 0.015) * 0.025
      : Math.sin(time * 0.0042) * 0.018;
    const outSX = this.heroSquashX - breathWave * 0.7;
    const outSY = this.heroSquashY + breathWave;
    if (this.heroBaseScaleX && this.heroBaseScaleY) {
      this.player.setScale(this.heroBaseScaleX * outSX, this.heroBaseScaleY * outSY);
    }

    const pDepth = 10 + this.player.y * 0.01;
    this.player.setDepth(pDepth);
    const shadowPulse = isMovingNow ? 0.90 + Math.abs(Math.sin(time * 0.015)) * 0.16 : 0.98 + breathWave * 1.4;
    this.playerShadow.setPosition(this.player.x, this.player.y + 26).setScale(shadowPulse * Math.min(1.15, outSX), 1.0).setDepth(pDepth - 0.1);

    // Aura intensifies during Fever Mode!
    const isFever = p.feverTimer > 0;
    this.playerAura
      .setPosition(this.player.x, this.player.y + 8)
      .setTint(isFever ? 0xf43f5e : 0xfacc15)
      .setDisplaySize(isFever ? 136 : 96, isFever ? 136 : 96)
      .setAlpha(isFever ? 0.68 : 0.32);
    this.playerAura.angle += dt * (isFever ? 155 : 48);
    if (this.playerAuraOuter) {
      this.playerAuraOuter
        .setPosition(this.player.x, this.player.y + 8)
        .setAlpha(isFever ? 0.42 + Math.sin(time * 0.014) * 0.14 : 0);
      this.playerAuraOuter.angle -= dt * 95;
    }

    this.flashlightBeam
      .setVisible(p.flashlightOn)
      .setPosition(this.player.x, this.player.y)
      .setRotation(this.aimAngle);

    if (this.domeTimer > 0) {
      this.domeTimer = Math.max(0, this.domeTimer - dt);
      this.yantraDomeGfx.setVisible(true).setPosition(this.player.x, this.player.y);
      this.yantraDomeGfx.angle += dt * 75;
      this.enemyBullets.children.each((eb) => {
        if (eb.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, eb.x, eb.y) <= 118) {
          this._reflectEnemyBullet(eb, 1.8);
        }
      });
    } else if (this.yantraDomeGfx) {
      this.yantraDomeGfx.setVisible(false);
    }

    if (p.invulnTimer > 0 && p.dashTimer <= 0) {
      this.player.setAlpha(Math.sin(time * 0.05) > 0 ? 0.5 : 1.0);
    } else {
      this.player.setAlpha(1);
    }
  }

  _reflectEnemyBullet(eb, dmgMult = 2.0, pierceArmor = false) {
    const ang = Math.atan2(-eb.body.velocity.y, -eb.body.velocity.x);
    const reflected = this.playerBullets.create(eb.x, eb.y, 'proj_arrow').setDepth(32).setTint(0xfde047);
    reflected.weaponSpec = { damage: Math.max(45, (eb.dmg || 20) * dmgMult), type: 'reflected', speed: 620, pierceArmor };
    reflected.pierceLeft = pierceArmor ? 2 : 1;
    reflected.hitSet = new Set();
    reflected.setRotation(ang).setVelocity(Math.cos(ang) * 620, Math.sin(ang) * 620);
    this.time.delayedCall(1200, () => reflected.active && reflected.destroy());
    this.sparkEmitter.explode(6, eb.x, eb.y);
    this._releaseEnemyBullet(eb);
  }

  _triggerReactionBonus() {
    this.missions?.onReaction();
    const mods = this.run.mods;
    const baseCd = 0.35 * (mods.reactionCdMult || 1);
    if (this.reactionCd > 0) return;
    this.reactionCd = baseCd;
    if ((mods.catalystUltimateCdCut || 0) > 0) {
      const p = this.run.player;
      p.guardianCharge = Math.min(100, p.guardianCharge + Math.round(mods.catalystUltimateCdCut * 10));
      const wi = p.weaponIndex;
      if (wi > 0 && Number.isFinite(WEAPONS[wi]?.maxAmmo)) {
        const cap = this.run.getWeaponMaxAmmo(wi);
        p.ammo[wi] = Math.min(cap, p.ammo[wi] + Math.max(1, Math.ceil(cap * (mods.catalystAmmoRefund || 0.15))));
      }
    }
  }

  _getTargetStatuses(m, extraStatuses = []) {
    const s = new Set(extraStatuses);
    if ((m.wetTimer || 0) > 0 || m.monSpec.fromPond || this._isInPond(m.x, m.y)) s.add(ELEMENTS.WATER);
    for (const st of m.monSpec.innateStatuses || []) s.add(st);
    if ((m.saisinTimer || 0) > 0) s.add(ELEMENTS.SAI_SIN);
    if ((m.bleedTimer || 0) > 0) s.add(ELEMENTS.BLEED);
    for (const wz of this.waterZones || []) {
      if (Phaser.Math.Distance.Between(m.x, m.y, wz.x, wz.y) <= wz.radius + m.monRadius) { s.add(ELEMENTS.WATER); break; }
    }
    for (const oz of this.oilZones || []) {
      if (oz.burning <= 0 && Phaser.Math.Distance.Between(m.x, m.y, oz.x, oz.y) <= oz.r + m.monRadius) { s.add(ELEMENTS.OIL); break; }
    }
    for (const pz of this.poisonZones || []) {
      if (Phaser.Math.Distance.Between(m.x, m.y, pz.x, pz.y) <= pz.radius + m.monRadius) { s.add(ELEMENTS.POISON); break; }
    }
    return s;
  }

  _updateHomingBullets(dt) {
    this.playerBullets.children.each((b) => {
      if (!b.active || !b.isHoming) return;
      let target = null;
      let bestDist = 640;
      this.monsters.children.each((m) => {
        if (!m.active || b.hitSet?.has(m)) return;
        const d = Phaser.Math.Distance.Between(b.x, b.y, m.x, m.y);
        if (d < bestDist) { bestDist = d; target = m; }
      });
      if (target) {
        const desired = Phaser.Math.Angle.Between(b.x, b.y, target.x, target.y);
        const nextAng = Phaser.Math.Angle.RotateTo(b.rotation, desired, dt * 6.2);
        const spd = b.weaponSpec.speed || 900;
        b.setRotation(nextAng).setVelocity(Math.cos(nextAng) * spd, Math.sin(nextAng) * spd);
      }
    });
  }

  _updateSaisinTrails(dt) {
    if (this.run.heroSpec.passiveId === 'sacred_thread_trail' && this.player.body) {
      this.saisinTrailCd -= dt;
      if (this.saisinTrailCd <= 0 && (Math.abs(this.player.body.velocity.x) > 30 || Math.abs(this.player.body.velocity.y) > 30)) {
        this.saisinTrailCd = 0.26;
        const orb = this.add.circle(this.player.x, this.player.y + 12, 24, 0xfde047, 0.14)
          .setDepth(4).setStrokeStyle(2.5, 0xfef08a, 0.75);
        this.saisinZones.push({ x: this.player.x, y: this.player.y + 12, r: 46, life: 2.8, sprite: orb });
      }
    }
    for (let i = this.saisinZones.length - 1; i >= 0; i--) {
      const z = this.saisinZones[i];
      z.life -= dt;
      z.sprite.setAlpha(Math.min(0.4, z.life * 0.2));
      this.monsters.children.each((m) => {
        if (m.active && Phaser.Math.Distance.Between(z.x, z.y, m.x, m.y) <= z.r + m.monRadius) {
          m.saisinTimer = Math.max(m.saisinTimer || 0, 2.2);
        }
      });
      if (z.life <= 0) { z.sprite.destroy(); this.saisinZones.splice(i, 1); }
    }
  }

  _updateWeaponsAndCombat(dt) {
    const p = this.run.player;
    const weapon = WEAPONS[p.weaponIndex] || WEAPONS[0];
    this.fireCd = Math.max(0, this.fireCd - dt);
    this.orbitBlades.forEach((b) => b.visible && b.setVisible(false));

    const wantFire = this.input.activePointer.leftButtonDown() || this.touchInput.firing;
    if (!wantFire || this.fireCd > 0) return;

    if (Number.isFinite(weapon.maxAmmo) && p.ammo[p.weaponIndex] <= 0) {
      p.weaponIndex = 0;
      this.soundMgr.playSfx('mouse_error', 200, 0.7);
      return;
    }
    if (Number.isFinite(weapon.maxAmmo)) p.ammo[p.weaponIndex] = Math.max(0, p.ammo[p.weaponIndex] - 1);
    const wasLastRound = Number.isFinite(weapon.maxAmmo) && p.ammo[p.weaponIndex] === 0;
    const jamMult = this.isSignalJammed ? 1.25 : 1.0;
    this.fireCd = weapon.cooldown * this.run.fireRateMult * jamMult;
    this.shotsFiredCount += 1;
    this._fireWeapon(weapon, wasLastRound);
  }

  _fireWeapon(w, wasLastRound = false) {
    const px = this.player.x + Math.cos(this.aimAngle) * 28;
    const py = this.player.y + Math.sin(this.aimAngle) * 28;
    const atkAnim = `${this.heroAnimKey}_attack`;
    if (!this.heroAttacking && this.anims.exists(atkAnim)) {
      this.heroAttacking = true;
      this.player.play(atkAnim);
      this.player.once('animationcomplete', () => { this.heroAttacking = false; });
    }
    this.heroSquashX = Math.max(this.heroSquashX ?? 1, 1.08);
    this.heroSquashY = Math.min(this.heroSquashY ?? 1, 0.93);
    if (w.category === 'Firearm' || w.type === 'salt_shotgun' || w.type === 'saisin_smg' || w.type === 'takrut_pistols') {
      this._spawnShellCasing(this.player.x, this.player.y, this.aimAngle);
    }
    this.soundMgr.playSfx(w.sfx, 35, 0.85, 0);
    this.lightPulses.push({ x: px, y: py, r: 210, life: 0.11, maxLife: 0.11 });

    const mods = this.run.mods;
    if (wasLastRound && (mods.sacrificialArrowDmg || 0) > 0) {
      this._spawnHomingArrow(px, py, this.aimAngle, mods.sacrificialArrowDmg * this.run.damageMult);
    }

    if (w.type === 'fan_cone' || w.type === 'ritual_knife') {
      const isFan = w.type === 'fan_cone';
      if (isFan) this.vfx.spawnFanSlash(this.player.x, this.player.y, this.aimAngle, w.color);
      else this.vfx.spawnKnifeSlash(this.player.x, this.player.y, this.aimAngle);
      this.addTrauma(0.14);
      const dmg = w.damage * this.run.damageMult;
      const pullX = this.player.x + Math.cos(this.aimAngle) * 86;
      const pullY = this.player.y + Math.sin(this.aimAngle) * 86;

      this.monsters.children.each((m) => {
        if (!m.active) return;
        const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, m.x, m.y);
        if (d <= w.range + m.monRadius) {
          const ang = Phaser.Math.Angle.Between(this.player.x, this.player.y, m.x, m.y);
          if (Math.abs(Phaser.Math.Angle.Wrap(ang - this.aimAngle)) <= w.coneAngle * 0.5 || d < 55) {
            if (!isFan) {
              const bleedMult = 1 + (mods.bleedDmgBonus || 0);
              m.bleedTimer = 3.0;
              m.bleedDps = Math.max(m.bleedDps || 0, (w.dotDamage || 18) * bleedMult * this.run.damageMult);
              this._damageMonster(m, dmg, ang, 110);
            } else {
              const reaction = resolveElementalReaction(ELEMENTS.WIND, this._getTargetStatuses(m), mods);
              if (reaction && reaction.id === 'shroud_bind_pull' && !m.monSpec.isBoss) {
                const pAng = Phaser.Math.Angle.Between(m.x, m.y, pullX, pullY);
                m.knockX = Math.cos(pAng) * 320;
                m.knockY = Math.sin(pAng) * 320;
                if ((reaction.armorShredSec || 0) > 0) {
                  m.armorShredTimer = reaction.armorShredSec;
                  m.armorShredPct = reaction.armorShredPct;
                }
                if ((reaction.nextBlastCritBonus || 0) > 0) {
                  m.nextBlastCritBonus = reaction.nextBlastCritBonus;
                }
                this._triggerReactionBonus();
                this._damageMonster(m, dmg * reaction.damageMult, pAng, 0);
              } else {
                this._damageMonster(m, dmg, ang, 240);
              }
            }
            if (isFan && this.run.heroSpec.passiveId === 'focused_mind') {
              this.run.player.comboTimer = Math.max(this.run.player.comboTimer || 0, 3.0 + (mods.comboDecayBonusSec || 0));
              this.run.player.guardianCharge = Math.min(100, this.run.player.guardianCharge + 1.5);
            }
          }
        }
      });
      if (isFan) {
        const canReflect = mods.parryDamageMult > 1.5 || this.run.heroSpec.passiveId === 'focused_mind';
        this.enemyBullets.children.each((eb) => {
          if (!eb.active) return;
          const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, eb.x, eb.y);
          if (d <= w.range + 20) {
            const ang = Phaser.Math.Angle.Between(this.player.x, this.player.y, eb.x, eb.y);
            if (Math.abs(Phaser.Math.Angle.Wrap(ang - this.aimAngle)) <= w.coneAngle * 0.55) {
              if (canReflect) {
                this._reflectEnemyBullet(eb, mods.parryDamageMult || 1.5, Boolean(mods.parryPiercesArmor));
                this.run.player.guardianCharge = Math.min(100, this.run.player.guardianCharge + 3);
              } else {
                this.sparkEmitter.explode(4, eb.x, eb.y);
                this._releaseEnemyBullet(eb);
              }
            }
          }
        });
      }
      this.crates.children.each((c) => {
        if (c.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, c.x, c.y) <= w.range) this._damageProp(c, dmg);
      });
      this.portals.children.each((pt) => {
        if (pt.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, pt.x, pt.y) <= w.range + 40) this._damagePortal(pt, dmg);
      });
      return;
    }

    if (w.type === 'takrut_lightning') {
      const hitSet = new Set();
      const dmg = w.damage * this.run.damageMult;
      const chainCount = w.chains + (mods.bonusLightningChains || 0);
      let curX = px, curY = py;

      for (let chain = 0; chain < chainCount; chain++) {
        let best = null, bestDist = chain === 0 ? w.range : 280;
        this.monsters.children.each((m) => {
          if (!m.active || hitSet.has(m)) return;
          const d = Phaser.Math.Distance.Between(curX, curY, m.x, m.y);
          if (d < bestDist) { bestDist = d; best = m; }
        });
        if (!best) break;
        hitSet.add(best);
        this.vfx.spawnLightningChain(curX, curY, best.x, best.y, 0xfde047, true);
        this.sparkEmitter.explode(8, best.x, best.y);

        const reaction = resolveElementalReaction(ELEMENTS.LIGHTNING, this._getTargetStatuses(best), mods);
        if (reaction) {
          this._triggerReactionBonus();
          const thunderScale = this.stage.hazard === 'flooded_canals' ? 1.18 : 1.0;
          this.vfx.spawnExplosion(best.x, best.y, reaction.radius + 25, reaction.color, { shockwave: true });
          this._damageMonstersInRadius(best.x, best.y, reaction.radius, dmg * 0.9 * thunderScale);
          this._damageMonster(best, dmg * reaction.damageMult * thunderScale, 0, 80);
          if (reaction.refreshWet) {
            this.monsters.children.each((m2) => {
              if (m2.active && Phaser.Math.Distance.Between(best.x, best.y, m2.x, m2.y) <= reaction.radius) m2.wetTimer = 4.0;
            });
          } else if (reaction.consume?.includes(ELEMENTS.WATER)) {
            best.wetTimer = 0;
          }
        } else {
          this._damageMonster(best, dmg * Math.pow(0.88, chain), Phaser.Math.Angle.Between(curX, curY, best.x, best.y));
        }
        curX = best.x; curY = best.y;
      }
      if (hitSet.size === 0) {
        this.vfx.spawnLightningChain(px, py, px + Math.cos(this.aimAngle) * 280, py + Math.sin(this.aimAngle) * 280, 0xfde047, false);
      }
      this.addTrauma(0.18);
      return;
    }

    if (w.type === 'yantra_laser') {
      const endX = px + Math.cos(this.aimAngle) * w.range;
      const endY = py + Math.sin(this.aimAngle) * w.range;
      this.vfx.spawnMoonlightBeam(px, py, endX, endY, this.aimAngle);
      const dimMult = 1 + (mods.pierceDmgBonus || 0);
      const dmg = w.damage * this.run.damageMult * dimMult;
      this.monsters.children.each((m) => {
        if (m.active && this._segmentHitsCircle(px, py, endX, endY, m.x, m.y, m.monRadius + 16)) {
          this.sparkEmitter.explode(10, m.x, m.y);
          const star = this.add.image(m.x, m.y, 'vfx_star_08').setDepth(49).setBlendMode(Phaser.BlendModes.ADD).setTint(0xe0f2fe).setDisplaySize(54, 54);
          this.tweens.add({ targets: star, angle: 90, displayWidth: 88, displayHeight: 88, alpha: 0, duration: 200, onComplete: () => star.destroy() });
          this._damageMonster(m, dmg, this.aimAngle, 120, false, true);
        }
      });
      this.addTrauma(0.32);
      return;
    }

    if (w.type === 'ancestor_nova') {
      this.addTrauma(1.0);
      this._doHitStop(0.07);
      this.vfx.spawnAncestorNova();
      this._checkFirePoisonSynergy(this.player.x, this.player.y, w.radius, ELEMENTS.SPIRIT);
      this.monsters.children.each((m) => {
        if (!m.active || Phaser.Math.Distance.Between(this.player.x, this.player.y, m.x, m.y) > w.radius + m.monRadius) return;
        const r = resolveElementalReaction(ELEMENTS.SPIRIT, this._getTargetStatuses(m), mods);
        const extra = r ? (r.bonusDamage || 0) : 0;
        const mult = r ? r.damageMult : 1;
        this._damageMonster(m, (w.damage * mult + extra) * this.run.damageMult, Phaser.Math.Angle.Between(this.player.x, this.player.y, m.x, m.y), 180, true);
      });
      return;
    }

    // Muzzle flash burst for firearms & occult casters
    this.vfx.spawnMuzzleBlast(px, py, this.aimAngle, w.color, w.type === 'dragon_firecracker' || w.type === 'salt_shotgun');

    const count = w.pellets || 1;
    const spread = (w.spread || 0) * this.run.spreadMult;
    const texMap = {
      takrut_pistol: 'proj_thread',
      salt_shotgun: 'proj_thread',
      saisin_smg: 'proj_thread',
      holy_wok: 'proj_firecracker',
      poison_mist: 'proj_orb',
      dragon_firecracker: 'proj_firework',
      brahmastra_bow: 'proj_arrow'
    };
    const tex = texMap[w.type] || 'proj_thread';
    const dimPierce = mods.bonusPierce || 0;

    for (let i = 0; i < count; i++) {
      const spreadOff = w.type === 'takrut_pistol' ? (i === 0 ? -0.05 : 0.05) : (Math.random() - 0.5) * spread;
      const ang = this.aimAngle + spreadOff;
      const b = this.playerBullets.create(px, py, tex).setDepth(32).setTint(w.color);
      b.weaponSpec = w;
      b.isHoming = w.type === 'brahmastra_bow';
      b.pierceLeft = dimPierce;
      b.hitSet = new Set();
      b.setRotation(ang);
      b.setVelocity(Math.cos(ang) * w.speed, Math.sin(ang) * w.speed);
      this.vfx.attachBulletRibbon(b, w.color, w.type === 'dragon_firecracker' ? 16 : w.type === 'brahmastra_bow' ? 14 : 8, 28);
      if (w.type === 'dragon_firecracker') {
        const trailEv = this.time.addEvent({
          delay: 36, repeat: 28,
          callback: () => {
            if (!b.active) { trailEv.remove(); return; }
            this.dustEmitter.explode(1, b.x, b.y);
            this.sparkEmitter.explode(2, b.x, b.y);
          }
        });
      }
      this.time.delayedCall(1500, () => b.active && b.destroy());
    }
    this.addTrauma(w.type === 'dragon_firecracker' ? 0.24 : 0.06);
  }

  _spawnHomingArrow(x, y, ang, dmg) {
    const b = this.playerBullets.create(x, y, 'proj_arrow').setDepth(32).setTint(0xf472b6);
    b.weaponSpec = { damage: dmg / Math.max(0.1, this.run.damageMult), type: 'sacrificial_arrow', speed: 880 };
    b.isHoming = true;
    b.pierceLeft = 0;
    b.hitSet = new Set();
    b.setRotation(ang).setVelocity(Math.cos(ang) * 880, Math.sin(ang) * 880);
    this.vfx.attachBulletRibbon(b, 0xf472b6, 12, 28);
    this.time.delayedCall(1400, () => b.active && b.destroy());
  }

  _segmentHitsCircle(x1, y1, x2, y2, cx, cy, r) {
    const vx = x2 - x1, vy = y2 - y1;
    const len2 = vx * vx + vy * vy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((cx - x1) * vx + (cy - y1) * vy) / len2)) : 0;
    return Math.hypot(cx - (x1 + t * vx), cy - (y1 + t * vy)) <= r;
  }

  _isInPond(x, y) {
    if (this.stage.hazard === 'flooded_canals') {
      const onRaft = (this.stage.bridges || []).some((br) => Math.abs(x - br.x) < 130 && Math.abs(y - br.y) < 105);
      if (!onRaft && (y < 540 || y > 1260)) return true;
    }
    if ((this.waterZones || []).some((wz) => Phaser.Math.Distance.Between(x, y, wz.x, wz.y) <= wz.radius)) return true;
    return this.stage.ponds.some((p) => Phaser.Math.Distance.Between(x, y, p.x, p.y) <= p.r);
  }

  _spawnBossHazard(cfg) {
    const { type = 'water', x, y, radius = 65, duration = 4.5 } = cfg || {};
    if (type === 'poison') {
      this._spawnPoisonZone(x, y, radius, 18 * this.run.damageMult);
      return;
    }
    if (type === 'water') {
      const sp = this.add.circle(x, y, radius, 0x38bdf8, 0.2).setDepth(3.2).setStrokeStyle(2, 0x7dd3fc, 0.55);
      this.waterZones.push({ x, y, radius, life: duration, sprite: sp });
      return;
    }
    if (type === 'fire') {
      const sp = this.add.circle(x, y, radius, 0xf97316, 0.26).setDepth(3.3).setStrokeStyle(2, 0xfacc15, 0.65);
      this.fireZones.push({ x, y, radius, life: duration, tickCd: 0.1, sprite: sp });
    }
  }

  _spawnBossPhantomLane(laneY, dmg = 24) {
    const y = Phaser.Math.Clamp(laneY || this.player.y, 240, this.stage.height - 240);
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? 120 : this.stage.width - 120;
    const endX = fromLeft ? this.stage.width - 120 : 120;
    const laneWarn = this.add.rectangle(this.stage.width / 2, y, this.stage.width - 240, 68, 0xef4444, 0.14).setStrokeStyle(2, 0xf97316, 0.75).setDepth(17);
    this.time.delayedCall(900, () => {
      laneWarn?.destroy();
      if (!this.scene?.isActive()) return;
      const truck = this.add.image(startX, y, 'possessed_vehicle').setDepth(28).setDisplaySize(160, 110).setAlpha(0.84).setTint(0xf43f5e).setFlipX(!fromLeft);
      this.soundMgr.playSfx('explosion', 70, 0.65);
      this.tweens.add({
        targets: truck, x: endX, duration: 1400,
        onUpdate: () => {
          if (!this.scene?.isActive()) return;
          if (Phaser.Math.Distance.Between(this.player.x, this.player.y, truck.x, truck.y) < 76) {
            if (this.run.player.dashTimer > 0) this._triggerPerfectDashReward();
            else this._damagePlayer(dmg);
          }
        },
        onComplete: () => truck.destroy()
      });
    });
  }

  _hitPlayerIfInCircle(x, y, r, dmg, opts = {}) {
    if (!this.player?.active) return;
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y) <= r + 18) {
      if (this.run.player.dashTimer > 0) { this._triggerPerfectDashReward(); return; }
      this._damagePlayer(dmg);
      if (opts.knockback && this.player.body) {
        const ang = Phaser.Math.Angle.Between(x, y, this.player.x, this.player.y);
        this.player.x = Phaser.Math.Clamp(this.player.x + Math.cos(ang) * opts.knockback * 0.15, 60, this.stage.width - 60);
        this.player.y = Phaser.Math.Clamp(this.player.y + Math.sin(ang) * opts.knockback * 0.15, 60, this.stage.height - 60);
      }
    }
  }

  _hitPlayerIfInCone(x, y, ang, arcRad, r, dmg, opts = {}) {
    if (!this.player?.active) return;
    const d = Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y);
    if (d <= r + 16) {
      const pa = Phaser.Math.Angle.Between(x, y, this.player.x, this.player.y);
      if (Math.abs(Phaser.Math.Angle.Wrap(pa - ang)) <= arcRad * 0.5 || d < 40) {
        if (this.run.player.dashTimer > 0) { this._triggerPerfectDashReward(); return; }
        this._damagePlayer(dmg);
        if (opts.knockback) {
          this.player.x = Phaser.Math.Clamp(this.player.x + Math.cos(pa) * opts.knockback * 0.15, 60, this.stage.width - 60);
          this.player.y = Phaser.Math.Clamp(this.player.y + Math.sin(pa) * opts.knockback * 0.15, 60, this.stage.height - 60);
        }
      }
    }
  }

  _hitPlayerIfOnRay(x, y, ang, len, width, dmg) {
    if (!this.player?.active) return;
    const ex = x + Math.cos(ang) * len;
    const ey = y + Math.sin(ang) * len;
    if (this._segmentHitsCircle(x, y, ex, ey, this.player.x, this.player.y, (width || 24) * 0.5 + 16)) {
      if (this.run.player.dashTimer > 0) { this._triggerPerfectDashReward(); return; }
      this._damagePlayer(dmg);
    }
  }

  _explodeNearbyBarrel(x, y, r) {
    let hit = false;
    this.crates.children.each((c) => {
      if (!c.active || c.propType !== 'barrel') return;
      if (Phaser.Math.Distance.Between(x, y, c.x, c.y) <= r) {
        this._damageProp(c, 999);
        hit = true;
      }
    });
    return hit;
  }

  _spawnMirageClones(positions, opts = {}) {
    for (const pos of positions || []) {
      const decoy = this._spawnMonster(false, 'phi_ta_khon', false);
      if (!decoy) continue;
      decoy.setPosition(
        Phaser.Math.Clamp(pos.x, 120, this.stage.width - 120),
        Phaser.Math.Clamp(pos.y, 120, this.stage.height - 120)
      );
      decoy.isDecoy = true;
      decoy.stunOnHitSec = opts.stunOnHitSec || 0.65;
      decoy.hp = 1;
      decoy.maxHp = 1;
      decoy.shadow?.setVisible(false);
      decoy.setTint(0x38bdf8).setAlpha(0.72);
      this.time.delayedCall(6500, () => {
        if (decoy.active) {
          decoy.shadow?.destroy();
          decoy.eliteRing?.destroy();
          decoy.destroy();
        }
      });
    }
  }

  _spawnExpandingRing(cfg) {
    const x = cfg?.x ?? this.stage.width / 2;
    const y = cfg?.y ?? this.stage.height / 2;
    const maxRadius = cfg?.maxRadius || 260;
    const speed = cfg?.speed || 260;
    const thickness = cfg?.thickness || 26;
    const damage = (cfg?.damage || 18) * this.run.diffSpec.dmgMult;
    const col = cfg?.color || 0x39d98a;
    const ring = this.add.circle(x, y, 22, col, 0).setStrokeStyle(4, col, 0.9).setDepth(28);
    this.expandingRings.push({ x, y, radius: 22, maxRadius, speed, thickness, damage, hitPlayer: false, sprite: ring });
  }

  _pullPlayerToward(bx, by, ang, arcRad, range, pullSpeed) {
    if (!this.player?.active || this.run.player.dashTimer > 0) return;
    const d = Phaser.Math.Distance.Between(bx, by, this.player.x, this.player.y);
    if (d > range + 20 || d < 42) return;
    const pa = Phaser.Math.Angle.Between(bx, by, this.player.x, this.player.y);
    if (Math.abs(Phaser.Math.Angle.Wrap(pa - ang)) <= arcRad * 0.65) {
      const pullAng = Phaser.Math.Angle.Between(this.player.x, this.player.y, bx, by);
      const step = (pullSpeed || 200) * 0.04;
      this.player.x = Phaser.Math.Clamp(this.player.x + Math.cos(pullAng) * step, 70, this.stage.width - 70);
      this.player.y = Phaser.Math.Clamp(this.player.y + Math.sin(pullAng) * step, 70, this.stage.height - 70);
    }
  }

  _triggerLotusBulbs(x, y, radius) {
    this.crates.children.each((c) => {
      if (!c.active || c.propType !== 'lotus_bulb') return;
      if (Phaser.Math.Distance.Between(x, y, c.x, c.y) <= radius) {
        this._damageProp(c, 999);
      }
    });
  }

  _devourMinionsInCone(bx, by, ang, arcRad, range) {
    let devoured = 0;
    let poisonBackfireDmg = 0;
    this.monsters.children.each((m) => {
      if (!m.active || m.monSpec.isBoss) return;
      const d = Phaser.Math.Distance.Between(bx, by, m.x, m.y);
      if (d <= range + m.monRadius) {
        const ma = Phaser.Math.Angle.Between(bx, by, m.x, m.y);
        if (Math.abs(Phaser.Math.Angle.Wrap(ma - ang)) <= arcRad * 0.55 || d < 60) {
          devoured += 1;
          const isPoisoned = m.monSpec.id === 'cyber_phiphong' || (this.poisonZones || []).some((z) => Phaser.Math.Distance.Between(m.x, m.y, z.x, z.y) <= z.radius);
          if (isPoisoned) poisonBackfireDmg += 240;
          this.bloodEmitter.explode(10, m.x, m.y);
          m.shadow?.destroy();
          m.eliteRing?.destroy();
          m.destroy();
        }
      }
    });
    return { devoured, healed: devoured * 120, poisonBackfireDmg };
  }

  _spawnTetherBlast(x, y, radius = 230, dmg = 26) {
    this._spawnExplosionVfx(x, y, radius * 1.15, 0xfacc15, true, true);
    this._hitPlayerIfInCircle(x, y, radius, dmg * this.run.diffSpec.dmgMult, { knockback: 240 });
    const other = this.monsters.getChildren().find((otherMon) => otherMon.active && otherMon.bossCtrl && Math.hypot(otherMon.x - x, otherMon.y - y) > 20);
    if (other) {
      this.vfx.spawnLightningChain(x, y, other.x, other.y, 0xfde047, true);
    }
  }

  _createBossController(m, kind) {
    const def = ALL_BOSS_DEFS[kind];
    if (!def) return null;
    const soundAlias = {
      naga_roar: 'boss', boss_lunge: 'dash', water_slash: 'slash', poison_splash: 'explosion',
      songthaew_horn_demon: 'boss', tire_screech: 'dash', ghost_wail: 'boss', engine_roar: 'boss',
      lotus_bloom_choir: 'temple_bell', golden_eclipse_bgm: 'temple_bell', yantra_cast: 'lightning',
      eclipse_warp: 'dash', lotus_spiral: 'temple_bell', solar_beam_loop: 'plasma_shot',
      samsara_gong: 'temple_bell', final_eclipse_charge: 'big_explosion', telegraph_cue: 'temple_bell',
      boss_stagger: 'explosion', neon_overload: 'lightning', holo_split: 'dash',
      cyber_blade: 'slash', neon_throw: 'plasma_shot', flood_surge: 'explosion',
      heart_pulse: 'boss', water_whirlpool: 'explosion', lash_whip: 'slash',
      pret_inhale: 'boss', pret_wail: 'boss', pret_roar: 'boss', giant_slam: 'big_explosion',
      lab_alarm: 'temple_bell', tank_siren: 'boss', hex_shield_up: 'energy_on',
      hex_laser_fire: 'plasma_shot', yaksha_slam: 'big_explosion', twin_thunder: 'lightning',
      scissor_laser: 'plasma_shot', boss_death: 'big_explosion'
    };
    const ctrl = new BossController(
      this,
      m,
      def,
      {
        playSound: (key) => this.soundMgr.playSfx(soundAlias[key] || key, 45, 0.85),
        addTrauma: (amt) => this.addTrauma(amt),
        showCutIn: (text, phase) => {
          this.callbacks.onBanner?.(text, phase >= 3 ? '#facc15' : '#f43f5e');
          this.callbacks.onCutIn?.(m.monSpec.spriteKey || kind, def.name, text, phase >= 3 ? '#facc15' : '#f43f5e');
          this.callbacks.onBossPhaseStory?.(this.stage.key, phase);
        },
        onBossHpChanged: (hp, maxHp, phase, meta) => {
          m.hp = hp;
          m.maxHp = maxHp;
          if (phase >= 2) m.phase2 = true;
          if (phase >= 3) m.phase3 = true;
          if (m === this.bossRef) {
            this.callbacks.onBossUpdate?.({
              name: `${m.monSpec.name}${phase >= 3 ? ' (สุริยคราสทอง!)' : phase >= 2 ? ' (เฟส ' + phase + '!)' : ''}`,
              hp, maxHp
            });
          }
          if (meta?.revive) this.vfx.spawnExplosion(m.x, m.y, 380, 0xfacc15, { firework: true, lotus: true, shockwave: true });
        },
        onParryWindow: (isOpen) => { this.bossParryReady = isOpen; },
        onTrueEndingPhaseUnlock: () => {
          this.callbacks.onBanner?.('☀️ ปลดล็อกเฟส 3 ลับ (คัมภีร์ครบ 8/8)! ฉากจบที่แท้จริงเปิดแล้ว!', '#facc15');
          this.vfx.triggerShockwave(m.x, m.y, 0.96, 0.9, 0.65, 0.6, 0.85);
        },
        onBossDefeated: () => {
          this.bossDarknessOverride = null;
          this.labGatesForceActive = false;
        },
        setAmbientDarkness: (alpha) => {
          this.bossDarknessOverride = alpha;
          this.time.delayedCall(6000, () => {
            if (this.scene?.isActive() && this.bossDarknessOverride === alpha) this.bossDarknessOverride = null;
          });
        },
        spawnMirageClones: (positions, opts) => this._spawnMirageClones(positions, opts),
        setRaftSpeedScale: (scale) => { this.raftSpeedScale = scale || 1.0; },
        spawnExpandingRing: (cfg) => this._spawnExpandingRing(cfg),
        pullPlayerToward: (bx, by, ang, arcRad, range, pullSpd) => this._pullPlayerToward(bx, by, ang, arcRad, range, pullSpd),
        triggerLotusBulbs: (lx, ly, r) => this._triggerLotusBulbs(lx, ly, r),
        devourMinionsInCone: (bx, by, ang, arcRad, range) => this._devourMinionsInCone(bx, by, ang, arcRad, range),
        toggleLabLaserGates: (active) => {
          this.labGatesForceActive = Boolean(active);
          if (active) this.labGatesForceTimer = 5.5;
        },
        setBossShieldVfx: (sprite, active) => {
          if (!sprite) return;
          sprite.barrierActive = Boolean(active);
          if (active) sprite.setTint(0x38bdf8);
          else sprite.clearTint();
        },
        spawnTetherBlast: (tx, ty, r, d) => this._spawnTetherBlast(tx, ty, r, d),
        spawnProjectile: (cfg) => {
          this._spawnEnemyBullet(
            cfg.x,
            cfg.y,
            cfg.angle || 0,
            cfg.speed || 300,
            (cfg.damage || 18) * this.run.diffSpec.dmgMult,
            cfg.color || 0xf43f5e,
            Boolean(cfg.isSeekerHeart || cfg.shape === 'seeker_heart' || cfg.homing),
            cfg.lifetimeSec || 3.4,
            cfg.shape || null
          );
        },
        spawnHazard: (cfg) => this._spawnBossHazard(cfg),
        spawnMinions: (type, count, pos) => {
          const resolved = type === 'decoy_naga' ? 'lotus_crawler'
            : type === 'phi_ta_khon_decoy' ? 'phi_ta_khon'
            : type === 'passenger_spirit' ? 'lotus_crawler' : type;
          for (let i = 0; i < count; i++) {
            const sub = this._spawnMonster(false, resolved, false);
            if (sub && pos) {
              sub.setPosition(pos.x + (Math.random() - 0.5) * 90, pos.y + (Math.random() - 0.5) * 90);
              if (type === 'phi_ta_khon_decoy' || type === 'decoy_naga') {
                sub.isDecoy = true;
                sub.shadow?.setVisible(false);
              }
            }
          }
        },
        spawnPhantomLane: (cfg) => this._spawnBossPhantomLane(cfg?.y, cfg?.damage),
        spawnLightningStorm: () => {
          if (this.player?.active) {
            this.vfx.spawnLightningChain(this.player.x + 80, this.player.y - 240, this.player.x + 80, this.player.y, 0x38bdf8, true);
          }
        },
        spawnFireAura: (_sp, col) => m.setTint(col || 0xf97316),
        spawnLotusFloorVfx: (lx, ly) => this._spawnExplosionVfx(lx, ly, 320, 0xf43f5e, true, true),
        spawnConeVfx: (cfg) => this.vfx.spawnFanSlash(cfg.x, cfg.y, cfg.angle, cfg.color),
        spawnQuadrantBurstVfx: (qx, qy, qr) => this._spawnExplosionVfx(qx, qy, qr * 0.65, 0xfacc15, true, true),
        checkOilBarrelCollision: (x, y, r) => this._explodeNearbyBarrel(x, y, r),
        checkMeleeHit: (x, y, r, dmg, opts) => this._hitPlayerIfInCircle(x, y, r, dmg, opts),
        checkConeHit: (x, y, ang, arc, r, dmg, opts) => this._hitPlayerIfInCone(x, y, ang, arc, r, dmg, opts),
        checkCircleHit: (x, y, r, dmg, opts) => this._hitPlayerIfInCircle(x, y, r, dmg, opts),
        checkRayHit: (x, y, ang, len, w, dmg) => this._hitPlayerIfOnRay(x, y, ang, len, w, dmg),
        damagePlayer: (dmg) => this._damagePlayer(dmg)
      },
      {
        loreCollected: this.run.discoveredLore.length,
        arenaCenter: { x: this.stage.width / 2, y: this.stage.height / 2 },
        hpMultiplier: m.maxHp / def.maxHp,
        speedMult: this.run.bossSlowFactor || 1.0
      }
    );
    this.bossCtrls.push(ctrl);
    return ctrl;
  }

  _spawnFootDecal(x, y, tint = 0x38bdf8, alpha = 0.30) {
    if (this.footDecalPool.length >= 26) this.footDecalPool.shift()?.destroy();
    const d = this.add.ellipse(x, y, 8, 12, tint, alpha).setDepth(1.2).setRotation(this.aimAngle);
    this.footDecalPool.push(d);
    this.tweens.add({ targets: d, alpha: 0, duration: 1600, onComplete: () => {
      const i = this.footDecalPool.indexOf(d); if (i !== -1) this.footDecalPool.splice(i, 1);
      d.destroy();
    }});
  }

  _spawnShellCasing(x, y, aimAng) {
    if (this.casingPool.length >= 24) this.casingPool.shift()?.destroy();
    const ejectAng = aimAng + Math.PI * 0.55 + (Math.random() - 0.5) * 0.45;
    const c = this.add.rectangle(x, y, 6, 3, 0xfacc15, 0.92).setDepth(1.5).setRotation(ejectAng);
    this.casingPool.push(c);
    this.tweens.add({
      targets: c,
      x: x + Math.cos(ejectAng) * (24 + Math.random() * 18),
      y: y + Math.sin(ejectAng) * (16 + Math.random() * 16),
      angle: 320 + Math.random() * 240,
      alpha: 0.25,
      duration: 2400,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        const i = this.casingPool.indexOf(c); if (i !== -1) this.casingPool.splice(i, 1);
        c.destroy();
      }
    });
  }

  _updateWaveEscalation(dt) {
    if (this.run.gameType !== 'CAMPAIGN' || !this.stage.targetKills) return;
    const p = Phaser.Math.Clamp((this.run.stageKills || 0) / Math.max(1, this.stage.targetKills), 0, 1);
    this._waveEsc = p;
    this.vfx?.setWaveEscalation?.(p);
    if (p >= 0.85 && !this._warnedPreBoss && !this.run.bossSpawned) {
      this._warnedPreBoss = true;
      this.soundMgr.playSfx('temple_bell', 80, 0.95);
      this.soundMgr.playSfx('thunder', 80, 0.72);
      this.vfx?.triggerShockwave?.(this.player.x, this.player.y, 0.55, 0.65, 0.5, 0.015, 0.35);
      this.callbacks.onBanner?.('🌑 สุริยคราสทวีความเข้ม! บอสกำลังปรากฏกาย!', '#f43f5e');
    }
  }

  _spawnArenaSetpieces(stage) {
    this.lootBoats = [];
    if (stage.theme === 'cyber_lab') {
      const spots = [{ x: 640, y: 900 }, { x: 1760, y: 900 }];
      for (const sp of spots) {
        const sw = this.add.image(sp.x, sp.y, 'vfx_star_06').setDepth(14).setTint(0x38bdf8).setDisplaySize(54, 54);
        sw.propType = 'circuit_breaker'; sw.hp = 45;
        this.physics.add.existing(sw, true);
        this.crates.add(sw);
        this.add.text(sp.x, sp.y - 38, 'เบรกเกอร์ (ยิงตัดเกราะ)', {
          fontFamily: 'Kanit, sans-serif', fontSize: '11px', fontStyle: 'bold',
          color: '#7dd3fc', backgroundColor: 'rgba(6,12,20,0.82)', padding: { x: 5, y: 2 }
        }).setOrigin(0.5).setDepth(16);
      }
    } else if (stage.theme === 'mrt_ghost_line') {
      const lv = this.add.image(1300, 480, 'vfx_star_08').setDepth(14).setTint(0xfacc15).setDisplaySize(52, 52);
      lv.propType = 'mrt_switch'; lv.hp = 25;
      this.physics.add.existing(lv, true);
      this.crates.add(lv);
      this.add.text(1300, 444, 'คันโยกรถไฟ (ยิงเรียก)', {
        fontFamily: 'Kanit, sans-serif', fontSize: '11px', fontStyle: 'bold',
        color: '#fde047', backgroundColor: 'rgba(6,12,20,0.82)', padding: { x: 5, y: 2 }
      }).setOrigin(0.5).setDepth(16);
    } else if (stage.theme === 'ghost_market') {
      const boat = this.add.image(280, 900, 'bridge_wood').setDepth(4.4).setDisplaySize(130, 86).setTint(0xfde68a);
      const glow = this.add.image(280, 900, 'vfx_flare_01').setDepth(4.6).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfacc15).setDisplaySize(86, 86).setAlpha(0.6);
      this.lootBoats.push({ boat, glow, dir: 1, cd: 0 });
    }
  }

  _updateStageSetpieces(dt, time) {
    for (const lb of this.lootBoats || []) {
      lb.boat.x += lb.dir * 68 * dt;
      if (lb.boat.x > this.stage.width - 220) lb.dir = -1;
      if (lb.boat.x < 220) lb.dir = 1;
      const bob = Math.sin(time * 0.003) * 8;
      lb.boat.y = 900 + bob;
      lb.glow.setPosition(lb.boat.x, lb.boat.y);
      lb.cd = Math.max(0, lb.cd - dt);
      if (lb.cd <= 0 && this.player?.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, lb.boat.x, lb.boat.y) <= 78) {
        lb.cd = 14.0;
        this.run.player.money += 180;
        this.soundMgr.playSfx('buy', 40, 0.95);
        this._spawnDrop(lb.boat.x, lb.boat.y, 'ammo');
        this.callbacks.onBanner?.('🛶 เรือสมบัติผี! (+180 ฿ & กระสุน)', '#fde047');
      }
    }
  }

  _updateGhostReplay(dt) {
    if (this.run.gameType !== 'BOSS_RUSH' || !this.player?.active) return;
    this.ghostRecordCd -= dt;
    if (this.ghostRecordCd <= 0) {
      this.ghostRecordCd = 0.25;
      this.ghostFrames.push([Number(this.run.timeSec.toFixed(2)), Math.round(this.player.x), Math.round(this.player.y)]);
    }
    if (this.ghostSprite && this.ghostReplayData) {
      let best = this.ghostReplayData[0];
      for (const fr of this.ghostReplayData) {
        if (fr[0] <= this.run.timeSec) best = fr;
        else break;
      }
      this.ghostSprite.setPosition(best[1], best[2]);
    }
  }

  _triggerMangaFinisher(label, color = '#facc15') {
    const cam = this.cameras.main;
    this._doHitStop(0.14);
    this.soundMgr.playSfx('thunder', 80, 0.9);
    const dim = this.add.rectangle(cam.width / 2, cam.height / 2, cam.width, cam.height, 0x050208, 0.62)
      .setScrollFactor(0).setDepth(140);
    const txt = this.add.text(cam.width / 2, cam.height / 2 - 18, label, {
      fontFamily: 'Kanit, sans-serif', fontSize: '46px', fontStyle: 'bold',
      color, stroke: '#000000', strokeThickness: 10
    }).setOrigin(0.5).setScrollFactor(0).setDepth(141).setScale(0.6).setAngle(-4);
    this.tweens.add({ targets: txt, scale: 1.15, alpha: 0, duration: 540, ease: 'Cubic.easeOut', onComplete: () => txt.destroy() });
    this.tweens.add({ targets: dim, alpha: 0, duration: 480, onComplete: () => dim.destroy() });
  }

  _updatePowerRunes(dt, time) {
    if (!this.powerRune) {
      this.powerRuneCd -= dt;
      if (this.powerRuneCd <= 0 && !this.stageClearTriggered) {
        this.powerRuneCd = 19.0;
        const rx = Phaser.Math.Clamp(this.stage.width * (0.24 + Math.random() * 0.52), 260, this.stage.width - 260);
        const ry = Phaser.Math.Clamp(this.stage.height * (0.26 + Math.random() * 0.48), 260, this.stage.height - 260);
        const ring = this.add.image(rx, ry, 'yantra_mandala_crisp')
          .setDepth(5.2).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfde047).setDisplaySize(132, 132).setAlpha(0.92);
        const arc = this.add.circle(rx, ry, 58, 0xfacc15, 0.14).setDepth(5.0).setStrokeStyle(3.5, 0xffffff, 0.9);
        const lbl = this.add.text(rx, ry - 72, 'ยันต์เสริมตบะ!', {
          fontFamily: 'Kanit, sans-serif', fontSize: '12px', fontStyle: 'bold',
          color: '#fef08a', backgroundColor: 'rgba(10,12,18,0.8)', padding: { x: 6, y: 2 }
        }).setOrigin(0.5).setDepth(68);
        this.powerRune = { active: true, x: rx, y: ry, r: 78, life: 14.0, progress: 0, ring, arc, lbl };
        this.callbacks.onBanner?.('✨ ยันต์เสริมตบะปรากฏแล้ว! (จุดสีทองบนเรดาร์)', '#fde047');
      }
      return;
    }
    const pr = this.powerRune;
    pr.life -= dt;
    pr.ring.angle += dt * 110;
    pr.arc.setScale(0.96 + Math.sin(time * 0.01) * 0.08);
    if (this.player?.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, pr.x, pr.y) <= pr.r) {
      pr.progress += dt;
      pr.ring.setTint(0x4ade80).setDisplaySize(132 + pr.progress * 36, 132 + pr.progress * 36);
      if (pr.progress >= 0.85) {
        const p = this.run.player;
        const roll = Math.floor(Math.random() * 4);
        this.soundMgr.playSfx('temple_bell', 60, 0.95);
        this._spawnExplosionVfx(pr.x, pr.y, 240, 0xfacc15, true, true);
        if (roll === 0) {
          p.feverTimer = Math.max(p.feverTimer || 0, 5.0);
          this.run.refreshModifiers?.();
          this.callbacks.onBanner?.('🔥 ตบะแตกทันที! (5 วินาที!)', '#f43f5e');
        } else if (roll === 1) {
          p.hp = Math.min(p.maxHp, p.hp + 38);
          p.armor = Math.min(100, (p.armor || 0) + 25);
          this.callbacks.onBanner?.('💚 ฟื้นพลัง +38 HP & เกราะ +25!', '#4ade80');
        } else if (roll === 2) {
          p.money += 220;
          p.guardianCharge = Math.min(100, (p.guardianCharge || 0) + 35);
          this.callbacks.onBanner?.('💰 ขุมทรัพย์สุริยคราส (+220 ฿ & อัลติ +35%)', '#fde047');
        } else {
          this.domeTimer = Math.max(this.domeTimer || 0, 4.0);
          const wi = p.weaponIndex;
          if (wi > 0 && Number.isFinite(WEAPONS[wi]?.maxAmmo)) p.ammo[wi] = this.run.getWeaponMaxAmmo(wi);
          this.callbacks.onBanner?.('🛡️ โดมยันต์สะท้อนกระสุน (4 วิ) + เติมกระสุนเต็ม!', '#38bdf8');
        }
        pr.ring.destroy(); pr.arc.destroy(); pr.lbl.destroy();
        this.powerRune = null;
        return;
      }
    } else {
      pr.progress = Math.max(0, pr.progress - dt * 0.6);
      pr.ring.setTint(0xfde047);
    }
    if (pr.life <= 0) {
      pr.ring.destroy(); pr.arc.destroy(); pr.lbl.destroy();
      this.powerRune = null;
    }
  }

  _updateStageHazards(dt, time) {
    const hazard = this.stage.hazard;
    const hazardRes = 1 - (this.run.mods.hazardDmgReduction || 0);

    for (let i = (this.expandingRings || []).length - 1; i >= 0; i--) {
      const er = this.expandingRings[i];
      er.radius += er.speed * dt;
      er.sprite.setRadius(er.radius);
      const frac = 1 - er.radius / er.maxRadius;
      er.sprite.setAlpha(Math.max(0.05, frac));
      if (!er.hitPlayer && this.player?.active) {
        const pd = Phaser.Math.Distance.Between(er.x, er.y, this.player.x, this.player.y);
        if (Math.abs(pd - er.radius) <= er.thickness * 0.65) {
          er.hitPlayer = true;
          if (this.run.player.dashTimer > 0) this._triggerPerfectDashReward();
          else this._damagePlayer(er.damage);
        }
      }
      if (er.radius >= er.maxRadius) { er.sprite.destroy(); this.expandingRings.splice(i, 1); }
    }

    // Always gently bob floating rafts/bridges & market lanterns!
    for (const rf of this.floatingRafts || []) {
      const bob = Math.sin(time * 0.0022 * this.raftSpeedScale + rf.phase) * 12;
      rf.img.y = rf.baseY + bob;
      rf.shadow.y = rf.baseY + 18 + bob;
    }
    for (const lt of this.floatingLanterns || []) {
      lt.img.x = lt.baseX + Math.sin(time * 0.0008 + lt.phase) * 44;
      lt.img.y = lt.baseY + Math.cos(time * 0.0014 + lt.phase) * 18;
      lt.img.setAlpha(0.55 + Math.sin(time * 0.004 + lt.phase) * 0.25);
    }

    // Stage 12 Sanctuary Sigils heal +5 HP/s when player holds ground inside golden light!
    for (const ss of this.sanctuarySigils || []) {
      if (this.player?.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, ss.x, ss.y) <= ss.r) {
        ss.healTick = (ss.healTick || 0) + dt;
        ss.sprite.setAlpha(0.92);
        if (ss.healTick >= 1.0 && this.run.player.hp < this.run.player.maxHp) {
          ss.healTick = 0;
          this.run.player.hp = Math.min(this.run.player.maxHp, this.run.player.hp + 5);
          this.sparkEmitter.explode(4, this.player.x, this.player.y);
        }
      } else {
        ss.sprite.setAlpha(0.45 + Math.sin(time * 0.003 + ss.x) * 0.12);
      }
    }

    // Interactive Risk-Reward Power Yantra Runes (all 12 stages!)
    this._updatePowerRunes(dt, time);

    // Stage 8 MRT Ghost Line: REAL Phantom Subway Train blasting down y=750 rails!
    if (this.stage.theme === 'mrt_ghost_line') {
      this.mrtTrainCd -= dt;
      if (this.mrtTrainCd <= 0) {
        this.mrtTrainCd = 11.5;
        const railY = this.stage.height / 2;
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? -180 : this.stage.width + 180;
        const endX = fromLeft ? this.stage.width + 360 : -360;
        const railWarn = this.add.rectangle(this.stage.width / 2, railY, this.stage.width, 130, 0x22d3ee, 0.14)
          .setStrokeStyle(3, 0xfacc15, 0.92).setDepth(17);
        this.tweens.add({ targets: railWarn, alpha: 0.38, duration: 220, yoyo: true, repeat: 5 });
        this.callbacks.onBanner?.('⚠️ ระวังขบวนรถไฟวิญญาณกำลังผ่านกลางราง!', '#22d3ee');
        this.soundMgr.playSfx('boss', 80, 0.55);
        this.time.delayedCall(1400, () => {
          railWarn?.destroy();
          if (!this.scene?.isActive()) return;
          this.addTrauma(0.55);
          const cars = [];
          for (let c = 0; c < 3; c++) {
            const ox = fromLeft ? -c * 190 : c * 190;
            const car = this.add.rectangle(startX + ox, railY, 178, 96, 0x0f172a, 0.92)
              .setStrokeStyle(4, c === 0 ? 0xfacc15 : 0x22d3ee, 0.95).setDepth(34);
            cars.push(car);
          }
          this.tweens.add({
            targets: cars,
            x: (t) => endX + (fromLeft ? -cars.indexOf(t) * 190 : cars.indexOf(t) * 190),
            duration: 1350,
            onUpdate: () => {
              if (!this.scene?.isActive()) return;
              for (const car of cars) {
                if (Math.abs(this.player.y - railY) < 62 && Math.abs(this.player.x - car.x) < 92) {
                  this._damagePlayer(28 * hazardRes);
                }
                this.monsters.children.each((m) => {
                  if (m.active && !m.monSpec.isBoss && Math.abs(m.y - railY) < 68 && Math.abs(m.x - car.x) < 96) {
                    this._damageMonster(m, 240 * this.run.damageMult, fromLeft ? 0 : Math.PI, 360);
                  }
                });
              }
            },
            onComplete: () => cars.forEach((c) => c.destroy())
          });
        });
      }
    }

    if (this.labGatesForceActive) {
      this.labGatesForceTimer -= dt;
      if (this.labGatesForceTimer <= 0) this.labGatesForceActive = false;
    }

    for (let i = (this.waterZones || []).length - 1; i >= 0; i--) {
      const wz = this.waterZones[i];
      wz.life -= dt;
      wz.sprite.setAlpha(Math.min(0.24, wz.life * 0.1));
      if (wz.life <= 0) { wz.sprite.destroy(); this.waterZones.splice(i, 1); }
    }
    for (let i = (this.fireZones || []).length - 1; i >= 0; i--) {
      const fz = this.fireZones[i];
      fz.life -= dt;
      fz.tickCd -= dt;
      if (fz.tickCd <= 0) {
        fz.tickCd = 0.45;
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, fz.x, fz.y) <= fz.radius) {
          this._damagePlayer(10 * hazardRes);
        }
      }
      fz.sprite.setAlpha(Math.min(0.28, fz.life * 0.14));
      if (fz.life <= 0) { fz.sprite.destroy(); this.fireZones.splice(i, 1); }
    }

    // Oil Spill Bangkok Inferno Tick + Stage 3 Phantom Songthaews
    for (const oz of this.oilZones) {
      if (oz.burning > 0) {
        oz.burning -= dt;
        oz.burnCd -= dt;
        if (oz.burnCd <= 0) {
          oz.burnCd = 0.4;
          this._damageMonstersInRadius(oz.x, oz.y, oz.r, 34 * this.run.damageMult * this.run.reactionDamageMult);
          if (Phaser.Math.Distance.Between(this.player.x, this.player.y, oz.x, oz.y) <= oz.r) {
            this._damagePlayer(8 * hazardRes);
          }
        }
        if (oz.burning <= 0) oz.sprite.clearTint().setAlpha(0.7);
      }
    }

    if (hazard === 'oil_spills') {
      this.hazardCd -= dt;
      if (this.hazardCd <= 0) {
        this.hazardCd = 7.4;
        const laneY = Phaser.Math.Clamp(this.player.y + (Math.random() - 0.5) * 200, 260, this.stage.height - 260);
        const fromLeft = Math.random() < 0.5;
        const startX = fromLeft ? 120 : this.stage.width - 120;
        const endX = fromLeft ? this.stage.width - 120 : 120;
        const laneWarn = this.add.rectangle(this.stage.width / 2, laneY, this.stage.width - 240, 68, 0xef4444, 0.14).setStrokeStyle(2, 0xf97316, 0.75).setDepth(17);
        this.time.delayedCall(950, () => {
          laneWarn?.destroy();
          if (!this.scene?.isActive()) return;
          const ghostTruck = this.add.image(startX, laneY, 'possessed_vehicle').setDepth(28).setDisplaySize(160, 110).setAlpha(0.84).setTint(0xf43f5e).setFlipX(!fromLeft);
          this.soundMgr.playSfx('explosion', 70, 0.65);
          this.tweens.add({
            targets: ghostTruck,
            x: endX,
            duration: 1450,
            onUpdate: () => {
              if (!this.scene?.isActive()) return;
              if (Phaser.Math.Distance.Between(this.player.x, this.player.y, ghostTruck.x, ghostTruck.y) < 76) {
                this._damagePlayer(20 * hazardRes);
              }
              this.monsters.children.each((m) => {
                if (m.active && !m.monSpec.isBoss && Phaser.Math.Distance.Between(m.x, m.y, ghostTruck.x, ghostTruck.y) < 82) {
                  this._damageMonster(m, 95 * this.run.damageMult, fromLeft ? 0 : Math.PI, 280);
                }
              });
            },
            onComplete: () => ghostTruck.destroy()
          });
        });
      }
    }

    // Stage 1 Random Blue Sky-Lightning Strikes
    if (hazard === 'lightning_strikes') {
      this.hazardCd -= dt;
      if (this.hazardCd <= 0) {
        this.hazardCd = 4.6 + Math.random() * 2.5;
        const tx = Phaser.Math.Clamp(this.player.x + (Math.random() - 0.5) * 380, 140, this.stage.width - 140);
        const ty = Phaser.Math.Clamp(this.player.y + (Math.random() - 0.5) * 280, 140, this.stage.height - 140);
        const warn = this.add.circle(tx, ty, 115, 0x38bdf8, 0.14).setStrokeStyle(3, 0x38bdf8, 0.85).setDepth(18);
        this.time.delayedCall(900, () => {
          warn?.destroy();
          if (!this.scene?.isActive()) return;
          this.vfx.spawnLightningChain(tx, ty - 260, tx, ty, 0x38bdf8, true);
          this.vfx.spawnExplosion(tx, ty, 200, 0x38bdf8, { shockwave: true });
          this._damageMonstersInRadius(tx, ty, 125, 110 * this.run.damageMult);
          if (Phaser.Math.Distance.Between(this.player.x, this.player.y, tx, ty) <= 115) {
            this._damagePlayer(18 * hazardRes);
          }
        });
      }
    }

    // Stage 2 Yaowarat Neon Sign Surge Arcs
    if (hazard === 'neon_alley' && (this.stage.signs || []).length > 0) {
      this.hazardCd -= dt;
      if (this.hazardCd <= 0) {
        this.hazardCd = 5.2;
        const sg = this.stage.signs[Math.floor(Math.random() * this.stage.signs.length)];
        const warn = this.add.circle(sg.x, sg.y, 120, 0xec4899, 0.12).setStrokeStyle(2.5, 0xec4899, 0.8).setDepth(18);
        this.time.delayedCall(750, () => {
          warn?.destroy();
          if (!this.scene?.isActive()) return;
          this.vfx.spawnExplosion(sg.x, sg.y, 210, 0xec4899, { shockwave: true });
          this._damageMonstersInRadius(sg.x, sg.y, 130, 85 * this.run.damageMult);
        });
      }
    }

    // Stage 5 Blood Swamp Low-Lying Poison Mist Pockets
    if (hazard === 'poison_mist') {
      this.hazardCd -= dt;
      if (this.hazardCd <= 0) {
        this.hazardCd = 6.2;
        const sx = Phaser.Math.Clamp(this.player.x + (Math.random() - 0.5) * 420, 180, this.stage.width - 180);
        const sy = Phaser.Math.Clamp(this.player.y + (Math.random() - 0.5) * 320, 180, this.stage.height - 180);
        this._spawnPoisonZone(sx, sy, 95, 18 * this.run.damageMult);
      }
    }

    // Stage 6 Bio-Occult Lab Timed Laser Gates (2400x1800 arena)
    if (hazard === 'laser_gates') {
      const cycle = (time * 0.001) % 6.0;
      const gates = [
        { x1: 900, y1: 620, x2: 900, y2: 1180 },
        { x1: 1500, y1: 620, x2: 1500, y2: 1180 }
      ];
      if (!this.labGatesForceActive && cycle >= 2.8 && cycle < 3.7) {
        this.telegraphGfx.lineStyle(3, 0xffffff, 0.65);
        for (const gt of gates) this.telegraphGfx.lineBetween(gt.x1, gt.y1, gt.x2, gt.y2);
      } else if (this.labGatesForceActive || cycle >= 3.7) {
        for (const gt of gates) {
          this.telegraphGfx.lineStyle(12, 0xf43f5e, 0.52);
          this.telegraphGfx.lineBetween(gt.x1, gt.y1, gt.x2, gt.y2);
          this.telegraphGfx.lineStyle(4, 0xfde047, 0.94);
          this.telegraphGfx.lineBetween(gt.x1, gt.y1, gt.x2, gt.y2);
          if (this._segmentHitsCircle(gt.x1, gt.y1, gt.x2, gt.y2, this.player.x, this.player.y, 20)) {
            this._damagePlayer(18 * hazardRes);
          }
          this.monsters.children.each((m) => {
            if (m.active && !m.monSpec.isBoss && this._segmentHitsCircle(gt.x1, gt.y1, gt.x2, gt.y2, m.x, m.y, m.monRadius)) {
              this._damageMonster(m, 45 * dt * 10, 0, 0);
            }
          });
        }
      }
    }

    // Stages 7 & 10 Typhoon Wind Gusts (push player & non-homing bullets!)
    if (hazard === 'wind_gusts' || this.stage.theme === 'signal_spire') {
      this.windForceY = Math.sin(time * 0.0012) * 85;
      if (this.player?.body) {
        this.player.x = Phaser.Math.Clamp(this.player.x, 80, this.stage.width - 80);
        this.player.y = Phaser.Math.Clamp(this.player.y + this.windForceY * dt * 0.45, 175, this.stage.height - 175);
      }
      this.playerBullets.children.each((b) => {
        if (b.active && !b.isHoming && b.weaponSpec?.type !== 'yantra_laser') {
          b.body.velocity.y += this.windForceY * dt * 2.2;
        }
      });
    }
  }

  _checkFirePoisonSynergy(x, y, blastRadius, incomingElement = ELEMENTS.FIRE) {
    const mods = this.run.mods;
    for (const oz of this.oilZones || []) {
      if (oz.burning <= 0 && Phaser.Math.Distance.Between(x, y, oz.x, oz.y) <= blastRadius + oz.r) {
        const oilReact = resolveElementalReaction(incomingElement, [ELEMENTS.OIL], mods);
        if (!oilReact) continue;
        oz.burning = oilReact.durationSec || 5.0;
        oz.burnCd = 0.05;
        oz.sprite.setTint(oilReact.color).setAlpha(0.95);
        this._spawnExplosionVfx(oz.x, oz.y, Math.max(oz.r * 2.1, oilReact.radius), oilReact.color, false, false);
        this.callbacks.onBanner?.(`🔥 ${oilReact.label} คราบน้ำมันลุกไหม้!`, '#f97316');
      }
    }
    for (let i = this.poisonZones.length - 1; i >= 0; i--) {
      const z = this.poisonZones[i];
      if (Phaser.Math.Distance.Between(x, y, z.x, z.y) <= blastRadius + z.radius) {
        const poisonReact = resolveElementalReaction(incomingElement, [ELEMENTS.POISON], mods);
        if (!poisonReact) continue;
        this._triggerReactionBonus();
        const blastR = Math.max(220, poisonReact.radius || 165);
        this._spawnExplosionVfx(z.x, z.y, blastR + 40, poisonReact.color, true, true);
        this._damageMonstersInRadius(z.x, z.y, blastR, (poisonReact.bonusDamage || 145) * this.run.damageMult);
        if ((poisonReact.leaveFireZoneSec || 0) > 0) {
          this.monsters.children.each((m) => {
            if (m.active && Phaser.Math.Distance.Between(z.x, z.y, m.x, m.y) <= blastR) {
              m.burnTimer = poisonReact.leaveFireZoneSec;
              m.burnDps = 22 * this.run.damageMult;
            }
          });
        }
        this.callbacks.onBanner?.(`🔥💥 ${poisonReact.label} จุดระเบิดหมอกพิษ!`, '#4ade80');
        z.sprite.destroy();
        z.smokeSprite?.destroy();
        this.poisonZones.splice(i, 1);
      }
    }
  }

  _drawJaggedBolt(g, x1, y1, x2, y2, col) {
    this.vfx.spawnLightningChain(x1, y1, x2, y2, col, false);
  }

  _onBulletHitWall(bullet) {
    if (!bullet.active) return;
    this._detonateProjectile(bullet, null);
    bullet.destroy();
  }

  _onBulletHitCrate(bullet, crate) {
    if (!bullet.active || !crate.active) return;
    this._detonateProjectile(bullet, null);
    this._damageProp(crate, bullet.weaponSpec.damage * this.run.damageMult);
    bullet.destroy();
  }

  _onBulletHitPortal(bullet, portal) {
    if (!bullet.active || !portal.active) return;
    this._detonateProjectile(bullet, null);
    this._damagePortal(portal, bullet.weaponSpec.damage * this.run.damageMult);
    bullet.destroy();
  }

  _damagePortal(portal, dmg) {
    if (!portal.active) return;
    portal.hp -= dmg;
    portal.setTintFill(0xffffff);
    this.time.delayedCall(60, () => portal.active && portal.clearTint());
    if (portal.hp <= 0) {
      const px = portal.x, py = portal.y;
      portal.glowSprite?.destroy();
      portal.vortexSprite?.destroy();
      portal.riftSprite?.destroy();
      portal.destroy();
      this._spawnExplosionVfx(px, py, 250, 0xfacc15, true, true);
      this.soundMgr.playSfx('explosion', 40, 0.95);
      this.run.player.money += 250;
      this.run.score += 400;
      this.missions?.onPortalSealed();
      this.callbacks.onBanner?.('✨ ปิดผนึกประตูมิติอสูรสำเร็จ! (+250 ฿)', '#facc15');
    }
  }

  _onBulletHitMonster(bullet, mon) {
    if (!bullet.active || !mon.active) return;
    if (bullet.hitSet?.has(mon)) return;
    bullet.hitSet?.add(mon);

    const w = bullet.weaponSpec;
    const dmg = w.damage * this.run.damageMult;
    const kb = w.type === 'salt_shotgun' ? 150 : w.type === 'dragon_firecracker' ? 120 : 40;
    if (w.type === 'saisin_smg') mon.saisinTimer = 4.0;
    if (w.type === 'holy_wok') {
      mon.burnTimer = 2.0;
      mon.burnDps = Math.max(mon.burnDps || 0, 16 * this.run.damageMult);
      this._checkFirePoisonSynergy(bullet.x, bullet.y, 85);
    }
    const bypassShield = w.category === 'Relic' || w.type === 'dragon_firecracker' || w.type === 'takrut_lightning';
    this._damageMonster(mon, dmg, bullet.rotation, kb, bypassShield, w.type === 'yantra_laser');
    this._detonateProjectile(bullet, mon);

    if (bullet.pierceLeft > 0) bullet.pierceLeft -= 1;
    else bullet.destroy();
  }

  _detonateProjectile(bullet, directMon) {
    const w = bullet.weaponSpec;
    if (!w) return;
    if (w.type === 'holy_wok') {
      this._checkFirePoisonSynergy(bullet.x, bullet.y, w.radius || 85);
      this.sparkEmitter.explode(4, bullet.x, bullet.y);
    } else if (w.type === 'dragon_firecracker') {
      this.soundMgr.playSfx('explosion', 45, 0.9);
      this.addTrauma(0.35);
      this._doHitStop(0.035);
      this._spawnExplosionVfx(bullet.x, bullet.y, 185, 0xef4444, true);
      this._checkFirePoisonSynergy(bullet.x, bullet.y, w.radius);
      this._damageMonstersInRadius(bullet.x, bullet.y, w.radius, w.damage * 0.85 * this.run.damageMult, directMon);
    } else if (w.type === 'poison_mist') {
      this._spawnPoisonZone(bullet.x, bullet.y, w.radius || 130, w.damage * 0.6 * this.run.damageMult);
    } else {
      this.sparkEmitter.explode(4, bullet.x, bullet.y);
    }
  }

  _spawnExplosionVfx(x, y, size, color, firework = false, lotus = false) {
    this.vfx.spawnExplosion(x, y, size, color, { firework, lotus });
  }

  _spawnPoisonZone(x, y, radius, tickDmg) {
    const smokeSprite = this.add.image(x, y, 'vfx_smoke_07')
      .setDepth(7.6).setTint(0x052e16).setDisplaySize(radius * 2.05, radius * 2.05).setAlpha(0.45);
    const cloud = this.add.image(x, y, 'vfx_twirl_01')
      .setDepth(8).setBlendMode(Phaser.BlendModes.ADD).setTint(0x22c55e).setDisplaySize(radius * 1.9, radius * 1.9).setAlpha(0.56);
    this.poisonZones.push({ x, y, radius, tickDmg, life: 4.4, tickCd: 0.1, sprite: cloud, smokeSprite });
  }

  _updatePoisonZones(dt) {
    for (let i = this.poisonZones.length - 1; i >= 0; i--) {
      const z = this.poisonZones[i];
      z.life -= dt; z.tickCd -= dt;
      z.sprite.angle += dt * 76;
      z.sprite.setAlpha(Math.min(0.56, z.life * 0.25));
      if (z.smokeSprite) {
        z.smokeSprite.angle -= dt * 32;
        z.smokeSprite.setAlpha(Math.min(0.45, z.life * 0.22));
      }
      if (z.tickCd <= 0) { z.tickCd = 0.35; this._damageMonstersInRadius(z.x, z.y, z.radius, z.tickDmg); }
      if (z.life <= 0) { z.sprite.destroy(); z.smokeSprite?.destroy(); this.poisonZones.splice(i, 1); }
    }
  }

  _updateDrone(dt, time) {
    const mods = this.run.mods;
    const dCount = this.run.player.droneCount || (this.run.player.hasDrone ? 1 : 0);
    const rateMult = 1 / (1 + (mods.droneFireRateBonus || 0));
    this.droneFireCd -= dt;
    const shouldFire = this.droneFireCd <= 0;
    if (shouldFire) this.droneFireCd = 0.48 * rateMult;

    for (let i = 0; i < this.droneOrbs.length; i++) {
      const orb = this.droneOrbs[i];
      if (i >= dCount) { orb.setVisible(false); continue; }
      orb.setVisible(true);
      const angOff = (i / Math.max(1, dCount)) * Math.PI * 2;
      const tx = this.player.x + Math.cos(time * 0.0028 + angOff) * 62;
      const ty = this.player.y + Math.sin(time * 0.0028 + angOff) * 62 - 18;
      orb.x = Phaser.Math.Linear(orb.x, tx, 0.16);
      orb.y = Phaser.Math.Linear(orb.y, ty, 0.16);
      orb.angle += dt * 165;
      if (shouldFire) {
        let target = null, best = 440;
        this.monsters.children.each((m) => {
          if (!m.active) return;
          const d = Phaser.Math.Distance.Between(orb.x, orb.y, m.x, m.y);
          if (d < best) { best = d; target = m; }
        });
        if (target) {
          const ang = Phaser.Math.Angle.Between(orb.x, orb.y, target.x, target.y);
          const b = this.playerBullets.create(orb.x, orb.y, 'proj_thread').setDepth(32).setTint(0xfde047);
          b.weaponSpec = { damage: 24, type: 'drone', speed: 880 };
          b.pierceLeft = 0;
          b.hitSet = new Set();
          b.setRotation(ang).setVelocity(Math.cos(ang) * 880, Math.sin(ang) * 880);
          if ((mods.droneStatusChance || 0) > 0 && Math.random() < mods.droneStatusChance) {
            if (Math.random() < 0.5) target.wetTimer = 3.0;
            else target.saisinTimer = 3.0;
          }
          this.time.delayedCall(900, () => b.active && b.destroy());
        }
      }
    }
  }

  _damageProp(prop, dmg) {
    if (!prop.active) return;
    prop.hp -= dmg;
    if (prop.hp <= 0) {
      const px = prop.x, py = prop.y, pType = prop.propType;
      prop.glowRef?.destroy();
      prop.destroy();
      if (pType === 'barrel' || pType === 'bio_tank') {
        const col = pType === 'bio_tank' ? 0x38bdf8 : 0xf97316;
        this.soundMgr.playSfx('barrel_death', 40, 1.0);
        this.addTrauma(0.65); this._doHitStop(0.045);
        this._spawnExplosionVfx(px, py, 240, col, false);
        this._checkFirePoisonSynergy(px, py, 220);
        this._damageMonstersInRadius(px, py, 220, 185 * this.run.damageMult);
      } else if (pType === 'circuit_breaker') {
        this.soundMgr.playSfx('thunder', 50, 0.95);
        this.addTrauma(0.75);
        this.labGatesForceActive = true;
        this.labGatesForceTimer = 3.6;
        this._spawnExplosionVfx(px, py, 240, 0x38bdf8, true, false);
        // Overload hits boss for heavy armor-breaking shock & stagger!
        this.monsters.children.each((m) => {
          if (m.active && (m.monSpec.isBoss || m.monSpec.isMiniBoss)) {
            m.barrierActive = false;
            m.bossCtrl?.stagger?.(1.8);
            this._damageMonster(m, 340 * this.run.damageMult, 0, 0, true, true);
          }
        });
        this.callbacks.onBanner?.('⚡ เบรกเกอร์ช็อตทะลุเกราะบอส! (+1.8 วิ Stagger)', '#38bdf8');
      } else if (pType === 'mrt_switch') {
        this.soundMgr.playSfx('boss', 60, 0.85);
        this.mrtTrainCd = 0.05; // Immediately summon Ghost MRT Train!
        this.callbacks.onBanner?.('🚆 สลับรางสำเร็จ! ขบวนรถไฟวิญญาณกำลังพุ่งมา!', '#22d3ee');
      } else if (pType === 'merit_urn') {
        this.soundMgr.playSfx('buy', 40, 0.9);
        this.sparkEmitter.explode(14, px, py);
        this.petalEmitter.explode(6, px, py);
        this.run.player.money += 110;
        this.run.score += 180;
        this._spawnDrop(px, py, 'ammo');
        this.callbacks.onBanner?.('✨ โถบุญแตก! (+110 ฿ & กระสุน)', '#fde047');
      } else if (pType === 'lotus_bulb') {
        this.soundMgr.playSfx('explosion', 45, 0.85);
        this._spawnExplosionVfx(px, py, 190, 0xf43f5e, false, true);
        this._spawnPoisonZone(px, py, 125, 22 * this.run.damageMult);
        this._damageMonstersInRadius(px, py, 150, 130 * this.run.damageMult);
      } else {
        this.soundMgr.playSfx('wall_destroy', 40, 0.75);
        this.sparkEmitter.explode(8, px, py);
        this._spawnDrop(px, py, Math.random() < 0.45 ? 'medkit' : 'ammo');
      }
    }
  }

  _damageMonstersInRadius(x, y, radius, dmg, exclude = null) {
    this.monsters.children.each((m) => {
      if (!m.active || m === exclude) return;
      if (Phaser.Math.Distance.Between(x, y, m.x, m.y) <= radius + m.monRadius) {
        this._damageMonster(m, dmg, Phaser.Math.Angle.Between(x, y, m.x, m.y), 140);
      }
    });
  }

  _damageMonster(m, rawDmg, hitAngle = 0, knockback = 60, fromRelic = false, fromLaser = false) {
    if (!m.active || m.hp <= 0) return;
    if (m.isDecoy) {
      const dx = m.x, dy = m.y;
      const stunSec = m.stunOnHitSec || 0.65;
      this._spawnExplosionVfx(dx, dy, 130, 0x38bdf8, false, false);
      this.soundMgr.playSfx('lightning', 50, 0.7);
      this.monsters.children.each((other) => {
        if (other.active && !other.isDecoy && Phaser.Math.Distance.Between(dx, dy, other.x, other.y) <= 130) {
          if (other.bossCtrl) other.bossCtrl.stagger?.(stunSec);
          else { other.saisinTimer = Math.max(other.saisinTimer || 0, stunSec * 2); }
        }
      });
      m.shadow?.destroy();
      m.eliteRing?.destroy();
      m.destroy();
      return;
    }

    const mods = this.run.mods;
    const bestiaryBonus = (this.run.meta.bestiary[m.monSpec.id] || 0) >= 10 ? 1.15 : 1.0;
    const shredBonus = (m.armorShredTimer || 0) > 0 ? 1 + (m.armorShredPct || 0.25) : 1.0;
    const flashBonus = (m.monSpec.ai === AI_BEHAVIORS.STEALTH_AMBUSH && this._isInFlashlightCone(m.x, m.y))
      ? (m.monSpec.revealFlashlightBonusDmg || 1.35)
      : 1.0;
    if (fromRelic || fromLaser) m.auraArmorBuff = 0;
    const innateArmor = (m.monSpec.armorPct || 0) + (m.auraArmorBuff || 0);
    const armorMult = (!fromLaser && !fromRelic && innateArmor > 0) ? Math.max(0.35, 1 - innateArmor) : 1.0;
    let shieldMult = m.barrierActive && !fromLaser && !fromRelic ? 0.35 : armorMult;
    if (m.bossCtrl?.frontShieldActive && !fromLaser && !fromRelic && this.player?.active) {
      const bossToPlayer = Phaser.Math.Angle.Between(m.x, m.y, this.player.x, this.player.y);
      const facing = m.bossCtrl.facingAngle ?? 0;
      if (Math.abs(Phaser.Math.Angle.Wrap(bossToPlayer - facing)) <= Math.PI * 0.5) {
        shieldMult = 1 - (m.bossCtrl.frontShieldDr || 0.7);
      }
    }
    const pullCrit = (m.armorShredTimer || 0) > 0 ? (m.nextBlastCritBonus ?? mods.shroudNextCritBonus ?? 0) : 0;
    const isCrit = Math.random() < (this.run.critChance + pullCrit);
    const dmg = Math.max(1, Math.round(rawDmg * bestiaryBonus * shredBonus * flashBonus * shieldMult * (isCrit ? 1.65 : 1.0)));

    if (m.bossCtrl) {
      const dealt = m.bossCtrl.takeDamage(dmg, { fromRelic, fromLaser });
      m.hp = m.bossCtrl.hp;
      if (dealt <= 0) return;
      m.hitSquash = Math.max(m.hitSquash || 0, 0.14);
      this.vfx.spawnHitSpark(m.x, m.y, hitAngle, isCrit);
      this._spawnDamageNumber(m.x, m.y - m.monDisplay * 0.42, dealt, isCrit);
      if (m.bossCtrl.state === BOSS_STATES.DEAD) {
        this._killMonster(m, fromRelic);
      } else {
        this.soundMgr.playSfx('monster_hit', 70, 0.45);
      }
      return;
    }

    m.hp -= dmg;

    m.setTintFill(0xffffff);
    m.hitSquash = Math.max(m.hitSquash || 0, 0.24);
    if (m.anims) {
      m.anims.stop();
      const total = m.texture?.frameTotal || 0;
      m.setFrame(total > 22 ? 22 : Math.min(Math.max(0, total - 1), 17));
    }
    this.time.delayedCall(75, () => {
      if (!m.active) return;
      if (m.isElite) m.setTint(0xfef08a);
      else if (m.phase3) m.setTint(0xfde047);
      else if (m.phase2) m.setTint(0xfca5a5);
      else m.clearTint();
      if (this.anims.exists(`${m.monSpec.id}_walk`)) m.play(`${m.monSpec.id}_walk`);
    });

    if (knockback > 0 && !m.monSpec.isBoss) {
      m.knockX = Math.cos(hitAngle) * knockback;
      m.knockY = Math.sin(hitAngle) * knockback;
    }

    this.vfx.spawnHitSpark(m.x, m.y, hitAngle, isCrit);
    this._spawnDamageNumber(m.x, m.y - m.monDisplay * 0.42, dmg, isCrit);

    if (m.hp <= 0) {
      this._killMonster(m, fromRelic);
    } else {
      this.soundMgr.playSfx('monster_hit', 70, 0.45);
      if (m === this.bossRef) {
        this.callbacks.onBossUpdate?.({ name: `${m.monSpec.name}${m.phase2 ? ' (คลั่ง!)' : ''}`, hp: m.hp, maxHp: m.maxHp });
      }
    }
  }

  _spawnDamageNumber(x, y, val, isCrit) {
    const txt = this.add.text(x + (Math.random() - 0.5) * 20, y, `${isCrit ? '💥 ' : ''}${val}`, {
      fontFamily: 'Chakra Petch, sans-serif', fontSize: isCrit ? '22px' : '15px', fontStyle: 'bold',
      color: isCrit ? '#facc15' : '#f8fafc', stroke: '#000000', strokeThickness: 4
    }).setOrigin(0.5).setDepth(65);
    this.tweens.add({ targets: txt, y: y - 34, alpha: 0, scale: isCrit ? 1.25 : 0.95, duration: 540, ease: 'Cubic.easeOut', onComplete: () => txt.destroy() });
  }

  _killMonster(m, fromRelic = false) {
    const mx = m.x, my = m.y, spec = m.monSpec;
    const mods = this.run.mods;

    if ((m.bleedTimer || 0) > 0 && (mods.bleedDeathBurstDmg || 0) > 0) {
      this._spawnExplosionVfx(mx, my, 120, 0xef4444, false);
      this._damageMonstersInRadius(mx, my, 105, mods.bleedDeathBurstDmg * this.run.damageMult, m);
    }
    if (fromRelic && (mods.sacrificialArrowDmg || 0) > 0) {
      this._spawnHomingArrow(mx, my, Math.random() * Math.PI * 2, mods.sacrificialArrowDmg * this.run.damageMult);
    }

    if (spec.onDeathHazard) {
      const hz = spec.onDeathHazard;
      if (hz.type === ELEMENTS.POISON) {
        this._spawnPoisonZone(mx, my, hz.radius || 80, 16 * this.run.damageMult);
      } else if (hz.type === ELEMENTS.OIL) {
        const sp = this.add.image(mx, my, 'oil_spill').setDepth(2.1).setDisplaySize((hz.radius || 85) * 2, (hz.radius || 85) * 1.5);
        this.oilZones.push({ x: mx, y: my, r: hz.radius || 85, burning: 0, sprite: sp, burnCd: 0 });
      }
    }

    this.bloodEmitter.explode(20, mx, my);
    this.petalEmitter.explode(8, mx, my);
    const ring = this.add.circle(mx, my, 12, 0xf43f5e, 0).setDepth(34).setStrokeStyle(3.5, 0xf43f5e, 0.92);
    this.tweens.add({ targets: ring, radius: spec.displaySize * 0.72, alpha: 0, duration: 280, onComplete: () => ring.destroy() });
    if (m.isElite) {
      this._spawnExplosionVfx(mx, my, 155, 0xfacc15, false, true);
    }

    if (this.bloodGroup.getLength() < 90) {
      this.bloodGroup.add(this.add.circle(mx, my, 12 + Math.random() * 14, 0x7f1d1d, 0.55).setDepth(1));
    }

    this.soundMgr.playSfx(Math.random() < 0.5 ? 'monster_death' : 'monster_death2', 55, 0.6);

    const greedMult = this.run.player.shrineGreed ? 2.0 : 1.0;
    const talismanMoney = 1 + (mods.meritBonusPct || 0);
    const comboMult = 1 + Math.min(4, Math.floor(this.run.player.combo / 6)) * 0.2;

    const moneyGain = Math.round(spec.money * this.run.diffSpec.moneyMult * (m.isElite ? 2.8 : 1) * greedMult * talismanMoney);
    this.run.score += Math.round(spec.score * (m.isElite ? 2.5 : 1) * comboMult);
    this.run.player.money += moneyGain;
    this.run.kills += 1;
    this.run.stageKills += 1;
    this.run.registerComboKill();
    this.run.recordBestiaryKill(spec.id);
    this.missions?.onKill();
    this.missions?.onCombo(this.run.player.combo);

    // Idea 7: Roguelite Perk Draft milestone check
    if (this.run.kills >= this.run.player.nextPerkKillGoal) {
      this.run.player.nextPerkKillGoal += 45;
      this.callbacks.onPerkDraft?.();
    }

    if (m.isElite) this._spawnDrop(mx, my, 'relic');
    else if (Math.random() < 0.24) {
      const roll = Math.random();
      this._spawnDrop(mx, my, roll < 0.36 ? 'money' : roll < 0.7 ? 'ammo' : 'medkit');
    }

    m.eliteRing?.destroy();
    m.shadow?.destroy();
    m.skullAura?.destroy();

    if (m.bossCtrl) {
      const idx = this.bossCtrls.indexOf(m.bossCtrl);
      if (idx !== -1) this.bossCtrls.splice(idx, 1);
      m.bossCtrl.destroy();
      m.bossCtrl = null;
    }

    // Dynamic Manga Finisher Cut-In on 30-Combo Fever Climax!
    if (this.run.player.combo >= 30 && !this._feverFinisherDone) {
      this._feverFinisherDone = true;
      this._triggerMangaFinisher('ตบะแตกสูงสุด!!', '#f43f5e');
    }

    if (m === this.bossRef || m.isTwinPartner) {
      const remainingBosses = this.monsters.getChildren().filter((x) => x.active && x !== m && (x === this.bossRef || x.isTwinPartner));
      if (remainingBosses.length > 0) {
        const survivor = remainingBosses[0];
        this.bossRef = survivor;
        survivor.enraged = true;
        survivor.bossCtrl?.enrageFromPartner();
        survivor.hp = survivor.bossCtrl ? survivor.bossCtrl.hp : Math.min(survivor.maxHp, survivor.hp + Math.round(survivor.maxHp * 0.2));
        survivor.setTint(0xf43f5e);
        this.callbacks.onBanner?.('🔥 ยักษ์คู่คลุ้มคลั่ง! (+20% HP & +30% ความเร็ว!)', '#ef4444');
      } else {
        this.bossRef = null;
        this.run.bossKilled = true;
        if (m.phase3 || m.bossCtrl?.phase >= 3) this.run.defeatedPhase3 = true;
        if (this.run.gameType === 'BOSS_RUSH' && this.ghostFrames.length > 2) {
          try {
            const bestKey = `bls_ghost_br_best_${this.stage.id}`;
            const prevBest = Number(localStorage.getItem(bestKey) || Infinity);
            if (this.run.timeSec < prevBest) {
              localStorage.setItem(bestKey, String(this.run.timeSec));
              localStorage.setItem(`bls_ghost_br_${this.stage.id}`, JSON.stringify(this.ghostFrames.slice(0, 600)));
            }
          } catch (_) {}
        }
        this.addTrauma(0.95);
        this._triggerMangaFinisher(`สังหาร ${spec.name}!!`, '#facc15');
        this._spawnExplosionVfx(mx, my, 360, 0xfacc15, true, true);
        this.callbacks.onBossUpdate?.(null);
        this.callbacks.onBanner?.(`ปราบ "${spec.name}" สำเร็จ!`, '#facc15');
      }
    }

    m.destroy();
    this._checkStageComplete();
  }

  _spawnDrop(x, y, kind) {
    const texMap = { medkit: 'drop_medkit', ammo: 'drop_ammo', money: 'drop_money', relic: 'drop_relic', lore: 'lore_scroll' };
    const d = this.drops.create(x, y, texMap[kind] || 'drop_money').setDepth(20);
    d.dropKind = kind;
    this.tweens.add({ targets: d, y: y - 7, duration: 600, yoyo: true, repeat: -1 });
    if (kind !== 'lore') this.time.delayedCall(22000, () => d.active && d.destroy());
  }

  _onCollectDrop(drop) {
    if (!drop.active) return;
    const p = this.run.player, k = drop.dropKind;
    if (k === 'medkit') { p.hp = Math.min(p.maxHp, p.hp + 28); this.soundMgr.playSfx('take_healh', 40, 0.8); }
    else if (k === 'ammo') {
      const wi = p.weaponIndex > 0 ? p.weaponIndex : 1;
      const w = WEAPONS[wi];
      if (w && Number.isFinite(w.maxAmmo)) { p.ownedWeapons[wi] = true; p.ammo[wi] = Math.min(this.run.getWeaponMaxAmmo(wi), (p.ammo[wi] || 0) + (w.ammoPack || 20)); }
      this.soundMgr.playSfx('ammo_pickup', 40, 0.8);
    } else if (k === 'money') { p.money += 85; this.soundMgr.playSfx('buy', 40, 0.7); }
    else if (k === 'lore') {
      p.money += 120;
      this.run.meta.merit += 15;
      this.soundMgr.playSfx('weapon_pickup', 40, 0.9);
      this.callbacks.onLoreCollected?.(this.stage.id);
    } else if (k === 'relic') {
      const nextIdx = WEAPONS.findIndex((_, i) => !p.ownedWeapons[i]);
      const targetIdx = nextIdx !== -1 ? nextIdx : Math.max(1, Math.min(WEAPONS.length - 1, p.weaponIndex));
      this.run.unlockOrDropWeapon(targetIdx);
      this.soundMgr.playSfx('weapon_pickup', 40, 1.0);
      this.callbacks.onBanner?.(`ได้รับศาสตราใหม่: ${WEAPONS[targetIdx].name}!`, '#38bdf8');
    }
    drop.destroy();
  }

  _updateSpawning(dt) {
    if (this.stageClearTriggered) return;
    const stage = this.stage;

    if (this.run.gameType === 'BOSS_RUSH') {
      if (!this.run.bossSpawned && this.run.timeSec >= 1.2) {
        this.run.bossSpawned = true;
        this._spawnMonster(true, this.run.bossRushBossId);
      }
      return;
    }

    if (this.run.gameType === 'CAMPAIGN' && stage.bossKind && !this.run.bossSpawned && this.run.stageKills >= stage.targetKills) {
      this.run.bossSpawned = true;
      if (stage.bossIds && stage.bossIds.length > 1) {
        const b1 = this._spawnMonster(true, stage.bossIds[0]);
        const b2 = this._spawnMonster(true, stage.bossIds[1]);
        if (b2) { b2.isTwinPartner = true; b2.setTint(0xef4444); }
        if (b1?.bossCtrl && b2?.bossCtrl) linkTwinYaksha(b1.bossCtrl, b2.bossCtrl);
      } else {
        this._spawnMonster(true, stage.bossKind);
      }
      return;
    }

    const cap = Math.min(120, Math.round(stage.maxAlive * (Number(TUNING['swarm.density']) || 1)));
    if (this.monsters.countActive(true) >= cap) return;

    if (this.run.gameType === 'CAMPAIGN' && this.run.stageKills >= stage.targetKills) {
      if (!stage.bossKind) this._checkStageComplete();
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = stage.spawnInterval / Math.max(0.5, Number(TUNING['swarm.density']) || 1);
      this._spawnMonster(false);
    }
  }

  _isInFlashlightCone(x, y) {
    if (!this.player?.active) return true;
    const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
    if (d <= 110) return true;
    if (!this.run.player.flashlightOn || d > 440) return false;
    const ang = Phaser.Math.Angle.Between(this.player.x, this.player.y, x, y);
    return Math.abs(Phaser.Math.Angle.Wrap(ang - this.aimAngle)) <= 0.48;
  }

  _spawnEnemyBullet(x, y, angle, speed, dmg, color, isSeekerHeart = false, lifeSec = 2.8, shape = null) {
    const texKey = this.vfx?.pickEnemyProjectileKey?.(color, isSeekerHeart, shape) || 'proj_enemy';
    const isHeavy = isSeekerHeart || shape === 'cyber_blade' || dmg >= 22;
    const displayW = isSeekerHeart ? 56 : shape === 'cyber_blade' ? 68 : (isHeavy ? 58 : 44);
    const displayH = isSeekerHeart ? 56 : shape === 'cyber_blade' ? 58 : (isHeavy ? 46 : 36);

    const pooled = this.enemyBulletPool?.acquire({ x, y, angle, speed, dmg, color, isSeekerHeart, lifeSec });
    let eb = pooled;
    if (!eb) {
      eb = this.enemyBullets.create(x, y, texKey).setDepth(31);
      eb.dmg = dmg;
      eb.isSeekerHeart = isSeekerHeart;
      eb.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);
      this.time.delayedCall(lifeSec * 1000, () => eb.active && eb.destroy());
    }
    if (eb && this.textures.exists(texKey)) {
      eb.setTexture(texKey).clearTint().setBlendMode(Phaser.BlendModes.ADD);
      if (texKey === 'pxfx_fireball') {
        eb.setOrigin(0.8235, 0.5).setDisplaySize(isHeavy ? 92 : 70, isHeavy ? 40 : 30);
      } else if (texKey === 'pxfx_void_orb') {
        eb.setOrigin(0.5, 0.52).setDisplaySize(isHeavy ? 72 : 58, isHeavy ? 68 : 54);
      } else {
        eb.setOrigin(0.5, 0.5).setDisplaySize(displayW, displayH);
      }
      eb.setRotation(angle || 0);
      if (this.anims.exists(`${texKey}_anim`)) eb.play(`${texKey}_anim`, true);
    } else if (eb) {
      eb.setOrigin(0.5, 0.5).setTint(color || 0xf43f5e).setRotation(angle || 0);
    }

    // Spectacular cast sigil + ribbon trail!
    if (Math.random() < (isHeavy ? 1.0 : 0.45)) {
      this.vfx?.spawnEnemyCastFlash?.(x, y, angle, color || 0xf43f5e, isHeavy);
    }
    this.vfx?.attachEnemyTrail?.(eb, color || 0xf43f5e, isHeavy);
    return eb;
  }

  _releaseEnemyBullet(b) {
    if (!b || !b.active) return;
    if (b.isPooled && this.enemyBulletPool) {
      this.enemyBulletPool.release(b);
    } else {
      b.destroy();
    }
  }

  _spawnMonster(isBoss = false, forcedKind = null, nearView = false) {
    const stage = this.stage;
    const roster = stage.roster;
    let kind = forcedKind;
    if (!kind && !isBoss && TUNING['swarm.usePoolV2'] !== false) {
      let activeMiniBosses = 0;
      this.monsters.children.each((ex) => { if (ex.active && ex.monSpec?.isMiniBoss) activeMiniBosses += 1; });
      const progress = Math.min(1, (this.run.stageKills || 0) / Math.max(1, stage.targetKills || 80));
      kind = rollStageEnemy(stage.id, progress, { activeMiniBosses, maxMiniBosses: 1 })?.id;
    }
    if (!kind) kind = roster[Math.floor(Math.random() * roster.length)];
    const specAlias = kind === 'colossal_pret' ? 'five_faced_pret' : kind === 'dr_mekha_lab' ? 'dr_mekha_mech' : kind;
    const spec = MONSTERS[kind] || MONSTER_TYPES[kind] || MONSTER_TYPES[specAlias] || MONSTER_TYPES.lotus_crawler;
    const sprKey = spec.spriteKey || specAlias;

    const activePortals = this.portals.getChildren().filter((pt) => pt.active);
    let sx = 200, sy = 200;
    if (nearView && !isBoss) {
      const a = Math.random() * Math.PI * 2, r = 340 + Math.random() * 140;
      sx = Phaser.Math.Clamp(this.player.x + Math.cos(a) * r, 90, stage.width - 90);
      sy = Phaser.Math.Clamp(this.player.y + Math.sin(a) * r, 90, stage.height - 90);
    } else if (spec.fromPond && stage.ponds.length > 0 && !isBoss) {
      const pond = stage.ponds[Math.floor(Math.random() * stage.ponds.length)];
      sx = pond.x + (Math.random() - 0.5) * 90; sy = pond.y + (Math.random() - 0.5) * 90;
    } else if (activePortals.length > 0) {
      const pt = activePortals[Math.floor(Math.random() * activePortals.length)];
      sx = pt.x + (Math.random() - 0.5) * 60; sy = pt.y + (Math.random() - 0.5) * 60;
    } else {
      // Edge fallback if all portals are sealed!
      sx = Math.random() < 0.5 ? 100 : stage.width - 100;
      sy = 120 + Math.random() * (stage.height - 240);
    }

    if (Phaser.Math.Distance.Between(sx, sy, this.player.x, this.player.y) < 300) {
      sx = this.player.x > stage.width / 2 ? 140 : stage.width - 140;
      sy = this.player.y > stage.height / 2 ? 140 : stage.height - 140;
    }

    const isElite = !isBoss && !spec.isMiniBoss && Math.random() < 0.09;
    const diff = this.run.diffSpec;
    const si = this.run.stageIndex;
    const bossHpOverrideMult = isBoss ? (this.stage.bossHpMult || 1.0) : 1.0;
    const stageScale = isBoss
      ? (1 + si * 0.09) * bossHpOverrideMult
      : (1 + si * 0.14 + (this.run.gameType === 'SURVIVE' ? this.run.kills * 0.005 : 0));
    const hpTuningMult = Number(TUNING['swarm.hpMult']) || 1.0;

    const sheetKey = this.textures.exists(`sheet_${sprKey}`) ? `sheet_${sprKey}` : sprKey;
    const m = this.monsters.create(sx, sy, sheetKey).setDepth(isBoss ? 27 : 22);
    m.monSpec = spec;
    m.isElite = isElite;
    m.monRadius = spec.radius * (isElite ? 1.25 : 1);
    m.monDisplay = spec.displaySize * (isElite ? 1.32 : 1);
    m.setDisplaySize(m.monDisplay, m.monDisplay);
    m.baseScaleX = m.scaleX;
    m.baseScaleY = m.scaleY;
    m.hitSquash = 0;
    m.smoothLean = 0;
    m.body.setCircle(m.monRadius * (m.width / m.monDisplay));
    m.body.setOffset((m.width - m.monRadius * 2 * (m.width / m.monDisplay)) / 2, (m.height - m.monRadius * 2 * (m.width / m.monDisplay)) / 2);
    if (this.anims.exists(`${sprKey}_walk`)) m.play({ key: `${sprKey}_walk`, startFrame: Math.floor(Math.random() * 4) });
    if (spec.tint && !isElite) m.setTint(spec.tint);
    if (spec.stealthAlpha) m.setAlpha(spec.stealthAlpha);

    m.maxHp = Math.round(spec.hp * diff.hpMult * stageScale * hpTuningMult * (isElite ? 2.1 : 1));
    m.hp = m.maxHp;
    m.shootCd = 0.8 + Math.random() * 1.4;
    m.dashCd = 1.8 + Math.random() * 1.5;
    m.specialCd = 3.2;
    m.hopCd = spec.leapIntervalSec || 2.1;
    m.auraPulseCd = spec.pulseIntervalSec || 4.5;
    m.oilDropCd = 0;
    m.telegraph = null;
    m.phase = Math.random() * Math.PI * 2;
    m.knockX = 0; m.knockY = 0;
    m.auraSpeedBuff = 1.0;
    m.auraArmorBuff = 0;

    m.shadow = this.add.ellipse(sx, sy + m.monDisplay * 0.34, m.monDisplay * 0.56, m.monDisplay * 0.22, 0x000000, 0.42).setDepth(21);
    if (isElite) {
      m.setTint(0xfef08a);
      m.eliteRing = this.add.image(sx, sy, 'yantra_mandala_crisp').setDepth(21).setBlendMode(Phaser.BlendModes.ADD).setTint(0xfacc15).setDisplaySize(m.monDisplay * 1.25, m.monDisplay * 1.25).setAlpha(0.85);
    }

    if (isBoss) {
      m.skullAura = this.vfx.spawnBossSkullAura(sx, sy, Math.max(1.05, m.monDisplay / 155));
      m.bossCtrl = this._createBossController(m, kind);
      if (!this.bossRef) {
        this.bossRef = m;
        this.soundMgr.playSfx('boss', 100, 1.0);
        this.addTrauma(0.55);
        this.callbacks.onBanner?.(`บอสปรากฏกาย: ${spec.name}!`, '#ef4444');
        this.callbacks.onCutIn?.(sprKey, `BOSS: ${spec.name}`, 'ระวังการโจมตีและแถบเตือนสีแดงบนพื้น!', '#ef4444');
        this.callbacks.onBossUpdate?.({ name: spec.name, hp: m.hp, maxHp: m.maxHp });
        if (this.run.gameType !== 'BOSS_RUSH') {
          this.callbacks.onBossStory?.(this.stage.id);
        }
        if (kind === 'twin_yaksha') {
          const twin = this._spawnMonster(true, 'yaksha_red');
          if (twin) {
            twin.isTwinPartner = true;
            twin.setTint(0xef4444);
            if (m.bossCtrl && twin.bossCtrl) linkTwinYaksha(m.bossCtrl, twin.bossCtrl);
          }
        }
      }
      return m;
    }
    return m;
  }

  _updateMonsters(dt, time) {
    const px = this.player.x, py = this.player.y;
    const heatSpeed = this.run.bloodMoonHeat ? 1.2 : 1.0;
    const speedMult = this.run.diffSpec.speedMult * heatSpeed * (this.run.player.shrineGreed ? 1.18 : 1.0);
    this.isSignalJammed = false;

    const auras = [];
    this.monsters.children.each((ex) => {
      if (!ex.active) return;
      if (ex.monSpec.ai === AI_BEHAVIORS.BUFFER_AURA || ex.monSpec.ai === AI_BEHAVIORS.MINI_BOSS_CONDUCTOR) {
        auras.push(ex);
      }
    });

    this.monsters.children.each((m) => {
      if (!m.active) return;
      const spec = m.monSpec;
      const angToPlayer = Phaser.Math.Angle.Between(m.x, m.y, px, py);
      const dist = Phaser.Math.Distance.Between(m.x, m.y, px, py);

      m.knockX *= Math.pow(0.02, dt);
      m.knockY *= Math.pow(0.02, dt);

      m.auraSpeedBuff = 1.0;
      m.auraArmorBuff = 0;
      for (const au of auras) {
        if (au === m) continue;
        const rad = au.monSpec.auraRadius || 210;
        if (Phaser.Math.Distance.Between(m.x, m.y, au.x, au.y) <= rad) {
          if (au.monSpec.auraSpeedBuffPct) m.auraSpeedBuff = Math.max(m.auraSpeedBuff, 1 + au.monSpec.auraSpeedBuffPct);
          if (au.monSpec.auraArmorBuffPct) m.auraArmorBuff = Math.max(m.auraArmorBuff, au.monSpec.auraArmorBuffPct);
        }
      }

      if (m.wetTimer > 0) m.wetTimer = Math.max(0, m.wetTimer - dt);
      if (m.saisinTimer > 0) m.saisinTimer = Math.max(0, m.saisinTimer - dt);
      if (m.armorShredTimer > 0) m.armorShredTimer = Math.max(0, m.armorShredTimer - dt);
      if (m.bleedTimer > 0) {
        m.bleedTimer = Math.max(0, m.bleedTimer - dt);
        m.hp -= (m.bleedDps || 10) * dt;
      }
      if (m.burnTimer > 0) {
        m.burnTimer = Math.max(0, m.burnTimer - dt);
        m.hp -= (m.burnDps || 14) * dt;
      }
      if (m.hp <= 0) {
        this._killMonster(m);
        return;
      }

      if (m.bossCtrl) {
        m.setVelocity(0, 0);
        if (m.barrierActive) {
          this.telegraphGfx.lineStyle(4, 0xfde047, 0.82);
          this.telegraphGfx.strokeCircle(m.x, m.y, m.monRadius + 20);
        }
        m.bossCtrl.update(time, dt * 1000, this.player);
        m.hp = m.bossCtrl.hp;
        m.setFlipX(Math.cos(angToPlayer) < 0);
        const bDepth = 10 + m.y * 0.01 + 0.5;
        m.setDepth(bDepth);
        m.hitSquash = (m.hitSquash || 0) * Math.exp(-12 * dt);
        const bossBreath = Math.sin(time * 0.004 + m.phase) * 0.025;
        if (m.baseScaleX && m.baseScaleY) {
          const hs = m.hitSquash || 0;
          m.setScale(m.baseScaleX * (1 + hs - bossBreath * 0.5), m.baseScaleY * (1 - hs * 0.8 + bossBreath));
        }
        if (m.shadow) m.shadow.setPosition(m.x, m.y + m.monDisplay * 0.34).setDepth(bDepth - 0.1);
        if (m.skullAura?.active) m.skullAura.setPosition(m.x, m.y + m.monDisplay * 0.14).setDepth(bDepth - 0.08);
        return;
      }

      // 64px TypedArray BFS Flow-Field vector (bypassed for flying enemies)
      const flow = spec.flying
        ? { x: Math.cos(angToPlayer), y: Math.sin(angToPlayer) }
        : this.flowField.getVector(m.x, m.y, px, py);
      let dirX = flow.x;
      let dirY = flow.y;

      let spd = spec.speed * speedMult * (m.auraSpeedBuff || 1) * (m.isElite ? 1.15 : 1) * (m.enraged ? 1.3 : 1) * (spec.isBoss ? (this.run.bossSlowFactor || 1) : 1);
      if ((m.saisinTimer || 0) > 0) spd *= 0.6;
      if (spec.fromPond && this._isInPond(m.x, m.y)) spd *= 1.28;

      const ai = spec.ai;
      if (ai === AI_BEHAVIORS.FLANK_ZIGZAG || spec.id === 'lotus_crawler' || spec.id === 'phi_ta_khon' || spec.id === 'kuman_cyber') {
        const amp = spec.id === 'kuman_cyber' ? 0.68 : spec.id === 'phi_ta_khon' ? 0.58 : 0.34;
        const flank = Math.sin(m.phase + time * (spec.id === 'lotus_crawler' ? 0.002 : 0.005)) * amp;
        dirX += -flow.y * flank;
        dirY += flow.x * flank;
      } else if ((ai === AI_BEHAVIORS.RANGED_KITE || ai === AI_BEHAVIORS.SIGNAL_JAMMER) && dist < (spec.preferredRange || 240) * 0.72) {
        dirX = -Math.cos(angToPlayer);
        dirY = -Math.sin(angToPlayer);
      }

      // Stealth Ambusher (Neural Phi-Am): revealed in flashlight, slows player on close pulse
      if (ai === AI_BEHAVIORS.STEALTH_AMBUSH) {
        const inCone = this._isInFlashlightCone(m.x, m.y);
        m.setAlpha(inCone ? 1.0 : (spec.stealthAlpha || 0.14));
        if (m.shadow) m.shadow.setAlpha(inCone ? 0.42 : 0.08);
        if (dist <= 78 && this.run.player.dashTimer <= 0) {
          this.playerSlowTimer = Math.max(this.playerSlowTimer, spec.slowPulseSec || 1.4);
        }
      }

      // Support Buffer & Mini-Boss Conductor Auras
      if (ai === AI_BEHAVIORS.BUFFER_AURA) {
        this.telegraphGfx.lineStyle(2, 0x4ade80, 0.25);
        this.telegraphGfx.strokeCircle(m.x, m.y, spec.auraRadius || 210);
      } else if (ai === AI_BEHAVIORS.MINI_BOSS_CONDUCTOR) {
        this.telegraphGfx.lineStyle(3, 0x38bdf8, 0.42);
        this.telegraphGfx.strokeCircle(m.x, m.y, spec.auraRadius || 340);
        m.auraPulseCd -= dt;
        if (m.auraPulseCd <= 0) {
          m.auraPulseCd = spec.pulseIntervalSec || 4.5;
          this.vfx.spawnLightningChain(m.x, m.y - 90, m.x, m.y, 0x38bdf8, true);
          this.vfx.spawnExplosion(m.x, m.y, 175, 0x38bdf8, { shockwave: true });
          this._hitPlayerIfInCircle(m.x, m.y, 175, 22 * this.run.diffSpec.dmgMult, { knockback: 220 });
        }
      }

      // Signal Jammer: scrambles minimap & slows reload inside radius
      if (ai === AI_BEHAVIORS.SIGNAL_JAMMER && dist <= (spec.jamRadius || 290)) {
        this.isSignalJammed = true;
      }

      // Hopper Leap (Mecha Kong-Koi)
      if (ai === AI_BEHAVIORS.HOPPER_LEAP) {
        m.hopCd -= dt;
        if (m.hopCd <= 0 && dist < 440) {
          m.hopCd = spec.leapIntervalSec || 2.1;
          const hopAng = angToPlayer + (Math.random() < 0.5 ? 0.55 : -0.55);
          m.knockX = Math.cos(hopAng) * 460;
          m.knockY = Math.sin(hopAng) * 460;
          this.vfx.spawnEnemyImpactBurst(m.x, m.y, 0xfacc15, spec.leapShockRadius || 76);
          this._hitPlayerIfInCircle(m.x, m.y, spec.leapShockRadius || 68, 12 * this.run.diffSpec.dmgMult);
        }
      }

      // Kamikaze Rush (Rogue Black Kuman)
      if (ai === AI_BEHAVIORS.KAMIKAZE_RUSH && dist <= (spec.detonateRadius || 105) * 0.85) {
        this.vfx.spawnEnemyImpactBurst(m.x, m.y, 0x22c55e, 140);
        this.vfx.spawnExplosion(m.x, m.y, 185, 0x22c55e, { shockwave: true, lotus: true });
        this._hitPlayerIfInCircle(m.x, m.y, spec.detonateRadius || 105, spec.damage * this.run.diffSpec.dmgMult, { knockback: 220 });
        this._killMonster(m);
        return;
      }

      // Lane Charger (Rider Reaper) & Wall Pouncer (Blood Pong Khang)
      if (ai === AI_BEHAVIORS.LANE_CHARGE || ai === AI_BEHAVIORS.WALL_POUNCE) {
        m.dashCd -= dt;
        if (ai === AI_BEHAVIORS.LANE_CHARGE && Math.hypot(m.knockX, m.knockY) > 220) {
          m.oilDropCd -= dt;
          if (m.oilDropCd <= 0) {
            m.oilDropCd = spec.trailOilIntervalSec || 0.14;
            const osp = this.add.image(m.x, m.y, 'oil_spill').setDepth(2.1).setDisplaySize(86, 62);
            this.oilZones.push({ x: m.x, y: m.y, r: 44, burning: 0, sprite: osp, burnCd: 0 });
          }
        }
        if (m.telegraph) {
          m.telegraph.timer -= dt;
          const tLen = ai === AI_BEHAVIORS.LANE_CHARGE ? 460 : 280;
          const parryFlash = m.telegraph.timer <= 0.22;
          this.vfx.drawEpicTelegraphLane(this.telegraphGfx, m.x, m.y, m.telegraph.ang, tLen, ai === AI_BEHAVIORS.LANE_CHARGE ? 44 : 24, 0xff2a44, this.run.timeSec, parryFlash);
          if (m.telegraph.timer <= 0) {
            const pSpd = ai === AI_BEHAVIORS.LANE_CHARGE ? 720 : 580;
            this.vfx.spawnEnemyCastFlash(m.x, m.y, m.telegraph.ang, 0xf97316, true);
            m.knockX = Math.cos(m.telegraph.ang) * pSpd;
            m.knockY = Math.sin(m.telegraph.ang) * pSpd;
            m.telegraph = null;
          }
        } else if (m.dashCd <= 0 && dist < (spec.pounceRange || 380)) {
          m.dashCd = ai === AI_BEHAVIORS.LANE_CHARGE ? 3.2 : 2.6;
          m.telegraph = { timer: spec.chargeTelegraphSec || 0.65, ang: angToPlayer };
        }
      }

      // Krasue Telegraphed Laser Dash (Idea 1)
      if (spec.dashCooldown) {
        m.dashCd -= dt;
        if (m.telegraph) {
          m.telegraph.timer -= dt;
          this.vfx.drawEpicTelegraphLane(this.telegraphGfx, m.x, m.y, m.telegraph.ang, 340, 22, 0xf43f5e, this.run.timeSec, m.telegraph.timer <= 0.18);
          if (m.telegraph.timer <= 0) {
            this.vfx.spawnEnemyCastFlash(m.x, m.y, m.telegraph.ang, 0xf43f5e, false);
            m.knockX = Math.cos(m.telegraph.ang) * 520;
            m.knockY = Math.sin(m.telegraph.ang) * 520;
            m.telegraph = null;
          }
        } else if (m.dashCd <= 0 && dist < 340) {
          m.dashCd = spec.dashCooldown;
          m.telegraph = { timer: 0.42, ang: angToPlayer };
        }
      }

      // Idea 2: Boss Signature Patterns (Epic Multi-Layer Telegraphs!)
      if (spec.isBoss || spec.isMiniBoss) {
        if (m.barrierActive) {
          this.vfx.drawEpicTelegraphCircle(this.telegraphGfx, m.x, m.y, m.monRadius + 24, 0xfde047, this.run.timeSec, 0.72, false);
        }
        m.specialCd -= dt;
        if (m.telegraph) {
          m.telegraph.timer -= dt;
          const tTotal = m.telegraph.maxTimer || 1.0;
          const tProg = 1 - Math.max(0, m.telegraph.timer / tTotal);
          const parryFlash = m.telegraph.timer <= 0.25;
          if (m.telegraph.kind === 'lane_charge') {
            this.vfx.drawEpicTelegraphLane(this.telegraphGfx, m.x, m.y, m.telegraph.ang, 640, 68, 0xef4444, this.run.timeSec, parryFlash);
            if (m.telegraph.timer <= 0) {
              m.knockX = Math.cos(m.telegraph.ang) * 860;
              m.knockY = Math.sin(m.telegraph.ang) * 860;
              this.vfx.spawnEnemyCastFlash(m.x, m.y, m.telegraph.ang, 0xf97316, true);
              this.vfx.spawnGroundDecal(m.x, m.y, 120, 0x111827, 0.58);
              this._spawnExplosionVfx(m.x, m.y, 210, 0xf97316, true, false);
              if (m.phase2 && spec.id === 'possessed_vehicle') this._checkFirePoisonSynergy(m.x, m.y, 160);
              this.soundMgr.playSfx('explosion', 40, 0.8);
              m.telegraph = null;
            }
          } else if (m.telegraph.kind === 'aoe_circle') {
            this.vfx.drawEpicTelegraphCircle(this.telegraphGfx, m.telegraph.tx, m.telegraph.ty, m.telegraph.r || 130, m.telegraph.col || 0xfacc15, this.run.timeSec, tProg, parryFlash);
            if (m.telegraph.timer <= 0) {
              const rad = m.telegraph.r || 130;
              this.vfx.spawnEnemyImpactBurst(m.telegraph.tx, m.telegraph.ty, m.telegraph.col || 0xf43f5e, rad);
              this._spawnExplosionVfx(m.telegraph.tx, m.telegraph.ty, rad * 2.1, m.telegraph.col || 0x22c55e, true, m.telegraph.lotus);
              this.addTrauma(0.5);
              if (Phaser.Math.Distance.Between(px, py, m.telegraph.tx, m.telegraph.ty) < rad) this._damagePlayer(m.telegraph.dmg || 22);
              m.telegraph = null;
            }
          } else if (m.telegraph.kind === 'hex_beam') {
            this.vfx.drawEpicTelegraphLane(this.telegraphGfx, m.x, m.y, m.telegraph.ang, 780, 34, 0x38bdf8, this.run.timeSec, parryFlash);
            if (m.telegraph.timer <= 0) {
              const ex = m.x + Math.cos(m.telegraph.ang) * 780;
              const ey = m.y + Math.sin(m.telegraph.ang) * 780;
              this.vfx.spawnEnemyCastFlash(m.x, m.y, m.telegraph.ang, 0x38bdf8, true);
              this.vfx.spawnMoonlightBeam(m.x, m.y, ex, ey, m.telegraph.ang);
              if (this._segmentHitsCircle(m.x, m.y, ex, ey, px, py, 24)) {
                this._damagePlayer(28);
              }
              m.telegraph = null;
            }
          }
        } else if (m.specialCd <= 0) {
          m.specialCd = spec.id === 'blood_lotus_deity' ? (m.phase3 ? 1.9 : m.phase2 ? 2.4 : 3.6) : (m.enraged ? 2.5 : 3.8);
          if (spec.id === 'possessed_vehicle' || spec.id === 'cyber_phi_ta_khon') {
            m.telegraph = { kind: 'lane_charge', timer: spec.id === 'cyber_phi_ta_khon' ? 0.65 : 0.85, ang: angToPlayer };
          } else if (spec.id === 'mutated_naga') {
            m.telegraph = { kind: 'aoe_circle', timer: 0.78, maxTimer: 0.78, tx: px, ty: py, r: 130, col: 0x22c55e, dmg: 22 };
          } else if (spec.id === 'five_faced_pret') {
            m.telegraph = { kind: 'aoe_circle', timer: 0.95, maxTimer: 0.95, tx: px, ty: py, r: 165, col: 0xc084fc, dmg: 28, lotus: true };
          } else if (spec.id === 'twin_yaksha') {
            m.telegraph = { kind: 'aoe_circle', timer: 0.85, maxTimer: 0.85, tx: m.x, ty: m.y, r: 185, col: 0xf97316, dmg: 26 };
          } else if (spec.id === 'dr_mekha_mech') {
            m.telegraph = { kind: 'hex_beam', timer: 0.8, ang: angToPlayer };
          } else if (spec.id === 'abyssal_krasue') {
            for (let i = 0; i < 4; i++) {
              const sa = angToPlayer + (i - 1.5) * 0.45;
              this._spawnEnemyBullet(m.x, m.y, sa, 240, 20, 0x38bdf8, true, 3.4);
            }
          } else if (spec.id === 'blood_lotus_deity') {
            this._spawnExplosionVfx(m.x, m.y, 155, m.phase3 ? 0xfacc15 : 0xf43f5e, false, true);
            const count = m.phase3 ? 16 : m.phase2 ? 12 : 8;
            for (let i = 0; i < count; i++) {
              const sa = (i / count) * Math.PI * 2 + time * 0.002;
              this._spawnEnemyBullet(m.x, m.y, sa, 320, 22, m.phase3 ? 0xfacc15 : 0xf43f5e, false, 2.8);
            }
          }
        }
      }

      const stopForRange = spec.ranged && dist < 260 && !spec.isBoss && spec.id !== 'cyber_phiphong';
      const moveX = stopForRange ? 0 : dirX * spd;
      const moveY = stopForRange ? 0 : dirY * spd;
      m.setVelocity(moveX + m.knockX, moveY + m.knockY);
      m.setFlipX(Math.cos(angToPlayer) < 0);
      const targetMonLean = stopForRange ? 0 : Phaser.Math.Clamp(moveX * 0.022, -6.5, 6.5);
      m.smoothLean = Phaser.Math.Linear(m.smoothLean || 0, targetMonLean, 1 - Math.exp(-9 * dt));
      m.setAngle(m.smoothLean);
      m.hitSquash = (m.hitSquash || 0) * Math.exp(-13 * dt);
      const strideRate = spec.flying ? 0.0065 : 0.0115;
      const organicBob = stopForRange
        ? Math.sin(time * 0.0045 + m.phase) * 0.018
        : Math.sin(time * strideRate + m.phase) * 0.032;
      if (m.baseScaleX && m.baseScaleY) {
        const hs = m.hitSquash || 0;
        const sx = 1 + hs - organicBob * 0.65;
        const sy = 1 - hs * 0.78 + organicBob;
        m.setScale(m.baseScaleX * sx, m.baseScaleY * sy);
      }
      if (m.anims) m.anims.timeScale = stopForRange ? 0.72 : Phaser.Math.Clamp(spd / 120, 0.8, 1.35);

      const mDepth = 10 + m.y * 0.01 + (spec.isBoss ? 0.5 : 0);
      m.setDepth(mDepth);
      if (m.shadow && !m.isDecoy) m.shadow.setPosition(m.x, m.y + m.monDisplay * 0.34).setDepth(mDepth - 0.1);
      if (m.skullAura?.active) m.skullAura.setPosition(m.x, m.y + m.monDisplay * 0.14).setDepth(mDepth - 0.08);
      if (m.eliteRing) { m.eliteRing.setPosition(m.x, m.y).setDepth(mDepth - 0.05); m.eliteRing.angle += dt * 95; }

      if (spec.ranged && dist < 680) {
        m.shootCd -= dt;
        if (m.shootCd <= 0) {
          m.shootCd = (spec.shootCooldown || 2.3) * (m.phase2 ? 0.72 : 1);
          if (this.anims.exists(`${spec.id}_attack`)) {
            m.play(`${spec.id}_attack`);
            m.once('animationcomplete', () => m.active && this.anims.exists(`${spec.id}_walk`) && m.play(`${spec.id}_walk`));
          }
          if (spec.spriteKey === 'yak_guardian') {
            this._spawnExplosionVfx(m.x, m.y, 150, 0xef4444, false, false);
          }
          if (spec.ai === AI_BEHAVIORS.RING_DANCER) {
            const petals = spec.ringPetals || 6;
            for (let i = 0; i < petals; i++) {
              const shotAng = time * 0.002 + (i * Math.PI * 2) / petals;
              this._spawnEnemyBullet(m.x, m.y, shotAng, 250, spec.damage * this.run.diffSpec.dmgMult, spec.projColor || 0xf472b6, false, 3.0);
            }
          } else {
            const count = spec.isBoss ? 5 : spec.isHeavy ? 3 : 1;
            for (let i = 0; i < count; i++) {
              const half = Math.floor(count / 2);
              const shotAng = angToPlayer + (count > 1 ? (i - half) * 0.22 : 0);
              this._spawnEnemyBullet(m.x, m.y, shotAng, spec.isBoss ? 380 : 300, spec.damage * this.run.diffSpec.dmgMult, spec.projColor || 0xf43f5e, false, 2.6);
            }
          }
        }
      }
    });
  }

  _onMonsterTouchPlayer(mon) {
    if (!mon.active) return;
    if (this.run.player.dashTimer > 0) {
      this._triggerPerfectDashReward();
      return;
    }
    const dealtDmg = mon.monSpec.damage * this.run.diffSpec.dmgMult;
    this._damagePlayer(dealtDmg);
    if (mon.monSpec.lifestealPct) {
      mon.hp = Math.min(mon.maxHp, mon.hp + Math.round(dealtDmg * mon.monSpec.lifestealPct * 2));
    }
  }

  _onEnemyBulletHitPlayer(b) {
    if (!b.active) return;
    if (this.run.player.dashTimer > 0) {
      this._releaseEnemyBullet(b);
      this._triggerPerfectDashReward();
      return;
    }
    const dmg = b.dmg || 10;
    this._releaseEnemyBullet(b);
    this._damagePlayer(dmg);
  }

  _damagePlayer(rawDmg) {
    const p = this.run.player;
    if (p.invulnTimer > 0 || this.run.mode !== 'PLAYING') return;
    p.invulnTimer = 0.55;

    let remaining = Math.max(1, Math.round(rawDmg));
    if (p.armor > 0) {
      const absorbed = Math.min(p.armor, Math.ceil(remaining * 0.65));
      p.armor -= absorbed; remaining -= absorbed;
      this.soundMgr.playSfx(p.armor <= 0 ? 'broke_armor' : 'armor_hit1', 80, 0.7);
    }

    p.hp = Math.max(0, p.hp - remaining);
    this.heroSquashX = 0.82;
    this.heroSquashY = 1.20;
    this.missions?.onPlayerHit();
    this.addTrauma(0.4);
    this.vfx.triggerShockwave(this.player.x, this.player.y, 0.35, 0.42, 0.25, 0.45, 0.35);
    if (!this.run.reduceFlash) this.cameras.main.flash(110, 180, 20, 30, false);

    if (p.hp <= 0) {
      if (p.lives > 1) {
        p.lives -= 1; p.hp = p.maxHp; p.invulnTimer = 1.6;
        this.soundMgr.playSfx('temple_bell', 100, 0.9);
        this._spawnExplosionVfx(this.player.x, this.player.y, 260, 0xfacc15, false);
        this._damageMonstersInRadius(this.player.x, this.player.y, 260, 180);
        this.callbacks.onBanner?.('เหรียญหลวงปู่คุ้มภัย! ชุบชีวิตอัตโนมัติ', '#facc15');
      } else {
        this.soundMgr.playSfx('male_death', 100, 1.0);
        this.run.mode = 'GAMEOVER';
        this.callbacks.onGameEnd?.('GAMEOVER');
      }
    }
  }

  _checkStageComplete() {
    if (this.stageClearTriggered) return;
    if (this.run.gameType === 'SURVIVE') return;
    const stage = this.stage;
    const done = this.run.gameType === 'BOSS_RUSH'
      ? this.run.bossKilled
      : (stage.bossKind ? this.run.bossKilled : this.run.stageKills >= stage.targetKills);
    if (!done) return;

    this.stageClearTriggered = true;
    this.run.markStageCleared?.(this.stage.id);
    this.time.delayedCall(900, () => {
      if (this.run.stageIndex >= STAGES.length - 1) {
        this.run.mode = 'VICTORY';
        this.callbacks.onGameEnd?.('VICTORY');
      } else {
        this.callbacks.onStageClear?.();
      }
    });
  }

  _renderDarkness(time) {
    if (!this.darkRT) return;
    const cam = this.cameras.main;
    const stage = this.stage;
    const heatDark = this.run.bloodMoonHeat ? 0.14 : 0;
    const baseDark = this.bossDarknessOverride != null ? this.bossDarknessOverride : stage.darknessAlpha;
    const clampedAlpha = Phaser.Math.Clamp(baseDark * ((Number(TUNING['vfx.darknessAlpha']) || 0.72) / 0.72) + heatDark, 0.08, 0.94);

    this.darkRT.clear();
    this.darkRT.fill(stage.ambientTint, clampedAlpha);

    const px = this.player.x - cam.scrollX;
    const py = this.player.y - cam.scrollY;
    this.radialStamp.setPosition(px, py).setScale(1.18);
    this.darkRT.erase(this.radialStamp);

    if (this.run.player.flashlightOn) {
      this.coneStamp.setPosition(px, py).setRotation(this.aimAngle).setScale(1.15, 1.05);
      this.darkRT.erase(this.coneStamp);
    }

    if (this.powerRune?.active) {
      const rx = this.powerRune.x - cam.scrollX, ry = this.powerRune.y - cam.scrollY;
      this.radialStamp.setPosition(rx, ry).setScale(1.1 + Math.sin(time * 0.008) * 0.14);
      this.darkRT.erase(this.radialStamp);
    }

    this.portals.children.each((pt) => {
      if (!pt.active) return;
      const sx = pt.x - cam.scrollX, sy = pt.y - cam.scrollY;
      if (sx < -200 || sx > cam.width + 200 || sy < -200 || sy > cam.height + 200) return;
      this.radialStamp.setPosition(sx, sy).setScale(0.92 + Math.sin(time * 0.005) * 0.08);
      this.darkRT.erase(this.radialStamp);
    });

    for (const sg of this.signGlows) {
      const sx = sg.x - cam.scrollX, sy = sg.y - cam.scrollY;
      if (sx < -220 || sx > cam.width + 220 || sy < -220 || sy > cam.height + 220) continue;
      this.radialStamp.setPosition(sx, sy).setScale(0.85);
      this.darkRT.erase(this.radialStamp);
    }

    for (const tl of this.torchLights || []) {
      const flicker = 0.85 + Math.sin(time * 0.015 + tl.x) * 0.1;
      tl.orb.setAlpha(0.6 + Math.sin(time * 0.02 + tl.y) * 0.18);
      const sx = tl.x - cam.scrollX, sy = tl.y - cam.scrollY;
      if (sx < -240 || sx > cam.width + 240 || sy < -240 || sy > cam.height + 240) continue;
      this.radialStamp.setPosition(sx, sy).setScale(0.95 * flicker);
      this.darkRT.erase(this.radialStamp);
    }

    for (let i = this.lightPulses.length - 1; i >= 0; i--) {
      const lp = this.lightPulses[i];
      lp.life -= 0.016;
      this.radialStamp.setPosition(lp.x - cam.scrollX, lp.y - cam.scrollY).setScale((lp.r / 128) * Math.max(0, lp.life / lp.maxLife));
      this.darkRT.erase(this.radialStamp);
      if (lp.life <= 0) this.lightPulses.splice(i, 1);
    }
  }

  _renderMinimapAndArrows(time) {
    if (!this.minimapGfx || !this.arrowGfx) return;
    const cam = this.cameras.main;
    this.minimapGfx.clear();
    this.arrowGfx.clear();

    // Hide minimap on narrow portrait screens so touch pads stay spacious
    if (cam.width >= 680) {
      const mw = 165, mh = 112;
      const mx = cam.width - mw - 14;
      const my = cam.height - mh - 74;
      const sx = mw / this.stage.width;
      const sy = mh / this.stage.height;

      this.minimapGfx.fillStyle(0x07090f, 0.82);
      this.minimapGfx.fillRoundedRect(mx, my, mw, mh, 8);
      const jamFlicker = this.isSignalJammed && Math.sin(time * 0.04) > 0;
      this.minimapGfx.lineStyle(1.5, jamFlicker ? 0x22d3ee : 0xeab308, jamFlicker ? 0.92 : 0.55);
      this.minimapGfx.strokeRoundedRect(mx, my, mw, mh, 8);
      if (jamFlicker) {
        this.minimapGfx.fillStyle(0x22d3ee, 0.16);
        this.minimapGfx.fillRect(mx + 4, my + ((time * 0.25) % (mh - 12)), mw - 8, 8);
      }

      // Obstacles
      this.minimapGfx.fillStyle(0x475569, 0.8);
      for (const w of this.stage.walls) {
        this.minimapGfx.fillRect(mx + (w.x - w.w / 2) * sx, my + (w.y - w.h / 2) * sy, Math.max(2, w.w * sx), Math.max(2, w.h * sy));
      }

      // Portals
      this.minimapGfx.fillStyle(0xf43f5e, 0.9);
      this.portals.children.each((pt) => {
        if (pt.active) this.minimapGfx.fillCircle(mx + pt.x * sx, my + pt.y * sy, 3.2);
      });

      // Shrine
      if (this.shrineObj && !this.shrineObj.used) {
        this.minimapGfx.fillStyle(0x38bdf8, 1);
        this.minimapGfx.fillCircle(mx + this.shrineObj.x * sx, my + this.shrineObj.y * sy, 3.5);
      }

      // Active Power Yantra Rune!
      if (this.powerRune?.active) {
        const rpx = mx + this.powerRune.x * sx, rpy = my + this.powerRune.y * sy;
        const rp = 4.6 + Math.sin(time * 0.012) * 1.1;
        this.minimapGfx.fillStyle(0xfde047, 1);
        this.minimapGfx.fillTriangle(rpx, rpy - rp, rpx - rp * 0.85, rpy, rpx + rp * 0.85, rpy);
        this.minimapGfx.fillTriangle(rpx, rpy + rp, rpx - rp * 0.85, rpy, rpx + rp * 0.85, rpy);
      }

      // Monsters / Elites / Boss
      this.monsters.children.each((m) => {
        if (!m.active) return;
        const col = m === this.bossRef ? 0xfacc15 : m.isElite ? 0xfb923c : 0xef4444;
        const r = m === this.bossRef ? 4.2 : m.isElite ? 2.6 : 1.6;
        this.minimapGfx.fillStyle(col, 0.95);
        this.minimapGfx.fillCircle(mx + m.x * sx, my + m.y * sy, r);
      });

      // Player
      this.minimapGfx.fillStyle(0xffffff, 1);
      this.minimapGfx.fillCircle(mx + this.player.x * sx, my + this.player.y * sy, 3.2);
    }

    // Off-Screen Indicator Arrows for Boss & Relic Drops!
    const targets = [];
    if (this.bossRef?.active) targets.push({ x: this.bossRef.x, y: this.bossRef.y, col: 0xf43f5e, sz: 11 });
    this.drops.children.each((d) => {
      if (d.active && d.dropKind === 'relic') targets.push({ x: d.x, y: d.y, col: 0xfacc15, sz: 8 });
    });

    for (const t of targets) {
      const scrX = t.x - cam.scrollX;
      const scrY = t.y - cam.scrollY;
      if (scrX >= 30 && scrX <= cam.width - 30 && scrY >= 30 && scrY <= cam.height - 30) continue;
      const ang = Phaser.Math.Angle.Between(cam.width / 2, cam.height / 2, scrX, scrY);
      const ax = Phaser.Math.Clamp(cam.width / 2 + Math.cos(ang) * (cam.width * 0.44), 28, cam.width - 28);
      const ay = Phaser.Math.Clamp(cam.height / 2 + Math.sin(ang) * (cam.height * 0.4), 76, cam.height - 86);
      const pulse = 1 + Math.sin(time * 0.01) * 0.2;
      this.arrowGfx.fillStyle(t.col, 0.92);
      this.arrowGfx.fillTriangle(
        ax + Math.cos(ang) * t.sz * pulse, ay + Math.sin(ang) * t.sz * pulse,
        ax + Math.cos(ang + 2.4) * t.sz * 0.7, ay + Math.sin(ang + 2.4) * t.sz * 0.7,
        ax + Math.cos(ang - 2.4) * t.sz * 0.7, ay + Math.sin(ang - 2.4) * t.sz * 0.7
      );
    }
  }
}
