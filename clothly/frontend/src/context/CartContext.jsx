import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";

const CartContext = createContext();

function limit(product) {
  return Math.min(product.countInStock ?? 999, 999);
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("cart") || "[]");
      return Array.isArray(stored) ? stored.filter((item) => item?._id && Number.isFinite(item.price) && Number.isSafeInteger(item.qty) && item.qty > 0) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => { localStorage.setItem("cart", JSON.stringify(items)); }, [items]);

  function add(product, quantity = 1) {
    if (!Number.isSafeInteger(quantity) || quantity < 1 || limit(product) < 1) return;
    setItems((previous) => {
      const existing = previous.find((item) => item._id === product._id);
      const next = { ...product, qty: Math.min((existing?.qty || 0) + quantity, limit(product)) };
      return existing ? previous.map((item) => item._id === product._id ? next : item) : [...previous, next];
    });
  }

  function updateQty(id, qty) {
    if (!Number.isSafeInteger(qty) || qty < 1) return;
    setItems((previous) => previous.map((item) => item._id === id ? { ...item, qty: Math.max(1, Math.min(qty, limit(item))) } : item));
  }

  async function refresh() {
    const results = await Promise.all(items.map(async (item) => {
      try {
        const { data } = await api.get(`/api/products/${item._id}`);
        return [item._id, data];
      } catch (error) {
        if (error.response?.status === 404) return [item._id, null];
        throw error;
      }
    }));
    const products = new Map(results);
    setItems((current) => current.flatMap((item) => {
      if (!products.has(item._id)) return [item];
      const product = products.get(item._id);
      if (!product || limit(product) < 1) return [];
      return [{ ...product, qty: Math.min(item.qty, limit(product)) }];
    }));
    return "Bag updated. Items that are no longer available were removed.";
  }

  const remove = (id) => setItems((previous) => previous.filter((item) => item._id !== id));
  const clear = () => setItems([]);
  const total = items.reduce((sum, item) => sum + Math.round(item.price * 100) * item.qty, 0) / 100;
  return <CartContext.Provider value={{ items, add, updateQty, refresh, remove, clear, total }}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
