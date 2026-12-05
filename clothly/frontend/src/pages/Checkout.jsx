import { Banknote, MoveLeft } from "lucide-react";
import { useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import api from "../api";
import { money, shippingFor } from "../commerce";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

export default function Checkout() {
  const { items, total, clear } = useCart();
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const shipping = shippingFor(total);
  const grandTotal = Math.round((total + shipping) * 100) / 100;

  async function placeOrder(event) {
    event.preventDefault();
    if (pending.current) return;
    setError("");
    pending.current = true;
    setLoading(true);
    try {
      const lines = items.map(({ _id, qty }) => ({ product: _id, qty }));
      const key = `checkout:${user._id}`;
      const payload = new TextEncoder().encode(JSON.stringify([lines, address.trim(), grandTotal]));
      const digest = await window.crypto.subtle.digest("SHA-256", payload);
      const signature = Array.from(new Uint8Array(digest)).join(".");
      const saved = JSON.parse(sessionStorage.getItem(key) || "null");
      const checkoutId = saved?.signature === signature ? saved.checkoutId : window.crypto.randomUUID();
      sessionStorage.setItem(key, JSON.stringify({ signature, checkoutId }));
      await api.post("/api/orders", { items: lines, address, checkoutId, expectedTotal: grandTotal });
      sessionStorage.removeItem(key);
      setCompleted(true);
      clear();
      toast.success("Order placed successfully.");
    } catch (error) {
      setError(error.response?.data?.message || "Couldn't place your order. You can retry safely.");
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  if (completed) return <Navigate to="/profile" replace />;
  if (!items.length) return <Navigate to="/cart" replace />;
  if (!user) return <Navigate to="/login" state={{ from: "/checkout" }} replace />;

  return (
    <section className="checkout-wrap">
      <Link className="store-back" to="/cart"><MoveLeft size={17} /> Back to bag</Link>
      <h1 className="section-title">Checkout</h1>
      <form onSubmit={placeOrder}>
        <div className="cl-card store-order">
          <label className="cl-label" htmlFor="checkout-address">Full delivery address</label>
          <textarea id="checkout-address" className="cl-input" minLength={10} maxLength={500} rows={4} autoComplete="street-address" required value={address} onChange={(event) => setAddress(event.target.value)} disabled={loading} placeholder="Full name, street, city, postal code and country" />
        </div>
        <div className="cl-card store-order">
          <h2>Order summary</h2>
          {items.map((item) => <div className="store-order-head" key={item._id}><span>{item.name} × {item.qty}</span><span>{money(item.price * item.qty)}</span></div>)}
          <div className="store-order-head"><span>Shipping</span><span>{shipping ? money(shipping) : "Free"}</span></div>
          <div className="store-order-head"><strong>Total</strong><strong>{money(grandTotal)}</strong></div>
          <p className="store-back"><Banknote size={18} /> Pay on delivery</p>
        </div>
        {error && <p role="alert">{error}</p>}
        <button className="btn-clothly btn-primary-clothly" disabled={loading}>{loading ? "Placing order…" : `Place order · ${money(grandTotal)}`}</button>
      </form>
    </section>
  );
}
