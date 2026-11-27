import { useEffect, useState } from 'react';

// Plain #name routes only (the artifact host passes nothing else through):
//   ''            home
//   #shop         shop
//   #ingredients  our ingredients
//   #checkout     checkout
//   #p-<slug>     product page
//   #journal      journal (blog)
//   #j-<slug>     journal article
export function parseHash(hash = window.location.hash) {
  const h = hash.replace(/^#/, '');
  if (!h) return { page: 'home' };
  if (h === 'shop' || h === 'ingredients' || h === 'checkout' || h === 'journal') return { page: h };
  if (h.startsWith('j-')) return { page: 'article', slug: h.slice(2) };
  if (h.startsWith('p-')) return { page: 'product', slug: h.slice(2) };
  return { page: 'home' };
}

export const hrefFor = (page, slug) =>
  page === 'home' ? '#' : page === 'product' ? `#p-${slug}` : page === 'article' ? `#j-${slug}` : `#${page}`;

export function navigate(page, slug) {
  const target = hrefFor(page, slug);
  if (target === '#') {
    // Clear the hash without leaving a bare "#" behind.
    history.pushState(null, '', window.location.pathname + window.location.search);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = target;
  }
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash());
  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onChange);
    window.addEventListener('popstate', onChange);
    return () => {
      window.removeEventListener('hashchange', onChange);
      window.removeEventListener('popstate', onChange);
    };
  }, []);
  return route;
}
