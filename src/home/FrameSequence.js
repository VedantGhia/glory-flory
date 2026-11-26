import data from './sequenceData.json';

// Draws the three graded clips as one scroll-scrubbed film on a canvas.
// - frames are blended (A at full, B at the fractional amount) so stepped
//   source footage and the clip joins read as continuous motion
// - clip 2 carries a slow pull-back so its box lands on clip 3's box at the cut
// - contact shadows are drawn here, in code, under whatever rests on the floor
export const FW = 1080;
export const FH = 1920;
const BG = '#dee1e7'; // #dde1e8 as decoded from the WebP frames
const FEATHER = 90;
const LEN = data.seq.length;
const SHEETS = Math.ceil(LEN / 2); // two consecutive frames per image, side by side

// cumulative weights -> scroll distance per step
const cum = [0];
for (let k = 1; k < LEN; k++) cum[k] = cum[k - 1] + data.w[k];
export const TOTAL_WEIGHT = cum[LEN - 1];
export const HERO_END_WEIGHT = cum[data.heroEnd];
export const SEQ_LENGTH = LEN;

/** weight position (0..TOTAL_WEIGHT) -> timeline position (0..LEN-1, fractional) */
export function weightToTimeline(wpos) {
  if (wpos <= 0) return 0;
  if (wpos >= TOTAL_WEIGHT) return LEN - 1;
  let lo = 0, hi = LEN - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (cum[mid] <= wpos) lo = mid; else hi = mid;
  }
  const span = cum[hi] - cum[lo] || 1;
  return lo + (wpos - cum[lo]) / span;
}

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

function frameTransform(f) {
  const c = data.c2;
  if (f < c.from || f > c.to) return null;
  const t = smooth((f - c.from) / (c.to - c.from));
  return { s: c.s0 + (c.s1 - c.s0) * t, ax: c.ax, ay: c.ay, dy: c.dy0 + (c.dy1 - c.dy0) * t };
}

export class FrameSequence {
  constructor(canvas, { hd }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.dir = hd ? 'seq/hd' : 'seq/sd';
    this.sheets = new Array(SHEETS);
    this.loadedSheet = new Uint8Array(SHEETS);
    this.state = { t: 0, glide: 0, layout: null };
    this.onFirst = null;
    this.destroyed = false;
  }

  src(sh) {
    return `${this.dir}/s${String(sh).padStart(3, '0')}.webp`;
  }

  isLoaded(k) {
    return this.loadedSheet[k >> 1] === 1;
  }

