import { FiCheck } from "react-icons/fi";
export const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
export default function Fulfilment({ status }) {
  if (status === "Cancelled") return <p className="cancelled">Order cancelled</p>;
  const stage = statuses.indexOf(status);
  return (
    <ol className="journey" aria-label="Order progress">
      {statuses.slice(0, -1).map((s, i) => (
        <li key={s} data-done={i <= stage} aria-current={i === stage ? "step" : undefined}>
          <span>{i < stage ? <FiCheck /> : i + 1}</span>
          {s}
        </li>
      ))}
    </ol>
  );
}
