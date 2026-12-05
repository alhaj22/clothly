import { Package, Truck } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api";
import { money } from "../commerce";

export default function OrderList({ admin = false }) {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    api.get(admin ? "/api/orders/admin" : "/api/orders/mine", { signal: controller.signal })
      .then(({ data }) => setOrders(data))
      .catch(() => {
        if (!controller.signal.aborted) setError("Orders couldn't load.");
      });
    return () => controller.abort();
  }, [admin, attempt]);

  async function advance(order, status) {
    setUpdating(order._id);
    setError("");
    try {
      const { data } = await api.patch(`/api/orders/admin/${order._id}`, { status });
      setOrders((current) => current.map((entry) => entry._id === data._id ? { ...entry, status: data.status } : entry));
    } catch (error) {
      setError(error.response?.data?.message || "Unable to update this order.");
    } finally {
      setUpdating(null);
    }
  }

  return (
    <section className="store-orders" aria-labelledby="orders-heading">
      <h2 id="orders-heading">{admin ? "Order fulfillment" : "Order history"}</h2>
      {error && <p role="alert">{error} <button className="btn-clothly btn-outline-clothly" onClick={() => { setError(""); setOrders(null); setAttempt((value) => value + 1); }}>Reload orders</button></p>}
      {!orders && !error && <p role="status">Loading orders…</p>}
      {orders?.length === 0 && <p>No orders yet.</p>}
      {orders?.map((order) => {
        const next = { Pending: "Shipped", Shipped: "Delivered" }[order.status];
        return (
          <article key={order._id} className="cl-card store-order">
            <div className="store-order-head"><strong><Package size={17} /> Order {order._id.slice(-8).toUpperCase()}</strong><span className="cl-chip">{order.status}</span></div>
            <p>{new Date(order.createdAt).toLocaleDateString()} · {money(order.total)}{order.paymentMethod === "cash_on_delivery" && " · Cash on delivery"}</p>
            <ul>{order.items.map((item) => <li key={item._id}>{item.name} × {item.qty}</li>)}</ul>
            {admin && <><p>{order.user?.name} · {order.user?.email}<br />{order.address}</p>
              {next && order.paymentMethod === "cash_on_delivery" && <button className="btn-clothly btn-outline-clothly" disabled={updating !== null} onClick={() => advance(order, next)}><Truck size={17} /> Mark {next.toLowerCase()}</button>}</>}
          </article>
        );
      })}
    </section>
  );
}
