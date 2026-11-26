import { useEffect, useRef } from 'react';
import { useCart } from '../lib/cart.jsx';
import { FREE_DELIVERY_FROM, formatPrice } from '../data/products.js';
import { hrefFor, navigate } from '../lib/router.js';

export function QtyStepper({ value, onChange, label }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label="Decrease quantity">
        <span aria-hidden="true">−</span>
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 10} aria-label="Increase quantity">
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}

export function DeliveryNote({ subtotal }) {
  const left = FREE_DELIVERY_FROM - subtotal;
  return (
    <p className="delivery-note">
      {left > 0 ? (
        <>
          Add <span className="price">{formatPrice(left)}</span> more for free delivery.
        </>
      ) : (
        'Your order ships free.'
      )}
    </p>
  );
}

export default function CartDrawer() {
  const { lines, count, subtotal, setQty, remove, open, setOpen } = useCart();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const returnFocus = useRef(null);

  useEffect(() => {
    if (open) {
      returnFocus.current = document.activeElement;
      requestAnimationFrame(() => closeRef.current?.focus());
      document.documentElement.classList.add('drawer-open');
    } else {
      document.documentElement.classList.remove('drawer-open');
      if (returnFocus.current && returnFocus.current.focus) returnFocus.current.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll('a[href], button:not([disabled]), input');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  return (
    <div className="drawer" data-open={open ? '' : undefined} aria-hidden={!open} inert={!open ? '' : undefined}>
      <div className="drawer-scrim" onClick={() => setOpen(false)} />
      <aside className="drawer-panel" ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="bag-title">
        <div className="drawer-head">
          <h2 id="bag-title">
            Your bag <span className="muted">({count})</span>
          </h2>
          <button ref={closeRef} type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close bag">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="drawer-empty">
            <p>Your bag is empty.</p>
            <a
              className="btn"
              href={hrefFor('shop')}
              onClick={() => setOpen(false)}
            >
              Shop the collection
            </a>
          </div>
        ) : (
          <>
            <ul className="drawer-lines">
              {lines.map(({ slug, qty, product: p }) => (
                <li key={slug} className="line">
                  <a href={hrefFor('product', slug)} onClick={() => setOpen(false)} className="line-img">
                    <img src={p.images[0].src} alt="" />
                  </a>
                  <div className="line-body">
                    <a href={hrefFor('product', slug)} onClick={() => setOpen(false)} className="line-name">
                      {p.name}
                    </a>
                    <span className="muted">
                      {p.shade} · {p.size}
                    </span>
                    <div className="line-row">
                      <QtyStepper value={qty} onChange={(v) => setQty(slug, v)} label={`Quantity of ${p.name} in ${p.shade}`} />
                      <button type="button" className="text-btn" onClick={() => remove(slug)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <span className="price line-price">{formatPrice(p.price * qty)}</span>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <DeliveryNote subtotal={subtotal} />
              <p className="drawer-total">
                <span>Subtotal</span>
                <span className="price">{formatPrice(subtotal)}</span>
              </p>
              <button
                type="button"
                className="btn btn--block"
                onClick={() => {
                  setOpen(false);
                  navigate('checkout');
                }}
              >
                Checkout
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
