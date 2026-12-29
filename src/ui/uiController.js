import { BESTIARY_ENTRIES, GEAR_ITEMS, IMPLANT_ITEMS } from '../data/thaiContent.js';
import { HERO_MAP, getHeroById } from '../data/heroes.js';
import { WEAPONS, buildWeaponIconUri } from '../data/weapons.js';
import { ROGUELITE_PERKS, SHRINE_OFFERS, TALISMAN_META, MAX_EQUIPPED_TALISMANS } from '../data/perksAndTalismans.js';
import { STAGES } from '../data/stages.js';
import {
  LORE_FRAGMENTS,
  PORTRAIT_SPRITE_MAP,
  getChapterDialogue,
  getBossPhaseLines,
  evaluateEndingUnlocks,
  resolveEnding,
  hydrateLines,
} from '../data/storyScript.js';
import { DialogueUI } from './uiDialogue.js';

export class UIController {
  constructor(run, sound, sceneControl) {
    this.run = run;
    this.sound = sound;
    this.sceneControl = sceneControl;

    this.pendingGameType = 'CAMPAIGN';
    this.selectedDiff = 'normal';
    this.selectedStage = 0;
    this.selectedHero = 'hero';
    this.shopTab = 'weapons';
    this.metaTab = 'talismans';
    this.shopReturnTo = 'briefing';
    this.toastTimer = null;
    this.storyQueue = [];
    this.storyDoneCb = null;

    this.el = {
      loadingScreen: document.getElementById('loading-screen'),
      loadingBar: document.getElementById('loading-bar'),
      mainMenu: document.getElementById('main-menu'),
      btnContinue: document.getElementById('btn-continue'),
      menuMerit: document.getElementById('menu-merit'),
      menuBestScore: document.getElementById('menu-best-score'),
      setupModal: document.getElementById('setup-modal'),
      setupTitle: document.getElementById('setup-title'),
      stageSelectGroup: document.getElementById('stage-select-group'),
      metaModal: document.getElementById('meta-modal'),
      metaMeritVal: document.getElementById('meta-merit-val'),
      metaItems: document.getElementById('meta-items'),
      perkModal: document.getElementById('perk-modal'),
      perkGrid: document.getElementById('perk-grid'),
      shrineModal: document.getElementById('shrine-modal'),
      shrineGrid: document.getElementById('shrine-grid'),
      storyModal: document.getElementById('story-modal'),
      storyPortrait: document.getElementById('story-portrait'),
      storySpeaker: document.getElementById('story-speaker'),
      storyText: document.getElementById('story-text'),
      storyChoices: document.getElementById('story-choices'),
      btnStoryNext: document.getElementById('btn-story-next'),
      btnStorySkip: document.getElementById('btn-story-skip'),
      briefingModal: document.getElementById('briefing-modal'),
      briefTag: document.getElementById('brief-tag'),
      briefTitle: document.getElementById('brief-title'),
      briefDesc: document.getElementById('brief-desc'),
      briefTip: document.getElementById('brief-tip'),
      shopModal: document.getElementById('shop-modal'),
      shopMoneyVal: document.getElementById('shop-money-val'),
      shopItems: document.getElementById('shop-items'),
      optionsModal: document.getElementById('options-modal'),
      helpModal: document.getElementById('help-modal'),
      scoresModal: document.getElementById('scores-modal'),
      scoresList: document.getElementById('scores-list'),
      pauseModal: document.getElementById('pause-modal'),
      resultModal: document.getElementById('result-modal'),
      resultBadge: document.getElementById('result-badge'),
      resultTitle: document.getElementById('result-title'),
      resultSub: document.getElementById('result-sub'),
      resScore: document.getElementById('res-score'),
      resKills: document.getElementById('res-kills'),
      resMoney: document.getElementById('res-money'),
      btnResCard: document.getElementById('btn-res-card'),
      btnResNext: document.getElementById('btn-res-next'),
      hud: document.getElementById('hud'),
      hudHpText: document.getElementById('hud-hp-text'),
      hudHpBar: document.getElementById('hud-hp-bar'),
      hudArmorText: document.getElementById('hud-armor-text'),
      hudArmorBar: document.getElementById('hud-armor-bar'),
      hudLives: document.getElementById('hud-lives'),
      hudDynamite: document.getElementById('hud-dynamite'),
      hudDash: document.getElementById('hud-dash'),
      hudGuardian: document.getElementById('hud-guardian'),
      hudDrone: document.getElementById('hud-drone'),
      hudMissionName: document.getElementById('hud-mission-name'),
      hudObjective: document.getElementById('hud-objective'),
      hudCombo: document.getElementById('hud-combo'),
      hudBossWrap: document.getElementById('hud-boss-wrap'),
      hudBossName: document.getElementById('hud-boss-name'),
      hudBossBar: document.getElementById('hud-boss-bar'),
      hudScore: document.getElementById('hud-score'),
      hudMoney: document.getElementById('hud-money'),
      hudMissions: document.getElementById('hud-missions'),
      hudToast: document.getElementById('hud-toast'),
      animeCutin: document.getElementById('anime-cutin'),
      cutinImg: document.getElementById('cutin-img'),
      cutinTitle: document.getElementById('cutin-title'),
      cutinSub: document.getElementById('cutin-sub'),
      hudWeaponStrip: document.getElementById('hud-weapon-strip'),
      touchControls: document.getElementById('touch-controls')
    };

    this._bindEvents();
    this._buildWeaponStrip();
    this.dialogueUi = new DialogueUI({
      typeSpeedMs: 18,
      onDialogueSfx: (ev) => {
        if (ev === 'line_change' || ev === 'choice') this.sound.playSfx('mouse_click', 45, 0.65);
        else if (ev === 'skip') this.sound.playSfx('mouse_click', 40, 0.55);
      },
      onChoiceSelect: (ch) => {
        this.run.applyStoryEffect(ch.effect);
        this.sound.playSfx('weapon_pickup', 40, 0.85);
      }
    });
  }

