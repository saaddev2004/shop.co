import Fulfilment from "../../components/Fulfilment";
import { Link, Navigate } from "react-router-dom";
import { FiArrowUpRight, FiLogOut } from "react-icons/fi";
import { useAuth } from "../../Context/AuthContext";
import { useOrders } from "../../Context/OrderContext";
import { useSettings } from "../../Context/SettingsContext";
import { Empty } from "../../components/Shared";
export default function Profile() {
  const { user, loading, logout, isAdminAuthenticated } = useAuth(),
    { orders, loading: waiting } = useOrders(),
    { money } = useSettings();
  if (loading) return <div className="zero">Loading account…</div>;
  if (!user) return <Navigate to="/auth" replace />;
  const mine = isAdminAuthenticated ? orders.filter((o) => (o.user?._id || o.user) === user.id) : orders;
  return (
    <main className="wrap shopping">
      <h1>My account</h1>
      <div className="account-grid">
        <aside>
          <img src="/atelier/field-3.webp" alt="" />
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <Link className="between" to="/shop?saved=1">
            Saved pieces <FiArrowUpRight />
          </Link>
          {isAdminAuthenticated && (
            <Link className="between" to="/admin">
              Store admin <FiArrowUpRight />
            </Link>
          )}
          <button className="between" onClick={logout}>
            Sign out <FiLogOut />
          </button>
        </aside>
        <div>
          <h2>Order history</h2>
          {waiting ? (
            "Loading…"
          ) : mine.length ? (
            mine.map((o) => (
              <details key={o.id}>
                <summary>
                  {o.id} · {o.status} <b>{money(o.total)}</b>
                </summary>
                <Fulfilment status={o.status} />
                <p>
                  {new Date(o.createdAt).toLocaleDateString()} · {o.city} · {o.paymentMethod}
                </p>
                {o.items.map((i, j) => (
                  <div className="hit" key={j}>
                    {i.image && <img src={i.image} alt="" />}
                    <span>
                      {i.name}
                      <small>
                        {i.selectedSize} × {i.quantity}
                      </small>
                    </span>
                    {money(i.price * i.quantity)}
                  </div>
                ))}
              </details>
            ))
          ) : (
            <Empty title="No orders yet" />
          )}
        </div>
      </div>
    </main>
  );
}
