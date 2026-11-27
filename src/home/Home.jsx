import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FrameSequence, TOTAL_WEIGHT, HERO_END_WEIGHT, weightToTimeline } from './FrameSequence.js';
import { PetalField } from './PetalField.js';
import { LOGO_PARTS, LOGO_SIZE, LOGO_RATIO } from '../components/Brand.jsx';
import { PRODUCTS, CATEGORIES, bySlug, formatPrice, fullName } from '../data/products.js';
import { useCart } from '../lib/cart.jsx';
import { hrefFor } from '../lib/router.js';
import { useReveal } from '../lib/reveal.js';
import Reviews from './Reviews.jsx';
import PopUp from './PopUp.jsx';

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function bestLayout(w, h) {
  if (w / h < 0.75) return { mode: 'portrait', x: 0.5, y: 0.3, scale: 0.6, ease: easeInOut };
  if (w < 1000) return { mode: 'narrow', x: 0.27, y: 0.52, scale: 0.9, ease: easeInOut };
  return { mode: 'wide', x: 0.29, y: 0.5, scale: 1, ease: easeInOut };
}

export default function Home({ navRef }) {
  const seqRef = useRef(null);
  const stageRef = useRef(null);
  const filmRef = useRef(null);
  const backRef = useRef(null);
  const frontRef = useRef(null);
  const cueRef = useRef(null);
  const bestRef = useRef(null);
  const pageRef = useRef(null);
  const [front, setFront] = useState(null);
  const bestseller = bySlug('liquid-wand-blush');
  const { add } = useCart();
  useReveal(pageRef);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const stage = stageRef.current;
    const section = seqRef.current;
    const film = filmRef.current;
    const best = bestRef.current;
    const cue = cueRef.current;
    if (!nav || !stage || !front) return undefined;
    const mark = nav.querySelector('.brand-mark');
    const brandBox = nav.querySelector('.nav-brand-box');
    const links = nav.querySelector('.nav-links');
    const reduced = reducedMotion();

    const hd = Math.max(window.innerWidth, window.innerHeight) * Math.min(window.devicePixelRatio || 1, 2) > 1500;
    const seq = new FrameSequence(film, { hd });
    seq.load();

    let petals = null;
    try {
      petals = new PetalField(backRef.current, front, { reduced });
    } catch {
      petals = null; // no WebGL: the hero still works without petals
    }

    const m = { vh: 0, vw: 0, framesPx: 0, glidePx: 0, holdPx: 0, heroW: 0, dx: 0, dy: 0, sEnd: 1, linksDx: 0, layout: null };
    const state = { pos: 0, heroP: -1, glide: -1, blur: -1, settled: null, solid: null, petalsOn: false };
    const bestItems = Array.from(best.querySelectorAll('[data-best]'));

    function measure() {
      const vw = window.innerWidth;
      const vh = stage.clientHeight || window.innerHeight;
      m.vw = vw; m.vh = vh;
      const portrait = vw / vh < 0.75;
      m.framesPx = vh * (portrait ? 4.8 : 5.4);
      m.glidePx = vh * 1.2;
      m.holdPx = vh * 0.4;
      section.style.height = `${vh + m.framesPx + m.glidePx + m.holdPx}px`;
      // the wordmark: native at hero size, scaled down into the nav slot
      m.heroW = vw < 700 ? vw * 0.82 : Math.min(vw * 0.56, 820);
      mark.style.width = `${m.heroW}px`;
      const boxRect = brandBox.getBoundingClientRect();
      const heroH = m.heroW * LOGO_RATIO;
      m.dx = vw / 2 - m.heroW / 2 - boxRect.left;
      m.dy = vh * 0.5 - heroH / 2 - boxRect.top;
      m.sEnd = boxRect.width / m.heroW;
      links.style.transform = 'none';
      const lr = links.getBoundingClientRect();
      m.linksDx = vw / 2 - (lr.left + lr.width / 2);
      m.layout = bestLayout(vw, vh);
      best.dataset.mode = m.layout.mode;
      seq.resize(vw, vh, Math.min(window.devicePixelRatio || 1, 2));
      petals?.resize(vw, vh);
      state.heroP = -1; state.glide = -1;
      render(state.pos);
    }

    function render(pos) {
      state.pos = pos;
      const wpos = clamp01(pos / m.framesPx) * TOTAL_WEIGHT;
      const t = weightToTimeline(wpos);
      const heroP = clamp01(wpos / HERO_END_WEIGHT);
      const glide = clamp01((pos - m.framesPx) / m.glidePx);
      seq.set(t, glide, m.layout);

      const blur = reduced ? 0 : Math.round(seq.joinBlur(t) * 10) / 10;
      if (blur !== state.blur) {
        film.style.filter = blur > 0.05 ? `blur(${blur}px)` : '';
        state.blur = blur;
      }

      if (heroP !== state.heroP) {
        state.heroP = heroP;
        const e = easeInOut(heroP);
        const s = 1 + (m.sEnd - 1) * e;
        mark.style.transform = `translate3d(${m.dx * (1 - e)}px, ${m.dy * (1 - e)}px, 0) scale(${s})`;
        links.style.transform = `translate3d(${m.linksDx * (1 - e)}px, 0, 0)`;
        cue.style.opacity = String(clamp01(1 - heroP * 5));
        const settled = heroP >= 1;
        if (settled !== state.settled) {
          state.settled = settled;
          nav.classList.toggle('nav--settled', settled);
        }
        if (petals) {
          petals.scatter = clamp01(heroP * 1.25);
          const on = petals.scatter < 1;
          front.style.visibility = on ? 'visible' : 'hidden';
          backRef.current.style.visibility = on ? 'visible' : 'hidden';
          if (on !== state.petalsOn) {
            state.petalsOn = on;
            if (on && !document.hidden) petals.start();
            else petals.stop();
          }
          if (reduced && on) petals.render(0);
        }
      }

      const solid = pos >= m.framesPx + m.glidePx + m.holdPx - 2;
      if (solid !== state.solid) {
        state.solid = solid;
        nav.classList.toggle('nav--solid', solid);
      }

      if (glide !== state.glide) {
        state.glide = glide;
        best.style.pointerEvents = glide > 0.65 ? 'auto' : 'none';
        best.style.visibility = glide > 0 ? 'visible' : 'hidden';
        bestItems.forEach((el, i) => {
          const local = clamp01((glide - 0.35 - i * 0.07) / 0.4);
          const k = easeOut(local);
          el.style.opacity = String(k);
          el.style.transform = reduced ? 'none' : `translate3d(0, ${(1 - k) * 28}px, 0)`;
        });
      }
    }

    // --- the intro: deconstructed mark assembles into the wordmark ---
    const intro = gsap.timeline({ paused: true });
    const units = ['G', 'lo1', 'F', 'lo2'];
    const W = () => m.heroW;
    const H = () => m.heroW * LOGO_RATIO;
    function flip(from, to) {
      // transform that maps rect `from` onto rect `to` (origin top-left), in px
      return {
        x: ((to.x - from.x) / LOGO_SIZE.w) * W(),
        y: ((to.y - from.y) / LOGO_SIZE.h) * H(),
        scaleX: to.w / from.w,
        scaleY: to.h / from.h,
      };
    }
    const q = (sel) => mark.querySelector(sel);
    const inkEls = units.map((u) => q(`[data-part="${u}"] .brand-ink`));
    const goldEls = units.map((u) => q(`[data-part="${u}"] .brand-gold`));
    const ryEls = ['ry1', 'ry2'].map((u) => q(`[data-part="${u}"] .brand-gold`));
    const linkEls = Array.from(links.children);

    if (reduced) {
      gsap.set(inkEls, { autoAlpha: 0 });
      intro.fromTo(mark, { opacity: 0 }, { opacity: 1, duration: 0.5 });
      intro.fromTo([...linkEls, cue], { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.2);
      intro.call(() => { if (petals) petals.intro = 1; petals?.render(0); });
    } else {
      gsap.set(inkEls, { transformOrigin: '0 0', autoAlpha: 0, y: 14 });
      units.forEach((u, i) => {
        const p = LOGO_PARTS[u];
        gsap.set(goldEls[i], { transformOrigin: '0 0', autoAlpha: 0, ...flip(p.gold, p.ink) });
      });
      gsap.set(ryEls, { autoAlpha: 0, x: -18 });
      gsap.set(linkEls, { autoAlpha: 0, y: -8 });
      gsap.set(cue, { autoAlpha: 0 });
      intro.to(inkEls, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 });
      const T0 = 1.05;
      units.forEach((u, i) => {
        const p = LOGO_PARTS[u];
        const at = T0 + i * 0.07;
        intro.to(inkEls[i], { ...flip(p.ink, p.gold), duration: 1.25, ease: 'power3.inOut' }, at);
        intro.to(inkEls[i], { autoAlpha: 0, duration: 0.5, ease: 'power1.inOut' }, at + 0.42);
        intro.to(goldEls[i], { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 1.25, ease: 'power3.inOut' }, at);
        intro.to(goldEls[i], { autoAlpha: 1, duration: 0.5, ease: 'power1.inOut' }, at + 0.38);
        intro.fromTo([inkEls[i], goldEls[i]], { filter: 'blur(0px)' }, { filter: 'blur(3px)', duration: 0.32, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at + 0.34);
      });
      intro.to(ryEls, { autoAlpha: 1, x: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, T0 + 0.9);
      intro.to(linkEls, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06 }, T0 + 1.25);
      intro.to(cue, { autoAlpha: 1, duration: 0.6 }, T0 + 1.6);
      intro.to(petals || {}, { intro: 1, duration: 2.2, ease: 'power2.out' }, T0 + 1.0);
    }
    intro.eventCallback('onComplete', () => {
      gsap.set([...inkEls, ...goldEls], { clearProps: 'filter' });
    });

    measure();
    mark.dataset.assemble = 'running';
    nav.classList.add('is-ready');

    // start the intro once the letter images are ready
    const imgs = Array.from(mark.querySelectorAll('img'));
    Promise.all(imgs.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => {})))).then(() => {
      if (state.pos > 4) intro.progress(1);
      else intro.play();
      petals?.start();
      state.petalsOn = true;
    });

    // scroll -> film position, smoothed
    const proxy = { pos: 0 };
    const tween = gsap.to(proxy, {
      pos: () => m.framesPx + m.glidePx + m.holdPx,
      ease: 'none',
      onUpdate: () => render(proxy.pos),
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reduced ? true : 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (self.progress > 0.002 && intro.progress() < 1) intro.progress(1);
        },
      },
    });

    // pointer for the petals
    const onMove = (e) => {
      if (!petals || reduced) return;
      petals.setPointer((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    const onVis = () => {
      if (!petals) return;
      if (document.hidden) petals.stop();
      else if (state.petalsOn) petals.start();
    };
    document.addEventListener('visibilitychange', onVis);

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const onResize = () => {
      // ignore the small height changes of mobile browser bars
      if (Math.abs(window.innerWidth - lastW) < 2 && Math.abs(window.innerHeight - lastH) < 140) return;
      lastW = window.innerWidth; lastH = window.innerHeight;
      measure();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      tween.scrollTrigger?.kill();
      tween.kill();
      intro.kill();
      seq.destroy();
      petals?.dispose();
      mark.style.transform = '';
      mark.style.width = '';
      links.style.transform = '';
      gsap.set([...inkEls, ...goldEls, ...ryEls, ...linkEls, mark], { clearProps: 'all' });
      mark.dataset.assemble = 'done';
      nav.classList.remove('nav--settled', 'nav--solid', 'is-ready');
    };
  }, [navRef, front]);

  return (
    <div ref={pageRef}>
      <section className="seq" ref={seqRef} aria-labelledby="home-title">
        <div className="stage" ref={stageRef}>
          <h1 id="home-title" className="sr-only">Glory Flory: colour for lips, cheeks and face</h1>
          <canvas className="film" ref={filmRef} aria-hidden="true" />
          <canvas className="petals petals--back" ref={backRef} aria-hidden="true" />
          <div className="cue" ref={cueRef} aria-hidden="true">
            <span>Scroll</span>
            <span className="cue-track"><span className="cue-dot" /></span>
          </div>
          <div className="best" ref={bestRef} aria-labelledby="best-title">
            <div className="best-copy">
              <h2 id="best-title" data-best>
                <a href={hrefFor('product', bestseller.slug)}>{bestseller.name}</a>
              </h2>
              <p className="best-lede" data-best>
                Our bestseller. {bestseller.short}
              </p>
              <p className="best-meta" data-best>
                <span>{bestseller.shade}</span>
                <span>{bestseller.size}</span>
                <span className="price">{formatPrice(bestseller.price)}</span>
              </p>
              <div className="best-actions" data-best>
                <button type="button" className="btn" onClick={() => add(bestseller.slug)}>
                  Add to bag
                </button>
                <a className="btn btn--quiet" href={hrefFor('shop')}>
                  Explore our other products
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      {createPortal(<canvas className="petals petals--front" ref={setFront} aria-hidden="true" />, document.body)}
      <ShadeExplorer />
      <Collection />
      <PopUp />
      <Reviews />
      <IngredientsTeaser />
    </div>
  );
}

