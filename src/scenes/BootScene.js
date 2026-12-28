import { buildAllProceduralTextures } from '../render/stageArt.js';
import { buildAnimatedSpriteSheets } from '../render/spriteAnimator.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    const sprites = [
      'hero',
      'hero_naree',
      'hero_singha',
      'npc_monk',
      'lotus_crawler',
      'cyber_phiphong',
      'alien_krasue',
      'water_phiphrai',
      'phi_ta_khon',
      'pret_colossus',
      'kuman_cyber',
      'yak_guardian',
      'mutated_naga',
      'possessed_vehicle',
      'blood_lotus_deity'
    ];
    const proceduralSheetKeys = new Set(['hero_singha', 'kuman_cyber', 'yak_guardian']);
    for (const key of sprites) {
      this.load.image(key, `./assets/sprites/${key}.png`);
      if (!proceduralSheetKeys.has(key)) {
        this.load.aseprite(`sheet_${key}`, `./assets/sprites/aseprite/${key}.png`, `./assets/sprites/aseprite/${key}.json`);
      }
    }
    this._charKeys = sprites;

    // Real ASF-generated seamless 512x512 stage floors (Stages 1-3)
    this.load.image('floor_storm_temple', './assets/stages/floor_storm_temple.png');
    this.load.image('floor_neon_alley', './assets/stages/floor_neon_alley.png');
    this.load.image('floor_blood_swamp', './assets/stages/floor_blood_swamp.png');

    // Real ASF-extracted high-detail dark-anime Thai environment landmarks
    const stageProps = [
      'pillar_thai',
      'shrine_cursed',
      'tree_cursed',
      'bridge_wood',
      'pond_cursed',
      'portal_seal'
    ];
    for (const key of stageProps) {
      this.load.image(key, `./assets/stages/props/${key}.png`);
    }

    const vfx = [
      'slash_01', 'slash_02', 'slash_03',
      'spark_05', 'spark_06', 'spark_07',
      'magic_01', 'magic_04', 'magic_05',
      'fire_01', 'flame_02', 'flame_04',
      'scorch_02', 'smoke_04', 'smoke_07',
      'twirl_01', 'twirl_02',
      'trace_01', 'trace_05',
      'muzzle_02', 'flare_01',
      'star_06', 'star_08',
      'circle_02', 'circle_05',
      'light_02'
    ];
    for (const key of vfx) {
      this.load.image(`vfx_${key}`, `./assets/vfx/${key}.png`);
    }
  }

  create() {
    for (const key of this._charKeys || []) {
      if (this.textures.exists(`sheet_${key}`)) {
        const created = this.anims.createFromAseprite(`sheet_${key}`);
        for (const anim of created) {
          if (anim.key.endsWith('_attack') || anim.key.endsWith('_hurt')) {
            anim.repeat = 0;
          }
        }
      }
    }
    buildAllProceduralTextures(this);
    buildAnimatedSpriteSheets(this);
    this.scene.launch('MenuBgScene');
    this.registry.get('onBootComplete')?.();
  }
}

export class MenuBgScene extends Phaser.Scene {
  constructor() {
    super('MenuBgScene');
  }

  _layoutStage(width, height) {
    const isWide = width >= 760;
    const cx = isWide ? width * 0.68 : width * 0.5;
    const cy = isWide ? height * 0.5 : height * 0.25;
    const scaleFactor = isWide ? Math.min(1.15, height / 680) : Math.min(0.68, width / 520);

    this.floor.setPosition(width / 2, height / 2).setSize(width, height);
    this.mandala.setPosition(cx, cy).setDisplaySize(580 * scaleFactor, 580 * scaleFactor);
    this.mandalaInner.setPosition(cx, cy).setDisplaySize(390 * scaleFactor, 390 * scaleFactor);
    if (this.eclipseHalo) {
      this.eclipseHalo.setPosition(cx, cy - 42 * scaleFactor).setDisplaySize(430 * scaleFactor, 430 * scaleFactor);
    }

    if (this.deityShadow) {
      this.deityShadow.setPosition(cx, cy - 42 * scaleFactor).setDisplaySize(330 * scaleFactor, 330 * scaleFactor);
    }
    if (this.heroShowcase) {
      this.heroShowcase.setPosition(cx - 122 * scaleFactor, cy + 72 * scaleFactor).setDisplaySize(148 * scaleFactor, 148 * scaleFactor);
    }
    if (this.nareeShowcase) {
      this.nareeShowcase.setPosition(cx + 122 * scaleFactor, cy + 76 * scaleFactor).setDisplaySize(148 * scaleFactor, 148 * scaleFactor);
    }
    if (this.monkShowcase) {
      this.monkShowcase.setPosition(cx - 42 * scaleFactor, cy + 92 * scaleFactor).setDisplaySize(142 * scaleFactor, 142 * scaleFactor);
    }
    if (this.singhaShowcase) {
      this.singhaShowcase.setPosition(cx + 44 * scaleFactor, cy + 94 * scaleFactor).setDisplaySize(152 * scaleFactor, 152 * scaleFactor);
    }
  }

