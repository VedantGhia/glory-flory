import { useEffect, useRef } from 'react';
import { useRoute } from './lib/router.js';
import Nav from './components/Nav.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Footer from './components/Footer.jsx';
import Home from './home/Home.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Checkout from './pages/Checkout.jsx';
import Ingredients from './pages/Ingredients.jsx';
import Journal from './pages/Journal.jsx';
import Article from './pages/Article.jsx';
import { articleBySlug } from './data/journal.js';
import { bySlug } from './data/products.js';

const TITLES = {
  home: 'Glory Flory',
  shop: 'The collection · Glory Flory',
  ingredients: 'Our ingredients · Glory Flory',
  checkout: 'Checkout · Glory Flory',
  journal: 'Journal · Glory Flory',
};

export default function App() {
  const route = useRoute();
  const navRef = useRef(null);
  const key = route.page + (route.slug || '');

  useEffect(() => {
    window.scrollTo(0, 0);
    const p = route.page === 'product' ? bySlug(route.slug) : null;
    const a = route.page === 'article' ? articleBySlug(route.slug) : null;
    document.title = p
      ? `${p.name} in ${p.shade} · Glory Flory`
      : a
        ? `${a.title} · Glory Flory journal`
        : TITLES[route.page] || 'Glory Flory';
    document.documentElement.dataset.page = route.page;
  }, [key, route.page, route.slug]);

  let view;
  if (route.page === 'shop') view = <Shop />;
  else if (route.page === 'product') view = <Product slug={route.slug} />;
  else if (route.page === 'checkout') view = <Checkout />;
  else if (route.page === 'ingredients') view = <Ingredients />;
  else if (route.page === 'journal') view = <Journal />;
  else if (route.page === 'article') view = <Article slug={route.slug} />;
  else view = <Home navRef={navRef} />;

  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>
      <Nav ref={navRef} page={route.page} hero={route.page === 'home'} key={`nav-${route.page === 'home'}`} />
      <main id="main" key={key} tabIndex={-1}>
        {view}
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
