import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import { useBag, Summary, Line } from "../../pages/CartPage/CartPage";
import { useAuth } from "../../Context/AuthContext";
import { useOrders } from "../../Context/OrderContext";
import { Empty } from "../Shared";
const fields = [
  ["customer", "Full name", "name"],
  ["email", "Email", "email"],
  ["phone", "Phone", "tel"],
  ["city", "City", "address-level2"],
  ["address", "Delivery address", "street-address"],
];
export default function Checkout() {
  const bag = useBag(),
    { user, loading } = useAuth(),
    { addOrder } = useOrders();
  const [method, set] = useState("COD"),
    [placed, confirm] = useState(null),
    [pending, busy] = useState(false),
    [error, warn] = useState("");
  async function submit(e) {
    e.preventDefault();
    if (pending || bag.invalid) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    if (fields.some(([key]) => !values[key].trim()) || values.phone.replace(/\D/g, "").length < 7)
      return warn("Complete your details and enter a valid phone number.");
    busy(true);
    warn("");
    const result = await addOrder({
      ...values,
      paymentMethod: method,
      ...bag.totals,
      items: bag.lines.map(({ id, max, ...line }) => ({ ...line, productId: id })),
    });
    if (result?.success) {
      confirm(result.order);
      bag.clearCart();
    } else warn(result?.message || "Could not place order. Try again.");
    busy(false);
  }
  if (placed)
    return (
      <main className="zero">
        <FiCheck size={42} />
        <h1>Order received</h1>
        <p>
          {placed.orderId || placed.id} · {bag.money(placed.total)} ·{" "}
          {placed.paymentMethod === "COD" ? "Cash on delivery" : "Card selected, no charge made"}
        </p>
        <Link className="action" to={user ? "/profile" : "/shop"}>
          {user ? "My orders" : "Continue shopping"} <FiArrowRight />
        </Link>
      </main>
    );
  if (loading || bag.loading) return <div className="zero">Loading bag…</div>;
  if (!bag.lines.length || bag.invalid)
    return (
      <Empty title="Review your bag">
        <Link to="/add-to-cart-page" className="action">
          Back to bag
        </Link>
      </Empty>
    );
  return (
    <main className="wrap shopping">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <form className="delivery" onSubmit={submit}>
          <h2>01 &nbsp; Delivery details</h2>
          <div className="fields">
            {fields.map(([key, label, auto]) => (
              <label key={key}>
                {label}
                <input
                  name={key}
                  required
                  autoComplete={auto}
                  defaultValue={key === "customer" ? user?.name : key === "email" ? user?.email : ""}
                  type={["email", "tel"].includes(auto) ? auto : "text"}
                />
              </label>
            ))}
          </div>
          <h2>02 &nbsp; Payment method</h2>
          {["COD", "Card"].map((m) => (
            <label key={m} className="payment">
              <input
                type="radio"
                name="paymentMethod"
                checked={method === m}
                value={m}
                onChange={() => set(m)}
              />
              {m === "COD" ? "Cash on delivery" : "Card · preference only"}
            </label>
          ))}
          {method === "Card" && (
            <p>This store records your preference only. No card payment will be collected.</p>
          )}
          <p role="alert">{error}</p>
          <button className="action wide" disabled={pending}>
            {pending ? "Placing order…" : "Place order · " + bag.money(bag.totals.total)}{" "}
            <FiArrowRight />
          </button>
          <Link to="/add-to-cart-page" className="under">
            Edit bag
          </Link>
        </form>
        <Summary bag={bag}>
          {bag.lines.map((i, j) => (
            <Line item={i} key={j} bag={bag} />
          ))}
        </Summary>
      </div>
    </main>
  );
}