  create() {
    const { width, height } = this.cameras.main;
    this.floor = this.add.tileSprite(width / 2, height / 2, width, height, 'floor_blood_sanctum')
      .setTileScale(0.9, 0.9).setAlpha(0.84);

    this.mandala = this.add.image(width * 0.68, height * 0.5, 'yantra_mandala_crisp')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xe11d48)
      .setAlpha(0.62);
    this.mandalaInner = this.add.image(width * 0.68, height * 0.5, 'guardian_giant')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xfacc15)
      .setAlpha(0.38);
    this.eclipseHalo = this.add.circle(width * 0.68, height * 0.44, 150, 0xf43f5e, 0)
      .setStrokeStyle(3.5, 0xf43f5e, 0.52);
    this.tweens.add({ targets: this.eclipseHalo, alpha: 0.9, scale: 1.08, duration: 2100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // Featured Occult Showcase Trio (Looming Blood Lotus Deity + Dual Exorcists)
    const deityKey = this.textures.exists('sheet_blood_lotus_deity') ? 'sheet_blood_lotus_deity' : 'blood_lotus_deity';
    this.deityShadow = this.add.sprite(width * 0.68, height * 0.44, deityKey).setAlpha(0.42).setTint(0xfda4af);
    if (this.anims.exists('blood_lotus_deity_idle')) this.deityShadow.play('blood_lotus_deity_idle');

    const heroKey = this.textures.exists('sheet_hero') ? 'sheet_hero' : 'hero';
    this.heroShowcase = this.add.sprite(width * 0.62, height * 0.58, heroKey);
    if (this.anims.exists('hero_idle')) this.heroShowcase.play('hero_idle');

    const nareeKey = this.textures.exists('sheet_hero_naree') ? 'sheet_hero_naree' : 'hero_naree';
    this.nareeShowcase = this.add.sprite(width * 0.74, height * 0.58, nareeKey).setFlipX(true);
    if (this.anims.exists('hero_naree_idle')) this.nareeShowcase.play('hero_naree_idle');

    const monkKey = this.textures.exists('sheet_npc_monk') ? 'sheet_npc_monk' : 'npc_monk';
    this.monkShowcase = this.add.sprite(width * 0.65, height * 0.62, monkKey);
    if (this.anims.exists('npc_monk_idle')) this.monkShowcase.play('npc_monk_idle');

    const singhaKey = this.textures.exists('sheet_hero_singha') ? 'sheet_hero_singha' : 'hero_singha';
    this.singhaShowcase = this.add.sprite(width * 0.71, height * 0.62, singhaKey).setFlipX(true);
    if (this.anims.exists('hero_singha_idle')) this.singhaShowcase.play('hero_singha_idle');

    this.embers = this.add.particles(0, 0, 'lotus_petal', {
      x: { min: 0, max: width },
      y: height + 20,
      speedX: { min: -42, max: 42 },
      speedY: { min: -145, max: -65 },
      rotate: { min: 0, max: 360 },
      scale: { start: 0.92, end: 0.22 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 4400,
      frequency: 120
    });

    this.sparks = this.add.particles(0, 0, 'vfx_spark_05', {
      x: { min: width * 0.35, max: width },
      y: height + 10,
      speedX: { min: -25, max: 25 },
      speedY: { min: -120, max: -50 },
      scale: { start: 0.08, end: 0.01 },
      alpha: { start: 0.7, end: 0 },
      tint: [0xfacc15, 0xf43f5e],
      blendMode: 'ADD',
      lifespan: 3600,
      frequency: 160
    });

    this._layoutStage(width, height);

    this.scale.on('resize', (sz) => {
      if (!this.scene.isActive()) return;
      this._layoutStage(sz.width, sz.height);
    });
  }

  update(_, deltaMs) {
    const dt = deltaMs / 1000;
    this.mandala.angle += dt * 12;
    this.mandalaInner.angle -= dt * 20;
  }
}
