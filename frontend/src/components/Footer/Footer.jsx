import { Link } from "react-router-dom";
import { FiArrowUp, FiArrowUpRight } from "react-icons/fi";
import { useSettings } from "../../Context/SettingsContext";

export default function Footer() {
  const { settings } = useSettings();
  return (
    <footer className="footnote">
      <div className="foot-wrap wrap">
        <div className="foot-head">
          <Link to="/" className="wordmark">
            {settings.storeName}
          </Link>
          <Link to="/shop?sort=new" className="season-link">
            Highland Reverie <FiArrowUpRight />
          </Link>
        </div>
        <nav aria-label="Shop links">
          <h3 className="eyebrow">Explore</h3>
          <Link to="/shop">All clothing</Link>
          <Link to="/shop?sort=new">New arrivals</Link>
          <Link to="/shop?sale=1">Sale</Link>
        </nav>
        <nav aria-label="Account links">
          <h3 className="eyebrow">Account</h3>
          <Link to="/profile">My orders</Link>
          <Link to="/shop?saved=1">Saved pieces</Link>
          <Link to="/add-to-cart-page">Shopping bag</Link>
        </nav>
        <button
          className="icon"
          aria-label="Back to top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: window.matchMedia("(prefers-reduced-motion:reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          <FiArrowUp />
        </button>
        <div className="between foot-base">
          <span>
            © {new Date().getFullYear()} {settings.storeName}
          </span>
          <Link to="/admin">
            Store admin <FiArrowUpRight />
          </Link>
        </div>
      </div>
    </footer>
  );
}
