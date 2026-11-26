import { useRef, useState } from 'react';
import { useCart } from '../lib/cart.jsx';
import { FREE_DELIVERY_FROM, formatPrice } from '../data/products.js';
import { hrefFor } from '../lib/router.js';

const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const DELIVERY = [
  { id: 'standard', name: 'Standard delivery', note: '3 to 5 working days', price: (sub) => (sub >= FREE_DELIVERY_FROM ? 0 : 99) },
  { id: 'express', name: 'Express delivery', note: '1 to 2 working days', price: () => 199 },
];

const PAYMENT = [
  { id: 'upi', name: 'UPI', note: 'Pay from any UPI app on the next step' },
  { id: 'card', name: 'Credit or debit card', note: 'Enter your card on the next step' },
  { id: 'cod', name: 'Cash on delivery', note: 'Pay when your order arrives' },
];

const RULES = {
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email address like name@example.com'),
  phone: (v) => (/^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '').replace(/^(\+?91)/, '')) ? '' : 'Enter a 10-digit mobile number'),
  name: (v) => (v.trim().length > 1 ? '' : 'Enter your full name'),
  address1: (v) => (v.trim().length > 4 ? '' : 'Enter your house number and street'),
  city: (v) => (v.trim().length > 1 ? '' : 'Enter your city'),
  state: (v) => (v ? '' : 'Choose your state'),
  pin: (v) => (/^\d{6}$/.test(v.trim()) ? '' : 'Enter your 6-digit PIN code'),
};

function Field({ id, label, error, hint, children }) {
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="field-error" id={`${id}-err`}>{error}</p>}
    </div>
  );
}

