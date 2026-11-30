"use client";

import { useMemo, useState } from "react";
import type { Card, SignalsFile, Source } from "@/lib/types";

type Filter = "all" | "market" | "countries" | "craft" | "reading";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "market", label: "Market" },
  { id: "countries", label: "Countries" },
  { id: "craft", label: "Craft" },
  { id: "reading", label: "Reading" },
];

const TONE_LABEL = {
  workflow: "AI in the work",
  product: "Designing AI",
  classic: "Classic brief",
} as const;

function visible(card: Card, filter: Filter) {
  if (filter === "all") return true;
  if (filter === "reading") return card.type === "intro" || card.type === "reading";
  if (card.type === "reading") return card.region === filter;
  return card.region === filter || card.region === "all";
}

function Plus() {
  return (
    <svg className="plus" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 1.2v4.2M8 10.6v4.2M1.2 8h4.2M10.6 8h4.2" />
    </svg>
  );
}

function Arrow({ direction }: { direction?: "up" | "down" | "flat" }) {
  if (direction !== "up" && direction !== "down") return null;
  return (
    <svg className="arrow" viewBox="0 0 28 28" aria-hidden="true">
      {direction === "up" ? (
        <>
          <path d="M5 23 23 5" />
          <path d="M11 5h12v12" />
        </>
      ) : (
        <>
          <path d="M5 5l18 18" />
          <path d="M11 23h12V11" />
        </>
      )}
    </svg>
  );
}

function Sources({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  return (
    <p className="sources">
      {sources.map((source, index) => (
        <span key={`${source.name}-${source.url}`}>
          {index > 0 ? <span className="sep"> / </span> : null}
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.name}
            <span> · {source.asOf}</span>
          </a>
        </span>
      ))}
    </p>
  );
}

function Head({ card }: { card: Card }) {
  return (
    <>
      <Plus />
      <p className="kicker">
        {card.kicker}
        {card.calculated ? <i className="calc">Calculated</i> : null}
      </p>
      <h2>{card.title}</h2>
      {card.detail ? <p className="detail">{card.detail}</p> : null}
    </>
  );
}

function Bars({ items }: { items: { label: string; value: number; display: string }[] }) {
  const max = Math.max(...items.map((item) => item.value), 1);
  return (
    <div className="bars">
      {items.map((item) => (
        <div className="bar-row" key={item.label}>
          <span>{item.label}</span>
          <span className="bar-value">{item.display}</span>
          <span className="bar-track">
            <i style={{ width: `${Math.max(4, (item.value / max) * 100)}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}

function Bands({ items }: { items: { label: string; value: number; display: string; tone: string }[] }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  return (
    <div className="bands">
      {items.map((item) => (
        <div
          key={item.label}
          className={`band tone-${item.tone}`}
          style={{ flexBasis: `${(item.value / total) * 100}%` }}
        >
          <span>{item.label}</span>
          <strong>{item.display}</strong>
        </div>
      ))}
    </div>
  );
}

function Ruler({ items }: { items: { value: number; display: string; label: string }[] }) {
  const max = Math.max(...items.map((item) => item.value));
  return (
    <ol className="ruler">
      {items.map((item) => (
        <li key={item.label}>
          <span className="num">{item.display}</span>
          <span className="tick-wrap">
            <i style={{ width: `${Math.max(18, (item.value / max) * 100)}%` }} />
            <span>{item.label}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function CardView({ card }: { card: Card }) {
  if (card.type === "reading") {
    const source = card.sources[0];
    return (
      <a className="card card-reading" href={source.url} target="_blank" rel="noreferrer">
        <Plus />
        <p className="kicker">{card.kicker}</p>
        <h2>{card.title}</h2>
        {card.detail ? <p className="detail">{card.detail}</p> : null}
        <p className="sources source-static">
          {source.name} · {source.asOf}
        </p>
      </a>
    );
  }

  return (
    <article className={`card card-${card.type}`} id={card.id}>
      <Head card={card} />
      {card.type === "metric" ? (
        <p className="figure">
          <b>{card.value}</b>
          <Arrow direction={card.direction} />
        </p>
      ) : null}
      {card.type === "pair" ? (
        <div className="pair">
          <div>
            <b>{card.left.value}</b>
            <p className="pair-label">{card.left.label}</p>
            <p className="pair-note">{card.left.note}</p>
          </div>
          <div>
            <b>{card.right.value}</b>
            <p className="pair-label">{card.right.label}</p>
            <p className="pair-note">{card.right.note}</p>
          </div>
        </div>
      ) : null}
      {card.type === "bars" ? <Bars items={card.items} /> : null}
      {card.type === "ruler" ? (
        <Ruler items={card.items} />
      ) : null}
      {card.type === "list" ? (
        <ul className="rows">
          {card.items.map((item) => (
            <li key={item.label}>
              <span>{item.label}</span>
              <b>{item.value}</b>
            </li>
          ))}
        </ul>
      ) : null}
      {card.type === "quotes" ? (
        <div className="quotes">
          {card.quotes.map((quote) => (
            <blockquote key={quote.org}>
              <p>{quote.text}</p>
              <footer>
                {quote.role}
                <span> · {quote.org}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      ) : null}
      {card.type === "sample" ? (
        <ul className="samples">
          {card.rows.map((row) => (
            <li key={row.url}>
              <p className="tone">{TONE_LABEL[row.tone]}</p>
              <a href={row.url} target="_blank" rel="noreferrer">
                {row.org}
              </a>
              <p className="role">{row.role}</p>
              <p className="where">{row.where}</p>
              <p className="finding">{row.finding}</p>
            </li>
          ))}
        </ul>
      ) : null}
      {card.aside ? <p className="aside">{card.aside}</p> : null}
      <Sources sources={card.sources} />
      {card.type === "bands" ? <Bands items={card.items} /> : null}
    </article>
  );
}

export function Board({ data }: { data: SignalsFile }) {
  const [filter, setFilter] = useState<Filter>("all");
  const cards = useMemo(
    () => data.cards.filter((card) => visible(card, filter)),
    [data.cards, filter],
  );
  const firstReading = cards.findIndex((card) => card.type === "reading");

  return (
    <div className="page">
      <header className="top">
        <h1>{data.meta.name}</h1>
        <p>{data.meta.place}</p>
        <p>Updated {data.meta.lastUpdatedLabel}</p>
      </header>
      <nav className="filters" aria-label="Choose a view">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <p className="sr" aria-live="polite">
        Showing the {filter} view, {cards.length} cards.
      </p>
      <div className="board">
        {cards.map((card, index) => (
          <div key={card.id} className="slot">
            {index === firstReading && firstReading > 0 ? (
              <p className="divider">Reading</p>
            ) : null}
            <CardView card={card} />
          </div>
        ))}
      </div>
      <footer className="colophon">
        <p>
          Last updated {data.meta.lastUpdatedLabel}. Edit{" "}
          <span className="path">data/signals.json</span> to refresh the board.
          Every figure is copied from its linked source. Get U Hired counts
          European Union postings. Ashney&apos;s Europe page is a separate count.
        </p>
      </footer>
    </div>
  );
}
