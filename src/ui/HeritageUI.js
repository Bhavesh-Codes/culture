import { HOTSPOTS, SECTIONS } from '../data/heritageData.js';

function formatSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

export class HeritageUI {
  constructor({ stage, audio, aipan }) {
    this.stage = stage;
    this.audio = audio;
    this.aipan = aipan;

    this.currentSectionIdx = 0;
    this.activeHotspotId = null;
    this.duskTimer = null;

    // Dedicated field audio player instance (prevents native <audio> range abort spam)
    this.fieldAudio = new Audio();
    this.fieldAudio.preload = 'metadata';
    this.isSeeking = false;

    this._cacheElements();
    this._buildSectionMenu();
    this._bindEvents();
    this._bindAudioPlayerEvents();
    this.goToSection('arrival', { skipStage: true });
  }

  _cacheElements() {
    this.appShell = document.getElementById('app');
    this.bootStatusEl = document.getElementById('boot-status-text');
    this.bootPercentEl = document.getElementById('boot-percent-text');
    this.bootProgressFill = document.getElementById('boot-progress-fill');
    this.menuList = document.getElementById('section-menu-list');
    this.mobileMenuBtn = document.getElementById('mobile-menu-toggle');
    this.brandHomeBtn = document.getElementById('brand-home-btn');

    this.timeBtn = document.getElementById('time-toggle-btn');
    this.timeLabel = document.getElementById('time-toggle-label');
    this.soundBtn = document.getElementById('sound-toggle-btn');
    this.soundLabel = document.getElementById('sound-toggle-label');

    this.arrivalOverlay = document.getElementById('arrival-overlay');
    this.arrivalCard = document.getElementById('arrival-card');
    this.arrivalMinimizeBtn = document.getElementById('arrival-minimize-btn');
    this.arrivalCloseBtn = document.getElementById('arrival-close-btn');
    this.arrivalDock = document.getElementById('arrival-dock');
    this.arrivalExpandBtn = document.getElementById('arrival-expand-btn');
    this.arrivalDockEnterBtn = document.getElementById('arrival-dock-enter-btn');
    this.arrivalReopenBtn = document.getElementById('arrival-reopen-btn');
    this.enterCourtyardBtn = document.getElementById('enter-courtyard-btn');
    this.arrivalTrailLinks = Array.from(document.querySelectorAll('[data-goto-section]'));

    this.sectionBanner = document.getElementById('section-banner');
    this.bannerStep = document.getElementById('banner-step');
    this.bannerDev = document.getElementById('banner-devanagari');
    this.bannerTitle = document.getElementById('banner-title');
    this.bannerDesc = document.getElementById('banner-desc');
    this.bannerChips = document.getElementById('banner-hotspot-chips');
    this.prevSectionBtn = document.getElementById('prev-section-btn');
    this.nextSectionBtn = document.getElementById('next-section-btn');

    this.sceneLoader = document.getElementById('scene-loader');
    this.sceneLoaderText = document.getElementById('scene-loader-text');

    this.hotspotCard = document.getElementById('hotspot-card');
    this.cardDev = document.getElementById('card-devanagari');
    this.cardTitle = document.getElementById('card-english-title');
    this.cardStory = document.getElementById('card-story');
    this.cardFactNote = document.getElementById('card-fact-note');
    this.cardPhotoImg = document.getElementById('card-photo-img');
    this.cardPhotoCaption = document.getElementById('card-photo-caption');
    this.cardAudioLabel = document.getElementById('card-audio-label');

    this.audioPlayBtn = document.getElementById('audio-play-btn');
    this.audioSeek = document.getElementById('audio-seek');
    this.audioTime = document.getElementById('audio-time');
    this.audioMuteBtn = document.getElementById('audio-mute-btn');

    this.cardCounter = document.getElementById('card-counter');
    this.cardCloseBtn = document.getElementById('card-close-btn');
    this.cardPrevBtn = document.getElementById('card-prev-btn');
    this.cardNextBtn = document.getElementById('card-next-btn');

    this.aipanOverlay = document.getElementById('aipan-overlay');
    this.aipanPrevBtn = document.getElementById('aipan-prev-sec-btn');
    this.aipanNextBtn = document.getElementById('aipan-next-sec-btn');

    this.closingOverlay = document.getElementById('closing-overlay');
    this.closingPrevBtn = document.getElementById('closing-prev-btn');
    this.closingReplayBtn = document.getElementById('closing-replay-dusk-btn');
    this.closingRestartBtn = document.getElementById('closing-restart-btn');
  }