  finishLoading() {
    this.el.loadingBar.style.width = '100%';
    this.el.loadingScreen.classList.add('hidden');
    this._portraitCache = Object.values(PORTRAIT_SPRITE_MAP).map((k) => {
      const im = new Image();
      im.src = `./assets/sprites/${k}.png`;
      im.decode?.().catch(() => {});
      return im;
    });
    this.showMainMenu();
  }

  hideAllModals() {
    [
      this.el.mainMenu,
      this.el.setupModal,
      this.el.metaModal,
      this.el.perkModal,
      this.el.shrineModal,
      this.el.storyModal,
      this.el.briefingModal,
      this.el.shopModal,
      this.el.optionsModal,
      this.el.helpModal,
      this.el.scoresModal,
      this.el.pauseModal,
      this.el.resultModal
    ].forEach((m) => m.classList.add('hidden'));
    this.dialogueUi?.closeDialogue(false);
    this.dialogueUi?.closeModal();
  }

  showMainMenu() {
    this.run.mode = 'MENU';
    this.hideAllModals();
    this.el.hud.classList.add('hidden');
    this.el.menuMerit.textContent = String(this.run.meta.merit || 0);
    const topScore = this.run.loadScores()[0]?.score || 0;
    if (this.el.menuBestScore) this.el.menuBestScore.textContent = topScore.toLocaleString();
    const saved = this.run.loadSavedRun();
    if (saved) {
      this.el.btnContinue.classList.remove('hidden');
      this.el.btnContinue.textContent = `เล่นต่อภารกิจเดิม (ด่าน ${saved.stageIndex + 1} • ${(saved.score || 0).toLocaleString()} คะแนน)`;
    } else {
      this.el.btnContinue.classList.add('hidden');
    }
    this.el.mainMenu.classList.remove('hidden');
    this.sound.playMusic('menu');
  }

  showSetup(gameType) {
    this.pendingGameType = gameType;
    this.hideAllModals();
    this.el.setupTitle.textContent =
      gameType === 'CAMPAIGN' ? 'ภารกิจเนื้อเรื่อง Comic (12 ด่าน • 4 องก์)'
        : gameType === 'BOSS_RUSH' ? 'โหมด Boss Rush (ปราบบอสทั้ง 12 สมรภูมิ)'
          : 'โหมดเอาชีวิตรอด (Survive)';
    this.el.stageSelectGroup.classList.toggle('hidden', gameType !== 'CAMPAIGN');
    this.el.setupModal.classList.remove('hidden');
  }

  showMeta() {
    this.hideAllModals();
    this.el.metaModal.classList.remove('hidden');
    this._renderMeta();
  }

  showPerkDraft() {
    if (this.run.mode !== 'PLAYING') return;
    this.run.mode = 'DRAFT';
    this.hideAllModals();
    const pool = [...ROGUELITE_PERKS].sort(() => Math.random() - 0.5).slice(0, 3);
    this.el.perkGrid.innerHTML = '';
    pool.forEach((pk) => {
      const btn = document.createElement('button');
      btn.className = 'draft-card';
      btn.innerHTML = `<div class="draft-title">${pk.name}</div><div class="draft-desc">${pk.desc}</div><div class="draft-cta">เลือกวิชานี้</div>`;
      btn.addEventListener('click', () => {
        this.run.addPerk(pk.id);
        this.sound.playSfx('weapon_pickup', 40, 0.9);
        this.resumeGame();
        this.showBanner(`ปลุกพลัง: ${pk.name}!`, '#38bdf8');
      });
      this.el.perkGrid.appendChild(btn);
    });
    this.el.perkModal.classList.remove('hidden');
  }

  showShrineModal() {
    if (this.run.mode !== 'PLAYING') return;
    this.run.mode = 'SHRINE';
    this.hideAllModals();
    this.el.shrineGrid.innerHTML = '';
    SHRINE_OFFERS.forEach((of) => {
      const btn = document.createElement('button');
      btn.className = 'draft-card shrine-card';
      btn.innerHTML = `<div class="draft-tag">${of.tag}</div><div class="draft-title">${of.name}</div><div class="draft-desc">${of.desc}</div><div class="draft-cta">ทำพันธสัญญา</div>`;
      btn.addEventListener('click', () => {
        this.run.applyShrineOffer(of.id);
        this.sound.playSfx('temple_bell', 40, 0.95);
        this.resumeGame();
        this.showBanner(`รับคำสาป: ${of.name}!`, '#f43f5e');
      });
      this.el.shrineGrid.appendChild(btn);
    });
    this.el.shrineModal.classList.remove('hidden');
  }

  showBriefing() {
    const stage = this.run.currentStage;
    this.run.mode = 'BRIEFING';
    this.hideAllModals();
    this.el.hud.classList.add('hidden');
    this.el.briefTag.textContent = `ด่านที่ ${stage.id} / ${STAGES.length} • ${stage.subtitle}`;
    this.el.briefTitle.textContent = stage.name;
    this.el.briefDesc.textContent = stage.desc;
    this.el.briefTip.textContent = stage.tip;
    this.el.briefingModal.classList.remove('hidden');
  }

  showShop(returnTo = 'briefing') {
    this.shopReturnTo = returnTo;
    this.run.mode = 'SHOP';
    this.hideAllModals();
    this.el.shopModal.classList.remove('hidden');
    this._renderShop();
  }

