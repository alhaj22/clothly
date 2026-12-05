import { useEffect, useState } from "react";
import { PackageOpen } from "lucide-react";
import api from "../api";
import ProductCard from "./ProductCard";

export function useProducts(path) {
  const [state, setState] = useState({ products: [], loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api.get(path, { signal: controller.signal }).then(({ data }) => {
      setState({ products: data });
    }).catch(() => {
      if (!controller.signal.aborted) setState({ products: [], error: true });
    });
    return () => controller.abort();
  }, [path, attempt]);

  function retry() {
    setState({ products: [], loading: true });
    setAttempt((value) => value + 1);
  }

  return { ...state, retry };
}

export default function ProductGrid({ products, loading, error, retry, emptyText = "No products are available yet." }) {
  if (loading) return <div className="store-grid" role="status" aria-label="Loading products">{Array.from({ length: 4 }, (_, index) => <div key={index} className="cl-skeleton store-product-skeleton" />)}</div>;
  if (error) return <div className="store-empty" role="alert"><p>The catalog couldn't load.</p><button className="btn-clothly btn-outline-clothly" onClick={retry}>Try again</button></div>;
  if (!products.length) return <div className="store-empty"><PackageOpen aria-hidden="true" /><p>{emptyText}</p></div>;
  return <div className="store-grid">{products.map((product) => <ProductCard key={product._id} product={product} />)}</div>;
}
