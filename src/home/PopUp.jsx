import { useEffect, useState } from 'react';
import { INSTAGRAM, bySlug, formatPrice } from '../data/products.js';
import { InstagramIcon } from '../components/Footer.jsx';
import { hrefFor } from '../lib/router.js';

// Stall hours, India Standard Time. Sample hours for the demo; confirm with the brand.
const DAYS = [
  { label: 'Friday 27 November', open: '2026-11-27T16:00:00+05:30', close: '2026-11-27T23:00:00+05:30' },
  { label: 'Saturday 28 November', open: '2026-11-28T16:00:00+05:30', close: '2026-11-28T23:00:00+05:30' },
];
const HOURS = '4 pm to 11 pm';

function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function until(ms) {
  const mins = Math.max(1, Math.round(ms / 60000));
  if (mins < 60) return plural(mins, 'minute');
  const hours = Math.round(mins / 60);
  if (hours < 36) return plural(hours, 'hour');
  return plural(Math.round(hours / 24), 'day');
}

// What the stall is doing right now, worked out from the visitor's clock.
function stallStatus(now) {
  const t = now.getTime();
  for (let i = 0; i < DAYS.length; i += 1) {
    const open = Date.parse(DAYS[i].open);
    const close = Date.parse(DAYS[i].close);
    if (t < open) {
      return { state: i === 0 ? 'soon' : 'between', text: i === 0 ? `The stall opens in ${until(open - t)}` : `Closed for the night. Back in ${until(open - t)}` };
    }
    if (t < close) return { state: 'open', text: i === 0 ? 'Open now, until 11 pm tonight' : 'Open now until 11 pm, the last night of the pop-up' };
  }
  return { state: 'done', text: 'That was the pop-up. Thank you for coming.' };
}

function useNow(every = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}

function icsStamp(iso) {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function downloadIcs() {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Glory Flory//Pop-up//EN',
    ...DAYS.flatMap((d, i) => [
      'BEGIN:VEVENT',
      `UID:glory-flory-illenium-${i + 1}@gloryflory`,
      `DTSTAMP:${icsStamp(new Date().toISOString())}`,
      `DTSTART:${icsStamp(d.open)}`,
      `DTEND:${icsStamp(d.close)}`,
      'SUMMARY:Glory Flory pop-up at Illenium',
      `DESCRIPTION:Try every shade, free touch-ups between sets, and the stall-only Encore Set. Stall location on Instagram: ${INSTAGRAM.url}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'glory-flory-illenium-popup.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function PopUp() {
  const now = useNow();
  const status = stallStatus(now);
  const blush = bySlug('liquid-wand-blush');
  const red = bySlug('matte-liquid-lipstick-bomb');
  const separately = blush.price + red.price;
  const setPrice = 1399;

  return (
    <section className="popup" aria-labelledby="popup-title">
      <div className="popup-copy">
        <p className="popup-dates" data-reveal aria-hidden="true">
          27<span>–</span>28
          <small>November</small>
        </p>
        <h2 id="popup-title" data-reveal style={{ '--i': 1 }}>
          Find us at Illenium
        </h2>
        <p className="lede" data-reveal style={{ '--i': 2 }}>
          A Glory Flory pop-up at the show on 27 and 28 November. Try every shade, get touched up between sets, and take home a set you can only
          buy at the stall.
        </p>
        <p className="popup-status" data-state={status.state} data-reveal style={{ '--i': 3 }} aria-live="polite">
          <span className="popup-dot" aria-hidden="true" />
          {status.text}
        </p>
        <div className="popup-actions" data-reveal style={{ '--i': 4 }}>
          <button type="button" className="btn btn--light" onClick={downloadIcs}>
            Save the dates
          </button>
          <a className="popup-ig" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
            <InstagramIcon /> Stall location on {INSTAGRAM.handle}
          </a>
        </div>
      </div>

      <div className="popup-side">
        <div className="popup-media" data-reveal style={{ '--i': 1 }}>
          <figure>
            <img src="products/matte-liquid-lipstick-bomb-6.webp" alt="Lips wearing Bomb, a true red matte liquid lipstick" loading="lazy" />
          </figure>
          <figure>
            <img src="products/liquid-wand-blush-5.webp" alt="Coral Bloom liquid blush blended on an arm" loading="lazy" />
          </figure>
        </div>
        <dl className="popup-facts" data-reveal style={{ '--i': 2 }}>
          <div>
            <dt>Stall hours</dt>
            <dd>
              {DAYS.map((d) => (
                <span key={d.label}>
                  {d.label}, {HOURS}
                </span>
              ))}
            </dd>
          </div>
          <div>
            <dt>At the stall</dt>
            <dd>
              <span>Every shade, to try on</span>
              <span>Free touch-ups between sets</span>
            </dd>
          </div>
          <div>
            <dt>Stall only</dt>
            <dd>
              <span>
                The Encore Set: {blush.name} in {blush.shade} and{' '}
                <a href={hrefFor('product', red.slug)}>
                  {red.name} in {red.shade}
                </a>
              </span>
              <span>
                <span className="price">{formatPrice(setPrice)}</span> <span className="popup-was">{formatPrice(separately)} separately</span>
              </span>
            </dd>
          </div>
          <div>
            <dt>Before you go</dt>
            <dd>
              <a href={hrefFor('article', 'festival-face')}>A festival face that lasts until the last set</a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
