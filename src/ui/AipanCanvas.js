/**
 * Interactive Aipan Tracing Studio (Section 6)
 * Allows mouse, touch, stylus, and keyboard demo tracing of rice-paste (biswar)
 * motifs on a geru-red ochre surface.
 */

const MOTIFS = {
  vasudhara: {
    name: 'Vasudhara (वसुधारा)',
    desc: 'Flowing vertical and arched lines paired with sacred dots — drawn on thresholds and shrine walls to welcome abundance and steady grace.',
    buildGuides(size) {
      const m = size * 0.14;
      const w = size - m * 2;
      const cols = 5;
      const paths = [];
      const dots = [];
      // Top & bottom border lines
      paths.push([[m, m], [size - m, m]]);
      paths.push([[m, size - m], [size - m, size - m]]);
      // Vertical pillars and hanging garland arcs
      for (let i = 0; i <= cols; i++) {
        const x = m + (w / cols) * i;
        paths.push([[x, m + 18], [x, size - m - 18]]);
        if (i < cols) {
          const xNext = m + (w / cols) * (i + 1);
          const cx = (x + xNext) / 2;
          const arcPts = [];
          for (let t = 0; t <= 16; t++) {
            const ang = (t / 16) * Math.PI;
            arcPts.push([
              cx - Math.cos(ang) * (w / cols) * 0.44,
              m + 42 + Math.sin(ang) * 58,
            ]);
          }
          paths.push(arcPts);
          dots.push([cx, m + 122], [cx - 18, m + 158], [cx + 18, m + 158], [cx, m + 194]);
        }
      }
      return { paths, dots };
    },
  },
  chowk: {
    name: 'Ashtadal Kamal Chowk (अष्टदल कमल)',
    desc: 'An eight-petalled geometric lotus framed by concentric threshold squares and protective corner triangles.',
    buildGuides(size) {
      const c = size / 2;
      const rOuter = size * 0.36;
      const rInner = size * 0.14;
      const paths = [];
      const dots = [];
      // Outer square frame
      const sq = size * 0.38;
      paths.push([
        [c - sq, c - sq],
        [c + sq, c - sq],
        [c + sq, c + sq],
        [c - sq, c + sq],
        [c - sq, c - sq],
      ]);
      // Inner circle
      const circle = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        circle.push([c + Math.cos(a) * rInner, c + Math.sin(a) * rInner]);
      }
      paths.push(circle);
      // 8 lotus petals / rays
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const aL = a - 0.18;
        const aR = a + 0.18;
        paths.push([
          [c + Math.cos(aL) * rInner, c + Math.sin(aL) * rInner],
          [c + Math.cos(a) * rOuter, c + Math.sin(a) * rOuter],
          [c + Math.cos(aR) * rInner, c + Math.sin(aR) * rInner],
        ]);
        dots.push([c + Math.cos(a + Math.PI / 8) * (rOuter * 0.78), c + Math.sin(a + Math.PI / 8) * (rOuter * 0.78)]);
      }
      dots.push([c, c]);
      return { paths, dots };
    },
  },
  border: {
    name: 'Kholi Triangle Border (ऐपण पट्टी)',
    desc: 'Alternating pointed triangles with central dots between crisp double parallel bands — echoing the entry step border on the house.',
    buildGuides(size) {
      const m = size * 0.1;
      const yTop = size * 0.3;
      const yBot = size * 0.7;
      const paths = [
        [[m, yTop - 16], [size - m, yTop - 16]],
        [[m, yTop], [size - m, yTop]],
        [[m, yBot], [size - m, yBot]],
        [[m, yBot + 16], [size - m, yBot + 16]],
      ];
      const dots = [];
      const count = 6;
      const step = (size - m * 2) / count;
      const triPts = [];
      for (let i = 0; i <= count; i++) {
        const x = m + i * step;
        triPts.push([x, i % 2 === 0 ? yBot - 14 : yTop + 14]);
        if (i < count) {
          const cx = x + step * 0.5;
          const cy = i % 2 === 0 ? (yTop + yBot) * 0.54 : (yTop + yBot) * 0.46;
          dots.push([cx, cy]);
        }
      }
      paths.push(triPts);
      return { paths, dots };
    },
  },
};

