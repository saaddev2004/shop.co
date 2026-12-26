import { useState, useContext, useEffect } from "react";
import { Link } from "react-router-dom";
import { FiPlus, FiMinus, FiArrowRight, FiShoppingBag, FiArrowLeft } from "react-icons/fi";
import { CartContext } from "../../Context/CartContext";
import { useSettings } from "../../Context/SettingsContext";
import { useAuth } from "../../Context/AuthContext";
import Lookbook from "./Lookbook";
import { campaign, studioPhotos, photo, coverColor } from "../../data/looks";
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
    [panel, reveal] = useState(null),
    [added, show] = useState(false);
  const stock = p.colorStock?.[color] || {};
  const available = (s) =>
    Number(stock[s] || 0) -
    (items.find((i) => i.id === p.id && i.selectedColor === color && i.selectedSize === s)?.quantity ||
      0);
  const sizes = Object.keys(stock);
  const edit = campaign(p, color);
  const originals = studioPhotos(p, color);
  const images = edit?.photos || originals;
  const words = p.name.trim().split(/\s+/);
  const last = words.pop();
  let description = (p.description || "").replace(/^\s*DESCRIPTION\s*/i, "").trim();
  // These two legacy items share the corduroy listing's care copy.
  if (/Corduroy varsity jacket made from/i.test(description)) {
    if (/^Suede Varsity Jacket$/i.test(p.name.replace(/\s+/g, " ")))
      description =
        "Relaxed, unisex fit. A zip-front varsity jacket with a ribbed collar and cuffs, side pockets and a straight hem.\n\nFor cleaning instructions, follow the garment label.";
    if (/^Faux Leather Racer Jacket$/i.test(p.name.replace(/\s+/g, " ")))
      description =
        "Relaxed, unisex fit. A zip-front racer jacket with contrast panels and graphic detailing across the chest and back.\n\nFor cleaning instructions, follow the garment label.";
  }
  const sale = p.isOnSale && p.oldPrice > p.price;
  const saving = sale ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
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
      <div className="tone-row">
        <h4>
          Colour <span>{edit?.name || color}</span>
        </h4>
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

                count(1);
              }}
            />
          ))}
        </div>
      </div>
      <h4 className="between">
        Select size <small>{size ? Math.max(0, available(size)) + " available" : ""}</small>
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
    <section className="product-story">
      <Lookbook key={color} product={p} styled={!!edit} originals={originals} photos={images} />
      <div className="purchase">
        <div className="between origin">
          <Link to={"/shop?category=" + encodeURIComponent(p.category)}>
            <FiArrowLeft />
            {p.category}
          </Link>
          <Save product={p} />
        </div>
        <h1>
          {words.join(" ")} <em>{last}</em>
        </h1>
        <div className="asking">
          <Price product={p} />
          {saving > 0 && <span>−{saving}%</span>}
        </div>
        {options}
        <div className="notes">
          {["Details & care", "Delivery", "Reviews"].map((name) => (
            <button key={name} className="between" onClick={() => reveal(name)}>
              {name}
              <FiPlus />
            </button>
          ))}
        </div>
        {panel && (
          <Sheet title={panel} close={() => reveal(null)}>
            <div className="product-copy">
              {panel === "Details & care" && (
                <>
                  <div className="hit">
                    <img src={images[1] || images[0]} alt="" />
                    <span>{p.name}</span>
                  </div>
                  <p>{description || p.name}</p>
                  {edit && (
                    <p>
                      Campaign images are AI-styled. Check the original photos for fabric, print and
                      colour.
                    </p>
                  )}
                </>
              )}
              {panel === "Delivery" && (
                <>
                  <div className="between">
                    Delivery per order <b>{money(settings.deliveryFee)}</b>
                  </div>
                  <p>Guest checkout is available. You can review the total before placing your order.</p>
                </>
              )}
              {panel === "Reviews" && <Reviews id={p.id} />}
            </div>
          </Sheet>
        )}
      </div>
      {added && (
        <Sheet title="Added to bag" close={() => show(false)}>
          {confirmation}
        </Sheet>
      )}
    </section>
  );
}
