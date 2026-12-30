import { HOTSPOTS, SECTIONS } from '../data/heritageData.js';

export class HeritageUI {
  constructor({ stage, audio, aipan }) {
    this.stage = stage;
    this.audio = audio;
    this.aipan = aipan;

    this.currentSectionIdx = 0;
    this.activeHotspotId = null;

    this._cacheElements();
    this._buildSectionMenu();
    this._bindEvents();
    this.goToSection('arrival', { skipStage: true });
  }

  _cacheElements() {
    this.appShell = document.getElementById('app');
    this.menuList = document.getElementById('section-menu-list');
    this.mobileMenuBtn = document.getElementById('mobile-menu-toggle');
    this.brandHomeBtn = document.getElementById('brand-home-btn');

    this.timeBtn = document.getElementById('time-toggle-btn');
    this.timeLabel = document.getElementById('time-toggle-label');
    this.soundBtn = document.getElementById('sound-toggle-btn');
    this.soundLabel = document.getElementById('sound-toggle-label');

    this.arrivalOverlay = document.getElementById('arrival-overlay');
    this.enterCourtyardBtn = document.getElementById('enter-courtyard-btn');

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
    this.cardAudioPlayer = document.getElementById('card-audio-player');
    this.cardCounter = document.getElementById('card-counter');
    this.cardCloseBtn = document.getElementById('card-close-btn');
    this.cardPrevBtn = document.getElementById('card-prev-btn');
    this.cardNextBtn = document.getElementById('card-next-btn');

    this.aipanOverlay = document.getElementById('aipan-overlay');
    this.aipanPrevBtn = document.getElementById('aipan-prev-sec-btn');
    this.aipanNextBtn = document.getElementById('aipan-next-sec-btn');

    this.closingOverlay = document.getElementById('closing-overlay');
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

    this.brandHomeBtn.addEventListener('click', () => this.goToSection('arrival'));
    this.enterCourtyardBtn.addEventListener('click', () => this.goToSection('courtyard'));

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

    this.closingReplayBtn.addEventListener('click', () => {
      this.setTimeMode('day');
      setTimeout(() => this.setTimeMode('evening'), 450);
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
      }
    });
  }

  _closeMobileMenu() {
    this.menuList.classList.remove('is-open');
    this.mobileMenuBtn.setAttribute('aria-expanded', 'false');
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

    this.appShell.dataset.section = sec.id;
    this.closeHotspotCard();

    for (const [id, btn] of this.menuButtons.entries()) {
      if (id === sec.id) btn.setAttribute('aria-current', 'step');
      else btn.removeAttribute('aria-current');
    }

    this.arrivalOverlay.hidden = sec.id !== 'arrival';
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
      // Closing sequence gently transitions from day to evening with lit windows
      this.setTimeMode('day');
      setTimeout(() => {
        if (SECTIONS[this.currentSectionIdx].id === 'closing') {
          this.setTimeMode('evening');
        }
      }, 650);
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
    if (this.cardAudioPlayer) {
      this.cardAudioPlayer.pause();
      this.cardAudioPlayer.src = spot.audioUrl || '';
      this.cardAudioPlayer.load();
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
    if (this.cardAudioPlayer) {
      this.cardAudioPlayer.pause();
    }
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
