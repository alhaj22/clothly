import { ArrowLeft, PackagePlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api";
import { useProducts } from "../../components/ProductGrid";
import { money } from "../../commerce";

export default function AdminProducts() {
  const catalog = useProducts("/api/admin/products");
  const [deleting, setDeleting] = useState(false);

  async function remove(product) {
    if (!window.confirm(`Delete ${product.name} from the catalog?`)) return;
    setDeleting(true);
    try {
      await api.delete(`/api/admin/products/${product._id}`);
      catalog.retry();
      toast.success("Product deleted.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Couldn't delete product.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <Link to="/admin" className="store-back"><ArrowLeft size={17} /> Store dashboard</Link>
      <div className="store-section-heading">
        <h1 className="section-title">Products</h1>
        <Link to="/admin/products/new" className="btn-clothly btn-primary-clothly"><PackagePlus size={18} /> New product</Link>
      </div>
      {catalog.loading && <p role="status">Loading products…</p>}
      {catalog.error && <div role="alert">Couldn't load products. <button className="btn-clothly btn-outline-clothly" onClick={catalog.retry}>Try again</button></div>}
      {!catalog.loading && !catalog.error && !catalog.products.length && <p>No products yet.</p>}
      {!!catalog.products.length && <div className="table-responsive">
        <table className="table align-middle">
          <thead><tr><th scope="col">Product</th><th scope="col">Price</th><th scope="col">Stock</th><th scope="col">Actions</th></tr></thead>
          <tbody>
            {catalog.products.map((product) => (
              <tr key={product._id}>
                <th scope="row">{product.name}</th>
                <td>{money(product.price)}</td>
                <td>{product.countInStock ?? 0}</td>
                <td>
                  <Link className="btn-clothly btn-outline-clothly" aria-label={`Edit ${product.name}`} to={`/admin/products/${product._id}/edit`}><Pencil size={17} /></Link>{" "}
                  <button className="btn-clothly btn-danger-clothly" aria-label={`Delete ${product.name}`} disabled={deleting} onClick={() => remove(product)}><Trash2 size={17} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
    </section>
  );
}
