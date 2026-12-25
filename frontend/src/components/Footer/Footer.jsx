import { Link } from "react-router-dom";
import { FiArrowUp, FiArrowUpRight } from "react-icons/fi";
import { useSettings } from "../../Context/SettingsContext";
export default function Footer() {
  const { settings } = useSettings();
  return (
    <footer className="colophon">
      <div className="between">
        <div>
          <p className="eyebrow">Collection</p>
          <Link to="/shop">
            Shop all <FiArrowUpRight />
          </Link>
          <Link to="/shop?sort=new">New in</Link>
          <Link to="/shop?sale=1">Sale</Link>
        </div>
        <div>
          <p className="eyebrow">Account</p>
          <Link to="/profile">My orders</Link>
          <Link to="/shop?saved=1">Saved pieces</Link>
          <Link to="/add-to-cart-page">Shopping bag</Link>
        </div>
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
      </div>
      <div
        className="signature"
        style={{ fontSize: 134 / Math.max(settings.storeName.length, 9) + "vw" }}
      >
        {settings.storeName}
      </div>
      <div className="between">
        <span>
          © {new Date().getFullYear()} {settings.storeName}
        </span>
        <Link to="/admin">
          Store admin <FiArrowUpRight />
        </Link>
      </div>
    </footer>
  );
}
