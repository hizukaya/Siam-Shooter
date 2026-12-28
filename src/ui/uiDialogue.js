// src/ui/uiDialogue.js
// Blood Lotus: Siam v2.0 — Dialogue, 3-Mood Portrait & 5-Ending Overlay Controller

import { hydrateLines, PORTRAIT_SPRITE_MAP } from '../data/storyScript.js';

export const PORTRAIT_BASE_PATH = './assets/portraits';
export const VALID_MOODS = Object.freeze(['neutral', 'angry', 'hurt']);

/**
 * Set of generated bust-portrait PNG filenames under assets/portraits/.
 * Avoids 404 requests until bust portraits are generated; falls back to Dark-Anime sprites first.
 */
export const GENERATED_PORTRAITS = new Set([]);

const MOOD_LABELS = Object.freeze({
  neutral: '',
  angry: 'ลุย',
  hurt: 'บาดเจ็บ',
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

/**
 * UI Overlay Controller สำหรับเชื่อม storyScript.js เข้ากับ Phaser 3
 */
export class DialogueUI {
  constructor({
    mountTarget = document.body,
    portraitBasePath = PORTRAIT_BASE_PATH,
    typeSpeedMs = 22,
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

    this._onKeyDown = this._handleKeyDown.bind(this);
    window.addEventListener('keydown', this._onKeyDown);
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

    const layer = el('div', `bls-dialogue-layer${nonBlocking ? ' is-nonblocking' : ''}`);
    const stage = el('div', 'bls-dialogue-stage');

    if (title || subtitle) {
      const pill = el('div', 'bls-chapter-pill');
      if (title) pill.appendChild(el('span', 'bls-chapter-title', title));
      if (subtitle) pill.appendChild(el('span', 'bls-chapter-subtitle', subtitle));
      stage.appendChild(pill);
    }

    const portraitsRow = el('div', 'bls-portraits-row');
    const leftSlot = el('div', 'bls-portrait-slot side-left');
    const rightSlot = el('div', 'bls-portrait-slot side-right');
    portraitsRow.append(leftSlot, rightSlot);

    const box = el('div', 'bls-dialogue-box bls-occult-frame');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');

    const speakerPlate = el('div', 'bls-speaker-plate');
    const speakerNameEl = el('span', 'bls-speaker-name');
    const moodBadgeEl = el('span', 'bls-mood-badge bls-hidden');
    speakerPlate.append(speakerNameEl, moodBadgeEl);

    const textEl = el('p', 'bls-dialogue-text');
    const choiceListEl = el('div', 'bls-choice-list bls-hidden');

    const footer = el('div', 'bls-dialogue-footer');
    const progressEl = el('span', 'bls-dialogue-progress');
    const actionsEl = el('div', 'bls-dialogue-actions');

    const skipBtn = el('button', 'bls-btn bls-btn-skip', 'ข้าม (Esc)');
    skipBtn.type = 'button';
    const nextBtn = el('button', 'bls-btn bls-btn-primary bls-btn-next', 'ต่อไป');
    nextBtn.type = 'button';
    nextBtn.appendChild(el('span', 'bls-next-indicator', '▼'));

    if (!nonBlocking) {
      actionsEl.append(skipBtn, nextBtn);
      footer.append(progressEl, actionsEl);
    }

    box.append(speakerPlate, textEl, choiceListEl);
    if (!nonBlocking) box.appendChild(footer);
    stage.append(portraitsRow, box);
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
        leftSlot,
        rightSlot,
        box,
        speakerPlate,
        speakerNameEl,
        moodBadgeEl,
        textEl,
        choiceListEl,
        progressEl,
        nextBtn,
      },
    };

    if (!nonBlocking) {
      box.addEventListener('click', (ev) => {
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

  _renderCurrentLine() {
    const s = this.activeSession;
    if (!s) return;

    this._clearTimers();
    const entry = s.lines[s.index];
    const mood = normalizeMood(entry.mood);
    const accent = entry.accentColor || '#e5b85c';
    const side = entry.side === 'right' ? 'right' : 'left';

    s.els.stage.style.setProperty('--speaker-accent', accent);
    s.els.speakerNameEl.textContent = entry.speakerName || entry.speaker;
    s.els.speakerPlate.classList.toggle('align-right', side === 'right');

    const moodLabel = MOOD_LABELS[mood];
    if (moodLabel) {
      s.els.moodBadgeEl.textContent = moodLabel;
      s.els.moodBadgeEl.classList.remove('bls-hidden');
    } else {
      s.els.moodBadgeEl.classList.add('bls-hidden');
    }

    const activeSlot = side === 'right' ? s.els.rightSlot : s.els.leftSlot;
    const otherSlot = side === 'right' ? s.els.leftSlot : s.els.rightSlot;
    this._setPortraitSlot(activeSlot, entry, mood, accent);
    activeSlot.classList.add('is-visible', 'is-active');
    activeSlot.dataset.mood = mood;
    otherSlot.classList.remove('is-active');

    s.els.choiceListEl.innerHTML = '';
    s.els.choiceListEl.classList.add('bls-hidden');
    s.awaitingChoice = false;
    if (!s.nonBlocking) {
      s.els.progressEl.textContent = `${s.index + 1} / ${s.lines.length}`;
      s.els.nextBtn.classList.remove('bls-hidden');
      const isLast = s.index === s.lines.length - 1;
      s.els.nextBtn.firstChild.textContent = isLast ? 'เริ่มต่อสู้' : 'ต่อไป';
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
      const btn = el('button', 'bls-choice-btn', ch.label);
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

  _setPortraitSlot(slot, entry, mood, accent) {
    const key = entry.portrait;
    slot.style.setProperty('--speaker-accent', accent);

    if (slot.dataset.portraitKey === String(key) && slot.dataset.renderedMood === mood) {
      return;
    }

    slot.innerHTML = '';
    slot.dataset.portraitKey = String(key || '');
    slot.dataset.renderedMood = mood;

    const showFallback = () => {
      slot.innerHTML = '';
      const monogram = (entry.speakerName || entry.speaker || '?').slice(0, 2);
      slot.appendChild(el('div', 'bls-portrait-fallback', monogram));
    };

    const resolvedSrc = resolveDialogueAvatar(entry, entry.spriteKey || PORTRAIT_SPRITE_MAP[key]);
    if (!resolvedSrc) {
      showFallback();
      return;
    }

    const img = el('img', 'bls-portrait-img');
    img.alt = entry.speakerName || key || '';
    const isBustPortrait = resolvedSrc.startsWith(PORTRAIT_BASE_PATH) || resolvedSrc.startsWith(this.portraitBasePath);
    img.dataset.fallbackStep = isBustPortrait && mood !== 'neutral' ? '0' : '1';
    img.src = resolvedSrc;

    img.addEventListener('error', () => {
      const step = img.dataset.fallbackStep;
      const spriteFallback = entry.spriteKey || PORTRAIT_SPRITE_MAP[key];
      if (step === '0' && key) {
        img.dataset.fallbackStep = '1';
        img.src = resolvePortraitSrc(key, 'neutral', this.portraitBasePath);
      } else if (step === '1' && spriteFallback && !img.src.includes(`/sprites/${spriteFallback}.png`)) {
        img.dataset.fallbackStep = '2';
        img.src = `./assets/sprites/${spriteFallback}.png`;
      } else {
        showFallback();
      }
    });

    slot.appendChild(img);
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
      const card = el(
        'button',
        `bls-ending-card${ending.type === 'true' ? ' is-true' : ''}${ending.unlocked ? '' : ' is-locked'}`
      );
      card.type = 'button';
      card.style.setProperty('--ending-accent', ending.accentColor || '#e5b85c');
      card.setAttribute('aria-disabled', String(!ending.unlocked));

      const top = el('div', 'bls-ending-top');
      top.append(
        el('span', 'bls-ending-tag', ENDING_TYPE_LABELS[ending.type] || 'ENDING'),
        el('span', 'bls-ending-status', ending.unlocked ? 'ปลดล็อกแล้ว' : 'ยังไม่ผ่านเงื่อนไข')
      );

      card.append(
        top,
        el('h3', 'bls-ending-name', ending.title),
        el('div', 'bls-ending-choice', `ตัวเลือก: ${ending.choiceLabel}`),
        el('p', 'bls-ending-cond', ending.conditionText)
      );

      if (ending.progressHint) {
        card.appendChild(el('div', 'bls-ending-hint', ending.progressHint));
      }

      card.addEventListener('click', () => {
        if (!ending.unlocked) {
          card.classList.remove('is-shake');
          void card.offsetWidth;
          card.classList.add('is-shake');
          this.showToast(
            ending.progressHint
              ? `ยังไม่ปลดล็อก: ${ending.progressHint}`
              : `ยังไม่ผ่านเงื่อนไข: ${ending.conditionText}`
          );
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

    const ring = el('div', 'bls-eclipse-ring');
    const tag = el('div', 'bls-modal-eyebrow', ENDING_TYPE_LABELS[ending?.type] || 'EPILOGUE');
    const title = el('h2', 'bls-modal-title', ending?.title || 'จบบริบูรณ์');

    const linesWrap = el('div', 'bls-epilogue-lines');
    lines.forEach((line, idx) => {
      const p = el('p', 'bls-epilogue-line', line);
      p.style.animationDelay = `${0.25 + idx * 0.45}s`;
      linesWrap.appendChild(p);
    });

    card.append(ring, tag, title, linesWrap);

    if (unlocksGoldenMedallion) {
      card.appendChild(
        el('div', 'bls-reward-banner', 'ปลดล็อกเครื่องรางใหม่: เหรียญสุริยคราสสีทอง (160 Merit)')
      );
    }

    const btnRow = el('div', 'bls-epilogue-buttons');
    if (onReplay) {
      const replayBtn = el('button', 'bls-btn bls-btn-primary', 'เล่นรอบใหม่');
      replayBtn.type = 'button';
      replayBtn.addEventListener('click', () => {
        this.closeModal();
        onReplay();
      });
      btnRow.appendChild(replayBtn);
    }
    if (onMenu) {
      const menuBtn = el('button', 'bls-btn', 'กลับหน้าหลัก');
      menuBtn.type = 'button';
      menuBtn.addEventListener('click', () => {
        this.closeModal();
        onMenu();
      });
      btnRow.appendChild(menuBtn);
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
    if (this.cutInEl) {
      this.cutInEl.remove();
      this.cutInEl = null;
    }
    window.clearTimeout(this.cutInTimer);

    const banner = el('div', 'bls-cutin-banner');
    if (phase !== null && phase !== undefined) {
      banner.appendChild(el('span', 'bls-cutin-phase', `PHASE ${phase}`));
    }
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
    if (!this.activeSession || this.activeSession.nonBlocking) return;
    if (ev.repeat) return;

    if (ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault();
      this.advanceDialogue();
    } else if (ev.code === 'Escape') {
      ev.preventDefault();
      this.skipDialogue();
    }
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
    this.root.remove();
  }
}
