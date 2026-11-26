import { useCart } from '../lib/cart.jsx';
import { CATEGORIES, PRODUCTS } from '../data/products.js';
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
            <li><button type="button" className="text-btn" onClick={() => setOpen(true)}>Your bag</button></li>
          </ul>
        </div>
      </div>
      <a href={hrefFor('home')} className="footer-mark" aria-label="Glory Flory, back to the top of the home page">
        <img src="logo/wordmark.png" alt="" />
      </a>
      <p className="footer-small">© 2026 Glory Flory. This is a demo store: no orders are taken, charged or shipped.</p>
    </footer>
  );
}
