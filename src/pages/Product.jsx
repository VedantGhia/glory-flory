import { useRef, useState } from 'react';
import { PRODUCTS, bySlug, formatPrice, ingredientById } from '../data/products.js';
import { useCart } from '../lib/cart.jsx';
import { hrefFor } from '../lib/router.js';
import { useReveal } from '../lib/reveal.js';
import { QtyStepper, DeliveryNote } from '../components/CartDrawer.jsx';
import { ProductTile } from './Shop.jsx';

function Gallery({ p }) {
  const track = useRef(null);
  const [idx, setIdx] = useState(0);
  const go = (n) => {
    const t = track.current;
    if (!t) return;
    const k = Math.max(0, Math.min(p.images.length - 1, n));
    t.children[k]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  };
  const onScroll = () => {
    const t = track.current;
    if (!t) return;
    setIdx(Math.round(t.scrollLeft / Math.max(1, t.clientWidth)));
  };
  return (
    <div className="gallery" aria-label={`${p.name} in ${p.shade}, photos`} role="region">
      <div
        className="gallery-track"
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
        }}
      >
        {p.images.map((im, i) => (
          <figure key={im.src} className={`gallery-item${i === 0 ? ' gallery-item--lead' : ''}`}>
            <img src={im.src} alt={im.alt} loading={i < 2 ? 'eager' : 'lazy'} />
          </figure>
        ))}
      </div>
      <div className="gallery-nav">
        <button type="button" className="icon-btn" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="Previous photo">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M11 3L5 9l6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span className="muted" aria-live="polite">
          {idx + 1} / {p.images.length}
        </span>
        <button type="button" className="icon-btn" onClick={() => go(idx + 1)} disabled={idx >= p.images.length - 1} aria-label="Next photo">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M7 3l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  );
}

function Details({ p }) {
  const [open, setOpen] = useState('description');
  const sections = [
    { id: 'description', title: 'Description', body: <p>{p.description}</p> },
    { id: 'how', title: 'How to use', body: <p>{p.howTo}</p> },
    {
      id: 'ingredients',
      title: 'Key ingredients',
      body: (
        <ul className="key-ingredients">
          {p.keyIngredients.map((id) => {
            const ing = ingredientById(id);
            return (
              <li key={id}>
                <strong>{ing.name}</strong> {ing.what}
              </li>
            );
          })}
          <li>
            <a href={hrefFor('ingredients')}>Read about all our ingredients</a>
          </li>
        </ul>
      ),
    },
  ];
  return (
    <div className="details">
      {sections.map((s) => {
        const isOpen = open === s.id;
        return (
          <div key={s.id} className="detail" data-open={isOpen ? '' : undefined}>
            <h2>
              <button type="button" aria-expanded={isOpen} aria-controls={`d-${s.id}`} onClick={() => setOpen(isOpen ? null : s.id)}>
                {s.title}
                <span className="detail-sign" aria-hidden="true" />
              </button>
            </h2>
            <div id={`d-${s.id}`} className="detail-body" hidden={!isOpen}>
              {s.body}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Product({ slug }) {
  const p = bySlug(slug);
  const { add, subtotal } = useCart();
  const [qty, setQty] = useState(1);
  const ref = useRef(null);
  useReveal(ref, [slug]);

  if (!p) {
    return (
      <div className="page page-missing">
        <h1>We couldn’t find that product</h1>
        <a className="btn" href={hrefFor('shop')}>Back to the collection</a>
      </div>
    );
  }
  const related = PRODUCTS.filter((x) => x.slug !== p.slug)
    .sort((a, b) => (b.category === p.category) - (a.category === p.category))
    .slice(0, 3);
  const siblings = PRODUCTS.filter((x) => x.name === p.name && x.slug !== p.slug);

  return (
    <div className="page product" ref={ref} key={slug}>
      <div className="product-main">
        <Gallery p={p} />
        <div className="buy">
          <div className="buy-inner">
            <a className="back" href={hrefFor('shop')}>
              <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true"><path d="M11 3L5 9l6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              The collection
            </a>
            <h1 className="buy-title">{p.name}</h1>
            <p className="buy-shade">
              <span className="shade-dot shade-dot--big" style={{ background: p.colour }} />
              {p.shade}
              {p.bestseller && <span className="tile-flag">Bestseller</span>}
            </p>
            <p className="buy-price">
              <span className="price">{formatPrice(p.price)}</span>
              <span className="muted"> · {p.size}</span>
            </p>
            <p className="buy-short">{p.short}</p>
            {siblings.length > 0 && (
              <div className="buy-shades" role="group" aria-label="Other shades">
                <span className="muted">Also in</span>
                {siblings.map((s) => (
                  <a key={s.slug} href={hrefFor('product', s.slug)} className="chip">
                    <span className="shade-dot" style={{ background: s.colour }} />
                    {s.shade}
                  </a>
                ))}
              </div>
            )}
            <ul className="finish">
              {p.finish.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="buy-row">
              <QtyStepper value={qty} onChange={(v) => setQty(Math.max(1, Math.min(10, v)))} label="Quantity" />
              <button type="button" className="btn btn--grow" onClick={() => add(p.slug, qty)}>
                Add to bag · <span className="price">{formatPrice(p.price * qty)}</span>
              </button>
            </div>
            <DeliveryNote subtotal={subtotal} />
            <Details p={p} />
          </div>
        </div>
      </div>
      <section className="related" aria-labelledby="related-title">
        <h2 id="related-title" data-reveal>Pairs well with</h2>
        <div className="related-row">
          {related.map((r, i) => (
            <div key={r.slug} data-reveal style={{ '--i': i }}>
              <ProductTile p={r} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
