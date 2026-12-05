import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { ProductImage } from "../components/ProductCard";
import { money, shippingFor } from "../commerce";

export default function CartPage() {
  const { items, remove, updateQty, refresh, total } = useCart();
  const [status, setStatus] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  async function refreshBag() {
    setRefreshing(true);
    setStatus("");
    try {
      setStatus(await refresh());
    } catch {
      setStatus("Couldn't refresh your bag. Try again.");
    } finally {
      setRefreshing(false);
    }
  }

  if (!items.length) return (
    <div className="store-empty">
      <ShoppingBag size={35} />
      <h1 className="section-title">Your bag is empty</h1>
      {status && <p role="status">{status}</p>}
      <Link to="/shop" className="btn-clothly btn-primary-clothly">Browse the collection <ArrowRight size={17} /></Link>
    </div>
  );

  const shipping = shippingFor(total);
  return (
    <>
      <Link className="store-back" to="/shop"><ArrowLeft size={17} /> Continue shopping</Link>
      <h1 className="section-title">Your shopping bag</h1>
      <div className="store-cart">
        <div>
          {items.map((item) => (
            <article className="cart-item" key={item._id}>
              <Link to={`/product/${item._id}`}><ProductImage className="cart-item-img" src={item.image} alt={item.name} /></Link>
              <div className="cart-item-info">
                <Link className="cart-item-name" to={`/product/${item._id}`}>{item.name}</Link>
                <p>{money(item.price)} each</p>
                <div className="store-cart-controls">
                  <div className="qty-selector" role="group" aria-label={`Quantity of ${item.name}`}>
                    <button className="qty-btn" disabled={item.qty <= 1} aria-label={`Decrease ${item.name} quantity`} onClick={() => updateQty(item._id, item.qty - 1)}><Minus size={15} /></button>
                    <output className="qty-display" aria-label="Quantity">{item.qty}</output>
                    <button className="qty-btn" disabled={item.qty >= Math.min(item.countInStock ?? 999, 999)} aria-label={`Increase ${item.name} quantity`} onClick={() => updateQty(item._id, item.qty + 1)}><Plus size={15} /></button>
                  </div>
                  <button className="btn-clothly btn-ghost-clothly store-remove" aria-label={`Remove ${item.name}`} onClick={() => remove(item._id)}><Trash2 size={17} /></button>
                </div>
              </div>
              <strong className="cart-item-price">{money(item.price * item.qty)}</strong>
            </article>
          ))}
          <button className="btn-clothly btn-outline-clothly" disabled={refreshing} onClick={refreshBag}>{refreshing ? "Refreshing…" : "Refresh prices and availability"}</button>
          {!!status && <p className="store-cart-status" role="status">{status}</p>}
        </div>
        <aside className="cart-summary">
          <h2>Order summary</h2>
          <div className="store-order-head"><span>Subtotal</span><span>{money(total)}</span></div>
          <div className="store-order-head"><span>Shipping</span><span>{shipping ? money(shipping) : "Free"}</span></div>
          <div className="store-order-head"><strong>Total</strong><strong>{money(total + shipping)}</strong></div>
          <Link className="btn-clothly btn-primary-clothly store-add" to="/checkout">Checkout <ArrowRight size={17} /></Link>
        </aside>
      </div>
    </>
  );
}
