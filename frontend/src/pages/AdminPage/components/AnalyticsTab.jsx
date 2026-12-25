import { Metrics, Revenue, ByCategory, statuses } from "./OverviewTab";
import { useOrders } from "../../../Context/OrderContext";
export default function AnalyticsTab() {
  const { orders } = useOrders();
  return (
    <>
      <div className="studio-title">
        <h1>
          Analytics<span>.</span>
        </h1>
      </div>
      <Metrics analytics />
      <div className="studio-pair">
        <Revenue />
        <ByCategory />
      </div>
      <section className="panel">
        <h2>Order breakdown</h2>
        <div className="breakdown">
          {statuses.map((s) => {
            const n = orders.filter((o) => o.status === s).length;
            return (
              <div key={s}>
                <span className={"status " + s}>{s}</span>
                <strong>{n}</strong>
                <small>{Math.round((100 * n) / (orders.length || 1))}% of orders</small>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
