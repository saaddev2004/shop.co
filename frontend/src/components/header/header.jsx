import { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiHeart,
  FiUser,
  FiShoppingBag,
  FiMenu,
  FiChevronDown,
  FiArrowUpRight,
  FiArrowRight,
} from "react-icons/fi";
import { CartContext } from "../../Context/CartContext";
import { useProducts } from "../../Context/ProductContext";
import { useAuth } from "../../Context/AuthContext";
import { useSaved } from "../../Context/SavedContext";
import { useSettings } from "../../Context/SettingsContext";
import { photo, searchMatch } from "../../data/looks";
import { Sheet, Theme, Wordmark } from "../Shared";

import { Line, useBag } from "../../pages/CartPage/CartPage";
function ShoppingDrawer() {
  const bag = useBag();
  if (!bag.lines.length)
    return (
      <div className="empty-bag">
        <FiShoppingBag />
        <p>Your bag is empty.</p>
        <Link className="action" to="/shop">
          Shop the collection <FiArrowRight />
        </Link>
      </div>
    );
  return (
    <div className="bag-preview">
      {bag.lines.map((item, index) => (
        <Line key={index} item={item} index={index} bag={bag} editable />
      ))}
      <div className="between grand">
        Subtotal <strong>{bag.money(bag.totals.subtotal)}</strong>
      </div>
      <p>Discounts and delivery are calculated at checkout.</p>
      {!bag.invalid && (
        <Link to="/checkout" className="action wide">
          Checkout <FiArrowRight />
        </Link>
      )}
      <Link to="/add-to-cart-page" className="under">
        View bag
      </Link>
    </div>
  );
}
export default function Header() {
  const { totalQty } = useContext(CartContext),
    { ids } = useSaved(),
    { products } = useProducts();
  const { user, isAdminAuthenticated } = useAuth(),
    { money } = useSettings();
  const [drawer, open] = useState(""),
    [query, setQuery] = useState("");
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");
  const navigate = useNavigate(),
    location = useLocation();
  const cats = [...new Set(products.map((p) => p.category))].filter(Boolean);
  useEffect(() => {
    open("");
    setQuery("");
  }, [location]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);
  const nav = (
    <>
      <Link to="/shop">Shop all</Link>
      <Link to="/shop?sort=new">New in</Link>
      <button onClick={() => open("Collections")}>
        Collections <FiChevronDown size={14} />
      </button>
      <Link className="sale-link" to="/shop?sale=1">
        Sale
      </Link>
    </>
  );
  const theme = <Theme dark={dark} change={() => setDark(!dark)} />;
  const found = products.filter((p) => searchMatch(p, query));
  return (
    <>
      <header className="mast">
        <button className="icon mob" aria-label="Open menu" onClick={() => open("Menu")}>
          <FiMenu />
        </button>
        <Wordmark />
        <nav>{nav}</nav>
        <div className="tools">
          {theme}
          <button className="icon" aria-label="Search" onClick={() => open("Search")}>
            <FiSearch />
          </button>
          <Link className="icon saved-icon" aria-label="Saved pieces" to="/shop?saved=1">
            <FiHeart />
            {!!ids.length && <i />}
          </Link>
          <Link className="icon user-icon" aria-label="Account" to={user ? "/profile" : "/auth"}>
            <FiUser />
          </Link>
          <button
            className="bag"
            onClick={() => open("Shopping bag")}
            aria-label={"Bag, " + totalQty + " items"}
          >
            <FiShoppingBag />
            <span>Bag</span> ({totalQty})
          </button>
        </div>
      </header>
      {drawer && (
        <Sheet title={drawer} close={() => open("")}>
          {drawer === "Shopping bag" ? (
            <ShoppingDrawer />
          ) : drawer === "Search" ? (
            <>
              <form
                className="finder"
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate("/shop?q=" + encodeURIComponent(query.trim()));
                }}
              >
                <FiSearch />
                <input
                  aria-label="Search pieces"
                  placeholder="Search by name or category"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button className="icon" aria-label="Show results">
                  <FiArrowRight />
                </button>
              </form>
              <p className="eyebrow">{query ? "Results" : "Explore the collection"}</p>
              {found.slice(0, 5).map((p) => (
                <Link key={p.id} to={p.link} className="hit result">
                  <img src={photo(p)} alt="" />
                  <span>
                    {p.name}
                    <small>{money(p.price)}</small>
                  </span>
                  <FiArrowUpRight />
                </Link>
              ))}
              {found.length ? (
                <Link className="action wide" to={"/shop?q=" + encodeURIComponent(query.trim())}>
                  View all ({found.length}) <FiArrowRight />
                </Link>
              ) : (
                <p>No matches. Try a different name.</p>
              )}
            </>
          ) : (
            <div className="drawer-links">
              {drawer === "Menu" ? (
                <>
                  {nav}
                  <Link to="/shop?saved=1">Saved ({ids.length})</Link>
                  <Link to="/profile">My account</Link>
                  {isAdminAuthenticated && <Link to="/admin">Store admin</Link>}
                  {theme}
                </>
              ) : (
                <>
                  <Link to="/shop">All pieces</Link>
                  {cats.map((c) => (
                    <Link key={c} to={"/shop?category=" + encodeURIComponent(c)}>
                      {c}
                      <FiArrowUpRight />
                    </Link>
                  ))}
                  <img src="/atelier/field-1.webp" alt="Denim" />
                </>
              )}
            </div>
          )}
        </Sheet>
      )}
    </>
  );
}
