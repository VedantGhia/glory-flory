import { REVIEWS } from '../data/reviews.js';
import { bySlug, fullName } from '../data/products.js';
import { hrefFor } from '../lib/router.js';

function Stars({ n }) {
  return (
    <span className="stars" role="img" aria-label={`${n} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" data-off={i > n ? '' : undefined}>
          <path d="M10 1.6l2.5 5.4 5.9.6-4.4 4 1.2 5.8L10 14.5l-5.2 2.9L6 11.6 1.6 7.6l5.9-.6z" />
        </svg>
      ))}
    </span>
  );
}

function Card({ r, hidden }) {
  const p = bySlug(r.product);
  return (
    <li className="review" aria-hidden={hidden || undefined}>
      <Stars n={r.rating} />
      <blockquote>
        <p>{r.text}</p>
      </blockquote>
      <footer className="review-foot">
        <span className="review-name">
          {r.name}, <span className="muted">{r.city}</span>
        </span>
        <a href={hrefFor('product', p.slug)} tabIndex={hidden ? -1 : undefined} className="review-product">
          <span className="shade-dot" style={{ background: p.colour }} />
          {fullName(p)}
        </a>
      </footer>
    </li>
  );
}

// A band of review cards drifting left to right. The list is rendered twice
// back to back and the track moves by exactly one copy, so the loop is seamless.
export default function Reviews() {
  const avg = (REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length).toFixed(1);
  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <div className="reviews-head">
        <h2 id="reviews-title" data-reveal>
          Worn and loved
        </h2>
        <p className="reviews-score" data-reveal style={{ '--i': 1 }}>
          <span className="reviews-avg">{avg}</span>
          <span>
            average from {REVIEWS.length} reviews
            <span className="reviews-note">Sample reviews for this demo store</span>
          </span>
        </p>
      </div>
      <div className="marquee" data-reveal style={{ '--i': 2 }}>
        <ul className="marquee-track">
          {REVIEWS.map((r) => (
            <Card key={`a-${r.name}`} r={r} />
          ))}
          {REVIEWS.map((r) => (
            <Card key={`b-${r.name}`} r={r} hidden />
          ))}
        </ul>
      </div>
    </section>
  );
}
