"use client";
import { useCallback, useEffect, useState } from "react";
import { useCart } from "../../components/CartContext";
import ProductCard from "../../components/ProductCard";
import { getProducts, isRemoteApiConfigured } from "../../lib/api";
import type { Product } from "../../lib/types";

export default function MenuPage() {
  const { registerProducts, setDrawerOpen, totalCount } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [query, setQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const loadProducts = useCallback(async () => {
    try {
      const list = await getProducts();
      setProducts(list);
      registerProducts(list);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load menu.");
    } finally {
      setLoading(false);
    }
  }, [registerProducts]);

  useEffect(() => {
    loadProducts();
    if (!isRemoteApiConfigured()) return;

    const onFocus = () => loadProducts();
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(loadProducts, 30_000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [loadProducts]);

  const filtered = products.filter((p) => {
    if (category !== "All" && p.category !== category) return false;
    if (onlyAvailable && !p.available) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const categories = Array.from(
    new Set(products.map((product) => product.category.trim()).filter(Boolean))
  );
  const activeCategories =
    category === "All"
      ? Array.from(new Set(filtered.map((product) => product.category.trim()).filter(Boolean)))
      : [category];

  return (
    <>
      <section className="w page-hero">
        <span className="eyebrow">Our Menu</span>
        <h1>Pick what you want.</h1>
        <p>
          Add cakes, pastries, parfaits, or drinks to your order box and send your order
          straight to our kitchen.
        </p>
      </section>

      <section className="w section-spacious">
        <div className="toolbar">
          <div className="sw" style={{ justifyContent: "flex-start" }}>
            {["All", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={cat === category}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="btn-row">
            <input
              type="search"
              className="search-input"
              placeholder="Search the menu..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search menu items"
            />
            <label className="check-label">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
              />
              In stock only
            </label>
            {totalCount > 0 && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setDrawerOpen(true)}
              >
                Checkout ({totalCount})
              </button>
            )}
          </div>
        </div>

        {error ? (
          <div className="panel" role="alert">
            <h3>Could not load menu</h3>
            <p className="muted">{error}</p>
          </div>
        ) : loading ? (
          <div className="panel">
            <p className="muted">Loading live menu...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="panel">
            <h3>{products.length ? "Nothing matched your search." : "No menu items added yet."}</h3>
            <p className="muted">
              {products.length
                ? "Try clearing your search or tapping All."
                : "Items added in the Admin page will show up here right away."}
            </p>
          </div>
        ) : (
          activeCategories.map((cat) => {
            const list = filtered.filter((p) => p.category.trim() === cat);
            if (!list.length) return null;
            return (
              <div key={cat} className="group">
                <h3>{cat}</h3>
                <div className="cards">
                  {list.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              </div>
            );
          })
        )}
      </section>
    </>
  );
}
