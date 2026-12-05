import { Boxes } from "lucide-react";
import { Link } from "react-router-dom";
import OrderList from "../../components/OrderList";

export default function AdminDashboard() {
  return (
    <section>
      <h1 className="section-title">Store dashboard</h1>
      <Link className="btn-clothly btn-primary-clothly" to="/admin/products"><Boxes size={18} /> Manage products</Link>
      <OrderList admin />
    </section>
  );
}
