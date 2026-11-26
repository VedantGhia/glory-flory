import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { bySlug } from '../data/products.js';

const KEY = 'gf-bag-v1';
const CartContext = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((i) => bySlug(i.slug) && i.qty > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(load);
  const [open, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage unavailable: the bag still works for this visit */
    }
  }, [items]);

  const add = useCallback((slug, qty = 1) => {
    setItems((cur) => {
      const found = cur.find((i) => i.slug === slug);
      if (found) return cur.map((i) => (i.slug === slug ? { ...i, qty: Math.min(i.qty + qty, 10) } : i));
      return [...cur, { slug, qty }];
    });
    setLastAdded(slug);
    setOpen(true);
  }, []);

  const setQty = useCallback((slug, qty) => {
    setItems((cur) =>
      qty <= 0 ? cur.filter((i) => i.slug !== slug) : cur.map((i) => (i.slug === slug ? { ...i, qty: Math.min(qty, 10) } : i)),
    );
  }, []);

  const remove = useCallback((slug) => setItems((cur) => cur.filter((i) => i.slug !== slug)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const lines = items.map((i) => ({ ...i, product: bySlug(i.slug) }));
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = lines.reduce((n, l) => n + l.qty * l.product.price, 0);
    return { lines, count, subtotal, add, setQty, remove, clear, open, setOpen, lastAdded };
  }, [items, add, setQty, remove, clear, open, lastAdded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
