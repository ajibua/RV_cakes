"use client";
import Link from "next/link";
import { useState } from "react";
import { Reveal } from "../Motion";

interface CraftLine {
  id: string;
  label: string;
  kicker: string;
  title: string;
  summary: string;
  highlights: string[];
  leadTime: string;
  idealFor: string;
  ctaLabel: string;
  ctaHref: string;
}

const CRAFT_LINES: CraftLine[] = [
  {
    id: "cakes",
    label: "Cakes",
    kicker: "Birthdays, weddings & events",
    title: "Soft, rich cakes made the way you want.",
    summary:
      "We bake red velvet, vanilla sponge, chocolate fudge, carrot, coconut, and rich fruitcake from scratch. Pick your cake style, colours, frosting, and message.",
    highlights: [
      "Birthday & wedding tiered cakes",
      "Bento & lunchbox cakes",
      "Number, letter & sculpted cakes",
      "Cupcake towers & custom writing",
    ],
    leadTime: "2 days for standard cakes • 1–2 weeks for tiered cakes",
    idealFor: "Birthdays, weddings, anniversaries & surprises",
    ctaLabel: "Order a cake",
    ctaHref: "/menu",
  },
  {
    id: "pastries",
    label: "Pastries",
    kicker: "Warm & fresh every day",
    title: "Golden snacks baked and fried in small batches.",
    summary:
      "From soft glazed doughnuts to flaky meat pies and sweet puff puff, everything is made fresh so it arrives warm and tasty.",
    highlights: [
      "Soft glazed doughnuts",
      "Flaky beef & chicken meat pies",
      "Warm party puff puff",
      "Crunchy milk buns & small chops",
    ],
    leadTime: "Same-day or next-day orders",
    idealFor: "Breakfast boxes, office snacks & house guests",
    ctaLabel: "Order pastries",
    ctaHref: "/menu",
  },
  {
    id: "parfaits",
    label: "Parfaits & Zobo",
    kicker: "Cold & refreshing",
    title: "Creamy yoghurt bowls, fruit parfaits, and cold zobo.",
    summary:
      "Thick Greek yoghurt layered with fresh fruit and crunchy granola, plus chilled zobo brewed with pineapple and ginger.",
    highlights: [
      "Creamy Greek yoghurt",
      "Fruit & granola parfaits",
      "Spiced pineapple zobo",
      "Party packs & bottle bundles",
    ],
    leadTime: "Made fresh every day",
    idealFor: "Healthy snacks, brunch & weekend treats",
    ctaLabel: "See parfaits & drinks",
    ctaHref: "/menu",
  },
  {
    id: "gifting",
    label: "Gift Boxes & Events",
    kicker: "Sharing & catering",
    title: "Ready-to-share treat boxes and party tables.",
    summary:
      "Mix cakes, pastries, parfaits, and drinks into one neat box for someone special, or order full snack trays for your next event.",
    highlights: [
      "Mixed surprise gift boxes",
      "Office meeting snack trays",
      "Wedding & party snack spreads",
      "Free handwritten gift note",
    ],
    leadTime: "1 to 3 days ahead",
    idealFor: "Gifting, office meetings & big parties",
    ctaLabel: "View past events",
    ctaHref: "/about#gallery",
  },
];

export default function CraftShowcase() {
  const [activeId, setActiveId] = useState<string>(CRAFT_LINES[0].id);
  const current = CRAFT_LINES.find((c) => c.id === activeId) ?? CRAFT_LINES[0];

  return (
    <section className="w section-spacious" aria-labelledby="craft-heading">
      <Reveal>
        <div className="section-head-stack">
          <span className="eyebrow">What We Make</span>
          <h2 id="craft-heading">Everything baked and packed in one kitchen.</h2>
          <p className="muted">
            Pick a category below to see what we make and how early you should order.
          </p>
        </div>
      </Reveal>

      <Reveal delay={90}>
        <div className="craft-shell">
        <div className="craft-tabs" role="tablist" aria-label="Menu categories">
          {CRAFT_LINES.map((line, index) => {
            const selected = line.id === current.id;
            return (
              <button
                key={line.id}
                type="button"
                role="tab"
                id={`tab-${line.id}`}
                aria-selected={selected}
                aria-controls={`panel-${line.id}`}
                className={`craft-tab ${selected ? "is-active" : ""}`}
                onClick={() => setActiveId(line.id)}
              >
                <span className="craft-tab-num">0{index + 1}</span>
                <span className="craft-tab-copy">
                  <strong>{line.label}</strong>
                  <small>{line.kicker}</small>
                </span>
              </button>
            );
          })}
        </div>

        <article
          key={current.id}
          role="tabpanel"
          id={`panel-${current.id}`}
          aria-labelledby={`tab-${current.id}`}
          className="craft-panel"
        >
          <div className="craft-panel-top">
            <span className="pill pill-gold">{current.kicker}</span>
            <h3>{current.title}</h3>
            <p className="muted">{current.summary}</p>
          </div>

          <ul className="craft-highlights">
            {current.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="craft-meta-grid">
            <div>
              <span className="craft-meta-label">When to order</span>
              <strong>{current.leadTime}</strong>
            </div>
            <div>
              <span className="craft-meta-label">Great for</span>
              <strong>{current.idealFor}</strong>
            </div>
          </div>

          <div className="btn-row">
            <Link className="btn btn-sm btn-shine" href={current.ctaHref}>
              {current.ctaLabel}
            </Link>
            <Link className="btn btn-outline btn-sm" href="/academy">
              Learn to make these
            </Link>
          </div>
        </article>
        </div>
      </Reveal>
    </section>
  );
}
