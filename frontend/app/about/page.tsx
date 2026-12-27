"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useCart } from "../../components/CartContext";
import { Reveal } from "../../components/Motion";
import { getGallery, getTestimonials, isRemoteApiConfigured } from "../../lib/api";
import { GALLERY_CATEGORIES, type GalleryItem, type Testimonial } from "../../lib/types";

export default function AboutGalleryPage() {
  const { settings } = useCart();
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState<string>("All");
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [gal, rev] = await Promise.all([getGallery(), getTestimonials()]);
      setGallery(gal);
      setTestimonials(rev);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    if (!isRemoteApiConfigured()) return;

    const onFocus = () => loadData();
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(loadData, 30_000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [loadData]);

  const filtered =
    activeCat === "All" ? gallery : gallery.filter((g) => g.category === activeCat);

  return (
    <>
      <section className="w page-hero">
        <span className="eyebrow">About {settings.companyName}</span>
        <h1>Baked with care. Taught with heart.</h1>
        <p>
          {settings.story ||
            "We bake celebration cakes, warm pastries, yoghurt parfaits, and zobo from scratch—and we run hands-on baking classes for anyone who wants to learn."}
        </p>
      </section>

      <section className="w section-spacious">
        <div className="grid-2">
          <Reveal variant="scale">
            <div className="panel panel-lilac" style={{ height: "100%" }}>
              <span className="eyebrow">Our Goal</span>
              <h3>Good ingredients, zero shortcuts.</h3>
              <p>
                {settings.mission ||
                  "Make cakes and snacks people love to share, and teach students real skills they can turn into a business."}
              </p>
              <div className="btn-row" style={{ marginTop: 8 }}>
                <Link className="btn btn-sm btn-shine" href="/menu">
                  See the menu
                </Link>
                <Link className="btn btn-outline btn-sm" href="/academy">
                  Join a class
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={90} variant="scale">
            <div className="panel" style={{ height: "100%" }}>
              <span className="eyebrow">Find Us</span>
              <h3>Shop &amp; Kitchen Info</h3>
              {settings.address && (
                <p>
                  <b>Address:</b> {settings.address}
                </p>
              )}
              <p>
                <b>Hours:</b> Daily {settings.openTime} – {settings.closeTime}
              </p>
              {settings.phone && (
                <p>
                  <b>Phone:</b> <a href={`tel:${settings.phone}`}>{settings.phone}</a>
                </p>
              )}
              {settings.email && (
                <p>
                  <b>Email:</b> <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </p>
              )}
              {settings.instagram && (
                <p>
                  <b>Instagram:</b> {settings.instagram}
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-tinted section-spacious" id="gallery">
        <div className="w">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">Photo Gallery</span>
                <h2>Cakes, snack tables &amp; class moments.</h2>
              </div>
              <div className="sw" style={{ justifyContent: "flex-start" }}>
                {["All", ...GALLERY_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={cat === activeCat}
                    onClick={() => setActiveCat(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {loading ? (
            <div className="panel">
              <p className="muted">Loading photos...</p>
            </div>
          ) : filtered.length === 0 ? (
            <Reveal variant="fade">
              <div className="panel">
                <p className="muted">
                  No photos in this category yet. Photos added in the Admin page will show up here.
                </p>
              </div>
            </Reveal>
          ) : (
            <div key={activeCat} className="cards filter-fade">
              {filtered.map((item, index) => (
                <Reveal key={item.id} delay={Math.min(index, 7) * 55} variant="scale">
                  <article
                    className="card product-card"
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelected(item)}
                  >
                    <div className="card-media">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="gallery-img"
                          loading="lazy"
                        />
                      ) : (
                        <div className="ph">
                          <div>
                            RV
                            <span className="ph-sub">{item.category}</span>
                          </div>
                        </div>
                      )}
                      <span className="card-sheen" aria-hidden="true" />
                    </div>
                    <div className="product-card-body">
                      <span className="product-cat-label">{item.category}</span>
                      <h4 className="card-title">{item.title}</h4>
                      <p className="card-desc">{item.caption}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="w section-spacious">
        <Reveal>
          <div className="section-head-stack">
            <span className="eyebrow">Reviews</span>
            <h2>What customers &amp; students say.</h2>
          </div>
        </Reveal>
        {testimonials.length === 0 ? (
          <Reveal variant="fade">
            <div className="panel">
              <p className="muted">Reviews added in the Admin page will show up here.</p>
            </div>
          </Reveal>
        ) : (
          <div className="grid-3">
            {testimonials.map((t, index) => (
              <Reveal key={t.id} delay={index * 65} variant="up">
                <blockquote className="quote-card" style={{ height: "100%" }}>
                  <p className="quote-text">“{t.quote}”</p>
                  <footer>
                    <b>{t.authorName}</b>{" "}
                    <span className="muted" style={{ fontSize: 14 }}>
                      • {t.role} ({t.rating}/5)
                    </span>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="drawer">
            <div className="drawer-head">
              <h3>{selected.title}</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>
            <span className="pill">{selected.category}</span>
            {selected.imageUrl ? (
              <img
                src={selected.imageUrl}
                alt={selected.title}
                style={{ width: "100%", borderRadius: 16, maxHeight: 380, objectFit: "cover" }}
              />
            ) : (
              <div className="ph" style={{ minHeight: 240 }}>
                <div>
                  {selected.title[0]}
                  <span className="ph-sub">{selected.category}</span>
                </div>
              </div>
            )}
            <p>{selected.caption}</p>
            <Link href="/menu" className="btn btn-sm btn-shine" onClick={() => setSelected(null)}>
              Order something like this
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
