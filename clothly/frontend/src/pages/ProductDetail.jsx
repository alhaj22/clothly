import { ArrowLeft, Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api";
import { money } from "../commerce";
import { ProductImage } from "../components/ProductCard";
import { useCart } from "../context/CartContext";

function Detail({ id }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { items, add } = useCart();

  useEffect(() => {
    const controller = new AbortController();
    api.get(`/api/products/${id}`, { signal: controller.signal })
      .then(({ data }) => setProduct(data))
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.response?.status === 404 ? "This product is unavailable." : "Couldn't load this product.");
      });
    return () => controller.abort();
  }, [id, attempt]);

  if (error) return <div className="store-empty" role="alert"><p>{error}</p><button className="btn-clothly btn-outline-clothly" onClick={() => { setError(""); setAttempt((value) => value + 1); }}>Try again</button>{" "}<Link to="/shop">Back to shop</Link></div>;
  if (!product) return <p className="cl-loading" role="status">Loading product…</p>;

  const remaining = Math.max(0, Math.min(product.countInStock, 999) - (items.find((item) => item._id === id)?.qty || 0));
  const selected = Math.max(1, Math.min(quantity, remaining));

  return (
    <>
      <Link to="/shop" className="store-back"><ArrowLeft size={17} /> Shop all</Link>
      <div className="store-detail">
        <div className="detail-img-wrap"><ProductImage src={product.image} alt={product.name} /></div>
        <section>
          <span className="store-kicker">{product.category || "Clothing"}</span>
          <h1 className="section-title">{product.name}</h1>
          <p className="detail-price">{money(product.price)}</p>
          <p className="store-back">{product.countInStock > 0 ? <><Check size={17} /> In stock</> : "Sold out"}</p>
          {product.description && <p className="store-description">{product.description}</p>}
          <div className="qty-selector" aria-label="Quantity" role="group">
            <button className="qty-btn" aria-label="Decrease quantity" disabled={selected <= 1} onClick={() => setQuantity(selected - 1)}><Minus size={16} /></button>
            <output className="qty-display" aria-label="Selected quantity">{selected}</output>
            <button className="qty-btn" aria-label="Increase quantity" disabled={selected >= remaining} onClick={() => setQuantity(selected + 1)}><Plus size={16} /></button>
          </div>
          <button className="btn-clothly btn-primary-clothly store-add" disabled={remaining === 0} onClick={() => { add(product, selected); setQuantity(1); toast.success(`Added to your bag: ${product.name}`); }}>
            <ShoppingBag size={18} /> {product.countInStock === 0 ? "Sold out" : remaining === 0 ? "Available quantity already in your bag" : "Add to bag"}
          </button>
        </section>
      </div>
    </>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  return <Detail key={id} id={id} />;
}
