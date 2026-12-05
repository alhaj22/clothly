import { Search, ShoppingBag, UserRound } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { user } = useAuth();
  const { items } = useCart();
  const count = items.reduce((sum, item) => sum + item.qty, 0);
  return (
    <header className="store-header">
      <div className="store-announcement">Free shipping on orders $50 and up</div>
      <nav className="store-nav" aria-label="Main navigation">
        <Link className="store-wordmark" to="/">clothly<span>.</span></Link>
        <div className="store-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/shop">Shop all</NavLink>
          {user?.isAdmin && <NavLink to="/admin">Admin</NavLink>}
        </div>
        <div className="store-actions">
          <Link to="/shop?search=1" aria-label="Search products"><Search size={20} /></Link>
          <Link to={user ? "/profile" : "/login"} aria-label="Account"><UserRound size={20} /></Link>
          <Link to="/cart" aria-label={`Shopping bag, ${count} items`}><ShoppingBag size={20} /><span className="store-count">{count}</span></Link>
        </div>
      </nav>
    </header>
  );
}
