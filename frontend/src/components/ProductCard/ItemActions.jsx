import { FiHeart } from "react-icons/fi";
import { useSaved } from "../../Context/SavedContext";
import { useSettings } from "../../Context/SettingsContext";
export function Save({ product: p }) {
  const { ids, toggle } = useSaved();
  const on = ids.includes(p.id);
  return (
    <button
      className="icon save"
      aria-pressed={on}
      aria-label={(on ? "Unsave " : "Save ") + p.name}
      onClick={() => toggle(p.id)}
    >
      <FiHeart fill={on ? "currentColor" : "none"} />
    </button>
  );
}
export function Price({ product: p }) {
  const { money } = useSettings();
  return (
    <div className="price">
      {money(p.price)} {p.isOnSale && p.oldPrice > p.price && <s>{money(p.oldPrice)}</s>}
    </div>
  );
}