export class AipanCanvas {
  constructor({
    canvas,
    motifNameEl,
    motifDescEl,
    coveragePctEl,
    coverageFillEl,
    guideBtn,
    demoBtn,
    undoBtn,
    clearBtn,
    tabButtons,
  }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.motifNameEl = motifNameEl;
    this.motifDescEl = motifDescEl;
    this.coveragePctEl = coveragePctEl;
    this.coverageFillEl = coverageFillEl;
    this.guideBtn = guideBtn;
    this.demoBtn = demoBtn;
    this.undoBtn = undoBtn;
    this.clearBtn = clearBtn;
    this.tabButtons = tabButtons;

    this.size = canvas.width;
    this.motifKey = 'vasudhara';
    this.showGuide = true;
    this.strokes = [];
    this.activeStroke = null;
    this.isDrawing = false;
    this.demoAnimId = null;
    this.samplePoints = [];

    this._bindEvents();
    this.setMotif('vasudhara');
  }

  _bindEvents() {
    this.tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setMotif(btn.dataset.motif);
      });
    });

    this.guideBtn.addEventListener('click', () => {
      this.showGuide = !this.showGuide;
      this.guideBtn.setAttribute('aria-pressed', String(this.showGuide));
      this.guideBtn.textContent = this.showGuide ? 'Guide: Shown' : 'Guide: Hidden';
      this.render();
    });

    this.undoBtn.addEventListener('click', () => {
      this._cancelDemo();
      this.strokes.pop();
      this.render();
      this._updateCoverage();
    });

    this.clearBtn.addEventListener('click', () => {
      this._cancelDemo();
      this.strokes = [];
      this.render();
      this._updateCoverage();
    });

    this.demoBtn.addEventListener('click', () => {
      this.playDemo();
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this._cancelDemo();
      this.canvas.setPointerCapture(e.pointerId);
      const pt = this._toCanvasCoords(e);
      this.isDrawing = true;
      this.activeStroke = [pt];
      this.strokes.push(this.activeStroke);
      this.render();
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.isDrawing || !this.activeStroke) return;
      const pt = this._toCanvasCoords(e);
      const prev = this.activeStroke[this.activeStroke.length - 1];
      if (!prev || Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) >= 2.5) {
        this.activeStroke.push(pt);
        this.render();
      }
    });

    const endStroke = () => {
      if (!this.isDrawing) return;
      this.isDrawing = false;
      this.activeStroke = null;
      this._updateCoverage();
    };

    this.canvas.addEventListener('pointerup', endStroke);
    this.canvas.addEventListener('pointercancel', endStroke);
  }

  _toCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.size / rect.width;
    const scaleY = this.size / rect.height;
    return [
      (e.clientX - rect.left) * scaleX,
      (e.clientY - rect.top) * scaleY,
    ];
  }

  setMotif(key) {
    this._cancelDemo();
    this.motifKey = MOTIFS[key] ? key : 'vasudhara';
    this.strokes = [];

    const motif = MOTIFS[this.motifKey];
    this.guides = motif.buildGuides(this.size);
    this._buildSamplePoints();

    this.motifNameEl.textContent = motif.name;
    this.motifDescEl.textContent = motif.desc;
    this.tabButtons.forEach((btn) => {
      const active = btn.dataset.motif === this.motifKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    this.render();
    this._updateCoverage();
  }

  _buildSamplePoints() {
    this.samplePoints = [];
    for (const path of this.guides.paths) {
      for (let i = 0; i < path.length - 1; i++) {
        const [x0, y0] = path[i];
        const [x1, y1] = path[i + 1];
        const dist = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.floor(dist / 14));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          this.samplePoints.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
        }
      }
    }
    for (const d of this.guides.dots) {
      this.samplePoints.push(d);
    }
  }

  _updateCoverage() {
    if (!this.samplePoints.length) return;
    let hit = 0;
    const tol = 20;
    for (const [sx, sy] of this.samplePoints) {
      let covered = false;
      for (const stroke of this.strokes) {
        for (const [px, py] of stroke) {
          if (Math.hypot(px - sx, py - sy) <= tol) {
            covered = true;
            break;
          }
        }
        if (covered) break;
      }
      if (covered) hit++;
    }
    const pct = Math.min(100, Math.round((hit / this.samplePoints.length) * 100));
    this.coveragePctEl.textContent = `${pct}%`;
    this.coverageFillEl.style.width = `${pct}%`;
  }

  _cancelDemo() {
    if (this.demoAnimId) {
      cancelAnimationFrame(this.demoAnimId);
      this.demoAnimId = null;
    }
  }

  playDemo() {
    this._cancelDemo();
    this.strokes = [];
    const queue = [];
    for (const path of this.guides.paths) {
      const dense = [];
      for (let i = 0; i < path.length - 1; i++) {
        const [x0, y0] = path[i];
        const [x1, y1] = path[i + 1];
        const segs = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8));
        for (let s = 0; s <= segs; s++) {
          const t = s / segs;
          dense.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]);
        }
      }
      queue.push(dense);
    }
    for (const [dx, dy] of this.guides.dots) {
      queue.push([[dx, dy], [dx + 0.5, dy + 0.5]]);
    }

    let sIdx = 0;
    let pIdx = 0;
    const step = () => {
      if (sIdx >= queue.length) {
        this.demoAnimId = null;
        this._updateCoverage();
        return;
      }
      if (pIdx === 0) this.strokes.push([]);
      const src = queue[sIdx];
      const chunk = 3;
      for (let k = 0; k < chunk && pIdx < src.length; k++, pIdx++) {
        this.strokes[this.strokes.length - 1].push(src[pIdx]);
      }
      if (pIdx >= src.length) {
        sIdx++;
        pIdx = 0;
      }
      this.render();
      this._updateCoverage();
      this.demoAnimId = requestAnimationFrame(step);
    };
    this.demoAnimId = requestAnimationFrame(step);
  }

  render() {
    const ctx = this.ctx;
    const s = this.size;

    // Geru ochre wash background with subtle earthy vignette
    const grad = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.1, s * 0.5, s * 0.5, s * 0.72);
    grad.addColorStop(0, '#9c3827');
    grad.addColorStop(1, '#7a2618');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    // Subtle geru frame border
    ctx.strokeStyle = 'rgba(244, 241, 232, 0.28)';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, s - 28, s - 28);

    // Faint dotted guide
    if (this.showGuide && this.guides) {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 241, 232, 0.34)';
      ctx.lineWidth = 4;
      ctx.setLineDash([7, 7]);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const path of this.guides.paths) {
        if (path.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(path[0][0], path[0][1]);
        for (let i = 1; i < path.length; i++) {
          ctx.lineTo(path[i][0], path[i][1]);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(244, 241, 232, 0.38)';
      for (const [dx, dy] of this.guides.dots) {
        ctx.beginPath();
        ctx.arc(dx, dy, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // User biswar (rice-paste) strokes
    ctx.save();
    ctx.strokeStyle = '#f6f2e7';
    ctx.fillStyle = '#f6f2e7';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of this.strokes) {
      if (stroke.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke[0][0], stroke[0][1], 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (stroke.length > 1) {
        ctx.beginPath();
        ctx.moveTo(stroke[0][0], stroke[0][1]);
        for (let i = 1; i < stroke.length; i++) {
          ctx.lineTo(stroke[i][0], stroke[i][1]);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
