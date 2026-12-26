import { useState } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import { Save, Price } from "./ItemActions";
import ProductDetails from "../ProductDetails/ProductDetails";
import { useProducts } from "../../Context/ProductContext";
import { campaign, photo, units } from "../../data/looks";
import { Empty } from "../Shared";
export default function ProductCard({ product: p, index = 0 }) {
  const [quick, open] = useState(false);
  const badge = !units(p) ? "Sold out" : p.isOnSale ? "Sale" : p.isNewArrival ? "New" : "";
  const edit = campaign(p);
  const alt = edit?.photos[1] || p.allImages?.find((img) => img.url && img.url !== p.image)?.url;
  return (
    <article
      className={"piece" + (edit ? " in-field" : "")}
      style={{ "--delay": Math.min(index, 7) * 45 + "ms" }}
    >
      <div className="piece-img">
        <Link to={p.link}>
          <img
            loading="lazy"
            src={photo(p)}
            alt={p.name}
            onError={(e) => {
              if (e.currentTarget.getAttribute("src") !== p.image) e.currentTarget.src = p.image;
            }}
          />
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
        </Link>
        {!!units(p) && (
          <button className="peek" aria-label={"Quick add " + p.name} onClick={() => open(true)}>
            <span>Quick add</span>
            <FiPlus />
          </button>
        )}
      </div>
      <Link to={p.link} className="piece-text">
        <div>
          <h3>{p.name}</h3>
          <p>{edit?.name || p.category}</p>
        </div>
        <Price product={p} />
      </Link>
      <Save product={p} />
      {quick && <ProductDetails product={p} closeQuick={() => open(false)} />}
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
