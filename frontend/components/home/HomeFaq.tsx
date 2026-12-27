"use client";
import { useState } from "react";
import { Reveal } from "../Motion";

interface FaqItem {
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    q: "How early should I order a birthday or wedding cake?",
    a: "For regular birthday cakes, 2 to 3 days is great. For big tiered wedding cakes or large party orders, please book 1 to 2 weeks ahead.",
  },
  {
    q: "What if an item says “Price on request”?",
    a: "Custom cakes depend on size, flavours, and design. Just add it to your box with your date and notes—we will send you the exact price before we start baking.",
  },
  {
    q: "How do I track my order after checkout?",
    a: "Right after placing an order, you get a short code (like RV-4821). Enter that code and your phone number on the Track Order page anytime.",
  },
  {
    q: "Can I pick up my order or get it delivered?",
    a: "Yes! You can pick up from our shop or choose delivery when checking out.",
  },
  {
    q: "Do I need baking experience to join your classes?",
    a: "No experience needed. Our beginner class starts from the very basics, and we provide tools, ingredients, and certificates.",
  },
];

export default function HomeFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="w section-spacious" aria-labelledby="faq-heading">
      <div className="faq-layout">
        <Reveal>
          <div>
            <span className="eyebrow">Questions &amp; Answers</span>
            <h2 id="faq-heading">Quick answers before you order.</h2>
            <p className="muted" style={{ maxWidth: "32em" }}>
              Here are the things most customers and students ask before getting started.
            </p>
          </div>
        </Reveal>

        <Reveal delay={90}>
          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className={`faq-item ${isOpen ? "is-open" : ""}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${idx}`}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-icon" aria-hidden="true">
                      +
                    </span>
                  </button>
                  <div
                    id={`faq-answer-${idx}`}
                    className="faq-collapse"
                    aria-hidden={!isOpen}
                  >
                    <div className="faq-answer">
                      <p className="muted">{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
