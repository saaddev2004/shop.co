import { Link } from "react-router-dom";
import { FiHeart, FiArrowUpRight } from "react-icons/fi";
import { useSaved } from "../../Context/SavedContext";
import { useSettings } from "../../Context/SettingsContext";
import { useProducts } from "../../Context/ProductContext";
import { photo, units } from "../../data/looks";
import { Empty } from "../Shared";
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
export default function ProductCard({ product: p, index = 0 }) {
  const badge = !units(p) ? "Sold out" : p.isOnSale ? "Sale" : p.isNewArrival ? "New" : "";
  const alt = p.allImages?.find((img) => img.url && img.url !== photo(p))?.url;
  return (
    <article className="piece" style={{ "--delay": Math.min(index, 7) * 45 + "ms" }}>
      <Link to={p.link}>
        <div className="piece-img">
          <img loading="lazy" src={photo(p)} alt={p.name} />
          {alt && (
            <img
              className="alt"
              loading="lazy"
              src={alt}
              alt=""
              onError={(e) => (e.currentTarget.hidden = true)}
            />
          )}
          {badge && <span className={"flag " + (badge === "Sale" ? "deal" : "")}>{badge}</span>}
          <span className="peek">
            View piece <FiArrowUpRight />
          </span>
        </div>
        <div className="piece-text">
          <div>
            <h3>{p.name}</h3>
            <p>{p.category}</p>
          </div>
          <Price product={p} />
        </div>
      </Link>
      <Save product={p} />
    </article>
  );
}
export function Grid({ items, reset }) {
  const { loading, failed } = useProducts();
  if (failed)
    return (
      <Empty title="Collection unavailable" body="We couldn’t load the catalog.">
        <button className="action" onClick={() => window.location.reload()}>
          Try again
        </button>
      </Empty>
    );
  if (loading)
    return (
      <div className="pieces" aria-label="Loading catalog">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton" />
        ))}
      </div>
    );
  if (!items.length)
    return (
      <Empty title="No pieces here" body="Try another collection or clear your filters.">
        {reset && (
          <button onClick={reset} className="action">
            Clear filters
          </button>
        )}
      </Empty>
    );
  return (
    <div className="pieces">
      {items.map((p, i) => (
        <ProductCard key={p.id} product={p} index={i} />
      ))}
    </div>
  );
}
