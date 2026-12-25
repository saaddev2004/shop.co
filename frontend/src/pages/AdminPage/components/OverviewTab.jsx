import { useState } from "react";
import {
  FiArrowUpRight,
  FiArrowRight,
  FiPlus,
  FiTrendingUp,
  FiShoppingBag,
  FiTag,
  FiPackage,
  FiTruck,
  FiXCircle,
  FiCheckCircle,
} from "react-icons/fi";
import { useProducts } from "../../../Context/ProductContext";
import { useSettings } from "../../../Context/SettingsContext";
import { useOrders } from "../../../Context/OrderContext";
import { units, photo } from "../../../data/looks";
import { statuses } from "../../../components/Fulfilment";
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
  const icons = analytics
    ? [FiTrendingUp, FiCheckCircle, FiTruck, FiXCircle]
    : [FiTrendingUp, FiShoppingBag, FiTag, FiPackage];
  return (
    <div className="metrics">
      {cards.map(([label, value, note], i) => {
        const Icon = icons[i];
        return (
          <div className="panel" key={label} style={{ "--lag": i * 60 + "ms" }}>
            <p>
              <Icon />
              {label}
            </p>
            <strong>{value}</strong>
            <small>{note}</small>
          </div>
        );
      })}
    </div>
  );
}
export function Revenue() {
  const [period, set] = useState(7),
    [focus, point] = useState(null),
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
  const step = 600 / (period - 1);
  const y = (d) => 146 - (137 * d.value) / peak;
  const path = days.reduce((line, d, i) => {
    if (!i) return "M0 " + y(d);
    const mid = (i - 0.5) * step;
    return (
      line + " C" + mid + " " + y(days[i - 1]) + " " + mid + " " + y(d) + " " + i * step + " " + y(d)
    );
  }, "");
  return (
    <div className="panel chart">
      <div className="between">
        <h2>Sales trend</h2>
        <select
          value={period}
          aria-label="Sales period"
          onChange={(e) => {
            point(null);
            set(+e.target.value);
          }}
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              Last {n} days
            </option>
          ))}
        </select>
      </div>
      <strong>{money(days.reduce((s, d) => s + d.value, 0))}</strong>
      <small>Delivered orders by date placed</small>
      <div className="plot" key={period} onMouseLeave={() => point(null)}>
        <svg viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="slope" x1="0" x2="0" y1="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".25" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <path d={path + " L600 150H0Z"} fill="url(#slope)" />
          <path
            d={path}
            pathLength="1"
            className="trend"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {days.map(({ date, value }, i) => {
          const label = date.toLocaleDateString("en-GB", { month: "short", day: "numeric" });
          const full = label + " · " + money(value);
          return (
            <button
              key={i}
              aria-label={full}
              className={"point " + (i < period * 0.25 ? "early" : i > period * 0.75 ? "late" : "")}
              style={{
                left: (i * 100) / (period - 1) + "%",
                width: 100 / (period - 1) + "%",
                "--y": y(days[i]) / 1.5 + "%",
              }}
              onMouseEnter={() => point(i)}
              onFocus={() => point(i)}
              onBlur={() => point(null)}
              onClick={() => point(i)}
            >
              <i data-active={focus === i} hidden={period > 14 && focus !== i} />
              {focus === i && <b>{full}</b>}
              <small>
                {period === 7
                  ? date.toLocaleDateString("en-GB", { weekday: "short" })
                  : i % Math.ceil(period / 7) === 0
                    ? date.getDate()
                    : ""}
              </small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function OrderMix({ open }) {
  const { orders } = useOrders();
  const rows = statuses.map((s, i) => ({
    name: s,
    tone: ["#ca9554", "#9d957f", "#859cb3", "#456d5b", "#b96859"][i],
    count: orders.filter((o) => o.status === s).length,
  }));
  const [hover, highlight] = useState(null);
  let cursor = 0;
  const visible = hover === null ? null : rows[hover];
  return (
    <div className="panel distribution">
      <div className="between">
        <h2>Order status</h2>
        <button className="icon" aria-label="Open all orders" onClick={() => open("")}>
          <FiArrowUpRight />
        </button>
      </div>
      <div className="ring-layout">
        <div className="order-ring">
          <svg viewBox="0 0 116 116" aria-hidden="true">
            <circle cx="58" cy="58" r="48" stroke="var(--wash)" />
            {rows.map(({ name, count, tone }, i) => {
              const length = orders.length ? (100 * count) / orders.length : 0;
              const start = cursor;
              cursor += length;
              return count ? (
                <circle
                  key={name}
                  cx="58"
                  cy="58"
                  r="48"
                  pathLength="100"
                  stroke={tone}
                  strokeDasharray={Math.max(length - 0.8, length * 0.86) + " 100"}
                  strokeDashoffset={-start}
                  opacity={hover === null || hover === i ? 1 : 0.25}
                />
              ) : null;
            })}
          </svg>
          <div>
            <strong>{visible?.count ?? orders.length}</strong>
            <small>{visible?.name || "All orders"}</small>
          </div>
        </div>
        <div className="legend">
          {rows.map(({ name, count, tone }, i) => (
            <button
              key={name}
              onClick={() => open(name)}
              onFocus={() => highlight(i)}
              onBlur={() => highlight(null)}
              onMouseEnter={() => highlight(i)}
              onMouseLeave={() => highlight(null)}
            >
              <i style={{ background: tone }} />
              {name}
              <b>{count}</b>
            </button>
          ))}
        </div>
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
export default function OverviewTab({ setActiveTab, showOrders, resetForm }) {
  const { orders } = useOrders(),
    { products } = useProducts(),
    { money } = useSettings();
  const low = [...products].sort((a, b) => units(a) - units(b)).slice(0, 3);
  return (
    <>
      <div className="studio-title between">
        <h1>Overview</h1>
        <button
          className="action"
          onClick={() => {
            resetForm();
            setActiveTab("editor");
          }}
        >
          <FiPlus /> Add product
        </button>
      </div>
      <Metrics />
      <div className="studio-pair">
        <Revenue />
        <OrderMix open={showOrders} />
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
              <button className="mini-row" key={o.id} onClick={() => showOrders("", o.id)}>
                <div>
                  <b>{o.customer}</b>
                  <small>{o.id}</small>
                </div>
                <span className={"status " + o.status}>{o.status}</span>
                <b>{money(o.total)}</b>
              </button>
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
