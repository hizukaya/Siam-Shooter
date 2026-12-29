// src/ui/uiDialogue.js
// Blood Lotus: Siam v2.5 — Dark-Anime Comic Book Story Engine with Live Portrait Relighting
// Features:
// - Halftone manga page framing, angled ink gutters & radial action speed-lines
// - Thai onomatopoeia SFX pop stamps (เปรี้ยง!!, ฉัวะ!!, ครืนนน!!, ตึง!!)
// - Live 60fps PortraitRelightRenderer (breathing, hair sway, pointer-reactive rim lighting)
// - Speech bubbles, jagged shout bubbles, comic narrator captions & mini panel history strip
// - Full compatibility with existing playDialogue / showEndingModal / showEndingCard / showAnimeCutIn

import { hydrateLines, PORTRAIT_SPRITE_MAP } from '../data/storyScript.js';
import { PortraitRelightRenderer } from '../render/portraitRelight.js';

export const PORTRAIT_BASE_PATH = './assets/portraits';
export const VALID_MOODS = Object.freeze(['neutral', 'angry', 'hurt']);
export const GENERATED_PORTRAITS = new Set([]);

const MOOD_LABELS = Object.freeze({
  neutral: '',
  angry: 'เดือด!',
  hurt: 'บาดเจ็บ!',
});

const AUTO_SFX_BY_MOOD = Object.freeze({
  angry: ['เปรี้ยง!!', 'ฉัวะ!!', 'ตึง!!'],
  hurt: ['อึก...', 'โครม!!', 'วูบ...'],
  neutral: ['ครืน...', 'กริ๊ก!', 'ฟู่...'],
});

const ENDING_TYPE_LABELS = Object.freeze({
  true: 'TRUE ENDING',
  dark: 'DARK ENDING',
  neutral_scifi: 'SCI-FI ENDING',
  standard_good: 'GOOD ENDING',
  bittersweet: 'BITTERSWEET',
});

export function normalizeMood(mood) {
  return VALID_MOODS.includes(mood) ? mood : 'neutral';
}

export function resolvePortraitSrc(portraitKey, mood = 'neutral', basePath = PORTRAIT_BASE_PATH) {
  if (!portraitKey) return null;
  return `${basePath}/${portraitKey}_${normalizeMood(mood)}.png`;
}

export function resolveDialogueAvatar(beat = {}, fallbackSpriteKey = 'hero') {
  const mood = normalizeMood(beat.mood);
  if (beat.portrait) {
    const file = `${beat.portrait}_${mood}.png`;
    if (GENERATED_PORTRAITS.has(file)) return resolvePortraitSrc(beat.portrait, mood);
    const neutralFile = `${beat.portrait}_neutral.png`;
    if (GENERATED_PORTRAITS.has(neutralFile)) return resolvePortraitSrc(beat.portrait, 'neutral');
  }
  const spr = beat.spriteKey || PORTRAIT_SPRITE_MAP[beat.portrait] || fallbackSpriteKey;
  return spr ? `./assets/sprites/${spr}.png` : null;
}

function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== '') node.textContent = text;
  return node;
}

export class DialogueUI {
  constructor({
    mountTarget = document.body,
    portraitBasePath = PORTRAIT_BASE_PATH,
    typeSpeedMs = 18,
    onDialogueSfx = null,
    onChoiceSelect = null,
  } = {}) {
    this.mountTarget = mountTarget;
    this.portraitBasePath = portraitBasePath;
    this.typeSpeedMs = typeSpeedMs;
    this.onDialogueSfx = onDialogueSfx;
    this.onChoiceSelect = onChoiceSelect;

    this.root = el('div', 'bls-ui-root');
    this.toastWrap = el('div', 'bls-toast-container');
    this.root.appendChild(this.toastWrap);
    this.mountTarget.appendChild(this.root);

    this.dialogueLayer = null;
    this.activeSession = null;
    this.typeTimer = null;
    this.autoTimer = null;
    this.modalLayer = null;
    this.cutInEl = null;
    this.cutInTimer = null;

    this._relightRenderer = null;
    this._relightRaf = null;
    this._relightStart = performance.now();
    this._pointerX = 0.6;
    this._pointerY = -0.35;

    this._onPointerMove = (ev) => {
      this._pointerX = ((ev.clientX / Math.max(1, window.innerWidth)) * 2 - 1) * 0.9;
      this._pointerY = ((ev.clientY / Math.max(1, window.innerHeight)) * 2 - 1) * 0.6;
    };
    this._onKeyDown = this._handleKeyDown.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
  }

