import { useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiGrid, FiList } from "react-icons/fi";
import { useProducts } from "../../../Context/ProductContext";
import { useSettings } from "../../../Context/SettingsContext";
import { units, photo, searchMatch } from "../../../data/looks";
export default function ProductsTab({ setActiveTab, resetForm, startEditing, setDeleteConfirmId }) {
  const { products, loading, failed } = useProducts(),
    { money } = useSettings();
  const [query, set] = useState(""),
    [category, filter] = useState("");
  const [view, change] = useState("list");
  const [stock, limit] = useState("");
  const filtered = products.filter(
    (p) =>
      (!category || category === p.category) &&
      (!stock || (stock === "sold" ? units(p) === 0 : units(p) > 0)) &&
      searchMatch(p, query),
  );
  return (
    <>
      <div className="studio-title between">
        <h1>Inventory</h1>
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
      <section className="panel">
        <div className="between controls">
          <label className="inline-search">
            <FiSearch />
            <input
              type="search"
              value={query}
              onChange={(e) => set(e.target.value)}
              placeholder="Search inventory"
              aria-label="Search inventory"
            />
          </label>
          <div className="views">
            <button
              className="icon"
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => change("list")}
            >
              <FiList />
            </button>
            <button
              className="icon"
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => change("grid")}
            >
              <FiGrid />
            </button>
          </div>
          <select aria-label="Stock availability" value={stock} onChange={(e) => limit(e.target.value)}>
            <option value="">All stock</option>
            <option value="available">In stock</option>
            <option value="sold">Sold out</option>
          </select>
          <select aria-label="Filter category" value={category} onChange={(e) => filter(e.target.value)}>
            <option value="">All categories</option>
            {[...new Set(products.map((p) => p.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className={"inventory-" + view}>
          <div className="item-row rowhead">
            <span>Product ({filtered.length})</span>
            <span>Category</span>
            <span>Price</span>
            <span>Units</span>
            <span>Actions</span>
          </div>
          {filtered.map((p) => (
            <div className="item-row" key={p.id}>
              <button className="hit" onClick={() => startEditing(p)}>
                <img src={photo(p)} alt="" />
                <span>
                  {p.name}
                  <small>
                    {p.colors?.length || 0} {p.colors?.length === 1 ? "colour" : "colours"}{" "}
                    {p.isOnSale ? " · Sale" : ""}
                  </small>
                </span>
              </button>
              <span>{p.category}</span>
              <b>{money(p.price)}</b>
              <span>
                {units(p)} <small>in stock</small>
              </span>
              <div>
                <button className="icon" aria-label={"Edit " + p.name} onClick={() => startEditing(p)}>
                  <FiEdit2 />
                </button>
                <button
                  className="icon"
                  aria-label={"Delete " + p.name}
                  onClick={() => setDeleteConfirmId(p.id)}
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
        {!filtered.length && (
          <p>
            {loading ? "Loading inventory…" : failed ? "Inventory unavailable" : "No matching products."}
          </p>
        )}
      </section>
    </>
  );
}