  _buildSectionMenu() {
    this.menuButtons = new Map();
    SECTIONS.forEach((sec, index) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'section-menu-btn';
      btn.textContent = `${index + 1}. ${sec.shortTitle}`;
      btn.dataset.sectionId = sec.id;
      btn.addEventListener('click', () => {
        this._closeMobileMenu();
        this.goToSection(sec.id);
      });
      li.appendChild(btn);
      this.menuList.appendChild(li);
      this.menuButtons.set(sec.id, btn);
    });
  }

  _bindEvents() {
    this.mobileMenuBtn.addEventListener('click', () => {
      const open = this.menuList.classList.toggle('is-open');
      this.mobileMenuBtn.setAttribute('aria-expanded', String(open));
    });

    this.brandHomeBtn.addEventListener('click', () => {
      this.setTimeMode('day');
      this.goToSection('arrival');
    });
    this.enterCourtyardBtn.addEventListener('click', () => this.goToSection('courtyard'));
    this.arrivalMinimizeBtn.addEventListener('click', () => this._setArrivalCardState('minimized'));
    this.arrivalCloseBtn.addEventListener('click', () => this._setArrivalCardState('closed'));
    this.arrivalExpandBtn.addEventListener('click', () => this._setArrivalCardState('open'));
    this.arrivalReopenBtn.addEventListener('click', () => this._setArrivalCardState('open'));
    this.arrivalDockEnterBtn.addEventListener('click', () => this.goToSection('courtyard'));
    this.arrivalTrailLinks.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.gotoSection) {
          this.goToSection(btn.dataset.gotoSection);
        }
      });
    });

    this.prevSectionBtn.addEventListener('click', () => {
      const idx = Math.max(0, this.currentSectionIdx - 1);
      this.goToSection(SECTIONS[idx].id);
    });

    this.nextSectionBtn.addEventListener('click', () => {
      const idx = Math.min(SECTIONS.length - 1, this.currentSectionIdx + 1);
      this.goToSection(SECTIONS[idx].id);
    });

    this.timeBtn.addEventListener('click', () => {
      const next = this.stage.timeMode === 'day' ? 'evening' : 'day';
      this.setTimeMode(next);
    });

    this.soundBtn.addEventListener('click', () => {
      const on = this.audio.toggle();
      this.soundBtn.setAttribute('aria-pressed', String(on));
      this.soundLabel.textContent = on ? 'Sound: On' : 'Sound: Off';
    });

    this.cardCloseBtn.addEventListener('click', () => this.closeHotspotCard());
    this.cardPrevBtn.addEventListener('click', () => this.stepHotspot(-1));
    this.cardNextBtn.addEventListener('click', () => this.stepHotspot(1));

    this.aipanPrevBtn.addEventListener('click', () => this.goToSection('village'));
    this.aipanNextBtn.addEventListener('click', () => this.goToSection('closing'));

    this.closingPrevBtn.addEventListener('click', () => {
      this.setTimeMode('day');
      this.goToSection('aipan');
    });
    this.closingReplayBtn.addEventListener('click', () => {
      this._scheduleClosingDusk();
    });
    this.closingRestartBtn.addEventListener('click', () => {
      this.setTimeMode('day');
      this.goToSection('arrival');
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.hotspotCard.hidden) {
        this.closeHotspotCard();
      } else if (e.key === 'Escape' && this.menuList.classList.contains('is-open')) {
        this._closeMobileMenu();
      } else if (
        e.key === 'Escape' &&
        SECTIONS[this.currentSectionIdx]?.id === 'arrival' &&
        !this.arrivalCard.hidden
      ) {
        this._setArrivalCardState('closed');
      }
    });
  }

  _bindAudioPlayerEvents() {
    this.audioPlayBtn.addEventListener('click', async () => {
      if (!this.fieldAudio.src) return;
      if (this.fieldAudio.paused) {
        try {
          await this.fieldAudio.play();
        } catch (err) {
          console.warn('Audio playback blocked:', err);
        }
      } else {
        this.fieldAudio.pause();
      }
    });

    this.audioMuteBtn.addEventListener('click', () => {
      this.fieldAudio.muted = !this.fieldAudio.muted;
      this.audioMuteBtn.setAttribute('aria-pressed', String(this.fieldAudio.muted));
      this.audioMuteBtn.textContent = this.fieldAudio.muted ? '🔇' : '🔊';
    });

    this.audioSeek.addEventListener('input', () => {
      this.isSeeking = true;
      const dur = this.fieldAudio.duration || 0;
      const previewSec = (Number(this.audioSeek.value) / 100) * dur;
      this.audioTime.textContent = `${formatSeconds(previewSec)} / ${formatSeconds(dur)}`;
    });

    this.audioSeek.addEventListener('change', () => {
      const dur = this.fieldAudio.duration || 0;
      if (dur > 0) {
        this.fieldAudio.currentTime = (Number(this.audioSeek.value) / 100) * dur;
      }
      this.isSeeking = false;
    });

    this.fieldAudio.addEventListener('loadedmetadata', () => {
      const dur = this.fieldAudio.duration || 0;
      this.audioTime.textContent = `0:00 / ${formatSeconds(dur)}`;
    });

    this.fieldAudio.addEventListener('timeupdate', () => {
      if (this.isSeeking) return;
      const dur = this.fieldAudio.duration || 0;
      const cur = this.fieldAudio.currentTime || 0;
      this.audioSeek.value = dur > 0 ? String((cur / dur) * 100) : '0';
      this.audioTime.textContent = `${formatSeconds(cur)} / ${formatSeconds(dur)}`;
    });

    this.fieldAudio.addEventListener('play', () => {
      this.audioPlayBtn.textContent = '❚❚';
      this.audioPlayBtn.setAttribute('aria-pressed', 'true');
      this.audioPlayBtn.setAttribute('aria-label', 'Pause field audio');
    });

    const resetPlayIcon = () => {
      this.audioPlayBtn.textContent = '▶';
      this.audioPlayBtn.setAttribute('aria-pressed', 'false');
      this.audioPlayBtn.setAttribute('aria-label', 'Play field audio');
    };
    this.fieldAudio.addEventListener('pause', resetPlayIcon);
    this.fieldAudio.addEventListener('ended', () => {
      resetPlayIcon();
      this.audioSeek.value = '0';
      this.fieldAudio.currentTime = 0;
    });
  }

  _stopFieldAudio() {
    this.fieldAudio.pause();
    this.audioPlayBtn.textContent = '▶';
    this.audioPlayBtn.setAttribute('aria-pressed', 'false');
    this.audioSeek.value = '0';
  }

  _scheduleClosingDusk() {
    if (this.duskTimer) {
      clearTimeout(this.duskTimer);
      this.duskTimer = null;
    }
    this.setTimeMode('day');
    this.duskTimer = setTimeout(() => {
      if (SECTIONS[this.currentSectionIdx].id === 'closing') {
        this.setTimeMode('evening');
      }
      this.duskTimer = null;
    }, 550);
  }

  _closeMobileMenu() {
    this.menuList.classList.remove('is-open');
    this.mobileMenuBtn.setAttribute('aria-expanded', 'false');
  }

  _setArrivalCardState(mode) {
    const isOpen = mode === 'open';
    const isMinimized = mode === 'minimized';
    const isClosed = mode === 'closed';
    this.arrivalCard.hidden = !isOpen;
    this.arrivalDock.hidden = !isMinimized;
    this.arrivalReopenBtn.hidden = !isClosed;
    this.arrivalOverlay.classList.toggle('is-free-view', !isOpen);
  }

  setBootProgress(percent, text) {
    const safePct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
    if (this.bootProgressFill) {
      this.bootProgressFill.style.width = `${safePct}%`;
    }
    if (this.bootPercentEl) {
      this.bootPercentEl.textContent = `${safePct}%`;
    }
    if (text && this.bootStatusEl) {
      this.bootStatusEl.textContent = text;
    }
  }

  markReady() {
    this.setBootProgress(100, 'Ready to enter');
    this.appShell.classList.add('is-ready');
  }

  setLoading(loading, text = 'Loading heritage assets…') {
    this.sceneLoader.hidden = !loading;
    this.sceneLoaderText.textContent = text;
  }

  setTimeMode(mode) {
    this.appShell.dataset.time = mode;
    this.stage.setTimeMode(mode);
    const isEvening = mode === 'evening';
    this.timeBtn.setAttribute('aria-pressed', String(isEvening));
    this.timeLabel.textContent = isEvening ? 'Evening' : 'Daylight';
    this.audio.setContext(SECTIONS[this.currentSectionIdx].id, mode);
  }

  async goToSection(sectionId, { skipStage = false } = {}) {
    const idx = SECTIONS.findIndex((s) => s.id === sectionId);
    if (idx === -1) return;
    this.currentSectionIdx = idx;
    const sec = SECTIONS[idx];

    if (this.duskTimer) {
      clearTimeout(this.duskTimer);
      this.duskTimer = null;
    }

    this.appShell.dataset.section = sec.id;
    this.closeHotspotCard();

    for (const [id, btn] of this.menuButtons.entries()) {
      if (id === sec.id) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    }

    this.arrivalOverlay.hidden = sec.id !== 'arrival';
    if (sec.id === 'arrival') {
      this._setArrivalCardState('open');
    }
    this.aipanOverlay.hidden = sec.id !== 'aipan';
    this.closingOverlay.hidden = sec.id !== 'closing';
    this.sectionBanner.hidden = sec.id === 'arrival' || sec.id === 'aipan' || sec.id === 'closing';

    if (!this.sectionBanner.hidden) {
      this.bannerStep.textContent = sec.stepLabel;
      this.bannerDev.textContent = sec.devanagari;
      this.bannerTitle.textContent = sec.title;
      this.bannerDesc.textContent = sec.description;
      this.prevSectionBtn.disabled = idx === 0;
      this.nextSectionBtn.disabled = idx === SECTIONS.length - 1;
      this._renderSectionChips(sec);
    }

    if (sec.id === 'closing') {
      this._scheduleClosingDusk();
    }

    this.audio.setContext(sec.id, this.stage.timeMode);
    if (!skipStage) {
      await this.stage.setSection(sec.id);
    }
  }

  _renderSectionChips(sec) {
    this.bannerChips.innerHTML = '';
    sec.hotspots.forEach((spotId) => {
      const spot = HOTSPOTS[spotId];
      if (!spot) return;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'banner-chip';
      chip.dataset.hotspotId = spotId;
      chip.textContent = spot.english.split('(')[0].trim();
      chip.classList.toggle('is-active', spotId === this.activeHotspotId);
      chip.addEventListener('click', () => this.openHotspot(spotId));
      this.bannerChips.appendChild(chip);
    });
  }

  openHotspot(hotspotId) {
    const spot = HOTSPOTS[hotspotId];
    if (!spot) return;
    this.activeHotspotId = hotspotId;

    this.cardDev.textContent = spot.devanagari;
    this.cardTitle.textContent = spot.english;
    this.cardStory.textContent = spot.story;
    if (spot.factNote) {
      this.cardFactNote.textContent = spot.factNote;
      this.cardFactNote.hidden = false;
    } else {
      this.cardFactNote.hidden = true;
    }
    this.cardPhotoImg.src = spot.photoUrl || '';
    this.cardPhotoImg.alt = spot.photoAlt || spot.english;
    this.cardPhotoCaption.textContent = spot.photoCaption;
    this.cardAudioLabel.textContent = spot.audioLabel;

    this._stopFieldAudio();
    this.audioTime.textContent = '0:00 / 0:06';
    if (spot.audioUrl) {
      this.fieldAudio.src = spot.audioUrl;
    }

    const sec = SECTIONS[this.currentSectionIdx];
    const list = sec.hotspots;
    const pos = list.indexOf(hotspotId);
    this.cardCounter.textContent = list.length ? `${pos + 1} of ${list.length}` : '';
    this.cardPrevBtn.disabled = list.length <= 1;
    this.cardNextBtn.disabled = list.length <= 1;

    this.hotspotCard.hidden = false;
    this.stage.focusHotspot(hotspotId);
    this._syncChipsActive();
    this.audio.playSoftBell(587.33);
  }

  closeHotspotCard() {
    this.activeHotspotId = null;
    this._stopFieldAudio();
    this.hotspotCard.hidden = true;
    this.stage.clearHotspotFocus();
    this._syncChipsActive();
  }

  stepHotspot(delta) {
    const sec = SECTIONS[this.currentSectionIdx];
    if (!sec.hotspots.length) return;
    const idx = sec.hotspots.indexOf(this.activeHotspotId);
    const nextIdx = (idx + delta + sec.hotspots.length) % sec.hotspots.length;
    this.openHotspot(sec.hotspots[nextIdx]);
  }

  _syncChipsActive() {
    this.bannerChips.querySelectorAll('.banner-chip').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.hotspotId === this.activeHotspotId);
    });
  }
}