  launchStage() {
    this.hideAllModals();
    this.el.hud.classList.remove('hidden');
    this.run.mode = 'PLAYING';
    this.el.hudBossWrap.classList.add('hidden');

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 760;
    this.el.touchControls.classList.toggle('hidden', !isTouch);

    this.sceneControl.startStage();
    this.run.saveProgress();
    this.showBanner(`เริ่มด่าน ${this.run.currentStage.id}: ${this.run.currentStage.name}`, '#facc15');
  }

  resumeGame() {
    this.hideAllModals();
    this.el.hud.classList.remove('hidden');
    this.run.mode = 'PLAYING';
  }

  showPause() {
    if (this.run.mode !== 'PLAYING') return;
    this.run.mode = 'PAUSED';
    this.hideAllModals();
    this.el.pauseModal.classList.remove('hidden');
  }

  showResult(outcome) {
    this.hideAllModals();
    this.el.hud.classList.add('hidden');
    this.run.saveScore(outcome);
    this.sound.playMusic('end');

    if (outcome === 'VICTORY') {
      this.run.clearSavedRun();
      const implantsTotal = Object.values(this.run.player.implants || {}).reduce((acc, v) => acc + (Number(v) || 0), 0);
      const endState = {
        heroId: this.run.heroId,
        loreScrolls: this.run.discoveredLore || [],
        shrinePactsAccepted: this.run.player.shrineCount || 0,
        clearedStages: this.run.clearedStages || [],
        dronesAndImplantsCount: (this.run.player.droneCount || 0) + implantsTotal,
        defeatedStage8: true,
        defeatedPhase3: Boolean(this.run.defeatedPhase3),
      };
      const endings = evaluateEndingUnlocks(endState);
      if (this.run.gameType === 'CAMPAIGN' && endings.length > 0 && !this._epiloguePicked) {
        this.run.mode = 'STORY';
        this.dialogueUi.showEndingModal(
          endings,
          (selectedId) => {
            const result = resolveEnding(selectedId, endState);
            if (!result.ok) {
              this.dialogueUi.showToast(result.reason);
              return;
            }
            if (result.unlocksGoldenMedallion) {
              this.run.meta.clears = Math.max(1, this.run.meta.clears || 0);
              this.run._saveMeta?.();
            }
            this._epiloguePicked = true;
            this.dialogueUi.showEndingCard(result.ending, result.lines, {
              unlocksGoldenMedallion: result.unlocksGoldenMedallion,
              onReplay: () => {
                this._epiloguePicked = false;
                this.run.startNewGame('CAMPAIGN', this.selectedDiff, 0, this.selectedHero);
                this.showBriefing();
              },
              onMenu: () => {
                this.sceneControl.stopStage();
                this.showMainMenu();
              }
            });
          },
          {
            subtitle: `คัมภีร์ ${this.run.discoveredLore.length}/8 • ศาลเจ้า ${this.run.player.shrineCount || 0} • โดรน/วิชา ${endState.dronesAndImplantsCount}`
          }
        );
        return;
      }
      this._epiloguePicked = false;
      this.el.resultBadge.textContent = 'ชัยชนะแห่งสยาม';
      this.el.resultTitle.textContent = this.run.gameType === 'BOSS_RUSH' ? 'พิชิต Boss Rush ครบ 12 สมรภูมิ!' : 'ปราบอสูรครบ 12 ด่าน!';
      this.el.resultSub.textContent = 'เทพบุตรบัวโลหิตและกองทัพอสูรถูกผนึกลงอย่างสมบูรณ์!';
      this.el.btnResNext.classList.add('hidden');
    } else if (outcome === 'STAGE_CLEAR') {
      this.run.saveProgress();
      this.el.resultBadge.textContent = `ผ่านด่านที่ ${this.run.stageIndex + 1}`;
      this.el.resultTitle.textContent = 'เคลียร์สมรภูมิสำเร็จ!';
      this.el.resultSub.textContent = 'เตรียมอาวุธและอัปเกรดวิชาอาคมก่อนบุกเข้าสู่ด่านต่อไป';
      this.el.btnResNext.classList.remove('hidden');
      this.el.btnResNext.textContent = 'ลุยด่านถัดไป';
    } else {
      this.el.resultBadge.textContent = 'ภารกิจล้มเหลว';
      this.el.resultTitle.textContent = 'ผู้กล้าสิ้นชีพในสมรภูมิ';
      this.el.resultSub.textContent = 'ความมืดเข้าครอบงำ... อย่าลืมนำแต้มบุญไปปลดล็อกเครื่องรางถาวร!';
      this.el.btnResNext.classList.remove('hidden');
      this.el.btnResNext.textContent = 'ลองใหม่ด่านนี้';
    }

    this.el.resScore.textContent = Math.floor(this.run.score).toLocaleString();
    this.el.resKills.textContent = String(this.run.kills);
    this.el.resMoney.textContent = `${this.run.player.money.toLocaleString()} ฿`;
    if (this.el.btnResCard) {
      this.el.btnResCard.onclick = () => this.exportComicRecapCard(outcome);
    }
    this.el.resultModal.classList.remove('hidden');
  }

  _getDailySeed() {
    const d = new Date();
    const raw = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `BL${(h >>> 0).toString(36).toUpperCase().slice(0, 4)}`;
  }