const SHADE_ORDER = [
  'liquid-wand-blush',
  'blush-brush-stick-raspberry',
  'blush-brush-stick-dusty-rose',
  'lip-oil-balm',
  'matte-liquid-lipstick-icon',
  'matte-liquid-lipstick-bomb',
  'blurring-compact-sun-kissed',
].map(bySlug);

function ShadeExplorer() {
  const [i, setI] = useState(0);
  const p = SHADE_ORDER[i];
  const refs = useRef([]);
  useEffect(() => {
    SHADE_ORDER.forEach((s) => {
      [s.images[3].src, s.images[4].src].forEach((src) => {
        const im = new Image();
        im.src = src;
      });
    });
  }, []);
  const onKey = (e) => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const n = (i + dir + SHADE_ORDER.length) % SHADE_ORDER.length;
    setI(n);
    refs.current[n]?.focus();
  };
  return (
    <section className="shades" aria-labelledby="shades-title">
      <div className="shades-copy">
        <h2 id="shades-title" data-reveal>Every shade, up close</h2>
        <p className="lede" data-reveal style={{ '--i': 1 }}>
          Seven shades for lips, cheeks and face. Choose one to see its texture and how it sits on skin.
        </p>
        <div className="shade-list" role="radiogroup" aria-label="Shade" onKeyDown={onKey} data-reveal style={{ '--i': 2 }}>
          {SHADE_ORDER.map((s, k) => (
            <button
              key={s.slug}
              ref={(el) => (refs.current[k] = el)}
              type="button"
              role="radio"
              aria-checked={k === i}
              tabIndex={k === i ? 0 : -1}
              className="shade"
              onClick={() => setI(k)}
            >
              <span className="shade-dot" style={{ background: s.colour }} />
              <span className="shade-name">{s.shade}</span>
              <span className="shade-product">{s.name}</span>
              <span className="shade-price price">{formatPrice(s.price)}</span>
            </button>
          ))}
        </div>
        <a className="btn" href={hrefFor('product', p.slug)} data-reveal style={{ '--i': 3 }}>
          Shop {p.shade}
        </a>
      </div>
      <div className="shades-media" data-reveal style={{ '--i': 1 }}>
        <figure className="shades-texture">
          <img key={p.images[3].src} src={p.images[3].src} alt={p.images[3].alt} className="swap" />
        </figure>
        <figure className="shades-skin">
          <img key={p.images[4].src} src={p.images[4].src} alt={p.images[4].alt} className="swap" />
          <figcaption>
            {fullName(p)}, on skin
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

const COLLECTION_IMAGES = {
  lips: { src: 'products/matte-liquid-lipstick-bomb-6.webp', alt: 'Lips wearing Bomb, a true red matte liquid lipstick' },
  cheeks: { src: 'products/blush-brush-stick-raspberry-5.webp', alt: 'Raspberry blush swatched and blended on an arm' },
  face: { src: 'products/blurring-compact-sun-kissed-1.webp', alt: 'The Blurring Compact open, showing Sun Kissed powder' },
};

function Collection() {
  return (
    <section className="collection" aria-labelledby="collection-title">
      <div className="collection-head">
        <h2 id="collection-title" data-reveal>Lips, cheeks and face</h2>
        <a className="btn btn--quiet" href={hrefFor('shop')} data-reveal style={{ '--i': 1 }}>
          Explore our other products
        </a>
      </div>
      <div className="collection-cols">
        {CATEGORIES.map((c, ci) => {
          const items = PRODUCTS.filter((p) => p.category === c.id);
          return (
            <article key={c.id} className={`collection-col collection-col--${c.id}`} data-reveal style={{ '--i': ci }}>
              <figure>
                <img src={COLLECTION_IMAGES[c.id].src} alt={COLLECTION_IMAGES[c.id].alt} loading="lazy" />
              </figure>
              <h3>{c.name}</h3>
              <ul>
                {items.map((p) => (
                  <li key={p.slug}>
                    <a href={hrefFor('product', p.slug)}>
                      <span className="shade-dot" style={{ background: p.colour }} />
                      <span>
                        {p.name} <span className="muted">in {p.shade}</span>
                      </span>
                      <span className="price">{formatPrice(p.price)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function IngredientsTeaser() {
  return (
    <section className="teaser" aria-labelledby="teaser-title">
      <div className="teaser-copy">
        <h2 id="teaser-title" data-reveal>Made with oils skin knows</h2>
        <p className="lede" data-reveal style={{ '--i': 1 }}>
          Squalane from olives, jojoba, shea and rosehip: the short list of ingredients behind the glide, the comfort and the colour.
        </p>
        <ul className="teaser-list" data-reveal style={{ '--i': 2 }}>
          <li>Squalane</li>
          <li>Jojoba seed oil</li>
          <li>Shea butter</li>
          <li>Rosehip oil</li>
          <li>Kaolin clay</li>
        </ul>
        <a className="btn btn--light" href={hrefFor('ingredients')} data-reveal style={{ '--i': 3 }}>
          Read about our ingredients
        </a>
      </div>
      <figure className="teaser-media" data-reveal style={{ '--i': 1 }}>
        <img src="products/lip-oil-balm-6.webp" alt="Lips wearing Mulberry Lip Oil Balm, glossy and sheer" />
      </figure>
    </section>
  );
}
