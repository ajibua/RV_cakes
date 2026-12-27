"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useCart } from "../../components/CartContext";
import {
  AcademyAdmin,
  CompanySettingsAdmin,
  GalleryReviewsAdmin,
  GraduatesAdmin,
  ProductsAdmin,
} from "../../components/admin/AdminSections";
import * as api from "../../lib/api";
import {
  EMPTY_SETTINGS,
  ORDER_STATUSES,
  type Enrollment,
  type GalleryItem,
  type Graduate,
  type Order,
  type Product,
  type ShopSettings,
  type Testimonial,
  type TrainingProgram,
} from "../../lib/types";

type Tab = "Orders" | "Products" | "Academy" | "Graduates" | "Gallery" | "Company";
const TABS: Tab[] = ["Orders", "Products", "Academy", "Graduates", "Gallery", "Company"];

export default function AdminPage() {
  const { refreshSettings } = useCart();
  const [authed, setAuthed] = useState(false);
  const [email, setEmail] = useState("admin@rvcakes.com");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState<Tab>("Orders");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [msg, setMsg] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [graduates, setGraduates] = useState<Graduate[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<ShopSettings>(EMPTY_SETTINGS);

  const loadAll = useCallback(async () => {
    const [p, o, pr, enr, gr, gal, rev, set] = await Promise.all([
      api.getProducts(),
      api.getOrders(),
      api.getPrograms(true),
      api.getEnrollments(),
      api.getGraduates(),
      api.getGallery(),
      api.getTestimonials(),
      api.getSettings(),
    ]);
    setProducts(p);
    setOrders(o);
    setPrograms(pr);
    setEnrollments(enr);
    setGraduates(gr);
    setGallery(gal);
    setTestimonials(rev);
    setSettings(set);
  }, []);

  useEffect(() => {
    if (api.getAdminToken()) {
      setAuthed(true);
      loadAll().catch((err) => {
        const message = err instanceof Error ? err.message : "Could not load admin data.";
        setMsg(message);
        if (/authentication required|invalid or expired session token/i.test(message)) {
          api.setAdminToken(null);
          setAuthed(false);
          setLoginError("Your admin session expired. Please sign in again.");
        }
      });
    }
  }, [loadAll]);

  useEffect(() => {
    if (!authed || !api.isRemoteApiConfigured()) return;
    const timer = window.setInterval(async () => {
      try {
        const [o, enr] = await Promise.all([api.getOrders(), api.getEnrollments()]);
        setOrders(o);
        setEnrollments(enr);
      } catch {
        // ignore transient background poll errors
      }
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [authed]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError("");
    try {
      await api.adminLogin(email, password);
      await loadAll();
      setAuthed(true);
    } catch (err) {
      api.setAdminToken(null);
      setAuthed(false);
      setLoginError(err instanceof Error ? err.message : "Sign-in failed.");
    }
  };

  const run = async (fn: () => Promise<unknown>, done: string) => {
    try {
      await fn();
      await loadAll();
      await refreshSettings();
      setMsg(done);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Action failed.";
      setMsg(message);
      if (/authentication required|invalid or expired session token/i.test(message)) {
        api.setAdminToken(null);
        setAuthed(false);
        setLoginError("Your admin session expired. Please sign in again.");
      }
    }
  };

  const remoteConfigured = api.isRemoteApiConfigured();

  if (!authed) {
    return (
      <section className="w admin" style={{ maxWidth: 460 }}>
        <span className="eyebrow">Management Access</span>
        <h2 style={{ marginBottom: 14 }}>RV Admin Portal</h2>
        <p className="muted" style={{ marginBottom: 20 }}>
          Sign in to manage orders, menu products, training cohorts, graduate showcase, and
          company details.
        </p>

        {!remoteConfigured && (
          <p className="status-banner" style={{ marginBottom: 18 }}>
            Local Demo Mode active (backend not connected yet). Demo credentials:{" "}
            <code>admin@rvcakes.com</code> / <code>rvadmin123</code>
          </p>
        )}

        <form className="panel" onSubmit={handleLogin}>
          <label>
            Admin email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter admin password"
            />
          </label>
          {loginError && (
            <p role="alert" style={{ color: "#b91c1c", fontWeight: 600 }}>
              {loginError}
            </p>
          )}
          <button className="btn" type="submit">
            Sign in
          </button>
        </form>
      </section>
    );
  }

  const filteredOrders =
    statusFilter === "all" ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <section className="w admin">
      <div className="admin-head">
        <div>
          <span className="eyebrow">
            {remoteConfigured ? "Connected to Backend API" : "Local Demo Mode"}
          </span>
          <h2 style={{ marginBottom: 4 }}>Shop &amp; Academy Manager</h2>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => {
            api.setAdminToken(null);
            setAuthed(false);
          }}
        >
          Sign out
        </button>
      </div>

      <div className="sw" style={{ justifyContent: "flex-start", marginBottom: 20 }}>
        {TABS.map((t) => (
          <button key={t} type="button" aria-pressed={t === tab} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {msg && (
        <p role="status" className="status-banner filter-fade" style={{ marginBottom: 20 }}>
          {msg}
        </p>
      )}

      <div key={tab} className="filter-fade">
      {tab === "Orders" && (
        <div className="panel">
          <div className="toolbar" style={{ marginBottom: 12 }}>
            <h3>Orders ({filteredOrders.length})</h3>
            <select
              style={{ width: "auto" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter orders by status"
            >
              <option value="all">All statuses</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="muted">No orders match this filter yet.</p>
          ) : (
            filteredOrders.map((o) => (
              <div key={o.id} className="line">
                <div>
                  <b>
                    {o.orderCode} • {o.customerName}
                  </b>{" "}
                  — <a href={`tel:${o.phone}`}>{o.phone}</a> • {o.email}
                  <p className="muted" style={{ fontSize: 14 }}>
                    Needed: {o.neededDate} • {o.deliveryType}
                    {o.deliveryAddress ? ` (${o.deliveryAddress})` : ""}
                  </p>
                  <p style={{ fontSize: 15 }}>
                    {o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")} (
                    <b>{api.naira(o.total)}</b>)
                  </p>
                  {o.note && (
                    <p className="muted" style={{ fontSize: 14 }}>
                      Note: {o.note}
                    </p>
                  )}
                </div>
                <select
                  aria-label={`Order status for ${o.orderCode}`}
                  value={o.status}
                  onChange={(e) =>
                    run(
                      () =>
                        api.updateOrder({
                          ...o,
                          status: e.target.value as Order["status"],
                        }),
                      `Order ${o.orderCode} updated`
                    )
                  }
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "Products" && <ProductsAdmin products={products} run={run} />}
      {tab === "Academy" && (
        <AcademyAdmin programs={programs} enrollments={enrollments} run={run} />
      )}
      {tab === "Graduates" && (
        <GraduatesAdmin settings={settings} graduates={graduates} run={run} />
      )}
      {tab === "Gallery" && (
        <GalleryReviewsAdmin gallery={gallery} testimonials={testimonials} run={run} />
      )}
      {tab === "Company" && <CompanySettingsAdmin settings={settings} run={run} />}
      </div>
    </section>
  );
}