  exportComicRecapCard(outcome = 'STAGE_CLEAR') {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1000;
    const ctx = canvas.getContext('2d');

    // Dark-anime halftone comic newspaper background
    const bg = ctx.createLinearGradient(0, 0, 0, 1000);
    bg.addColorStop(0, '#13070e');
    bg.addColorStop(0.55, '#0b0d17');
    bg.addColorStop(1, '#1a0912');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 800, 1000);

    ctx.fillStyle = 'rgba(244,63,94,0.09)';
    for (let y = 18; y < 1000; y += 22) {
      for (let x = 18; x < 800; x += 22) {
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Thick comic border
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 14;
    ctx.strokeRect(20, 20, 760, 960);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 728, 928);

    // Header masthead
    ctx.fillStyle = '#facc15';
    ctx.fillRect(52, 52, 696, 98);
    ctx.fillStyle = '#09090b';
    ctx.font = 'bold 48px Kanit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ปทุมโลหิต: ล่าอสูรสยาม', 400, 108);
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`DAILY SEED: ${this._getDailySeed()}  •  ${outcome === 'VICTORY' ? 'VICTORY' : outcome === 'STAGE_CLEAR' ? 'STAGE CLEAR' : 'FALLEN EXORCIST'}`, 400, 138);

    // Stat cards
    const hero = getHeroById(this.run.heroId);
    const stage = this.run.currentStage || STAGES[0];
    const stats = [
      ['มือปราบ', hero?.name || 'ผู้กองสยาม'],
      ['สมรภูมิ', `ด่าน ${this.run.stageIndex + 1}: ${stage?.name || ''}`],
      ['คะแนนรวม', Math.floor(this.run.score).toLocaleString()],
      ['สังหารอสูร', String(this.run.kills)],
      ['เวลา', `${Math.floor(this.run.timeSec || 0)} วินาที`],
      ['คัมภีร์', `${(this.run.discoveredLore || []).length} / 8`]
    ];

    const finishDraw = (img) => {
      if (img) {
        const sc = Math.min(340 / img.width, 340 / img.height);
        const w = img.width * sc, h = img.height * sc;
        ctx.drawImage(img, 400 - w / 2, 180 + (340 - h) / 2, w, h);
      }
      ctx.textAlign = 'left';
      stats.forEach(([k, v], i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = 66 + col * 342;
        const by = 560 + row * 104;
        ctx.fillStyle = 'rgba(15,23,42,0.88)';
        ctx.fillRect(bx, by, 326, 84);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(bx, by, 326, 84);
        ctx.fillStyle = '#f43f5e';
        ctx.font = 'bold 18px Kanit, sans-serif';
        ctx.fillText(k, bx + 18, by + 30);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 26px Kanit, sans-serif';
        ctx.fillText(v.slice(0, 18), bx + 18, by + 64);
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 20px Kanit, sans-serif';
      ctx.fillText('BLOOD LOTUS: SIAM — GRAND ECLIPSE EDITION', 400, 922);

      const link = document.createElement('a');
      link.download = `blood-lotus-${this._getDailySeed()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      this.sound?.playSfx?.('ui_confirm', 40, 0.9);
      this.showBanner?.('📸 บันทึกการ์ดสรุป PNG แล้ว!', '#fde047');
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => finishDraw(img);
    img.onerror = () => finishDraw(null);
    img.src = `./assets/sprites/${hero?.spriteKey || 'hero'}.png`;
  }

  setBossHud(bossInfo) {
    if (!bossInfo) { this.el.hudBossWrap.classList.add('hidden'); return; }
    this.el.hudBossWrap.classList.remove('hidden');
    this.el.hudBossName.textContent = `BOSS: ${bossInfo.name}`;
    this.el.hudBossBar.style.width = `${Math.max(0, Math.min(100, (bossInfo.hp / bossInfo.maxHp) * 100))}%`;
  }

  showStorySequence(beats, onDone, meta = {}) {
    if (!beats || beats.length === 0) { onDone?.(); return; }
    const ch = getChapterDialogue(this.run.currentStage?.id);
    if (!meta.nonBlocking) {
      this.run.mode = 'STORY';
      this.hideAllModals();
    }
    this.dialogueUi.playDialogue({
      title: meta.title || ch?.title || '',
      subtitle: meta.subtitle || ch?.location || '',
      lines: beats,
      nonBlocking: Boolean(meta.nonBlocking),
      autoAdvanceMs: meta.autoAdvanceMs || 0,
      onComplete: onDone,
    });
  }

  _renderNextStoryBeat() {
    this.dialogueUi?.advanceDialogue();
  }

  showBossStory(stageId) {
    const ch = getChapterDialogue(stageId);
    const beats = ch?.preBoss;
    if (!beats || beats.length === 0) return;
    const hasChoices = beats.some((b) => Array.isArray(b.choices) && b.choices.length > 0);
    if (hasChoices) {
      this.showStorySequence(beats, () => this.resumeGame(), { title: ch.title, subtitle: ch.location });
    } else {
      this.showStorySequence(beats, null, {
        title: `บอสประจำ${ch.location}`,
        nonBlocking: true,
        autoAdvanceMs: 2800,
      });
    }
  }

  showBossPhaseLines(stageKey, phase) {
    const lines = getBossPhaseLines(stageKey, phase);
    if (!lines || lines.length === 0) return;
    const hydrated = hydrateLines(lines);
    const first = hydrated[0];
    this.dialogueUi.showAnimeCutIn(`${first.speakerName}`, phase, 1300);
    this.dialogueUi.playDialogue({
      lines: hydrated,
      nonBlocking: true,
      autoAdvanceMs: 3000,
    });
  }

  showLore(stageId) {
    this.run.addLore(stageId);
    const lore = LORE_FRAGMENTS.find((l) => l.stage === stageId);
    if (!lore) return;
    this.showBanner(`📜 พบจารึก (${this.run.discoveredLore.length}/8): ${lore.title} (+15 แต้มบุญ)`, '#facc15');
  }

  showBanner(msg, color = '#facc15') {
    this.el.hudToast.textContent = msg;
    this.el.hudToast.style.borderColor = color;
    this.el.hudToast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => { this.el.hudToast.classList.add('hidden'); }, 2800);
  }

  showCutIn(spriteKey, title, sub, color = '#ef4444') {
    const resolved = HERO_MAP[spriteKey]?.spriteKey || spriteKey;
    this.el.cutinImg.src = `./assets/sprites/${resolved}.png`;
    this.el.cutinTitle.textContent = title;
    this.el.cutinTitle.style.color = color;
    this.el.cutinSub.textContent = sub;
    this.el.animeCutin.classList.remove('hidden');
    clearTimeout(this.cutinTimer);
    this.cutinTimer = setTimeout(() => { this.el.animeCutin.classList.add('hidden'); }, 1850);
  }

  updateHud() {
    if (this.run.mode !== 'PLAYING') return;
    const p = this.run.player;
    const stage = this.run.currentStage;

    this.el.hudHpText.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
    this.el.hudHpBar.style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    this.el.hudArmorText.textContent = `${Math.ceil(p.armor)}`;
    this.el.hudArmorBar.style.width = `${Math.min(100, (p.armor / Math.max(100, p.maxArmor)) * 100)}%`;

    this.el.hudLives.textContent = `คุ้มภัย: ${p.lives}`;
    this.el.hudDynamite.textContent = `ประทัด: ${p.dynamite}`;
    const dCount = p.droneCount || (p.hasDrone ? 1 : 0);
    this.el.hudDrone.classList.toggle('hidden', dCount <= 0);
    if (dCount > 0) this.el.hudDrone.textContent = `กุมารทอง ×${dCount}`;

    if (p.dashCd <= 0.02) {
      this.el.hudDash.textContent = 'Dash พร้อม';
      this.el.hudDash.classList.add('badge-ready');
    } else {
      this.el.hudDash.textContent = `Dash ${p.dashCd.toFixed(1)}s`;
      this.el.hudDash.classList.remove('badge-ready');
    }

    const gPct = Math.floor(p.guardianCharge);
    const ultName = this.run.heroSpec.ultimateName || 'ท้าวเวสสุวรรณ';
    this.el.hudGuardian.textContent = gPct >= 100 ? `[Q] ${ultName} พร้อม!` : `[Q] ${ultName} ${gPct}%`;
    this.el.hudGuardian.classList.toggle('badge-ready', gPct >= 100);

    // Combo & Fever Indicator
    if (p.combo >= 2 || p.feverTimer > 0) {
      this.el.hudCombo.classList.remove('hidden');
      this.el.hudCombo.textContent = p.feverTimer > 0
        ? `🔥 ตบะแตก FEVER! (${p.combo} ศพ • ${p.feverTimer.toFixed(1)}s)`
        : `COMBO x${p.combo}`;
      this.el.hudCombo.classList.toggle('fever', p.feverTimer > 0);
    } else {
      this.el.hudCombo.classList.add('hidden');
    }

    this.el.hudMissionName.textContent =
      this.run.gameType === 'SURVIVE'
        ? `เอาชีวิตรอด • สังหาร ${this.run.kills}`
        : this.run.gameType === 'BOSS_RUSH'
          ? `Boss Rush • ด่าน ${stage.id}/${STAGES.length}`
          : `ด่าน ${stage.id}/${STAGES.length}: ${stage.name}`;

    if (this.run.gameType === 'SURVIVE') {
      this.el.hudObjective.textContent = `เวลา ${Math.floor(this.run.timeSec)} วิ`;
    } else if (this.run.gameType === 'BOSS_RUSH') {
      this.el.hudObjective.textContent = this.run.bossKilled ? 'พิชิตบอสแล้ว!' : `ศึกปราบบอส ${this.run.stageIndex + 1} / 8`;
    } else if (stage.bossKind && this.run.stageKills >= stage.targetKills) {
      this.el.hudObjective.textContent = this.run.bossKilled ? 'ผ่านด่านแล้ว!' : 'กำจัดบอสประจำด่าน!';
    } else {
      this.el.hudObjective.textContent = `สังหารอสูร: ${Math.min(this.run.stageKills, stage.targetKills)} / ${stage.targetKills}`;
    }

    this.el.hudScore.textContent = Math.floor(this.run.score).toLocaleString();
    this.el.hudMoney.textContent = `${p.money.toLocaleString()} ฿`;

    // Render live Comic Tactical Mission Tracker
    if (this.el.hudMissions && this.sceneControl?.getMissions) {
      const mList = this.sceneControl.getMissions();
      if (mList.length > 0) {
        this.el.hudMissions.classList.remove('hidden');
        this.el.hudMissions.innerHTML = `<div class="mission-hud-head">★ ภารกิจประจำด่าน</div>` + mList.map((m) => {
          const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
          return `<div class="mission-hud-row${m.completed ? ' done' : ''}">
            <div class="mission-hud-title">${m.completed ? '✔ ' : '▪ '}${m.title} <span>${m.progress}/${m.target}</span></div>
            <div class="mission-hud-bar"><i style="width:${pct}%"></i></div>
          </div>`;
        }).join('');
      } else {
        this.el.hudMissions.classList.add('hidden');
      }
    }

    const slots = this.el.hudWeaponStrip.children;
    for (let i = 0; i < WEAPONS.length; i++) {
      const slot = slots[i];
      if (!slot) continue;
      const owned = p.ownedWeapons[i];
      slot.classList.toggle('owned', owned);
      slot.classList.toggle('active', p.weaponIndex === i);
      const ammoEl = slot.querySelector('.w-ammo');
      if (ammoEl) ammoEl.textContent = !owned ? 'ล็อก' : Number.isFinite(WEAPONS[i].maxAmmo) ? p.ammo[i] : '∞';
    }
  }

  _buildWeaponStrip() {
    this.el.hudWeaponStrip.innerHTML = '';
    WEAPONS.forEach((w, idx) => {
      const div = document.createElement('div');
      div.className = 'weapon-slot';
      const iconUri = buildWeaponIconUri(idx);
      div.innerHTML = `<img class="w-icon" src="${iconUri}" alt="" /><div class="w-key">${w.key}. ${w.shortName}</div><div class="w-ammo">--</div>`;
      div.addEventListener('click', () => {
        if (this.run.selectWeapon(idx)) this.sound.playSfx('mouse_click', 40, 0.7);
      });
      this.el.hudWeaponStrip.appendChild(div);
    });
  }

  _renderMeta() {
    this.el.metaMeritVal.textContent = String(this.run.meta.merit || 0);
    this.el.metaItems.innerHTML = '';

    if (this.metaTab === 'talismans') {
      const eq = this.run.meta.equippedTalismans || [];
      const banner = document.createElement('div');
      banner.className = 'shop-item';
      banner.style.gridColumn = '1 / -1';
      banner.innerHTML = `<div class="shop-item-title">ช่องสวมใส่เครื่องรางถาวร (${eq.length} / ${MAX_EQUIPPED_TALISMANS} ช่อง)</div><div class="shop-item-desc">เลือกสวมใส่ได้สูงสุด ${MAX_EQUIPPED_TALISMANS} ชิ้นต่อรอบ — ปลดล็อกเหรียญสุริยคราสสีทองหลังจบเกม 1 รอบ</div>`;
      this.el.metaItems.appendChild(banner);

      TALISMAN_META.forEach((t) => {
        const owned = this.run.ownsTalisman(t.id);
        const equipped = eq.includes(t.id);
        const lockedByClear = Boolean((t.requiresClear || t.requiresCampaignClear) && (this.run.meta.clears || 0) < 1);
        const el = document.createElement('div');
        el.className = 'shop-item';
        const btnLabel = equipped ? 'สวมใส่อยู่ (ถอด)' : owned ? 'สวมใส่' : lockedByClear ? 'ต้องชนะ 1 รอบ' : 'ปลดล็อก';
        const canAct = owned ? true : (!lockedByClear && this.run.meta.merit >= t.cost);
        el.innerHTML = `
          <div class="shop-item-title">${t.name}${equipped ? ' ★' : ''}</div>
          <div class="shop-item-desc">${t.desc}</div>
          <div class="shop-item-foot">
            <span class="shop-price">${owned ? (equipped ? 'กำลังใช้งาน' : 'ปลุกเสกแล้ว') : `${t.cost} แต้มบุญ`}</span>
            <button class="btn ${equipped ? 'btn-primary' : 'btn-secondary'} btn-buy" ${canAct ? '' : 'disabled'}>${btnLabel}</button>
          </div>
        `;
        el.querySelector('button').addEventListener('click', () => {
          if (owned) {
            this.run.toggleEquipTalisman(t.id);
            this.sound.playSfx('mouse_click', 40, 0.85);
            this._renderMeta();
          } else if (this.run.buyTalisman(t.id, t.cost)) {
            this.sound.playSfx('buy', 40, 0.9);
            this._renderMeta();
          }
        });
        this.el.metaItems.appendChild(el);
      });
    } else {
      BESTIARY_ENTRIES.forEach((b) => {
        const count = this.run.meta.bestiary[b.id] || 0;
        const goal = b.goal || 10;
        const done = count >= goal;
        const weakTxt = (b.weaknesses && b.weaknesses.length) ? ` · แพ้: ${b.weaknesses.join(', ')}` : '';
        const badge = b.isNew ? ' [NEW]' : b.tier === 'boss' ? ' [BOSS]' : b.tier === 'miniboss' ? ' [MINI-BOSS]' : '';
        const el = document.createElement('div');
        el.className = 'shop-item';
        el.innerHTML = `
          <div class="shop-item-title">${b.name}${badge} (${count} / ${goal})</div>
          <div class="shop-item-desc">${b.role || b.lore || ''}${weakTxt}</div>
          <div class="shop-item-foot">
            <span class="shop-price">${done ? 'โบนัส +15% ดาเมจแล้ว' : `ครบ ${goal} ตัวรับ +15% ดาเมจ`}</span>
          </div>
        `;
        this.el.metaItems.appendChild(el);
      });
    }
  }

  _renderShop() {
    const p = this.run.player;
    this.el.shopMoneyVal.textContent = p.money.toLocaleString();
    this.el.shopItems.innerHTML = '';

    const card = (title, desc, price, ownedLabel, canBuy, onClick, iconUri = null) => {
      const el = document.createElement('div');
      el.className = 'shop-item';
      el.innerHTML = `
        <div class="shop-item-title">${iconUri ? `<img class="shop-w-icon" src="${iconUri}" alt="" />` : ''}${title}</div>
        <div class="shop-item-desc">${desc}</div>
        <div class="shop-item-foot">
          <span class="shop-price">${ownedLabel || `${price} ฿`}</span>
          <button class="btn btn-secondary btn-buy" ${canBuy ? '' : 'disabled'}>${ownedLabel ? 'ติดตั้งแล้ว' : 'ซื้อ'}</button>
        </div>
      `;
      el.querySelector('button').addEventListener('click', () => {
        if (onClick()) { this.sound.playSfx('buy', 40, 0.85); this._renderShop(); }
        else this.sound.playSfx('mouse_error', 80, 0.65);
      });
      this.el.shopItems.appendChild(el);
    };

    if (this.shopTab === 'weapons') {
      WEAPONS.forEach((w, idx) => {
        const owned = p.ownedWeapons[idx];
        card(w.name, w.desc, w.price, owned ? 'มีแล้ว' : null, !owned && p.money >= w.price, () => this.run.buyWeapon(idx), buildWeaponIconUri(idx));
      });
    } else if (this.shopTab === 'ammo') {
      WEAPONS.forEach((w, idx) => {
        if (!Number.isFinite(w.maxAmmo)) return;
        const cap = this.run.getWeaponMaxAmmo(idx);
        const owned = p.ownedWeapons[idx], full = p.ammo[idx] >= cap;
        card(`${w.shortName} (+${w.ammoPack})`, `ปัจจุบัน ${p.ammo[idx]} / ${cap}`, w.ammoPrice, !owned ? 'ยังไม่มีอาวุธ' : full ? 'เต็ม' : null, owned && !full && p.money >= w.ammoPrice, () => this.run.buyAmmo(idx), buildWeaponIconUri(idx));
      });
    } else if (this.shopTab === 'gear') {
      GEAR_ITEMS.forEach((g) => {
        const curDrones = p.droneCount || (p.hasDrone ? 1 : 0);
        const maxedDrone = g.type === 'drone' && curDrones >= this.run.maxDroneCap;
        const label = g.type === 'drone' ? (maxedDrone ? `เต็ม (${curDrones}/${this.run.maxDroneCap})` : null) : null;
        const title = g.type === 'drone' ? `${g.name} (${curDrones}/${this.run.maxDroneCap})` : g.name;
        card(title, g.desc, g.price, label, !maxedDrone && p.money >= g.price, () => this.run.buyGear(g.id));
      });
    } else if (this.shopTab === 'implants') {
      IMPLANT_ITEMS.forEach((imp) => {
        const lvl = p.implants[imp.id] || 0, cost = imp.basePrice + lvl * imp.stepPrice, maxed = lvl >= imp.maxLevel;
        card(`${imp.name} (Lv.${lvl}/${imp.maxLevel})`, imp.desc, cost, maxed ? 'ระดับสูงสุด' : null, !maxed && p.money >= cost, () => this.run.buyImplant(imp.id));
      });
    }
  }

  _renderScores() {
    const list = this.run.loadScores();
    if (!list.length) {
      this.el.scoresList.innerHTML = '<div style="text-align:center;color:#94a3b8;padding:18px;">ยังไม่มีบันทึกคะแนน — ลงสนามเพื่อสร้างตำนาน!</div>';
      return;
    }
    this.el.scoresList.innerHTML = list.map((s, idx) => `<div class="score-row"><span>#${idx + 1} ด่าน ${s.stage} (${s.diff})</span><strong>${s.score.toLocaleString()} คะแนน • ${s.kills} ศพ</strong></div>`).join('');
  }

  _bindEvents() {
    const click = (id, fn) => {
      document.getElementById(id)?.addEventListener('click', () => {
        this.sound.unlock();
        this.sound.playSfx('mouse_click', 40, 0.75);
        fn();
      });
    };

    click('btn-continue', () => {
      if (this.run.resumeSavedRun()) {
        this.showBriefing();
      }
    });
    click('btn-campaign', () => this.showSetup('CAMPAIGN'));
    click('btn-survive', () => this.showSetup('SURVIVE'));
    click('btn-bossrush', () => this.showSetup('BOSS_RUSH'));
    click('btn-meta', () => this.showMeta());
    click('btn-meta-close', () => this.showMainMenu());
    click('btn-shrine-skip', () => this.resumeGame());
    click('btn-setup-back', () => this.showMainMenu());
    click('btn-story-next', () => this._renderNextStoryBeat());
    click('btn-story-skip', () => this.dialogueUi?.skipDialogue());
    click('btn-setup-start', () => {
      this._epiloguePicked = false;
      const heat = Boolean(document.getElementById('chk-blood-moon')?.checked);
      this.run.startNewGame(
        this.pendingGameType,
        this.selectedDiff,
        this.pendingGameType === 'CAMPAIGN' ? this.selectedStage : 0,
        this.selectedHero,
        heat
      );
      if (this.pendingGameType === 'CAMPAIGN') {
        const intro = getChapterDialogue(this.run.currentStage.id)?.intro;
        this.showStorySequence(intro, () => this.showBriefing());
      } else {
        this.launchStage();
      }
    });

    click('btn-brief-shop', () => this.showShop('briefing'));
    click('btn-brief-launch', () => this.launchStage());
    click('btn-shop-close', () => (this.shopReturnTo === 'playing' ? this.resumeGame() : this.launchStage()));

    click('btn-help', () => { this.hideAllModals(); this.el.helpModal.classList.remove('hidden'); });
    click('btn-help-close', () => {
      this.el.helpModal.classList.add('hidden');
      if (this.run.mode === 'PAUSED') this.el.pauseModal.classList.remove('hidden');
      else if (this.run.mode === 'MENU') this.el.mainMenu.classList.remove('hidden');
    });

    click('btn-scores', () => { this.hideAllModals(); this._renderScores(); this.el.scoresModal.classList.remove('hidden'); });
    click('btn-scores-close', () => this.showMainMenu());

    click('btn-options', () => { this.hideAllModals(); this.el.optionsModal.classList.remove('hidden'); });
    click('btn-options-close', () => {
      this.el.optionsModal.classList.add('hidden');
      if (this.run.mode === 'PAUSED') this.el.pauseModal.classList.remove('hidden');
      else if (this.run.mode === 'MENU') this.el.mainMenu.classList.remove('hidden');
    });

    click('hud-btn-shop', () => this.showShop('playing'));
    click('hud-btn-light', () => { this.run.player.flashlightOn = !this.run.player.flashlightOn; this.sound.playSfx('energy_on', 60, 0.7); });
    click('hud-btn-mute', () => {
      const muted = this.sound.toggleMute();
      const btn = document.getElementById('hud-btn-mute');
      if (btn) btn.textContent = muted ? 'ปิดเสียง' : 'เสียง';
    });
    click('hud-btn-pause', () => this.showPause());
    click('hud-guardian', () => this.sceneControl.triggerGuardian());

    click('btn-resume', () => this.resumeGame());
    click('btn-pause-shop', () => this.showShop('playing'));
    click('btn-pause-options', () => { this.hideAllModals(); this.el.optionsModal.classList.remove('hidden'); });
    click('btn-pause-help', () => { this.hideAllModals(); this.el.helpModal.classList.remove('hidden'); });
    click('btn-quit', () => { this.sceneControl.stopStage(); this.showMainMenu(); });

    click('btn-res-menu', () => { this.sceneControl.stopStage(); this.showMainMenu(); });
    click('btn-res-next', () => {
      if (this.run.mode === 'GAMEOVER') {
        this.run.startNewGame(this.run.gameType, this.run.difficulty, this.run.stageIndex, this.run.heroId);
        this.showBriefing();
      } else {
        this.run.prepareNextStage();
        const intro = getChapterDialogue(this.run.currentStage.id)?.intro;
        this.showStorySequence(intro, () => this.showBriefing());
      }
    });

    document.querySelectorAll('#hero-group .hero-pick-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#hero-group .hero-pick-card').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedHero = btn.dataset.hero || 'hero';
      });
    });

    document.querySelectorAll('#difficulty-group .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#difficulty-group .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedDiff = btn.dataset.diff;
      });
    });
    document.querySelectorAll('#stage-group .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#stage-group .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedStage = Number(btn.dataset.stage) || 0;
      });
    });

    document.querySelectorAll('.shop-tabs .tab-btn[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.shop-tabs .tab-btn[data-tab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.shopTab = btn.dataset.tab;
        this._renderShop();
      });
    });

    document.querySelectorAll('.shop-tabs .tab-btn[data-metatab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.shop-tabs .tab-btn[data-metatab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.metaTab = btn.dataset.metatab;
        this._renderMeta();
      });
    });

    document.getElementById('opt-music')?.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      document.getElementById('opt-music-lbl').textContent = `${v}%`;
      this.sound.setMusicVolume(v / 100);
    });
    document.getElementById('opt-sfx')?.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      document.getElementById('opt-sfx-lbl').textContent = `${v}%`;
      this.sound.setSfxVolume(v / 100);
    });
    document.querySelectorAll('#quality-group .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#quality-group .seg-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const map = { low: 0.45, medium: 1.25, high: 1.85 };
        window.__OHMYGAME_TUNING__?.set('vfx.bloomStrength', map[btn.dataset.qual] ?? 1.25);
      });
    });

    document.getElementById('opt-reduce-shake')?.addEventListener('change', (e) => {
      const reduced = Boolean(e.target.checked);
      window.__OHMYGAME_TUNING__?.set('vfx.shakeStrength', reduced ? 0.25 : 1.0);
      this.run.reduceFlash = reduced;
    });

    document.getElementById('opt-post-shader')?.addEventListener('change', (e) => {
      this.sceneControl?.setPostShader?.(Boolean(e.target.checked));
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'F1') {
        e.preventDefault();
        if (this.run.mode === 'PLAYING') this.showPause();
        this.hideAllModals();
        this.el.helpModal.classList.remove('hidden');
      } else if ((e.key === 'b' || e.key === 'B') && this.run.mode === 'PLAYING') {
        this.showShop('playing');
      }
    });

    this._bindTouchPads();
  }

  _bindTouchPads() {
    const movePad = document.getElementById('touch-move-pad');
    const aimPad = document.getElementById('touch-aim-pad');
    let mx = 0, my = 0, ax = 0, ay = 0, firing = false;
    const syncTouch = () => this.sceneControl.setTouchInput(mx, my, ax, ay, firing);

    const bindPad = (el, isMove) => {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        el.setPointerCapture(e.pointerId);
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        if (isMove) { mx = dx; my = dy; } else { ax = dx; ay = dy; firing = true; }
        syncTouch();
      });
      el.addEventListener('pointermove', (e) => {
        if (!el.hasPointerCapture(e.pointerId)) return;
        const r = el.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
        if (isMove) { mx = dx; my = dy; } else { ax = dx; ay = dy; firing = true; }
        syncTouch();
      });
      el.addEventListener('pointerup', () => {
        if (isMove) { mx = 0; my = 0; } else { firing = false; }
        syncTouch();
      });
    };

    bindPad(movePad, true);
    bindPad(aimPad, false);
    document.getElementById('touch-dash-btn')?.addEventListener('click', () => this.sceneControl.triggerDash());
    document.getElementById('touch-tnt-btn')?.addEventListener('click', () => this.sceneControl.triggerDynamite());
    document.getElementById('touch-guardian-btn')?.addEventListener('click', () => this.sceneControl.triggerGuardian());
  }
}
