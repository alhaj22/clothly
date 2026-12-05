import { ArrowLeft, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../api";
import { ProductImage } from "../../components/ProductCard";

const EMPTY = { name: "", price: "", category: "", countInStock: "", image: "", description: "" };

function ProductForm({ id }) {
  const [form, setForm] = useState(id ? null : EMPTY);
  const [initialStock, setInitialStock] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();
    api.get(`/api/admin/products/${id}`, { signal: controller.signal })
      .then(({ data }) => {
        setInitialStock(data.countInStock ?? 0);
        setForm(Object.fromEntries(Object.entries(EMPTY).map(([key, fallback]) => [key, data[key] ?? fallback])));
      }).catch(() => {
        if (!controller.signal.aborted) setError("Couldn't load the product.");
      });
    return () => controller.abort();
  }, [id]);

  function field(key) {
    return { id: key, value: form[key], onChange: (event) => setForm((previous) => ({ ...previous, [key]: event.target.value })) };
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    setError("");
    if (file.size > 512 * 1024) {
      setError("Choose an image smaller than 512 KB or enter a hosted image URL.");
      return;
    }
    const body = new FormData();
    body.append("image", file);
    setUploading(true);
    try {
      const { data } = await api.post("/api/admin/products/upload", body);
      setForm((previous) => ({ ...previous, image: data.url }));
    } catch (error) {
      setError(error.response?.data?.message || "Couldn't upload that image.");
    } finally {
      setUploading(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = { ...form, price: Number(form.price), countInStock: Number(form.countInStock) };
    try {
      if (id) {
        if (payload.countInStock === initialStock) delete payload.countInStock;
        else payload.expectedStock = initialStock;
        await api.put(`/api/admin/products/${id}`, payload);
      } else {
        await api.post("/api/admin/products", payload);
      }
      navigate("/admin/products");
    } catch (error) {
      setError(error.response?.data?.message || "Couldn't save the product.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="checkout-wrap">
      <Link className="store-back" to="/admin/products"><ArrowLeft size={17} /> Products</Link>
      <h1 className="section-title">{id ? "Edit product" : "New product"}</h1>
      {error && <p role="alert">{error}</p>}
      {!form && !error && <p role="status">Loading product…</p>}
      {form && <form className="cl-card store-order" onSubmit={submit}>
        <fieldset disabled={saving || uploading}>
          <div className="mb-3"><label className="cl-label" htmlFor="name">Product name</label><input className="cl-input" required maxLength={160} {...field("name")} /></div>
          <div className="mb-3"><label className="cl-label" htmlFor="category">Category</label><input className="cl-input" maxLength={80} {...field("category")} /></div>
          <div className="mb-3"><label className="cl-label" htmlFor="price">Price in USD</label><input className="cl-input" type="number" min="0" max="1000000" step="0.01" required {...field("price")} /></div>
          <div className="mb-3"><label className="cl-label" htmlFor="countInStock">Units in stock</label><input className="cl-input" type="number" min="0" step="1" required {...field("countInStock")} /></div>
          <div className="mb-3"><label className="cl-label" htmlFor="description">Description</label><textarea className="cl-input" rows={4} maxLength={5000} {...field("description")} /></div>
          <div className="mb-3">
            <label className="cl-label" htmlFor="image">Image URL</label>
            <input className="cl-input" {...field("image")} value={form.image.startsWith("data:") ? "" : form.image} />
            <label className="cl-label mt-2" htmlFor="upload"><Upload size={16} /> Upload a JPEG, PNG, or WebP (512 KB max)</label>
            <input id="upload" className="cl-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} />
            {form.image && <ProductImage className="store-admin-image" src={form.image} alt="Product preview" />}
          </div>
          <button className="btn-clothly btn-primary-clothly">{saving ? "Saving…" : uploading ? "Uploading…" : "Save product"}</button>
        </fieldset>
      </form>}
    </section>
  );
}

export default function AdminProductForm() {
  const { id } = useParams();
  return <ProductForm key={id || "new"} id={id} />;
}
