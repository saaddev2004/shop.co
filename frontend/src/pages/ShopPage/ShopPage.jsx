import { useState } from "react";
import { FiGrid, FiColumns } from "react-icons/fi";
import { useSearchParams } from "react-router-dom";
import { FiX, FiSearch } from "react-icons/fi";
import { useProducts } from "../../Context/ProductContext";
import { useSaved } from "../../Context/SavedContext";
import { newest, searchMatch, units } from "../../data/looks";
import { Grid } from "../../components/ProductCard/ProductCard";
export default function ShopPage() {
  const [wide, expand] = useState(false);
  const { products } = useProducts(),
    { ids } = useSaved();
  const [params, set] = useSearchParams();
  const { category = "", q = "", sort = "", sale, saved, stock } = Object.fromEntries(params);
  const filter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    set(next, { replace: key === "q" });
  };
  const list = products.filter(
    (p) =>
      (!saved || ids.includes(p.id)) &&
      (!category || category === p.category) &&
      (!sale || p.isOnSale) &&
      (!stock || units(p) > 0) &&
      searchMatch(p, q),
  );
  const items =
    sort === "new"
      ? newest(list)
      : sort
        ? list.sort((a, b) => (a.price - b.price) * (sort === "low" ? 1 : -1))
        : list;
  const heading = saved
    ? "Saved pieces"
    : sale
      ? "Sale"
      : category || (sort === "new" ? "New in" : "Shop all");
  return (
    <main className={"wrap catalog" + (wide ? " generous" : "")}>
      <div className="between sectitle">
        <h1>
          {heading}
          <sup>({items.length})</sup>
        </h1>
        <label className="inline-search">
          <FiSearch />
          <input
            type="search"
            aria-label="Search catalog"
            placeholder="Search pieces"
            value={q}
            onChange={(e) => filter("q", e.target.value)}
          />
        </label>
      </div>
      <div className="filters">
        <div className="cats">
          {["", ...new Set(products.map((p) => p.category))].map((c) => (
            <button key={c} aria-pressed={c === category} onClick={() => filter("category", c)}>
              {c || "All"}
            </button>
          ))}
        </div>
        <div className="sort">
          <button
            className="icon"
            aria-label="Large product photos"
            aria-pressed={wide}
            onClick={() => expand(!wide)}
          >
            {wide ? <FiGrid /> : <FiColumns />}
          </button>
          <label>
            <input type="checkbox" checked={!!sale} onChange={() => filter("sale", sale ? "" : "1")} />{" "}
            Sale
          </label>
          <label>
            <input
              type="checkbox"
              checked={!!stock}
              onChange={() => filter("stock", stock ? "" : "1")}
            />{" "}
            In stock
          </label>
          <select aria-label="Sort by" value={sort} onChange={(e) => filter("sort", e.target.value)}>
            <option value="">Featured</option>
            <option value="new">Newest</option>
            <option value="low">Price ↑</option>
            <option value="high">Price ↓</option>
          </select>
          {!!params.size && (
            <button aria-label="Clear filters" className="icon" onClick={() => set({})}>
              <FiX />
            </button>
          )}
        </div>
      </div>
      <Grid key={params.toString()} items={items} reset={() => set({})} />
    </main>
  );
}
