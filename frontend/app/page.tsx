"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useCart } from "../components/CartContext";
import ProductCard from "../components/ProductCard";
import { CountUp, Reveal } from "../components/Motion";
import CraftShowcase from "../components/home/CraftShowcase";
import CustomerPromises from "../components/home/CustomerPromises";
import HomeFaq from "../components/home/HomeFaq";
import { getSiteBundle, isOpen, isRemoteApiConfigured, naira } from "../lib/api";
import { EMPTY_SETTINGS, type SiteBundle } from "../lib/types";

const MARQUEE_ITEMS = [
  "Wedding & Tiered Cakes",
  "Birthday Cakes",
  "Red Velvet & Chocolate Fudge",
  "Bento & Lunchbox Cakes",
  "Cupcake Towers",
  "Number & Letter Cakes",
  "Rich Fruitcakes",
  "Glazed Doughnuts",
  "Flaky Meat Pies",
  "Warm Puff Puff & Milk Buns",
  "Greek Yoghurt & Parfaits",
  "Chilled Spiced Zobo",
  "Celebration Gift Boxes",
  "Hands-On Baking School",
];

const EMPTY_BUNDLE: SiteBundle = {
  settings: EMPTY_SETTINGS,
  products: [],
  gallery: [],
  programs: [],
  graduates: [],
  testimonials: [],
};

