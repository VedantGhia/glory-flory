import { useRef } from 'react';
import { ARTICLES, articleBySlug } from '../data/journal.js';
import { bySlug } from '../data/products.js';
import { hrefFor } from '../lib/router.js';
import { useReveal } from '../lib/reveal.js';
import { ProductTile } from './Shop.jsx';
import { Meta } from './Journal.jsx';

export default function Article({ slug }) {
  const ref = useRef(null);
  useReveal(ref, [slug]);
  const a = articleBySlug(slug);

  if (!a) {
    return (
      <div className="page" ref={ref}>
        <div className="page-missing">
          <h1>That story is not here</h1>
          <a className="btn" href={hrefFor('journal')}>
            Back to the journal
          </a>
        </div>
      </div>
    );
  }

  const products = a.products.map(bySlug).filter(Boolean);
  const more = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 2);

  return (
    <div className="page article" ref={ref}>
      <a className="back" href={hrefFor('journal')}>
        <span aria-hidden="true">←</span> Journal
      </a>
      <header className="a-head">
        <div data-reveal>
          <Meta a={a} />
        </div>
        <h1 data-reveal style={{ '--i': 1 }}>
          {a.title}
        </h1>
        <p className="lede" data-reveal style={{ '--i': 2 }}>
          {a.dek}
        </p>
      </header>

      <figure className="a-cover" data-reveal style={{ '--i': 2 }}>
        <img src={a.cover.src} alt={a.cover.alt} />
      </figure>

      <div className="a-body">
        {a.body.map((b, i) => {
          if (b.h) return <h2 key={i}>{b.h}</h2>;
          if (b.tip)
            return (
              <aside key={i} className="a-tip">
                <p>{b.tip}</p>
              </aside>
            );
          return <p key={i}>{b.p}</p>;
        })}
      </div>

      <section className="a-products" aria-labelledby="a-products-title">
        <h2 id="a-products-title" data-reveal>
          In this story
        </h2>
        <div className="a-products-grid">
          {products.map((p, i) => (
            <div key={p.slug} className="grid-cell" data-reveal style={{ '--i': i }}>
              <ProductTile p={p} />
            </div>
          ))}
        </div>
      </section>

      <section className="a-more" aria-labelledby="a-more-title">
        <h2 id="a-more-title" data-reveal>
          More from the journal
        </h2>
        <ul>
          {more.map((m, i) => (
            <li key={m.slug} data-reveal style={{ '--i': i }}>
              <a href={hrefFor('article', m.slug)}>
                <img src={m.cover.src} alt="" loading="lazy" />
                <span className="a-more-copy">
                  <span className="j-meta">
                    <span>{m.topic}</span>
                    <span>{m.minutes} min read</span>
                  </span>
                  <span className="a-more-title">{m.title}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