  playDialogue({
    title = '',
    subtitle = '',
    lines = [],
    autoAdvanceMs = 0,
    nonBlocking = false,
    onChoice = null,
    onComplete = null,
  } = {}) {
    this.closeDialogue(false);
    if (!Array.isArray(lines) || lines.length === 0) {
      onComplete?.();
      return;
    }

    const prepared = lines[0]?.speakerName ? lines : hydrateLines(lines);

    const layer = el('div', `bls-dialogue-layer comic-mode${nonBlocking ? ' is-nonblocking' : ''}`);
    const stage = el('div', 'bls-comic-page');

    if (!nonBlocking) {
      const topStrip = el('div', 'comic-header-strip');
      const issueBadge = el('span', 'comic-issue-badge', 'ISSUE • ปทุมโลหิต');
      const chapInfo = el('div', 'comic-chap-meta');
      if (title) chapInfo.appendChild(el('span', 'comic-chap-title', title));
      if (subtitle) chapInfo.appendChild(el('span', 'comic-chap-loc', subtitle));
      const pageNum = el('span', 'comic-page-num');
      topStrip.append(issueBadge, chapInfo, pageNum);
      stage.appendChild(topStrip);

      // Previous panel thumbnail ribbon so story reads like a multi-panel manga page
      const historyStrip = el('div', 'comic-history-strip');
      stage.appendChild(historyStrip);
      layer._pageNum = pageNum;
      layer._historyStrip = historyStrip;
    }

    // Main angled Comic Action Panel
    const mainPanel = el('div', 'comic-main-panel');
    const speedLines = el('div', 'comic-speed-lines');
    const halftone = el('div', 'comic-halftone-bg');
    const sfxStamp = el('div', 'comic-sfx-stamp bls-hidden');

    // Live Relit Character Portrait Canvas (portrait-relight.js)
    const portraitWrap = el('div', 'comic-portrait-wrap');
    const relightCanvas = document.createElement('canvas');
    relightCanvas.className = 'comic-relight-canvas';
    relightCanvas.width = 360;
    relightCanvas.height = 360;
    portraitWrap.appendChild(relightCanvas);

    // Comic Speech Bubble & Speaker Tag
    const bubbleCol = el('div', 'comic-bubble-col');
    const speakerPlate = el('div', 'comic-speaker-tag');
    const speakerNameEl = el('span', 'bls-speaker-name');
    const moodBadgeEl = el('span', 'bls-mood-badge bls-hidden');
    speakerPlate.append(speakerNameEl, moodBadgeEl);

    const bubble = el('div', 'comic-speech-bubble');
    bubble.setAttribute('role', 'dialog');
    bubble.setAttribute('aria-live', 'polite');
    const textEl = el('p', 'comic-speech-text');
    const choiceListEl = el('div', 'bls-choice-list bls-hidden');
    bubble.append(textEl, choiceListEl);

    const footer = el('div', 'comic-footer');
    const progressEl = el('span', 'comic-progress');
    const actionsEl = el('div', 'bls-dialogue-actions');
    const skipBtn = el('button', 'comic-btn comic-btn-skip', 'ข้าม [ESC]');
    skipBtn.type = 'button';
    const nextBtn = el('button', 'comic-btn comic-btn-next', 'ช่องถัดไป ▶');
    nextBtn.type = 'button';

    if (!nonBlocking) {
      actionsEl.append(skipBtn, nextBtn);
      footer.append(progressEl, actionsEl);
    }

    bubbleCol.append(speakerPlate, bubble);
    if (!nonBlocking) bubbleCol.appendChild(footer);

    mainPanel.append(halftone, speedLines, portraitWrap, sfxStamp, bubbleCol);
    stage.appendChild(mainPanel);
    layer.appendChild(stage);
    this.root.appendChild(layer);
    this.dialogueLayer = layer;

    this.activeSession = {
      lines: prepared,
      index: 0,
      nonBlocking,
      autoAdvanceMs,
      onChoice: onChoice || this.onChoiceSelect,
      onComplete,
      isTyping: false,
      awaitingChoice: false,
      currentFullText: '',
      els: {
        stage,
        mainPanel,
        speedLines,
        sfxStamp,
        portraitWrap,
        relightCanvas,
        bubble,
        speakerPlate,
        speakerNameEl,
        moodBadgeEl,
        textEl,
        choiceListEl,
        progressEl,
        nextBtn,
        pageNum: layer._pageNum,
        historyStrip: layer._historyStrip,
      },
    };

    if (!nonBlocking) {
      mainPanel.addEventListener('click', (ev) => {
        if (ev.target.closest('button')) return;
        this.advanceDialogue();
      });
      nextBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.advanceDialogue();
      });
      skipBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.skipDialogue();
      });
    }

    this._renderCurrentLine();
  }

  _startPortraitRelight(entry, accent, mood) {
    const s = this.activeSession;
    if (!s) return;
    const canvas = s.els.relightCanvas;
    const ctx = canvas.getContext('2d');
    const src = resolveDialogueAvatar(entry, entry.spriteKey || PORTRAIT_SPRITE_MAP[entry.portrait]);
    if (!src) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }

    cancelAnimationFrame(this._relightRaf);
    const img = new Image();
    img.src = src;
    img.onload = () => {
      if (!this.activeSession) return;
      this._relightRenderer = new PortraitRelightRenderer(img, {
        rimColor: mood === 'angry' ? '#ff4d6d' : accent || '#ffd166',
        rimOffsetPx: mood === 'angry' ? 4.5 : 3.2,
        breathAmpPx: mood === 'angry' ? 3.2 : 2.1,
        swayAmpPx: 2.6,
      });
      const renderLoop = (now) => {
        if (!this.activeSession || !this._relightRenderer) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const t = (now - this._relightStart) / 1000;
        const scale = Math.min((canvas.width * 0.92) / img.width, (canvas.height * 0.94) / img.height);
        this._relightRenderer.draw(ctx, canvas.width / 2, canvas.height - 6, t, {
          lightDirX: this._pointerX,
          lightDirY: this._pointerY,
          scale,
          RimAlpha: mood === 'angry' ? 0.68 : mood === 'hurt' ? 0.54 : 0.48,
          ambientAlpha: mood === 'angry' ? 0.24 : 0.14,
          swayAmpDeg: mood === 'angry' ? 1.8 : mood === 'hurt' ? 0.7 : 1.15,
        });
        this._relightRaf = requestAnimationFrame(renderLoop);
      };
      this._relightRaf = requestAnimationFrame(renderLoop);
    };
  }

  _renderHistoryThumbnails(s) {
    if (!s.els.historyStrip || s.nonBlocking) return;
    const strip = s.els.historyStrip;
    strip.innerHTML = '';
    const startIdx = Math.max(0, s.index - 2);
    for (let i = startIdx; i < s.index; i++) {
      const prev = s.lines[i];
      const thumb = el('div', 'comic-mini-panel');
      thumb.style.setProperty('--mini-accent', prev.accentColor || '#facc15');
      const av = resolveDialogueAvatar(prev, prev.spriteKey);
      if (av) {
        const im = el('img', 'comic-mini-img');
        im.src = av;
        thumb.appendChild(im);
      }
      const txt = el('span', 'comic-mini-text', (prev.text || '').slice(0, 42) + ((prev.text || '').length > 42 ? '…' : ''));
      thumb.appendChild(txt);
      strip.appendChild(thumb);
    }
    strip.classList.toggle('bls-hidden', strip.childElementCount === 0);
  }

  _renderCurrentLine() {
    const s = this.activeSession;
    if (!s) return;

    this._clearTimers();
    const entry = s.lines[s.index];
    const mood = normalizeMood(entry.mood);
    const accent = entry.accentColor || '#facc15';
    const side = entry.side === 'right' ? 'right' : 'left';

    s.els.stage.style.setProperty('--speaker-accent', accent);
    s.els.mainPanel.classList.toggle('side-right', side === 'right');
    s.els.mainPanel.classList.toggle('mood-angry', mood === 'angry');
    s.els.mainPanel.classList.toggle('mood-hurt', mood === 'hurt');
    s.els.bubble.classList.toggle('shout-bubble', mood === 'angry');
    s.els.speakerNameEl.textContent = entry.speakerName || entry.speaker;

    // Re-trigger comic panel entrance animation
    s.els.mainPanel.classList.remove('panel-pop');
    void s.els.mainPanel.offsetWidth;
    s.els.mainPanel.classList.add('panel-pop');

    const moodLabel = MOOD_LABELS[mood];
    if (moodLabel) {
      s.els.moodBadgeEl.textContent = moodLabel;
      s.els.moodBadgeEl.classList.remove('bls-hidden');
    } else {
      s.els.moodBadgeEl.classList.add('bls-hidden');
    }

    // Comic SFX onomatopoeia stamp!
    const stampText = entry.sfxStamp || (mood === 'angry' ? AUTO_SFX_BY_MOOD.angry[s.index % 3] : '');
    if (stampText) {
      s.els.sfxStamp.textContent = stampText;
      s.els.sfxStamp.classList.remove('bls-hidden', 'stamp-pop');
      void s.els.sfxStamp.offsetWidth;
      s.els.sfxStamp.classList.add('stamp-pop');
      this.onDialogueSfx?.('comic_pop', entry);
    } else {
      s.els.sfxStamp.classList.add('bls-hidden');
    }

    this._startPortraitRelight(entry, accent, mood);
    this._renderHistoryThumbnails(s);

    s.els.choiceListEl.innerHTML = '';
    s.els.choiceListEl.classList.add('bls-hidden');
    s.awaitingChoice = false;
    if (!s.nonBlocking) {
      if (s.els.pageNum) s.els.pageNum.textContent = `PANEL ${s.index + 1} / ${s.lines.length}`;
      s.els.progressEl.textContent = `หน้า ${s.index + 1} จาก ${s.lines.length}`;
      s.els.nextBtn.classList.remove('bls-hidden');
      s.els.nextBtn.textContent = s.index === s.lines.length - 1 ? 'เข้าสู่สมรภูมิ!! ▶' : 'ช่องถัดไป ▶';
    }

    this.onDialogueSfx?.('line_change', entry);
    this._startTypewriter(entry.text || '', s, entry);
  }

  _renderChoices(entry, s) {
    if (!Array.isArray(entry.choices) || entry.choices.length === 0 || s.nonBlocking) return;
    s.awaitingChoice = true;
    s.els.choiceListEl.innerHTML = '';
    s.els.choiceListEl.classList.remove('bls-hidden');
    s.els.nextBtn.classList.add('bls-hidden');

    for (const ch of entry.choices) {
      const btn = el('button', 'comic-choice-btn', ch.label);
      btn.type = 'button';
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        s.awaitingChoice = false;
        s.els.choiceListEl.classList.add('bls-hidden');
        s.els.choiceListEl.innerHTML = '';
        s.onChoice?.(ch);
        this.onDialogueSfx?.('choice', ch);
        if (ch.reply) {
          s.els.textEl.textContent = `"${ch.reply}"`;
          s.els.nextBtn.classList.remove('bls-hidden');
        } else {
          this.advanceDialogue();
        }
      });
      s.els.choiceListEl.appendChild(btn);
    }
  }

  _startTypewriter(fullText, session, entry) {
    session.currentFullText = fullText;
    const textEl = session.els.textEl;
    textEl.textContent = '';

    if (this.typeSpeedMs <= 0 || session.nonBlocking) {
      textEl.textContent = fullText;
      session.isTyping = false;
      this._renderChoices(entry, session);
      this._scheduleAutoAdvance();
      return;
    }

    let cursor = 0;
    session.isTyping = true;
    const tick = () => {
      if (!this.activeSession) return;
      cursor += 1;
      textEl.textContent = fullText.slice(0, cursor);
      if (cursor < fullText.length) {
        this.typeTimer = window.setTimeout(tick, this.typeSpeedMs);
      } else {
        session.isTyping = false;
        this.typeTimer = null;
        this._renderChoices(entry, session);
        this._scheduleAutoAdvance();
      }
    };
    this.typeTimer = window.setTimeout(tick, this.typeSpeedMs);
  }

  _scheduleAutoAdvance() {
    const s = this.activeSession;
    if (!s || !s.autoAdvanceMs || s.autoAdvanceMs <= 0) return;
    this.autoTimer = window.setTimeout(() => this.advanceDialogue(), s.autoAdvanceMs);
  }

  advanceDialogue() {
    const s = this.activeSession;
    if (!s) return;
    if (s.isTyping) {
      this._clearTimers();
      s.els.textEl.textContent = s.currentFullText;
      s.isTyping = false;
      this._renderChoices(s.lines[s.index], s);
      this._scheduleAutoAdvance();
      return;
    }
    if (s.awaitingChoice) return;
    if (s.index < s.lines.length - 1) {
      s.index += 1;
      this._renderCurrentLine();
    } else {
      this.closeDialogue(true);
    }
  }

  skipDialogue() {
    if (!this.activeSession) return;
    this.onDialogueSfx?.('skip');
    this.closeDialogue(true);
  }

  closeDialogue(triggerComplete = false) {
    this._clearTimers();
    cancelAnimationFrame(this._relightRaf);
    this._relightRenderer = null;
    const cb = this.activeSession?.onComplete;
    this.activeSession = null;
    if (this.dialogueLayer) {
      this.dialogueLayer.remove();
      this.dialogueLayer = null;
    }
    if (triggerComplete) cb?.();
  }

  showEndingModal(endingOptions = [], onSelect = () => {}, meta = {}) {
    this.closeModal();
    const backdrop = el('div', 'bls-modal-backdrop');
    const modal = el('div', 'bls-ending-modal bls-occult-frame');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    const header = el('div', 'bls-modal-header');
    header.append(
      el('div', 'bls-modal-eyebrow', meta.eyebrow || 'THE BLOOD LOTUS ALTAR'),
      el('h2', 'bls-modal-title', meta.title || 'เลือกชะตากรรมแห่งสุริยคราส'),
      el('p', 'bls-modal-subtitle', meta.subtitle || 'ฉากจบที่ปลดล็อกขึ้นอยู่กับคัมภีร์ตำนาน, พันธสัญญา และอุปกรณ์ในรอบนี้')
    );

    const grid = el('div', 'bls-ending-grid');
    const sorted = [...endingOptions].sort((a, b) => {
      if (a.type === 'true') return -1;
      if (b.type === 'true') return 1;
      return (a.order || 0) - (b.order || 0);
    });

    for (const ending of sorted) {
      const card = el('button', `bls-ending-card${ending.type === 'true' ? ' is-true' : ''}${ending.unlocked ? '' : ' is-locked'}`);
      card.type = 'button';
      card.style.setProperty('--ending-accent', ending.accentColor || '#e5b85c');
      card.setAttribute('aria-disabled', String(!ending.unlocked));
      const top = el('div', 'bls-ending-top');
      top.append(
        el('span', 'bls-ending-tag', ENDING_TYPE_LABELS[ending.type] || 'ENDING'),
        el('span', 'bls-ending-status', ending.unlocked ? 'ปลดล็อกแล้ว' : 'ยังไม่ผ่านเงื่อนไข')
      );
      card.append(top, el('h3', 'bls-ending-name', ending.title), el('div', 'bls-ending-choice', `ตัวเลือก: ${ending.choiceLabel}`), el('p', 'bls-ending-cond', ending.conditionText));
      if (ending.progressHint) card.appendChild(el('div', 'bls-ending-hint', ending.progressHint));
      card.addEventListener('click', () => {
        if (!ending.unlocked) {
          this.showToast(ending.progressHint ? `ยังไม่ปลดล็อก: ${ending.progressHint}` : `ยังไม่ผ่านเงื่อนไข: ${ending.conditionText}`);
          return;
        }
        onSelect(ending.id);
      });
      grid.appendChild(card);
    }

    modal.append(header, grid);
    backdrop.appendChild(modal);
    this.root.appendChild(backdrop);
    this.modalLayer = backdrop;
  }

  showEndingCard(ending, lines = [], { unlocksGoldenMedallion = false, onReplay = null, onMenu = null } = {}) {
    this.closeModal();
    const backdrop = el('div', 'bls-modal-backdrop');
    const card = el('div', 'bls-epilogue-card bls-occult-frame');
    card.style.setProperty('--ending-accent', ending?.accentColor || '#ffd166');
    card.append(el('div', 'bls-eclipse-ring'), el('div', 'bls-modal-eyebrow', ENDING_TYPE_LABELS[ending?.type] || 'EPILOGUE'), el('h2', 'bls-modal-title', ending?.title || 'จบบริบูรณ์'));

    const linesWrap = el('div', 'bls-epilogue-lines');
    lines.forEach((line, idx) => {
      const p = el('p', 'bls-epilogue-line', line);
      p.style.animationDelay = `${0.25 + idx * 0.45}s`;
      linesWrap.appendChild(p);
    });
    card.appendChild(linesWrap);
    if (unlocksGoldenMedallion) card.appendChild(el('div', 'bls-reward-banner', 'ปลดล็อกเครื่องรางใหม่: เหรียญสุริยคราสสีทอง (160 Merit)'));

    const btnRow = el('div', 'bls-epilogue-buttons');
    if (onReplay) {
      const b = el('button', 'bls-btn bls-btn-primary', 'เล่นรอบใหม่');
      b.type = 'button';
      b.addEventListener('click', () => { this.closeModal(); onReplay(); });
      btnRow.appendChild(b);
    }
    if (onMenu) {
      const b = el('button', 'bls-btn', 'กลับหน้าหลัก');
      b.type = 'button';
      b.addEventListener('click', () => { this.closeModal(); onMenu(); });
      btnRow.appendChild(b);
    }
    if (btnRow.childElementCount > 0) card.appendChild(btnRow);
    backdrop.appendChild(card);
    this.root.appendChild(backdrop);
    this.modalLayer = backdrop;
  }

  closeModal() {
    if (this.modalLayer) {
      this.modalLayer.remove();
      this.modalLayer = null;
    }
  }

  showAnimeCutIn(text, phase = null, durationMs = 1200) {
    if (this.cutInEl) { this.cutInEl.remove(); this.cutInEl = null; }
    window.clearTimeout(this.cutInTimer);
    const banner = el('div', 'bls-cutin-banner');
    if (phase !== null && phase !== undefined) banner.appendChild(el('span', 'bls-cutin-phase', `PHASE ${phase}`));
    banner.appendChild(el('span', 'bls-cutin-text', text));
    banner.style.animationDuration = `${durationMs}ms`;
    this.root.appendChild(banner);
    this.cutInEl = banner;
    this.cutInTimer = window.setTimeout(() => {
      banner.remove();
      if (this.cutInEl === banner) this.cutInEl = null;
    }, durationMs + 40);
  }

  showToast(message, durationMs = 2400) {
    const toast = el('div', 'bls-toast', message);
    this.toastWrap.appendChild(toast);
    window.setTimeout(() => {
      toast.style.transition = 'opacity 0.25s ease';
      toast.style.opacity = '0';
      window.setTimeout(() => toast.remove(), 260);
    }, durationMs);
  }

  _handleKeyDown(ev) {
    if (!this.activeSession || this.activeSession.nonBlocking || ev.repeat) return;
    if (ev.code === 'Space' || ev.code === 'Enter') { ev.preventDefault(); this.advanceDialogue(); }
    else if (ev.code === 'Escape') { ev.preventDefault(); this.skipDialogue(); }
  }

  _clearTimers() {
    window.clearTimeout(this.typeTimer);
    window.clearTimeout(this.autoTimer);
    this.typeTimer = null;
    this.autoTimer = null;
  }

  destroy() {
    this.closeDialogue(false);
    this.closeModal();
    window.clearTimeout(this.cutInTimer);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    this.root.remove();
  }
}
