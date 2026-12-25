import { useState, useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiPlus, FiMinus, FiArrowRight, FiShoppingBag, FiChevronDown } from "react-icons/fi";
import { CartContext } from "../../Context/CartContext";
import { useSettings } from "../../Context/SettingsContext";
import { useAuth } from "../../Context/AuthContext";
import { photo, coverColor } from "../../data/looks";
import { Price, Save } from "../ProductCard/ItemActions";
import { Sheet } from "../Shared";
import api from "../../utils/api";
export function Quantity({ value, set, max }) {
  return (
    <div className="stepper">
      <button aria-label="Decrease quantity" disabled={value <= 1} onClick={() => set(value - 1)}>
        <FiMinus />
      </button>
      {value}
      <button aria-label="Increase quantity" disabled={value >= max} onClick={() => set(value + 1)}>
        <FiPlus />
      </button>
    </div>
  );
}
function Reviews({ id }) {
  const { user } = useAuth();
  const [reviews, set] = useState(null);
  const [sending, busy] = useState(false);
  const [error, warn] = useState("");
  const url = "/reviews/product/" + id;
  useEffect(() => {
    let active = true;
    api
      .get(url)
      .then(({ data }) => {
        if (active) set(Array.isArray(data) ? data : false);
      })
      .catch(() => {
        if (active) set(false);
      });
    return () => {
      active = false;
    };
  }, [url]);
  async function submit(e) {
    e.preventDefault();
    if (sending) return;
    const form = new FormData(e.currentTarget);
    busy(true);
    warn("");
    try {
      const { data } = await api.post(url, {
        rating: Number(form.get("rating")),
        comment: form.get("comment").trim(),
      });
      set([{ ...data.review, user: { name: user.name, _id: user.id } }, ...reviews]);
    } catch (err) {
      warn(err.response?.data?.message || "Could not post your review. Please try again.");
    } finally {
      busy(false);
    }
  }
  if (!reviews) return <p>{reviews === null ? "Loading…" : "Reviews unavailable"}</p>;
  return (
    <>
      {reviews.length ? (
        reviews.map((r) => (
          <p key={r._id}>
            <b>
              {r.user?.name || "Customer"} · {r.rating}/5
            </b>
            <br />
            {r.comment}
          </p>
        ))
      ) : (
        <p>No reviews yet.</p>
      )}
      {!user ? (
        <Link className="under" to="/auth">
          Sign in to review
        </Link>
      ) : (
        !reviews.some((r) => r.user?._id === user.id) && (
          <form className="review-form" onSubmit={submit}>
            <select name="rating" aria-label="Rating" defaultValue="" required>
              <option disabled value="">
                Rate this piece
              </option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
            <textarea
              aria-label="Review"
              name="comment"
              placeholder="How was the fit and fabric?"
              rows="3"
              required
            />
            {error && <span role="alert">{error}</span>}
            <button className="action" disabled={sending}>
              {sending ? "Posting…" : "Post review"}
            </button>
          </form>
        )
      )}
    </>
  );
}
export default function ProductDetails({ product: p, closeQuick }) {
  const { items, addToCart } = useContext(CartContext),
    { money, settings } = useSettings();
  const colors = p.colors?.length ? p.colors : Object.keys(p.colorStock || {});
  const [color, choose] = useState(coverColor(p)),
    [size, pick] = useState(""),
    [qty, count] = useState(1),
    [index, view] = useState(0),
    [zoom, enlarge] = useState(false),
    [added, show] = useState(false),
    [reviews, read] = useState(false);
  const stock = p.colorStock?.[color] || {};
  const available = (s) =>
    Number(stock[s] || 0) -
    (items.find((i) => i.id === p.id && i.selectedColor === color && i.selectedSize === s)?.quantity ||
      0);
  const sizes = Object.keys(stock);
  const images = [
    ...new Set(
      [
        photo(p, color),
        color === coverColor(p) && p.image,
        ...(p.allImages || []).filter((i) => !i.color || i.color === color).map((i) => i.url || i),
      ].filter(Boolean),
    ),
  ];
  const add = () => {
    if (!size || available(size) < qty) return;
    addToCart({
      id: p.id,
      name: p.name,
      price: p.price,
      quantity: qty,
      selectedSize: size,
      selectedColor: color,
    });
    show(true);
    count(1);
  };
  const options = (
    <>
      <h4>Colour</h4>
      <div className="swatches">
        {colors.map((c) => (
          <button
            key={c}
            style={{ background: c }}
            aria-label={"Choose " + c}
            aria-pressed={color === c}
            onClick={() => {
              choose(c);
              pick("");
              view(0);
              count(1);
            }}
          />
        ))}
      </div>
      <h4 className="between">
        Select size <small>{size && Math.max(0, available(size)) + " available"}</small>
      </h4>
      <div className="sizes">
        {sizes.map((s) => (
          <button
            key={s}
            aria-pressed={size === s}
            disabled={available(s) < 1}
            onClick={() => {
              pick(s);
              count(1);
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="buy">
        <Quantity value={qty} set={count} max={available(size)} />
        <button className="action" onClick={add} disabled={!size || available(size) < qty}>
          {sizes.every((s) => available(s) < 1) ? "Unavailable" : size ? "Add to bag" : "Choose size"}{" "}
          <FiShoppingBag />
        </button>
      </div>
    </>
  );
  const confirmation = (
    <>
      <div className="hit">
        <img alt="" src={photo(p, color)} />
        <span>
          {p.name}
          <small>Size {size}</small>
        </span>
      </div>
      <Link className="action wide" to="/add-to-cart-page">
        View bag <FiArrowRight />
      </Link>
      <button className="under" onClick={closeQuick || (() => show(false))}>
        Continue shopping
      </button>
    </>
  );
  if (closeQuick)
    return (
      <Sheet title={added ? "Added to bag" : "Quick add"} close={closeQuick}>
        {added ? (
          confirmation
        ) : (
          <div className="quick">
            <Link className="hit" onClick={closeQuick} to={p.link}>
              <img src={images[0]} alt="" />
              <span>
                {p.name}
                <Price product={p} />
              </span>
              <FiArrowRight />
            </Link>
            {options}
          </div>
        )}
      </Sheet>
    );
  return (
    <section className="wrap product">
      <div className="crumb">
        <Link to="/shop">Shop</Link> /{" "}
        <Link to={"/shop?category=" + encodeURIComponent(p.category)}>{p.category}</Link> / {p.name}
      </div>
      <div className="product-grid">
        <div className="gallery">
          <div className="large">
            <button className="magnify" aria-label="Enlarge image" onClick={() => enlarge(true)}>
              <img key={images[index]} src={images[index]} alt={p.name} />
              <FiPlus />
            </button>
            {zoom && (
              <Sheet title={p.name} close={() => enlarge(false)}>
                <div className="lightbox">
                  <img src={images[index]} alt={p.name} />
                  <div className="between">
                    <button
                      className="icon"
                      aria-label="Previous image"
                      onClick={() => view((index + images.length - 1) % images.length)}
                    >
                      <FiArrowRight style={{ transform: "rotate(180deg)" }} />
                    </button>
                    {index + 1} / {images.length}
                    <button
                      className="icon"
                      aria-label="Next image"
                      onClick={() => view((index + 1) % images.length)}
                    >
                      <FiArrowRight />
                    </button>
                  </div>
                </div>
              </Sheet>
            )}
          </div>
          <div className="thumbs">
            {images.map((url, i) => (
              <button
                key={url}
                onClick={() => view(i)}
                aria-label={"View image " + (i + 1)}
                aria-pressed={i === index}
              >
                <img src={url} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div className="info">
          <div className="between">
            <span className="eyebrow">{p.category}</span>
            <Save product={p} />
          </div>
          <h1>{p.name}</h1>
          <Price product={p} />
          {options}
          <details open>
            <summary>
              Product details <FiChevronDown />
            </summary>
            <p>{p.description?.replace(/^\s*DESCRIPTION\s*/i, "") || p.name}</p>
          </details>
          <details>
            <summary>
              Delivery <FiChevronDown />
            </summary>
            <p>Delivery per order · {money(settings.deliveryFee)}. Guest checkout is available.</p>
          </details>
          <details onToggle={(e) => read(e.currentTarget.open)}>
            <summary>
              Reviews <FiChevronDown />
            </summary>
            {reviews && <Reviews id={p.id} />}
          </details>
        </div>
      </div>
      {added && (
        <Sheet title="Added to bag" close={() => show(false)}>
          {confirmation}
        </Sheet>
      )}
    </section>
  );
}
