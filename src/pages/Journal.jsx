import { useRef } from 'react';
import { ARTICLES, formatDate } from '../data/journal.js';
import { hrefFor } from '../lib/router.js';
import { useReveal } from '../lib/reveal.js';

function Meta({ a }) {
  return (
    <p className="j-meta">
      <span>{a.topic}</span>
      <time dateTime={a.date}>{formatDate(a.date)}</time>
      <span>{a.minutes} min read</span>
    </p>
  );
}

export default function Journal() {
  const ref = useRef(null);
  useReveal(ref);
  const [lead, ...rest] = ARTICLES;
  return (
    <div className="page journal" ref={ref}>
      <header className="page-head j-head">
        <h1 data-reveal>Journal</h1>
        <p className="lede" data-reveal style={{ '--i': 1 }}>
          How to wear it, how it is made, and what goes into it. Notes from the people who make Glory Flory.
        </p>
      </header>

      <article className="j-lead">
        <a href={hrefFor('article', lead.slug)} className="j-lead-media" data-reveal tabIndex={-1} aria-hidden="true">
          <img src={lead.cover.src} alt="" />
        </a>
        <div className="j-lead-copy" data-reveal style={{ '--i': 1 }}>
          <Meta a={lead} />
          <h2>
            <a href={hrefFor('article', lead.slug)}>{lead.title}</a>
          </h2>
          <p className="lede">{lead.dek}</p>
          <a className="btn" href={hrefFor('article', lead.slug)}>
            Read the guide
          </a>
        </div>
      </article>

      <ul className="j-list">
        {rest.map((a, i) => (
          <li key={a.slug} data-reveal style={{ '--i': i % 2 }}>
            <article className="j-row">
              <a href={hrefFor('article', a.slug)} className="j-row-media" tabIndex={-1} aria-hidden="true">
                <img src={a.cover.src} alt="" loading="lazy" />
              </a>
              <div className="j-row-copy">
                <Meta a={a} />
                <h2 className="j-row-title">
                  <a href={hrefFor('article', a.slug)}>{a.title}</a>
                </h2>
                <p>{a.dek}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}

export { Meta };
