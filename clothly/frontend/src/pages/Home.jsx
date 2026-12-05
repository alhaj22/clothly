import { ArrowRight, Banknote, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import ProductGrid, { useProducts } from "../components/ProductGrid";

export default function Home() {
  const catalog = useProducts("/api/products?limit=4");
  return (
    <>
      <section className="store-hero">
        <div className="store-hero-copy">
          <span className="store-kicker">The everyday edit</span>
          <h1>Wear it.<br /><em>Live in it.</em></h1>
          <p>Easy layers and everyday staples, made to go wherever your day takes you.</p>
          <Link className="btn-clothly btn-primary-clothly" to="/shop">Explore the collection <ArrowRight size={17} /></Link>
        </div>
        <div className="store-hero-photo"><img src="/images/clothly-editorial.webp" alt="Two models dressed in neutral everyday layers" fetchPriority="high" /></div>
      </section>
      <div className="store-service">
        <span><Truck size={21} /> Free shipping on orders $50 and up</span>
        <span><Banknote size={21} /> Pay on delivery</span>
      </div>
      <section className="store-featured" aria-labelledby="featured-heading">
        <div className="store-section-heading">
          <div><h2 id="featured-heading">New arrivals</h2><p>The latest additions to the collection.</p></div>
          <Link to="/shop">Shop all <ArrowRight size={17} /></Link>
        </div>
        <ProductGrid {...catalog} />
      </section>
    </>
  );
}
