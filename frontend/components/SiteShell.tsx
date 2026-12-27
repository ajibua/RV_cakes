"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createOrder, getProducts, naira } from "../lib/api";
import type { Order, Product } from "../lib/types";
import { useCart } from "./CartContext";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/about", label: "About & Gallery" },
  { href: "/academy", label: "Baking School" },
  { href: "/track", label: "Track Order" },
];

export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    cart,
    drawerOpen,
    setDrawerOpen,
    changeQty,
    clearCart,
    totalCount,
    cartPulse,
    toast,
    dismissToast,
    settings,
    catalogProducts,
    registerProducts,
  } = useCart();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("pickup");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (catalogProducts.length > 0) {
      setProducts(catalogProducts);
    } else {
      getProducts().then((list) => {
        setProducts(list);
        registerProducts(list);
      });
    }
  }, [catalogProducts, registerProducts]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileNavOpen && !drawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileNavOpen(false);
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileNavOpen, drawerOpen, setDrawerOpen]);

  const items = products
    .filter((p) => p.available && cart[p.id])
    .map((p) => ({
      id: p.id,
      name: p.name,
      price: p.price,
      qty: cart[p.id],
    }));

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const hasUnpriced = items.some((i) => !i.price);

  const handleCheckout = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!items.length) {
      setError("Add at least one item from the menu first.");
      return;
    }
    setSubmitting(true);
    setError("");
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      const order = await createOrder({
        customerName: String(data.get("customerName") || ""),
        phone: String(data.get("phone") || ""),
        email: String(data.get("email") || ""),
        neededDate: String(data.get("neededDate") || ""),
        deliveryType,
        deliveryAddress: String(data.get("deliveryAddress") || ""),
        note: String(data.get("note") || ""),
        items,
        total,
      });
      setConfirmedOrder(order);
      clearCart();
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit your order.");
    } finally {
      setSubmitting(false);
    }
  };

  const telegramHandle =
    settings.telegramHandle || process.env.NEXT_PUBLIC_TELEGRAM_HANDLE || "";

  return (
    <>
      <header className={`site-header ${mobileNavOpen ? "menu-open" : ""}`}>
        <div className="w nav-bar">
          <Link className="logo" href="/" onClick={() => setMobileNavOpen(false)}>
            {settings.companyName}
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={pathname === item.href ? "active" : ""}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              key={cartPulse}
              type="button"
              aria-label={`Your order, ${totalCount} items`}
              className={`btn btn-sm btn-shine nav-order-btn ${cartPulse > 0 ? "is-pulsing" : ""}`}
              onClick={() => {
                dismissToast();
                setMobileNavOpen(false);
                setConfirmedOrder(null);
                setDrawerOpen(true);
              }}
            >
              <svg
                className="order-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 7h12l1 12H5L6 7Z" />
                <path d="M9 7a3 3 0 0 1 6 0" />
              </svg>
              <span className="order-label">Your order</span>
              <span className={`order-badge ${totalCount > 0 ? "has-items" : ""}`}>
                {totalCount}
              </span>
            </button>
            <button
              type="button"
              className={`menu-toggle ${mobileNavOpen ? "is-open" : ""}`}
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileNavOpen((v) => !v)}
            >
              <span className="hamburger" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        <div
          id="mobile-nav"
          className={`mobile-nav-wrap ${mobileNavOpen ? "is-open" : ""}`}
          aria-hidden={!mobileNavOpen}
        >
          <div className="mobile-nav-inner">
            <nav className="mobile-nav" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item, idx) => (
                <Link
                  key={item.href}
                  href={item.href}
                  tabIndex={mobileNavOpen ? 0 : -1}
                  className={pathname === item.href ? "active" : ""}
                  style={{ transitionDelay: mobileNavOpen ? `${idx * 40}ms` : "0ms" }}
                  onClick={() => setMobileNavOpen(false)}
                >
                  <span>{item.label}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              ))}
            </nav>
            <div className="mobile-nav-meta">
              <span>
                Open daily {settings.openTime} – {settings.closeTime}
              </span>
              {settings.phone && (
                <a href={`tel:${settings.phone}`} tabIndex={mobileNavOpen ? 0 : -1}>
                  {settings.phone}
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {mobileNavOpen && (
        <button
          type="button"
          className="mobile-nav-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <main>{children}</main>

      {toast && !drawerOpen && (
        <div className="cart-toast" role="status" aria-live="polite">
          <span className="cart-toast-dot" aria-hidden="true" />
          <span>{toast}</span>
          <button
            type="button"
            className="cart-toast-btn"
            onClick={() => {
              dismissToast();
              setConfirmedOrder(null);
              setDrawerOpen(true);
            }}
          >
            View box
          </button>
        </div>
      )}

      <footer>
        <div className="w">
          <div className="footer-grid">
            <div>
              <span className="eyebrow">Cakes, Pastries &amp; Baking School</span>
              {settings.tagline && (
                <p className="muted" style={{ maxWidth: "34em" }}>
                  {settings.tagline}
                </p>
              )}
              <p className="muted" style={{ marginTop: 10, fontSize: 14 }}>
                {settings.address ? `${settings.address} • ` : ""}Open {settings.openTime} –{" "}
                {settings.closeTime}
              </p>
            </div>

            <div className="footer-links">
              <b>Explore</b>
              <Link href="/menu">Full Menu</Link>
              <Link href="/about">Our Story &amp; Photos</Link>
              <Link href="/academy">Baking School &amp; Graduates</Link>
              <Link href="/track">Track Your Order</Link>
            </div>

            <div className="footer-links">
              <b>Contact &amp; Admin</b>
              {settings.email && <a href={`mailto:${settings.email}`}>{settings.email}</a>}
              {settings.phone && <a href={`tel:${settings.phone}`}>{settings.phone}</a>}
              {settings.instagram && (
                <span className="muted" style={{ fontSize: 14 }}>
                  Instagram: {settings.instagram}
                </span>
              )}
              <Link href="/admin">Admin Login</Link>
            </div>
          </div>

          <span className="brand-big">{settings.companyName}</span>
        </div>
      </footer>

      {drawerOpen && (
        <div
          className="drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Your order cart"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="drawer">
            <div className="drawer-head">
              <h3>Your order</h3>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setDrawerOpen(false)}
              >
                Close
              </button>
            </div>

            {confirmedOrder ? (
              <div className="panel panel-lilac">
                <span className="pill pill-gold">Order received</span>
                <h3>Order {confirmedOrder.orderCode}</h3>
                <p>
                  Thanks, <b>{confirmedOrder.customerName}</b>! We got your order and sent
                  it straight to our kitchen.
                </p>
                <p className="muted" style={{ fontSize: 14 }}>
                  Save your code <b>{confirmedOrder.orderCode}</b> so you can check your
                  order status anytime.
                </p>
                <div className="btn-row">
                  <Link
                    href={`/track?code=${encodeURIComponent(confirmedOrder.orderCode)}`}
                    className="btn btn-sm"
                    onClick={() => setDrawerOpen(false)}
                  >
                    Track this order
                  </Link>
                  {telegramHandle && (
                    <a
                      href={`https://t.me/${telegramHandle.replace(/^@/, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      Chat on Telegram
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <>
                {items.length === 0 ? (
                  <div className="panel">
                    <p className="muted">Your box is empty right now.</p>
                    <Link
                      href="/menu"
                      className="btn btn-sm"
                      onClick={() => setDrawerOpen(false)}
                    >
                      Browse the menu
                    </Link>
                  </div>
                ) : (
                  <div>
                    {items.map((item) => (
                      <div key={item.id} className="cart-item">
                        <div>
                          <b>{item.name}</b>
                          <p className="muted" style={{ fontSize: 14 }}>
                            {naira(item.price)}
                          </p>
                        </div>
                        <div className="qty">
                          <button
                            type="button"
                            aria-label={`Remove one ${item.name}`}
                            onClick={() => changeQty(item.id, -1)}
                          >
                            −
                          </button>
                          <span>{item.qty}</span>
                          <button
                            type="button"
                            aria-label={`Add one ${item.name}`}
                            onClick={() => changeQty(item.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                    <p style={{ marginTop: 14 }}>
                      <b>
                        Total: {naira(total)}
                        {hasUnpriced ? " + custom priced items" : ""}
                      </b>
                    </p>
                  </div>
                )}

                <form onSubmit={handleCheckout}>
                  <label>
                    Your name
                    <input name="customerName" required placeholder="e.g. Tolu Adesina" />
                  </label>
                  <label>
                    Phone number
                    <input name="phone" type="tel" required placeholder="e.g. 0803 123 4567" />
                  </label>
                  <label>
                    Email address (for order confirmation)
                    <input name="email" type="email" required placeholder="you@example.com" />
                  </label>
                  <label>
                    Date needed
                    <input name="neededDate" type="date" required />
                  </label>
                  <label>
                    Pickup or delivery
                    <select
                      value={deliveryType}
                      onChange={(e) =>
                        setDeliveryType(e.target.value as "pickup" | "delivery")
                      }
                    >
                      <option value="pickup">Pick up at shop</option>
                      <option value="delivery">Deliver to me</option>
                    </select>
                  </label>
                  {deliveryType === "delivery" && (
                    <label>
                      Delivery address
                      <input
                        name="deliveryAddress"
                        required
                        placeholder="Street, area, and landmark"
                      />
                    </label>
                  )}
                  <label>
                    Cake writing or notes
                    <textarea
                      name="note"
                      rows={3}
                      placeholder="Colours, writing on cake, allergies, or preferred time"
                    />
                  </label>
                  {error && (
                    <p role="alert" style={{ color: "#b91c1c", fontWeight: 600 }}>
                      {error}
                    </p>
                  )}
                  <button
                    className="btn"
                    type="submit"
                    disabled={submitting || !settings.acceptingOrders || items.length === 0}
                  >
                    {!settings.acceptingOrders
                      ? "Orders currently paused"
                      : submitting
                      ? "Submitting order..."
                      : "Place order"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