  load() {
    // first image, then a coarse pass so any scroll position has something
    // close to show, then fill in the rest
    const order = [];
    const seen = new Set();
    const push = (s) => { if (s >= 0 && s < SHEETS && !seen.has(s)) { seen.add(s); order.push(s); } };
    push(0);
    for (let s = 0; s < SHEETS; s += 6) push(s);
    for (let s = 0; s < SHEETS; s += 2) push(s);
    for (let s = 0; s < SHEETS; s++) push(s);
    let i = 0;
    const next = () => {
      if (this.destroyed || i >= order.length) return;
      const sh = order[i++];
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (this.destroyed) return;
        this.sheets[sh] = img;
        this.loadedSheet[sh] = 1;
        if (sh === 0 && this.onFirst) this.onFirst();
        if (Math.abs(sh * 2 - this.state.t) < 4) this.draw();
        next();
      };
      img.onerror = next;
      img.src = this.src(sh);
    };
    for (let c = 0; c < 4; c++) next();
  }

  nearest(k) {
    if (this.isLoaded(k)) return k;
    for (let d = 1; d < LEN; d++) {
      if (k - d >= 0 && this.isLoaded(k - d)) return k - d;
      if (k + d < LEN && this.isLoaded(k + d)) return k + d;
    }
    return -1;
  }

  resize(w, h, dpr) {
    this.w = w; this.h = h; this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.draw();
  }

  set(t, glide, layout) {
    this.state.t = t;
    this.state.glide = glide;
    this.state.layout = layout;
    this.draw();
  }

  // base placement of the 9:16 film in the viewport, plus the bestseller glide
  placement() {
    const { w, h } = this;
    const { glide, layout } = this.state;
    const portrait = w / h < 0.75;
    let s = portrait ? Math.max(w / FW, h / FH) : h / FH;
    let cx = w / 2;
    let cy = h / 2;
    if (layout && glide > 0) {
      const g = layout.ease(glide);
      // anchor = the resting tube's centre in film space
      const ax = 540, ay = 1100;
      const startX = cx + (ax - FW / 2) * s;
      const startY = cy + (ay - FH / 2) * s;
      const tx = startX + (layout.x * w - startX) * g;
      const ty = startY + (layout.y * h - startY) * g;
      const ns = s * (1 + (layout.scale - 1) * g);
      cx = tx - (ax - FW / 2) * ns;
      cy = ty - (ay - FH / 2) * ns;
      s = ns;
    }
    return { s, x: cx - (FW * s) / 2, y: cy - (FH * s) / 2 };
  }

  drawFrame(k, alpha) {
    const ctx = this.ctx;
    const img = this.sheets[k >> 1];
    if (!img) return;
    const sw = img.naturalWidth / 2;
    const sh = img.naturalHeight;
    const tr = frameTransform(data.seq[k]);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (tr) {
      ctx.translate(tr.ax, tr.ay + tr.dy);
      ctx.scale(tr.s, tr.s);
      ctx.translate(-tr.ax, -tr.ay);
    }
    ctx.drawImage(img, (k & 1) * sw, 0, sw, sh, 0, 0, FW, FH);
    ctx.restore();
  }

  drawShadows(k, alpha) {
    const list = data.shadows[k];
    if (!list || !list.length) return;
    const ctx = this.ctx;
    const tr = frameTransform(data.seq[k]);
    const floor = data.floor[k];
    for (const [cx, hw, bottom] of list) {
      const contact = clamp01(1 - Math.abs(bottom - floor) / 150);
      if (contact <= 0.01) continue;
      let x = cx, y = bottom, r = hw * 1.35;
      if (tr) {
        x = tr.ax + (x - tr.ax) * tr.s;
        y = tr.ay + (y - tr.ay) * tr.s + tr.dy;
        r *= tr.s;
      }
      ctx.save();
      ctx.globalAlpha = alpha * contact;
      ctx.globalCompositeOperation = 'multiply';
      ctx.translate(x, y - r * 0.03);
      ctx.scale(1, 0.13);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, 'rgba(92, 80, 98, 0.55)');
      g.addColorStop(0.45, 'rgba(120, 110, 128, 0.28)');
      g.addColorStop(1, 'rgba(221, 225, 232, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  draw() {
    if (!this.w || this.destroyed) return;
    const ctx = this.ctx;
    const { t } = this.state;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const a = Math.floor(t);
    const b = Math.min(a + 1, LEN - 1);
    const frac = t - a;
    const ka = this.nearest(a);
    if (ka < 0) return;
    const kb = this.isLoaded(b) ? b : ka;
    const p = this.placement();
    ctx.setTransform(this.dpr * p.s, 0, 0, this.dpr * p.s, this.dpr * p.x, this.dpr * p.y);
    ctx.imageSmoothingQuality = 'high';
    this.drawFrame(ka, 1);
    if (kb !== ka && frac > 0.001) this.drawFrame(kb, frac);
    this.drawShadows(ka, 1 - frac);
    if (kb !== ka) this.drawShadows(kb, frac);
    this.feather();
  }

  // soften the film's edges into the page so it never reads as a rectangle
  feather() {
    const ctx = this.ctx;
    if (!this.edges) {
      const mk = (x0, y0, x1, y1) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, 'rgba(222,225,231,1)');
        g.addColorStop(1, 'rgba(222,225,231,0)');
        return g;
      };
      this.edges = [
        [mk(0, 0, FEATHER, 0), 0, 0, FEATHER, FH],
        [mk(FW, 0, FW - FEATHER, 0), FW - FEATHER, 0, FEATHER, FH],
        [mk(0, 0, 0, FEATHER), 0, 0, FW, FEATHER],
        [mk(0, FH, 0, FH - FEATHER), 0, FH - FEATHER, FW, FEATHER],
      ];
    }
    for (const [g, x, y, w, h] of this.edges) {
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
    }
  }

  /** blur amount (px) to mask the clip 2 -> 3 cut, peaks mid-join */
  joinBlur(t) {
    const j = data.joins[1];
    const d = Math.abs(t - (j - 0.5));
    return d > 1.4 ? 0 : 5 * smooth(1 - d / 1.4);
  }

  destroy() {
    this.destroyed = true;
    this.sheets = [];
  }
}
