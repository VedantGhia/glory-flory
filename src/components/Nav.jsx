import { forwardRef } from 'react';
import Brand from './Brand.jsx';
import { useCart } from '../lib/cart.jsx';
import { hrefFor } from '../lib/router.js';

const Nav = forwardRef(function Nav({ page, hero }, ref) {
  const { count, setOpen } = useCart();
  return (
    <header ref={ref} className={`nav${hero ? ' nav--hero' : ''}`} data-page={page}>
      <a className="nav-brand" href={hrefFor('home')} aria-label="Glory Flory, home">
        <span className="nav-brand-box">
          <Brand assemble={hero} />
        </span>
      </a>
      <nav className="nav-links" aria-label="Main">
        <a href={hrefFor('shop')} aria-current={page === 'shop' || page === 'product' ? 'page' : undefined}>
          Shop
        </a>
        <a className="nav-ing" href={hrefFor('ingredients')} aria-current={page === 'ingredients' ? 'page' : undefined}>
          <span className="l-full">Our ingredients</span>
          <span className="l-short">Ingredients</span>
        </a>
        <a href={hrefFor('journal')} aria-current={page === 'journal' || page === 'article' ? 'page' : undefined}>
          Journal
        </a>
        <button type="button" className="nav-bag" onClick={() => setOpen(true)} aria-label={`Bag, ${count} ${count === 1 ? 'item' : 'items'}`}>
          Bag <span className="nav-count" data-empty={count === 0 ? '' : undefined}>{count}</span>
        </button>
      </nav>
    </header>
  );
});

export default Nav;
