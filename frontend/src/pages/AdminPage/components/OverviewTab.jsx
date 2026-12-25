import { useState } from "react";
import { FiArrowUpRight, FiArrowRight, FiPlus } from "react-icons/fi";
import { useProducts } from "../../../Context/ProductContext";
import { useSettings } from "../../../Context/SettingsContext";
import { useOrders } from "../../../Context/OrderContext";
import { units, photo } from "../../../data/looks";
export const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
const sum = (arr) => arr.reduce((a, o) => a + Number(o.total), 0);
export function Metrics({ analytics }) {
  const { orders } = useOrders(),
    { products } = useProducts(),
    { money } = useSettings();
  const delivered = orders.filter((o) => o.status === "Delivered");
  const revenue = sum(delivered);
  const cards = analytics
    ? [
        ["Average order", money(delivered.length ? revenue / delivered.length : 0), "Delivered orders"],
        ["Completed", delivered.length, "Orders delivered"],
        ["In transit", orders.filter((o) => o.status === "Shipped").length, "Orders shipped"],
        ["Cancelled", orders.filter((o) => o.status === "Cancelled").length, "Orders cancelled"],
      ]
    : [
        ["Net sales", money(revenue), "Delivered orders"],
        ["Orders", orders.length, orders.filter((o) => o.status === "Pending").length + " pending"],
        ["Products", products.length, products.filter((p) => p.isOnSale).length + " on sale"],
        [
          "Units in stock",
          products.reduce((s, p) => s + units(p), 0),
          products.filter((p) => !units(p)).length + " sold out",
        ],
      ];
  return (
    <div className="metrics panel">
      {cards.map(([label, value, note]) => (
        <div key={label}>
          <p>{label}</p>
          <strong>{value}</strong>
          <small>{note}</small>
        </div>
      ))}
    </div>
  );
}
export function Revenue() {
  const [period, set] = useState(7),
    { orders } = useOrders(),
    { money } = useSettings();
  const now = new Date();
  const days = Array.from({ length: period }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - period + 1 + i);
    return {
      date,
      value: sum(
        orders.filter(
          (o) =>
            o.status === "Delivered" && new Date(o.createdAt).toDateString() === date.toDateString(),
        ),
      ),
    };
  });
  const peak = Math.max(1, ...days.map((d) => d.value));
  return (
    <div className="panel chart">
      <div className="between">
        <h2>Sales</h2>
        <select value={period} aria-label="Sales period" onChange={(e) => set(+e.target.value)}>
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      <strong>{money(days.reduce((s, d) => s + d.value, 0))}</strong>
      <small>Delivered orders by date placed</small>
      <div className="columns" key={period}>
        {days.map(({ date, value }, i) => {
          const label = date.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
          const full = label + " · " + money(value);
          return (
            <div key={i} tabIndex={0} aria-label={full} className="column">
              <span
                style={{
                  height: value ? (value / peak) * 96 + "%" : "2px",
                  animationDelay: i * 15 + "ms",
                }}
              />
              <b>{full}</b>
              <small>
                {period === 7
                  ? date.toLocaleDateString("en-GB", { weekday: "short" })
                  : i % Math.ceil(period / 7) === 0
                    ? date.getDate()
                    : ""}
              </small>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export function ByCategory() {
  const { products } = useProducts();
  const grouped = products.reduce((out, p) => {
    out.set(p.category, (out.get(p.category) || 0) + units(p));
    return out;
  }, new Map());
  const groups = [...grouped].sort((a, b) => b[1] - a[1]);
  const total = groups.reduce((s, [, v]) => s + v, 0);
  return (
    <div className="panel categories">
      <div className="between">
        <h2>Stock mix</h2>
        <small>Units</small>
      </div>
      {groups.length ? (
        groups.map(([cat, count]) => (
          <div key={cat}>
            <div className="between">
              {cat}
              <b>{count}</b>
            </div>
            <div className="track">
              <i style={{ width: (count / (total || 1)) * 100 + "%" }} />
            </div>
          </div>
        ))
      ) : (
        <p>No stock recorded</p>
      )}
    </div>
  );
}
export default function OverviewTab({ setActiveTab }) {
  const { orders } = useOrders(),
    { products } = useProducts(),
    { money } = useSettings();
  const low = [...products].sort((a, b) => units(a) - units(b)).slice(0, 3);
  return (
    <>
      <div className="studio-title between">
        <h1>
          Overview<span>.</span>
        </h1>
        <button className="action" onClick={() => setActiveTab("editor")}>
          <FiPlus /> Add product
        </button>
      </div>
      <Metrics />
      <div className="studio-pair">
        <Revenue />
        <div className="panel spotlight">
          <span className="eyebrow">Storefront</span>
          <h2>Off duty.</h2>
          <a href="/" target="_blank" rel="noreferrer">
            View collection <FiArrowUpRight />
          </a>
        </div>
      </div>
      <div className="studio-pair">
        <div className="panel">
          <div className="between">
            <h2>Recent orders</h2>
            <button className="text-btn" onClick={() => setActiveTab("orders")}>
              View all <FiArrowRight />
            </button>
          </div>
          {orders.length ? (
            orders.slice(0, 4).map((o) => (
              <div className="mini-row" key={o.id}>
                <div>
                  <b>{o.customer}</b>
                  <small>{o.id}</small>
                </div>
                <span className={"status " + o.status}>{o.status}</span>
                <b>{money(o.total)}</b>
              </div>
            ))
          ) : (
            <p>New orders will appear here.</p>
          )}
        </div>
        <div className="panel">
          <div className="between">
            <h2>Lowest stock</h2>
            <button
              className="icon"
              aria-label="View inventory"
              onClick={() => setActiveTab("products")}
            >
              <FiArrowUpRight />
            </button>
          </div>
          {low.map((p) => (
            <div className="hit" key={p.id}>
              <img src={photo(p)} alt="" />
              <span>{p.name}</span>
              <b>{units(p)}</b>
            </div>
          ))}
          {!low.length && <p>No inventory yet.</p>}
        </div>
      </div>
    </>
  );
}
