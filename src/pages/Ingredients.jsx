import { useRef } from 'react';
import { INGREDIENTS, productsWithIngredient, INSTAGRAM } from '../data/products.js';
import { InstagramIcon } from '../components/Footer.jsx';
import { hrefFor } from '../lib/router.js';
import { useReveal } from '../lib/reveal.js';

const TEXTURES = [
  { src: 'products/liquid-wand-blush-4.webp', alt: 'Coral Bloom liquid blush, swatched' },
  { src: 'products/lip-oil-balm-4.webp', alt: 'Mulberry lip oil, swatched' },
  { src: 'products/blurring-compact-sun-kissed-4.webp', alt: 'Sun Kissed powder, swatched' },
];

// Sample brand copy written for the build; confirm with the brand.
const LEAVE_OUT = [
  { title: 'No added fragrance', text: 'Lip and cheek colour sits close to the nose. We keep it unscented.' },
  { title: 'Nothing for show', text: 'If an ingredient is not doing a job for the texture, the colour or your skin, it is not in the formula.' },
  { title: 'Small batches', text: 'We make each shade in short runs, so what reaches you is fresh rather than months old.' },
];

export default function Ingredients() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div className="page ingredients" ref={ref}>
      <header className="ing-hero">
        <div className="ing-hero-copy">
          <h1 data-reveal>Our ingredients</h1>
          <p className="lede" data-reveal style={{ '--i': 1 }}>
            What goes into every shade, and why. A short list of oils, butters and minerals chosen for how they feel on skin.
          </p>
        </div>
        <div className="ing-textures">
          {TEXTURES.map((t, i) => (
            <figure key={t.src} data-reveal style={{ '--i': i + 1 }}>
              <img src={t.src} alt={t.alt} />
            </figure>
          ))}
        </div>
      </header>

      <section className="ing-story" aria-labelledby="story-title">
        <h2 id="story-title" data-reveal>Small batches, on purpose</h2>
        <div className="ing-story-body" data-reveal style={{ '--i': 1 }}>
          <p>
            Glory Flory makes colour for lips, cheeks and face. There are seven products in the line, and we keep it that small so each one can be
            made carefully and worn every day.
          </p>
          <p>
            Every formula starts with how it should feel: a blush that melts instead of sitting on top, a matte that stays comfortable, a balm that
            shines without sticking. The ingredients below are how we get there.
          </p>
        </div>
      </section>

      <section className="ing-list" aria-labelledby="list-title">
        <h2 id="list-title" data-reveal>Seven we rely on</h2>
        <ul>
          {INGREDIENTS.map((ing, i) => {
            const prods = productsWithIngredient(ing.id);
            const names = [...new Map(prods.map((p) => [p.name, p])).values()];
            return (
              <li key={ing.id} className="ing" data-reveal style={{ '--i': i % 3 }}>
                <div className="ing-name">
                  <h3>{ing.name}</h3>
                  <p className="muted">{ing.from}</p>
                </div>
                <p className="ing-what">{ing.what}</p>
                <p className="ing-in">
                  <span className="muted">Found in </span>
                  {names.map((p, k) => (
                    <span key={p.slug}>
                      <a href={hrefFor('product', p.slug)}>{p.name}</a>
                      {k < names.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="ing-leave" aria-labelledby="leave-title">
        <h2 id="leave-title" data-reveal>What we leave out</h2>
        <div className="ing-leave-grid">
          {LEAVE_OUT.map((l, i) => (
            <div key={l.title} className="ing-leave-item" data-reveal style={{ '--i': i }}>
              <h3>{l.title}</h3>
              <p>{l.text}</p>
            </div>
          ))}
        </div>
        <figure className="ing-leave-media" data-reveal>
          <img src="products/blush-brush-stick-dusty-rose-5.webp" alt="Dusty Rose blush swatched and blended on an arm" loading="lazy" />
        </figure>
      </section>

      <section className="ing-cta" aria-labelledby="cta-title">
        <h2 id="cta-title" data-reveal>Find your shade</h2>
        <a className="btn" href={hrefFor('shop')} data-reveal style={{ '--i': 1 }}>
          Shop the collection
        </a>
        <a className="ig-link" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" data-reveal style={{ '--i': 2 }}>
          <InstagramIcon /> See every shade worn on Instagram, {INSTAGRAM.handle}
        </a>
      </section>
    </div>
  );
}
