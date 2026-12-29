import { initTuning, GameRunState } from './rules/gameRules.js';
import { SoundManager } from './audio/soundManager.js';
import { BootScene, MenuBgScene } from './scenes/BootScene.js';
import { PlayScene } from './scenes/PlayScene.js';
import { UIController } from './ui/uiController.js';

async function bootstrap() {
  await initTuning();

  const sound = new SoundManager();
  const run = new GameRunState();
  let game = null;
  let ui = null;

  const getPlayScene = () => game?.scene?.getScene('PlayScene');

  const sceneControl = {
    startStage() {
      const mb = game?.scene?.getScene('MenuBgScene');
      if (mb && mb.scene.isActive()) mb.scene.sleep();
      const ps = getPlayScene();
      if (!ps) return;
      ps.scene.restart({
        run,
        soundMgr: sound,
        callbacks: {
          onBossUpdate: (info) => ui.setBossHud(info),
          onBanner: (msg, col) => ui.showBanner(msg, col),
          onCutIn: (key, title, sub, col) => ui.showCutIn(key, title, sub, col),
          onBossStory: (stageId) => ui.showBossStory(stageId),
          onBossPhaseStory: (stageKey, phase) => ui.showBossPhaseLines(stageKey, phase),
          onLoreCollected: (stageId) => ui.showLore(stageId),
          onPerkDraft: () => ui.showPerkDraft(),
          onShrinePrompt: () => ui.showShrineModal(),
          onPauseToggle: () => {
            if (run.mode === 'PLAYING') ui.showPause();
            else if (run.mode === 'PAUSED') ui.resumeGame();
          },
          onStageClear: () => ui.showResult('STAGE_CLEAR'),
          onGameEnd: (outcome) => ui.showResult(outcome)
        }
      });
    },
    stopStage() {
      const ps = getPlayScene();
      if (ps && ps.scene.isActive()) ps.scene.stop();
      const mb = game?.scene?.getScene('MenuBgScene');
      if (mb && mb.scene.isSleeping()) mb.scene.wake();
    },
    setTouchInput(mx, my, ax, ay, firing) {
      getPlayScene()?.setTouchInput?.(mx, my, ax, ay, firing);
    },
    triggerDash() { getPlayScene()?.triggerDashFromUI?.(); },
    triggerDynamite() { getPlayScene()?.triggerDynamiteFromUI?.(); },
    triggerGuardian() { getPlayScene()?.triggerGuardianFromUI?.(); },
    getMissions() { return getPlayScene()?.missions?.getSnapshot?.() || []; },
    setPostShader(enabled) { getPlayScene()?.vfx?.setBypass?.(!enabled); }
  };

  ui = new UIController(run, sound, sceneControl);

  const phaserConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050508',
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { gravity: { y: 0 }, debug: false } },
    scene: [BootScene, MenuBgScene, PlayScene]
  };

  game = new Phaser.Game(phaserConfig);
  game.registry.set('onBootComplete', () => { ui.finishLoading(); });

  setInterval(() => { ui?.updateHud(); }, 80);

  window.__OHMYGAME_PLAYTEST__ = () => {
    const ps = getPlayScene();
    const pPos = ps?.player ? { x: Math.round(ps.player.x), y: Math.round(ps.player.y) } : { x: 0, y: 0 };
    return {
      mode: run.mode,
      gameType: run.gameType,
      stage: run.stageIndex + 1,
      stageTheme: run.currentStage.theme,
      score: Math.floor(run.score),
      kills: run.kills,
      enemies: ps?.monsters ? ps.monsters.countActive(true) : 0,
      merit: run.meta.merit,
      stageSaved: Boolean(run.loadSavedRun()),
      missions: ps?.missions?.getSnapshot?.() || [],
      player: {
        x: pPos.x,
        y: pPos.y,
        heroId: run.heroId,
        hp: Math.round(run.player.hp),
        armor: Math.round(run.player.armor),
        money: Math.round(run.player.money),
        weapon: run.player.weaponIndex,
        anim: ps?.player?.anims?.currentAnim?.key || 'pose',
        combo: run.player.combo,
        fever: Number(run.player.feverTimer.toFixed(1)),
        guardian: Math.floor(run.player.guardianCharge),
        dashCd: Number(run.player.dashCd.toFixed(2))
      }
    };
  };
}

bootstrap();