export default function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const [form, setForm] = useState({ email: '', phone: '', name: '', address1: '', address2: '', city: '', state: '', pin: '' });
  const [errors, setErrors] = useState({});
  const [delivery, setDelivery] = useState('standard');
  const [payment, setPayment] = useState('upi');
  const [done, setDone] = useState(null);
  const formRef = useRef(null);

  const shipping = DELIVERY.find((d) => d.id === delivery).price(subtotal);
  const total = subtotal + shipping;

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: RULES[k](e.target.value) }));
  };
  const blur = (k) => () => {
    if (RULES[k] && form[k]) setErrors((er) => ({ ...er, [k]: RULES[k](form[k]) }));
  };
  const input = (k, props = {}) => ({
    id: `co-${k}`,
    value: form[k],
    onChange: set(k),
    onBlur: blur(k),
    'aria-invalid': errors[k] ? true : undefined,
    'aria-describedby': errors[k] ? `co-${k}-err` : props.hint ? `co-${k}-hint` : undefined,
    ...props.attrs,
  });

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    for (const k of Object.keys(RULES)) {
      const msg = RULES[k](form[k]);
      if (msg) next[k] = msg;
    }
    setErrors(next);
    const firstBad = Object.keys(RULES).find((k) => next[k]);
    if (firstBad) {
      formRef.current?.querySelector(`#co-${firstBad}`)?.focus();
      return;
    }
    const order = {
      number: 'GF-' + Math.floor(100000 + Math.random() * 900000),
      name: form.name.trim().split(/\s+/)[0],
      lines,
      subtotal,
      shipping,
      total,
      delivery: DELIVERY.find((d) => d.id === delivery),
      email: form.email,
    };
    setDone(order);
    clear();
    window.scrollTo({ top: 0 });
  };

  if (done) {
    return (
      <div className="page checkout checkout--done">
        <div className="done">
          <h1>Thank you, {done.name}</h1>
          <p className="lede">
            Order <strong>{done.number}</strong> is placed. In a real store, a confirmation would now go to {done.email}. This is a demo, so nothing is charged or shipped.
          </p>
          <ul className="summary-lines">
            {done.lines.map(({ slug, qty, product: p }) => (
              <li key={slug}>
                <img src={p.images[0].src} alt="" />
                <span>
                  {p.name} <span className="muted">in {p.shade} × {qty}</span>
                </span>
                <span className="price">{formatPrice(p.price * qty)}</span>
              </li>
            ))}
          </ul>
          <p className="summary-row summary-row--total">
            <span>Total</span>
            <span className="price">{formatPrice(done.total)}</span>
          </p>
          <a className="btn" href={hrefFor('shop')}>Continue shopping</a>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="page checkout checkout--empty">
        <h1>Your bag is empty</h1>
        <p className="lede">Add a shade or two and come back here to check out.</p>
        <a className="btn" href={hrefFor('shop')}>Shop the collection</a>
      </div>
    );
  }

  return (
    <div className="page checkout">
      <header className="page-head checkout-head">
        <h1>Checkout</h1>
        <p className="lede">This is a demo store. You can go through every step, but no payment is taken and nothing is shipped.</p>
      </header>
      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={submit} noValidate ref={formRef}>
          <fieldset>
            <legend>Contact</legend>
            <div className="field-row">
              <Field id="co-email" label="Email" error={errors.email}>
                <input type="email" autoComplete="email" inputMode="email" {...input('email')} />
              </Field>
              <Field id="co-phone" label="Mobile number" error={errors.phone}>
                <input type="tel" autoComplete="tel-national" inputMode="tel" {...input('phone')} />
              </Field>
            </div>
          </fieldset>
          <fieldset>
            <legend>Delivery address</legend>
            <Field id="co-name" label="Full name" error={errors.name}>
              <input type="text" autoComplete="name" {...input('name')} />
            </Field>
            <Field id="co-address1" label="House number and street" error={errors.address1}>
              <input type="text" autoComplete="address-line1" {...input('address1')} />
            </Field>
            <Field id="co-address2" label="Area or landmark (optional)">
              <input type="text" autoComplete="address-line2" {...input('address2')} />
            </Field>
            <div className="field-row field-row--3">
              <Field id="co-city" label="City" error={errors.city}>
                <input type="text" autoComplete="address-level2" {...input('city')} />
              </Field>
              <Field id="co-state" label="State" error={errors.state}>
                <select autoComplete="address-level1" {...input('state')}>
                  <option value="">Choose</option>
                  {STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field id="co-pin" label="PIN code" error={errors.pin}>
                <input type="text" autoComplete="postal-code" inputMode="numeric" maxLength={6} {...input('pin')} />
              </Field>
            </div>
          </fieldset>
          <fieldset>
            <legend>Delivery</legend>
            <div className="options">
              {DELIVERY.map((d) => {
                const price = d.price(subtotal);
                return (
                  <label key={d.id} className="option">
                    <input type="radio" name="delivery" value={d.id} checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
                    <span className="option-text">
                      <span>{d.name}</span>
                      <span className="muted">{d.note}</span>
                    </span>
                    <span className="price">{price === 0 ? 'Free' : formatPrice(price)}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          <fieldset>
            <legend>Payment</legend>
            <div className="options">
              {PAYMENT.map((pm) => (
                <label key={pm.id} className="option">
                  <input type="radio" name="payment" value={pm.id} checked={payment === pm.id} onChange={() => setPayment(pm.id)} />
                  <span className="option-text">
                    <span>{pm.name}</span>
                    <span className="muted">{pm.note}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <button type="submit" className="btn btn--block btn--big">
            Place order · <span className="price">{formatPrice(total)}</span>
          </button>
          <p className="muted small">Demo only: placing an order takes no payment.</p>
        </form>
        <aside className="summary" aria-labelledby="summary-title">
          <h2 id="summary-title">Order summary</h2>
          <ul className="summary-lines">
            {lines.map(({ slug, qty, product: p }) => (
              <li key={slug}>
                <img src={p.images[0].src} alt="" />
                <span>
                  {p.name} <span className="muted">in {p.shade} × {qty}</span>
                </span>
                <span className="price">{formatPrice(p.price * qty)}</span>
              </li>
            ))}
          </ul>
          <p className="summary-row">
            <span>Subtotal</span>
            <span className="price">{formatPrice(subtotal)}</span>
          </p>
          <p className="summary-row">
            <span>Delivery</span>
            <span className="price">{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
          </p>
          <p className="summary-row summary-row--total">
            <span>Total</span>
            <span className="price">{formatPrice(total)}</span>
          </p>
        </aside>
      </div>
    </div>
  );
}
