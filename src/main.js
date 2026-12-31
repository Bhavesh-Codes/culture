import './styles/main.css';
import { HeritageStage } from './scene/HeritageStage.js';
import { AudioController } from './ui/AudioController.js';
import { AipanCanvas } from './ui/AipanCanvas.js';
import { HeritageUI } from './ui/HeritageUI.js';

const audio = new AudioController();

const aipan = new AipanCanvas({
  canvas: document.getElementById('aipan-canvas'),
  motifNameEl: document.getElementById('aipan-motif-name'),
  motifDescEl: document.getElementById('aipan-motif-desc'),
  refImgEl: document.getElementById('aipan-ref-img'),
  refCaptionEl: document.getElementById('aipan-ref-caption'),
  guideBtn: document.getElementById('aipan-guide-btn'),
  demoBtn: document.getElementById('aipan-demo-btn'),
  undoBtn: document.getElementById('aipan-undo-btn'),
  clearBtn: document.getElementById('aipan-clear-btn'),
  tabButtons: Array.from(document.querySelectorAll('.motif-tab')),
});

let ui = null;

const stage = new HeritageStage({
  canvas: document.getElementById('heritage-canvas'),
  hotspotLayer: document.getElementById('hotspot-layer'),
  onHotspotSelect: (id) => ui?.openHotspot(id),
  onLoadingChange: (loading, text) => ui?.setLoading(loading, text),
  onBootProgress: (pct, text) => ui?.setBootProgress(pct, text),
});

ui = new HeritageUI({ stage, audio, aipan });
stage.initBaseHouse().finally(() => {
  ui.setBootProgress(100, 'Ready to enter');
  requestAnimationFrame(() => {
    setTimeout(() => ui.markReady(), 120);
  });
});
