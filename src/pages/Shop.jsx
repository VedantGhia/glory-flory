import { useRef, useState } from 'react';
import { CATEGORIES, PRODUCTS, formatPrice } from '../data/products.js';
import { useCart } from '../lib/cart.jsx';
import { hrefFor } from '../lib/router.js';
import { useReveal } from '../lib/reveal.js';

export function ProductTile({ p, feature = false }) {
  const { add } = useCart();
  const main = p.images[0];
  const alt = p.images[2] || p.images[1];
  return (
    <article className={`tile${feature ? ' tile--feature' : ''}`}>
      <a href={hrefFor('product', p.slug)} className="tile-media">
        <img src={main.src} alt={main.alt} loading="lazy" className="tile-a" />
        <img src={alt.src} alt="" loading="lazy" className="tile-b" aria-hidden="true" />
      </a>
      <div className="tile-body">
        <h3 className="tile-name">
          <a href={hrefFor('product', p.slug)}>
            {p.name}
            {p.bestseller && <span className="tile-flag">Bestseller</span>}
          </a>
        </h3>
        <p className="tile-meta">
          <span className="shade-dot" style={{ background: p.colour }} />
          {p.shade}
          <span className="muted"> · {p.size}</span>
        </p>
        {feature && <p className="tile-short">{p.short}</p>}
        <div className="tile-foot">
          <span className="price">{formatPrice(p.price)}</span>
          <button type="button" className="btn btn--small" onClick={() => add(p.slug)} aria-label={`Add ${p.name} in ${p.shade} to bag`}>
            Add to bag
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Shop() {
  const [filter, setFilter] = useState('all');
  const ref = useRef(null);
  useReveal(ref, [filter]);
  const list = filter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter);
  const filters = [{ id: 'all', name: 'All' }, ...CATEGORIES];
  return (
    <div className="page shop" ref={ref}>
      <header className="page-head shop-head">
        <h1 data-reveal>The collection</h1>
        <p className="lede" data-reveal style={{ '--i': 1 }}>
          Seven formulas for lips, cheeks and face, each made to be worn alone or layered with the others.
        </p>
        <div className="filters" role="group" aria-label="Filter by category" data-reveal style={{ '--i': 2 }}>
          {filters.map((f) => {
            const n = f.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === f.id).length;
            return (
              <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.name} <span className="muted">{n}</span>
              </button>
            );
          })}
        </div>
      </header>
      <div className={`grid grid--${filter}`} key={filter}>
        {list.map((p, i) => {
          const feature = (p.bestseller && filter === 'all') || filter === 'face';
          return (
            <div key={p.slug} className={`grid-cell${feature ? ' grid-cell--feature' : ''}`} data-reveal style={{ '--i': i % 4 }}>
              <ProductTile p={p} feature={feature} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