export default function HomePage() {
  const { registerProducts, setDrawerOpen } = useCart();
  const [bundle, setBundle] = useState<SiteBundle>(EMPTY_BUNDLE);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadBundle = useCallback(async () => {
    try {
      const data = await getSiteBundle();
      setBundle(data);
      registerProducts(data.products);
      setLoadError("");
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Could not load live storefront data."
      );
    } finally {
      setLoading(false);
    }
  }, [registerProducts]);

  useEffect(() => {
    loadBundle();
    if (!isRemoteApiConfigured()) return;

    const onFocus = () => loadBundle();
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(loadBundle, 30_000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [loadBundle]);

  const { settings, products, gallery, programs, graduates, testimonials } = bundle;
  const openNow = isOpen(settings);
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const displayProducts = featuredProducts.length
    ? featuredProducts
    : products.slice(0, 6);
  const featuredGallery = gallery.slice(0, 4);
  const featuredGraduates = graduates.slice(0, 3);
  const featuredReviews = testimonials.slice(0, 3);
  const heroProduct =
    displayProducts.find((product) => product.imageUrl) ??
    products.find((product) => product.imageUrl) ??
    null;
  const heroGallery = gallery.find((item) => item.imageUrl) ?? null;
  const heroImage = heroProduct?.imageUrl || heroGallery?.imageUrl || "";
  const heroTitle = heroProduct?.name || heroGallery?.title || "";
  const heroImageAlt =
    heroProduct?.name || heroGallery?.title || "Fresh bakes from RV Cakes";

  return (
    <>
      <header className="w hero">
        <div className="hero-copy">
          <span className="eyebrow">
            {settings.companyName} | Cakes, Pastries &amp; Baking School
          </span>
          <h1>Make room for a little joy.</h1>
          <p className="lead">
            {settings.tagline ||
              "We bake celebration cakes, fresh pastries, fruit parfaits, and chilled zobo—and we teach aspiring bakers how to make them too."}
          </p>
          <div className="status-line">
            <span className={settings.acceptingOrders && openNow ? "dot" : "dot closed"} />
            <span>
              {!settings.acceptingOrders
                ? "Online orders are paused"
                : openNow
                ? `We're open until ${settings.closeTime}`
                : `Next open at ${settings.openTime}`}
            </span>
          </div>
          <div className="btn-row hero-actions">
            <Link className="btn btn-shine" href="/menu">
              See the menu
            </Link>
            <Link className="btn btn-outline" href="/academy">
              Join baking school
            </Link>
          </div>
          <div className="hero-proof" aria-label="What we offer">
            <span>Custom cakes</span>
            <span>Fresh pastries</span>
            <span>Parfaits &amp; zobo</span>
            <span>Baking classes</span>
          </div>
        </div>

        <aside
          className={heroImage ? "hero-showcase has-image" : "hero-showcase"}
          aria-label="A taste of RV Cakes"
        >
          {heroImage ? (
            <img className="hero-photo" src={heroImage} alt={heroImageAlt} />
          ) : (
            <div className="hero-art" aria-hidden="true">
              <span className="hero-art-kicker">Fresh from our kitchen</span>
              <span className="hero-art-word">
                Baked
                <br />
                for joy.
              </span>
              <span className="hero-art-stamp">
                RV
                <br />
                CAKES
              </span>
            </div>
          )}
          <div className="hero-caption">
            <div className="hero-caption-copy">
              <span className="eyebrow">
                {heroProduct
                  ? "A favourite from the menu"
                  : heroGallery
                  ? "Made for your moments"
                  : "Good things are baking"}
              </span>
              <strong className="hero-caption-title">
                {heroTitle || "Your next favourite is here."}
              </strong>
            </div>
            {heroProduct && (
              <span className="hero-caption-price">{naira(heroProduct.price)}</span>
            )}
          </div>
        </aside>
      </header>

      <div className="specialty-strip" aria-label="Cakes, pastries, drinks, and baking classes">
        <div className="marquee-viewport">
          <ul className="specialty-list">
            {MARQUEE_ITEMS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <ul className="specialty-list" aria-hidden="true">
            {MARQUEE_ITEMS.map((item) => (
              <li key={`dup-${item}`}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {loadError && (
        <section className="w" style={{ paddingBlock: 20 }}>
          <p role="alert" className="status-banner">
            Unable to reach the live server ({loadError}). Please ensure the backend is running.
          </p>
        </section>
      )}

      <CraftShowcase />

      <CustomerPromises />

      <section className="w section-spacious" aria-labelledby="menu-preview-heading">
        <Reveal>
          <div className="section-head">
            <div>
              <span className="eyebrow">From The Oven</span>
              <h2 id="menu-preview-heading">Fresh on the menu right now.</h2>
            </div>
            <div className="btn-row">
              <Link className="btn btn-outline btn-sm" href="/menu">
                Full menu ({products.length})
              </Link>
              <button
                type="button"
                className="btn btn-sm btn-shine"
                onClick={() => setDrawerOpen(true)}
              >
                Your order box
              </button>
            </div>
          </div>
        </Reveal>

        {loading ? (
          <div className="panel">
            <p className="muted">Loading menu items...</p>
          </div>
        ) : displayProducts.length ? (
          <div className="cards">
            {displayProducts.map((p, index) => (
              <Reveal key={p.id} delay={index * 65} variant="scale">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal variant="fade">
            <div className="panel">
              <p className="muted">
                No menu items added yet. Items added in the Admin Portal will show up here.
              </p>
            </div>
          </Reveal>
        )}
      </section>

      <section
        className="section-tinted section-spacious"
        aria-labelledby="how-it-works-heading"
      >
        <div className="w">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">How It Works</span>
                <h2 id="how-it-works-heading">Order in three easy steps.</h2>
              </div>
              <Link className="btn btn-outline btn-sm" href="/track">
                Track an order →
              </Link>
            </div>
          </Reveal>

          <ol className="steps">
            <li>
              <h3 style={{ marginBottom: 8 }}>Pick what you want</h3>
              <p className="muted">
                Add cakes, pastries, parfaits, or drinks from the menu to your order box.
              </p>
            </li>
            <li>
              <h3 style={{ marginBottom: 8 }}>Pick date &amp; delivery</h3>
              <p className="muted">
                Tell us when you need it, pickup or delivery, and any message for your cake.
              </p>
            </li>
            <li>
              <h3 style={{ marginBottom: 8 }}>Track it live</h3>
              <p className="muted">
                Get an instant order code and see when your order is confirmed, baking, and ready.
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="w section-spacious" aria-labelledby="house-heading">
        <Reveal>
          <div className="house-split">
          <div className="house-card">
            <div>
              <span className="eyebrow">About {settings.companyName}</span>
              <h2 id="house-heading" style={{ marginBottom: 14 }}>
                A kitchen built on care and real baking.
              </h2>
              <p className="muted">
                {settings.story ||
                  "RV Cakes & Pastries is a cake shop, pastry kitchen, and baking school. We bake every cake and snack from scratch, and we help students learn the exact skills they need to bake well."}
              </p>
              {settings.mission && (
                <p style={{ marginTop: 14 }}>
                  <b>Our goal:</b> {settings.mission}
                </p>
              )}
            </div>

            <div className="btn-row">
              <Link className="btn btn-sm" href="/about">
                Our story &amp; photos
              </Link>
              <Link className="btn btn-outline btn-sm" href="/menu">
                Start an order
              </Link>
            </div>
          </div>

          <aside className="house-facts" aria-label="Shop hours and contact details">
            <span className="eyebrow">Shop Hours &amp; Contact</span>
            <h3>Reach our kitchen</h3>
            <div className="house-fact-row">
              <span className="muted">Status</span>
              <b>
                {!settings.acceptingOrders
                  ? "Orders paused"
                  : openNow
                  ? "Open now"
                  : "Currently closed"}
              </b>
            </div>
            <div className="house-fact-row">
              <span className="muted">Hours</span>
              <b>
                {settings.openTime} – {settings.closeTime}
              </b>
            </div>
            {settings.address && (
              <div className="house-fact-row">
                <span className="muted">Address</span>
                <b style={{ textAlign: "right" }}>{settings.address}</b>
              </div>
            )}
            {settings.phone && (
              <div className="house-fact-row">
                <span className="muted">Phone</span>
                <a href={`tel:${settings.phone}`}>
                  <b>{settings.phone}</b>
                </a>
              </div>
            )}
            {settings.email && (
              <div className="house-fact-row">
                <span className="muted">Email</span>
                <a href={`mailto:${settings.email}`}>
                  <b>{settings.email}</b>
                </a>
              </div>
            )}
            {settings.instagram && (
              <div className="house-fact-row">
                <span className="muted">Instagram</span>
                <b>{settings.instagram}</b>
              </div>
            )}
          </aside>
          </div>
        </Reveal>
      </section>

      <section className="band section-spacious" aria-labelledby="academy-impact-heading">
        <div className="w">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">RV Baking School</span>
                <h2 id="academy-impact-heading">
                  Learn to bake and start your own brand.
                </h2>
              </div>
              <Link className="btn btn-outline" href="/academy">
                {programs.length > 0
                  ? `See ${programs.length} classes →`
                  : "See baking classes →"}
              </Link>
            </div>
          </Reveal>

          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-num">
                <CountUp value={settings.studentsTaught} />
              </span>
              <span className="stat-label">Students taught</span>
            </div>
            <div className="stat-card">
              <span className="stat-num">
                <CountUp value={settings.studentsGraduated} />
              </span>
              <span className="stat-label">Graduates</span>
            </div>
            <div className="stat-card">
              <span className="stat-num">
                <CountUp value={settings.cohortsCompleted} />
              </span>
              <span className="stat-label">Classes finished</span>
            </div>
            <div className="stat-card">
              <span className="stat-num">
                <CountUp value={settings.yearsExperience} suffix=" yrs" />
              </span>
              <span className="stat-label">Years baking</span>
            </div>
          </div>

          {programs.length > 0 && (
            <div className="grid-3" style={{ marginTop: 40 }}>
              {programs.slice(0, 3).map((prog, index) => (
                <Reveal key={prog.id} delay={index * 75} variant="scale">
                  <article className="panel program-band-card">
                    <div className="program-meta">
                      <span className="pill band-pill">{prog.level}</span>
                      <span className="pill pill-gold" style={{ color: "#ffffff" }}>
                        {naira(prog.fee)}
                      </span>
                    </div>
                    <h3>{prog.title}</h3>
                    <p style={{ fontSize: 14, opacity: 0.84 }}>
                      {prog.duration}
                      {prog.nextStartDate ? ` • Starts ${prog.nextStartDate}` : ""}
                    </p>
                    <p style={{ fontSize: 15, opacity: 0.9 }}>{prog.description}</p>
                    <Link className="btn btn-outline btn-sm" href="/academy#apply">
                      Apply now
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {featuredGraduates.length > 0 && (
        <section className="w section-spacious">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">Our Graduates</span>
                <h2>Students who trained with us.</h2>
              </div>
              <Link className="btn btn-outline btn-sm" href="/academy#graduates">
                Meet all graduates
              </Link>
            </div>
          </Reveal>

          <div className="grid-3">
            {featuredGraduates.map((grad, index) => (
              <Reveal key={grad.id} delay={index * 70} variant="scale">
                <article className="panel" style={{ height: "100%" }}>
                  {grad.photoUrl ? (
                    <img
                      src={grad.photoUrl}
                      alt={grad.name}
                      className="grad-img"
                      style={{ aspectRatio: "16/10", borderRadius: 14 }}
                    />
                  ) : null}
                  <div className="program-meta">
                    {grad.cohort && <span className="pill">{grad.cohort}</span>}
                    {grad.businessName && (
                      <span className="pill pill-gold">{grad.businessName}</span>
                    )}
                  </div>
                  <h3>{grad.name}</h3>
                  {grad.programTitle && (
                    <p className="muted" style={{ fontSize: 14 }}>
                      {grad.programTitle}
                    </p>
                  )}
                  {grad.story && <p style={{ fontSize: 15 }}>{grad.story}</p>}
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {featuredGallery.length > 0 && (
        <section className="w section-spacious">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">Photo Gallery</span>
                <h2>Recent cakes &amp; party tables.</h2>
              </div>
              <Link className="btn btn-outline btn-sm" href="/about#gallery">
                See full gallery
              </Link>
            </div>
          </Reveal>

          <div className="cards">
            {featuredGallery.map((item, index) => (
              <Reveal key={item.id} delay={index * 65} variant="scale">
                <article className="card product-card">
                  <div className="card-media">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="gallery-img" loading="lazy" />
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
        </section>
      )}

      {featuredReviews.length > 0 && (
        <section className="w section-spacious">
          <Reveal>
            <div className="section-head">
              <div>
                <span className="eyebrow">Reviews</span>
                <h2>What customers &amp; students say.</h2>
              </div>
            </div>
          </Reveal>

          <div className="grid-3">
            {featuredReviews.map((rev, index) => (
              <Reveal key={rev.id} delay={index * 70} variant="up">
                <blockquote className="quote-card" style={{ height: "100%" }}>
                  <p className="quote-text">“{rev.quote}”</p>
                  <footer>
                    <b>{rev.authorName}</b>{" "}
                    <span className="muted" style={{ fontSize: 14 }}>
                      • {rev.role}
                    </span>
                  </footer>
                </blockquote>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <HomeFaq />

      <section className="w" style={{ paddingTop: 24, paddingBottom: 68 }}>
        <Reveal variant="scale">
          <div className="cta-banner">
            <div>
              <span className="eyebrow">Ready To Start?</span>
              <h2>Order a treat or join our next class.</h2>
              <p className="muted" style={{ maxWidth: "38em" }}>
                Pick cakes and snacks from the menu, or save your spot in our next baking
                class.
              </p>
            </div>
            <div className="btn-row">
              <Link className="btn btn-shine" href="/menu">
                Order now
              </Link>
              <Link className="btn btn-outline" href="/academy#apply">
                Join a class
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
