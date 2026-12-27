"use client";
import { useRef, useState, type MouseEvent } from "react";
import { naira } from "../lib/api";
import type { Product } from "../lib/types";
import { useCart } from "./CartContext";

export default function ProductCard({ product }: { product: Product }) {
  const { cart, changeQty } = useCart();
  const qty = cart[product.id] || 0;
  const cardRef = useRef<HTMLElement | null>(null);
  const [pop, setPop] = useState(0);

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 4.5).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 4.5).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };

  const resetTilt = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const bumpAdd = () => {
    setPop((n) => n + 1);
    changeQty(product.id, 1, product.name);
  };

  return (
    <article
      ref={cardRef}
      className={`card product-card ${product.available ? "" : "off"}`}
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
    >
      <div className="card-media">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} loading="lazy" />
        ) : (
          <div className="ph">
            <div>
              {product.name[0]}
              <span className="ph-sub">{product.category}</span>
            </div>
          </div>
        )}
        <span className="card-sheen" aria-hidden="true" />
        {!product.available ? (
          <span className="badge-top">Sold out</span>
        ) : product.featured ? (
          <span className="badge-top is-signature">Signature</span>
        ) : null}
      </div>

      <div className="product-card-body">
        <span className="product-cat-label">{product.category}</span>
        <h4 className="card-title">{product.name}</h4>
        {product.description && <p className="card-desc">{product.description}</p>}
      </div>

      <div className="product-card-foot">
        <span className="card-price">
          {product.available ? naira(product.price) : "Currently unavailable"}
        </span>
        {product.available &&
          (qty > 0 ? (
            <div className="qty">
              <button
                type="button"
                aria-label={`Remove one ${product.name}`}
                onClick={() => changeQty(product.id, -1)}
              >
                −
              </button>
              <b key={pop} className="qty-count">
                {qty}
              </b>
              <button
                type="button"
                aria-label={`Add one ${product.name}`}
                onClick={bumpAdd}
              >
                +
              </button>
            </div>
          ) : (
            <button type="button" className="btn btn-sm btn-shine" onClick={bumpAdd}>
              Add to box
            </button>
          ))}
      </div>
    </article>
  );
}
