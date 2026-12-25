import { useState } from "react";
import { FiSearch, FiArrowUpRight } from "react-icons/fi";
import { useOrders } from "../../../Context/OrderContext";
import { useSettings } from "../../../Context/SettingsContext";
import { useProducts } from "../../../Context/ProductContext";
import { Sheet } from "../../../components/Shared";
import { photo } from "../../../data/looks";
import Fulfilment, { statuses } from "../../../components/Fulfilment";
export default function OrdersTab({ setSuccess, setSuccessMsg, initial }) {
  const { orders, updateOrderStatus, loading } = useOrders(),
    { money } = useSettings(),
    { products } = useProducts();
  const [query, set] = useState(""),
    [status, filter] = useState(initial.status),
    [id, open] = useState(initial.id),
    [pending, busy] = useState(false),
    [error, warn] = useState("");
  const selected = orders.find((o) => o.id === id);
  const rows = orders.filter(
    (o) =>
      (!status || o.status === status) &&
      [o.id, o.customer, o.email].join(" ").toLowerCase().includes(query.toLowerCase().trim()),
  );
  async function update(o, s) {
    busy(true);
    warn("");
    const result = await updateOrderStatus(o._id || o.id, s);
    busy(false);
    if (!result?.success) return warn("Order could not be updated. Please try again.");
    setSuccessMsg(o.id + " · " + s);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 1800);
  }
  function control(o) {
    return (
      <select
        aria-label={"Status for " + o.id}
        disabled={pending}
        value={o.status}
        onChange={(e) => update(o, e.target.value)}
      >
        {statuses.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    );
  }
  return (
    <>
      <div className="studio-title">
        <h1>Orders</h1>
      </div>
      <section className="panel">
        <div className="between controls">
          <label className="inline-search">
            <FiSearch />
            <input
              type="search"
              value={query}
              onChange={(e) => set(e.target.value)}
              placeholder="Order or customer"
              aria-label="Search orders"
            />
          </label>
          <select aria-label="Filter status" value={status} onChange={(e) => filter(e.target.value)}>
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        {!selected && <p role="alert">{error}</p>}
        <div className="order-row rowhead">
          <span>Order ({rows.length})</span>
          <span>Customer</span>
          <span>Total</span>
          <span>Fulfilment</span>
          <span />
        </div>
        {rows.map((o) => (
          <div className="order-row" key={o.id} data-status={o.status}>
            <button onClick={() => open(o.id)}>
              <b>{o.id}</b>
              <small>{new Date(o.createdAt).toLocaleDateString("en-GB")}</small>
            </button>
            <div>
              {o.customer}
              <small>{o.city}</small>
            </div>
            <b>{money(o.total)}</b>
            {control(o)}
            <button className="icon" onClick={() => open(o.id)} aria-label={"View " + o.id}>
              <FiArrowUpRight />
            </button>
          </div>
        ))}
        {!rows.length && <p>{loading ? "Loading…" : "No matching orders."}</p>}
      </section>
      {selected && (
        <Sheet title={selected.id} close={() => open(null)}>
          <div className="between">
            <span className={"status " + selected.status}>{selected.status}</span>
            {control(selected)}
          </div>
          <p role="alert">{error}</p>
          <Fulfilment status={selected.status} />
          <h3>Delivery</h3>
          <p>
            {selected.customer}
            <br />
            {selected.email}
            <br />
            {selected.phone}
            <br />
            {selected.address}, {selected.city}
          </p>
          <h3>Items</h3>
          {selected.items.map((item, i) => {
            const src =
              item.image ||
              photo(
                products.find((p) => p.id === item.productId),
                item.selectedColor,
              );
            return (
              <div className="hit" key={i}>
                {src && <img src={src} alt="" />}
                <span>
                  {item.name}
                  <small>
                    {item.selectedSize} · {item.selectedColor} × {item.quantity}
                  </small>
                </span>
                {money(item.quantity * item.price)}
              </div>
            );
          })}
          <h3>
            {selected.paymentMethod} · {selected.paymentStatus || "Pending"}
          </h3>
          {["subtotal", "discount", "deliveryFee", "total"].map((k) => (
            <div className="between" key={k}>
              {k === "deliveryFee" ? "Delivery" : k}
              <b>{money(selected[k] || 0)}</b>
            </div>
          ))}
        </Sheet>
      )}
    </>
  );
}
