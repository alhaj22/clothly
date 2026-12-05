import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ProductGrid, { useProducts } from "../components/ProductGrid";

export default function Shop() {
  const catalog = useProducts("/api/products");
  const [params, setParams] = useSearchParams();
  const search = params.get("q") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") || "";
  const categories = [...new Set(catalog.products.map((product) => product.category).filter(Boolean))].sort();

  function change(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === "q" });
  }

  const query = search.trim().toLowerCase();
  const filtered = catalog.products.filter((product) => (
    (!category || product.category === category) &&
    [product.name, product.category, product.description].some((value) => value?.toLowerCase().includes(query))
  ));
  if (sort === "price-low") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price-high") filtered.sort((a, b) => b.price - a.price);

  return (
    <section className="store-shop">
      <h1 className="section-title">Shop the collection</h1>
      <div className="store-filters">
        <label className="store-search"><Search size={18} /><input key={params.get("search")} autoFocus={params.has("search")} type="search" placeholder="Search the collection" aria-label="Search products" value={search} onChange={(event) => change("q", event.target.value)} /></label>
        <select className="cl-input" aria-label="Filter by category" value={category} onChange={(event) => change("category", event.target.value)}>
          <option value="">All categories</option>
          {categories.map((name) => <option key={name}>{name}</option>)}
        </select>
        <select className="cl-input" aria-label="Sort products" value={sort} onChange={(event) => change("sort", event.target.value)}>
          <option value="">Newest first</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
        </select>
      </div>
      {!catalog.loading && !catalog.error && <p className="store-result-count" role="status">{filtered.length} {filtered.length === 1 ? "product" : "products"}</p>}
      <ProductGrid {...catalog} products={filtered} emptyText={search || category ? "No products match your filters." : undefined} />
    </section>
  );
}
