import { ArrowUpRight, ImageOff } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export function ProductImage({ src, alt, className, loading }) {
  const [failed, setFailed] = useState(null);
  if (!src || failed === src) return <span className={`store-image-fallback ${className || ""}`} role="img" aria-label="Product image unavailable"><ImageOff /></span>;
  const imageUrl = src.startsWith("/api/products/") ? api.getUri({ url: src }) : src;
  return <img src={imageUrl} alt={alt} className={className} loading={loading} onError={() => setFailed(src)} />;
}

export default function ProductCard({ product }) {
  return (
    <Link className="store-product" to={`/product/${product._id}`}>
      <div className="store-product-photo">
        <ProductImage src={product.image} alt={product.name} loading="lazy" />
        {product.countInStock <= 0 && <span className="store-sold-out">Sold out</span>}
      </div>
      <div className="store-product-info">
        <div><span className="store-kicker">{product.category || "Clothing"}</span><h3>{product.name}</h3><span>${product.price.toFixed(2)}</span></div>
        <ArrowUpRight size={19} aria-hidden="true" />
      </div>
    </Link>
  );
}
