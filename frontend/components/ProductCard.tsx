"use client";
import { naira } from "../lib/api";
import type { Product } from "../lib/types";
import { useCart } from "./CartContext";

export default function ProductCard({ product }: { product: Product }) {
  const { cart, changeQty } = useCart();
  const qty = cart[product.id] || 0;

  return (
    <article className={`card ${product.available ? "" : "off"}`}>
      <div className="card-media">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} />
        ) : (
          <div className="ph">
            <div>
              {product.name[0]}
              <span className="ph-sub">{product.category}</span>
            </div>
          </div>
        )}
        {!product.available ? (
          <span className="badge-top">Sold out</span>
        ) : product.featured ? (
          <span className="badge-top">Signature</span>
        ) : null}
      </div>

      <div>
        <h4 className="card-title">{product.name}</h4>
        {product.description && <p className="card-desc">{product.description}</p>}
      </div>

      <div style={{ display: "grid", gap: 10 }}>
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
              <b>{qty}</b>
              <button
                type="button"
                aria-label={`Add one ${product.name}`}
                onClick={() => changeQty(product.id, 1)}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => changeQty(product.id, 1)}
            >
              Add to box
            </button>
          ))}
      </div>
    </article>
  );
}
