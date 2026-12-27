"use client";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { naira, trackOrder } from "../../lib/api";
import { Reveal } from "../../components/Motion";
import { ORDER_STATUSES, type Order } from "../../lib/types";

const ACTIVE_STEPS = ORDER_STATUSES.filter((s) => s !== "cancelled");

function TrackContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [code, setCode] = useState(initialCode);
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");

  useEffect(() => {
    if (initialCode) setCode(initialCode);
  }, [initialCode]);

  // Live status polling while an active order is displayed
  useEffect(() => {
    if (!order || order.status === "delivered" || order.status === "cancelled") return;
    if (!code.trim() || !phone.trim()) return;

    const timer = window.setInterval(async () => {
      try {
        const latest = await trackOrder(code, phone);
        if (latest) setOrder(latest);
      } catch {
        // keep current displayed order on transient error
      }
    }, 12_000);

    return () => window.clearInterval(timer);
  }, [order, code, phone]);

  const handleLookup = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setSearched(true);
    setLookupError("");
    try {
      const found = await trackOrder(code, phone);
      setOrder(found);
    } catch (err) {
      setOrder(null);
      setLookupError(err instanceof Error ? err.message : "Order tracking is unavailable right now.");
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = order ? ACTIVE_STEPS.indexOf(order.status as (typeof ACTIVE_STEPS)[number]) : -1;

  return (
    <>
      <section className="w page-hero">
        <span className="eyebrow">Order Tracker</span>
        <h1>Check your order.</h1>
        <p>
          Type in the order code from your receipt and the phone number you used at
          checkout.
        </p>
      </section>

      <section className="w section-spacious">
        <div className="order">
          <Reveal variant="scale">
            <form className="panel" onSubmit={handleLookup}>
              <label>
                Order code
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                  placeholder="e.g. RV-48219374"
                />
              </label>
              <label>
                Phone number
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  placeholder="Phone number on the order"
                />
              </label>
              <button className="btn btn-shine" type="submit" disabled={loading}>
                {loading ? "Checking..." : "Check status"}
              </button>
            </form>
          </Reveal>

          <Reveal delay={90} variant="scale">
            <div className="panel panel-lilac">
              {lookupError ? (
                <div role="alert" className="filter-fade">
                  <h3>Could not check that order right now</h3>
                  <p className="muted">{lookupError}</p>
                </div>
              ) : !searched ? (
                <div>
                  <h3>Ready when you are</h3>
                  <p className="muted">
                    Every time our kitchen updates your order, you&apos;ll see it live right here.
                  </p>
                </div>
              ) : !order ? (
                <div className="filter-fade">
                  <h3>We couldn&apos;t find that order</h3>
                  <p className="muted">
                    Check the order code and phone number again, or call us if you need help.
                  </p>
                </div>
              ) : (
                <div key={order.orderCode} className="filter-fade" style={{ display: "grid", gap: 14 }}>
                  <div className="program-meta">
                    <span className="pill pill-gold">{order.orderCode}</span>
                    <span className="pill">{order.deliveryType}</span>
                    <span className="pill">Needed: {order.neededDate}</span>
                  </div>
                  <h3>Hi {order.customerName}</h3>
                  {order.status === "cancelled" ? (
                    <p className="status-banner">This order was marked as cancelled.</p>
                  ) : (
                    <div className="timeline">
                      {ACTIVE_STEPS.map((step, i) => (
                        <div
                          key={step}
                          className={`step-node ${
                            i === currentIdx ? "current" : i < currentIdx ? "done" : ""
                          }`}
                        >
                          {step}
                        </div>
                      ))}
                    </div>
                  )}
                  <div>
                    <b>Items</b>
                    <ul className="curriculum-list" style={{ marginTop: 6 }}>
                      {order.items.map((item) => (
                        <li key={item.id}>
                          {item.qty} × {item.name} ({naira(item.price * item.qty)})
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p>
                    <b>Total: {naira(order.total)}</b>
                  </p>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<section className="w page-hero"><p>Loading tracker...</p></section>}>
      <TrackContent />
    </Suspense>
  );
}
