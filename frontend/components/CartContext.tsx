"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getSettings, isRemoteApiConfigured } from "../lib/api";
import { DEFAULT_SETTINGS } from "../lib/seed";
import { EMPTY_SETTINGS, type Product, type ShopSettings } from "../lib/types";

export interface CartMap {
  [productId: string]: number;
}

interface CartContextValue {
  cart: CartMap;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  changeQty: (productId: string, delta: number, productName?: string) => void;
  clearCart: () => void;
  totalCount: number;
  cartPulse: number;
  toast: string;
  dismissToast: () => void;
  settings: ShopSettings;
  refreshSettings: () => Promise<void>;
  catalogProducts: Product[];
  registerProducts: (products: Product[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartMap>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cartPulse, setCartPulse] = useState(0);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | null>(null);
  const [settings, setSettings] = useState<ShopSettings>(
    isRemoteApiConfigured() ? EMPTY_SETTINGS : DEFAULT_SETTINGS
  );
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);

  const dismissToast = useCallback(() => {
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
      toastTimer.current = null;
    }
    setToast("");
  }, []);

  const refreshSettings = useCallback(async () => {
    const latest = await getSettings();
    setSettings(latest);
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("rv:cart");
      if (saved) setCart(JSON.parse(saved) as CartMap);
    } catch {
      // ignore invalid storage
    }
    refreshSettings().catch(() => {});

    if (!isRemoteApiConfigured()) return;
    const onFocus = () => {
      refreshSettings().catch(() => {});
    };
    window.addEventListener("focus", onFocus);
    const timer = window.setInterval(() => {
      refreshSettings().catch(() => {});
    }, 30_000);
    return () => {
      window.removeEventListener("focus", onFocus);
      window.clearInterval(timer);
    };
  }, [refreshSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem("rv:cart", JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const changeQty = (productId: string, delta: number, productName?: string) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[productId] || 0) + delta);
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: nextQty };
    });

    if (delta > 0) {
      setCartPulse((n) => n + 1);
      if (productName) {
        setToast(`Added ${productName} to your box`);
        if (toastTimer.current) window.clearTimeout(toastTimer.current);
        toastTimer.current = window.setTimeout(() => {
          setToast("");
          toastTimer.current = null;
        }, 2600);
      }
    }
  };

  const clearCart = () => setCart({});

  const registerProducts = useCallback((products: Product[]) => {
    setCatalogProducts(products);
  }, []);

  const totalCount = Object.values(cart).reduce((sum, q) => sum + q, 0);

  return (
    <CartContext.Provider
      value={{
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
        refreshSettings,
        catalogProducts,
        registerProducts,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
