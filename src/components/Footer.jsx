import { useCart } from '../lib/cart.jsx';
import { CATEGORIES, PRODUCTS, INSTAGRAM } from '../data/products.js';
import { hrefFor } from '../lib/router.js';

export default function Footer() {
  const { setOpen } = useCart();
  return (
    <footer className="footer">
      <div className="footer-cols">
        {CATEGORIES.map((c) => (
          <div key={c.id}>
            <h2 className="footer-h">{c.name}</h2>
            <ul>
              {PRODUCTS.filter((p) => p.category === c.id).map((p) => (
                <li key={p.slug}>
                  <a href={hrefFor('product', p.slug)}>
                    {p.name}, {p.shade}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="footer-h">Glory Flory</h2>
          <ul>
            <li><a href={hrefFor('shop')}>Shop all</a></li>
            <li><a href={hrefFor('ingredients')}>Our ingredients</a></li>
            <li><a href={hrefFor('journal')}>Journal</a></li>
            <li><button type="button" className="text-btn" onClick={() => setOpen(true)}>Your bag</button></li>
            <li>
              <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" className="footer-ig">
                <InstagramIcon /> Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>
      <a href={hrefFor('home')} className="footer-mark" aria-label="Glory Flory, back to the top of the home page">
        <img src="logo/wordmark.png" alt="" />
      </a>
      <p className="footer-follow">
        Follow along on Instagram:{' '}
        <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">{INSTAGRAM.handle}</a>
      </p>
      <p className="footer-small">© 2026 Glory Flory. This is a demo store: no orders are taken, charged or shipped.</p>
    </footer>
  );
}

export function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
